import {admit,quick,canKey,watchAccess} from './devices.js';
import {loadApproved} from './startup.js';
import {begin,stopPush} from './cloud.js';
import {onSnapshot} from 'firebase/firestore';
import webconfig from './firebase-web.json';
import {initializeApp} from 'firebase/app';
import {initializeAuth,browserSessionPersistence,browserLocalPersistence,setPersistence,connectAuthEmulator,createUserWithEmailAndPassword,
 signInWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,signOut,onAuthStateChanged} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,getDocFromServer,runTransaction,serverTimestamp} from 'firebase/firestore';
import copy from './documents.json';
import {startQuiz} from './quiz.js';

const $=id=>document.getElementById(id);
const version='driver-44';
const local=['127.0.0.1','localhost'].includes(location.hostname);
let auth,db,mode='login',busy=true,active=null,acceptedBy=null,lastSent=0;
const owner=local?'owner@example.com':'__CONTACT_MAIL__';
let access=null,leaving=false;
let off=()=>{},profile=null;
const views={
 pending:['ממתינים לאישור','הבקשה נשלחה למנהל','בדיקת מצב הבקשה','','יציאה מהחשבון'],
 rejected:['הבקשה לא אושרה','אפשר לפנות למנהל לבירור','בדיקה חוזרת','','יציאה מהחשבון'],
 frozen:['הגישה הוקפאה','אפשר לפנות למנהל לבירור','בדיקה חוזרת','','יציאה מהחשבון'],
 deleting:['החשבון בסגירה','הגישה לתרגול הופסקה','בדיקה חוזרת','','יציאה מהחשבון'],
 signup:['הרשמה','נהיגה נכונה ורכב ציבורי','הרשמה ושליחת קישור','כבר נרשמת?','כניסה לחשבון'],
 login:['כניסה לחשבון','טוב שחזרת','כניסה לחשבון','עדיין אין לך חשבון?','להרשמה','שכחתי סיסמה'],
 reset:['שחזור סיסמה','נשלח קישור למייל','שליחת קישור לשחזור','','חזרה לכניסה'],
 verify:['אימות המייל','עוד צעד אחד','אימתתי את המייל, המשך','','יציאה ושינוי כתובת','שליחה חוזרת'],
 accept:['השלמת פרטים','בקשת גישה לתרגול','שליחת בקשה','','יציאה מהחשבון'],
 check:['כניסה לחשבון','מתחברים למערכת','בדיקה חוזרת','','יציאה מהחשבון']
};
function say(msg='',bad=false){$('status').classList.toggle('bad',bad);$('status').textContent=msg}
function lock(flag){
 busy=flag;
 for(const node of $('rForm').elements)node.disabled=flag;
 $('rForm').setAttribute('aria-busy',String(flag));
}
function view(next){
 mode=next;
 $('rememberRow').hidden=next!=='login';
 $('quick46').hidden=next!=='login'||!canKey;
 const [title,intro,go,alt,toggle,extra]=views[next];
 const verify=next==='verify';
 $('pass').value='';$('terms').checked=false;
 $('reveal').setAttribute('aria-label','הצגת סיסמה');
 $('pass').autocomplete=next==='signup'?'new-password':'current-password';
 $('pass').placeholder=next==='signup'?'לפחות 8 תווים':'הסיסמה שלך';
 $('passRow').hidden=!['signup','login'].includes(next);
 $('emailRow').hidden=$('passRow').hidden&&next!=='reset';
 $('notice').hidden=$('details').hidden=!['signup','accept'].includes(next);
 $('tabs').hidden=!['signup','login'].includes(next);
 $('signinTab').setAttribute('aria-pressed',next==='login');
 $('signupTab').setAttribute('aria-pressed',next==='signup');
 $('toggle').parentElement.hidden=!$('tabs').hidden;
 $('tabs').querySelectorAll('button').forEach(b=>b.disabled=false);
 $('pass').type='password';$('reveal').textContent='הצג';
 $('choices').hidden=!['signup','accept'].includes(next);
 $('verifyInfo').hidden=!verify;
 $('rAddress').textContent=verify?auth.currentUser.email:'';
 $('rHeading').textContent=title;$('rIntro').textContent=intro;
 $('rStep').hidden=!['signup','verify'].includes(next);
 $('rStep').classList.toggle('second',verify);
 $('rStepText').textContent=verify?'שלב 2 מתוך 2':'שלב 1 מתוך 2';
 if(next==='accept'&&auth.currentUser?.email===owner){
  $('rIntro').textContent='הגדרה חד־פעמית של חשבון המנהל';
  $('rHeading').textContent='פרטי המנהל';
 }
 $('go').textContent=next==='accept'&&auth.currentUser?.email===owner?'שמירה וכניסה לניהול':go;$('alt').textContent=alt;
 $('toggle').textContent=toggle;$('extra').hidden=!extra;$('extra').textContent=extra||'';
 say();window.scrollTo(0,0)
}
function explain(e){
 const errors={
 'disconnected':'המכשיר נותק. יש להיכנס מחדש.',
 'same-second':'שתי כניסות התרחשו באותה שנייה. נסו שוב בעוד רגע.',
 'limit':'כבר שמורים שני מכשירים. יש לנתק אחד מהם דרך ״המכשירים שלי״ או לפנות למנהל.',
 'key-failed':'הכניסה המהירה לא הושלמה. אפשר להיכנס עם המייל והסיסמה.',
 'recent':'יש להיכנס מחדש לפני הוספת מפתח.',
 'auth/invalid-login-credentials':'כתובת המייל או הסיסמה לא נכונות. נסו שוב או שחזרו את הסיסמה.',
 'auth/invalid-email':'בדקו את כתובת המייל.',
 'auth/invalid-credential':'הפרטים אינם מתאימים. אפשר לנסות שוב או לשחזר סיסמה.',
 'auth/email-already-in-use':'לא ניתן להשלים הרשמה. אפשר לנסות להיכנס או לשחזר סיסמה.',
 'auth/too-many-requests':'בוצעו ניסיונות רבים מדי. נסו שוב מאוחר יותר.',
 'auth/network-request-failed':'אין גישה לשירות. בדקו את החיבור ונסו שוב.',
 'auth/weak-password':'בחרו סיסמה חזקה יותר.',
 'auth/password-does-not-meet-requirements':'הסיסמה אינה עומדת בדרישות. נסו סיסמה ארוכה עם אותיות ומספרים.',
 'auth/operation-not-allowed':'יש להפעיל את שיטת הכניסה במייל ובסיסמה ב־Firebase.',
 'unavailable':'לא הצלחנו להתחבר לשרת. בדקו את החיבור ולחצו על בדיקה חוזרת.',
 'auth/network-timeout':'החיבור התעכב. נסו שוב.',
 'permission-denied':'אין הרשאה לרישום האישור. בדקו שהמייל אומת ונסו שוב.'
 };
 say(errors[e.code]||'לא ניתן להשלים את הפעולה כרגע. נסו שוב.',true)
}
async function perform(fn){
 if(busy)return;
 lock(true);say('רק רגע…');
 const delayed=setTimeout(()=>{if(!active&&mode!=='check'&&mode!=='verify'){$('retry46').hidden=false;say('החיבור מתעכב. אפשר לרענן ולנסות שוב.')}},8500);
 try{await fn()}catch(e){if(local)console.error(e.code,e.message);if(['disconnected','limit','same-second'].includes(e.code)){
   off();await signOut(auth);view('login')
  }
  if(e.name==='NotAllowedError'||e.name==='AbortError')say('הכניסה בוטלה. אפשר לנסות שוב.');else explain(e)
 }finally{clearTimeout(delayed);$('retry46').hidden=true;lock(false)}
}
async function send(){
 if(Date.now()-lastSent<60000)return say('אפשר לשלוח שוב כעבור דקה.');
 await sendEmailVerification(auth.currentUser);
 lastSent=Date.now();
 say(local?'הודעת הבדיקה זמינה באמולטור המקומי.':'הקישור נשלח. כדאי לבדוק גם בתיקיית הספאם.');
}
async function importLocalHistory(uid){
 const prefix='driver40:'+uid+':',claimed='driver40:oldDataClaimed';
 try{
  const items=[['drive-quiz-v1','drive'],['pub-supplement-44559-v1','public']];
  const empty=k=>{
    const s=JSON.parse(localStorage.getItem(prefix+k)||'null');
    return !s?.hist?.length&&!['seen','marked','h','attempts','pa','wrong'].some(f=>Object.keys(s?.[f]||{}).length)
  };
  if(localStorage.getItem(claimed)||localStorage.getItem(prefix+'skip47'))return;
  const old=items.filter(([,k])=>empty(k)).map(([source,k])=>[localStorage.getItem(source),k]).filter(([v])=>v&&JSON.parse(v)?.seen);
  if(!old.length)return;
  const box=$('previous');
  const answer=await new Promise(resolve=>{box.onclose=()=>resolve(box.returnValue);box.showModal()});
  if(answer!=='copy'){localStorage.setItem(prefix+'skip47','1');return}
  if(auth.currentUser?.uid!==uid||localStorage.getItem(claimed))return;
  for(const [s,k] of old)if(empty(k)){
    localStorage.setItem(prefix+k,JSON.stringify({...JSON.parse(localStorage.getItem(prefix+k)||'{}'),...JSON.parse(s)}));
    // The loader recovers only against an empty cloud history.
  }
  localStorage.setItem(prefix+'driver-active-bank',localStorage.getItem('driver-active-bank')==='pub'?'pub':'drive');
  localStorage.setItem(claimed,'1');
 }catch{alert('לא ניתן לייבא את התרגול הקודם. הנתונים המקוריים לא נמחקו.')}
}
function phase(message){
 $('go').hidden=true;$('toggle').hidden=true;
 $('rIntro').textContent='מתחברים למערכת';
 say(message);
}
async function enter(){
 const timer=setTimeout(()=>{
  if(mode!=='check')return;
  $('rIntro').textContent='החיבור מתעכב';
  $('go').hidden=false;$('go').disabled=false;$('go').textContent='טעינה מחדש';
  $('go').onclick=e=>{e.preventDefault();location.reload()};
 },6500);
 try{await openAccount()}
 finally{
  clearTimeout(timer);
  $('go').onclick=null;$('go').hidden=false;$('toggle').hidden=false;
  if(mode==='check'&&!active)$('go').textContent='בדיקה חוזרת';
 }
}
async function openAccount(){
 const user=auth.currentUser;
 if(!user){view('login');return}
 view('check');phase('בודקים את פרטי החשבון…');
 let token=await user.getIdTokenResult();
 if(!user.emailVerified||token.claims.email_verified!==true){
  await user.reload();
  if(user.emailVerified)token=await user.getIdTokenResult(true);
 }
 if(!user.emailVerified||token.claims.email_verified!==true){
   view('verify');say('האימות עדיין לא הושלם. ניתן לבקש קישור חדש.');return
 }
 off();off=()=>{};
 const isOwner=user.email===owner;
 const ref=doc(db,'members',user.uid);
 const pin=doc(db,'control','owner');
 const receipt=doc(db,'driverUsers',user.uid,'acceptances',version);
 const stamp='driver46:'+user.uid+':session';
 let snapshot=null,status,admitted=false;
 const marker=token.claims.device_session||String(token.claims.auth_time);
 if(localStorage.getItem(stamp)!==marker){
  phase('בודקים את המכשיר ואת הגישה לחשבון…');
  admitted=await admit(db,user,token,isOwner)
 }else admitted=true;
 if(admitted){
  phase('טוענים את השאלות ואת ההתקדמות…');
  snapshot=await loadApproved(user,token,auth.app.options.projectId,isOwner,local);
 }
 if(snapshot)status='approved';
 else{
  phase('בודקים את הרשאות הגישה…');
  const [member,pinned]=await Promise.all([getDocFromServer(ref),isOwner?getDocFromServer(pin):null]);
  if(isOwner){
   if(!pinned.exists())await runTransaction(db,async tx=>{
    const v=await tx.get(pin);
    if(!v.exists())tx.set(pin,{uid:user.uid});else if(v.data().uid!==user.uid)throw Error('owner');
   });
   else if(pinned.data().uid!==user.uid)throw Error('owner');
  }
  function readStatus(doc){
   const data=doc.data();
   if(data.email!==user.email||data.version!==version||!['pending','approved','rejected','frozen','deleting'].includes(data.status))throw Error('profile');
   return data.status;
  }
  if(member.exists())status=readStatus(member);
  else if(acceptedBy!==user.uid||!profile)status='accept';
  else status=await runTransaction(db,async tx=>{
   const current=await tx.get(ref);
   if(current.exists())return readStatus(current);
   const state=isOwner?'approved':'pending';
   if(!(await tx.get(receipt)).exists())tx.set(receipt,{version,at:serverTimestamp(),accepted:true});
   tx.set(ref,{...profile,status:state,email:user.email,version,created:serverTimestamp()});
   return state;
  });
 }
 if(auth.currentUser?.uid!==user.uid)return;
 if(status==='accept'){view(status);return}
 const revoke=()=>{document.body.hidden=true;location.reload()};
 off=onSnapshot(ref,{includeMetadataChanges:true},s=>{
  if(s.metadata.fromCache||s.metadata.hasPendingWrites)return;
  if(!s.exists()||s.data().status!==status||s.data().email!==user.email||s.data().version!==version)revoke()
 },revoke);
 if(status!=='approved'){view(status);return}
  if(auth.currentUser?.uid!==user.uid||active)return;
 if(!admitted||!snapshot){
  if(!await admit(db,user,token,isOwner))throw {code:'disconnected'};
  if(!admitted)snapshot=await loadApproved(user,token,auth.app.options.projectId,isOwner,local)
 }
 await importLocalHistory(user.uid);
 if(auth.currentUser?.uid!==user.uid)return;
 phase(snapshot?'פותחים את מסך הבית…':'טוענים את השאלות ואת ההתקדמות…');
 const cloud=await begin(db,user,isOwner,local,auth.app,snapshot);
 if(auth.currentUser?.uid!==user.uid)return;
 localStorage.setItem(stamp,marker);
 access=watchAccess(db,user,token,isOwner,()=>{if(!leaving){document.body.hidden=true;exit(false,true)}},exit);
 active=user.uid;
 try{startQuiz(active,cloud)}catch(e){active=null;throw e}
 $('rForm').reset();$('enroll').hidden=true;$('accountBar').hidden=false;
 try{localStorage.setItem('driver40:'+user.uid+':approved','yes')}catch{}
 document.body.classList.remove('regOpen');window.scrollTo(0,0);
}
function validMail(){
 const email=$('email').value.trim();
 if(!$('email').validity.valid||!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)){
   say('כתובת המייל אינה תקינה.',true);$('email').focus();return ''
 }
 return email
}
$('rForm').onsubmit=e=>{
 e.preventDefault();
 if(busy)return;
 if(['verify','check','pending','rejected','deleting','frozen'].includes(mode))return perform(enter);
 if(mode==='accept'||mode==='signup'){
   const name=$('realName').value.trim().replace(/\s+/g,' '),city=$('city').value.trim(),phone=$('tel').value.replace(/[ ()-]/g,'').replace(/^\+972/,'0');
   if(!/^\S+ .+/.test(name)){say('נא למלא שם פרטי ושם משפחה.',true);$('realName').focus();return}
   if(!/^0([23489]\d{7}|[57]\d{8})$/.test(phone)){say('נא להזין מספר טלפון ישראלי תקין.',true);$('tel').focus();return}
   if(city.length<2){say('נא למלא עיר או יישוב.',true);$('city').focus();return}
   profile={name,phone,city};
   if(!$('terms').checked){say('כדי להמשיך יש לאשר את תנאי השימוש והפרטיות.',true);$('terms').focus();return}
   if(mode==='accept'){acceptedBy=auth.currentUser.uid;return perform(enter)}
 }
 const email=validMail();if(!email)return;
 if(mode==='reset')return perform(async()=>{
   try{await sendPasswordResetEmail(auth,email)}catch(e){if(e.code!=='auth/user-not-found')throw e}
   view('login');say('אם קיים חשבון לכתובת זו, יישלח קישור לשחזור הסיסמה.');
 });
 const password=$('pass').value;
 if(!password||(mode==='signup'&&password.length<8)){say(mode==='signup'?'יש לבחור סיסמה באורך 8 תווים לפחות.':'נא להזין סיסמה.',true);$('pass').focus();return}
 $('pass').value='';
 perform(async()=>{
   if(mode==='signup'){
     const {user}=await createUserWithEmailAndPassword(auth,email,password);
     acceptedBy=user.uid;view('verify');await send()
   }else{
     await persist();
     await signInWithEmailAndPassword(auth,email,password);
     await enter()
   }
 });
};
$('reveal').onclick=()=>{const show=$('pass').type==='password';$('pass').type=show?'text':'password';$('reveal').textContent=show?'הסתר':'הצג';$('reveal').setAttribute('aria-label',show?'הסתרת סיסמה':'הצגת סיסמה')};
for(const [id,m] of [['signinTab','login'],['signupTab','signup']])$(id).onclick=()=>{if(!busy&&mode!==m)view(m)};
$('toggle').onclick=()=>perform(async()=>{
 if(auth.currentUser){off();profile=null;$('rForm').reset();await signOut(auth);$('email').value='';acceptedBy=null}
 view(mode==='login'?'signup':'login')
});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&mode==='verify'&&!busy&&auth.currentUser)perform(enter)
});
$('extra').onclick=()=>perform(mode==='verify'?send:async()=>view('reset'));
async function persist(){await setPersistence(auth,$('remember').checked?browserLocalPersistence:browserSessionPersistence)}
for(const id of ['face46','qr46'])$(id).onclick=()=>perform(async()=>{
 await persist();await quick(auth,id==='qr46');await enter()
});
async function exit(all=false,forced=false){
 if(leaving)return;
 leaving=true;$('logout').disabled=true;
 try{
  if(!forced){
   await Promise.race([window.flushStudy?.(),new Promise(r=>setTimeout(r,3500))]);
   await stopPush().catch(()=>{});
   await access?.release(all);
  }
  access?.stop();off();document.body.hidden=true;
  localStorage.removeItem('driver46:'+active+':session');
  await signOut(auth);location.reload()
 }catch{
  if(forced){location.reload();return}
  leaving=false;$('logout').disabled=false;alert('הניתוק לא הושלם. בדקו את החיבור ונסו שוב.')
 }
}
$('logout').onclick=()=>exit();
for(const b of document.querySelectorAll('[data-doc]'))b.onclick=()=>{
 const [title,...sections]=copy[b.dataset.doc];$('rDocTitle').textContent=title;
 $('rDocText').replaceChildren();
 for(const [heading,body] of sections){
   const h=document.createElement('h4'),p=document.createElement('p');
   h.textContent=heading;p.textContent=body;$('rDocText').append(h,p)
 }
 $('rDoc').showModal();$('rDocText').scrollTop=0;
};
$('rDocClose').onclick=()=>$('rDoc').close();

