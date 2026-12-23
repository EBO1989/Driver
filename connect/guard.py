"""Read-only checks around a publish run. Prints no rules text, because the run logs are public.

  python3 guard.py check   show which version is live and the fingerprint of the live Firestore rules
  python3 guard.py rules   stop unless the live rules match RULES_SHA256, then write ~/rules-v72.txt
"""
import hashlib, json, subprocess, sys, urllib.error, urllib.request
from pathlib import Path

PROJECT = 'driver-ebo'
HOSTING = f'https://firebasehosting.googleapis.com/v1beta1/sites/{PROJECT}/channels/live'
RULES = 'https://firebaserules.googleapis.com/v1'
# Fingerprint of the version 72 rules. Empty means not recorded yet, and then live is refused.
RULES_SHA256 = ''


def get(url, token):
    req = urllib.request.Request(url, headers={
        'Authorization': 'Bearer ' + token, 'x-goog-user-project': PROJECT})
    try:
        with urllib.request.urlopen(req, timeout=60) as res:
            return json.load(res)
    except urllib.error.HTTPError as e:
        raise SystemExit(f'STOPPED: Google answered {e.code}: {e.read().decode(errors="replace")[:400]}')


def main(mode):
    token = subprocess.check_output(['gcloud', 'auth', 'print-access-token'], text=True).strip()
    release = get(f'{RULES}/projects/{PROJECT}/releases/cloud.firestore', token)
    files = get(f'{RULES}/{release["rulesetName"]}', token)['source']['files']
    if len(files) != 1:
        raise SystemExit('STOPPED: the live rules have an unexpected shape')
    text = files[0]['content']
    digest = hashlib.sha256(text.encode()).hexdigest()
    if mode == 'check':
        live = get(HOSTING, token)['release']
        print('Live version:', live['version'].get('labels', {}).get('driver'))
        print('Live since:', live['releaseTime'])
        print('Rules last changed:', release['updateTime'])
        print('Rules fingerprint:', digest)
        return
    if not RULES_SHA256 or digest != RULES_SHA256:
        raise SystemExit('STOPPED: the live rules are not the version 72 rules')
    (Path.home() / 'rules-v72.txt').write_text(text)
    print('The live rules are the version 72 rules.')


if __name__ == '__main__':
    if len(sys.argv) != 2 or sys.argv[1] not in ('check', 'rules'):
        raise SystemExit(__doc__)
    main(sys.argv[1])
