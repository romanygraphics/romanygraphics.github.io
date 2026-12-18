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
  if (localStorage.getItem('rz_notrack') || isOwner() || MOCK || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  const sid = rand();
  let vid = localStorage.getItem('rz_vid');
  if (!vid) { vid = rand(); localStorage.setItem('rz_vid', vid); }
  const device = innerWidth <= 820 ? 'mobile' : innerWidth <= 1180 ? 'tablet' : 'desktop';
  let ref = '';
  try { const u = new URL(document.referrer); if (u.host !== location.host) ref = u.host.replace(/^www\./, ''); } catch (e) {}
  if (!ref) { const q = new URLSearchParams(location.search); ref = q.get('utm_source') || q.get('ref') || ''; }
  let max = 0, active = 0, since = document.hidden ? 0 : Date.now(), step = 0;
  const tick = () => { if (since) { active += Date.now() - since; since = document.hidden ? 0 : Date.now(); } };
  const pct = () => { const h = document.documentElement.scrollHeight; return h ? Math.min(100, Math.round((scrollY + innerHeight) / h * 100)) : 0; };
  const send = (project = null) => {
    tick();
    api('/rest/v1/rpc/track_visit', { method: 'POST', body: {
      p_sid: sid, p_vid: vid, p_ref: ref, p_device: device, p_scroll: max, p_dur: Math.round(active / 1000), p_project: project
    } }).catch(() => {});
  };
  addEventListener('scroll', () => {
    if (document.body.classList.contains('is-locked')) return;
    max = Math.max(max, pct());
    if (Math.floor(max / 25) > step) { step = Math.floor(max / 25); send(); }
  }, { passive: true });
  const proj = () => { const m = location.hash.match(/^#work\/([\w-]+)/); if (m) send(m[1]); };
  addEventListener('hashchange', proj);
  document.addEventListener('visibilitychange', () => { if (document.hidden) send(); else since = Date.now(); });
  addEventListener('pagehide', () => send());
  setInterval(() => { if (!document.hidden) send(); }, 45000);
  setTimeout(() => { max = Math.max(max, pct()); send(); proj(); }, 1500);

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
let days = 30;
const panel = $('#insights');
function showInsights(scroll) {
  document.body.classList.add('is-owner');
  panel.hidden = false;
  loadInsights(); loadPending(); loadReviews();
  if (scroll) setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
}
panel.addEventListener('click', e => {
  const r = e.target.closest('[data-days]');
  if (r) { days = +r.dataset.days; panel.querySelectorAll('[data-days]').forEach(b => b.classList.toggle('is-on', b === r)); loadInsights(); }
  if (e.target.closest('#insOut')) signOut();
  if (e.target.closest('#insRefresh')) { loadInsights(); loadPending(); }
});
$('#insPending').addEventListener('click', reviewAction);

const fmtTime = s => { s = Math.round(s); return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`; };
const pctOf = (a, b) => b ? Math.round(a / b * 100) : 0;
const ago = d => {
  const m = Math.round((Date.now() - new Date(d)) / 60000);
  return m < 1 ? 'now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};
function bars(entries, total) {
  if (!entries.length) return '<p class="ins__none">No data yet</p>';
  const top = Math.max(...entries.map(e => e[1]));
  return entries.map(([k, v]) => `<li><span>${esc(k)}</span><i style="--w:${(v / top * 100).toFixed(1)}%"></i><b>${v}<small>${pctOf(v, total)}%</small></b></li>`).join('');
}
function countBy(rows, fn) {
  const m = {}; rows.forEach(r => [].concat(fn(r)).forEach(k => { if (k) m[k] = (m[k] || 0) + 1; }));
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}

async function loadInsights() {
  const since = new Date(Date.now() - days * 864e5).toISOString();
  panel.classList.add('is-loading');
  let rows;
  try { rows = await api(`/rest/v1/visits?select=*&started_at=gte.${since}&order=started_at.desc&limit=10000`, { auth: true }) || []; }
  catch (e) { panel.classList.remove('is-loading'); $('#insKpis').innerHTML = `<p class="ins__none">Couldn’t load visits (${esc(e.message.slice(0, 80))})</p>`; return; }
  panel.classList.remove('is-loading');
  const n = rows.length;
  const uniq = new Set(rows.map(r => r.vid)).size;
  const avg = k => n ? rows.reduce((s, r) => s + (r[k] || 0), 0) / n : 0;
  const ended = rows.filter(r => r.max_scroll >= 90).length;
  const opened = rows.filter(r => r.projects && r.projects.length).length;
  $('#insKpis').innerHTML = [
    ['Visits', n], ['Unique visitors', uniq], ['Avg. scroll depth', `${Math.round(avg('max_scroll'))}%`],
    ['Reached the end', `${pctOf(ended, n)}%`], ['Opened a project', `${pctOf(opened, n)}%`], ['Avg. time on site', fmtTime(avg('duration_s'))]
  ].map(([l, v]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('');

  // visits per day
  const perDay = new Map();
  for (let i = days - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); perDay.set(d.toISOString().slice(0, 10), 0); }
  rows.forEach(r => { const k = r.started_at.slice(0, 10); if (perDay.has(k)) perDay.set(k, perDay.get(k) + 1); });
  const vals = [...perDay.values()], top = Math.max(1, ...vals), keys = [...perDay.keys()];
  const lab = k => new Date(k + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  $('#insDays').innerHTML = `<div class="ins__cols">${vals.map((v, i) => `<i style="--h:${(v / top * 100).toFixed(1)}%" title="${lab(keys[i])}: ${v} visit${v === 1 ? '' : 's'}"></i>`).join('')}</div>
    <div class="ins__axis"><span>${lab(keys[0])}</span><span>Peak ${top === 1 && !vals.some(Boolean) ? 0 : top}/day</span><span>Today</span></div>`;

  // scroll depth: share of visits that got at least this far
  $('#insDepth').innerHTML = [25, 50, 75, 90].map(t => {
    const c = rows.filter(r => r.max_scroll >= t).length;
    return `<li><span>${t === 90 ? 'The end' : t + '%'}</span><i style="--w:${pctOf(c, n)}%"></i><b>${pctOf(c, n)}%</b></li>`;
  }).join('');
  $('#insProjects').innerHTML = bars(countBy(rows, r => (r.projects || []).map(p => NAMES[p] || p)).slice(0, 8), n);
  $('#insSources').innerHTML = bars(countBy(rows, r => r.referrer || 'Direct / unknown').slice(0, 6), n);
  $('#insDevices').innerHTML = bars(countBy(rows, r => r.device ? r.device[0].toUpperCase() + r.device.slice(1) : 'Unknown'), n);
  $('#insRecent').innerHTML = rows.slice(0, 12).map(r => `<tr>
    <td>${ago(r.started_at)}</td><td>${esc(r.device || '—')}</td><td>${esc(r.referrer || 'Direct')}</td>
    <td><span class="meter" style="--w:${r.max_scroll}%"></span>${r.max_scroll}%</td><td>${fmtTime(r.duration_s)}</td>
    <td>${esc((r.projects || []).map(p => NAMES[p] || p).join(', ') || '—')}</td></tr>`).join('') || '<tr><td colspan="6" class="ins__none">No visits yet</td></tr>';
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
        return { sid: rand(), vid: 'v' + Math.floor(Math.random() * 110), started_at: new Date(Date.now() - Math.random() ** 1.4 * 30 * 864e5).toISOString(),
          referrer: pick(refs), device: pick(dev), max_scroll: Math.round(Math.max(8, s)), duration_s: Math.round(s * 3 + Math.random() * 60),
          projects: Math.random() < .55 ? [...new Set(Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => pick(ids)))] : [] };
      })
    };
  }
  const id = (path.match(/id=eq\.([^&]+)/) || [])[1];
  let out = null;
  if (path.startsWith('/rest/v1/visits')) out = M.visits;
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
