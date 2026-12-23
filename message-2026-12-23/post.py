"""Publishes msg.json with art.jpg to the in-app inbox. Usage: python3 post.py check | publish | undo"""
import base64, json, os, subprocess, sys
DB = 'projects/driver-ebo/databases/(default)/documents'
API = 'https://firestore.googleapis.com/v1/'
HERE = os.path.dirname(os.path.abspath(__file__))

def stop(t): raise SystemExit('STOPPED: ' + t)

def call(url, body=None):
    args = ['curl', '-sS', '-g', '-m', '40', '-H', 'Authorization: Bearer ' + TOKEN, '-H', 'Content-Type: application/json', API + url]
    if body is None: args[1:1] = ['--retry', '3']
    else: args += ['--data-binary', '@-']
    out = json.loads(subprocess.run(args, input=json.dumps(body) if body else None, capture_output=True, text=True, check=True).stdout)
    if 'error' in out: stop(str(out['error'])[:400])
    return out

def bank():
    d = call(DB + '/banks/public')
    return d, json.loads(d['fields']['body']['stringValue'])

def write(d, b, extra):
    raw = json.dumps(b, ensure_ascii=False, separators=(',', ':'))
    if len(raw.encode()) > 970000: stop('bank too large')
    rev = str(int(d['fields']['rev']['integerValue']) + 1)
    call(DB + ':commit', {'writes': extra + [{
        'update': {'name': DB + '/banks/public', 'fields': {'body': {'stringValue': raw}, 'rev': {'integerValue': rev}}},
        'updateMask': {'fieldPaths': ['body', 'rev']}, 'currentDocument': {'updateTime': d['updateTime']}}]})

def main(mode):
    msg = json.load(open(HERE + '/msg.json'))
    src = 'data:image/jpeg;base64,' + base64.b64encode(open(HERE + '/art.jpg', 'rb').read()).decode()
    pic = DB + '/pictures/' + msg['photo']
    d, b = bank()
    feed = b.setdefault('inbox60', [])
    print('inbox now', [m['id'] for m in feed], 'rev', d['fields']['rev'])
    there = any(m['id'] == msg['id'] for m in feed)
    if mode == 'undo':
        b['inbox60'] = [m for m in feed if m['id'] != msg['id']]
        write(d, b, [{'delete': pic}])
    else:
        if there: stop('this message is already published')
        drive = json.loads(call(DB + '/banks/drive')['fields']['body']['stringValue'])
        ids = msg['groups']['drive']
        print('questions', len(ids), 'missing', [i for i in ids if i > len(drive['q']) or i in drive['removed']], 'picture', len(src))
        if mode == 'check': return
        feed.insert(0, msg)
        write(d, b, [{'update': {'name': pic, 'fields': {'src': {'stringValue': src}}}, 'currentDocument': {'exists': False}}])
    after = bank()[1]
    print('SAVED', after == b, [m['id'] for m in after['inbox60']])
    if mode == 'publish': print('picture ok', call(pic)['fields']['src']['stringValue'] == src)

if __name__ == '__main__':
    if len(sys.argv) != 2 or sys.argv[1] not in ('check', 'publish', 'undo'): stop(__doc__)
    TOKEN = subprocess.check_output(['gcloud', 'auth', 'print-access-token'], text=True).strip()
    main(sys.argv[1])
