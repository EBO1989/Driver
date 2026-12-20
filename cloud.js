import {doc,collection,addDoc,runTransaction,getDocFromServer,serverTimestamp,setDoc,deleteDoc} from 'firebase/firestore';
import {isSupported,getMessaging,getToken,deleteToken} from 'firebase/messaging';
import {dashboard} from './desk.js';
const $=id=>document.getElementById(id);
const keys=['drive','public'];
let disable;
export async function stopPush(){if(disable)await disable()}
function learned(s){
 return !!(s?.hist?.length||['seen','marked','h','attempts','pa','wrong'].some(k=>Object.keys(s?.[k]||{}).length))
}
const stateFields=['marked','wrong','seen','pa','h','lb','attempts'];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function merge(base,here,there){
 if(!there)return here;
 if(!here)return there;
 const result={...there};
 for(const k of new Set([...Object.keys(base),...Object.keys(here)])){
  if(k==='hist'||equal(base[k],here[k]))continue;
  if(!stateFields.includes(k)){if(k in here)result[k]=here[k];else delete result[k];continue}
  const entries={...there[k]};
  for(const id of new Set([...Object.keys(base[k]||{}),...Object.keys(here[k]||{})])){
   if(!/^([0-9a-z]{1,12})$/.test(id)||id==='constructor')continue;
   const prev=base[k]?.[id],val=here[k]?.[id];
   if(equal(prev,val))continue;
   if(val===undefined)delete entries[id];
   else if(k==='h'&&entries[id]&&prev){
    const others=entries[id];
    entries[id]={...val,c:Math.max(0,others.c+val.c-prev.c),w:Math.max(0,others.w+val.w-prev.w)}
   }else if(k!=='attempts'||!(entries[id]?.at>val.at))entries[id]=val;
  }
  result[k]=entries;
 }
 const exams=new Map();
 for(const exam of [...there.hist||[],...here.hist||[]])exams.set(exam.uid||JSON.stringify(exam),exam);
 result.hist=[...exams.values()].sort((a,b)=>(a.at||0)-(b.at||0));
 return result;
}
async function encode(x){
 const raw=JSON.stringify(x);
 if(raw.length<80000||!globalThis.CompressionStream)return raw;
 const zipped=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
 let binary='';for(const b of new Uint8Array(zipped))binary+=String.fromCharCode(b);
 return 'z'+btoa(binary)
}
async function decode(raw){
 if(!raw)return null;
 if(raw[0]!=='z')return JSON.parse(raw);
 const bin=Uint8Array.from(atob(raw.slice(1)),c=>c.charCodeAt(0));
 return JSON.parse(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text())
}
function summary(data,bank){
 const totals={known:0,seen:0,wrong:{},scores:[]};
 for(const [id,h] of Object.entries(data.h||{})){
  if(bank.removed.includes(+id))continue;
  if(h.c>0)totals.known++;
  totals.seen++;if(h.w)totals.wrong[id]=h.w;
 }
 totals.scores=(data.hist||[]).map(x=>[x.at||0,Math.round(100*x.s/(x.n||50))]);
 return JSON.stringify(totals)
}
function sync(db,uid,banks,study){
 const tasks={},line=$('syncLine');
 const show=()=>{line.hidden=false;line.textContent=Object.values(tasks).some(t=>t.error)?'הסנכרון נכשל · לחיצה לניסיון חוזר':
 Object.values(tasks).some(t=>t.next||t.job)?'שומרים את ההתקדמות…':'ההתקדמות מסונכרנת'};
 const key=k=>'driver40:'+uid+':'+k;
 async function flush(k){
  const t=tasks[k];clearTimeout(t.timer);
  if(t.job)return t.job;
  t.error=false;
  t.job=(async()=>{
   while(t.next){
    const state=t.next;
    await runTransaction(db,async tx=>{
     const snap=await tx.get(t.ref),previous=snap.data();
     const remote=await decode(previous?.body);
     const together=merge(t.base,state,remote);
     if(learned(remote)&&!learned(together))throw Error('progress conflict');
     const body=await encode(together);
     if(body.length>980000)throw Error('long history');
     tx.set(t.ref,{body,rev:(previous?.rev||0)+1,at:serverTimestamp()});
     tx.set(doc(db,'members',uid,'metrics',k),{at:serverTimestamp(),summary:summary(together,banks[k])})
    });
    t.base=state;
    if(t.next===state){t.next=null;localStorage.removeItem(key(k)+':dirty')}
   }
  })().catch(e=>{t.error=true;console.warn('sync',e.code)}).finally(()=>{t.job=null;show()});
  return t.job
 }
 function save(k,s){
  const t=tasks[k];t.next=JSON.parse(JSON.stringify(s));
  try{localStorage.setItem(key(k)+':dirty','1')}catch{}
  if(learned(s))try{localStorage.setItem(key(k)+':lastGood',JSON.stringify(s))}catch{line.title='אין מקום לגיבוי נוסף במכשיר'}
  clearTimeout(t.timer);t.timer=setTimeout(()=>flush(k),750);show()
 }
 async function load(k){
  const ref=doc(db,'members',uid,'study',k);
  const remote=await decode(study[k]);
  let here=null;try{here=JSON.parse(localStorage.getItem(key(k)))}catch{}
  const dirty=localStorage.getItem(key(k)+':dirty');
  const backupKey=key(k)+':lastGood';
  let backup=null;
  try{backup=JSON.parse(localStorage.getItem(backupKey))}catch{}
  if(!learned(here)&&!learned(remote)&&learned(backup))here=backup;
  const recover=learned(here)&&!learned(remote);
  const state=recover?{...remote,...here,plan:here.plan||remote?.plan||null}:learned(remote)&&!learned(here)?remote:remote&&here&&dirty?merge({},here,remote):remote||here;
  if(learned(here))try{localStorage.setItem(backupKey,JSON.stringify(here))}catch{}
  tasks[k]={ref,base:remote||{}};
  if(state){
   localStorage.setItem(key(k),JSON.stringify(state));
   if(!remote||dirty||recover)save(k,state)
  }
 }
 return {save,async init(){
  await Promise.all(keys.map(load));show();
  const flushAll=()=>Promise.all(keys.map(flush));
  line.onclick=flushAll;window.flushStudy=flushAll;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flushAll()});
  window.addEventListener('online',flushAll)
 }}
}
function pushControl(db,user,app,local){
 const key='device44:'+user.uid;
 const device=()=>localStorage.getItem(key);
 disable=async()=>{
  if(!device())return;
  await deleteDoc(doc(db,'pushDevices',device()));
  localStorage.removeItem(key);
  await deleteToken(getMessaging(app)).catch(()=>{})
 };
 return {enabled:()=>!!device(),async toggle(){
  if(device()){await disable();return 'ההתראות במכשיר הזה כובו'}
  if(local||!('Notification' in window)||!navigator.serviceWorker)throw Error('באייפון יש להוסיף את האתר למסך הבית דרך שיתוף בספארי ולפתוח מהסמל.');
  if(await Notification.requestPermission()!=='granted')throw Error('יש לאפשר התראות בהגדרות המכשיר.');
  if(!await isSupported())throw Error('המכשיר אינו תומך בהתראות דפדפן.');
  const reg=await navigator.serviceWorker.ready;
  const token=await getToken(getMessaging(app),{serviceWorkerRegistration:reg});
  const id=crypto.randomUUID();
  await setDoc(doc(db,'pushDevices',id),{uid:user.uid,token,at:serverTimestamp()});
  localStorage.setItem(key,id);
  return 'המכשיר נרשם לקבלת פוש'
 }}
}
export function modal(title,markup,submit,fn){
 const dialog=$('formBox'),form=$('editor');
 form.innerHTML='<div class="cap"><h3>'+title+'</h3><button type="button" id="cancelEdit">סגירה</button></div>'+markup+'<p id="why" role="alert"></p><button class="blue" id="commit">'+submit+'</button>';
 $('cancelEdit').onclick=()=>dialog.close();
 form.onsubmit=async e=>{
  e.preventDefault();if($('commit').disabled)return;
  $('commit').disabled=true;
  try{await fn(form);dialog.close()}catch(err){$('why').textContent=err.code?'הפעולה לא נשמרה. בדקו את החיבור ונסו שוב.':err.message}
  finally{$('commit').disabled=false}
 };
 dialog.showModal();dialog.scrollTop=0;
}
export async function begin(db,user,isOwner,local,app,snapshot){
 const banks={},rev={},study={};
 await Promise.all(keys.map(async k=>{
  const [data,body]=snapshot?[snapshot.banks[k],snapshot.study[k]]:await Promise.all([
   getDocFromServer(doc(db,'banks',k)).then(s=>s.data()),
   getDocFromServer(doc(db,'members',user.uid,'study',k)).then(s=>s.data()?.body)
  ]);
  banks[k]=JSON.parse(data.body);rev[k]=data.rev;study[k]=body;
 }));
 const channel=sync(db,user.uid,banks,study);await channel.init();
 if(isOwner)dashboard({db,user,banks,rev,push:pushControl(db,user,app,local),modal});
 const pictures=new Map();
 const loadPhoto=async el=>{
  const id=el.dataset.photo;
  el.removeAttribute('data-photo');
  if(!pictures.has(id))pictures.set(id,getDocFromServer(doc(db,'pictures',id)).then(s=>s.data()?.src));
  try{const src=await pictures.get(id);if(/^data:image\/jpeg;base64,/.test(src))el.src=src;else el.remove()}catch{el.alt='התמונה לא נטענה';pictures.delete(id)}
 };
 new MutationObserver(()=>document.querySelectorAll('[data-photo]').forEach(loadPhoto)).observe(document.body,{subtree:true,childList:true});
 return {banks,save:channel.save,report(bank,qid){
  modal('דיווח או הצעה','<p>'+(bank==='drive'?'נהיגה נכונה':'רכב ציבורי')+(qid?' · שאלה '+qid:'')+'</p><label>מה כדאי לתקן?<textarea required maxlength="1000" rows="4" id="issue"></textarea></label><small>הפנייה תגיע למנהל עם פרטי החשבון. אין לצרף מידע רגיש.</small>','שליחת דיווח',async()=>{
   const text=$('issue').value.trim();if(!text)throw Error('יש למלא תוכן');
   await addDoc(collection(db,'reports'),{uid:user.uid,bank,qid,text,done:false,at:serverTimestamp()});
   const msg=document.createElement('div');msg.className='reportNote';msg.textContent='תודה, הדיווח נשלח למנהל';document.body.append(msg);setTimeout(()=>msg.remove(),3000)
  })
 }}
}
