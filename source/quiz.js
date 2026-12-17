export function startQuiz(uid,cloud){
const prefix="driver40:"+uid+":";
const mem={};
let first=false,activeBoot=0;
try{first=localStorage.getItem(prefix+'driver-active-bank')==='pub'}catch{}
function boot(PUB){
const generation=++activeBoot;
const groupKey=PUB?'public':'drive',PACK=cloud.banks[groupKey];
const bank=PUB?'רכב ציבורי':'נהיגה נכונה';
document.getElementById('btitle').textContent=bank;
document.title=bank+' · תרגול ומבחן';
const sets=[['המאגר מהקובץ',171,275,'bk'],['כל ההשלמות',1,170,'tgt'],['טכוגרף ומנוחה',1,100,'tacho'],['נהיגה נכונה',101,170,'bus']];
function reviewHeader(){
 return '<div class="switcher" role="group" aria-label="בחירת מאגר">'+['נהיגה נכונה','רכב ציבורי'].map((t,i)=>'<button data-bank="'+i+'" aria-pressed="'+(i===+PUB)+'">'+t+'</button>').join('')+'</div>'+
 (PUB?`<section class="packs"><div class="packtitle"><b>בחירת שאלות לתרגול</b><span>${Q.length} שאלות</span></div>
 <div class="packsGrid">${sets.map(([name,a,b,key],j)=>{
 const n=Q.filter(t=>t.id>=a&&t.id<=b).length,done=Q.filter(t=>t.id>=a&&t.id<=b&&S.seen[t.id]).length;
 return `<button data-set="${j}">${img(key)}<b>${name}</b><span>${done?'ענית על '+done+' מתוך '+n:n+' שאלות'}</span><i style="--w:${100*done/(n||1)}%"></i></button>`}).join('')}</div>
 <details><summary>מה כולל המאגר?</summary>הקבוצות מציגות את מקורות המאגר המקורי. שאלות חדשות זמינות בתרגול ובנושאים. אפשר לבחור את כל ההשלמות או לתרגל כל תחום בנפרד. שאלות 1–26 בקובץ עוסקות בצמיגים לבחינה הפנימית. שאלה 83 בקובץ עברה תיקון בטיחות. זהו חומר לתרגול אישי, ללא אישור רשמי של שאלות הבחינה. ההתקדמות נשמרת בדפדפן הזה בלבד, אם הוא מאפשר זאת.</details></section>`:'');
}
function bindReview(){
 app.querySelectorAll('[data-bank]').forEach(b=>b.onclick=()=>{
  const next=!!+b.dataset.bank;if(PUB===next)return;
  clearInterval(tick);clearTimeout(autoT);
  try{localStorage.setItem(prefix+'driver-active-bank',next?'pub':'drive')}catch{}
  boot(next);window.scrollTo(0,0)
 });
 app.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{
  const [title,a,z]=sets[+b.dataset.set];
  const items=Q.filter(q=>q.id>=a&&q.id<=z).map(q=>({id:q.id,ord:order(q),ans:null}));
  if(!items.length)return toast('אין שאלות בקבוצה זו');sess={type:'practice',mode:'source',title,items,i:Math.max(0,items.findIndex(t=>!S.seen[t.id])),done:false,filter:'all'};
  Object.assign(browse,{filter:'all',search:'',top:0});go('quiz')
 })
}
function label(id){
 if(PUB&&id>275)return 'שאלה '+id;return PUB&&id>170?'שאלה '+(id-170)+' בקובץ'+(id<=196?' · חומר משלים':id===253?' · תיקון בטיחות':''):PUB?'השלמה '+id:'שאלה '+id+(id===280?' · תיקון בטיחות':'')
}

/* two question banks in one app: "drive" (נהיגה נכונה) and "pub" (רכב ציבורי), each with its own progress */
const RAW=PACK.q;
const allQ=RAW.map((r,i)=>({id:i+1,q:r[0],o:r.slice(1)}));
const Q=allQ.filter(t=>!PACK.removed.includes(t.id)),live=new Set(Q.map(t=>t.id));
const photo=id=>PACK.images[id]?'<img class="questionPhoto" alt="תמונה לשאלה" data-photo="'+groupKey+'-'+Number(id)+'">':'';
const EXAM_N=50,PASS_SCORE=70,PASS=Math.ceil(EXAM_N*PASS_SCORE/100),EXAM_REVIEW_MAX=15,EXAM_WEAK_TARGET=10,EXAM_MIN=90;
const examScore=(correct,total=EXAM_N)=>total?Math.round(100*correct/total):0;
const examPassed=(correct,total=EXAM_N)=>total>0&&correct*100>=PASS_SCORE*total;
function examStats(items){
  const total=items.length,correct=items.filter(x=>x.ans===0).length,unanswered=items.filter(x=>x.ans===null).length;
  return {total,correct,unanswered,wrong:total-correct-unanswered,missed:total-correct,score:examScore(correct,total),pass:examPassed(correct,total),required:Math.ceil(total*PASS_SCORE/100)};
}
const missedIds=items=>items.filter(x=>x.ans!==0).map(x=>x.id);
const L='אבגדהו';
const app=document.getElementById('app'),homeBtn=document.getElementById('home');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const STAR='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/></svg>';
const STARO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/><path d="M12 7v6M9 10h6"/></svg>';
const V='✓',X='✕';

/* ---------- state (local + cloud) ---------- */
const KEY=prefix+(PUB?'public':'drive');
function upgradeDrive(s){
 if(!s||s.driveRevision>=3)return s;
 upgradePrevious(s);
 const removed=[8,15,16,19,22,24,25,26,37,38,39,50,98];
 const id=k=>Number(k)-removed.filter(i=>i<k).length;
 const keep=k=>!removed.includes(Number(k));
 const convert=obj=>Object.fromEntries(Object.entries(obj).filter(([k])=>keep(k)).map(([k,v])=>[id(k),v]));
 for(const key of ['marked','wrong','seen','pa','h','lb'])if(s[key])s[key]=convert(s[key]);
 const c=s.plan?.cur;
 if(c){for(const k of ['ids','rev'])c[k]=c[k].filter(keep).map(id);if(c.a)c.a=convert(c.a)}
 if(s.pos!=null)s.pos=id(s.pos+1)-1;
 s.driveRevision=3;
 return s;
}
function upgradePrevious(s){
 if(!s||s.driveRevision>=2)return s;
 const copies={98:39,104:18,107:4,289:283};
 const remap=k=>{const n=copies[k]||Number(k);return n-Object.keys(copies).filter(i=>i<n).length};
 function convert(obj,key){
   const result={};
   for(const [k,v] of Object.entries(obj)){
     const id=remap(k),a=result[id];
     if(a&&key==='h')result[id]={...((v.t||0)>(a.t||0)?v:a),c:a.c+v.c,w:a.w+v.w};
     else if(a&&key==='lb')result[id]={...(v.l>a.l?v:a),n:(a.n||0)+(v.n||0)};
     else if(!(id in result)||+k===s.pos+1)result[id]=v;
   }
   return result;
 }
 for(const key of ['marked','wrong','seen','pa','h','lb'])if(s[key])s[key]=convert(s[key],key);
 const c=s.plan?.cur;
 if(c){
   c.ids=[...new Set(c.ids.map(remap))];
   c.rev=[...new Set(c.rev.map(remap))].filter(id=>!c.ids.includes(id));
   if(c.a)c.a=convert(c.a);
 }
 if(s.pos!=null)s.pos=remap(s.pos+1)-1;
 s.driveRevision=2;
 return s;
}
let S={marked:{},wrong:{},seen:{},pos:0,hist:[],h:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)S=Object.assign(S,s)}catch(e){}
if(mem[KEY])S=mem[KEY];if(!PUB)upgradeDrive(S);else S.driveRevision=3;
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

function save(){S.currentId=Q[S.pos]?.id;mem[KEY]=S;
  cloud.save(groupKey,S);
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(!save.warned){save.warned=true;toast('לא ניתן לשמור את ההתקדמות במכשיר')}}

}
const isM=id=>!!S.marked[id];
function toggleMark(id){if(S.marked[id])delete S.marked[id];else S.marked[id]=1;save()}
const DAY=864e5,NEED=4;
/* h[id]: c=correct count, w=wrong count, last=1/0 last answer, sh=in strengthening list, st=counted correct streak, t=time of last counted, g=graduated */
function record(id,ok,examAt=0,blank=false){
  if(!blank){
    S.attempts=S.attempts||{};
    S.attempts[questionKeys[id]]={at:examAt||nextActivity(),ok,exam:!!examAt};
  }
  S.seen[id]=1;lbRecord(id,ok);if(ok)delete S.wrong[id];else S.wrong[id]=1;
  const h=S.h[id]||(S.h[id]={c:0,w:0,last:0,sh:0,st:0,t:0});const now=Date.now();let note='';
  if(ok)h.c++;else h.w++;
  h.last=ok?1:0;
  if(!ok){h.g=0;if(h.c>0||h.sh){if(!h.sh)note='השאלה נכנסה לרשימת החיזוק.';else if(h.st)note=`ההתקדמות בחיזוק התאפסה (0/${NEED}).`;h.sh=1;h.st=0;h.t=0}}
  else if(!h.sh&&h.w>0&&!h.g){h.sh=1;h.st=1;h.t=now;note=`נכנסה לחיזוק (ענית עליה גם נכון וגם לא נכון). התקדמות: 1/${NEED}`}
  else if(h.sh){
    if(!h.t||now-h.t>=DAY){h.st++;h.t=now;
      if(h.st>=NEED){h.sh=0;h.st=0;h.g=1;note=`כל הכבוד! ${NEED} פעמים נכון בימים שונים – השאלה יצאה מרשימת החיזוק.`}
      else note=`התקדמות בחיזוק: ${h.st}/${NEED}. הפעם הבאה תיספר בעוד יום לפחות.`}
    else{const hr=Math.ceil((DAY-(now-h.t))/36e5);note=`נכון! בחיזוק נספרת תשובה נכונה אחת ביום – הבאה תיספר בעוד כ-${hr} שעות (${h.st}/${NEED}).`}
  }
  if(!examAt)save();return note;
}

/* ---------- study plan (spaced retrieval + successive relearning) ---------- */
const dnum=(d)=>Math.floor(((d||new Date()).getTime()-(d||new Date()).getTimezoneOffset()*6e4)/DAY);
const dstr=n=>{const d=new Date(n*DAY);return d.getUTCDate()+'.'+(d.getUTCMonth()+1)};
const GAPS=[1,1,3,6,10,16,25],PASSES=3;
const LB=()=>S.lb||(S.lb={});
function planInfo(){
  const p=S.plan;if(!p)return null;
  const today=dnum(),T=Math.max(1,p.end-p.start),left=p.end-today;
  const introEnd=p.start+Math.max(1,Math.ceil(T*.5)),prepStart=p.end-Math.max(2,Math.round(T*.2));
  const phase=left<=0?3:today>=p.end-1?2.5:today>=prepStart?2:today>=introEnd?1:0;
  return {p,today,T,left,introEnd,prepStart,phase};
}
function lbRecord(id,ok){
  const P=planInfo();if(!P)return;const t=P.today,e=LB()[id]||(LB()[id]={b:0,d:t,l:-1});
  if(ok){if(e.l!==t||e.b===0){e.b=Math.min(e.b+1,GAPS.length-1)}
    e.d=t+GAPS[e.b];if(e.b<3)e.d=Math.max(t+1,Math.min(e.d,P.p.end-1))}
  else{e.b=0;e.d=t+1}
  e.l=t;e.n=(e.n||0)+1;
  const c=P.p.cur;if(c&&c.d===t&&(c.ids.includes(+id)||c.rev.includes(+id))){c.a=c.a||{};c.a[id]=1}
}
function mission(fresh){
  const P=planInfo();if(!P)return null;const {p,today}=P,lb=LB();
  const log=(p.log||{})[today];
  if(!fresh&&p.cur&&p.cur.d===today){const ids=p.cur.ids,rev=p.cur.rev;return {P,ids,rev,mock:p.cur.mock,done:!!(log&&log.done),log,mins:Math.max(3,Math.round((ids.length+rev.length)*.5))}}
  const unseen=Q.map(q=>q.id).filter(id=>!lb[id]);
  let nNew=0;
  if(P.phase<2&&unseen.length){const until=today<P.introEnd?P.introEnd:P.prepStart;nNew=Math.ceil(unseen.length/Math.max(1,until-today))}
  else if(P.phase===2&&unseen.length)nNew=Math.ceil(unseen.length/Math.max(1,p.end-1-today));
  nNew=Math.min(nNew,unseen.length);
  let due=Object.keys(lb).map(Number).filter(id=>lb[id].d<=today).sort((a,b)=>lb[a].b-lb[b].b||lb[a].d-lb[b].d);
  if(P.phase===2.5&&!unseen.length)due=due.slice(0,25);
  else{ /* guarantee at least PASSES passes over every question before the exam */
    const daysLeft=Math.max(1,p.end-1-today),seenIds=Object.keys(lb).map(Number);
    const deficit=seenIds.reduce((a,id)=>a+Math.max(0,PASSES-(lb[id].n||0)),0);
    const want=Math.ceil(deficit/daysLeft),have=due.filter(id=>(lb[id].n||0)<PASSES).length;
    if(want>have){const extra=seenIds.filter(id=>!due.includes(id)&&(lb[id].n||0)<PASSES&&lb[id].l!==today).sort((a,b)=>(lb[a].n||0)-(lb[b].n||0)||lb[a].d-lb[b].d).slice(0,want-have);due=due.concat(extra)}
  }
  if(P.phase===2.5)nNew=unseen.length; /* short plans: still cover everything */
  const nRev=due.length;
  const mock=P.phase===2&&((p.end-today)%2===0);
  const ids=unseen.slice(0,nNew),rev=due;
  if(!fresh){p.cur={d:today,ids,rev,mock};save()}
  return {P,ids,rev,mock,done:!!(log&&log.done),log,mins:Math.max(3,Math.round((ids.length+rev.length)*.5))};
}
function startPlan(kind){
  let m=mission();if(!m)return;if(m.done&&kind!=='mock')m=mission(true);
  if(kind==='mock'){if(!start('exam'))return;sess.plan=1;sess.title='מבחן הדמיה מהמסלול';return}
  const ids=shuffle(m.ids.concat(m.rev));
  if(!ids.length){toast('אין משימות להיום. נתראה מחר!','ok');return}
  sess={type:'practice',mode:'plan',plan:1,title:'המשימה של היום',items:ids.map(id=>({id,ord:order(allQ[id-1]),ans:null})),i:0,done:false,filter:'all',end:0};
  go('quiz');
}
function planDayDone(){
  const P=planInfo();if(!P)return;const p=P.p;p.log=p.log||{};
  const it=sess.items.filter(x=>x.ans!==null),ok=it.filter(x=>x.ans===0).length;
  p.log[P.today]={done:1,n:it.length,ok};save();
}
function planIcon(){return img('cal','i3d')}
function renderPlan(){
  const P=planInfo();
  if(!P){
    const t=dnum();
    const opt=[[7,'שבוע'],[14,'שבועיים'],[30,'חודש'],[60,'חודשיים'],[90,'3 חודשים']];
    app.innerHTML=`<section class="plan-setup">
      <div class="ph">${img('cal','pl')}<div><span class="kick">מסלול למידה</span><h2>מתי מסתיים הקורס?</h2><p>לפי התאריך נבנה לך מסלול יומי שמבוסס על מחקרי למידה: כל ${Q.length} השאלות בהדרגה, לפחות 3 סבבים על כל החומר, חזרות בדיוק בזמן הנכון ומבחני הדמיה לקראת הסוף.</p></div></div>
      <div class="pchips" id="pq">${opt.map(([d,l],i)=>`<button class="chip ${d===30?'on':''}" data-d="${d}">${l}</button>`).join('')}</div>
      <label class="pdate">או בחר תאריך מדויק <input type="date" id="pdate" min="${new Date((t+1)*DAY).toISOString().slice(0,10)}" value="${new Date((t+30)*DAY).toISOString().slice(0,10)}"></label>
      <p class="mut pw" id="pwarn"></p>
      <button class="btn p big" id="pgo">בנה לי מסלול</button>
      <ul class="why"><li><b>חזרה מרווחת.</b> כל שאלה חוזרת אחרי יום, יומיים, ארבעה ימים ויותר, והמרווחים מותאמים לזמן שנשאר עד המבחן.</li><li><b>תרגול שליפה.</b> לומדים דרך ניסיון לענות ולא דרך קריאה, וזו הדרך שהכי מחזקת את הזיכרון.</li><li><b>למידה חוזרת עד שליטה.</b> שאלה נחשבת נלמדת רק אחרי 3 תשובות נכונות בימים שונים. טעות מחזירה אותה להתחלה.</li><li><b>ערבוב.</b> שאלות מנושאים שונים מעורבבות בכל יום, כמו במבחן האמיתי.</li></ul>
    </section>`;
    const $=id=>document.getElementById(id);
    app.querySelectorAll('#pq .chip').forEach(b=>b.onclick=()=>{app.querySelectorAll('#pq .chip').forEach(x=>x.classList.remove('on'));b.classList.add('on');$('pdate').value=new Date((t+ +b.dataset.d)*DAY).toISOString().slice(0,10)});
        const warn=()=>{const v=$('pdate').value,dd=v?dnum(new Date(v+'T12:00:00'))-t:30;$('pwarn').textContent=dd<7?`עד הסיום נשארו ${Math.max(dd,1)} ימים. זה מספיק לעבור על כל השאלות, אבל לא ל־3 סבבים מלאים. מומלץ שבוע לפחות.`:''};
    $('pdate').onchange=()=>{app.querySelectorAll('#pq .chip').forEach(x=>x.classList.remove('on'));warn()};
    app.querySelectorAll('#pq .chip').forEach(b=>b.addEventListener('click',warn));
    $('pgo').onclick=()=>{const v=$('pdate').value;if(!v)return;let e=dnum(new Date(v+'T12:00:00'));e=Math.max(t+1,e);
      const mins=0;
      S.plan={start:t,end:e,mins,log:{}};const lb=LB();
      Object.keys(S.h).forEach(id=>{if(!lb[id]){const h=S.h[id];lb[id]={b:h.last&&!h.sh?1:0,d:t,l:-1}}});
      save();renderPlan();window.scrollTo(0,0)};
    return;
  }
  const m=mission(),{p,today,T,left}=P,lb=LB();
  const learned=Object.keys(lb).length,strong=Object.keys(lb).filter(id=>lb[id].b>=3).length;
  const pass=Q.reduce((a,q)=>Math.min(a,(lb[q.id]&&lb[q.id].n)||0),99),nxt=Math.min(pass+1,PASSES),inN=Q.filter(q=>((lb[q.id]&&lb[q.id].n)||0)>=nxt).length;
  const pos=Math.min(1,Math.max(0,(today-p.start)/T));
  const segs=[[0,P.introEnd-p.start,'היכרות'],[P.introEnd-p.start,P.prepStart-p.start,'חיזוק'],[P.prepStart-p.start,T,'הכנה למבחן']];
  const ph=['היכרות עם החומר','חיזוק וחזרות','הכנה למבחן','יום לפני המבחן: חזרה קלה','יום המבחן'][P.phase===2.5?3:P.phase===3?4:P.phase];
  const days=[];for(let d=today-6;d<=today+7;d++)days.push(d);
  app.innerHTML=`<section class="plan-top">
    <div class="ph">${img('cal','pl')}<div><span class="kick">מסלול למידה · ${ph}</span><h2>${left>0?`עוד <b>${left}</b> ימים לסיום הקורס`:'הגעת ליום המבחן. בהצלחה!'}</h2><p class="mut">סיום ב־${dstr(p.end)} · לפחות ${PASSES} סבבים על כל ${Q.length} השאלות</p></div></div>
    <div class="tl">${segs.map(([a,b,l])=>`<div style="flex:${Math.max(.5,b-a)}"><i></i><span>${l}</span></div>`).join('')}<em style="inset-inline-start:${pos*100}%"></em></div>
    <div class="pst"><div><b>${learned}<small>/${Q.length}</small></b><span>שאלות שהכרת</span></div><div><b>${strong}<small>/${Q.length}</small></b><span>נלמדו לעומק</span></div><div><b>${Math.min(pass,PASSES)}<small>/${PASSES}</small></b><span>סבבים על כל החומר</span>${pass<PASSES?`<em class="pbar"><i style="width:${inN/Q.length*100}%"></i></em><span class="pnote">סבב ${nxt}: ${inN}/${Q.length}</span>`:''}</div></div>
  </section>
  <section class="today ${m.done?'dn':''}">
    <div class="tdh"><span class="kick">המשימה של היום · ${dstr(today)}</span>${m.done?`<b class="okb">${V} הושלמה</b>`:''}</div>
    ${left<=0?`<p>היום המבחן. לא לומדים חומר חדש, רק לישון טוב ולהגיע רגוע.</p>`:`
    <div class="tdr"><div><b>${m.ids.length}</b><span>שאלות חדשות</span></div><div><b>${m.rev.length}</b><span>חזרות מתוזמנות</span></div><div><b>${m.mins}</b><span>דקות בערך</span></div></div>
    ${m.done&&m.log?`<p class="mut">ענית היום על ${m.log.n} שאלות, ${m.log.ok} נכון. אפשר לעשות סבב נוסף אם תרצה.</p>`:''}
    <div class="tdb">${m.ids.length+m.rev.length?`<button class="btn p big" id="tgo">${m.done?'סבב נוסף':'להתחיל את המשימה'}</button>`:`<p class="mut">אין חזרות שמחכות היום.</p>`}${m.mock?`<button class="btn big" id="tmock">${img('stopwatch','sm')} מבחן הדמיה מלא</button>`:''}</div>
    ${P.phase===2.5?`<p class="mut">מחר המבחן: חזרה קצרה רק על השאלות החלשות, ולישון מוקדם. שינה אחרי למידה מקבעת את הזיכרון.</p>`:''}`}
  </section>
  <section class="pcal">${days.map(d=>{const L2=(p.log||{})[d],c=d===today?'c':d<p.start||d>p.end?'o':L2?'y':d<today?'n':'';return `<div class="${c}"><span>${'אבגדהוש'[new Date(d*DAY).getUTCDay()]}</span><b>${new Date(d*DAY).getUTCDate()}</b><i></i></div>`}).join('')}</section>
  <p class="pfoot"><button class="lnk" id="pre">שינוי תאריך הסיום</button></p>`;
  const $=id=>document.getElementById(id);
  if($('tgo'))$('tgo').onclick=()=>startPlan();
  if($('tmock'))$('tmock').onclick=()=>startPlan('mock');
  $('pre').onclick=()=>{const keep=S.plan;S.plan=null;renderPlan();const old=keep;
    const back=document.createElement('button');back.className='lnk';back.textContent='ביטול, חזרה למסלול הקיים';back.onclick=()=>{S.plan=old;renderPlan()};app.querySelector('.plan-setup').appendChild(back)};
}

