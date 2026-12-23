"""Replaces the 3-answer questions in the live driving bank. Usage: python3 swap3.py check | apply | restore"""
import json, os, re, subprocess, sys, time, urllib.error, urllib.request
API = 'https://firestore.googleapis.com/v1/projects/driver-ebo/databases/(default)/documents/banks/drive'
HERE = os.path.dirname(os.path.abspath(__file__))
BACKUP = os.path.join(HERE, 'drive-bank-before.json')

def stop(t): raise SystemExit('STOPPED: ' + t)

def call(url, body=None):
    r = urllib.request.Request(url, data=None if body is None else json.dumps(body).encode(), method='PATCH' if body else 'GET')
    for k, v in (('Authorization', 'Bearer ' + TOKEN), ('x-goog-user-project', 'driver-ebo'), ('Content-Type', 'application/json')): r.add_header(k, v)
    try: return json.load(urllib.request.urlopen(r, timeout=60))
    except urllib.error.HTTPError as e: stop(f'{e.code} {e.read().decode()[:400]}')

def words(b, n, text):
    """Hard-word notes of question n that still appear in its new text."""
    plain = lambda t: t.replace('״', '"').replace('׳', "'").replace('מאט', 'מאיט')
    text = plain(text)
    short = lambda t: re.split(r'[ (]', plain(t))[0]
    return [k for k in b['i'][n - 1] if short(b['g'][k][0])[:5].rstrip('הת') in text]

def three(b): return [i + 1 for i, r in enumerate(b['q']) if len(r) == 4 and i + 1 not in b['removed']]

def change(b, data):
    """Edit the bank in place. Every question keeps its number; only replaced ones are marked as edited."""
    new, old3 = data['q'], three(b)
    for i in new:
        n = int(i)
        if n > len(b['q']): stop(f'question {n} does not exist')
        if b['q'][n - 1] != data['old'][i]: stop(f'question {n} changed since the copy: {b["q"][n-1]}')
    bin_ = [n for n in old3 if str(n) not in new]
    for i, row in new.items():
        n = int(i)
        b['q'][n - 1] = row
        b['x'][n - 1] = data['x'][i]
        if n <= len(b['i']) and b['i'][n - 1]:
            kept = words(b, n, ' '.join(row + data['x'][i]))
            if kept != b['i'][n - 1]: print('word notes', n, 'dropped', [b['g'][k][0] for k in b['i'][n - 1] if k not in kept])
            b['i'][n - 1] = kept
        b['edited'][i] = b['edited'].get(i, 0) + 1
        if n in b['removed']: b['removed'].remove(n)
    b['removed'] += bin_
    return bin_

def save(doc, body):
    raw = json.dumps(body, ensure_ascii=False, separators=(',', ':'))
    if len(raw.encode()) > 970000: stop('bank too large')
    rev = int(doc['fields']['rev']['integerValue']) + 1
    url = API + '?updateMask.fieldPaths=body&updateMask.fieldPaths=rev&currentDocument.updateTime=' + doc['updateTime']
    call(url, {'fields': {'body': {'stringValue': raw}, 'rev': {'integerValue': str(rev)}}})
    after = call(API)
    if json.loads(after['fields']['body']['stringValue']) != body: stop('the saved bank is not what was sent')
    return rev

def main(mode):
    doc = call(API)
    b = json.loads(doc['fields']['body']['stringValue'])
    if mode == 'restore':
        old = json.load(open(BACKUP))
        print('restored, rev', save(doc, json.loads(old['fields']['body']['stringValue']))); return
    data = json.load(open(os.path.join(HERE, 'data.json')))
    active = len(b['q']) - len(b['removed'])
    print('live: total', len(b['q']), 'active', active, 'removed', b['removed'])
    print('three answers now', len(three(b)), three(b))
    print('to replace that are in the bin', [i for i in data['q'] if int(i) in b['removed']], 'with picture', [i for i in data['q'] if i in b['images']])
    before = json.loads(json.dumps(b))
    binned = change(b, data)
    same = all(b['q'][i] == before['q'][i] and b['x'][i] == before['x'][i] for i in range(len(b['q'])) if str(i + 1) not in data['q'])
    print('replaced', len(data['q']), 'to bin', binned, 'others untouched', same)
    print('after: active', len(b['q']) - len(b['removed']), 'three answers left', three(b))
    if not same: stop('other questions would change')
    if mode == 'apply':
        if os.path.exists(BACKUP): stop('a backup already exists; was this already applied?')
        json.dump(doc, open(BACKUP, 'w'), ensure_ascii=False)
        print('SAVED, rev', save(doc, b))
    else: print('check only, nothing saved')

if __name__ == '__main__':
    if len(sys.argv) != 2 or sys.argv[1] not in ('check', 'apply', 'restore'): stop(__doc__)
    TOKEN = subprocess.check_output(['gcloud', 'auth', 'print-access-token'], text=True).strip()
    main(sys.argv[1])