async function init(){
 if(!local&&'serviceWorker' in navigator)setTimeout(()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}),2500);
 if(!local&&location.protocol!=='https:')throw Error();
 const config=local?{apiKey:'demo-key',projectId:'demo-driver40',appId:'1:123:web:123'}:
   webconfig;
 if(!config.projectId||!config.apiKey)throw Error();
 const app=initializeApp({...config,messagingSenderId:config.appId.split(':')[1]});
 auth=initializeAuth(app,{persistence:[browserSessionPersistence,browserLocalPersistence]});
 db=getFirestore(app);
 if(local){
   connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
   connectFirestoreEmulator(db,'127.0.0.1',8080);
   $('environment').textContent='בדיקה מקומית';
   $('notice').firstChild.textContent='בדיקה מקומית בלבד. יש להשתמש במייל ובסיסמה פיקטיביים. אין משלוח מייל אמיתי. ';
 }
 auth.languageCode='he';
 const slow=setTimeout(()=>{say('החיבור מתעכב. אפשר לרענן ולנסות שוב.');$('retry46').hidden=false},6500);
 try{await auth.authStateReady()}finally{clearTimeout(slow);$('retry46').hidden=true}
 onAuthStateChanged(auth,user=>{
   if(active&&active!==user?.uid){document.body.hidden=true;location.reload()}
 });
 
 view('login');lock(false);
 if(auth.currentUser)await perform(enter)
}
$('retry46').onclick=()=>location.reload();
init().catch(()=>{say('שירות ההתחברות אינו זמין. בדקו את החיבור ורעננו את העמוד.',true);lock(true)});


$('copyOld').onclick=()=>$('previous').close('copy');
$('skipOld').onclick=()=>$('previous').close('skip');
