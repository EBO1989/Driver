"""Driver 73 - safe Firebase Hosting publish for site driver-ebo.

  python3 publish73.py preview    build v73 on top of the live site, open a test link
  python3 publish73.py live       move the tested version to the live site
  python3 publish73.py rollback   return the live site to the version before v72


Built from the live version 72 files. User data, Firestore rules and the Apps Script worker are never touched.
"""
import gzip, hashlib, json, os, subprocess, sys, tempfile
import urllib.error, urllib.request
from pathlib import Path

PROJECT = SITE = 'driver-ebo'
CHANNEL = 'v73'
API = os.environ.get('HOSTING_API', 'https://firebasehosting.googleapis.com/v1beta1').rstrip('/')
LIVE = os.environ.get('LIVE_SITE', f'https://{SITE}.web.app').rstrip('/')
ROOT = f'sites/{SITE}'
HERE = Path(__file__).resolve().parent
KEPT = ['auth-v54.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
        'apple-touch-icon.png', 'favicon-32.png']


def stop(text):
    raise SystemExit('STOPPED: ' + text)


def get_token():
    try:
        value = subprocess.check_output(['gcloud', 'auth', 'print-access-token'], text=True).strip()
    except (OSError, subprocess.CalledProcessError):
        value = ''
    return value or stop('no Google authorization. Run this in Google Cloud Shell and press Authorize.')


def call(method, url, body=None, raw=None, ok=()):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(url if url.startswith('http') else f'{API}/{url}', data=data, method=method)
    req.add_header('Authorization', 'Bearer ' + TOKEN)
    req.add_header('x-goog-user-project', PROJECT)
    req.add_header('Content-Type', 'application/octet-stream' if raw is not None else 'application/json')
    try:
        with urllib.request.urlopen(req, timeout=120) as res:
            text = res.read()
    except urllib.error.HTTPError as e:
        if e.code in ok:
            return None
        stop(f'Firebase answered {e.code} to {method}: {e.read().decode(errors="replace")[:400]}')
    except urllib.error.URLError as e:
        stop(f'network problem: {e.reason}')
    return json.loads(text) if raw is None and text.strip() else {}


def current(channel):
    info = call('GET', f'{ROOT}/channels/{channel}', ok=(404,))
    return info, ((info or {}).get('release') or {}).get('version') or {}


def files_of(version):
    found, page = {}, ''
    while True:
        res = call('GET', f'{version}/files?pageSize=1000' + (f'&pageToken={page}' if page else ''))
        for f in res.get('files', []):
            if f.get('status', 'ACTIVE') == 'ACTIVE':
                found[f['path']] = f['hash']
        page = res.get('nextPageToken')
        if not page:
            return found


def fetch(name):
    req = urllib.request.Request(f'{LIVE}/{name}', headers={'Cache-Control': 'no-cache'})
    with urllib.request.urlopen(req, timeout=60) as res:
        return res.read()


def swap(text, old, new, count=1):
    if text.count(old) != count:
        stop(f'expected {count} of {old!r}, found {text.count(old)}')
    return text.replace(old, new)


def site_files():
    """Take the live version 72 files and apply the version 73 changes. Any mismatch stops the run."""
    sys.path.insert(0, str(HERE / 'v73'))
    from patch_app73 import build
    page = swap(fetch('index.html').decode(), 'app-v72.js', 'app-v73.js', 2)
    page = swap(page, './theme-v72.css', './theme-v73.css')
    page = swap(page, '</body>', '<script src="./update-v73.js"></script>\n</body>')
    worker = swap(fetch('sw.js').decode(), "'drive-v72'", "'drive-v73'")
    worker = swap(worker, "'theme-v72.css','app-v72.js'", "'theme-v73.css','admin-hero-v73.svg','update-v73.js','app-v73.js'")
    app = build(fetch('app-v72.js').decode(), (HERE / 'v73/new73.js').read_text())
    update = (HERE / 'v73/update-v73.js').read_text()
    for text in (app, worker, update):
        with tempfile.NamedTemporaryFile('w', suffix='.js') as f:
            f.write(text); f.flush()
            if subprocess.run(['node', '--check', f.name]).returncode:
                stop('syntax error in the built files')
    return {'index.html': page.encode(), 'app-v73.js': app.encode(), 'sw.js': worker.encode(),
            'update-v73.js': update.encode(), 'admin-hero-v73.svg': (HERE / 'v73/admin-hero-v73.svg').read_bytes(),
            'theme-v73.css': (HERE / 'v73/theme-v73.css').read_bytes()}


