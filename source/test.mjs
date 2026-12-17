import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,getDoc,setDoc,serverTimestamp,deleteDoc,collection,getDocs,updateDoc} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
const projectId='demo-driver40';
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:9099');
assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8080');
const rules=readFileSync('firestore.rules','utf8').replace('__CONTACT_MAIL__','owner@example.com');
const env=await initializeTestEnvironment({projectId,firestore:{rules}});
await env.clearFirestore();
const banks=JSON.parse(readFileSync('seed.json','utf8'));
await env.withSecurityRulesDisabled(async c=>{
 const d=c.firestore();
 for(const k of Object.keys(banks))await setDoc(doc(d,'banks',k),{rev:1,body:JSON.stringify(banks[k])});
});
const auth=(uid,email=uid+'@example.com',v=true)=>env.authenticatedContext(uid,{email,email_verified:v,firebase:{sign_in_provider:'password'}}).firestore();
const guest=env.unauthenticatedContext().firestore(),m=auth('sample'),unverified=auth('sample','sample@example.com',false);
const data={name:'משתמש בדיקה',email:'sample@example.com',city:'חריש',phone:'0500001234',version:'driver-44',created:serverTimestamp(),status:'pending'};
const path='members/sample';
for(const d of [guest,unverified,m]){
 await assertFails(getDoc(doc(d,'banks/drive')));
 await assertFails(getDocs(collection(d,'members')));
 await assertFails(setDoc(doc(d,'control/owner'),{uid:'sample'}));
 await assertFails(setDoc(doc(d,path),{...data,status:'approved'}))
}
await assertFails(setDoc(doc(m,path),data));
await setDoc(doc(m,'driverUsers/sample/acceptances/driver-44'),{accepted:true,at:serverTimestamp(),version:'driver-44'});
await assertFails(setDoc(doc(m,path),{...data,status:'approved'}));
await assertFails(setDoc(doc(m,path),{...data,city:''}));
await assertSucceeds(setDoc(doc(m,path),data));
await assertFails(updateDoc(doc(m,path),{status:'approved',changed:serverTimestamp()}));
await assertFails(getDoc(doc(m,'banks/public')));
await assertFails(getDoc(doc(m,'members/sample/study/drive')));
await assertFails(getDoc(doc(auth('other'),path)));
await assertFails(setDoc(doc(m,'pushDevices/device'),{uid:'sample',token:'token',at:serverTimestamp()}));
await env.withSecurityRulesDisabled(c=>deleteDoc(doc(c.firestore(),path)));
console.log('PASS deny unverified, pending, forgery, invalid profile, enumeration, direct bank, device');
const host='http://127.0.0.1:5000/';
const authHost='http://127.0.0.1:9099/';
async function codes(){
 return (await (await fetch(authHost+'emulator/v1/projects/'+projectId+'/oobCodes')).json()).oobCodes
}
async function useCode(which,more={}){
 const code=(await codes()).find(item=>item.requestType===which);
 assert(code,which);
 const url=authHost+'identitytoolkit.googleapis.com/v1/accounts:'+(which==='VERIFY_EMAIL'?'update':'resetPassword')+'?key=demo-key';
 const send=()=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({oobCode:code.oobCode,...more})});
 const resp=await send();assert.equal(resp.status,200,await resp.text());
 assert.equal((await send()).ok,false,'reused verification or recovery link');
}
const page=await fetch(host);assert.equal(page.status,200);
const html=await page.text();
assert(!html.includes('rDemoCode'));
const bundle=await (await fetch(host+'app-v44.js')).text();
function create(){
 const dom=new JSDOM(html,{url:host,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;
 for(const k of ['fetch','Headers','Request','Response','TextDecoder','TextEncoder','ReadableStream','structuredClone','AbortController','AbortSignal'])w[k]=globalThis[k];
 w.scrollTo=()=>{};w.matchMedia=()=>({matches:true});
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.onclose?.()};w.confirm=()=>true;
 w.eval(bundle);
 return w
}
assert(!html.includes('id="qdata"')&&!html.includes('id="publicBank"'));
await fetch(authHost+'emulator/v1/projects/'+projectId+'/accounts',{method:'DELETE'});
const wait=async(check,what)=>{for(let i=0;i<200;i++){if(check())return;await delay(50)}throw Error('timeout '+what)};
const id=(w,k)=>w.document.getElementById(k),click=(w,k)=>{assert(id(w,k),k);id(w,k).click()},q=(w,k)=>w.document.querySelector(k);
const done=w=>wait(()=>!id(w,'go').disabled,'form');
const password='testXX1234!';
async function signup(email){
 const w=create();await done(w);click(w,'signupTab');
 for(const [k,v] of Object.entries({realName:'אדם בדיקה',city:'חריש',tel:'050-2223333',email,pass:password}))id(w,k).value=v;
 click(w,'terms');click(w,'go');await done(w);
 assert.equal(id(w,'verifyInfo').hidden,false,id(w,'status').textContent);
 click(w,'go');await done(w);assert(!id(w,'verifyInfo').hidden);
 await useCode('VERIFY_EMAIL');click(w,'go');await done(w);
 console.log('signup',email,id(w,'rHeading').textContent,id(w,'status').textContent);
 return w
}
const owner=await signup('owner@example.com');
assert(id(owner,'enroll').hidden);
assert(!id(owner,'staff').hidden);
const w=await signup('learner@example.com');
assert.equal(id(w,'rHeading').textContent,'ממתינים לאישור');
assert(!q(w,'[data-bank]'));assert(id(w,'staff').hidden);
await wait(()=>id(owner,'badge').textContent==='1','bell');
click(owner,'bell');
const action=(k)=>q(owner,'[data-act="'+k+'"]').click();
const permit=q(owner,'[data-act$=":approved"]'),uid=permit.dataset.act.split(':')[1];
permit.click();await wait(()=>id(owner,'badge').textContent==='0','approve');
await wait(()=>w.document.body.hidden,'pending reload');
async function login(){
 const b=create();await done(b);id(b,'email').value='learner@example.com';id(b,'pass').value=password;
 click(b,'go');await done(b);assert(id(b,'enroll').hidden,id(b,'status').textContent);return b
}
const a=await login();
assert(id(a,'staff').hidden);
q(a,'[data-bank="1"]').click();assert.equal(id(a,'btitle').textContent,'רכב ציבורי');
q(a,'[data-bank="0"]').click();q(a,'[data-m="practice"]').click();q(a,'[data-mark]').click();
await a.flushStudy();assert.equal(id(a,'syncLine').textContent,'ההתקדמות מסונכרנת');
const b=await login();assert(!q(b,'[data-m="markedq"]').disabled);
console.log('PASS 2 accounts, approval gate, owner notification, banks and device sync');
q(b,'[data-fb]').click();id(b,'issue').value='<em>תקלה</em>';click(b,'commit');
action('reports');await wait(()=>q(owner,'[data-act^="resolve:"]'),'report');assert(!q(owner,'#pane em'));
q(owner,'[data-act^="resolve:"]').click();
action('questions');action('add');id(owner,'prompt44').value='שאלת בדיקה חדשה';id(owner,'why44').value='תשובת בדיקה';[...owner.document.querySelectorAll('.option44')].forEach((v,i)=>v.value='מענה '+i);
click(owner,'commit');await wait(()=>!id(owner,'formBox').open,'add');
id(owner,'lookup').value='594';id(owner,'lookup').dispatchEvent(new owner.Event('input'));action('edit:594');id(owner,'prompt44').value='נוסח מעודכן לבדיקה';click(owner,'commit');
await wait(()=>!id(owner,'formBox').open,'edit');action('remove:594');
await wait(()=>!q(owner,'[data-act="remove:594"]'),'remove');
action('removed');action('restore:594');
await wait(()=>!q(owner,'[data-act="restore:594"]'),'restore');
const student=auth(uid,'learner@example.com');
await assertFails(getDocs(collection(student,'members')));
await assertFails(getDocs(collection(student,'pushDevices')));
await assertFails(getDocs(collection(student,'reports')));
await assertFails(updateDoc(doc(student,'banks/drive'),{rev:9,body:'{}'}));
assert(JSON.parse((await getDoc(doc(student,'banks/drive'))).data().body).q[593][0].includes('מעודכן'));
action('members');action('member:'+uid+':frozen');await wait(()=>b.document.body.hidden,'revoked');await assertFails(getDoc(doc(student,'banks/public')));
console.log('PASS reports, add/edit/soft delete/restore, revocation, protected reads');
await env.cleanup();
process.exit(0)
