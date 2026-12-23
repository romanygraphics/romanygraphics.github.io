/* Reviews (public) + visitor insights (owner only). Backend: Supabase REST, analytics extra: Microsoft Clarity.
   Config lives in js/config.js. Local preview with fake data: http://localhost:5173/?mock */
(() => {
'use strict';
const C = window.SITE_CFG || {};
const MOCK = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]mock\b/.test(location.search);
const ON = MOCK || !!(C.supabaseUrl && C.supabaseKey);
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rand = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const NAMES = Object.fromEntries((window.PROJECTS || []).map(p => [p.id, p.name]));
const OWN = 'rz_owner';

const root = $('#voices');
if (!root) return;
if (!ON) { root.hidden = true; return; }

/* ---------------- API ---------------- */
let sess = null;
try { sess = JSON.parse(localStorage.getItem(OWN)); } catch (e) {}
const isOwner = () => !!sess;

async function authFetch(grant, body) {
  if (MOCK) return { access_token: 'mock', refresh_token: 'mock', expires_at: Date.now() / 1000 + 3600 };
  const r = await fetch(`${C.supabaseUrl}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST', headers: { apikey: C.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error_description || j.msg || 'Sign-in failed');
  return j;
}
function saveSess(j) {
  sess = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at };
  localStorage.setItem(OWN, JSON.stringify(sess));
  localStorage.setItem('rz_notrack', '1');
}
function signOut() { sess = null; localStorage.removeItem(OWN); document.body.classList.remove('is-owner'); $('#insights').hidden = true; loadReviews(); }
async function token() {
  if (sess.expires_at * 1000 - 60000 < Date.now()) {
    try { saveSess(await authFetch('refresh_token', { refresh_token: sess.refresh_token })); }
    catch (e) { signOut(); throw e; }
  }
  return sess.access_token;
}
async function api(path, { method = 'GET', body, auth = false, prefer } = {}) {
  if (MOCK) return mock(path, method, body);
  const h = { apikey: C.supabaseKey, 'Content-Type': 'application/json' };
  h.Authorization = 'Bearer ' + (auth && sess ? await token() : C.supabaseKey);
  if (prefer) h.Prefer = prefer;
  const r = await fetch(C.supabaseUrl + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined, keepalive: method !== 'GET' });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

/* ---------------- Visit tracking ---------------- */
function track() {
  // Romany's own devices: open the site once with #me to stop counting this device (#me-off to undo)
  if (location.hash === '#me' || location.hash === '#me-off') {
    if (location.hash === '#me') localStorage.setItem('rz_notrack', '1'); else localStorage.removeItem('rz_notrack');
    const on = location.hash === '#me';
    history.replaceState(null, '', location.pathname + location.search);
    const t = document.createElement('div');
    t.textContent = on ? 'This device is no longer counted in visits ✓' : 'This device is counted again';
    t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:3000;padding:12px 20px;border-radius:99px;background:#151413;color:#EFECE6;font:500 14px Manrope,sans-serif;box-shadow:0 12px 30px -10px rgba(0,0,0,.4)';
    document.body.appendChild(t); setTimeout(() => t.remove(), 4000);
    if (!on) location.reload();
  }
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (localStorage.getItem('rz_notrack') || isOwner() || MOCK || (local && !/[?&]tracktest\b/.test(location.search))) return;
  const ua = navigator.userAgent;
  if (navigator.webdriver || /bot|crawl|spider|headless|lighthouse|preview|facebookexternalhit/i.test(ua)) return;

  let vid = localStorage.getItem('rz_vid');
  const ret = !!vid;
  if (!vid) { vid = rand(); localStorage.setItem('rz_vid', vid); }
  const q = new URLSearchParams(location.search);
  let host = '', refUrl = '';
  try { const u = new URL(document.referrer); if (u.host !== location.host) { host = u.host.replace(/^www\./, ''); refUrl = u.origin + u.pathname; } } catch (e) {}
  // a tagged link (?ref=whatsapp) wins, then the referring site, then the app the page was opened inside
  const app = (/Instagram|FBAN|FBAV|LinkedInApp|musical_ly|BytedanceWebview|Snapchat|Twitter/.exec(ua) || [])[0];
  const ref = q.get('ref') || q.get('utm_source') || host || (app ? 'app:' + app : '');
  const deep = location.hash.match(/^#work\/([\w-]+)/);

  // running totals for this visit; a reload in the same tab carries on instead of counting twice
  let S = null;
  try { S = JSON.parse(sessionStorage.getItem('rz_s')); } catch (e) {}
  if (!S || Date.now() - S.ts > 30 * 60e3) S = {
    sid: rand(), vid, ret, ref, ref_url: refUrl,
    utm: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => q.get(k)).filter(Boolean).join(' / '),
    entry: deep ? 'project:' + deep[1] : location.hash.slice(1) || 'home',
    max: 0, ms: 0, pt: {}, projects: [], actions: []
  };
  const env = {
    device: /iPad|Tablet/i.test(ua) || (innerWidth > 820 && innerWidth <= 1180 && navigator.maxTouchPoints > 1) ? 'tablet' : innerWidth <= 820 ? 'mobile' : 'desktop',
    browser: app ? app.replace(/FBAN|FBAV/, 'Facebook') + ' app' : (/Edg/.test(ua) ? 'Edge' : /OPR/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Other'),
    os: /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other',
    screen: `${screen.width || innerWidth}×${screen.height || innerHeight}`, lang: navigator.language || '', tz: Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  };

  let cur = null, dirty = true, last = Date.now(), touched = Date.now(), step = Math.floor(S.max / 25);
  // time only runs while the tab is in front and someone is there (longer allowance while a film plays)
  const watching = () => (document.activeElement && document.activeElement.tagName === 'IFRAME') || [...document.querySelectorAll('.case video')].some(v => !v.paused && !v.loop);
  const beat = () => {
    const now = Date.now(), d = Math.min(now - last, 2000); last = now;
    if (document.hidden || now - touched > (watching() ? 600e3 : 90e3)) return;
    S.ms += d; if (cur) S.pt[cur] = (S.pt[cur] || 0) + d;
    dirty = true;
  };
  const send = () => {
    S.ts = Date.now(); sessionStorage.setItem('rz_s', JSON.stringify(S));
    dirty = false;
    api('/rest/v1/rpc/track', { method: 'POST', body: { p: {
      ...env, sid: S.sid, vid: S.vid, ret: S.ret, ref: S.ref, ref_url: S.ref_url, utm: S.utm, entry: S.entry,
      scroll: S.max, dur: Math.round(S.ms / 1000), projects: S.projects, actions: S.actions,
      ptime: Object.fromEntries(Object.entries(S.pt).map(([k, v]) => [k, Math.round(v / 1000)]))
    } } }).catch(() => { dirty = true; });
  };
  const act = a => { if (!S.actions.includes(a) && S.actions.length < 30) S.actions.push(a); beat(); send(); };
  const pct = () => { const h = document.documentElement.scrollHeight; return h ? Math.min(100, Math.round((scrollY + innerHeight) / h * 100)) : 0; };

  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(e => addEventListener(e, () => { touched = Date.now(); }, { passive: true, capture: true }));
  addEventListener('scroll', () => {
    if (document.body.classList.contains('is-locked') || document.body.classList.contains('is-loading')) return;
    const v = pct(); if (v <= S.max) return;
    S.max = v; dirty = true;
    if (Math.floor(v / 25) > step) { step = Math.floor(v / 25); send(); }
  }, { passive: true });
  // main.js fires these for every way a project opens or closes (click, direct link, next project, back/forward)
  addEventListener('case:open', e => { beat(); cur = e.detail; if (!S.projects.includes(cur)) S.projects.push(cur); send(); });
  addEventListener('case:close', () => { beat(); cur = null; send(); });
  // files, films and outside links
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href'), of = cur ? ` (${NAMES[cur] || cur})` : '';
    if (h[0] === '#') return;
    act((/\.pdf/i.test(h) ? 'Portfolio PDF' : /^mailto:/.test(h) ? 'Email' : /wa\.me/.test(h) ? 'WhatsApp' : /linkedin/.test(h) ? 'LinkedIn' : /behance/.test(h) ? 'Behance' : a.hostname.replace(/^www\./, '')) + of);
  }, true);
  document.addEventListener('play', e => { if (cur && e.target.tagName === 'VIDEO' && !e.target.loop) act(`Played film (${NAMES[cur] || cur})`); }, true);
  addEventListener('blur', () => setTimeout(() => { const f = document.activeElement; if (cur && f && f.tagName === 'IFRAME') act(`Played film (${NAMES[cur] || cur})`); }));

  document.addEventListener('visibilitychange', () => { if (document.hidden) send(); else { last = touched = Date.now(); } });
  addEventListener('pagehide', () => { beat(); send(); });
  setInterval(beat, 1000);
  setInterval(() => { if (dirty && !document.hidden) send(); }, 15000);
  setTimeout(() => { S.max = Math.max(S.max, pct()); send(); }, 1500);

  if (C.clarityId) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', C.clarityId);
  }
}

/* ---------------- Reviews ---------------- */
const initials = n => n.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
function card(r, pending) {
  return `<figure class="vc${pending ? ' is-pending' : ''}" data-id="${esc(r.id)}">
    <blockquote>${esc(r.message)}</blockquote>
    <figcaption><i>${esc(initials(r.name))}</i><span><b>${esc(r.name)}</b>${r.role ? `<small>${esc(r.role)}</small>` : ''}</span></figcaption>
    ${isOwner() ? `<div class="vc__own">${pending ? '<button data-act="approve">Approve</button>' : '<button data-act="hide">Hide</button>'}<button data-act="delete">Delete</button></div>` : ''}
  </figure>`;
}
async function loadReviews() {
  const list = $('#vList');
  try {
    const rows = await api('/rest/v1/reviews?select=id,name,role,message,created_at&approved=eq.true&order=created_at.desc&limit=40') || [];
    list.innerHTML = rows.map(r => card(r, false)).join('');
    root.classList.toggle('is-empty', !rows.length);
  } catch (e) { root.classList.add('is-empty'); }
}
async function reviewAction(e) {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const fig = b.closest('.vc'), id = fig.dataset.id, act = b.dataset.act;
  if (act === 'delete' && !confirm('Delete this review permanently?')) return;
  b.disabled = true;
  try {
    if (act === 'delete') await api(`/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });
    else await api(`/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', auth: true, body: { approved: act === 'approve' } });
    loadReviews(); if (isOwner()) loadPending();
  } catch (err) { b.disabled = false; alert('Could not update: ' + err.message); }
}
root.addEventListener('click', reviewAction);

const form = $('#vForm'), note = $('#vNote');
$('#vOpen').addEventListener('click', () => { root.classList.add('is-writing'); setTimeout(() => form.elements.name.focus(), 50); });
$('#vCancel').addEventListener('click', () => root.classList.remove('is-writing'));
form.addEventListener('submit', async e => {
  e.preventDefault();
  const f = form.elements;
  if (f.website.value) return; // bot trap
  const body = { name: f.name.value.trim(), role: f.role.value.trim() || null, message: f.message.value.trim() };
  if (!body.name || body.message.length < 5) { note.textContent = 'Please add your name and a few words.'; return; }
  const last = +localStorage.getItem('rz_rev_ts') || 0;
  if (Date.now() - last < 6 * 3600e3) { note.textContent = 'Thanks — your note is already with Romany.'; return; }
  const btn = $('button[type=submit]', form); btn.disabled = true; note.textContent = 'Sending…';
  try {
    await api('/rest/v1/reviews', { method: 'POST', body, prefer: 'return=minimal' });
    localStorage.setItem('rz_rev_ts', Date.now());
    form.reset(); root.classList.remove('is-writing'); root.classList.add('is-sent');
    note.textContent = '';
    if (isOwner()) loadPending();
  } catch (err) { note.textContent = 'Something went wrong — please try again.'; }
  btn.disabled = false;
});

/* ---------------- Owner: sign in ---------------- */
const dlg = $('#ownerLogin');
function openLogin() {
  if (isOwner()) { showInsights(); return; }
  dlg.hidden = false; requestAnimationFrame(() => dlg.classList.add('is-open'));
  setTimeout(() => dlg.querySelector('input').focus(), 60);
}
function closeLogin() { dlg.classList.remove('is-open'); setTimeout(() => { dlg.hidden = true; }, 300); }
function checkHash() {
  if (location.hash === '#admin') { history.replaceState(null, '', location.pathname + location.search); openLogin(); }
}
addEventListener('hashchange', checkHash);
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) closeLogin(); });
$('#ownerForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target.elements, msg = $('#ownerMsg');
  msg.textContent = 'Signing in…';
  try {
    saveSess(await authFetch('password', { email: f.email.value.trim(), password: f.password.value }));
    msg.textContent = ''; e.target.reset(); closeLogin(); showInsights(true);
  } catch (err) { msg.textContent = err.message; }
});

/* ---------------- Owner: insights ---------------- */
let days = 30, shown = 20, rows = [], timer = 0;
const panel = $('#insights');
async function excludeMe() {
  // keeps this computer's current network out of the numbers, even after the router gets a new IP
  const el = $('#insMe'), desk = matchMedia('(pointer:fine)').matches && innerWidth > 820;
  localStorage.setItem('rz_notrack', '1');
  try {
    const ip = await api('/rest/v1/rpc/exclude_me', { method: 'POST', auth: true, body: { p_vid: localStorage.getItem('rz_vid'), p_network: desk } });
    el.textContent = `Your visits aren’t counted: this device${ip ? ` and this network (${ip})` : ''}.`;
  } catch (e) { el.textContent = 'This device isn’t counted. Couldn’t confirm the network — try Refresh.'; }
}
async function showInsights(scroll) {
  document.body.classList.add('is-owner');
  panel.hidden = false;
  loadPending(); loadReviews();
  if (scroll) setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  await excludeMe();
  loadInsights();
  clearInterval(timer);
  timer = setInterval(() => { if (isOwner() && !document.hidden) loadInsights(true); }, 30000);
}
panel.addEventListener('click', e => {
  const r = e.target.closest('[data-days]');
  if (r) { days = +r.dataset.days; shown = 20; panel.querySelectorAll('[data-days]').forEach(b => b.classList.toggle('is-on', b === r)); loadInsights(); }
  if (e.target.closest('#insOut')) { clearInterval(timer); signOut(); }
  if (e.target.closest('#insRefresh')) { excludeMe(); loadInsights(); loadPending(); }
  if (e.target.closest('#insMore')) { shown += 20; renderVisits(); }
});
$('#insPending').addEventListener('click', reviewAction);

const fmtTime = s => { s = Math.round(s); return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${Math.floor(s / 3600)}h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}m`; };
const pctOf = (a, b) => b ? Math.round(a / b * 100) : 0;
const ago = d => {
  const m = Math.round((Date.now() - new Date(d)) / 60000);
  return m < 1 ? 'now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const pname = id => NAMES[id] || id;
let regions; try { regions = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}
const country = c => { if (!c || c === 'XX' || c === 'T1') return 'Unknown'; try { return regions.of(c) || c; } catch (e) { return c; } };
const SRC = [[/whatsapp|wa\.me/i, 'WhatsApp'], [/linkedin|lnkd\.in/i, 'LinkedIn'], [/instagram/i, 'Instagram'], [/facebook|fb\.|FBAN|FBAV/i, 'Facebook'], [/behance/i, 'Behance'], [/tiktok|musical_ly|bytedance/i, 'TikTok'], [/snapchat/i, 'Snapchat'], [/^t\.co$|twitter|^x\.com$/i, 'X'], [/youtube|youtu\.be/i, 'YouTube'], [/google\./i, 'Google'], [/bing\./i, 'Bing'], [/mail/i, 'Email']];
const source = r => { const v = r.referrer; if (!v) return 'Direct / no source'; const m = SRC.find(x => x[0].test(v)); return m ? m[1] : v; };
const landing = e => !e || e === 'home' ? 'Home page' : e.startsWith('project:') ? pname(e.slice(8)) + ' (direct link)' : cap(e) + ' section';
const live = r => Date.now() - new Date(r.last_seen) < 60000;
const dayKey = d => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function bars(entries, total) {
  if (!entries.length) return '<li class="ins__none">No data yet</li>';
  const top = Math.max(...entries.map(e => e[1]));
  return entries.map(([k, v]) => `<li><span title="${esc(k)}">${esc(k)}</span><i style="--w:${(v / top * 100).toFixed(1)}%"></i><b>${v}<small>${pctOf(v, total)}%</small></b></li>`).join('');
}
function countBy(list, fn) {
  const m = {}; list.forEach(r => [].concat(fn(r)).forEach(k => { if (k) m[k] = (m[k] || 0) + 1; }));
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}

let req = 0;
async function loadInsights(quiet) {
  const id = ++req, from = new Date(); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - days + 1);
  if (!quiet) panel.classList.add('is-loading');
  const all = [];
  try {
    for (let off = 0; ; off += 1000) { // the API returns at most 1000 rows per request
      const part = await api(`/rest/v1/visits?select=*&mine=is.false&started_at=gte.${from.toISOString()}&order=started_at.desc,sid&limit=1000&offset=${off}`, { auth: true }) || [];
      all.push(...part);
      if (part.length < 1000 || MOCK) break;
    }
  } catch (e) {
    if (id !== req) return;
    panel.classList.remove('is-loading');
    if (!quiet) $('#insKpis').innerHTML = `<p class="ins__none">Couldn’t load visits (${esc(e.message.slice(0, 80))})</p>`;
    return;
  }
  if (id !== req) return;
  panel.classList.remove('is-loading');
  rows = all;
  const n = rows.length, now = rows.filter(live).length;
  const avg = k => n ? rows.reduce((s, r) => s + (r[k] || 0), 0) / n : 0;
  const P = {};
  rows.forEach(r => (r.projects || []).forEach(id => {
    const x = P[id] = P[id] || { v: 0, u: new Set(), t: 0, d: 0 };
    x.v++; x.u.add(r.vid); x.t += (r.project_time || {})[id] || 0; if (r.entry === 'project:' + id) x.d++;
  }));
  const ps = Object.entries(P).sort((a, b) => b[1].v - a[1].v || b[1].t - a[1].t);
  const opens = ps.reduce((s, x) => s + x[1].v, 0), ptime = ps.reduce((s, x) => s + x[1].t, 0);
  $('#insKpis').innerHTML = [
    ['Visits', n], ['Unique visitors', new Set(rows.map(r => r.vid)).size], ['Avg. time on site', fmtTime(avg('duration_s'))],
    ['Avg. scroll depth', `${Math.round(avg('max_scroll'))}%`], ['Opened a project', `${pctOf(rows.filter(r => (r.projects || []).length).length, n)}%`], ['Avg. time in a project', fmtTime(opens ? ptime / opens : 0)]
  ].map(([l, v]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('');
  $('#insLive').textContent = `${now} on the site now · updated ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
  $('#insLive').classList.toggle('is-live', now > 0);

  const perDay = new Map();
  for (let i = 0; i < days; i++) { const d = new Date(from); d.setDate(d.getDate() + i); perDay.set(dayKey(d), 0); }
  rows.forEach(r => { const k = dayKey(r.started_at); if (perDay.has(k)) perDay.set(k, perDay.get(k) + 1); });
  const vals = [...perDay.values()], keys = [...perDay.keys()], peak = Math.max(...vals), top = Math.max(1, peak);
  const lab = k => new Date(k + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  $('#insDays').innerHTML = `<div class="ins__cols">${vals.map((v, i) => `<i style="--h:${(v / top * 100).toFixed(1)}%" title="${lab(keys[i])}: ${v} visit${v === 1 ? '' : 's'}"></i>`).join('')}</div>
    <div class="ins__axis"><span>${days > 1 ? lab(keys[0]) : ''}</span><span>Peak ${peak}/day</span><span>Today</span></div>`;

  $('#insProjects').innerHTML = ps.length ? ps.map(([id, x]) => `<tr><td>${esc(pname(id))}</td><td>${x.v}</td><td>${x.u.size}</td><td>${fmtTime(x.t / x.v)}</td><td>${fmtTime(x.t)}</td><td>${x.d || '—'}</td></tr>`).join('') : '<tr><td colspan="6" class="ins__none">No projects opened yet</td></tr>';
  $('#insDepth').innerHTML = [25, 50, 75, 90].map(t => {
    const c = rows.filter(r => r.max_scroll >= t).length;
    return `<li><span>${t === 90 ? 'The end' : t + '%'}</span><i style="--w:${pctOf(c, n)}%"></i><b>${pctOf(c, n)}%</b></li>`;
  }).join('');
  $('#insSources').innerHTML = bars(countBy(rows, source).slice(0, 8), n);
  $('#insCountries').innerHTML = bars(countBy(rows, r => country(r.country)).slice(0, 8), n);
  $('#insDevices').innerHTML = bars(countBy(rows, r => [cap(r.device), r.os].filter(Boolean).join(' · ') || 'Unknown').slice(0, 8), n);
  $('#insActions').innerHTML = bars(countBy(rows, r => r.actions || []).slice(0, 8), n);
  renderVisits();
}
function renderVisits() {
  const box = $('#insRecent'), open = new Set([...box.querySelectorAll('details[open]')].map(d => d.dataset.sid));
  box.innerHTML = rows.slice(0, shown).map(r => {
    const ids = r.projects || [], pt = r.project_time || {}, max = Math.max(1, ...ids.map(i => pt[i] || 0));
    const same = rows.filter(x => x.vid === r.vid && x.started_at <= r.started_at).length;
    const facts = [
      ['Arrived', new Date(r.started_at).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })],
      ['Last active', new Date(r.last_seen).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })],
      ['Came from', source(r) + (r.ref_url ? ` — ${r.ref_url}` : '')], ['Campaign', r.utm], ['Landed on', landing(r.entry)],
      ['Country', country(r.country)], ['Time zone', r.tz], ['Language', r.lang],
      ['Device', [cap(r.device), r.os, r.browser, r.screen].filter(Boolean).join(' · ')],
      ['Visitor', `#${String(r.vid || '').slice(0, 6)} · ${same > 1 ? `visit ${same} in this period` : r.is_return ? 'returning' : 'first visit'}`]
    ].filter(f => f[1]);
    return `<details class="vis" data-sid="${esc(r.sid)}"${open.has(r.sid) ? ' open' : ''}>
      <summary><span class="vis__when${live(r) ? ' is-live' : ''}">${live(r) ? 'On site now' : ago(r.started_at)}</span><span>${esc(country(r.country))}</span><span>${esc(source(r))}</span><span>${esc(cap(r.device))}</span><span>${fmtTime(r.duration_s)}</span><span><span class="meter" style="--w:${+r.max_scroll}%"></span>${+r.max_scroll}%</span><span class="vis__p">${esc(ids.map(pname).join(', ') || 'No projects')}</span></summary>
      <div class="vis__body">
        <dl>${facts.map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>
        <div><h5>Projects, in the order opened</h5><ul class="ins__bars">${ids.map(i => `<li><span>${esc(pname(i))}</span><i style="--w:${((pt[i] || 0) / max * 100).toFixed(1)}%"></i><b>${fmtTime(pt[i] || 0)}</b></li>`).join('') || '<li class="ins__none">Didn’t open a project</li>'}</ul>
        <h5>Links, files and films opened</h5><p>${esc((r.actions || []).join(', ')) || '<span class="ins__none">None</span>'}</p></div>
      </div></details>`;
  }).join('') || '<p class="ins__none">No visits yet. New ones appear here by themselves.</p>';
  $('#insMore').hidden = rows.length <= shown;
}
async function loadPending() {
  const box = $('#insPending');
  try {
    const rows = await api('/rest/v1/reviews?select=*&approved=eq.false&order=created_at.desc', { auth: true }) || [];
    box.innerHTML = rows.length ? rows.map(r => card(r, true)).join('') : '<p class="ins__none">No reviews waiting for approval.</p>';
    $('#insPendN').textContent = rows.length ? ` (${rows.length})` : '';
  } catch (e) { box.innerHTML = '<p class="ins__none">Couldn’t load pending reviews.</p>'; }
}

