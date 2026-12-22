/* Driver 73: picks up a new version without leaving the app, and pull down to refresh. */
(() => {
 const own = Number((document.querySelector('script[src*="app-v"]')?.src.match(/app-v(\d+)\.js/) || [])[1]);
 const $ = id => document.getElementById(id), store = {
  get(k){try{return sessionStorage.getItem(k)}catch{return null}}, set(k,v){try{sessionStorage.setItem(k,v)}catch{}}, del(k){try{sessionStorage.removeItem(k)}catch{}}};
 const shown = el => !!el && !el.hidden && el.getClientRects().length > 0;
 const desk = () => $('desk')?.open ? $('desk') : null;
 const otherDialog = () => [...document.querySelectorAll('dialog[open]')].some(d => d.id !== 'desk');
 const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
 // Never refresh in the middle of a question, an exam, a form or typing.
 const calm = () => !otherDialog() && !typing() && (!!desk() || (shown($('home')) && !document.body.classList.contains('regOpen')));
 let newer = 0, checked = 0;

 async function check(force) {
  if (!own || (!force && Date.now() - checked < 20000)) return newer;
  checked = Date.now();
  try {
   const res = await fetch('./sw.js', {cache: 'no-store'}), found = Number(((await res.text()).match(/drive-v(\d+)/) || [])[1]);
   if (res.ok && found > own) newer = found;
  } catch {}
  return newer;
 }
 function reload() {
  if (desk()) store.set('desk73', $('pane')?.dataset.section || 'requests');
  location.reload();
 }
 function applyNew() { // one automatic try for each version, so a slow network can never cause a loop
  if (store.get('tried73') === String(newer)) return banner();
  store.set('tried73', String(newer)); reload();
 }
 function banner() {
  let b = $('new73');
  if (!b) {
   b = document.createElement('button'); b.id = 'new73'; b.type = 'button'; b.textContent = 'יש גרסה חדשה · לחצו לעדכון';
   b.onclick = reload;
  }
  (desk() || document.body).append(b);
 }
 async function look(returning) {
  if (document.hidden || !await check()) return;
  returning && calm() ? applyNew() : calm() && banner();
 }
 document.addEventListener('visibilitychange', () => look(true));
 addEventListener('pageshow', () => look(true));
 setInterval(() => look(false), 180000);

 // Pull down to refresh, on the home screen and in the management area.
 const LIMIT = 84; let y0 = null, x0 = 0, pull = 0, busy = false, ring;
 const top = () => desk() ? desk().scrollTop : (document.scrollingElement?.scrollTop || 0);
 function draw(px, state) {
  if (!ring) { ring = document.createElement('div'); ring.id = 'pull73'; ring.setAttribute('role', 'status'); ring.innerHTML = '<i></i><span></span>'; }
  const host = desk() || document.body; if (ring.parentNode !== host) host.append(ring);
  ring.style.transform = 'translate(-50%,' + Math.round(px) + 'px)'; ring.style.opacity = px > 4 ? Math.min(1, px / 50) : 0;
  ring.classList.toggle('spin73', state === 'load'); ring.firstChild.style.setProperty('--turn', px * 3 + 'deg');
  ring.lastChild.textContent = state === 'load' ? 'מרעננים…' : state === 'done' ? 'מעודכן' : px >= 60 ? 'שחררו לרענון' : 'משכו לרענון';
 }
 addEventListener('touchstart', ev => { y0 = null; if (!busy && ev.touches.length === 1 && calm() && top() <= 0) { y0 = ev.touches[0].clientY; x0 = ev.touches[0].clientX; pull = 0; } }, {passive: true});
 addEventListener('touchmove', ev => {
  if (y0 === null) return;
  const dy = ev.touches[0].clientY - y0, dx = Math.abs(ev.touches[0].clientX - x0);
  if (ev.touches.length > 1 || top() > 0 || dy < 0 || (dx > dy && pull < 10)) { y0 = null; pull = 0; draw(0); return; }
  pull = dy * .5; if (dy > 12) draw(Math.min(pull, LIMIT));
 }, {passive: true});
 async function end() {
  if (y0 === null) return; y0 = null;
  if (pull < 60) { pull = 0; if (ring) draw(0); return; }
  pull = 0; busy = true; draw(64, 'load');
  const fresh = await check(true);
  if (!desk() || fresh) return reload();
  dispatchEvent(new Event('focus')); // the management area reconnects its live lists
  setTimeout(() => { draw(64, 'done'); setTimeout(() => { draw(0); busy = false; }, 700); }, 800);
 }
 addEventListener('touchend', end, {passive: true});
 addEventListener('touchcancel', () => { y0 = null; pull = 0; if (ring && !busy) draw(0); }, {passive: true});

 // The illustrated header. If it cannot load, the plain sky colours stay.
 fetch('./admin-hero-v73.svg').then(r => r.ok ? r.text() : '').then(text => {
  const svg = text && new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
  if (svg?.nodeName === 'svg') document.querySelector('#desk .cap')?.prepend(document.importNode(svg, true));
 }).catch(() => {});

 // After an update inside the management area, return to the same screen.
 const back = store.get('desk73');
 if (back) {
  store.del('desk73'); let n = 0;
  const wait = setInterval(() => {
   if (++n > 60) return clearInterval(wait);
   if (!$('staff') || $('staff').hidden || document.body.classList.contains('regOpen') || !$('manager')?.onclick) return;
   clearInterval(wait); if (!desk()) $('manager').click();
   if (/^[a-z]+$/.test(back)) document.querySelector('#nav [data-act="' + back + '"]')?.click();
  }, 250);
 }
})();
