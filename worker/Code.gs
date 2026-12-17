// Private standalone Apps Script. No public endpoint or shared credentials.
const projectId = 'driver-ebo';
const root = 'https://firestore.googleapis.com/v1/projects/'+projectId+'/databases/(default)/documents';
function callGoogle_(url,method='get',body=null,allowMissing=false){
 const params={method,headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken(),'x-goog-user-project':projectId},muteHttpExceptions:true,followRedirects:false};
 if(body){params.contentType='application/json';params.payload=JSON.stringify(body)}
 const r=UrlFetchApp.fetch(url,params),status=r.getResponseCode();
 if(allowMissing&&status===404&&method!=='post')return null;
 if(status>=400||status<200){
  const error=JSON.parse(r.getContentText()||'{}').error||{};
  const code=error.details?.find(t=>t.errorCode)?.errorCode;
  if(code==='UNREGISTERED')return {expired:true};
  if(error.message==='USER_NOT_FOUND'&&allowMissing)return null;
  throw new Error('Driver API '+url.split('/')[2]+' '+status+' '+(error.status||''));
 }
 return JSON.parse(r.getContentText()||'{}')
}
function query_(name,field,value,limit=100){
 const structuredQuery={from:[{collectionId:name}],limit,where:{fieldFilter:{field:{fieldPath:field},op:'EQUAL',value:{stringValue:value}}}};
 if(field==='status'&&value==='pending')structuredQuery.select={fields:[{fieldPath:'created'}]};
 return callGoogle_(root+':runQuery','post',{structuredQuery}).map(v=>v.document).filter(Boolean)
}
function field_(doc,key){return doc?.fields?.[key]?.stringValue}
function id_(doc){
 const id=doc.name.split('/').pop();
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(id))throw Error('Invalid document ID');
 return id
}
function notify_(owner){
 const devices=query_('pushDevices','uid',owner);
 if(!devices.length)return;
 const pending=query_('members','status','pending',1000);
 if(!pending.length)return;
 const latest=Math.max(...pending.map(p=>Date.parse(p.fields.created.timestampValue)));
 const memory=PropertiesService.getScriptProperties();
 for(const d of devices){
  const name='last_'+id_(d);
  if(Number(memory.getProperty(name)||0)>=latest)continue;
  const message={token:field_(d,'token'),data:{kind:'driver-request'},webpush:{headers:{TTL:'1800',Urgency:'high'}}};
  const answer=callGoogle_('https://fcm.googleapis.com/v1/projects/'+projectId+'/messages:send','post',{message});
  if(answer.expired)callGoogle_(root+'/pushDevices/'+id_(d),'delete',null,true);
  else if(answer.name)memory.setProperty(name,String(latest));
 }
}
function erase_(owner){
 for(const member of query_('members','status','deleting',4)){
  const uid=id_(member);
  if(uid===owner)continue;
  const path=root+'/members/'+uid;
  const actual=callGoogle_(path);
  if(field_(actual,'status')!=='deleting'||!actual.fields.changed?.timestampValue)continue;
  const reports=query_('reports','uid',uid,40);
  for(const d of reports)callGoogle_(root+'/reports/'+id_(d),'delete',null,true);
  if(reports.length===40)continue;
  for(const group of ['study','metrics'])for(const bank of ['drive','public'])
   callGoogle_(path+'/'+group+'/'+bank,'delete',null,true);
  for(const v of ['driver-44','driver-2026-12-17-v1'])
   callGoogle_(root+'/driverUsers/'+uid+'/acceptances/'+v,'delete',null,true);
  callGoogle_('https://identitytoolkit.googleapis.com/v1/projects/'+projectId+'/accounts:delete','post',{localId:uid},true);
  callGoogle_(path+'?currentDocument.updateTime='+encodeURIComponent(actual.updateTime),'delete');
 }
}
function runDriver(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(2000))return;
 try{
  const owner=field_(callGoogle_(root+'/control/owner','get',null,true),'uid');
  if(owner){try{notify_(owner)}finally{erase_(owner)}}
  callGoogle_(root+'/control/worker','patch',{fields:{at:{timestampValue:new Date().toISOString()}}});
 }finally{lock.releaseLock()}
}
function installDriver(){
 runDriver();
 if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='runDriver')){
  ScriptApp.newTrigger('runDriver').timeBased().everyMinutes(5).create()
 }
}
