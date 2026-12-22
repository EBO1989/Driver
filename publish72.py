"""Driver 72 - safe Firebase Hosting publish for site driver-ebo.

  python3 publish72.py preview    build v72 on top of the live site, open a test link
  python3 publish72.py live       move the tested version to the live site
  python3 publish72.py rollback   return the live site to the version before v72

  python3 publish72.py rules            put the tested Firestore rules in place (needed before live)
  python3 publish72.py rules-rollback   return the previous Firestore rules

Version 72 is built from the live version 71 files. User data and the Apps Script worker are never touched.
"""
import gzip, hashlib, json, os, subprocess, sys, tempfile
import urllib.error, urllib.request
from pathlib import Path

PROJECT = SITE = 'driver-ebo'
CHANNEL = 'v72'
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
    """Take the live v71 files, verify them byte for byte, and apply the version 72 changes."""
    sys.path.insert(0, str(HERE / 'v72'))
    from patch_app import build
    old = {}
    for name, digest in json.loads((HERE / 'checksums.json').read_text()).items():
        raw = fetch(name)
        if hashlib.sha256(raw).hexdigest() != digest:
            stop(name + ' on the live site is not the known version 71')
        old[name] = raw.decode()
    page = swap(old['index.html'], 'app-v71.js', 'app-v72.js', 2)
    page = swap(page, '</style></head>', '</style><link rel="stylesheet" href="./theme-v72.css"></head>')
    worker = swap(old['sw.js'], "'drive-v71'", "'drive-v72'")
    worker = swap(worker, "'app-v71.js'", "'theme-v72.css','app-v72.js'")
    app = build(old['app-v71.js'], (HERE / 'v72/new.js').read_text())
    for text in (app, worker):
        with tempfile.NamedTemporaryFile('w', suffix='.js') as f:
            f.write(text); f.flush()
            if subprocess.run(['node', '--check', f.name]).returncode:
                stop('syntax error in the built files')
    return {'index.html': page.encode(), 'app-v72.js': app.encode(), 'sw.js': worker.encode(),
            'theme-v72.css': (HERE / 'v72/theme-v72.css').read_bytes()}


def preview():
    packed = {'/' + n: gzip.compress(b, 9, mtime=0) for n, b in site_files().items()}
    _, live = current('live')
    if not live.get('name'):
        stop('cannot find the live version')
    files = files_of(live['name'])
    if '/app-v72.js' in files:
        stop('version 72 is already live')
    missing = [n for n in KEPT if '/' + n not in files]
    if missing:
        stop('the live site lacks files that v72 needs: ' + ', '.join(missing))
    print(f'Live site has {len(files)} files. Keeping them and adding version 72.')
    hashes = {p: hashlib.sha256(b).hexdigest() for p, b in packed.items()}
    files.update(hashes)
    version = call('POST', f'{ROOT}/versions', {
        'config': live.get('config', {}),
        'labels': {'driver': 'v72', 'base': live['name'].rsplit('/', 1)[1]}})['name']
    need, target = set(), ''
    items = sorted(files.items())
    for i in range(0, len(items), 1000):
        res = call('POST', f'{version}:populateFiles', {'files': dict(items[i:i + 1000])})
        need |= set(res.get('uploadRequiredHashes', []))
        target = res.get('uploadUrl') or target
    unknown = need - set(hashes.values())
    if unknown:
        stop('Firebase asks for files that are not part of version 72. Live site unchanged.')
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
    if (ready.get('labels') or {}).get('driver') != 'v72':
        stop('run preview first')
    _, now = current('live')
    if now.get('name') == ready['name']:
        stop('version 72 is already live')
    if now.get('name', '').rsplit('/', 1)[-1] != ready['labels'].get('base'):
        stop('the live site changed since the preview. Run preview again.')
    if rules_now()[0]['content'] != NEW_RULES.read_text():
        stop('publish the rules first')
    call('POST', f'{ROOT}/releases?versionName={ready["name"]}', {})
    print('Version 72 is live: https://driver-ebo.web.app/')


def rollback():
    _, now = current('live')
    labels = now.get('labels') or {}
    if labels.get('driver') != 'v72' or not labels.get('base'):
        stop('the live version is not the v72 made by this script')
    call('POST', f'{ROOT}/releases?versionName={ROOT}/versions/{labels["base"]}', {})
    print('The previous version is live again.')


RULES = os.environ.get('RULES_API', 'https://firebaserules.googleapis.com/v1').rstrip('/')
RELEASE = f'projects/{PROJECT}/releases/cloud.firestore'
OLD_RULES, NEW_RULES = Path.home() / 'rules-live.txt', Path.home() / 'rules-v72.txt'


def rules_now():
    name = call('GET', f'{RULES}/{RELEASE}')['rulesetName']
    return call('GET', f'{RULES}/{name}')['source']['files']


def set_rules(expected, wanted):
    files = rules_now()
    if len(files) != 1:
        stop('the live rules have an unexpected shape')
    if files[0]['content'] == wanted:
        return print('These rules are already in place.')
    if files[0]['content'] != expected:
        stop('the live rules changed since they were read. Nothing was changed.')
    made = call('POST', f'{RULES}/projects/{PROJECT}/rulesets',
                {'source': {'files': [{'name': files[0]['name'], 'content': wanted}]}})['name']
    call('PATCH', f'{RULES}/{RELEASE}', {'release': {'name': RELEASE, 'rulesetName': made}})
    if rules_now()[0]['content'] != wanted:
        stop('the rules could not be confirmed after the change')
    print('Firestore rules updated and confirmed.')


def rules():
    set_rules(OLD_RULES.read_text(), NEW_RULES.read_text())


def rules_rollback():
    _, now = current('live')
    if (now.get('labels') or {}).get('driver') == 'v72':
        stop('version 72 is live and needs these rules. Run rollback first.')
    set_rules(NEW_RULES.read_text(), OLD_RULES.read_text())


if __name__ == '__main__':
    actions = {'preview': preview, 'live': live, 'rollback': rollback,
               'rules': rules, 'rules-rollback': rules_rollback}
    if len(sys.argv) != 2 or sys.argv[1] not in actions:
        raise SystemExit(__doc__)
    TOKEN = get_token()
    actions[sys.argv[1]]()