const known=()=>Q.filter(q=>S.h[q.id]?.c>0).map(q=>q.id);
const shaky=()=>Object.keys(S.h).filter(k=>S.h[k].sh).map(Number);
const mastered=()=>Object.keys(S.h).filter(k=>S.h[k].last&&!S.h[k].sh).length;
const cnt=o=>Object.keys(o).length;

/* option order: shuffle, keep "כל התשובות" last; correct = original index 0 */
function order(q){
  const idx=q.o.map((_,i)=>i);
  const last=idx.filter(i=>/כל התשובות|^התשובות אינן נכונות/.test(q.o[i]));
  return shuffle(idx.filter(i=>!last.includes(i))).concat(last);
}

/* ---------- views ---------- */
let view='home',sess=null;
const historyUI={top:0,filter:'all',limit:10};
const questionKeys=[null,...allQ.map(questionKey)],questionIds=new Map(Q.map(q=>[questionKeys[q.id],q.id]));
// Preserve scores and reviews for exams taken before the safety correction.
const formerFloodKey='7t5pe7';
function upgradeFlood(data){
 if(PUB||!data||data.floodRevision)return;
 const key=questionKeys[280];
 for(const entry of data.hist||[]){
  for(const row of entry.rows||[])if(row[0]===formerFloodKey){row[0]=key;row[3]='revised'}
 }
 if(data.attempts?.[formerFloodKey]&&!data.attempts[key])data.attempts[key]=data.attempts[formerFloodKey];
 if(data.pa)delete data.pa[280];
 data.floodRevision=1;
}
upgradeFlood(S);
for(const id of new Set([...PACK.removed,...Object.keys(PACK.edited).map(Number).filter(i=>S.edition?.[i]!==PACK.edited[i])])){
 for(const k of ['seen','wrong','marked','pa','h','lb'])if(S[k])delete S[k][id];
 if(S.plan)delete S.plan.cur;
}
S.edition=PACK.edited;
if(S.currentId&&live.has(S.currentId)) S.pos=Q.findIndex(t=>t.id===S.currentId);
S.pos=Math.min(S.pos,Q.length-1);

function go(v){view=v;homeBtn.hidden=v==='home';render();window.scrollTo(0,0)}
homeBtn.onclick=()=>{if(sess&&sess.type==='exam'&&!sess.done&&!confirmLeave())return;sess=null;go('home')};
let leaveArmed=false;
function confirmLeave(){if(leaveArmed){leaveArmed=false;return true}leaveArmed=true;toast('לחץ שוב על כפתור הבית ליציאה מהמבחן','leave');setTimeout(()=>{leaveArmed=false},3000);return false}

function render(){
  document.querySelector('.helpLinks').hidden=view==='quiz'&&sess?.type==='practice';
  document.querySelector('.helpLinks button').onclick=()=>{
    const id=view==='quiz'?sess?.items[sess.i]?.id:null;
    openFeedback(id?'q':'bug',id);
  };
  document.body.classList.toggle("training",["quiz","result","retryResult","history","summary"].includes(view));document.body.classList.toggle("examMode",view==="quiz"&&sess?.type==="exam");
  if(view==='history')return renderHistory();if(view==='summary')return renderSummary();
  if(view==='topics')return showTopics();if(view==='home')return renderHome();
  if(view==='quiz')return renderQuiz();
  if(view==='result')return renderResult();
  if(view==='retryResult')return renderRetryResult();
  if(view==='study')return renderStudy();
  if(view==='plan')return renderPlan();
}

