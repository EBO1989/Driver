// A single authenticated Firestore read for a returning user. The server enforces
// approval on both banks and both progress documents, including for the owner.
export async function loadApproved(user,token,project,isOwner,local){
 const uid=user.uid,member='members/'+uid;
 const root='projects/'+project+'/databases/(default)/documents';
 const host=local?'http://127.0.0.1:8080':'https://firestore.googleapis.com';
 const names=[member,'banks/drive','banks/public',member+'/study/drive',member+'/study/public'];
 if(isOwner)names.push('control/owner');
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),4000);
 try{
  const response=await fetch(host+'/v1/'+root+':batchGet',{
   method:'POST',cache:'no-store',redirect:'error',signal:abort.signal,
   headers:{Authorization:'Bearer '+token.token,'Content-Type':'application/json'},
   body:JSON.stringify({documents:names.map(s=>root+'/'+s)})
  });
  if(!response.ok)return null;
  const rows=await response.json(),byName=new Map();
  for(const r of rows){
   const name=r.found?.name||r.missing;
   if(!name?.startsWith(root+'/'))return null;
   byName.set(name.slice(root.length+1),r.found?.fields||null);
  }
  if(!names.every(n=>byName.has(n)))return null;
  const m=byName.get(member);
  if(m?.status?.stringValue!=='approved'||m.email?.stringValue!==user.email||m.version?.stringValue!=='driver-44')return null;
  if(isOwner&&byName.get('control/owner')?.uid?.stringValue!==uid)return null;
  const banks={},study={};
  for(const k of ['drive','public']){
   const b=byName.get('banks/'+k),d=byName.get(member+'/study/'+k);
   if(!b?.body?.stringValue||!b.rev?.integerValue||(d&&!d.body?.stringValue))return null;
   banks[k]={rev:Number(b.rev.integerValue),body:b.body.stringValue};
   study[k]=d?.body?.stringValue;
  }
  return {banks,study};
 }catch{return null}finally{clearTimeout(timer)}
}