def preview():
    packed = {'/' + n: gzip.compress(b, 9, mtime=0) for n, b in site_files().items()}
    _, live = current('live')
    if not live.get('name'):
        stop('cannot find the live version')
    if (live.get('labels') or {}).get('driver') not in ('v72', 'v73'):
        stop('the live site is not version 72')
    files = files_of(live['name'])
    if '/app-v73.js' in files:
        stop('version 73 is already live')
    missing = [n for n in KEPT if '/' + n not in files]
    if missing:
        stop('the live site lacks files that v72 needs: ' + ', '.join(missing))
    print(f'Live site has {len(files)} files. Keeping them and adding version 73.')
    hashes = {p: hashlib.sha256(b).hexdigest() for p, b in packed.items()}
    files.update(hashes)
    version = call('POST', f'{ROOT}/versions', {
        'config': live.get('config', {}),
        'labels': {'driver': 'v73', 'base': live['name'].rsplit('/', 1)[1]}})['name']
    need, target = set(), ''
    items = sorted(files.items())
    for i in range(0, len(items), 1000):
        res = call('POST', f'{version}:populateFiles', {'files': dict(items[i:i + 1000])})
        need |= set(res.get('uploadRequiredHashes', []))
        target = res.get('uploadUrl') or target
    unknown = need - set(hashes.values())
    if unknown:
        stop('Firebase asks for files that are not part of version 73. Live site unchanged.')
    for path, digest in hashes.items():
        if digest in need:
            call('POST', f'{target}/{digest}', raw=packed[path])
            print('Uploaded', path)
    call('PATCH', f'{version}?updateMask=status', {'status': 'FINALIZED'})
    call('POST', f'{ROOT}/channels?channelId={CHANNEL}', {'ttl': '604800s'}, ok=(409,))
    call('POST', f'{ROOT}/channels/{CHANNEL}/releases?versionName={version}', {})
    info, _ = current(CHANNEL)
    print('\nTEST LINK (7 days):', info.get('url'))
    print('The live site has NOT changed.')


def live():
    _, ready = current(CHANNEL)
    if (ready.get('labels') or {}).get('driver') != 'v73':
        stop('run preview first')
    _, now = current('live')
    if now.get('name') == ready['name']:
        stop('version 73 is already live')
    if now.get('name', '').rsplit('/', 1)[-1] != ready['labels'].get('base'):
        stop('the live site changed since the preview. Run preview again.')
    if rules_now()[0]['content'] != NEW_RULES.read_text():
        stop('the live rules are not the version 72 rules')
    call('POST', f'{ROOT}/releases?versionName={ready["name"]}', {})
    print('Version 73 is live: https://driver-ebo.web.app/')


def rollback():
    _, now = current('live')
    labels = now.get('labels') or {}
    if labels.get('driver') != 'v73' or not labels.get('base'):
        stop('the live version is not the v72 made by this script')
    call('POST', f'{ROOT}/releases?versionName={ROOT}/versions/{labels["base"]}', {})
    print('The previous version is live again.')


RULES = os.environ.get('RULES_API', 'https://firebaserules.googleapis.com/v1').rstrip('/')
RELEASE = f'projects/{PROJECT}/releases/cloud.firestore'
NEW_RULES = Path.home() / 'rules-v72.txt'


def rules_now():
    name = call('GET', f'{RULES}/{RELEASE}')['rulesetName']
    return call('GET', f'{RULES}/{name}')['source']['files']


if __name__ == '__main__':
    actions = {'preview': preview, 'live': live, 'rollback': rollback}
    if len(sys.argv) != 2 or sys.argv[1] not in actions:
        raise SystemExit(__doc__)
    TOKEN = get_token()
    actions[sys.argv[1]]()