function gauge(pct,ms,caption=""){
  const staticOffset=caption?418.9*(1-pct/100):418.9;
  const cx=130,cy=130,R=100,P=(a,r)=>[cx+r*Math.cos(a*Math.PI/180),cy-r*Math.sin(a*Math.PI/180)];
  let dots='';for(let i=0;i<=20;i++){const a=210-i*12,[x,y]=P(a,R+14);dots+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i%5?0.9:1.6}" class="gdot${caption&&i*5<=pct?' on':''}${i%5?'':' big'}" data-p="${i*5}" style="transition-delay:${i*70}ms"/>`}
  const arc='M43.4 180 A100 100 0 1 1 216.6 180';
  return `<svg class="gauge" viewBox="0 0 260 215" role="img" aria-label="${caption?(caption==='מתוך 100'?'ציון '+pct+' מתוך 100':caption+' '+pct+'%'):'מד שליטה '+pct+' אחוז'}">
  <defs>
   <linearGradient id="gg" x1="0" y1="1" x2="1" y2="1"><stop offset="0" stop-color="#6366f1"/><stop offset=".5" stop-color="#22d3ee"/><stop offset="1" stop-color="#34d399"/></linearGradient>
   <linearGradient id="gtx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#0f766e"/></linearGradient>
   <filter id="gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
   <filter id="gorb" x="-100%" y="-100%" width="300%" height="300%"><feDropShadow dx="0" dy="1" stdDeviation="2.5" flood-color="#0e7490" flood-opacity=".45"/></filter>
  </defs>
  ${dots}
  <path d="${arc}" fill="none" stroke="#dde3ee" stroke-width="5" stroke-linecap="round"/>
  <path id="garc" d="${arc}" fill="none" stroke="url(#gg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="418.9" stroke-dashoffset="${staticOffset}" filter="url(#gl)" opacity=".45"/>
  <path id="garc2" d="${arc}" fill="none" stroke="url(#gg)" stroke-width="5" stroke-linecap="round" stroke-dasharray="418.9" stroke-dashoffset="${staticOffset}"/>
  <path id="gshim" d="${arc}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 418.9" opacity=".85"/>
  <g id="needle" style="transform:rotate(${caption?-120+2.4*pct:-120}deg)"><circle class="gpulse" cx="130" cy="30" r="7" fill="none" stroke="#22d3ee" stroke-width="2"/><circle cx="130" cy="30" r="7" fill="#fff" filter="url(#gorb)"/><circle cx="130" cy="30" r="3" fill="#22d3ee"/></g>
  ${caption?`<text x="130" y="135" text-anchor="middle" fill="url(#gtx)" font-size="66" font-weight="600" font-family="Heebo,Arial">${pct}${caption==="מתוך 100"?"":"%"}</text><text x="130" y="170" text-anchor="middle" class="gcap">${caption}</text>`:`<text x="130" y="138" text-anchor="middle" fill="url(#gtx)" font-size="54" font-weight="300" font-family="Heebo,Arial" letter-spacing="-2"><tspan data-n="${pct}">0</tspan><tspan font-size="22" font-weight="500" dx="3" fill="#64748b">%</tspan></text>
  <text x="130" y="164" text-anchor="middle" class="gcap">רמת שליטה בחומר</text>
  <text x="130" y="200" text-anchor="middle" class="gsub">${ms} מתוך ${Q.length} שאלות</text>`}
  </svg>`;
}
const topicIds=PACK.ids,topicNames=PACK.names;
const glyphs=[
'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2M5 5l2 2M19 5l-2 2',
'M9 4a3 3 0 1 0 .01 0M2 20v-2a7 6 0 0 1 14 0v2ZM16 5a3 3 0 0 1 0 6M18 14q4 1 4 6h-3',
'M2 12Q12-3 22 12Q12 27 2 12ZM12 8a4 4 0 1 0 .01 0',
'M4 21V4m16 17V4M9 20v-5q0-3 3-3t3-3V4m-3 3 3-3 3 3',
'M12 2 22 12 12 22 2 12ZM12 8v5m0 3v.1',
'M3 18a10 10 0 1 1 18 0ZM12 16l5-7M6 12l1 1m5-7v2',
'M3 11l3-7h12l3 7v8H3ZM3 11h18M6 15h2m8 0h2M5 19v2m14-2v2',
'M3 14a9 9 0 0 1 18 0M2 15h20M5 19h14M12 2v3m-7 2 2 2m12-2-2 2',
'M12 2 21 6v6q-1 6-9 10-8-4-9-10V6ZM8 12l3 3 5-6',
'M2 9h4l3-4h7l2 4h4v10H7l-3-4H2ZM9 2h7m-4 0v3m-2 7h5',
'M2 6h20v14H2ZM6 3v3m12-3v3M5 13h5m-2.5-2.5v5M14 13h5',
'M4 4v8h16V4M12 4v16M4 12v8M2 4h4m4 0h4m4 0h4',
'M21 4l-5 5-2-2 5-5a6 6 0 0 0-8 7l-8 8a3 3 0 1 0 4 4l8-8a6 6 0 0 0 6-9Z',
'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3l-3-3m3 3-3 3',
'M12 2a10 10 0 1 0 .01 0M12 7a5 5 0 1 0 .01 0M12 10v4M5 5l3 3m8 8 3 3',
'M12 2a10 10 0 1 0 .01 0M3 10h18M12 12v10M5 11l7 5 7-5',
'M5 4h14v18H5ZM9 2h6v5H9ZM8 13l3 3 5-6'];
function tileIcon(i){return '<i class="tileArt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[i]+'"/></svg></i>'}
function topicPool(k){return Q.filter(x=>k<0||topicIds[x.id-1]===k).map(x=>x.id)}
function startTopic(k){if(!topicPool(k).length)return toast('אין שאלות בנושא הזה');
 const ids=topicPool(k),fresh=ids.filter(id=>!S.seen[id]),old=ids.filter(id=>S.seen[id]);
 const queue=k<0?shuffle(ids):shuffle(fresh).concat(shuffle(old));
 sess={type:'practice',mode:'topic',title:k<0?'תרגול מעורבב':topicNames[k],items:queue.map(id=>({id,ord:order(allQ[id-1]),ans:null})),i:0,done:false,filter:'all'};
 Object.assign(browse,{filter:'all',search:'',top:0});go('quiz')
}
function showTopics(){
 const ic=['tacho','bus','eye','lanes','sign','gauge','car','view','shield'],tc=['t2','t4','t6','t1','t3','t7','t2','t8','t6'];
 const desc=PUB?PACK.desc:['שעות נהיגה ומנוחה וטכוגרף','אוטובוס, נוסעים ונהיגה ברכב ציבורי','עייפות, אלכוהול והסחות דעת','עקיפה, נתיבים ושינוי נתיב','תמרורים, זכות קדימה וחוקי התנועה','מרחקי תגובה, בלימה ועצירה','מערכות הרכב, בלמים וצמיגים','אורות, לילה, גשם ודרכים קשות','הרגלים, חגורות ומניעת תאונות'];
 const all=Q.length,seenAll=Q.filter(x=>S.seen[x.id]).length;
 const card=(k)=>{const ids=topicPool(k),done=ids.filter(id=>S.seen[id]).length,f=ids.length?done/ids.length:0;
  const t=k<0?'t1':tc[k%9],name=k<0?'כל החומר בערבוב':topicNames[k],p=k<0?'כל המאגר בסדר אקראי, מכל הנושאים.':desc[k];
  return `<button class="mode ${t}" data-topic="${k}"><span class="mtop"><span class="ic">${img(k<0?'mix':ic[k%9])}</span><span class="mmeta"><b>${done}/${ids.length}</b><span class="mbar3"><i style="width:${Math.round(f*100)}%"></i></span></span></span><h3>${name}</h3><p>${p}</p><span class="go">${done?'להמשיך':'להתחיל'} <span aria-hidden="true">←</span></span></button>`};
 app.innerHTML=`<section class="tophead"><h2>לימוד לפי נושאים</h2><p>בוחרים נושא ומתרגלים רק אותו. בכל נושא מתחילים בשאלות שעוד לא ענית עליהן.</p><div class="tpbar"><i style="width:${Math.round(seenAll/all*100)}%"></i></div><small>ענית על ${seenAll} מתוך ${all} שאלות</small></section>
 <section class="modes">${[-1,...topicNames.map((_,i)=>i)].map(card).join('')}</section>`;
 app.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>startTopic(+b.dataset.topic));
 app.querySelectorAll('.mode').forEach((b,i)=>setTimeout(()=>{b.classList.add('play');setTimeout(()=>b.classList.remove('play'),1600)},300+i*120));
}
function renderHome(){
  const seen=cnt(S.seen),w=cnt(S.wrong),m=cnt(S.marked),sk=shaky().length,ms=mastered(),pct=Math.round(ms/Q.length*100);
  const modes=[
    ['plan','t7','cal','מסלול למידה','משימות לכל יום',true],
    ['practice','t1','wheel','מצב תרגול','משוב אחרי כל תשובה',true],
    ['exam','t2','clip','מצב מבחן',EXAM_N+' שאלות · '+EXAM_MIN+' דקות',true],
    ['wrong','t3','redo','חזרה על שגויות','עד שעונים נכון',!!w],
    ['markedq','t4','bm','תרגול שמורות','עונים ומקבלים משוב',!!m],
    ['shaky','t6','bolt','שאלות לחיזוק','חזרה בימים שונים',!!sk],
    ['known','t8','okc','חזרה על נכונות','בודקים שעדיין זוכרים',!!known().length],
    ['study','t5','eye','למידת שמורות','התשובה מוצגת מיד',!!m]];
  app.innerHTML=`
  ${reviewHeader()}<section class="hero3"><div class="aur" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="h3t">
      <span class="kick">${(()=>{const h=new Date().getHours();return h<5?'לילה טוב':h<12?'בוקר טוב':h<17?'צהריים טובים':h<21?'ערב טוב':'לילה טוב'})()} · ${Q.length} שאלות בבנק</span>
      <h2>השליטה שלך בחומר</h2>
      <p>המד מציג את החלק במאגר שענית עליו נכון בפעם האחרונה, בלי השאלות שעדיין ברשימת החיזוק.</p>
      ${S.hist.length?`<div class="lvl">`:''}${(()=>{const L=S.hist[S.hist.length-1];if(!L)return '';const ok=examPassed(L.s,L.n||EXAM_N);return `<span class="dot" style="background:${ok?'#10b981':'#ef4444'}"></span>מבחן אחרון: <b style="font-weight:700;margin-inline-start:4px;color:${ok?'#059669':'#dc2626'}">${examScore(L.s,L.n||EXAM_N)}/100 · ${ok?'עברת':'לא עברת'}</b>`})()}${S.hist.length?'</div>':''}
    </div>
    <div class="gwrap">${gauge(pct,ms)}</div>
    ${(()=>{const M=mission();if(!M)return `<button class="pstrip" data-go="plan"><span class="pl1">${img('cal','sm')}<b>מסלול למידה</b><em>עוד לא הגדרת תאריך סיום לקורס</em></span><span class="pgo">להגדרה ←</span></button>`;
      const tot=M.ids.length+M.rev.length,dn=Object.keys((M.P.p.cur&&M.P.p.cur.a)||{}).length,f=tot?Math.min(1,dn/tot):1,lb=LB(),deep=Object.keys(lb).filter(id=>lb[id].b>=3).length;
      return `<button class="pstrip" data-go="plan"><span class="pl1">${img('cal','sm')}<b>מסלול למידה</b><em>${M.P.left>0?`עוד ${M.P.left} ימים · היום ${Math.min(dn,tot)}/${tot}${M.done||f>=1?' ✓':''} · ${deep} נלמדו לעומק`:'היום המבחן'}</em></span><span class="pbar2"><i style="--f:${f}"></i></span><span class="pgo">${M.done||f>=1?'למסלול':'להמשך'} ←</span></button>`})()}
    <div class="hstats">
      <div><b data-n="${seen}">0</b><span>שאלות שענית</span></div>
      <div><b data-n="${w}">0</b><span>שגויות לחזרה</span></div>
      <div><b data-n="${sk}">0</b><span>לחיזוק</span></div>
      <div><b data-n="${m}">0</b><span>שמורות</span></div>
    </div>
  </section>
  <div class="topicEntry"><button id="topics"><svg class="topicStack" viewBox="0 0 56 56" aria-hidden="true">
<defs><linearGradient id="ts1" x2="1" y2="1"><stop stop-color="#c4aaff"/><stop offset="1" stop-color="#6466e6"/></linearGradient><linearGradient id="ts2" x2=".85" y2="1"><stop stop-color="#86efff"/><stop offset="1" stop-color="#4782ff"/></linearGradient><linearGradient id="ts3" x2=".9" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#cadfff" stop-opacity=".76"/></linearGradient></defs>
<g stroke="white" stroke-opacity=".8" stroke-width="1.15" stroke-linejoin="round"><rect x="8" y="8" width="33" height="38" rx="8" fill="url(#ts1)" transform="rotate(-16 25 27)"/><rect x="15" y="5" width="33" height="38" rx="8" fill="url(#ts2)" transform="rotate(12 31 24)"/><rect x="12" y="14" width="34" height="35" rx="8" fill="url(#ts3)"/></g>
<g fill="url(#ts2)"><rect x="19" y="21" width="8" height="8" rx="2.5"/><rect x="31" y="21" width="8" height="8" rx="2.5"/><rect x="19" y="33" width="8" height="8" rx="2.5"/></g><rect x="31" y="33" width="8" height="8" rx="2.5" fill="url(#ts1)"/></svg><span>לימוד לפי נושאים<small>בחירת נושא ומעקב התקדמות</small></span></button></div>
  <section class="modes homeModes">${modes.map(([k,t,ic,h,p,on])=>`<button class="mode ${t}" data-m="${k}" ${on?'':'disabled'}><span class="mtop"><span class="ic">${icon(ic)}</span>${meta(k)}</span><h3>${h}</h3><p class="modeHint">${esc(p)}</p></button>`).join('')}</section>
  ${homeExams()}
  <p class="note">ההתקדמות, השמורות והשגויות נשמרות אוטומטית. סדר התשובות מתערבב בכל פעם.</p>`;
  bindExamLinks();
  bindReview();byId('topics').onclick=()=>go('topics');
  app.querySelectorAll('.mode').forEach(b=>b.onclick=()=>start(b.dataset.m));
  app.querySelectorAll('[data-go=plan]').forEach(b=>b.onclick=()=>go('plan'));
  countUp();
  app.querySelectorAll('.mode').forEach((b,i)=>setTimeout(()=>{b.classList.add('play');setTimeout(()=>b.classList.remove('play'),1600)},400+i*180));
  const off=418.9*(1-pct/100),ga=document.getElementById('garc'),gb=document.getElementById('garc2'),nd=document.getElementById('needle');
  const ign=!window.__ign&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(ign){window.__ign=1;const gw=app.querySelector('.gauge');gw.classList.add('ign');requestAnimationFrame(()=>requestAnimationFrame(()=>{ga.style.strokeDashoffset=0;gb.style.strokeDashoffset=0;nd.style.transform='rotate(120deg)';app.querySelectorAll('.gauge .gdot').forEach(c=>c.classList.add('on'))}));
    setTimeout(()=>{gw.classList.remove('ign');app.querySelectorAll('.gauge .gdot').forEach(c=>c.classList.remove('on'))},900)}
  setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{ga.style.strokeDashoffset=off;gb.style.strokeDashoffset=off;nd.style.transform=`rotate(${-120+240*pct/100}deg)`;app.querySelectorAll('.gauge .gdot').forEach(c=>{if(+c.dataset.p<=pct)c.classList.add('on')});const sh=document.getElementById('gshim');if(sh&&pct>2){const L=418.9*pct/100;sh.style.setProperty('--L',L);sh.classList.add('run')}})),ign?1000:0);
}

