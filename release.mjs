import {readFileSync as read,writeFileSync as write,renameSync as move,rmSync} from 'node:fs';
const service=process.env.DRIVER_AUTH_SERVICE;
let origin='';
if(service){
 const parsed=new URL(service);
 if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.href!==parsed.origin+'/driver-access')throw Error('Expected https://your-host/driver-access');
 origin=' '+parsed.origin;
}
rmSync('dist',{recursive:true,force:true});
await import('./build.mjs');
const change=s=>s.replaceAll(' http://127.0.0.1:9099 http://127.0.0.1:8080','').replaceAll("connect-src 'self'","connect-src 'self'"+origin);
let html=change(read('dist/index.html','utf8'));
if(service){
 move('dist/app-v48.js','dist/app-v48-key.js');
 html=html.replaceAll('app-v48.js','app-v48-key.js');
 write('dist/sw.js',read('sw.js','utf8').replace('app-v48.js','app-v48-key.js').replace("drive-v48'","drive-v4801'"));
}
write('dist/index.html',html);
const config=JSON.parse(change(read('production.json','utf8')));
if(config.functions||config.hosting.public!=='dist')throw Error('Unexpected deployment config');
write('firebase.release.json',JSON.stringify(config,null,2));
