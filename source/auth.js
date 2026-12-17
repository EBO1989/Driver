import {begin,stopPush} from './cloud.js';
import {onSnapshot} from 'firebase/firestore';
import webconfig from './firebase-web.json';
import {initializeApp} from 'firebase/app';
import {initializeAuth,browserSessionPersistence,connectAuthEmulator,createUserWithEmailAndPassword,
 signInWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,signOut,onAuthStateChanged} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,getDocFromServer,runTransaction,serverTimestamp} from 'firebase/firestore';
import copy from './documents.json';
import {startQuiz} from './quiz.js';

const $=id=>document.getElementById(id);
const version='driver-44';
const local=['127.0.0.1','localhost'].includes(location.hostname);
let auth,db,mode='login',busy=true,active=null,acceptedBy=null,lastSent=0;
const owner=local?'owner@example.com':'__CONTACT_MAIL__';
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
 check:['בדיקת החשבון','נדרשת גישה לרשת','בדיקה חוזרת','','יציאה מהחשבון']
};
function say(msg='',bad=false){$('status').classList.toggle('bad',bad);$('status').textContent=msg}
function lock(flag){
 busy=flag;
 for(const node of $('rForm').elements)node.disabled=flag;
 $('rForm').setAttribute('aria-busy',String(flag));
}
function view(next){
 mode=next;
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
 $('go').textContent=go;$('alt').textContent=alt;
 $('toggle').textContent=toggle;$('extra').hidden=!extra;$('extra').textContent=extra||'';
 say();window.scrollTo(0,0)
}
function explain(e){
 const errors={
 'auth/invalid-login-credentials':'כתובת המייל או הסיסמה לא נכונות. נסו שוב או שחזרו את הסיסמה.',
 'auth/invalid-email':'בדקו את כתובת המייל.',
 'auth/invalid-credential':'הפרטים אינם מתאימים. אפשר לנסות שוב או לשחזר סיסמה.',
 'auth/email-already-in-use':'לא ניתן להשלים הרשמה. אפשר לנסות להיכנס או לשחזר סיסמה.',
 'auth/too-many-requests':'בוצעו ניסיונות רבים מדי. נסו שוב מאוחר יותר.',
 'auth/network-request-failed':'אין גישה לשירות. בדקו את החיבור ונסו שוב.',
 'auth/weak-password':'בחרו סיסמה חזקה יותר.',
 'auth/password-does-not-meet-requirements':'הסיסמה אינה עומדת בדרישות. נסו סיסמה ארוכה עם אותיות ומספרים.',
 'auth/operation-not-allowed':'יש להפעיל את שיטת הכניסה במייל ובסיסמה ב־Firebase.',
 'permission-denied':'אין הרשאה לרישום האישור. בדקו שהמייל אומת ונסו שוב.'
 };
 say(errors[e.code]||'לא ניתן להשלים את הפעולה כרגע. נסו שוב.',true)
}
async function perform(fn){
 if(busy)return;
 lock(true);say('רק רגע…');
 try{await fn()}catch(e){if(local)console.error(e.code,e.message);explain(e)}finally{lock(false)}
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
  if(localStorage.getItem(claimed)||localStorage.getItem(prefix+'skip')||items.some(([,k])=>localStorage.getItem(prefix+k)))return;
  const old=items.map(([source,k])=>[localStorage.getItem(source),k]).filter(([v])=>v&&JSON.parse(v)?.seen);
  if(!old.length)return;
  const box=$('previous');
  const answer=await new Promise(resolve=>{box.onclose=()=>resolve(box.returnValue);box.showModal()});
  if(answer!=='copy'){localStorage.setItem(prefix+'skip','1');return}
  if(auth.currentUser?.uid!==uid||localStorage.getItem(claimed))return;
  for(const [s,k] of old)if(!localStorage.getItem(prefix+k))localStorage.setItem(prefix+k,s);
  localStorage.setItem(prefix+'driver-active-bank',localStorage.getItem('driver-active-bank')==='pub'?'pub':'drive');
  localStorage.setItem(claimed,'1');
 }catch{alert('לא ניתן לייבא את התרגול הקודם. הנתונים המקוריים לא נמחקו.')}
}
async function enter(){
 const user=auth.currentUser;
 if(!user){view('login');return}
 view('check');say('בודקים את האימות…');
 await user.reload();
 const token=await user.getIdTokenResult(true);
 if(!user.emailVerified||token.claims.email_verified!==true){
   view('verify');say('האימות עדיין לא הושלם. ניתן לבקש קישור חדש.');return
 }
 off();off=()=>{};
 const isOwner=user.email===owner;
 if(isOwner){
  const pin=doc(db,'control','owner');
  await runTransaction(db,async t=>{
   const v=await t.get(pin);
   if(!v.exists())t.set(pin,{uid:user.uid});else if(v.data().uid!==user.uid)throw Error('owner');
  });
 }
 const ref=doc(db,'members',user.uid);
 const receipt=doc(db,'driverUsers',user.uid,'acceptances',version);
 const status=await runTransaction(db,async tx=>{
  const member=await tx.get(ref);
  if(member.exists()){
   if(member.data().email!==user.email)throw Error('email changed');
   return member.data().status;
  }
  if(acceptedBy!==user.uid||!profile)return 'accept';
  const status=isOwner?'approved':'pending';
  if(!(await tx.get(receipt)).exists())tx.set(receipt,{version,at:serverTimestamp(),accepted:true});
  tx.set(ref,{...profile,status,email:user.email,version,created:serverTimestamp()});
  return status;
 });
 if(status==='accept'){view(status);return}
 const revoke=()=>{document.body.hidden=true;location.reload()};
 off=onSnapshot(ref,s=>{
  if(s.metadata.fromCache||s.metadata.hasPendingWrites)return;
  if(!s.exists()||s.data().status!==status||s.data().email!==user.email)revoke()
 },revoke);
 if(status!=='approved'){view(status);return}
  if(auth.currentUser?.uid!==user.uid||active)return;
 await importLocalHistory(user.uid);
 if(auth.currentUser?.uid!==user.uid)return;
 const cloud=await begin(db,user,isOwner,local,auth.app);
 active=user.uid;
 try{startQuiz(active,cloud)}catch(e){active=null;throw e}
 $('rForm').reset();$('enroll').hidden=true;$('accountBar').hidden=false;
 try{localStorage.setItem('driver40:returning','yes')}catch{}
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
$('extra').onclick=()=>perform(mode==='verify'?send:async()=>view('reset'));
$('logout').onclick=async()=>{
 $('logout').disabled=true;
 try{await window.flushStudy?.();await stopPush();off();await signOut(auth);location.reload()}catch{alert('היציאה נכשלה. נסו שוב.');$('logout').disabled=false}
};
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
 if(!local&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
 if(!local&&location.protocol!=='https:')throw Error();
 const config=local?{apiKey:'demo-key',projectId:'demo-driver40',appId:'1:123:web:123'}:
   webconfig;
 if(!config.projectId||!config.apiKey)throw Error();
 const app=initializeApp({...config,messagingSenderId:config.appId.split(':')[1]});
 auth=initializeAuth(app,{persistence:browserSessionPersistence});
 db=getFirestore(app);
 if(local){
   connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
   connectFirestoreEmulator(db,'127.0.0.1',8080);
   $('environment').textContent='בדיקה מקומית';
   $('notice').firstChild.textContent='בדיקה מקומית בלבד. יש להשתמש במייל ובסיסמה פיקטיביים. אין משלוח מייל אמיתי. ';
 }
 auth.languageCode='he';
 await auth.authStateReady();
 onAuthStateChanged(auth,user=>{
   if(active&&active!==user?.uid){document.body.hidden=true;location.reload()}
 });
 
 view('login');lock(false);
 if(auth.currentUser)await perform(enter)
}
init().catch(()=>{say('שירות ההתחברות אינו זמין. בדקו את החיבור ורעננו את העמוד.',true);lock(true)});


$('copyOld').onclick=()=>$('previous').close('copy');
$('skipOld').onclick=()=>$('previous').close('skip');
