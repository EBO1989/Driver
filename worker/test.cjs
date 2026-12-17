const vm=require('vm'),assert=require('assert'),fs=require('fs');
const seen=new Map(),out=[],removed=[];
const c=vm.createContext({PropertiesService:{getScriptProperties:()=>({getProperty:k=>seen.get(k),setProperty:(k,v)=>seen.set(k,v)})}});
vm.runInContext(fs.readFileSync('worker/Code.gs','utf8'),c);
const device=(uid,id)=>({name:'devices/'+id,fields:{uid:{stringValue:uid},token:{stringValue:id}}});
c.query_=(n,k,v)=>n==='pushDevices'?[device('owner','one'),device('student','two')].filter(d=>d.fields.uid.stringValue===v):n==='reports'?[]:v==='deleting'?[{name:'members/owner'},{name:'members/stale'}]:[{fields:{created:{timestampValue:'2026-12-17T13:34:00Z'}}}];
c.callGoogle_=(url,method,data)=>{if(url.includes('messages:send')){out.push(data.message);return {name:'ok'}}if(method==='delete')removed.push(url);if(url.includes('accounts:delete'))removed.push(data.localId);return {fields:{status:{stringValue:'deleting'},changed:{timestampValue:'ok'}}}};
c.notify_('owner');c.notify_('owner');assert.equal(out.length,1);assert.equal(out[0].token,'one');assert.equal(out[0].data.kind,'driver-request');c.erase_('owner');assert(!removed.some(r=>r.includes('owner')));assert(removed.includes('stale'));
console.log('PASS Apps Script mocks, dedup and owner-only notification, deletion safeguards');
