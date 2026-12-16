/**
 * Feedback relay for "נהיגה נכונה" (EBO1989/Driver)
 * Receives a report from the app and opens a GitHub issue.
 * The GitHub token is kept in Script Properties (GITHUB_TOKEN), never in the app.
 * Deploy: Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
 */
const REPO = 'EBO1989/Driver';
const MAX_PER_HOUR = 30;

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.hp) return out({ ok: true });                       // bot trap
    const title = String(d.title || '').trim().slice(0, 120);
    const body = String(d.body || '').trim().slice(0, 6000);
    if (!title || body.length < 5) return out({ ok: false, err: 'empty' });

    const cache = CacheService.getScriptCache();
    const n = Number(cache.get('n') || 0);
    if (n >= MAX_PER_HOUR) return out({ ok: false, err: 'rate' });
    cache.put('n', String(n + 1), 3600);

    const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
    if (!token) return out({ ok: false, err: 'no token' });

    const r = UrlFetchApp.fetch('https://api.github.com/repos/' + REPO + '/issues', {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
      payload: JSON.stringify({ title: title, body: body + '\n\n_נשלח מתוך האפליקציה_' }),
      muteHttpExceptions: true
    });
    const ok = r.getResponseCode() < 300;
    return out(ok ? { ok: true, n: JSON.parse(r.getContentText()).number } : { ok: false, err: r.getResponseCode() });
  } catch (err) {
    return out({ ok: false, err: String(err) });
  }
}

function doGet() { return out({ ok: true, ping: 'feedback relay' }); }

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