/* ---------------- Mock backend (localhost ?mock only) ---------------- */
let M;
function mock(path, method, body) {
  if (!M) {
    const ids = Object.keys(NAMES), refs = ['', '', '', 'linkedin.com', 'behance.net', 'google.com', 'instagram.com'], dev = ['mobile', 'mobile', 'desktop', 'desktop', 'tablet'];
    const pick = a => a[Math.floor(Math.random() * a.length)];
    M = {
      reviews: [
        { id: 'a', name: 'Sample Client', role: 'Marketing lead, Sample Co.', message: 'Sample review text — this is placeholder copy to preview the layout locally. Real reviews will replace it.', approved: true, created_at: '2026-12-01' },
        { id: 'b', name: 'Another Sample', role: 'Founder', message: 'Short placeholder review.', approved: true, created_at: '2026-12-02' },
        { id: 'c', name: 'Third Sample', role: '', message: 'A slightly longer placeholder so the masonry layout shows varied card heights and how the columns flow together as one piece.', approved: true, created_at: '2026-12-03' },
        { id: 'd', name: 'Pending Person', role: 'Art director', message: 'This one is waiting for approval.', approved: false, created_at: '2026-12-10' }
      ],
      visits: Array.from({ length: 160 }, () => {
        const s = Math.random() ** 0.7 * 100;
        const pr = Math.random() < .55 ? [...new Set(Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => pick(ids)))] : [];
        const at = Date.now() - Math.random() ** 1.4 * 30 * 864e5, d = pick(dev), dur = Math.round(s * 3 + Math.random() * 60);
        return { sid: rand(), vid: 'v' + Math.floor(Math.random() * 110), started_at: new Date(at).toISOString(), last_seen: new Date(at + dur * 1000).toISOString(),
          referrer: pick(refs), ref_url: '', utm: '', entry: pr.length && Math.random() < .3 ? 'project:' + pr[0] : 'home', country: pick(['EG', 'SA', 'SA', 'AE', 'KW']), tz: 'Asia/Riyadh', lang: 'ar',
          browser: 'Chrome', os: d === 'desktop' ? 'Windows' : 'Android', screen: '390×844', device: d, max_scroll: Math.round(Math.max(8, s)), duration_s: dur, projects: pr,
          project_time: Object.fromEntries(pr.map(p => [p, Math.round(Math.random() * 90)])), actions: Math.random() < .2 ? ['Portfolio PDF'] : [], mine: false };
      }).sort((x, y) => x.started_at < y.started_at ? 1 : -1)
    };
  }
  const id = (path.match(/id=eq\.([^&]+)/) || [])[1];
  let out = null;
  if (path.startsWith('/rest/v1/visits')) out = M.visits.filter(r => r.started_at >= (path.match(/gte\.([^&]+)/) || [])[1]);
  else if (path.endsWith('exclude_me')) out = '203.0.113.7';
  else if (path.startsWith('/rest/v1/reviews')) {
    if (method === 'GET') out = M.reviews.filter(r => r.approved === /approved=eq\.true/.test(path));
    if (method === 'POST') M.reviews.unshift({ ...body, id: rand(), approved: false, created_at: new Date().toISOString() });
    if (method === 'PATCH') Object.assign(M.reviews.find(r => r.id === id), body);
    if (method === 'DELETE') M.reviews = M.reviews.filter(r => r.id !== id);
  }
  return new Promise(r => setTimeout(() => r(out), 200));
}

/* ---------------- Boot ---------------- */
loadReviews();
track();
if (isOwner()) showInsights(false);
checkHash();
})();
