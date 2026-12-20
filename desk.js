import {deviceDashboard,drop} from './devices.js';
import {doc,collection,collectionGroup,onSnapshot,updateDoc,serverTimestamp,runTransaction,getDocFromServer} from 'firebase/firestore';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={drive:'נהיגה נכונה',public:'רכב ציבורי'};
const statuses={pending:'ממתינים',approved:'פעילים',frozen:'מוקפאים',rejected:'נדחו',deleting:'במחיקה'};
const tabs={overview:'סקירה',requests:'בקשות',members:'משתמשים',devices:'מכשירים',questions:'שאלות',stats:'הישגים',reports:'דיווחים'};
const stamp=t=>t?.toDate().toLocaleString('he-IL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})||'';
const button=(op,text,style='')=>'<button class="'+style+'" data-act="'+esc(op)+'">'+esc(text)+'</button>';
const none=msg=>'<p class="empty44">'+esc(msg)+'</p>';
const item=(value,text,active)=>'<option value="'+esc(value)+'" '+(value===active?'selected':'')+'>'+esc(text)+'</option>';
const card=(text,value,action)=>'<button class="stat44" data-act="'+action+'"><b>'+esc(value)+'</b><span>'+esc(text)+'</span></button>';
function photo(file){
 return new Promise((resolve,reject)=>{
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{
   URL.revokeObjectURL(url);
   const canvas=document.createElement('canvas'),ratio=Math.min(1,900/Math.max(img.width,img.height));
   canvas.width=img.width*ratio;canvas.height=img.height*ratio;
   const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const result=canvas.toDataURL('image/jpeg',.74);
   if(result.length>=400000)reject(Error('התמונה גדולה מדי. בחרו תמונה קטנה יותר.'));else resolve(result)
  };
  img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('לא ניתן לקרוא את התמונה. בחרו תמונת JPG או PNG.'))};
  img.src=url;
 })
}
export function dashboard({db,user,banks,rev,push,modal}){
 const desk=$('desk'),pane=$('pane');
 let page='overview',bank='drive',filter='',query='',limit=25,dirty=false,worker=0,member='',initial=true,topic='';
 let people=[],reports=[],metrics=[];
 const deviceView=deviceDashboard(db,user,()=>{if(desk.open&&['devices','members'].includes(page))render()},button,esc,()=>people);
 const pending=()=>people.filter(p=>p.status==='pending');
 const waiting=()=>reports.filter(r=>!r.done);
 const counts=k=>banks[k].q.length-banks[k].removed.length;
 $('staff').hidden=false;
 const info=text=>{$('info').textContent=text};
 const issue=()=>info('לא ניתן לטעון נתונים. בדקו את הגישה ואת החיבור.');
 const refresh=()=>{if(desk.open)render()};
 onSnapshot(collection(db,'members'),snapshot=>{
  const prior=new Set(pending().map(p=>p.id));
  people=snapshot.docs.map(s=>({...s.data(),id:s.id})).sort((a,b)=>b.created-a.created);
  const queue=pending();
  $('badge').textContent=queue.length;$('bell').setAttribute('aria-label','בקשות גישה ממתינות '+queue.length);
  if(!initial&&queue.some(p=>!prior.has(p.id))){
   $('signal').textContent='בקשה חדשה לאישור';setTimeout(()=>$('signal').textContent='',6500);
   if(desk.open)info('התקבלה בקשה חדשה');
  }
  if(!snapshot.metadata.fromCache)initial=false;
  refresh()
 },issue);
 onSnapshot(collection(db,'reports'),s=>{reports=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.at-a.at);refresh()},issue);
 onSnapshot(collectionGroup(db,'metrics'),s=>{
  metrics=s.docs.flatMap(d=>{
   try{const v=JSON.parse(d.data().summary);
    if(!Array.isArray(v.scores)||!v.wrong||!Number.isInteger(v.known))return [];
    return [{id:d.ref.parent.parent.id,k:d.id,at:d.data().at,known:v.known,seen:Number(v.seen)||0,wrong:v.wrong,
     scores:v.scores.filter(x=>Array.isArray(x)&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<=100)}]
   }catch{return []}
  });refresh()
 },issue);
 onSnapshot(doc(db,'control','worker'),s=>{worker=s.data()?.at?.toMillis()||0;refresh()},issue);
 function select(t){
  page=t;query='';filter='';topic='';member='';limit=25;info('');render();desk.scrollTop=0;
 }
 function open(t){select(t);if(!desk.open)desk.showModal()}
 $('manager').onclick=()=>open('overview');$('bell').onclick=()=>open('requests');
 if(location.hash==='#requests')open('requests');
 $('exitDesk').onclick=()=>desk.close();
 desk.onclose=()=>{if(dirty)location.reload()};
 const tools=()=>'<div class="tools44">'+Object.keys(names).map(k=>button('bank:'+k,names[k],bank===k?'blue':'')).join('')+'</div>';
 const search=title=>'<input id="lookup" type="search" aria-label="'+title+'" placeholder="'+title+'" value="'+esc(query)+'">';
 function row(p){
  const edit=(s,label,c)=>button('member:'+p.id+':'+s,label,c);
  return '<article><div class="split44"><b>'+esc(p.name)+'</b><small>'+esc(p.id===user.uid?'מנהל':statuses[p.status])+' · '+stamp(p.created)+'</small></div><bdi dir="ltr">'+esc(p.email)+'</bdi><p><bdi>'+esc(p.phone)+'</bdi> · '+esc(p.city)+'</p><div class="tools44">'+
   (p.id===user.uid||p.status==='deleting'?'':(p.status!=='approved'?edit('approved',p.status==='pending'?'אישור גישה':'הפעלת גישה','blue'):'')+
   (p.status==='pending'?edit('rejected','דחייה','red'):p.status==='approved'?edit('frozen','הקפאה'):'')+
   (p.status!=='pending'?edit('deleting','מחיקה','red'):''))+button('stats:'+p.id,'התקדמות')+(p.id===user.uid?'':button('inspect:'+p.id,'מכשירים · '+deviceView.count(p.id)))+'</div></article>';
 }
 const more=n=>n>limit?button('more','הצגת עוד'):'';
 function students(){
  const list=people.filter(p=>(!filter||filter===p.status)&&[p.name,p.email,p.city,p.phone].join(' ').toLowerCase().includes(query.toLowerCase()));
  return '<div class="tools44">'+search('שם, מייל, טלפון או עיר')+'<select id="filter44" aria-label="מצב חשבון">'+item('','כל המצבים',filter)+Object.entries(statuses).map(([k,v])=>item(k,v,filter)).join('')+'</select></div>'+(list.length?list.slice(0,limit).map(row).join('')+more(list.length):none('אין משתמשים מתאימים'))
 }
 function overview(){
  const ready=Date.now()-worker<20*60*1000;
  return '<div class="tiles44">'+card('ממתינים לאישור',pending().length,'requests')+card('תלמידים פעילים',people.filter(p=>p.status==='approved'&&p.id!==user.uid).length,'members')+card('שאלות פעילות',counts('drive')+counts('public'),'questions')+card('דיווחים פתוחים',waiting().length,'reports')+'</div>'+
   '<article><div class="split44"><b>התראות למנהל בלבד</b>'+button('push',push.enabled()?'כיבוי במכשיר':'הפעלת פוש','blue')+'</div><p>הפעמון פעיל בזמן אמת. '+(ready?'שירות הרקע מחובר.':'טרם זוהה שירות רקע פעיל לפוש ולמחיקת חשבונות.')+'</p><small>באייפון יש לפתוח את האתר ממסך הבית ולאשר התראות. יציאה מהחשבון מנתקת את המכשיר.</small></article><h3>בקשות אחרונות</h3>'+(pending().length?pending().slice(0,3).map(row).join(''):none('אין בקשות שממתינות לאישור'))
 }
 function questions(){
  const b=banks[bank],list=b.q.map((r,j)=>({r,id:j+1})).filter(({r,id})=>!!filter===b.removed.includes(id)&&(!topic||b.ids[id-1]===Number(topic))&&(!query||String(id)===query||r.join(' ').includes(query)));
  return tools()+'<div class="split44"><b>'+counts(bank)+' שאלות פעילות</b>'+button('add','＋ שאלה חדשה','blue')+'</div><div class="tools44">'+search('חיפוש לפי מספר או תוכן')+'<select id="topic44" aria-label="נושא">'+item('','כל הנושאים',topic)+b.names.map((n,i)=>item(String(i),n,topic)).join('')+'</select>'+button('removed',filter?'חזרה לשאלות':'סל מחזור')+'</div>'+
   (list.length?list.slice(0,limit).map(({r,id})=>'<article><small>'+id+' · '+esc(b.names[b.ids[id-1]])+(b.images[id]?' · תמונה':'')+'</small><p><b>'+esc(r[0])+'</b></p><div class="tools44">'+(filter?button('restore:'+id,'שחזור'):button('edit:'+id,'עריכה')+button('remove:'+id,'העברה לסל','red'))+'</div></article>').join('')+more(list.length):none('לא נמצאו שאלות'))
 }
 function stats(){
  const records=metrics.filter(t=>t.k===bank&&(member?t.id===member:t.id!==user.uid));
  const scores=records.flatMap(v=>v.scores.map(r=>r[1]));
  const sum=scores.reduce((s,v)=>s+v,0),passed=scores.filter(x=>x>=70).length;
  const errors={};
  for(const v of records)for(const [id,c] of Object.entries(v.wrong))if(/^\d+$/.test(id)&&Number.isInteger(c)&&c>0&&banks[bank].q[id-1]&&!banks[bank].removed.includes(+id))errors[id]=(errors[id]||0)+c;
  const top=Object.entries(errors).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const v=records[0];
  return tools()+'<select id="who44" aria-label="בחירת תלמיד">'+item('','כל התלמידים',member)+people.map(p=>item(p.id,p.name+' · '+p.email,member)).join('')+'</select>'+
   '<div class="tiles44">'+[['מבחנים',scores.length],['עברו',passed],['נכשלו',scores.length-passed],['ממוצע',scores.length?Math.round(sum/scores.length):'—']].map(([t,n])=>'<div class="stat44"><b>'+n+'</b>'+t+'</div>').join('')+'</div>'+
   (member&&v?'<article><b>אחוז ידע במאגר · '+Math.round(v.known*100/counts(bank))+'%</b><p>'+v.known+' תשובות נכונות לשאלות שונות מתוך '+counts(bank)+'</p><small>פעילות אחרונה · '+stamp(v.at)+'</small><p>ציונים אחרונים · '+(scores.slice(-10).reverse().join(' · ')||'טרם נבחנו')+'</p></article>':'')+
   '<h3>שאלות עם הכי הרבה טעויות</h3>'+(top.map(([id,c])=>'<article>'+esc(banks[bank].q[id-1][0])+'<div class="split44"><small>'+c+' טעויות</small>'+button('edit:'+id,'עריכת שאלה')+'</div></article>').join('')||none('אין עדיין נתוני טעויות'))+'<small>הנתונים מגיעים ממכשירי התלמידים ומשמשים למעקב למידה בלבד.</small>'
 }
 function feedback(){
  return reports.slice().sort((a,b)=>Number(a.done)-Number(b.done)).map(r=>'<article><small>'+esc(people.find(p=>p.id===r.uid)?.name||'משתמש')+' · '+names[r.bank]+' · '+stamp(r.at)+'</small><p>'+esc(r.text)+'</p><div class="tools44">'+button('resolve:'+r.id,r.done?'פתיחה מחדש':'סימון כטופל')+(banks[r.bank]?.q[r.qid-1]?button('review:'+r.id,'שאלה '+r.qid):'')+'</div></article>').join('')||none('עדיין אין דיווחים')
 }
 function render(){
  const focus=document.activeElement?.id==='lookup',pos=focus?$('lookup').selectionStart:0;
  $('nav').innerHTML=Object.entries(tabs).map(([k,v])=>button(k,v+(k==='requests'?' · '+pending().length:''),page===k?'blue':'')).join('');
  pane.innerHTML=({overview,questions,stats,devices:()=>deviceView.page(query,filter,search),members:students,reports:feedback,requests:()=>pending().map(row).join('')||none('אין בקשות שממתינות לאישור')})[page]();
  if($('lookup')){$('lookup').oninput=e=>{query=e.target.value;limit=25;render()};if(focus){$('lookup').focus();$('lookup').setSelectionRange(pos,pos)}}
  if($('filter44'))$('filter44').onchange=e=>{filter=e.target.value;render()};
  if($('topic44'))$('topic44').onchange=e=>{topic=e.target.value;render()};
  if($('who44'))$('who44').onchange=e=>{member=e.target.value;render()};
 }
 async function change(edit){
  const k=bank,ref=doc(db,'banks',k),version=rev[k];let next;
  await runTransaction(db,async tx=>{
   const data=(await tx.get(ref)).data();
   if(data.rev!==version)throw Error('המאגר השתנה במכשיר אחר. רעננו את העמוד.');
   next=JSON.parse(data.body);edit(next,tx);
   const body=JSON.stringify(next);
   if(new TextEncoder().encode(body).length>970000)throw Error('אין מקום נוסף במאגר. יש לפצל אותו לפני הרחבה.');
   tx.update(ref,{body,rev:version+1})
  });
  banks[k]=next;rev[k]++;dirty=true;render();info('המאגר נשמר. השינוי יופיע בתרגול בטעינה הבאה.')
 }
 function edit(id){
  const b=banks[bank],i=id-1,r=b.q[i]||['','','','',''],x=b.x[i]||['',''];
  const picture=doc(db,'pictures',bank+'-'+id);
  modal(b.q[i]?'עריכת שאלה '+id:'שאלה חדשה',
   '<label>נושא · '+names[bank]+'<select id="subject">'+b.names.map((n,j)=>item(j,n,b.ids[i]||0)).join('')+'</select></label><label>השאלה<textarea id="prompt44" rows="3" maxlength="1100" required>'+esc(r[0])+'</textarea></label><small>סמנו את התשובה הנכונה</small>'+
   r.slice(1).map((a,j)=>'<div class="answer44"><input aria-label="תשובה נכונה '+(j+1)+'" type="radio" name="correct44" value="'+j+'" '+(!j?'checked':'')+'><textarea aria-label="תשובה '+(j+1)+'" class="option44" rows="2" required maxlength="800">'+esc(a)+'</textarea></div>').join('')+
   '<label>הסבר קצר לשאלה<input id="simple44" maxlength="900" value="'+esc(x[0])+'"></label><label>הסבר לתשובה<textarea id="why44" rows="3" maxlength="1400" required>'+esc(x[1])+'</textarea></label><label>תמונה להמחשה<input type="file" id="pic44" accept="image/*"></label><img id="preview44" hidden alt="תצוגה מקדימה">'+(b.images[id]?'<label><input type="checkbox" id="drop44"> הסרת התמונה</label>':''),'שמירת שאלה',async form=>{
    const prompt=$('prompt44').value.trim(),options=[...form.querySelectorAll('.option44')].map(o=>o.value.trim());
    options.unshift(options.splice(+form.elements.correct44.value,1)[0]);
    const norm=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    if(!norm(prompt)||options.some(a=>!a)||new Set(options).size!==options.length||!$('why44').value.trim())throw Error('נדרשות שאלה, תשובות שונות והסבר');
    if(b.q.some((a,j)=>j!==i&&norm(a[0])===norm(prompt)))throw Error('השאלה כבר קיימת במאגר או בסל');
    const file=$('pic44').files[0],src=file?await photo(file):null;
    await change((n,tx)=>{
     const answers=[prompt,...options];
     if(JSON.stringify(n.q[i])!==JSON.stringify(answers))n.edited[id]=(n.edited[id]||0)+1;
     n.q[i]=answers;n.x[i]=[$('simple44').value.trim()||prompt,$('why44').value.trim()];n.ids[i]=+$('subject').value;
     if(src){tx.set(picture,{src});n.images[id]=true}
     else if($('drop44')?.checked){delete n.images[id];tx.delete(picture)}
    })
   });
  const preview=$('preview44');
  if(b.images[id])getDocFromServer(picture).then(s=>{if(s.exists()&&preview.isConnected&&/^data:image\/jpeg;base64,/.test(s.data().src)){preview.src=s.data().src;preview.hidden=false}}).catch(issue);
  $('pic44').onchange=async e=>{if(e.target.files.length)try{preview.src=await photo(e.target.files[0]);preview.hidden=false}catch(ex){$('why').textContent=ex.message}}
 }
 desk.onclick=async e=>{
  const target=e.target.closest('[data-act]');if(!target)return;
  const [action,id,state]=target.dataset.act.split(':');
  target.disabled=true;
  try{
   if(Object.hasOwn(tabs,action))return select(action);
   if(action==='inspect'){select('devices');query=people.find(p=>p.id===id)?.email||''}
   if(action==='fullOnly')filter=filter?'':'full';
   if(action==='release'){
    const p=people.find(v=>v.id===id);
    if(!p||id===user.uid||!confirm((state?'לנתק מכשיר אחד של ':'לנתק את כל המכשירים של ')+p.name+'?'))return;
    await drop(db,id,state);info('הניתוק נשמר');
   }
   if(action==='bank'){bank=id;topic='';limit=25;query='';filter=''}
   if(action==='more')limit+=25;
   if(action==='stats'){select('stats');member=id}
   if(action==='removed')filter=filter?'':'removed';
   if(action==='push')info(await push.toggle());
   if(action==='member'){
    const p=people.find(v=>v.id===id);
    if(state==='deleting'&&!confirm('לסגור את החשבון של '+p.email+'? הגישה תיחסם מיד. שירות הרקע ימחק את חשבון האימות והנתונים בענן לצמיתות.'))return;
    if(state==='frozen'&&!confirm('להקפיא את הגישה של '+p.name+'?'))return;
    await runTransaction(db,async tx=>{
     const ref=doc(db,'access',id),access=state==='approved'?null:(await tx.get(ref)).data();
     if(access)tx.set(ref,{last:access.last,sessions:{}});
     tx.update(doc(db,'members',id),{status:state,changed:serverTimestamp()});
    });
    info(state==='approved'?'הגישה אושרה':state==='deleting'?'הגישה נחסמה והמחיקה ממתינה לשירות הרקע':'הסטטוס עודכן')
   }
   if(action==='review'||action==='resolve'){
    const r=reports.find(r=>r.id===id);
    if(action==='review'){bank=r.bank;return edit(r.qid)}
    await updateDoc(doc(db,'reports',id),{done:!r.done})
   }
   if(action==='add'||action==='edit')return edit(+id||banks[bank].q.length+1);
   if(action==='remove'&&confirm('להעביר את שאלה '+id+' לסל המחזור?')){
    if(counts(bank)<=50)return info('יש להשאיר לפחות 50 שאלות במאגר');
    await change(b=>b.removed.push(+id))
   }
   if(action==='restore')await change(b=>b.removed=b.removed.filter(i=>i!==+id));
   render()
  }catch(err){info(err.code?'הפעולה נכשלה · '+err.code:err.message)}
  finally{target.disabled=false}
 }
}
