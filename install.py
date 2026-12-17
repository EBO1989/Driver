"""Restore public web configuration from the target Firebase app before publishing."""
import html, json, re, shutil, sys
import hashlib, subprocess, urllib.request, urllib.error, io, tarfile
from pathlib import Path

name, email, project, app = sys.argv[1:5]
if not re.fullmatch(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",email):
    raise SystemExit('Invalid contact email')
if not re.fullmatch(r"[א-תA-Za-z .-]{2,70}",name):
    raise SystemExit('Invalid operator name')
if project!='driver-ebo' or app!='1:874083503586:web:1598bf9f7d3a8a07f47dbb':
    raise SystemExit('Unexpected deployment target')
print('Checking Firebase Hosting configuration for driver-ebo', flush=True)
try:
    with urllib.request.urlopen('https://driver-ebo.web.app/__/firebase/init.json', timeout=30) as res:
        config=json.load(res)
except (OSError,ValueError) as exc:
    raise SystemExit(f'Cannot read Firebase Hosting configuration ({exc}). No changes made.')
if not isinstance(config,dict) or config.get('projectId')!=project or config.get('appId')!=app:
    raise SystemExit('Unexpected Firebase project or app')
key=config.get('apiKey')
if not isinstance(key,str) or not re.fullmatch(r'[A-Za-z0-9_-]{32,60}',key):
    raise SystemExit('Invalid web configuration')
target=Path('dist')
shutil.copytree('site',target,dirs_exist_ok=True)
for file in ['index.html','app-v44.js']:
    p=target/file
    s=p.read_text()
    label=html.escape(name) if file=='index.html' else ''.join(f'\\u{ord(c):04X}' if ord(c)>127 else c for c in name)
    s=s.replace('__CONTACT_NAME__',label).replace('__CONTACT_MAIL__',email).replace('__FIREBASE_WEB_API_KEY__',key)
    if '__CONTACT_' in s or '__FIREBASE_WEB_' in s or email not in s or label not in s:
        raise SystemExit('Incomplete application build')
    p.write_text(s)
rules=Path('firestore.rules')
rules.write_text(rules.read_text().replace('__CONTACT_MAIL__',email))
assert "request.auth.token.email == '"+email+"'" in rules.read_text()
print('Reading original banks from the verified release')
archive=urllib.request.urlopen('https://codeload.github.com/EBO1989/Driver/tar.gz/0a202d625d55384375bfddd205a1f7003b5cf1eb',timeout=60)
with tarfile.open(fileobj=io.BytesIO(archive.read()),mode='r:gz') as tar:
    page=tar.extractfile(next(x for x in tar if x.name.endswith('/site/index.html'))).read()
assert hashlib.sha256(page).hexdigest()=='a082f3dc1801374036e652e5949ea84a06e2025bac53b069442ca7dbdf97d6a4'
raw={k:json.loads(v) for k,v in re.findall(r'<script [^>]*id="(.*?)"[^>]*>(.*?)</script>',page.decode())}
banks={'drive':dict(q=raw['qdata'],x=raw['xdata'],**json.loads(Path('topics.json').read_text()),**raw['gdata']),'public':raw['publicBank']}
for k,b in banks.items():
    assert len(b['q'])==len(b['ids'])==len(b['x'])==(593 if k=='drive' else 275)
    b.update(removed=[],images={},edited={})
if '--local-check' in sys.argv[5:]:
    Path('seed.json').write_text(json.dumps(banks,ensure_ascii=False,separators=(',',':')))
    raise SystemExit()
base='projects/driver-ebo/databases/(default)/documents'
endpoint='https://firestore.googleapis.com/v1/'+base
try:
    credential=subprocess.check_output(['gcloud','auth','print-access-token','--project',project],text=True).strip()
except (OSError,subprocess.CalledProcessError):
    raise SystemExit('Cloud Shell authorization required. No changes made.')
if not credential: raise SystemExit('No Cloud Shell authorization. No changes made.')
def request(path,payload=None):
    req=urllib.request.Request(endpoint+path,data=json.dumps(payload,ensure_ascii=False).encode() if payload else None,headers={'Authorization':'Bearer '+credential,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=45) as f:return json.load(f)
    except urllib.error.HTTPError as e:
        if e.code==404 and not payload:return None
        raise SystemExit('Firestore error '+str(e.code)+' '+e.reason+'. No hosting changes made.')
writes=[]
for k,b in banks.items():
    path='/banks/'+k
    existing=request(path+'?mask.fieldPaths=rev')
    if existing:
        print('Retaining existing '+k+' bank')
        assert 'rev' in existing.get('fields',{})
        continue
    body=json.dumps(b,ensure_ascii=False,separators=(',',':'))
    writes.append({'update':{'name':base+path,'fields':{'body':{'stringValue':body},'rev':{'integerValue':'1'}}},'currentDocument':{'exists':False}})
if writes: request(':commit',{'writes':writes})
for k in banks:assert request('/banks/'+k+'?mask.fieldPaths=rev')['fields']['rev']
print('Banks ready. No existing bank overwritten.')
