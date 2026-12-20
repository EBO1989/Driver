import {doc,onSnapshot,runTransaction,serverTimestamp,collection} from 'firebase/firestore';
import {startRegistration,startAuthentication} from './service/node_modules/@simplewebauthn/browser/esm/index.js';
import {signInWithCustomToken} from 'firebase/auth';
const $=id=>document.getElementById(id);
const deviceName=()=>{
 const ua=navigator.userAgent;
 const os=/iPhone/.test(ua)?'iPhone':/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Mac/.test(ua)?'Mac':'מחשב';
 return os+' · '+(/Edg/.test(ua)?'Edge':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'דפדפן');
};
const deviceId=()=>{
 let id=localStorage.getItem('driver-browser-46');
 if(!id){id=crypto.randomUUID();localStorage.setItem('driver-browser-46',id)}
 return id
};
const err=code=>Object.assign(new Error(code),{code});
const endpoint=__AUTH_SERVICE__;
export const canKey=!!endpoint&&!!window.PublicKeyCredential;
async function post(route,data={},user){
 const headers={'Content-Type':'application/json'};
 if(user)headers.Authorization='Bearer '+await user.getIdToken();
 const r=await fetch(endpoint+'/'+route,{method:'POST',cache:'no-store',redirect:'error',headers,body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw err(r.status===428?'recent':'key-failed');
 return r.json()
}
export async function quick(auth,remote){
 const {options,id}=await post('login/start');
 if(remote)options.hints=['hybrid'];
 const response=await startAuthentication({optionsJSON:options});
 const result=await post('login/finish',{id,response});
 await signInWithCustomToken(auth,result.token)
}
const keyOf=t=>t.claims.device_session||String(t.claims.auth_time);
export async function admit(db,user,token,owner){
 const ref=doc(db,'access',user.uid),key=keyOf(token),client=deviceId();
 const record={client,name:deviceName(),method:token.claims.device_session?'key':'password',at:serverTimestamp()};
 return runTransaction(db,async tx=>{
  const [s,p,pin]=await Promise.all([tx.get(ref),tx.get(doc(db,'members',user.uid)),owner?tx.get(doc(db,'control','owner')):null]);
  const profile=p.data();
  if(!profile||profile.status!=='approved'||profile.email!==user.email||profile.version!=='driver-44'||(owner&&pin.data()?.uid!==user.uid))return false;
  const state=s.data()||{sessions:{},last:0},sessions={...state.sessions};
  if(sessions[key]){
   if(sessions[key].client!==client)throw err('same-second');
   return true
  }
  if(token.claims.auth_time<=state.last||Date.now()/1000-token.claims.auth_time>295)throw err('disconnected');
  for(const [id,d] of Object.entries(sessions))if(d.client===client)delete sessions[id];
  if(!owner&&Object.keys(sessions).length>=2)throw err('limit');
  sessions[key]=record;
  tx.set(ref,{sessions,last:token.claims.auth_time});
  return true
 })
}
export async function drop(db,uid,id){
 const ref=doc(db,'access',uid);
 await runTransaction(db,async tx=>{
  const state=(await tx.get(ref)).data();
  if(!state)return;
  const sessions=id?{...state.sessions}:{};
  if(id)delete sessions[id];
  tx.set(ref,{sessions,last:state.last})
 })
}
const format=t=>t?.toDate().toLocaleString('he-IL',{day:'numeric',month:'numeric',year:'2-digit',hour:'2-digit',minute:'2-digit'})||'';
export function watchAccess(db,user,token,owner,kick,exit){
 const key=keyOf(token),dlg=$('devices'),rows=$('deviceRows'),msg=$('deviceMsg');
 let state={},closing=false;
 const button=(text,fn,danger=false)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;b.className=danger?'danger46':'';
  b.onclick=async()=>{b.disabled=true;msg.textContent='';try{await fn()}catch(e){msg.textContent=e.code==='recent'?'כדי לנהל מפתחות יש לצאת ולהיכנס מחדש.':'הפעולה לא הושלמה. אפשר לנסות שוב.'}finally{b.disabled=false}};
  return b
 };
 function render(){
  rows.replaceChildren();if(!Object.keys(state).length){rows.textContent='טוענים את המכשירים…';return}
  $('deviceCount').textContent=owner?'חשבון מנהל · ללא הגבלת מכשירים':Object.keys(state).length+' מתוך 2 מכשירים';
  for(const [id,d] of Object.entries(state).sort((a,b)=>b[1].at-a[1].at)){
   const card=document.createElement('article'),title=document.createElement('b'),line=document.createElement('small');
   title.textContent=d.name+(key===id?' · המכשיר הזה':'');
   line.textContent='כניסה ב־'+format(d.at)+' · '+(d.method==='key'?'מפתח גישה':'סיסמה');
   card.append(title,line,button('ניתוק',async()=>{
    if(!confirm('לנתק את '+d.name+'?'))return;
    if(key===id)await exit();else await drop(db,user.uid,id)
   },true));rows.append(card)
  }
 }
 const unsub=onSnapshot(doc(db,'access',user.uid),{includeMetadataChanges:true},s=>{
  if(closing||s.metadata.hasPendingWrites||s.metadata.fromCache)return;
  state=s.data()?.sessions||{};
  if(!state[key]){kick();return}render()
 },()=>{if(!closing)kick()});
 $('devicesOpen').onclick=()=>{msg.textContent='';render();dlg.showModal();if(endpoint)keys().catch(()=>msg.textContent='לא ניתן לטעון מפתחות כעת.')};
 $('devicesClose').onclick=()=>dlg.close();
 $('allOut').onclick=()=>{if(confirm('לצאת מכל המכשירים, כולל המכשיר הזה? ההתקדמות שסונכרנה תישמר.'))exit(true)};
 async function keys(){
  const {items}=await post('keys',{},user),out=$('keyRows');
  out.replaceChildren();
  for(const item of items)out.append(button('הסרת מפתח מ־'+new Date(item.at).toLocaleDateString('he-IL'),async()=>{
   if(confirm('להסיר את המפתח מהחשבון? כניסה עם סיסמה תישאר זמינה.')){await post('remove',{id:item.id},user);await keys()}
  },true))
 }
 $('keyActions').hidden=!endpoint;
 if(endpoint){
  const add=button('הוספת מפתח גישה',async()=>{
   const {options,id}=await post('register/start',{},user);
   const response=await startRegistration({optionsJSON:options});
   await post('register/finish',{id,response},user);msg.textContent='מפתח הגישה נשמר. אפשר להיכנס איתו גם ממכשיר קרוב.';await keys()
  });
  add.disabled=!canKey;$('addKey').replaceChildren(add)
 }
 return {stop(){closing=true;unsub()},release:all=>drop(db,user.uid,all?null:key)}
}
export function deviceDashboard(db,user,render,button,esc,people){
 const data=new Map();
 onSnapshot(collection(db,'access'),s=>{
  data.clear();s.forEach(d=>data.set(d.id,d.data().sessions));render()
 },()=>{$('info').textContent='לא ניתן לטעון מכשירים.'});
 const list=id=>Object.entries(data.get(id)||{});
 return {
  count:id=>list(id).length,
  page(query,filter,search){
   const all=people().filter(v=>v.id!==user.uid&&v.status!=='deleting');
   const full=all.filter(v=>list(v.id).length===2);
   const selected=(filter?full:all).filter(p=>[p.email,p.name,p.phone].join(' ').toLowerCase().includes(query.toLowerCase()));
   return '<div class="tools44">'+search('חיפוש תלמיד')+button('fullOnly',filter?'כל התלמידים':'שני מכשירים · '+full.length,filter?'blue':'')+'</div><p>מכשירים שנכנסו לחשבון. הרשימה אינה מציגה מי מחובר כרגע לרשת.</p>'+
    (selected.map(p=>'<article><div class="split44"><b>'+esc(p.name)+'</b><small>'+list(p.id).length+' / 2</small></div><bdi>'+esc(p.email)+'</bdi>'+
     list(p.id).map(([sid,d])=>'<div class="row46"><span>'+esc(d.name)+'<small>'+esc(format(d.at))+' · '+(d.method==='key'?'מפתח גישה':'סיסמה')+'</small></span>'+button('release:'+p.id+':'+sid,'ניתוק','red')+'</div>').join('')+
     (list(p.id).length?button('release:'+p.id,'ניתוק מכל המכשירים','red'):'')+'</article>').join('')||'<p>אין תוצאות</p>')
  }
 }
}
