"""Restore public web configuration from the target Firebase app before publishing."""
import html, json, re, shutil, sys
from pathlib import Path

name, email, project, app = sys.argv[1:]
if not re.fullmatch(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",email):
    raise SystemExit('Invalid contact email')
if not re.fullmatch(r"[א-תA-Za-z .-]{2,70}",name):
    raise SystemExit('Invalid operator name')
response=json.load(sys.stdin)
config=response['result']['sdkConfig']
if config.get('projectId')!=project or config.get('appId')!=app:
    raise SystemExit('Unexpected Firebase project or app')
key=config['apiKey']
if not re.fullmatch(r'[A-Za-z0-9_-]{32,60}',key):
    raise SystemExit('Invalid web configuration')
target=Path('dist')
shutil.copytree('site',target,dirs_exist_ok=True)
for file in ['index.html','app-v41.js']:
    p=target/file
    s=p.read_text()
    label=html.escape(name) if file=='index.html' else ''.join(f'\\u{ord(c):04X}' if ord(c)>127 else c for c in name)
    s=s.replace('__CONTACT_NAME__',label).replace('__CONTACT_MAIL__',email).replace('__FIREBASE_WEB_API_KEY__',key)
    if '__CONTACT_' in s or '__FIREBASE_WEB_' in s or email not in s or label not in s:
        raise SystemExit('Incomplete application build')
    p.write_text(s)