function dailyQ(){
  const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
  const q=Q[(day*37)%Q.length];
  let r=day;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280};
  const idx=q.o.map((_,i)=>i).sort(()=>rnd()-.5);
  const all=idx.findIndex(i=>/^כל התשובות/.test(q.o[i]));if(all>-1)idx.push(idx.splice(all,1)[0]);
  return `<section class="daily" id="daily"><div class="dh">${img('bullseye','dq')}<div><span class="dk">שאלת היום</span><b>${esc(q.q)}${photo(q.id)}</b></div></div>
  <div class="dopts">${idx.map((i,n)=>`<button class="dopt" data-ok="${i===0?1:0}"><span>${'אבגדהוזח'[n]}</span>${esc(q.o[i])}</button>`).join('')}</div>
  <p class="dmsg" id="dmsg">בחר תשובה. שאלה חדשה מחכה לך כל יום.</p></section>`;
}
function bindDaily(){
  const box=document.getElementById('daily');if(!box)return;
  box.querySelectorAll('.dopt').forEach(b=>b.onclick=()=>{
    if(box.classList.contains('done'))return;box.classList.add('done');
    const ok=b.dataset.ok==='1';
    box.querySelectorAll('.dopt').forEach(x=>{if(x.dataset.ok==='1')x.classList.add('good')});
    if(!ok)b.classList.add('bad');
    document.getElementById('dmsg').textContent=ok?'מעולה! צדקת. נתראה מחר עם שאלה חדשה.':'כמעט. התשובה הנכונה מסומנת בירוק.';
    if(ok)confetti(b);
  });
}
function confetti(el){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const r=el.getBoundingClientRect(),C=['#10b981','#34d399','#a7f3d0','#cbd5e1','#94a3b8'];
  for(let i=0;i<36;i++){const d=document.createElement('i');d.className='cf';
    const a=Math.random()*Math.PI*2,v=60+Math.random()*120;
    d.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${C[i%5]};--x:${Math.cos(a)*v}px;--y:${Math.sin(a)*v-80}px;--r:${Math.random()*720-360}deg`;
    document.body.appendChild(d);setTimeout(()=>d.remove(),1300)}
}
function meta(k){
  const last=S.hist[S.hist.length-1],best=S.hist.reduce((a,h)=>Math.max(a,h.s),0);
  const P7=planInfo();const v={plan:[P7?(P7.left>0?`עוד ${P7.left} ימים`:'יום המבחן'):'חדש',P7?Math.min(1,(P7.today-P7.p.start)/P7.T):null],practice:[`${S.pos}/${Q.length}`,S.pos/Q.length],exam:[S.hist.length?`שיא ${examScore(best)}/100`:'עוד לא נבחנת',S.hist.length?best/EXAM_N:0],
    wrong:[`${cnt(S.wrong)} שאלות`,null],shaky:[`${shaky().length} שאלות`,null],markedq:[`${cnt(S.marked)} שאלות`,null],known:[`${known().length} שאלות`,null],study:[`${cnt(S.marked)} שאלות`,null]}[k];
  return `<span class="mmeta"><b>${v[0]}</b>${v[1]!==null?`<span class="mbar3"><i style="width:${Math.round(v[1]*100)}%"></i></span>`:''}</span>`;
}
function countUp(){
  const els=app.querySelectorAll('[data-n]'),t0=performance.now(),D=900;
  const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step=t=>{const k=rm?1:Math.min(1,(t-t0)/D),e=1-(1-k)**3;els.forEach(el=>el.textContent=Math.round(+el.dataset.n*e));if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}

const P={
 car:{c:['#2f6bff','#7aa7ff'],b:'<circle cx="42" cy="22" r="17"/>',f:'M6 42Q6 33 15 32L22 21Q25 17 30 17H40Q45 17 47 21L53 32Q60 33 60 42V47H6Z',
  d:'<path class="w" d="M26 23H44M14 38H18M48 38H52" opacity=".9"/><g class="wh"><circle class="k" cx="19" cy="48" r="7"/><circle class="w" cx="19" cy="48" r="3.5" style="stroke-width:2.2"/><path class="w" d="M19 44.5V51.5" style="stroke-width:1.6"/></g><g class="wh"><circle class="k" cx="47" cy="48" r="7"/><circle class="w" cx="47" cy="48" r="3.5" style="stroke-width:2.2"/><path class="w" d="M47 44.5V51.5" style="stroke-width:1.6"/></g>'},
 exam:{c:['#7c4dff','#b69bff'],b:'<rect x="6" y="6" width="30" height="40" rx="8"/><rect x="13" y="2" width="16" height="9" rx="4"/>',f:'M38 19A20 20 0 1 1 37.99 19Z',
  d:'<path class="w" d="M34 13H42M38 13V19M53 25L56 22"/><path class="w" d="M38 26V27M51 39H50M38 52V51M25 39H26" style="stroke-width:2.4"/><g class="hand"><path class="w" d="M38 39V29"/></g><circle class="wf" cx="38" cy="39" r="3"/>'},
 warn:{c:['#ef4444','#ff8f7a'],b:'<circle cx="42" cy="22" r="18"/>',f:'M28 8Q32 2 36 8L60 50Q63 56 56 56H8Q1 56 4 50Z',
  d:'<g class="ex"><path class="w" d="M32 22V38" style="stroke-width:4.4"/><circle class="wf" cx="32" cy="47" r="3"/></g>'},
 tgt:{c:['#f59e0b','#ffcf6b'],b:'<circle cx="28" cy="36" r="24"/>',f:'M28 22A14 14 0 1 1 27.99 22Z',
  d:'<circle class="w ring2" cx="28" cy="36" r="14" style="stroke-width:2"/><circle class="wf" cx="28" cy="36" r="4"/><g class="arr"><path class="w" d="M30 34L56 8"/><path class="w" d="M48 6H58V16" /></g>'},
 sav:{c:['#0ea5a0','#5ee0d3'],b:'<path d="M10 4H38Q42 4 42 8V58L24 46L6 58V8Q6 4 10 4Z"/>',f:'M42 18L46.7 27.6L57.3 29.1L49.7 36.6L51.5 47.1L42 42.1L32.5 47.1L34.3 36.6L26.7 29.1L37.3 27.6Z',
  d:'<g class="an st"><path class="w" d="M42 26V34M38 30H46" style="stroke-width:2.4"/></g>'},
 bk:{c:['#16a34a','#6ee7a0'],b:'<rect x="4" y="8" width="30" height="42" rx="6" transform="rotate(-8 19 29)"/>',f:'M8 16Q20 11 32 18Q44 11 56 16V52Q44 47 32 54Q20 47 8 52Z',
  d:'<path class="w" d="M32 19V52" style="stroke-width:2"/><g class="pg"><path class="w" d="M38 24Q44 21 50 23M38 31Q44 28 50 30M38 38Q44 35 50 37" style="stroke-width:2.2"/></g><path class="w" d="M14 24Q20 21 26 23M14 31Q20 28 26 30" style="stroke-width:2.2"/>'},
 okc:{c:['#10b981','#6ee7b7'],b:'<rect x="30" y="4" width="30" height="30" rx="9"/>',f:'M32 10A22 22 0 1 1 31.99 10Z',
  d:'<path class="w ck" d="M21 32L29 40L44 25" style="stroke-width:3.6"/>'},
 cal:{c:['#0ea5e9','#7dd3fc'],b:'<circle cx="46" cy="18" r="16"/>',f:'M10 16Q10 10 16 10H48Q54 10 54 16V50Q54 56 48 56H16Q10 56 10 50Z',
  d:'<path class="w" d="M22 5V14M42 5V14M10 24H54" style="stroke-width:2.6"/><path class="w ck" d="M23 39L29 45L41 33"/>'},
 light:{c:['#16a34a','#6ee7a0'],b:'<circle cx="44" cy="44" r="16"/>',f:'M28 4H40Q50 4 50 14V50Q50 60 40 60H28Q18 60 18 50V14Q18 4 28 4Z',
  d:'<circle class="w" cx="34" cy="16" r="5" style="stroke-width:2.4"/><circle class="w" cx="34" cy="32" r="5" style="stroke-width:2.4"/><circle class="wf glow" cx="34" cy="48" r="5.5"/>'},
 fire:{c:['#f97316','#fdba74'],b:'<circle cx="40" cy="42" r="18"/>',f:'M32 4C36 14 48 20 48 37A16 16 0 0 1 16 37C16 28 20 24 24 19C24 28 28 31 31 31C27 21 28 11 32 4Z',
  d:'<path class="w" d="M32 53A7 7 0 0 1 25 46C25 41 30 39 32 35C34 39 39 42 39 46A7 7 0 0 1 32 53Z" style="stroke-width:2.4"/>'},
 trophy:{c:['#f59e0b','#fde68a'],b:'<circle cx="22" cy="22" r="18"/><rect x="20" y="48" width="24" height="10" rx="3"/>',f:'M16 6H48V22Q48 38 32 40Q16 38 16 22Z',
  d:'<path class="kc" d="M16 12H9Q8 26 19 30M48 12H55Q56 26 45 30M32 40V50"/><path class="wf" d="M32 13L34.4 18L39.8 18.6L35.8 22.2L36.9 27.6L32 24.9L27.1 27.6L28.2 22.2L24.2 18.6L29.6 18Z"/>'},
 flag:{c:['#64748b','#cbd5e1'],b:'<circle cx="44" cy="22" r="16"/>',f:'M16 8Q26 2 36 8T56 8V34Q46 40 36 34T16 34Z',
  d:'<path class="kc" d="M14 5V60" style="stroke-width:4"/><path class="wf" opacity=".9" d="M16 10H26V21H16ZM36 10H46V21H36ZM26 21H36V32H26ZM46 21H56V32H46Z" clip-path="none"/>'},
 mix:{c:['#2f6bff','#7aa7ff'],b:'<circle cx="46" cy="18" r="15"/>',f:'M8 18Q8 8 18 8H46Q56 8 56 18V46Q56 56 46 56H18Q8 56 8 46Z',
  d:'<path class="w" d="M18 24H24Q30 24 34 32T44 40H48M18 40H24Q28 40 30 37M36 27Q39 24 44 24H48" style="stroke-width:3"/><path class="w" d="M44 19L49 24L44 29M44 35L49 40L44 45" style="stroke-width:3"/>'},
 tacho:{c:['#7c4dff','#b69bff'],b:'<rect x="34" y="4" width="26" height="26" rx="8"/>',f:'M32 8A24 24 0 1 1 31.99 8Z',
  d:'<path class="w" d="M32 14V18M50 32H46M32 50V46M14 32H18" style="stroke-width:2.6"/><g class="hand"><path class="w" d="M32 32L41 23" style="stroke-width:3.2"/></g><circle class="wf" cx="32" cy="32" r="3.4"/>'},
 bus:{c:['#0ea5a0','#5ee0d3'],b:'<circle cx="46" cy="16" r="14"/>',f:'M10 14Q10 6 18 6H46Q54 6 54 14V48H10Z',
  d:'<path class="w" d="M15 14H49V28H15ZM32 14V28M16 38H21M43 38H48" style="stroke-width:2.4"/><circle class="k" cx="20" cy="51" r="6"/><circle class="k" cx="44" cy="51" r="6"/><circle class="w" cx="20" cy="51" r="2.6" style="stroke-width:2"/><circle class="w" cx="44" cy="51" r="2.6" style="stroke-width:2"/>'},
 eye:{c:['#f97316','#fdba74'],b:'<circle cx="46" cy="18" r="15"/>',f:'M4 34Q32 4 60 34Q32 62 4 34Z',
  d:'<circle class="w" cx="32" cy="34" r="9" style="stroke-width:3"/><circle class="wf" cx="32" cy="34" r="3.6"/>'},
 lanes:{c:['#2f6bff','#7aa7ff'],b:'<circle cx="16" cy="16" r="14"/>',f:'M22 4H42L58 60H6Z',
  d:'<path class="w" d="M32 10V16M32 24V30M32 38V44M32 52V56" style="stroke-width:3"/><path class="w" d="M44 46V30L38 36M44 30L50 36" style="stroke-width:2.8"/>'},
 sign:{c:['#e11d74','#f9a8d4'],b:'<rect x="36" y="36" width="24" height="24" rx="7"/>',f:'M32 4L60 32L32 60L4 32Z',
  d:'<path class="w" d="M32 20V36" style="stroke-width:4.4"/><circle class="wf" cx="32" cy="44" r="3"/>'},
 gauge:{c:['#2563eb','#93c5fd'],b:'<circle cx="48" cy="16" r="13"/>',f:'M6 46A26 26 0 0 1 58 46Q58 52 52 52H12Q6 52 6 46Z',
  d:'<path class="w" d="M14 42H17M32 24V27M47 42H50M20 30L22 32M44 30L42 32" style="stroke-width:2.6"/><g class="hand"><path class="w" d="M32 44L42 30" style="stroke-width:3.4"/></g><circle class="wf" cx="32" cy="44" r="3.4"/>'},
 view:{c:['#0d9488','#5eead4'],b:'<circle cx="16" cy="18" r="14"/>',f:'M30 10Q48 10 52 32Q48 54 30 54Q24 54 24 48V16Q24 10 30 10Z',
  d:'<path class="w" d="M18 20H6M18 32H4M18 44H6" style="stroke-width:3"/><path class="w" d="M34 22Q42 24 44 32" style="stroke-width:2.6"/>'},
 shield:{c:['#ea580c','#fdba74'],b:'<circle cx="48" cy="18" r="14"/>',f:'M32 4L56 12V30Q56 50 32 60Q8 50 8 30V12Z',
  d:'<path class="w ck" d="M21 32L29 40L43 26" style="stroke-width:3.6"/>'},
};
let gid=0;
const GMAP={automobile:'car',stopwatch:'exam',warning:'warn',bullseye:'tgt',bookmark:'sav',open_book:'bk',vertical_traffic_light:'light',fire:'fire',trophy:'trophy',chequered_flag:'flag'};
function img(k,cls){
  const key=GMAP[k]||k,p=P[key],i='g'+(gid++);
  return `<span class="gi ${key} ${cls||'i3d'}" style="--c1:${p.c[0]};--c2:${p.c[1]}" aria-hidden="true"><svg viewBox="0 0 64 64">
  <defs>
   <linearGradient id="${i}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c[1]}"/><stop offset="1" stop-color="${p.c[0]}"/></linearGradient>
   <linearGradient id="${i}g" x1="0" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".6" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
   <filter id="${i}f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>
   <filter id="${i}s" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="${p.c[0]}" flood-opacity=".35"/></filter>
   <clipPath id="${i}c"><path d="${p.f}"/></clipPath>
  </defs>
  <g class="b"><g fill="url(#${i}a)">${p.b}</g></g>
  <g class="f" filter="url(#${i}s)"><path d="${p.f}" fill="${p.c[0]}" fill-opacity=".22"/>
   <g clip-path="url(#${i}c)"><g class="b2" filter="url(#${i}f)" fill="url(#${i}a)">${p.b}</g><path d="${p.f}" fill="url(#${i}g)"/></g>
   <path class="o" d="${p.f}"/></g>
  <g class="d">${p.d}</g></svg></span>`;
}
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></linearGradient></defs></svg>');
const IMAP={okc:'okc',cal:'cal',wheel:'automobile',clip:'stopwatch',redo:'warning',bolt:'bullseye',bm:'bookmark',eye:'open_book'};
function icon(n){
  if(n==="bm")return STAR;
  if(IMAP[n])return img(IMAP[n]);
  /* duotone illustrated icons, 48x48: soft fill + crisp white lines */
  const F='fill="#fff" fill-opacity=".28"',W='fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const p={
  road:`<path d="M17 6h14l9 36H8z" ${F}/><path d="M17 6 8 42M31 6l9 36" ${W}/><path d="M24 9v5M24 20v6M24 32v7" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="24" r="0"/>`,
  clip:`<rect x="10" y="8" width="28" height="34" rx="5" ${F}/><rect x="10" y="8" width="28" height="34" rx="5" ${W}/><rect x="17" y="4" width="14" height="8" rx="3" fill="#fff"/><path d="m16 23 4 4 8-8" ${W}/><path d="M17 34h14" ${W}/><circle cx="36" cy="36" r="9" fill="#fff"/><path d="M36 31v5l3 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  redo:`<path d="M24 5 44 40H4z" ${F}/><path d="M24 5 44 40H4z" ${W}/><path d="M24 17v11" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="24" cy="34" r="2.3" fill="#fff"/>`,
  bolt:`<circle cx="24" cy="24" r="18" ${F}/><circle cx="24" cy="24" r="11" ${W}/><circle cx="24" cy="24" r="4" fill="#fff"/><path d="M24 2v8M24 38v8M2 24h8M38 24h8" ${W}/>`,
  bm:`<path d="M13 5h22a2 2 0 0 1 2 2v36l-13-8-13 8V7a2 2 0 0 1 2-2z" ${F}/><path d="M13 5h22a2 2 0 0 1 2 2v36l-13-8-13 8V7a2 2 0 0 1 2-2z" ${W}/><path d="m24 12 2.4 4.8 5.3.8-3.8 3.7.9 5.2-4.8-2.5-4.8 2.5.9-5.2-3.8-3.7 5.3-.8z" fill="#fff"/>`,
  eye:`<path d="M4 11c7 0 14 2 20 6 6-4 13-6 20-6v26c-7 0-14 2-20 6-6-4-13-6-20-6z" ${F}/><path d="M4 11c7 0 14 2 20 6 6-4 13-6 20-6v26c-7 0-14 2-20 6-6-4-13-6-20-6zM24 17v26" ${W}/><path d="M10 19c3 0 6 .7 9 2M10 26c3 0 6 .7 9 2M29 21c3-1.3 6-2 9-2M29 28c3-1.3 6-2 9-2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,
  wheel:`<circle cx="24" cy="24" r="19" ${F}/><circle cx="24" cy="24" r="19" ${W}/><circle cx="24" cy="24" r="5" fill="#fff"/><path d="M5.5 21h13M29.5 21h13M24 29v14" ${W}/>`,
  book:`<path d="M10 7h26v34H14a4 4 0 0 1-4-4z" ${F}/><path d="M10 7h26v34H14a4 4 0 0 1-4-4zM10 37a4 4 0 0 1 4-4h22" ${W}/>`}[n];
  return `<svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`;
}

document.getElementById('logo').innerHTML=img('vertical_traffic_light','lg');
// Exam identity is separate from the ID used for saving progress and reviewing answers.
function examText(text){
  return text.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
}
// Reviewed paraphrases in the question bank. Match by wording so reordering the bank is safe.
const examAliases=new Map();
const aliases={"3864213675": 3864213675, "2591674540": 3864213675, "3826408126": 3864213675, "862245602": 862245602, "3096920763": 862245602, "2976527031": 2976527031, "1142449664": 2976527031, "1170498728": 1170498728, "3924819866": 1170498728, "3084881482": 1170498728, "2614553336": 2614553336, "903075332": 2614553336, "1087216216": 2614553336, "2150366555": 2614553336, "2612212971": 2614553336, "4212467980": 2614553336, "3127031143": 2614553336, "183610058": 183610058, "146814117": 183610058, "3475663850": 3475663850, "271065537": 3475663850, "692771220": 692771220, "234988276": 692771220, "3232059680": 692771220, "3669802521": 3669802521, "62325277": 3669802521, "2053922131": 3669802521, "3248045904": 3248045904, "4105359227": 3248045904, "736714866": 736714866, "3008958062": 736714866, "3086404033": 3086404033, "1970554156": 3086404033, "1561840012": 3086404033, "632925392": 3086404033, "1913782802": 1913782802, "1645838684": 1913782802, "2033112870": 2033112870, "1459224382": 2033112870, "2612034561": 2612034561, "395456493": 2612034561, "3089582718": 3089582718, "1650379668": 3089582718, "3045085135": 3045085135, "275799391": 3045085135, "2760625011": 2760625011, "678643515": 2760625011, "4096704029": 4096704029, "3429138029": 4096704029, "2937442383": 2937442383, "334979652": 2937442383, "3755367357": 3755367357, "2710864662": 3755367357, "854515638": 3755367357, "1417825976": 1417825976, "91991606": 1417825976, "3700673447": 3700673447, "4243937509": 3700673447, "3635265857": 3635265857, "124433260": 3635265857, "3325409864": 3635265857, "551926088": 3635265857, "4259358543": 3635265857, "591052176": 591052176, "2513336654": 591052176, "1983023011": 1983023011, "2833332588": 1983023011, "1703975305": 1703975305, "1443778087": 1703975305, "696879628": 1703975305, "2198632448": 2198632448, "512131642": 2198632448, "2277345768": 2277345768, "3514514077": 2277345768, "3628194527": 3628194527, "2480300094": 3628194527, "2569149848": 2569149848, "2241943623": 2569149848, "3577470659": 3577470659, "3216459293": 3577470659, "2428987704": 2428987704, "2320373213": 2428987704, "2867611800": 2867611800, "2048538220": 2867611800, "1825838605": 1825838605, "4215526947": 1825838605, "2815888528": 2815888528, "635382165": 2815888528, "2650656156": 2650656156, "1337209346": 2650656156, "3917733845": 3917733845, "1362467512": 3917733845, "2006362026": 2006362026, "2280710727": 2006362026};
for(const q of Q){
 const prompt=examText(q.q);let h=2166136261;
 for(const c of prompt)h=Math.imul(h^c.charCodeAt(0),16777619);
 if(aliases[h>>>0])examAliases.set(prompt,'group'+aliases[h>>>0]);
}
if(PUB)for(const group of [[173,194],[205,78],[210,9,20],[211,41],[213,40],[214,34],[215,45],[216,46],[217,21,27],[218,54],[219,6],[220,67],[221,59,207],[225,81,82],[226,84,86],[227,88,89],[228,90],[229,91,92],[230,93],[231,95],[253,141],[257,112],[258,108],[259,133],[260,135],[262,155],[1,8,16,33],[22,28,38]])for(const id of group)examAliases.set(examText(allQ[id-1].q),examText(Q[group[0]-1].q));
const examGroups=new Map();
for(const q of Q){
  const prompt=examText(q.q),key=examAliases.get(prompt)||prompt;
  if(!examGroups.has(key))examGroups.set(key,[]);
  examGroups.get(key).push(q.id);
}

function selectExamIds(){
  // Rotate across submitted exams, including after a reload. Legacy summaries have no rows.
  const lastSeen=new Map();
  let round=0;
  for(const entry of S.hist){
    if(!entry.rows)continue;
    round++;
    for(const [key] of entry.rows)lastSeen.set(key,round);
  }
  const last=id=>lastSeen.get(questionKeys[id])||0;
  const focus=[],general=[];
  for(const ids of examGroups.values()){
    const weak=ids.filter(id=>S.wrong[id]||S.h[id]?.sh);
    const saved=ids.filter(id=>S.marked[id]);
    const preferred=weak.length?weak:saved;
    const options=preferred.length?preferred:ids;
    const id=options.length===1?options[0]:shuffle(options).sort((a,b)=>last(a)-last(b))[0];
    const seen=Math.max(...ids.map(last));
    (preferred.length?focus:general).push({id,seen,weak:weak.length>0});
  }
  // Randomize ties, then give unseen and least recently tested questions priority.
  const rotate=list=>shuffle(list).sort((a,b)=>a.seen-b.seen);
  const pool=rotate(focus),others=rotate(general);
  const fresh=pool.filter(x=>!round||x.seen!==round);
  // The first mistakes may all come from the latest exam. Still practice a subset.
  const weak=pool.filter(x=>x.weak),dueWeak=fresh.filter(x=>x.weak);
  const candidates=dueWeak.length||weak.length<2?dueWeak:weak;
  const saved=fresh.filter(x=>!x.weak);
  const limit=Math.min(EXAM_REVIEW_MAX,Math.ceil(pool.length/2));
  const picked=new Set();
  function add(list,until){
    for(const item of list){
      if(picked.size>=until)break;
      picked.add(item.id);
    }
  }
  const weakLimit=Math.min(EXAM_WEAK_TARGET,Math.ceil(weak.length/2));
  add(candidates,Math.min(limit,weakLimit));
  add(saved,Math.min(limit,picked.size+(EXAM_REVIEW_MAX-EXAM_WEAK_TARGET)));
  add(fresh,limit);
  add(others,EXAM_N);
  // If almost the whole bank is bookmarked or needs review, fill only from unused groups.
  add(pool,EXAM_N);
  return picked.size===EXAM_N?shuffle([...picked]):null;
}

function start(m,retain=false){
  if(!retain)Object.assign(browse,{filter:m==='markedq'?'marks':'all',search:'',top:0});
  let ids,type='practice',title;
  if(m==='practice'){ids=Q.map(q=>q.id);title='מצב תרגול'}
  else if(m==='wrong'){ids=shuffle(Object.keys(S.wrong).map(Number));title='חזרה על שגויות'}
  else if(m==='shaky'){ids=shuffle(shaky());title='שאלות לחיזוק'}
  else if(m==='markedq'){ids=shuffle(Object.keys(S.marked).map(Number));title='תרגול שמורות'}
  else if(m==='study'){return go('study')}
  else if(m==='plan'){return go('plan')}
  else if(m==='known'){ids=shuffle(known());title='חזרה על שאלות שעניתי נכון'}
  else {type='exam';title='מבחן';
    ids=selectExamIds();
    if(!ids){toast('אין מספיק שאלות שונות ליצירת מבחן מלא');return false}
  }
  const pa=m==='practice'?(S.pa||{}):{};
  sess={type,mode:m,title,items:ids.map(id=>({id,ord:order(allQ[id-1]),ans:pa[id]!==undefined?pa[id]:null})),i:m==='practice'?Math.min(S.pos,ids.length-1):0,done:false,filter:'all',end:m==='exam'?Date.now()+EXAM_MIN*6e4:0};
  go('quiz');
  return true;
}

function optHTML(q,it,reveal){
  return it.ord.map((oi,k)=>{
    let c='';
    if(reveal){if(oi===0)c='ok';else if(it.ans===oi)c='bad'}
    else if(it.ans===oi)c='sel';
    const mk=c==='ok'?V:c==='bad'?X:'';
    return `<button class="opt ${c}" data-k="${k}" data-o="${oi}" ${reveal?'disabled':''}><span class="l">${L[k]}</span><span class="t">${esc(q.o[oi])}</span><span class="m">${mk}</span></button>`;
  }).join('');
}
/* explanations: distance rules (braking grows by the square of speed) */
const XT={brake:[28, 164, 179, 300, 313, 328, 427],react:[82, 311, 316],stop:[84, 343, 399, 423]};
const xTopic=id=>PUB?null:Object.keys(XT).find(k=>XT[k].includes(id));
const BULB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>';
const XD=PACK.x;const GD=PUB?{g:[],i:[],caution:PACK.caution}:PACK;
function xplBtn(id){return XD[id-1]?`<button class="xpl" data-xpl="${id}">${BULB}הסבר פשוט</button>`:''}
function lessonWarning(id){return (GD).caution.includes(id)}
function lesson(id,x,preview,dist=''){
  const warn=lessonWarning(id);
  const terms=(GD.i[id-1]||[]).map(i=>GD.g[i]);
  return `<div class="xs lesson" role="dialog" aria-modal="true" aria-label="הסבר לשאלה ${id}">
  <p class="sub">${bank} · ${label(id)}</p>
  <div class="xb hl"><b class="t">מה בעצם שואלים?</b><p>${esc(x[0])}</p></div>
  ${warn?'<p class="notice">כדאי לקרוא את ההסבר לפני שמסתמכים על התשובה במאגר.</p>':''}
  <details ${preview?'':'open'}><summary>איך מגיעים לתשובה?</summary>
  <p class="why">${esc(x[1])}</p>
  <details class="answer" ${preview?'':'open'}><summary>${warn?'מה מסומן במאגר?':'התשובה במאגר'}</summary>
  <p>${esc(RAW[id-1][1])}</p></details></details>
  ${dist?`<details><summary>איך מבדילים בין המרחקים?</summary>${dist}</details>`:''}
  ${terms.length?`<details><summary>מילים שכדאי להכיר</summary>${terms.map(([t,v])=>`<p><strong>${esc(t)}</strong> · ${esc(v)}</p>`).join('')}</details>`:''}
  <button class="btn p cls" data-xclose>${preview?'חזרה לשאלה':'הבנתי'}</button></div>`;
}
function openXpl(id,preview=false){
  try{clearTimeout(autoT)}catch(e){}const nb=document.querySelector('#next.cd');if(nb)nb.classList.remove('cd');
  const html=lessonHTML(id,preview);
  showLesson(html);
}
function lessonHTML(id,preview){
  const k=PACK.edited[id]?null:xTopic(id);
  const x=XD[id-1]||['',''];
  const dist=k?`<h3 style="margin-top:18px">מרחק תגובה, בלימה ועצירה</h3><p class="sub">שלושה מרחקים, ולכל אחד כלל משלו</p>
  <div class="xb ${k==='react'?'hl':''}"><b class="t">מרחק תגובה</b><p>מהרגע שזיהית סכנה ועד תחילת התגובה. אם זמן התגובה זהה, המרחק משתנה לפי המהירות.</p><p><b>גדל באותו יחס כמו המהירות.</b></p><div class="rule"><span>מהירות פי 2 ← מרחק פי 2</span><span>מהירות חצי ← מרחק חצי</span></div><p class="ex">דוגמה: 40 קמ״ש = 8.5 מטר, אז 80 קמ״ש = 17 מטר</p></div>
  <div class="xb ${k==='brake'?'hl':''}"><b class="t">מרחק בלימה</b><p>מהרגע שלחצת על הבלם ועד שהרכב עוצר.</p><p><b>באותם תנאי בלימה, גדל לפי ריבוע המהירות.</b></p><div class="rule"><span>מהירות פי 2 ← מרחק פי 4</span><span>מהירות פי 3 ← מרחק פי 9</span></div>
  <p class="ex">דוגמה: 30 קמ״ש = 5 מטר. 60 קמ״ש הוא פי 2 במהירות, ולכן 2×2 = פי 4, כלומר 5×4 = 20 מטר</p></div>
  <div class="xb ${k==='stop'?'hl':''}"><b class="t">מרחק עצירה</b><p>הכול ביחד: <b>מרחק תגובה + מרחק בלימה</b>.</p></div>
  <div class="tip"><b>טיפ בלי חישוב, "כפול בכפול":</b> כמה פעמים המהירות גדלה? כופלים את המספר בעצמו. בבלימה פי 2 הופך לפי 4. בתגובה פי 2 נשאר פי 2.<br><b>למה בבלימה פי 4?</b> כשנוסעים פי 2 מהר, בכל שנייה האוטו עובר פי 2 יותר דרך, וגם הבלמים צריכים פי 2 יותר שניות לעצור אותו. 2 × 2 = 4. בזמן התגובה עוד לא בולמים, רק נוסעים, ולכן שם זה רק פי 2.</div>`:'';
  return lesson(id,x,preview,dist);
}
function openFeedback(kind,qid){cloud.report(groupKey,qid||0)}
function showLesson(html){
  const ov=document.createElement('div');ov.className='xov';ov.innerHTML=html;document.body.appendChild(ov);
  requestAnimationFrame(()=>ov.classList.add('on'));
  const close=()=>{ov.classList.remove('on');setTimeout(()=>ov.remove(),220);document.removeEventListener('keydown',esc_)};
  const esc_=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',esc_);
  ov.onclick=e=>{if(e.target===ov||e.target.closest('[data-xclose]'))close()};
  ov.querySelector('[data-xclose]').focus({preventScroll:true});ov.querySelector('.xs').scrollTop=0;
}
document.onclick=(e=>{const b=e.target.closest('[data-xpl]');if(b)openXpl(+b.dataset.xpl,b.classList.contains("qhelp"))});
function markBtn(id){return `<button class="mark ${isM(id)?'on':''}" data-mark="${id}" aria-pressed="${isM(id)}">${isM(id)?STAR:STARO}<span>${isM(id)?'שמורה לחזרה':'שמור לחזרה'}</span></button>`}
function bindMarks(root){root.querySelectorAll('[data-mark]').forEach(b=>b.onclick=()=>{const id=+b.dataset.mark;toggleMark(id);if(view==='quiz'&&sess?.type==='practice'){clearTimeout(autoT);if(sess.mode==='markedq')syncSaved(sess);renderQuiz();return}b.outerHTML=markBtn(id);bindMarks(root)})}

const pic=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="'+({book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',save:'M5 21V5Q5 3 7 3H17Q19 3 19 5V21L12 16Z',left:'M20 12H4L10 6M4 12L10 18',right:'M4 12H20L14 6M20 12L14 18',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',swap:'M3 8H21L16 3M21 16H3L8 21',ok:'M4 12L10 18L20 6',no:'M6 6L18 18M6 18L18 6',down:'M6 9L12 15L18 9',chart:'M5 20V13M12 20V4M19 20V9'}[k])+'"/></svg>'
const byId=id=>document.getElementById(id)
const browse={filter:'all',search:'',top:0}
function practiceDialog(title){
 clearTimeout(autoT)
 const el=document.createElement('dialog')
 el.className='practiceDialog'
 el.setAttribute('aria-label',title)
 el.innerHTML='<div class="flex"><h3>'+esc(title)+'</h3><button aria-label="סגירה" autofocus>'+pic('no')+'</button></div><div class="contents"></div>'
 document.body.append(el)
 el.querySelector('button').onclick=()=>el.close()
 el.onclose=()=>el.remove()
 el.showModal()
 return el
}
function openDirectory(filter){
 const s=sess,cur=s?.items[s.i]?.id
 if(filter){browse.filter=filter;browse.search='';browse.top=0}
 const modal=practiceDialog('מאגר השאלות')
 modal.querySelector('.contents').innerHTML='<div class="small">'+bank+' · '+Q.length+' שאלות</div><input type="search" id="find" placeholder="חיפוש לפי מספר או מילים בשאלה" aria-label="חיפוש שאלות"><div id="filters"></div><div id="rows"></div>'
 const list=modal.querySelector('#rows'),find=modal.querySelector('#find'),tabs=modal.querySelector('#filters')
 find.value=browse.search
 let ids,changed=false
 function draw(){
 const term=browse.search.trim(),f=browse.filter
 tabs.innerHTML=[['all','הכול'],['marks','שמורות ('+cnt(S.marked)+')'],['wrong','שגויות'],['open','לא נענו']].map(([key,label])=>'<button data-filter="'+key+'" aria-pressed="'+(key===f)+'">'+label+'</button>').join('')
 ids=Q.filter(({id,q})=>(f==='all'||(f==='marks'?isM(id):f==='wrong'?S.wrong[id]:!S.seen[id]))&&(!term||(/^\d+$/.test(term)?(id===Number(term)||(PUB&&id>170&&id-170===Number(term))):q.includes(term)))).map(q=>q.id)
 list.innerHTML=ids.map(id=>`<div class="item ${id===cur?'current':''}"><button class="question" data-id="${id}"><small>${label(id)}${id===cur?' · כאן עצרת':''}${S.wrong[id]?' · שגויה':S.seen[id]?' · נענתה':''}</small>${esc(allQ[id-1].q)}</button><button aria-label="${isM(id)?'הסרת סימון':'סימון'} שאלה ${id}" aria-pressed="${isM(id)}" data-save="${id}">${isM(id)?STAR:STARO}</button></div>`).join('')||'<p class="empty">'+(term?'לא נמצאו שאלות מתאימות':f==='marks'?'אין עדיין שמורות. בחרו ״הכול״ ולחצו על הסימנייה לצד שאלה.':'אין שאלות בסינון הזה')+'</p>'
 list.scrollTop=browse.top
 }
 tabs.onclick=e=>{const t=e.target.closest('[data-filter]');if(t){browse.filter=t.dataset.filter;browse.top=0;draw()}}
 find.oninput=()=>{browse.search=find.value;browse.top=0;draw()}
 list.onscroll=()=>{if(modal.open)browse.top=list.scrollTop}
 list.onclick=e=>{
 const t=e.target.closest('button');if(!t)return
 browse.top=list.scrollTop
 if(t.dataset.save){toggleMark(+t.dataset.save);changed=true;draw();return}
 const id=+t.dataset.id,f=browse.filter
 changed=false;list.onscroll=null;modal.close()
 if(f==='all'){
   if(s?.mode==='practice'){s.i=s.items.findIndex(t=>t.id===id);afterMove()}
   else{S.pos=Q.findIndex(t=>t.id===id);save();start('practice',true)}
   return
 }
 const mode={marks:'markedq',wrong:'wrong',open:'unseen'}[f]
 const title={marks:'תרגול שמורות',wrong:'חזרה על שגויות',open:'שאלות שלא נענו'}[f]
 const former=new Map(s?.mode===mode?s.items.map(it=>[it.id,it]):[])
 sess={type:'practice',mode,title,items:ids.map(i=>former.get(i)||{id:i,ord:order(allQ[i-1]),ans:null}),i:ids.indexOf(id),done:false,filter:'all'}
 go('quiz')
 }
 modal.addEventListener('close',()=>{if(changed&&sess===s){if(s?.mode==='markedq')syncSaved(s);render()}})
 draw()
}
function syncSaved(s){
 const id=s.items[s.i].id
 s.items=s.items.filter(it=>isM(it.id)||it.id===id)
 s.i=s.items.findIndex(it=>it.id===id)
}
function practiceHTML(s,it,q,reveal,correct,answered,okc,skipped){
 const n=s.items.length,full=s.mode==='practice',marked=s.mode==='markedq',last=s.i===n-1
 return `<div class="driveCard qcard still" id="qcard">
 <div class="driveHero"><svg class=land viewBox="0 0 380 130" aria-hidden="true">
<defs><linearGradient id="mnt" x2="1" y2=".2"><stop stop-color="#97b7ed"/><stop offset="1" stop-color="#dceaff"/></linearGradient><linearGradient id="hill"><stop stop-color="#527fc8"/><stop offset="1" stop-color="#c1d7f9"/></linearGradient><linearGradient id="fade"><stop stop-color="white" offset=".56"/><stop stop-color="black" offset="1"/></linearGradient><mask id="mask"><path fill="url(#fade)" d="M0 0h380v130H0z"/></mask><path id="tree" d="M0 0v-10c-5 0-6-5-4-12l4-18 4 18Q7-10 1-10V0z"/></defs>
<g mask="url(#mask)"><circle cx="145" cy="58" r="29" fill="#fff9e9"/><g stroke="white" stroke-width="3" stroke-linecap="round"><path d="M36 33h42m-30-6h17m128 16h44m-28-6h14"/></g>
<path fill="#c2d7f9" d="M0 41L63 70 94 56 160 78 243 41 302 67 347 56 380 79V130H0Z"/>
<path fill="url(#mnt)" d="M0 56Q54 61 130 85Q186 75 207 66T310 80L380 70V130H0Z"/>
<path fill="#88abe7" d="M0 76Q70 58 140 89L0 110Z"/>
<path fill="url(#hill)" d="M0 99Q83 75 148 83Q277 80 380 120V130H0Z"/>
<path fill="#f5f9ff" d="M148 82C214 88 90 93 211 100Q291 105 350 130H55Q88 104 165 102C60 90 199 89 148 82"/>
<path fill="#769ae1" d="M150 83C208 90 96 94 201 101Q275 106 322 130H77Q106 104 180 102C65 91 201 90 150 83"/>
<path fill="none" stroke="white" stroke-width="2.4" d="M178 130l4-10m4-6 4-5m3-4 1-2"/><path fill="none" stroke="white" stroke-width="1" d="M180 101l-9-1m-5-1-7-1m-5-1-5-1"/>
<g fill="#3863ae"><use href="#tree" transform="translate(25 100) scale(1.62)"/><use href="#tree" transform="translate(45 99) scale(1.05)"/><use href="#tree" transform="translate(60 99) scale(.69)"/></g><g fill="#688fd7"><use href="#tree" transform="translate(234 92) scale(.85)"/><use href="#tree" transform="translate(246 95) scale(1.22)"/><use href="#tree" transform="translate(262 101) scale(.9)"/></g>
<path fill="#416eb9" d="M0 94Q94 92 132 104Q79 111 52 130H0Z"/><path fill="#315ba5" d="M0 106Q42 105 83 115L49 130H0Z"/>
<g fill="none" stroke="#6588c6" stroke-width="1.4" stroke-linecap="round"><path d="M92 33q5-1 8 3 3-5 8-5m-2-9q4-1 7 2 2-3 6-4"/></g></g></svg>
 <button id="questionReport"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-6l-5 3v-3a4 4 0 0 1-3-4V8a4 4 0 0 1 4-4Z"/><path d="M8 9h8m-8 4h5"/></svg>דיווח על שאלה</button>
 <button id="scorePanel">${esc(s.title)} ${pic('chart')}</button>
 <strong>שאלה ${s.i+1}</strong><span> מתוך ${n}</span>
 <div class="driveMeter"><div style="width:${(s.i+1)*100/n}%"></div></div></div>
 <article>
 ${!full&&s.mode!=='examRetry'?'<div class="subset">'+label(q.id)+' '+(s.mode!=='plan'?'<button id="fullList">לכל השאלות</button>':'')+'</div>':''}
 <div class="driveTools"><button id="explain" aria-expanded="false" aria-controls="inlineLesson">${pic('book')}במילים פשוטות</button>${markBtn(q.id)}</div>
 <div class="qtext">${esc(q.q)}${photo(q.id)}</div><div id="inlineLesson" hidden></div>
 <div class="opts">${optHTML(q,it,reveal)}</div>
 ${reveal?`<div class="fb ${correct?'ok':'bad'}">${lessonWarning(q.id)?'הניקוד לפי מפתח המאגר. חשוב לקרוא את ההסתייגות.':correct?'תשובה נכונה!':'התשובה במאגר מסומנת בירוק.'}</div>
 <div class="reason">${esc(XD[q.id-1][1])}</div>${it.note?'<div class="fb info">'+esc(it.note)+'</div>':''}
 ${s.mode!=='plan'?'<button id="again">לנסות שוב ↻</button>':''}`:''}
 <nav><button id="prev" ${s.i===0?'disabled':''}>${pic('right')}הקודמת</button>
 <button id="map">${pic('grid')}${s.mode==='topic'?'לנושאים':marked?'לרשימה':s.mode==='source'?'לרשימה':s.mode==='plan'?'שאלות היום':s.mode==='examRetry'?'שאלות החזרה':'כל השאלות'}</button>
 <button id="${last?'end':'next'}">${last?(s.mode==='examRetry'&&answered<n&&reveal?'להשלמה':'סיום'):'הבאה'}${pic('left')}</button></nav>
 </article></div>
 <div class="driveFoot"><label><input type="checkbox" id="auto" ${S.auto!==false?'checked':''}>מעבר אוטומטי</label>
 ${['plan','examRetry'].includes(s.mode)?'':`<button id="saved">${STAR} שמורות (${cnt(S.marked)})</button>`}</div>
 ${last&&skipped.length?`<div class="skipbox"><b>דילגת על ${skipped.length} שאלות</b><div class="skl">${skipped.map(k=>'<button data-j="'+k+'">'+(k+1)+'</button>').join('')}</div></div>`:''}`
}
function bindPractice(s,it,q,answered,okc,reveal){
 const $=byId
 $('questionReport').onclick=()=>openFeedback('q',it.id);
 $('scorePanel').onclick=()=>{
 const d=practiceDialog('התרגול הנוכחי')
 d.querySelector('.contents').innerHTML=[['נענו',answered],['נותרו',s.items.length-answered],['נכונות',okc],['שגויות',answered-okc],['דיוק',answered?Math.round(100*okc/answered)+'%':'—'],['רצף',s.streak||0],['נקודות',s.pts||0]].map(([k,v])=>'<div class="flex metric">'+k+'<b>'+v+'</b></div>').join('')
 }
 $('map').onclick=()=>{
 if(s.mode==='topic'){sess=null;return go('topics')}
 if(!['source','plan','examRetry'].includes(s.mode))return openDirectory(s.mode==='markedq'&&browse.filter!=='marks'?'marks':null)
 const d=practiceDialog(s.mode==='source'?s.title:s.mode==='examRetry'?'שאלות החזרה':'שאלות היום')
 d.querySelector('.contents').innerHTML=s.items.map((item,i)=>'<button class="question" data-day="'+i+'">'+(i+1)+'. '+esc(allQ[item.id-1].q)+'</button>').join('')
 d.querySelectorAll('[data-day]').forEach(t=>t.onclick=()=>{s.i=+t.dataset.day;d.close();afterMove()})
 }
 if($('saved'))$('saved').onclick=()=>openDirectory('marks')
 if($('fullList'))$('fullList').onclick=()=>openDirectory('all')
 $('explain').onclick=()=>{
 clearTimeout(autoT)
 const box=$('inlineLesson')
 if(!box.innerHTML){
 const temp=document.createElement('div')
 temp.innerHTML=lessonHTML(q.id,!reveal)
 const el=temp.firstElementChild
 el.removeAttribute('role');el.removeAttribute('aria-modal');el.querySelector('.sub').remove();el.querySelector('[data-xclose]').remove();box.append(el)
 }
 box.hidden=!box.hidden
 $('explain').setAttribute('aria-expanded',!box.hidden)
 $('explain').innerHTML=pic('book')+(box.hidden?'במילים פשוטות':'סגירת ההסבר')
 }
 if($('again'))$('again').onclick=()=>{clearTimeout(autoT);it.ans=null;it.note='';if(s.mode==='practice'&&S.pa){delete S.pa[it.id];save()}afterMove()}
}

function renderQuiz(){
  const s=sess,it=s.items[s.i],q=allQ[it.id-1],n=s.items.length,exam=s.type==='exam';
  const same=s.lastI===s.i;s.lastI=s.i;const keepH=app.offsetHeight;app.style.minHeight=keepH+'px';
  it.v=1;
  const answered=s.items.filter(x=>x.ans!==null).length,left=n-answered;
  const skipped=s.items.map((x,k)=>k).filter(k=>k!==s.i&&s.items[k].v&&s.items[k].ans===null);
  const atEnd=s.i===n-1||s.showSkip;
  const okc=s.items.filter(x=>x.ans===0).length,badc=answered-okc;
  const reveal=!exam&&it.ans!==null;
  const correct=it.ans===0;
  const nextOpen=s.items.findIndex((x,k)=>k>s.i&&x.ans===null),firstOpen=s.items.findIndex(x=>x.ans===null);
  const jumpTo=nextOpen>=0?nextOpen:firstOpen;
  app.innerHTML=!exam?practiceHTML(s,it,q,reveal,correct,answered,okc,skipped):`
<div class="examHead">
 <div class="examLine"><div><small><span class="examTitle">מצב מבחן · </span><span class="bankLabel">ידע במאגר <bdi dir="ltr">${bankKnowledge().percent}%</bdi></span></small><div><strong>שאלה ${s.i+1}</strong> מתוך ${n}</div></div>
 <div id="tmr" role="timer"><svg viewBox="0 0 40 40" fill="none" stroke-width="3"><circle cx="20" cy="20" r="17" stroke="currentColor" opacity=".14"/><circle id="dial" cx="20" cy="20" r="17" stroke="currentColor" pathLength="100" transform="rotate(-90 20 20)" stroke-linecap="round"/><path d="M20 10V20L26 24" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg><div><small>זמן שנותר</small><b dir="ltr" id="tmrv">${fmt(s.end-Date.now())}</b></div></div></div>
 <div class="driveMeter"><div style="width:${answered/n*100}%"></div></div>
 <div class="examLine tally"><span>נענו ${answered} מתוך ${n}</span><b>${left?'נותרו למענה '+left:'ענית על כל השאלות'}</b></div>
</div>
<div class="driveCard qcard still" id="qcard"><article>
 <div class="driveTools"><span>${it.ans===null?'יש לבחור תשובה אחת':'בחרת בתשובה '+L[it.ord.indexOf(it.ans)]}</span>${markBtn(q.id)}</div>
 <div class="qtext">${esc(q.q)}${photo(q.id)}</div>
 <div class="opts">${optHTML(q,it,false)}</div>
 <nav><button id="prev" ${s.i===0?'disabled':''}>${pic('right')}הקודמת</button>
 <button id="map">${pic('grid')}כל השאלות</button>
 ${s.i<n-1?'<button id="next">הבאה'+pic('left')+'</button>':left&&jumpTo!==s.i?'<button id="skip">לשאלה '+(jumpTo+1)+'</button>':'<button id="finish">הגשה</button>'}</nav>
</article></div>
<div class="examFoot">${skipped.length?'<button data-j="'+skipped[0]+'">דילגת על '+skipped.length+' · חזרה לדילוג הראשון</button>':''}${s.i<n-1||left&&jumpTo!==s.i?'<button id="finish2">הגשת המבחן</button>':''}</div>
`;
  app.querySelectorAll('.opt:not([disabled])').forEach(b=>b.onclick=()=>{
    it.ans=+b.dataset.o;
    if(s.mode==='practice'){S.pa=S.pa||{};S.pa[it.id]=it.ans;save()}
    if(!exam){it.note=record(it.id,it.ans===0);
      if(it.ans===0){s.streak=(s.streak||0)+1;const g=10+Math.min(s.streak,10);s.pts=(s.pts||0)+g;S.best=Math.max(S.best||0,s.streak);save();s.fx={ok:1,g,k:+b.dataset.k}}
      else{s.streak=0;s.fx={ok:0};if(s.mode==='plan'&&!it.rq){it.rq=1;s.items.push({id:it.id,ord:order(allQ[it.id-1]),ans:null,rq:1})}}
      if(s.mode==='plan'&&s.items.every(x=>x.ans!==null))planDayDone();}
    renderQuiz();fx();
  });
  bindMarks(app);
  const $=id=>document.getElementById(id);
  if($('prev'))$('prev').onclick=()=>move(-1);
  if($('next'))$('next').onclick=()=>move(1);
  if($('skip'))$('skip').onclick=()=>{s.i=jumpTo;afterMove()};
  if($('end'))$('end').onclick=()=>{clearTimeout(autoT);if(s.mode==='examRetry'){return finishRetry()}if(s.mode==='topic'){sess=null;return go('topics')}if(s.mode==='practice'){S.pos=0;S.pa={};save()}if(s.mode==='plan'){if(s.items.every(x=>x.ans!==null))planDayDone();sess=null;return go('plan')}sess=null;go('home')};
  ['finish','finish2'].forEach(f=>{if($(f))$(f).onclick=finish});
  app.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{s.i=+b.dataset.j;afterMove()});
  requestAnimationFrame(()=>app.style.minHeight='');
  runTimer();
  const au=$('auto');if(au)au.onchange=()=>{S.auto=au.checked;save()};
  if(!exam){bindPractice(s,it,q,answered,okc,reveal);return}
  app.querySelectorAll('.opt').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('sel')));
  $('map').onclick=()=>{
    const d=practiceDialog('שאלות המבחן');
    d.querySelector('.contents').innerHTML='<div>נענו '+answered+' · נותרו למענה '+left+'</div><small>כחול בהיר – נענתה · קו מקווקו – דילגת · נקודה סגולה – שמורה</small><div class="examGrid">'+s.items.map((x,k)=>{
      const status=x.ans!==null?'answered':x.v&&k!==s.i?'passed':'';
      return '<button data-index="'+k+'" aria-current="'+(k===s.i)+'" aria-label="שאלה '+(k+1)+' '+(status==='answered'?'נענתה':status?'דילגת':'לא נענתה')+(isM(x.id)?' שמורה':'')+'" class="'+status+(isM(x.id)?' flag':'')+'">'+(k+1)+'</button>'
    }).join('')+'</div>';
    d.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{d.close();s.i=+b.dataset.index;afterMove()});
    d.querySelector('[aria-current=true]').scrollIntoView({block:'nearest'});
  };
}
let tick=null;
function fmt(ms){ms=Math.max(0,ms);const t=Math.ceil(ms/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),x=t%60;return (h?h+':':'')+String(m).padStart(h?2:1,'0')+':'+String(x).padStart(2,'0')}
function runTimer(){
  clearInterval(tick);if(!sess||sess.type!=='exam'||sess.done)return;
  const upd=()=>{const el=document.getElementById('tmrv');if(!sess||sess.done||view!=='quiz'){clearInterval(tick);return}
    const left=sess.end-Date.now();if(el){el.textContent=fmt(left);const box=document.getElementById('tmr');box.classList.toggle('low',left<10*6e4);document.getElementById('dial').setAttribute('stroke-dasharray',Math.max(0,left/(EXAM_MIN*600))+' 100')}
    if(left<=0){clearInterval(tick);finish(true)}};
  upd();tick=setInterval(upd,1000);
}
const MS={3:'3 ברצף! ממשיכים',5:'5 ברצף – מצוין!',10:'10 ברצף – אתה בשליטה!',15:'15 ברצף – מרשים מאוד',20:'20 ברצף – מוכן למבחן!',30:'30 ברצף – אלוף!'};
function toast(t,cls){const d=document.createElement('div');d.className='toast '+(cls||'');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
let autoT=null;
function fx(){
  const s=sess;if(!s||!s.fx)return;const f=s.fx;s.fx=null;clearTimeout(autoT);if(lessonWarning(s.items[s.i].id))return;
  if(f.ok){
    const o=app.querySelector('.opt.ok');if(o){const r=o.getBoundingClientRect(),d=document.createElement('div');d.className='plus';d.textContent='+'+f.g;d.style.left=(r.left+40)+'px';d.style.top=(r.top+window.scrollY)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1200)}
    const st=document.getElementById('streak');if(st){st.classList.remove('bump');void st.offsetWidth;st.classList.add('bump')}
    if(MS[s.streak])toast(MS[s.streak],'ok');
    if(S.auto!==false&&s.i<s.items.length-1){const i0=s.i;autoT=setTimeout(()=>{if(sess===s&&s.i===i0&&view==='quiz')move(1)},3800)}
  }else if(S.auto!==false&&s.i<s.items.length-1){const i0=s.i;const nb=document.getElementById('next');if(nb)nb.classList.add('cd');autoT=setTimeout(()=>{if(sess===s&&s.i===i0&&view==='quiz')move(1)},2600)}
}
function move(d){clearTimeout(autoT);
  if(sess.mode==='markedq'&&!isM(sess.items[sess.i].id)){
    sess.items.splice(sess.i,1);if(!sess.items.length){sess=null;return go('home')}
    sess.i=Math.min(sess.items.length-1,Math.max(0,sess.i+(d<0?-1:0)));return afterMove()
  }
  sess.i=Math.max(0,Math.min(sess.items.length-1,sess.i+d));afterMove()}
function afterMove(){{const it=sess.items[sess.i];if(it&&it.ans===null&&!sess.done)it.ord=order(allQ[it.id-1])}if(sess.mode==='practice'){S.pos=sess.i;save()}renderQuiz();window.scrollTo(0,0)}
function finish(force){
  const s=sess;
  if(!s||s.done||s.type!=='exam')return;
  if(force!==true&&force!=='submit'){
    const pending=s.items.findIndex(x=>x.ans===null),left=s.items.filter(x=>x.ans===null).length;
    const d=practiceDialog('להגיש את המבחן?');
    d.querySelector('.contents').innerHTML=(left?'נותרו '+left+' שאלות ללא תשובה. הן ייחשבו כשגיאות.':'ענית על כל השאלות.')+' לאחר ההגשה לא ניתן לשנות תשובות.<div class="examActions"><button>'+(left?'לשאלה שלא נענתה':'חזרה למבחן')+'</button><button>אישור הגשה</button></div>';
    const [back,send]=d.querySelectorAll('.examActions button');
    back.onclick=()=>{d.close();if(left){s.i=pending;afterMove()}};
    send.onclick=()=>{d.close();finish('submit')};
    return;
  }
  document.querySelectorAll('dialog.practiceDialog[open]').forEach(d=>d.close());
  s.done=true;clearInterval(tick);s.timeUp=force===true;s.used=Math.min(EXAM_MIN*6e4,Date.now()-(s.end-EXAM_MIN*6e4));
  archiveExam(s);
  go('result');
}

function resultHeader({score,passed,title,label,detail,extra,metrics,retry=false}){
  return `<section class="hero3 scoreHero">
    <div class="h3t">
      <div class="scoreLabel">${img(passed?'trophy':'tgt','sm')}${label}</div>
      <h2>${title}</h2>
      <div class="scoreLine">${detail}</div>
      ${extra?`<div class="scoreLine">${extra}</div>`:''}
    </div>
    <div class="gwrap">${gauge(score,0,retry?'דיוק בסבב':'מתוך 100')}</div>
    <div class="hstats ${metrics.length===2?'two':''}">${metrics.map(([type,num,text])=>`<div class="${type}"><b>${num}</b><span>${text}</span></div>`).join('')}</div>
  </section>`;
}
function resultChoice(id,heading,description,exam=false){
  return `<button class="mode ${exam?'t2':'t3'}" id="${id}"><span class="ic">${icon(exam?'clip':'redo')}</span><span class="actionLabel"><b>${heading}</b><small>${description}</small></span><span class="actionArrow" aria-hidden="true">${pic('left')}</span></button>`;
}
function repeatLabel(n){return n===1?'שאלה אחת לחזרה':`${n} שאלות לחזרה`}
function reviewCard(it,k){
  const q=allQ[it.id-1],ok=it.ans===0,none=it.ans===null;
  return `<details class="rvItem ${ok?'isRight':none?'isBlank':'isWrong'}" data-review="${k}">
    <summary><span class="answerState" aria-hidden="true">${none?'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round"><path d="M5 12h14"/></svg>':pic(ok?'ok':'no')}</span>
    <span><span class="qStatus">שאלה ${k+1} · <b>${ok?'נכונה':none?'ללא מענה':'שגויה'}</b></span><span class="prompt">${esc(q.q)}${photo(q.id)}</span>${followUp(it)}</span>
    <span class="expandIcon" aria-hidden="true">${pic('down')}</span></summary>
    <div class="reviewInside"><div class="driveTools">${xplBtn(q.id)}${markBtn(q.id)}</div><div class="opts">${it.revision==='revised'?'<p class="notice">השאלה עודכנה מטעמי בטיחות. הציון המקורי נשמר. התשובה המעודכנת היא</p><p>'+esc(q.o[0])+'</p>':optHTML(q,it,true)}</div></div>
  </details>`;
}
function renderResult(){
  const s=sess,{total,correct,wrong,unanswered,missed,score,pass,required}=examStats(s.items);
  const gap=required-correct;
  const detail=`ציון מעבר <b>${PASS_SCORE}</b> מתוך 100`;
  const extra=pass?'':gap===1?'חסרה תשובה נכונה אחת למעבר':`חסרו ${gap} תשובות נכונות למעבר`;
  const label=s.timeUp?'הזמן הסתיים':'משך המבחן <bdi dir="ltr">'+fmt(s.used)+'</bdi>';
  app.innerHTML=historyNav(s.entry)+resultHeader({score,passed:pass,title:pass?'עברת את המבחן!':'לא עברת את המבחן',label,detail,extra,
    metrics:[['isRight',correct,'נכונות'],['isWrong',wrong,'שגויות'],['isBlank',unanswered,'ללא מענה']]})+knowledgePanel()+learningPanel(s.entry)+`
    <div class="resultChoices">
      ${missed?resultChoice('wr','חזרה על טעויות',repeatLabel(missed)):''}
      ${resultChoice('newExam','מבחן חדש',`${EXAM_N} שאלות · ${EXAM_MIN} דקות`,true)}
    </div>
    <div class="reviewHead"><h3>שאלות המבחן</h3>
      <label class="reviewFilter"><select id="reviewFilter" aria-label="סינון שאלות המבחן"></select>${pic('down')}</label>
    </div>
    <div id="rlist" class="reviewSheet"></div>`;
  bindExamLinks();
  const remaining=s.items.filter(x=>x.ans!==0&&progressState(questionKeys[x.id],s.entry.at)!=='fixed').map(x=>x.id);
  if(byId('retryOpen'))byId('retryOpen').onclick=()=>startExamRetry(s,remaining);
  const filter=byId('reviewFilter'),list=byId('rlist');
  const choices=[['all','הכול',total],['bad','שגויות',wrong],['unanswered','ללא מענה',unanswered],['ok','נכונות',correct],['mark','שמורות',0]];
  if(missed)choices.splice(1,0,['missed','כל הטעויות',missed]);
  if(remaining.length&&remaining.length<missed)choices.push(['open','נותרו לחזרה',remaining.length]);
  if(!choices.some(([k])=>k===s.filter))s.filter='all';
  function updateOptions(){
    choices.find(([k])=>k==='mark')[2]=s.items.filter(x=>isM(x.id)).length;
    filter.innerHTML=choices.map(([f,t,c])=>`<option value="${f}">${t} (${c})</option>`).join('');
    filter.value=s.filter;
  }
  function showQuestions(){
    const matches=x=>s.filter==='all'||(s.filter==='missed'&&x.ans!==0)||(s.filter==='open'&&remaining.includes(x.id))||(s.filter==='bad'&&x.ans!==null&&x.ans!==0)||(s.filter==='unanswered'&&x.ans===null)||(s.filter==='ok'&&x.ans===0)||(s.filter==='mark'&&isM(x.id));
    list.innerHTML=s.items.map((x,k)=>matches(x)?reviewCard(x,k):'').join('')||'<div class="empty">אין שאלות בסינון הזה.</div>';
    bindMarks(list);
  }
  filter.onchange=()=>{s.filter=filter.value;showQuestions()};
  list.onclick=e=>{
    if(!e.target.closest('[data-mark]'))return;
    updateOptions();
    if(s.filter==='mark')showQuestions();
  };
  updateOptions();showQuestions();
  byId('newExam').onclick=()=>start('exam');
  if(missed)byId('wr').onclick=()=>startExamRetry(s,missedIds(s.items));
}
function startExamRetry(sourceExam,ids){
  clearTimeout(autoT);clearInterval(tick);
  const unique=[...new Set(ids)].filter(id=>live.has(id));
  if(!unique.length)return;
  sess={type:'practice',mode:'examRetry',title:'חזרה על טעויות',items:shuffle(unique).map(id=>({id,ord:order(allQ[id-1]),ans:null})),i:0,done:false,sourceExam};
  go('quiz');
}
function finishRetry(){
  const s=sess,pending=s.items.findIndex(x=>x.ans===null);
  if(pending===s.i)return toast('בחר תשובה כדי להשלים את הסבב');
  if(pending>=0){s.i=pending;return afterMove()}
  s.done=true;go('retryResult');
}
function renderRetryResult(){
  const s=sess,remaining=missedIds(s.items),correct=s.items.length-remaining.length;
  const original=examStats(s.sourceExam.items).score;
  app.innerHTML=resultHeader({score:examScore(correct,s.items.length),passed:!remaining.length,retry:true,
    label:'תרגול חוזר',title:remaining.length?'סיימת את הסבב':'תיקנת את כל הטעויות!',
    detail:`ציון המבחן נשאר <b>${original}</b>`,metrics:[['isRight',correct,'נכונות בסבב'],['isWrong',remaining.length,'נותרו לחזרה']]})+knowledgePanel()+`
    <div class="resultChoices">
      ${remaining.length?resultChoice('retryRemaining','סבב נוסף',repeatLabel(remaining.length)):''}
      ${resultChoice('retryNewExam','מבחן חדש',`${EXAM_N} שאלות · ${EXAM_MIN} דקות`,true)}
    </div>
    <button class="backToScore" id="retryBack">${pic('right')}חזרה לתוצאות המבחן</button>`;
  const again=byId('retryRemaining');if(again)again.onclick=()=>startExamRetry(s.sourceExam,remaining);
  byId('retryNewExam').onclick=()=>start('exam');
  byId('retryBack').onclick=()=>{sess=s.sourceExam;go('result')};
}
function questionKey(q){
  // Keep tracking tied to the original wording and answer key after a re-order.
  let hash=2166136261;
  for(const c of JSON.stringify([q.q,...q.o]))hash=Math.imul(hash^c.charCodeAt(0),16777619);
  return (hash>>>0).toString(36);
}
function nextActivity(){
  S.activity=Math.max((S.activity||0)+1,Date.now());
  return S.activity;
}
function archiveExam(s){
  const st=examStats(s.items),at=nextActivity(),date=new Date();
  const entry={at,uid:at.toString(36)+'-'+Math.random().toString(36).slice(2,10),
    d:date.toLocaleDateString('he-IL')+' '+date.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'}),
    s:st.correct,n:st.total,w:st.wrong,u:st.unanswered,score:st.score,used:s.used,timeUp:s.timeUp,
    rows:s.items.map(it=>[questionKeys[it.id],it.ans,it.ord.join('')])};
  for(const it of s.items)record(it.id,it.ans===0,at,it.ans===null);
  S.hist.push(entry);
  s.entry=entry;
  save();
}
function mergeExams(remote){
  // Legacy summaries have no stable ID. Keep the more complete legacy list.
  const incoming=remote.hist||[],legacy=S.hist.filter(h=>!h.uid),older=incoming.filter(h=>!h.uid);
  const exams=new Map();
  for(const h of [...incoming,...S.hist])if(h.uid)exams.set(h.uid,h);
  S.hist=(older.length>legacy.length?older:legacy).concat([...exams.values()].sort((a,b)=>a.at-b.at));
  S.activity=Math.max(S.activity||0,remote.activity||0);
  S.attempts=S.attempts||{};
  for(const [k,v] of Object.entries(remote.attempts||{}))if(v.at>(S.attempts[k]?.at||0))S.attempts[k]=v;
}
function progressState(key,at){
  const a=S.attempts?.[key];
  if(!a||a.at<=at)return 'waiting';
  return a.ok?'fixed':'again';
}
function mistakeSummary(h){
  const stats={fixed:0,again:0,waiting:0,total:0};
  for(const [key,ans] of h.rows||[])if(ans!==0){
    stats[progressState(key,h.at)]++;
    stats.total++;
  }
  return stats;
}
function earlierMistakes(h){
  const past=new Set();
  for(const e of S.hist){
    if(e.uid===h.uid)break;
    for(const [key,ans] of e.rows||[])if(ans!==0)past.add(key);
  }
  return past;
}
function historyTotals(){
  const total=S.hist.length,passed=S.hist.filter(h=>examPassed(h.s,h.n||EXAM_N)).length;
  return {total,passed,failed:total-passed};
}
function historyRow(h,index){
  const n=h.n||EXAM_N,ok=examPassed(h.s,n),p=mistakeSummary(h),known=Number.isInteger(h.u);
  const split=known?`${h.s} נכונות · ${h.w} שגויות · ${h.u} ללא מענה`:`${h.s} נכונות · ${n-h.s} טעויות`;
  const time=Number.isFinite(h.used)?`<span>משך המבחן <bdi dir="ltr">${fmt(h.used)}</bdi></span>`:'';
  return `<button class="examRecord ${ok?'isRight':'isWrong'}" data-exam-index="${index}">
    <span class="recHeading"><span class="recScore">${examScore(h.s,n)}<small dir="ltr">/100</small></span><span class="recVerdict">${ok?'עברת':'לא עברת'}</span><span class="recArrow">${pic('left')}</span></span>
    <span class="recWhen"><time dir="ltr">${esc(h.d)}</time>${time}</span>
    <span class="recCounts">${split}</span>
    ${!h.rows?'<span class="oldRecord">נשמר סיכום בלבד</span>':p.total?`<span class="recFollow"><span class="recTrack"><i style="width:${100*p.fixed/p.total}%"></i></span><span>${p.fixed===p.total?'כל הטעויות תוקנו':p.fixed?`תיקנת ${p.fixed} מתוך ${p.total}`:p.again?`טעית שוב ב־${p.again} שאלות`:'טרם חזרת על הטעויות'}</span></span>`:'<span class="allClear">ללא טעויות</span>'}
  </button>`;
}
function chartIcon(){
  return `<svg class="chartEmblem" viewBox="0 0 48 48" aria-hidden="true">
    <defs>
    <linearGradient id="plum" x2=".9" y2="1"><stop stop-color="#a58bff"/><stop offset="1" stop-color="#6045ee"/></linearGradient>
    <linearGradient id="ice" x2=".65" y2="1"><stop stop-color="#77edff"/><stop offset="1" stop-color="#3478fa"/></linearGradient>
    <linearGradient id="pane" x2=".8" y2="1"><stop stop-color="white" stop-opacity=".88"/><stop offset="1" stop-color="#dce7ff" stop-opacity=".65"/></linearGradient>
    </defs>
    <rect x="12" y="4" width="31" height="32" rx="9" fill="url(#plum)" transform="rotate(13 28 20)"/>
    <rect x="4" y="9" width="32" height="31" rx="9" fill="url(#ice)" transform="rotate(-12 20 24)"/>
    <rect x="8" y="12" width="33" height="32" rx="9" fill="url(#pane)" stroke="white"/>
    <rect x="15" y="28" width="4.5" height="8.5" rx="2.25" fill="url(#ice)"/>
    <rect x="22.5" y="23" width="4.5" height="13.5" rx="2.25" fill="url(#ice)"/>
    <rect x="30" y="18" width="4.5" height="18.5" rx="2.25" fill="url(#plum)"/></svg>`;
}
function readinessDial(rate){
  const point=(v,r)=>[103+r*Math.cos((140+260*v)*Math.PI/180),99+r*Math.sin((140+260*v)*Math.PI/180)];
  const line=r=>'M'+point(0,r)+' A'+r+' '+r+' 0 1 1 '+point(1,r);
  const ticks=Array.from({length:51},(_,i)=>`<path d="M${point(i/50,92)} L${point(i/50,i%5?88:84)}" stroke-width="${i%5?1.25:2.2}" stroke="${i/50>rate/100?'#cedbec':i<14?'#9d97fc':i<27?'#6bbdff':'#69ddcf'}"/>`).join('');
  return `<svg viewBox="0 0 206 171" class="passDial" role="img" aria-label="מוכנות למבחן ${rate}%">
   <defs>
   <linearGradient id="meterInk" x1="0" y1=".72" x2="1" y2=".17"><stop stop-color="#7952f2"/><stop offset=".38" stop-color="#407aff"/><stop offset=".7" stop-color="#21bdfc"/><stop offset="1" stop-color="#12d6ae"/></linearGradient>
   <linearGradient id="meterBase" x2=".1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#e5efff" stop-opacity=".1"/></linearGradient>
   <linearGradient id="meterType" x2="1" y2=".3"><stop stop-color="#182142"/><stop offset="1" stop-color="#23427d"/></linearGradient>
   <filter id="lightWell" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>
   <circle cx="103" cy="99" r="68" fill="url(#meterBase)"/>
   <g fill="none" stroke-linecap="round">${ticks}
   <path d="${line(76)}" stroke="#e1eaf7" stroke-width="9"/>
   <path d="${line(76)}" stroke="#fff" stroke-width="2" opacity=".72"/>
   <path d="${line(76)}" stroke="url(#meterInk)" stroke-width="13" stroke-dasharray="${344.88*rate/100} 360" filter="url(#lightWell)" opacity=".33"/>
   <path d="${line(76)}" stroke="url(#meterInk)" stroke-width="9" stroke-dasharray="${344.88*rate/100} 360"/>
   <path d="${line(78)}" stroke="#fff" stroke-width="1.3" opacity=".42" stroke-dasharray="${353.95*rate/100} 380"/>
   </g>
   <g transform="translate(${point(rate/100,76)})"><circle r="13" fill="var(--marker)" filter="url(#lightWell)" opacity=".48"/><circle r="8.5" fill="white"/><circle r="5" fill="var(--marker)"/></g>
   <text text-anchor="middle" x="103" y="104" fill="url(#meterType)" direction="ltr" font-size="45" letter-spacing="-1.5" font-weight="700">${rate}<tspan font-size="24" dx="1">%</tspan></text>
   <text text-anchor="middle" x="103" y="127" font-size="15" fill="#536784">מוכנות למבחן</text>
  </svg>`;
}
function examStamp(h){
  const [day,time='']=String(h.d).trim().split(/\s+/);
  const date=day.split(/[.\/\-]/);
  return {day,time,short:date.slice(0,2).join('.')};
}
function resultTile(h,i){
  const n=h.n||EXAM_N,ok=examPassed(h.s,n),p=mistakeSummary(h),score=examScore(h.s,n);
  const hint=!h.rows?'לסיכום המבחן':!p.total?'ללא טעויות':p.fixed===p.total?'כל הטעויות תוקנו':p.fixed?`תיקנת ${p.fixed} מתוך ${p.total}`:`${p.total} לחזרה`;
  const stamp=examStamp(h);
  const sameDay=S.hist.length>1&&examStamp(S.hist[S.hist.length-1]).day===examStamp(S.hist[S.hist.length-2]).day;
  return `<button class="snapExam ${ok?'isRight':'isWrong'}" data-exam-index="${i}">
    <span class="snapWhen"><bdi dir="ltr">${esc(sameDay&&stamp.time?stamp.short+' · '+stamp.time:stamp.day)}</bdi>${pic('left')}</span>
    <span class="snapResult"><b>${score}</b><span>${ok?'עברת':'לא עברת'}</span></span>
    <span class="snapHint">${hint}</span></button>`;
}
// Use recorded exam outcomes, never the result of a retry in place of an exam.
function trackedMistakes(){
  const latest=new Map();
  for(const h of S.hist)for(const [key,ans] of h.rows||[]){
    if(ans!==0&&questionIds.has(key))latest.set(key,h.at);
  }
  const open=[];
  for(const [key,at] of latest)if(progressState(key,at)!=='fixed')open.push(questionIds.get(key));
  return {total:latest.size,fixed:latest.size-open.length,open};
}
function readinessBand(value){
  if(value>=95)return ['מוכנות מצוינת','#047555','#0bcb97'];
  if(value>=85)return ['מוכנות גבוהה','#097654','#16bd84'];
  if(value>=75)return ['כמעט מוכן','#875d06','#edb519'];
  if(value>=60)return ['בכיוון הנכון','#ac510c','#ff913f'];
  return ['נדרש עוד תרגול','#b7354a','#f05c73'];
}
function readiness(){
  const recent=S.hist.slice(-5),count=recent.length;
  if(!count)return null;
  const average=recent.reduce((sum,h)=>sum+examScore(h.s,h.n||EXAM_N),0)/count;
  const passed=recent.filter(h=>examPassed(h.s,h.n||EXAM_N)).length;
  const mastery=mastered(),missed=trackedMistakes();
  // No correction data means no positive or negative assumption about retries.
  const parts=[
    ['ממוצע ציונים',40,average],
    ['אחוז מעבר',25,100*passed/count],
    ['שליטה במאגר',20,100*mastery/Q.length],
    ['תיקון טעויות',15,missed.total?100*missed.fixed/missed.total:null]
  ];
  let sum=0,weight=0;
  for(const [,w,p] of parts)if(p!==null){sum+=w*p;weight+=w}
  const raw=Math.round(sum/weight);
  const value=count<5?Math.min(raw,84):raw;
  return {value,raw,count,parts,average,passed,mastery,missed,band:readinessBand(value)};
}
function readinessTip(r){
  const groups=topicNames.map(()=>[]);
  for(const id of r.missed.open)groups[topicIds[id-1]].push(id);
  const ids=groups.reduce((a,b)=>a.length>=b.length?a:b);
  if(ids.length){
    const title=topicNames[groups.indexOf(ids)];
    const label=ids.length===1?'שאלה אחת לחזרה':ids.length+' שאלות לחזרה';
    return {label:label+' בנושא '+title,ids,title};
  }
  if(r.count<5)return {label:'כדאי להשלים עוד מבחן כדי לדייק את ההערכה',mode:'exam'};
  if(shaky().length)return {label:'כדאי לחזור על השאלות שסומנו לחיזוק',mode:'shaky'};
  const unseen=Q.filter(q=>!S.seen[q.id]).map(q=>q.id);
  if(unseen.length)return {label:'כדאי לתרגל שאלות שעדיין לא ענית עליהן',ids:shuffle(unseen).slice(0,10),title:'שאלות חדשות'};
  if(cnt(S.wrong))return {label:'כדאי לחזור על הטעויות מהתרגול',mode:'wrong'};
  return {label:'מבחן נוסף יעזור לבדוק את העקביות שלך',mode:'exam'};
}
function practiceTip(){
  const tip=readinessTip(readiness());
  if(tip.mode)return start(tip.mode);
  sess={type:'practice',mode:'topic',title:tip.title,items:shuffle(tip.ids).map(id=>({id,ord:order(allQ[id-1]),ans:null})),i:0,done:false,filter:'all'};
  Object.assign(browse,{filter:'all',search:'',top:0});
  go('quiz');
}
function readinessDetails(r){
  const range=r.count===1?'המבחן הראשון':r.count+' המבחנים האחרונים';
  return `<details class="readyDetails">
    <summary>איך מחושב המדד? ${pic('down')}</summary>
    <div class="readyText">
      <p>המדד מסכם את הביצועים שלך באפליקציה. האחוז שמופיע במד אינו הסיכוי שלך לעבור את המבחן הרשמי.</p>
      <div class="readyRow"><span>רכיב</span><span>תוצאה</span><span>משקל</span></div>
      ${r.parts.map(([label,weight,pct],i)=>`<div class="readyRow"><span>${label}</span><b>${pct===null?'אין נתונים':+(pct.toFixed(1))+(i?'%':'')}</b><span>${weight}%</span></div>`).join('')}
      <p>הממוצע ואחוז המעבר מבוססים על ${range}. עברת ${r.passed} מתוך ${r.count}. תרגול חוזר לא משנה את ציוני המבחנים.</p>
      <p>שליטה במאגר נמדדת לפי מספר השאלות שענית עליהן נכון בפעם האחרונה ואינן ברשימת החיזוק. כרגע יש לך ${r.mastery} מתוך ${Q.length}.</p>
      <p>${r.missed.total?`תיקנת ${r.missed.fixed} מתוך ${r.missed.total} שאלות שטעית בהן או דילגת עליהן במבחנים עם פירוט. כל שאלה נספרת פעם אחת לפי התשובה האחרונה בתרגול או במבחן נוסף.`:'אין כרגע טעויות מתועדות לחזרה. שלושת הרכיבים האחרים מקבלים את מלוא המשקל, באותו יחס.'}</p>
      ${r.count<5?'<p>עד להשלמת 5 מבחנים ההערכה ראשונית ומוגבלת ל־84%. מוכנות גבוהה מתחילה ב־85%.</p>':''}
    </div>
  </details>`;
}
// Practice and submitted exams both call record(). Count each current bank ID once.
function bankKnowledge(){
  const correct=known().length,total=Q.length;
  return {correct,total,percent:total?Math.round(1000*correct/total)/10:0};
}
function knowledgePanel(){
  const {correct,total,percent}=bankKnowledge();
  return `<section class="knowledgePanel" aria-label="אחוז הידע במאגר">
    <div class="knowledgeHead">${img('gauge','sm')}<h3>הידע שלי במאגר</h3><b dir="ltr">${percent}%</b></div>
    <div class="knowledgeTrack" aria-hidden="true"><i style="width:${percent}%"></i></div>
    <div class="knowledgeCount">ענית נכון על <b>${correct} מתוך ${total}</b> שאלות</div>
    <div class="knowledgeNote">כל שאלה נספרת פעם אחת במבחנים ובתרגולים יחד.</div>
  </section>`;
}
function homeExams(){
  const {total,passed,failed}=historyTotals(),r=readiness();
  if(!r)return `<section class="recentExams examGlass emptyGlass"><button class="examAnchor" id="showHistory">${chartIcon()}<strong>המבחנים שלי<small>מד המוכנות יופיע אחרי המבחן הראשון</small></strong><span><i>←</i></span></button><div class="firstLine">ציון עובר ${PASS_SCORE} · ${PASS} תשובות נכונות מתוך ${EXAM_N}</div>${knowledgePanel()}</section>`;
  const [level,tone,accent]=r.band;
  const avgLabel=r.count===1?'ממוצע':r.count===5?'ממוצע 5 אחרונים':'ממוצע '+r.count+' אחרונים';
  return `<section class="recentExams examGlass withDial" style="--level:${tone};--marker:${accent}">
    <button id="showHistory" class="examAnchor">${chartIcon()}<strong>המבחנים שלי</strong><span>לכל המבחנים <i>←</i></span></button>
    <div class="dialArea">
      <div class="dialStats">
        <div>${img('exam','sm')}<span>מבחנים</span><b>${total}</b></div>
        <div class="isRight">${img('okc','sm')}<span>עברת</span><b>${passed}</b></div>
        <div class="isWrong">${img('warn','sm')}<span>נכשלת</span><b>${failed}</b></div>
        <div>${img('tgt','sm')}<span>ממוצע${r.count>1?`<small>${r.count} אחרונים</small>`:''}</span><b aria-label="${avgLabel} ${+r.average.toFixed(1)}">${+r.average.toFixed(1)}</b></div>
      </div>
      <div class="readyGauge">${readinessDial(r.value)}<strong>${level}</strong></div>
    </div>
    ${r.count<5?`<div class="early">הערכה ראשונית · ${r.count} מתוך 5 מבחנים${r.raw>84?' · תקרה של 84%':''}</div>`:''}
    ${knowledgePanel()}
    <button id="readyTip">${img('bk','sm')}<span>${esc(readinessTip(r).label)}</span>${pic('left')}</button>
    <div class="snapExams">${S.hist.slice(-2).reverse().map((h,i)=>resultTile(h,total-i-1)).join('')}</div>
    <p class="readyWarning">הערכה סטטיסטית בלבד. אין בה הבטחה למעבר במבחן.</p>
    ${readinessDetails(r)}
  </section>`;
}
function bindExamLinks(){
  if(byId('readyTip'))byId('readyTip').onclick=practiceTip;
  for(const b of app.querySelectorAll('[data-exam-index]')){
    const entry=S.hist[+b.dataset.examIndex];
    b.onclick=()=>openExam(S.hist.indexOf(entry));
  }
  for(const b of app.querySelectorAll('#showHistory,#toHistory'))b.onclick=()=>{
    if(view==='home'||!sess?.fromHistory){historyUI.filter='all';historyUI.limit=10;historyUI.top=0}
    sess=null;go('history');window.scrollTo(0,historyUI.top);
  };
}
function renderHistory(){
  const {total,passed,failed}=historyTotals(),rate=examScore(passed,total);
  const {total:tracked,fixed}=trackedMistakes();
  const average=total?Math.round(S.hist.reduce((v,h)=>v+examScore(h.s,h.n||EXAM_N),0)/total):0;
  app.innerHTML=`<section class="hero3 scoreHero archiveHero"><div class="h3t">
    <div class="scoreLabel">${img('exam','sm')}היסטוריית מבחנים</div>
    <h2>המבחנים שלי</h2>
    <div class="scoreLine">${total?`ממוצע כל המבחנים <b>${average}</b>`:'עוד לא נבחנת'}</div></div>
    <div class="gwrap">${gauge(rate,0,'אחוז מעבר')}</div>
    <div class="hstats"><div><b>${total}</b><span>מבחנים</span></div><div class="isRight"><b>${passed}</b><span>עברת</span></div><div class="isWrong"><b>${failed}</b><span>נכשלת</span></div></div></section>
    ${knowledgePanel()}
    ${tracked?`<section class="learnBox">
      <div class="learnHeading">${img('tgt','sm')}<h3>למידה מטעויות</h3><b>${fixed} מתוך ${tracked}</b></div>
      <div class="recTrack"><i style="width:${100*fixed/tracked}%"></i></div>
      <p>כל שאלה שטעית בה או דילגת עליה נספרת פעם אחת, לפי התשובה האחרונה שלך.</p></section>`:''}
    ${total?`<div class="reviewHead"><h3>כל המבחנים</h3><label class="reviewFilter"><select id="historyFilter" aria-label="סינון מבחנים"><option value="all">הכול (${total})</option><option value="passed">עברתי (${passed})</option><option value="failed">נכשלתי (${failed})</option></select>${pic('down')}</label></div>
    <div class="records" id="examList"></div><button class="backToScore" id="olderExams">עוד מבחנים ${pic('down')}</button>`:`<section class="learnBox"><p>כאן יישמרו התוצאות שלך ותוכל לבדוק אילו טעויות תיקנת.</p><button id="firstExam" class="btn p">להתחיל מבחן</button></section>`}`;
  if(!total){byId('firstExam').onclick=()=>start('exam');return}
  const select=byId('historyFilter'),more=byId('olderExams');
  select.value=historyUI.filter;
  function refresh(){
    const rows=S.hist.map((h,i)=>({h,i})).reverse().filter(({h})=>select.value==='all'||examPassed(h.s,h.n||EXAM_N)===(select.value==='passed'));
    byId('examList').innerHTML=rows.slice(0,historyUI.limit).map(({h,i})=>historyRow(h,i)).join('')||'<div class="empty">אין מבחנים בסינון הזה</div>';
    more.hidden=rows.length<=historyUI.limit;
    bindExamLinks();
  }
  select.onchange=()=>{historyUI.filter=select.value;historyUI.limit=10;refresh()};
  more.onclick=()=>{historyUI.limit+=10;refresh()};
  refresh();
}
function openExam(index){
  const h=S.hist[index];
  if(!h)return;
  if(view==='history')historyUI.top=window.scrollY;
  else Object.assign(historyUI,{filter:'all',limit:10,top:0});
  const items=h.rows?.map(([key,ans,ord,revision])=>({id:questionIds.get(key),ans,revision,ord:[...ord].map(Number)}));
  sess={type:'exam',done:true,entry:h,fromHistory:true,used:h.used,timeUp:h.timeUp,items,filter:h.s<(h.n||EXAM_N)?'missed':'all'};
  if(!items||items.some(it=>!it.id))return go('summary');
  go('result');
}
function historyNav(h){
  return `<div class="historyNav"><button id="toHistory">${pic('right')}כל המבחנים</button><time dir="ltr">${esc(h.d)}</time></div>`;
}
function renderSummary(){
  const h=sess.entry,n=h.n||EXAM_N,pass=examPassed(h.s,n);
  const metrics=Number.isInteger(h.u)?[['isRight',h.s,'נכונות'],['isWrong',h.w,'שגויות'],['isBlank',h.u,'ללא מענה']]:[['isRight',h.s,'נכונות'],['isWrong',n-h.s,'טעויות']];
  app.innerHTML=historyNav(h)+resultHeader({score:examScore(h.s,n),passed:pass,title:pass?'עברת את המבחן':'לא עברת את המבחן',label:'סיכום מבחן',detail:n+' שאלות',metrics})+knowledgePanel()+
    `<section class="learnBox"><h3>סיכום בלבד</h3><p>${h.rows?'מאגר השאלות השתנה ולא ניתן לשחזר את המבחן במדויק.':'במבחן הזה נשמרו נתוני הסיכום בלבד. פירוט השאלות זמין במבחנים חדשים.'}</p></section>`;
  bindExamLinks();
}
function learningPanel(h){
  const p=mistakeSummary(h),past=earlierMistakes(h),repeated=h.rows.filter(([key])=>past.has(key));
  const improved=repeated.filter(([,ans])=>ans===0).length;
  const compared=repeated.length?`<p class="comparison">ענית נכון על <b>${improved} מתוך ${repeated.length}</b> שאלות שפספסת במבחנים קודמים.</p>`:'';
  if(!p.total||(!sess.fromHistory&&!p.fixed&&!p.again))return compared?`<section class="learnBox">${compared}</section>`:'';
  return `<section class="learnBox">
    <div class="learnHeading">${img('tgt','sm')}<h3>מאז המבחן</h3><b>${p.fixed} מתוך ${p.total} תוקנו</b></div>
    <div class="recTrack"><i style="width:${100*p.fixed/p.total}%"></i></div>
    <div class="learnLegend"><span class="isRight">תיקנת ${p.fixed}</span><span class="isWrong">טעית שוב ${p.again}</span><span>טרם ניסית ${p.waiting}</span></div>
    <p>לפי התשובה האחרונה בתרגול או במבחן נוסף.</p>
    ${compared}
    ${p.fixed+p.again&&p.total>p.fixed?`<button id="retryOpen">תרגול השאלות שנותרו (${p.total-p.fixed}) ${pic('left')}</button>`:''}
  </section>`;
}
function followUp(it){
  const h=sess.entry,key=questionKeys[it.id];
  if(!h||it.ans===0)return '';
  const state=progressState(key,h.at),a=S.attempts?.[key];
  if(state==='waiting'&&!sess.fromHistory)return '';
  const text=state==='waiting'?'טרם ניסית שוב':(state==='fixed'?'תיקנת':'טעית שוב')+(a.exam?' במבחן נוסף':' בתרגול');
  return `<span class="follow ${state}">${text}</span>`;
}
function renderStudy(){
  const ids=Object.keys(S.marked).map(Number).sort((a,b)=>a-b);
  app.innerHTML=`<div class="top"><h2>למידת שאלות שמורות</h2><span class="pill">${ids.length}</span>${ids.length?`<button class="btn p" id="pq">לתרגל אותן</button>`:''}</div>
  ${ids.length?ids.map(id=>{const q=allQ[id-1];return `<div class="card rv"><div class="qnum"><span>מספר ${id} בבנק</span>${markBtn(id)}</div><div class="qtext">${esc(q.q)}${photo(q.id)}</div>${xplBtn(q.id)}<div class="opts">${q.o.map((o,i)=>`<div class="opt ${i===0?'ok':''}"><span class="t">${esc(o)}</span><span class="m">${i===0?V:''}</span></div>`).join('')}</div></div>`}).join(''):'<div class="empty">אין שאלות שמורות.</div>'}`;
  bindMarks(app);
  const p=document.getElementById('pq');if(p)p.onclick=()=>start('markedq');
}

document.onkeydown=(e=>{
  if(view!=='quiz'||!sess||document.querySelector('dialog[open]'))return;
  if(e.key==='ArrowLeft'&&sess.i<sess.items.length-1)move(1);
  if(/^[1-6]$/.test(e.key)){const b=app.querySelector(`.opt[data-k="${+e.key-1}"]:not([disabled])`);if(b)b.click()}
  if(e.key==='Enter'&&document.activeElement.tagName!=='BUTTON'){const nb=document.getElementById('next');if(nb)nb.click()}
  if(e.key==='ArrowRight'&&sess.i>0)move(-1);
});


render();


}
boot(first);
}