/* Romany Zaher — portfolio interactions */
(() => {
'use strict';
const sm = s => (window.SM && SM.has(s)) ? s.replace(/\.\w+$/, '@m.webp') : s;

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
const hasGSAP = typeof window.gsap !== 'undefined';
const PROJECTS = window.PROJECTS || [];
const CATS = window.CATEGORIES || [];
const byId = Object.fromEntries(PROJECTS.map(p => [p.id, p]));

if (reduced) document.documentElement.classList.add('reduced');

/* ---------------- Smooth scroll ---------------- */
let lenis = null;
if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
if (hasGSAP && window.Lenis && !reduced) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (target, opts = {}) => {
  if (lenis) lenis.scrollTo(target, { duration: 1.4, ...opts });
  else {
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY;
    scrollTo.native(y);
  }
};
scrollTo.native = y => window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });

$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const el = $(id);
  if (!el) return;
  e.preventDefault();
  scrollTo(el);
}));

/* ---------------- Cursor ---------------- */
const cursor = $('.cursor');
if (finePointer && cursor) {
  const label = $('.cursor__label', cursor);
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cursor.classList.add('is-on'); }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
  const loop = () => {
    requestAnimationFrame(loop);
    if (Math.abs(x - cx) < 0.1 && Math.abs(y - cy) < 0.1) return;
    cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
  };
  loop();
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('[data-cursor]');
    const dark = e.target.closest('.cinema, .services, .contact, .lightbox, .cs__next');
    cursor.classList.toggle('on-dark', !!dark);
    if (t) { label.textContent = t.dataset.cursor; cursor.classList.add('has-label'); }
    else cursor.classList.remove('has-label');
  });
}

/* ---------------- Nav ---------------- */
const nav = $('.nav');
const navLinks = $$('.nav__pill a');
const darkZones = $$('.cinema, .services, .contact');
let lastY = 0;
function onScrollNav() {
  const y = scrollY;
  const probe = 40;
  const onDark = darkZones.some(z => { const r = z.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; });
  nav.classList.toggle('on-dark', onDark);
  const caseOpen = document.body.classList.contains('is-locked');
  if (!caseOpen && !nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', y > lastY + 4 && y > innerHeight * 1.2 && !heroPinned());
  if (y < lastY - 4) nav.classList.remove('is-hidden');
  lastY = y;
  let current = 'home';
  ['home', 'work', 'motion', 'about', 'contact'].forEach(id => {
    const el = $('#' + id);
    if (el && el.getBoundingClientRect().top <= innerHeight * 0.4) current = id;
  });
  navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + current));
}
/* mobile menu */
const navBtn = $('.nav__menu');
const setMenu = open => {
  nav.classList.toggle('is-open', open);
  navBtn.setAttribute('aria-expanded', open);
  navBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
if (navBtn) {
  navBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  navLinks.forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); navBtn.focus(); } });
  document.addEventListener('click', e => { if (nav.classList.contains('is-open') && !e.target.closest('.nav')) setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 820) setMenu(false); });
}
let navTick = 0;
addEventListener('scroll', () => { if (!navTick) navTick = requestAnimationFrame(() => { navTick = 0; onScrollNav(); }); }, { passive: true });

/* ---------------- Hero orbit ---------------- */
const SERVICES = [
  { t: 'Social', e: 'media', sub: 'Campaigns & content', text: 'Campaigns that stop the scroll, earn the swipe and drive results.', tags: ['Campaigns', 'Art direction', 'Arabic layouts'], pose: 0,
    icon: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6"/>' },
  { t: 'AI', e: 'video', sub: 'Generation & direction', text: 'From a script and a few stills to a finished, emotional film.', tags: ['Runway', 'KLING', 'VEO 3.1'], pose: 2,
    icon: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3"/>' },
  { t: 'Motion', e: 'graphics', sub: 'After Effects', text: 'Camera moves, transitions and sound that bring stories to life.', tags: ['After Effects', 'Premiere Pro', 'Sound design'], pose: 1,
    icon: '<path d="M4 17c3-9 6-9 8 0s5 9 8 0"/>' },
  { t: 'Brand', e: 'identity', sub: 'Logos & systems', text: 'Marks and systems built on meaning — consistent across every touchpoint.', tags: ['Logo', 'Guidelines', 'Packaging'], pose: 0,
    icon: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>' },
  { t: 'Strategic', e: 'decks', sub: 'Pitches & proposals', text: 'Concepts framed into a clear story a partner can follow and approve.', tags: ['Concept', 'Strategy', 'Pitch decks'], pose: 2,
    icon: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M7 12l3-3 2 2 4-4"/>' }
];
const N = SERVICES.length, STEP = Math.PI * 2 / N;
const stage = $('.hero__stage');
const cardsWrap = $('#orbitCards');
const portraits = $$('.portrait__img');
const hero = { p: 0, target: 0, active: -1, st: null, enter: hasGSAP && !reduced ? 0 : 1 };
function heroPinned() { return false; }

cardsWrap.innerHTML = SERVICES.map((s, i) => `
  <div class="ocard" data-i="${i}" role="button" tabindex="0" aria-label="${s.t} ${s.e}">
    <span class="ocard__ic"><svg viewBox="0 0 24 24">${s.icon}</svg></span>
    <span><b>${s.t} ${s.e}</b><small>${s.sub}</small></span>
  </div>`).join('');
const ocards = $$('.ocard', cardsWrap);
const svcNum = $('#svcNum'), svcTitle = $('#svcTitle'), svcText = $('#svcText'), svcTags = $('#svcTags');
const intro = $('.hero__intro'), svcBox = $('.hero__service'), finale = $('.hero__finale');
const auras = $$('.hero__aura i'), script = $('.hero__script'), rings = $$('.orbit__ring');
const heroFoot = $('.hero__foot');

let geo = {};
function measure() {
  const w = stage.clientWidth, h = stage.clientHeight;
  const mobile = w < 820;
  const rx = mobile ? w * 0.33 : Math.min(w * 0.275, 460);
  const ry = rx * (mobile ? 0.36 : 0.28);
  const cy = h * (mobile ? 0.7 : 0.58);
  const sr = stage.getBoundingClientRect();
  const zone = [$('.hero__lede', intro), ...$$('.hero__actions > *', intro)].filter(Boolean).map(e => e.getBoundingClientRect());
  const tz = zone.length ? { r: Math.max(...zone.map(z => z.right)) - sr.left, t: Math.min(...zone.map(z => z.top)) - sr.top, b: Math.max(...zone.map(z => z.bottom)) - sr.top } : null;
  geo = { w, h, rx, ry, cx: w / 2, cy, mobile, tz, cw: ocards.map(c => c.offsetWidth), ch: ocards[0] ? ocards[0].offsetHeight : 50 };
  stage.style.setProperty('--rx2', rx * 2 + 'px');
  stage.style.setProperty('--ry2', ry * 2 + 'px');
  stage.style.setProperty('--oy', cy + 'px');
}

function setActive(k) {
  if (k === hero.active) return;
  hero.active = k;
  const s = SERVICES[k];
  ocards.forEach((c, i) => c.classList.toggle('is-active', i === k));
  portraits.forEach(img => img.classList.toggle('is-on', +img.dataset.pose === s.pose));
  const apply = () => {
    svcNum.textContent = String(k + 1).padStart(2, '0');
    svcTitle.innerHTML = `${s.t} <em>${s.e}</em>`;
    svcText.textContent = s.text;
    svcTags.innerHTML = s.tags.map(t => `<span>${t}</span>`).join('');
  };
  if (hasGSAP && !reduced && svcTitle.textContent) {
    if (hero.tl) hero.tl.kill();
    hero.tl = gsap.timeline()
      .to([svcTitle, svcText, svcTags], { y: -14, opacity: 0, duration: 0.22, stagger: 0.03, ease: 'power2.in', onComplete: apply })
      .fromTo([svcTitle, svcText, svcTags], { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
  } else apply();
}

function renderHero(p, time = 0) {
  const { rx, ry, cx, cy, w } = geo;
  // phases
  // one continuous, film-like revolution — no stops between cards
  const introOut = smooth(clamp((p - 0.2) / 0.07));
  const svcIn = smooth(clamp((p - 0.24) / 0.06)) * (1 - smooth(clamp((p - 0.8) / 0.06)));
  const turn = clamp(p / 0.82) * N;
  const fin = smooth(clamp((p - 0.8) / 0.13));
  const rot = -turn * STEP;

  intro.style.opacity = 1 - introOut;
  intro.style.transform = `translateY(${-50 * introOut}px)`;
  intro.style.visibility = introOut >= 1 ? 'hidden' : 'visible';
  svcBox.style.opacity = svcIn;
  svcBox.style.transform = `translateY(${(1 - svcIn) * 30}px)`;
  svcBox.style.visibility = svcIn <= 0.01 ? 'hidden' : 'visible';
  finale.style.opacity = smooth(clamp((p - 0.83) / 0.1));
  finale.style.transform = `translateY(${(1 - smooth(clamp((p - 0.83) / 0.1))) * 40}px)`;
  finale.style.visibility = p > 0.82 ? 'visible' : 'hidden';
  heroFoot.style.opacity = 1 - introOut * 0.6;

  const en = hero.enter;
  const spread = (1 + fin * 1.25) * (0.55 + 0.45 * en);
  ocards.forEach((c, i) => {
    const th = rot + i * STEP - (1 - en) * 1.2;
    const depth = Math.cos(th);
    let x = cx + Math.sin(th) * rx * spread;
    const bob = Math.sin(time * 1.4 + i * 1.7) * 4 * (1 - fin);
    const y = cy + depth * ry * spread + bob - fin * 60;
    const s = (0.8 + 0.2 * (depth + 1) / 2) * (1 - fin * 0.15) * (0.6 + 0.4 * en);
    let o = (0.5 + 0.5 * (depth + 1) / 2) * (1 - fin) * en;
    const hw = (geo.cw[i] || 160) * s / 2, hh = geo.ch * s / 2;
    // keep cards inside the screen on phones
    if (geo.mobile) { const m = 8 + hw, cl = Math.min(Math.max(x, m), w - m); x += (cl - x) * (1 - fin); }
    // fade cards that drift under the intro copy, so the text always reads clean
    const tz = geo.tz;
    if (tz && introOut < 1 && y + hh > tz.t - 8 && y - hh < tz.b + 8) {
      const k = clamp((tz.r + 28 - (x - hw)) / 70);
      o *= 1 - k * (1 - introOut);
    }
    c.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${s})`;
    c.style.opacity = o;
    c.style.zIndex = depth > -0.2 ? 5 : 3;
    c.style.pointerEvents = o < 0.2 ? 'none' : 'auto';
  });
  rings.forEach((r, i) => {
    r.style.opacity = (1 - fin) * en;
    r.style.transform = `translate(-50%,-50%) scale(${(1 + fin * (0.8 + i * 0.3)) * (0.4 + 0.6 * en)})`;
  });
  auras.forEach((a, i) => {
    const base = i === 0 ? 0.16 : 0.06;
    a.style.opacity = base + fin * (0.6 - base);
    a.style.transform = `scale(${0.55 + fin * 0.55}) translateY(${(1 - fin) * 30}px)`;
  });
  script.style.opacity = (1 - fin * 0.7) * en;
  script.style.transform = `translate(-50%,-50%) translateX(${(p - 0.5) * -12}vw)`;

  const nearest = ((Math.round(turn) % N) + N) % N;
  setActive(nearest);
}

measure();
renderHero(0);
addEventListener('resize', () => { measure(); renderHero(hero.p); });
addEventListener('load', measure);
if (document.fonts) document.fonts.ready.then(measure);

/* The hero plays like a film: ~15s on its own, then rests on the finale. */
const replayBtn = $('#heroReplay');
function playHero() {
  if (!hasGSAP || reduced) return;
  if (hero.play) hero.play.kill();
  replayBtn.classList.remove('is-on');
  hero.target = 0;
  hero.play = gsap.timeline({ onComplete: () => replayBtn.classList.add('is-on') })
    .to(hero, { target: 1, duration: 9, ease: 'sine.inOut' }, 0.1);
}
replayBtn.addEventListener('click', () => {
  if (hero.play) hero.play.kill();
  replayBtn.classList.remove('is-on');
  gsap.to(hero, { target: 0, duration: 1.2, ease: 'power3.inOut', onComplete: playHero });
});
window.__playHero = playHero;

if (hasGSAP && !reduced) {
  gsap.ticker.add(time => {
    hero.p += (hero.target - hero.p) * 0.08;
    if (Math.abs(hero.target - hero.p) < 0.0001) hero.p = hero.target;
    renderHero(hero.p, time);
  });
} else {
  renderHero(0.12);
}

ocards.forEach((c, i) => {
  const go = () => {
    if (!hasGSAP || reduced) return;
    if (hero.play) hero.play.kill();
    const p = 0.82 * (i / N);
    gsap.to(hero, { target: p, duration: 1.4, ease: 'power3.inOut' });
    replayBtn.classList.add('is-on');
  };
  c.addEventListener('click', go);
  c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});

/* Pointer parallax on portrait */
if (finePointer && !reduced) {
  const portrait = $('.portrait');
  stage.addEventListener('pointermove', e => {
    const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
    portrait.style.translate = `${dx * -14}px ${dy * -8}px`;
    script.style.translate = `${dx * 24}px ${dy * 10}px`;
  });
}

/* ---------------- Marquee ---------------- */
const mRow = $('.marquee__row');
if (mRow) $('.marquee__track').appendChild(mRow.cloneNode(true)).setAttribute('aria-hidden', 'true');

/* ---------------- Journey fan ---------------- */
if (hasGSAP && !reduced) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', () => {
    const [a, b, c] = $$('.jcard');
    gsap.set(a, { rotationY: 16, z: -40, y: 0 });
    gsap.set(c, { rotationY: -16, z: -40, y: 0 });
    gsap.set(b, { y: -14 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.journey__stage', start: 'top 85%', end: 'center 55%', scrub: 1 } });
    tl.from(a, { xPercent: 104, rotationY: 0, rotationZ: -6, z: -120, ease: 'none' }, 0)
      .from(c, { xPercent: -104, rotationY: 0, rotationZ: 6, z: -120, ease: 'none' }, 0)
      .from(b, { y: 60, scale: 0.94, ease: 'none' }, 0);
    return () => gsap.set([a, b, c], { clearProps: 'all' });
  });
}

/* ---------------- Work: coverflow ---------------- */
const flow = $('#flow'), track = $('#flowTrack');
const flowNum = $('#flowNum'), flowTotal = $('#flowTotal'), flowTitle = $('#flowTitle'), flowTag = $('#flowTag');
const filtersEl = $('#filters'), indexList = $('#indexList');
let list = PROJECTS.slice(), cur = 0, filter = 0;

let portalN = 0;
const portalHTML = (img) => {
  if (img) return `<div class="portal-wrap"><div class="portal"><i class="portal__ring"></i><div class="portal__fig"><img class="portal__img" src="${img}" alt="A figure crowned with pink flowers holds a spray bottle" draggable="false"></div><i class="portal__ring front"></i></div></div>`;
  const id = 'gk' + (++portalN);
  return `<div class="portal-wrap"><div class="portal">
    <i class="portal__ring"></i>
    <div class="portal__fig"><svg viewBox="255 0 250 313" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A figure crowned with pink flowers holds a spray bottle">
      <defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  13 -6.5 -6.5 1.48 0"/></filter></defs>
      <image href="art/fkr/0.webp" width="700" height="313" filter="url(#${id})"/>
    </svg></div>
    <i class="portal__ring front"></i>
  </div></div>`;
};
const coverHTML = (p, forCase = false) => {
  if (!forCase && p.thumbStack) return `<div class="slide__stack">${p.thumbStack.map(s => `<img src="${sm(s)}" alt="" loading="lazy" decoding="async" draggable="false">`).join('')}</div>`;
  if (!forCase && p.thumb) return `<img src="${sm(p.thumb)}" alt="" loading="lazy" draggable="false">`;
  if (p.portal) return portalHTML(p.portalImg);
  if (p.stack) return `<div class="slide__stack">${p.stack.map(s => `<img src="${sm(s)}" alt="" loading="lazy" decoding="async" draggable="false">`).join('')}</div>`;
  const img = `<img src="${sm(p.cover)}" alt="${forCase ? p.name + ' cover' : ''}" loading="lazy" draggable="false">`;
  if (p.loop) return img + `<video data-src="${p.loop}" muted loop playsinline preload="none" poster="${p.cover}"></video>`;
  return img;
};

track.innerHTML = PROJECTS.map(p => `
  <div class="slide" data-id="${p.id}" style="--tint:${p.tint};${p.thumbTint ? 'background:' + p.thumbTint : ''}" role="group" aria-roledescription="slide" aria-label="${p.name}">
    ${coverHTML(p)}
    <span class="slide__badge">${CATS[p.cat]}</span>
  </div>`).join('');
const slides = $$('.slide', track);

filtersEl.innerHTML = CATS.map((c, i) => {
  const n = i ? PROJECTS.filter(p => p.cat === i).length : PROJECTS.length;
  return `<button role="tab" aria-selected="${i === 0}" data-i="${i}">${c}<sup>${n}</sup></button>`;
}).join('');

indexList.innerHTML = PROJECTS.map((p, i) => `
  <li data-cat="${p.cat}"><button data-open="${p.id}" data-cursor="Open">
    <span class="n">${String(i + 1).padStart(2, '0')}</span>
    <span class="t">${p.name}</span>
    <span class="g">${p.tag}</span>
    <span class="c">${CATS[p.cat]}</span>
    <span class="a">→</span>
  </button></li>`).join('');

function renderFlow() {
  const n = list.length;
  slides.forEach(el => {
    const i = list.findIndex(p => p.id === el.dataset.id);
    if (i < 0) { el.style.opacity = 0; el.style.pointerEvents = 'none'; el.style.transform = 'translateX(0) scale(.6)'; el.style.zIndex = 0; pauseSlide(el); return; }
    let d = ((i - cur) % n + n) % n;
    if (d > n / 2) d -= n;
    const ad = Math.abs(d);
    const w = el.offsetWidth;
    const x = d * w * (geo.mobile ? 0.9 : 0.8);
    const s = d === 0 ? 1 : 0.78;
    el.style.transform = `translateX(${x}px) scale(${s})`;
    el.style.opacity = ad > 1.5 ? 0 : 1;
    el.style.zIndex = 10 - ad;
    el.style.pointerEvents = ad > 1.5 ? 'none' : 'auto';
    el.classList.toggle('is-side', d !== 0);
    el.setAttribute('aria-hidden', d !== 0);
    d === 0 ? playSlide(el) : pauseSlide(el);
  });
  const p = list[cur];
  flowNum.textContent = String(cur + 1).padStart(2, '0');
  flowTotal.textContent = String(n).padStart(2, '0');
  $('.flow__count i').style.setProperty('--p', (cur + 1) / n);
  if (hasGSAP && !reduced) {
    gsap.fromTo('.flow__caption > *', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out' });
  }
  flowTitle.textContent = p.name;
  flowTag.textContent = p.tag;
}
function playSlide(el) {
  const v = $('video', el);
  if (!v || reduced) return;
  if (!v.src) v.src = v.dataset.src;
  v.play().catch(() => {});
}
function pauseSlide(el) { const v = $('video', el); if (v && !v.paused) v.pause(); }
const go = dir => { cur = (cur + dir + list.length) % list.length; renderFlow(); };
$('#flowPrev').addEventListener('click', () => go(-1));
$('#flowNext').addEventListener('click', () => go(1));
$('#flowOpen').addEventListener('click', () => openCase(list[cur].id));

filtersEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  filter = +b.dataset.i;
  $$('button', filtersEl).forEach(x => x.setAttribute('aria-selected', x === b));
  list = filter ? PROJECTS.filter(p => p.cat === filter) : PROJECTS.slice();
  cur = 0;
  $$('li', indexList).forEach(li => { li.hidden = filter && +li.dataset.cat !== filter; });
  renderFlow();
  if (hasGSAP) ScrollTrigger.refresh();
});

// drag / swipe / click
let dragX = null, dragged = false;
flow.addEventListener('pointerdown', e => {
  if (e.target.closest('.flow__arrow')) return;
  dragX = e.clientX; dragged = false;
});
addEventListener('pointercancel', () => { dragX = null; });
addEventListener('pointermove', e => { if (dragX !== null && Math.abs(e.clientX - dragX) > 8) dragged = true; });
addEventListener('pointerup', e => {
  if (dragX === null) return;
  const dx = e.clientX - dragX; dragX = null;
  if (Math.abs(dx) > 50) { go(dx < 0 ? 1 : -1); return; }
  if (dragged) return;
  const sl = e.target.closest('.slide');
  if (!sl) return;
  const i = list.findIndex(p => p.id === sl.dataset.id);
  if (i === cur) openCase(sl.dataset.id); else if (i >= 0) { cur = i; renderFlow(); }
});
addEventListener('keydown', e => {
  if (document.body.classList.contains('is-locked')) return;
  const r = flow.getBoundingClientRect();
  if (r.top > innerHeight || r.bottom < 0) return;
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});
addEventListener('resize', renderFlow);
renderFlow();

/* ---------------- Cinema videos: play in view ---------------- */
const io = new IntersectionObserver(entries => entries.forEach(en => {
  const v = $('video', en.target);
  if (!v || reduced) return;
  if (en.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
}), { threshold: 0.25 });
$$('.cinema__feature, .cinema__tile').forEach(el => io.observe(el));

document.addEventListener('click', e => {
  const t = e.target.closest('[data-open]');
  if (t && !t.closest('.case')) openCase(t.dataset.open);
});

/* ---------------- Case study overlay ---------------- */
const caseEl = $('#case'), caseBody = $('#caseBody'), caseScroll = $('#caseScroll'), caseCrumb = $('#caseCrumb');
let lbItems = [], lbIndex = 0;

const MODULES = new Set(['boards', 'bento', 'row', 'duo', 'full', 'vgrid', 'mosaic']);
function tileHTML(src, alt, extra = '') {
  if (/\.mp4$/.test(src)) return `<div class="tile tile--soft rv${extra}"><video data-auto muted loop playsinline preload="none" src="${src}"></video></div>`;
  return `<button class="tile rv${extra}" data-lb="${src}" data-cursor="Zoom"><img src="${sm(src)}" alt="${alt}" loading="lazy" decoding="async" draggable="false"></button>`;
}
function moduleBlock(m) {
  const head = m.title || m.note ? `<div class="m__head">${m.title ? `<h3>${m.title}</h3>` : '<span></span>'}${m.note ? `<p>${m.note}</p>` : ''}</div>` : '';
  const vars = [`--n:${m.n || m.items.length}`];
  if (m.maxw) vars.push(`--maxw:${m.maxw}`);
  if (m.gap) vars.push(`--gap:${m.gap}`);
  let wide = false;
  if (m.type === 'bento') { const bc = 2 + Math.ceil((m.items.length - 1) / 2); vars.push(`--bc:${bc}`); wide = bc > 4; }
  let cls = `m-${m.type}${m.variant ? ' ' + m.variant : ''}`;
  // mosaic: one seamless wall — tall pieces (stories) span two rows, so every row ends flush
  const tall = new RegExp(m.tall || 'story', 'i');
  if (m.type === 'mosaic') {
    const [rw, rh] = (m.ratio || '1/1').split('/').map(Number);
    vars.push(`--r:${rw}/${rh}`);
    if (m.side) { cls += ' has-side'; vars.push(`--sw:${((2 * rh / rw) * 9 / 16).toFixed(3)}fr`); }
  }
  const big = new Set(m.big || []);
  const tiles = m.items.map((s, i) => tileHTML(s, m.title || '', m.type !== 'mosaic' ? '' : big.has(i) ? ' is-big' : tall.test(s) ? ' is-tall' : '')).join('');
  return `<section class="m${m.tight ? ' m--tight' : ''}${wide ? ' m--wide' : ''}">${head}<div class="${cls}" style="${vars.join(';')}">${tiles}</div></section>`;
}

/* Before / after: the raw photo and the finished grade, registered to the same crop. A range input drives the wipe (mouse, touch, keys). */
function compareBlock(m) {
  return `<section class="m"><div class="m__head"><h3>${m.title}</h3>${m.note ? `<p>${m.note}</p>` : ''}</div><div class="cmps">${m.items.map(c => `
    <figure class="cmp rv"><div class="cmp__v"><img src="${c.after}" alt="${c.label}, finished art" loading="lazy" decoding="async" draggable="false"><img class="cmp__raw" src="${c.before}" alt="${c.label}, source photo" loading="lazy" decoding="async" draggable="false"><i class="cmp__line"></i><input type="range" min="0" max="100" value="50" aria-label="Compare source and finished art: ${c.label}" data-cursor="Drag"></div><figcaption><span>Source</span><span>Finished</span></figcaption></figure>`).join('')}</div></section>`;
}
function setupCompare(root) {
  $$('.cmp', root).forEach(c => {
    const r = $('input', c), v = $('.cmp__v', c);
    const set = x => { v.classList.add('is-live'); v.style.setProperty('--x', x + '%'); };
    r.addEventListener('input', () => set(r.value));
    v.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const b = v.getBoundingClientRect(); r.value = (e.clientX - b.left) / b.width * 100; set(r.value); });
  });
}

/* ---------- Case welcome (hero) ---------- */
function heroKind(p) {
  if (p.portal) return 'portal';
  if (p.cubes) return 'cubes';
  if (p.heroArt) return p.heroRing ? 'ring' : p.heroBlend ? 'blend' : p.heroBleed ? 'bleed' : p.heroMark ? 'mark' : 'cut';
  if (p.loop) return 'screen';
  if (p.thumbStack) return 'fan';
  return 'screen';
}
// real packaging artwork folded back into 3D boxes: every face is the printed side
const cubesHTML = p => `<div class="cb" role="img" aria-label="${p.name} display cubes"><i class="cb__floor"></i>${p.cubes.map((c, i) => `<div class="cb__c" style="--i:${i}"><div class="cb__b">${['front', 'right', 'back', 'left', 'top'].map(f => `<i class="cb__f is-${f}" style="background-image:url('${c}-${f}.webp')"></i>`).join('')}</div></div>`).join('')}</div>`;
function heroVisual(p, k) {
  if (k === 'cubes') return cubesHTML(p);
  if (k === 'portal') return `<div class="hx__portal">${portalHTML(p.portalImg)}</div>`;
  if (k === 'mark') return `<div class="hx__cut hx__mark" role="img" aria-label="${p.name} mark" style="-webkit-mask-image:url('${p.heroArt}');mask-image:url('${p.heroArt}')"></div>`;
  if (k === 'ring') return `<div class="hx__ped"><span class="hx__rise"><img src="${p.heroArt}" alt="${p.name} key visual" draggable="false"></span><i class="hx__ring"></i></div>`;
  if (k === 'blend') return `<img class="hx__blend" src="${p.heroArt}" alt="${p.name} key visual" draggable="false">`;
  if (k === 'bleed' || k === 'cut') return `<img class="hx__cut" src="${p.heroArt}" alt="${p.name} key visual" draggable="false">`;
  if (k === 'fan') return `<div class="hx__fan">${p.thumbStack.map((s, i) => `<img src="${s}" style="--i:${i - 1}" alt="" draggable="false">`).join('')}</div>`;
  const media = p.loop
    ? `<video src="${p.loop}" poster="${p.cover}" muted loop autoplay playsinline></video>`
    : `<img src="${sm(p.cover)}" alt="${p.name} cover" draggable="false">`;
  return `<div class="hx__screen">${media}</div>`;
}
const pad2 = n => String(n).padStart(2, '0');
function heroHTML(p, idx, total) {
  const k = heroKind(p);
  const ov = p.text[0];
  const words = p.name.split(' ').map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
  return `
  <section class="hx is-${k}${p.heroPodium ? ' is-podium' : ''}">
    <div class="wrap hx__grid">
      <div class="hx__copy">
        <p class="hx__idx"><span>${pad2(idx + 1)} / ${pad2(total)}</span><i></i><span>${CATS[p.cat]}</span></p>
        <h1 class="hx__title" id="caseTitle">${words}</h1>
        ${p.blurb ? `<p class="hx__lede">${p.blurb}</p>` : ''}
        ${ov ? `<div class="hx__ov"><h4>${ov[0]}</h4><p>${ov[1]}</p></div>` : ''}
        <div class="hx__facts">
          <div><span>Discipline</span><b>${p.tag}</b></div>
          ${p.link ? `<a class="hx__link" href="${p.link}" target="_blank" rel="noopener" data-cursor="Open">Behance <i>↗</i></a>` : ''}
        </div>
      </div>
      <div class="hx__vis">
        <i class="hx__glow"></i><i class="hx__orbit"><b></b></i>
        <div class="hx__stage">${heroVisual(p, k)}</div>
      </div>
    </div>
    <div class="wrap hx__scroll" aria-hidden="true"><i></i><span>Scroll to explore</span></div>
  </section>`;
}
let hxCleanup = null;
function setupHero() {
  if (hxCleanup) { hxCleanup(); hxCleanup = null; }
  const hx = $('.hx', caseBody);
  if (!hx) return;
  const stage = $('.hx__stage', hx), copy = $('.hx__copy', hx);
  requestAnimationFrame(() => setTimeout(() => hx.classList.add('is-in'), 80));
  if (reduced) { hxCleanup = null; return; }
  let mx = 0, my = 0, cx = 0, cy = 0, sy = -1, raf = 0, h = hx.offsetHeight || 1;
  const onMove = e => { const r = hx.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; };
  const onResize = () => { h = hx.offsetHeight || 1; };
  addEventListener('resize', onResize, { passive: true });
  const tick = () => {
    raf = requestAnimationFrame(tick);
    const ny = caseScroll.scrollTop;
    const dx = mx - cx, dy = my - cy;
    if (ny === sy && Math.abs(dx) < 0.0005 && Math.abs(dy) < 0.0005) return; // idle: no writes
    if (ny > h * 1.1 && sy > h * 1.1) { sy = ny; return; } // hero off-screen
    cx += dx * 0.07; cy += dy * 0.07; sy = ny;
    const k = Math.min(sy / h, 1);
    stage.style.transform = `translate3d(${(cx * 18).toFixed(2)}px, ${(cy * 12 + sy * 0.18).toFixed(2)}px, 0) rotateY(${(cx * 6).toFixed(3)}deg) rotateX(${(-cy * 4).toFixed(3)}deg)`;
    copy.style.transform = `translate3d(0, ${(sy * 0.08).toFixed(2)}px, 0)`;
    copy.style.opacity = (1 - k * 0.9).toFixed(3);
  };
  hx.addEventListener('pointermove', onMove);
  raf = requestAnimationFrame(tick);
  hxCleanup = () => { cancelAnimationFrame(raf); hx.removeEventListener('pointermove', onMove); removeEventListener('resize', onResize); };
}
let caseIO = null;
let casePre = null;
function setupCaseMotion() {
  if (caseIO) caseIO.disconnect();
  // native lazy-loading inside the overlay scroller starts far too late — fetch ~2.5 screens ahead ourselves
  if (casePre) casePre.disconnect();
  const lazy = $$('img[loading="lazy"]', caseBody);
  lazy.slice(0, 6).forEach(i => { i.loading = 'eager'; i.fetchPriority = 'high'; });
  casePre = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.loading = 'eager'; casePre.unobserve(e.target); } }), { root: $('#caseScroll'), rootMargin: '2500px 0px' });
  lazy.slice(6).forEach(i => casePre.observe(i));
  const els = $$('.rv, [data-auto]', caseBody);
  if (reduced) { els.forEach(e => e.classList.add('is-in')); return; }
  caseIO = new IntersectionObserver(entries => entries.forEach(en => {
    const el = en.target;
    if (el.tagName === 'VIDEO') { en.isIntersecting ? el.play().catch(() => {}) : el.pause(); return; }
    if (en.isIntersecting) { el.classList.add('is-in'); caseIO.unobserve(el); }
  }), { root: caseScroll, threshold: 0.01, rootMargin: '0px 0px 8% 0px' });
  // gentle stagger between siblings that reveal together
  const seen = new Map();
  els.forEach(e => {
    if (e.tagName !== 'VIDEO') { const n = seen.get(e.parentNode) || 0; seen.set(e.parentNode, n + 1); e.style.transitionDelay = `${Math.min(n % 6, 5) * 70}ms`; }
    caseIO.observe(e);
  });
}

/* Brand sheet: values, logos, colours, palette, patterns — built in HTML (mirrors the old site's Clemence page) */
function sheetBlock(m) {
  const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
  const sec = (t, body) => `<div class="bs__sec"><h3 class="bs__k rv">${t}</h3>${body}</div>`;
  const sw = ([n, c], big) => `<div class="bs__sw${big ? ' is-big' : ''} rv" style="background:${c};color:${lum(c) > .55 ? '#19375B' : '#FFF5F2'}"><b>${n}</b><span>${c}</span></div>`;
  let h = m.intro ? `<p class="bs__intro rv">${m.intro}</p>` : '';
  if (m.values) h += sec('Brand values', `<div class="bs__values rv"><img src="${m.values}" alt="${m.valuesAlt || 'Brand values'}" draggable="false"></div>`);
  if (m.logos) h += sec('Logo versions', `<div class="bs__logos">${m.logos.map(l => `<div class="bs__logo rv${l.bare ? ' is-bare' : ''}" style="background:${l.bg}"><img src="${l.src}" alt="${l.alt}" draggable="false"></div>`).join('')}</div>`);
  if (m.primary) h += sec('Primary colours', `<div class="bs__prim">${m.primary.map(c => `<figure class="bs__silk rv"><div><img src="${sm(c.img)}" alt="" draggable="false"></div><figcaption>${c.hex}</figcaption></figure>`).join('')}</div>`);
  if (m.palette) h += sec('Colour palette', `<div class="bs__pal"><div class="bs__pal-top">${m.palette.slice(0, 2).map(x => sw(x, true)).join('')}</div><div class="bs__pal-row">${m.palette.slice(2).map(x => sw(x)).join('')}</div></div>`);
  if (m.patterns) h += sec('Patterns', `<div class="bs__pats">${m.patterns.map(p => `<div class="bs__pat rv" style="background:${p.bg}"><img src="${p.src}" alt="Clemence pattern" draggable="false"></div>`).join('')}</div>`);
  return `<section class="m m--wide bs">${h}</section>`;
}function mediaBlock(m) {
  if (m.type === 'sheet') return sheetBlock(m);
  if (m.type === 'compare') return compareBlock(m);
  if (MODULES.has(m.type)) return moduleBlock(m);
  const title = m.title ? `<h3>${m.title}</h3>` : '';
  if (m.type === 'video') {
    const attrs = m.loop ? 'data-auto muted loop playsinline preload="none"' : 'controls playsinline preload="metadata"';
    return `<section class="cs__block">${title}<div class="cs__video"><video ${attrs} src="${m.src}"${m.poster ? ` poster="${m.poster}"` : ''}></video></div></section>`;
  }
  if (m.type === 'embed') {
    return `<section class="cs__block">${title}<div class="cs__embed"><iframe loading="lazy" src="${m.src}" title="${m.title || 'Video'}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe></div></section>`;
  }
  const ratio = m.ratio && m.ratio !== 'auto' ? `aspect-ratio:${m.ratio};` : '';
  const layout = m.layout || autoLayout(m);
  const n = m.items.length;
  const item = (src, i) => {
    let cls = 'cs__item' + (m.contain ? ' is-contain' : '');
    // editorial rhythm: one full-width image, then a pair — last odd one goes full width
    if (layout === 'editorial' && (i % 3 === 0 || (i === n - 1 && (i % 3) === 1))) cls += ' is-full';
    return `<button class="${cls}" style="${m.contain ? '' : ratio}" data-lb="${src}" data-cursor="Zoom"><img src="${sm(src)}" alt="${m.title || ''}" loading="lazy" decoding="async" draggable="false"></button>`;
  };
  const cols = m.cols || autoCols(m);
  const maxw = m.maxw || (m.ratio === '9/16' ? '980px' : '');
  return `<section class="cs__block">${title}<div class="g-${layout}" style="--cols:${cols}${m.h ? ';--h:' + m.h : ''}${maxw ? ';--maxw:' + maxw : ''}">${m.items.map(item).join('')}</div></section>`;
}
function autoLayout(m) {
  if (m.contain) return m.items.length === 2 ? 'pair' : 'editorial';
  if (['4/5', '9/16', '1/1'].includes(m.ratio)) return 'grid';
  return 'editorial';
}
function autoCols(m) {
  const n = m.items.length;
  if (m.ratio === '4/5' || m.ratio === '9/16') return n <= 5 ? n : 4;
  if (m.ratio === '1/1') return n % 3 === 0 ? 3 : 4;
  return 3;
}
function setupStrips(root) {
  $$('.g-strip', root).forEach(s => {
    let x0 = null, sl = 0, moved = false;
    s.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; x0 = e.clientX; sl = s.scrollLeft; moved = false; });
    addEventListener('pointermove', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 6) { moved = true; s.classList.add('is-drag'); }
      s.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => { x0 = null; setTimeout(() => s.classList.remove('is-drag'), 0); });
    s.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  });
}

const THEMES = window.THEMES || {};
function applyTheme(el, t, pre) {
  if (!t) return;
  el.style.setProperty(`--${pre}-bg`, t.bg);
  el.style.setProperty(`--${pre}-ink`, t.ink);
  el.style.setProperty(`--${pre}-accent`, t.accent);
  el.style.setProperty(`--${pre}-grad`, t.grad || 'none');
}
function nextBlock(n, idx) {
  const t = THEMES[n.id] || {};
  const name = n.name;
  const words = Array.from({ length: 4 }, (_, i) => i % 2 ? `<em>${name}</em>` : `<span${i === 2 ? ' class="o"' : ''}>${name}</span>`).join('<span>✳</span>');
  const total = PROJECTS.length;
  return `
  <button class="nx" data-next="${n.id}" data-cursor="Next" style="--n-bg:${t.bg};--n-ink:${t.ink};--n-accent:${t.accent};--n-tint:${n.tint}">
    <div class="wrap nx__top"><span><b>Next project</b></span><span class="nx__progress" style="--w:${((idx + 1) / total) * 100}%"><i></i></span><span>${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span></div>
    <div class="nx__stage">
      <div class="nx__marquee"><div class="nx__row">${words}<span>✳</span>${words}<span>✳</span></div></div>
      <div class="nx__card"${n.thumbTint ? ' style="background:' + n.thumbTint + '"' : ''}>${coverHTML(n)}</div>
    </div>
    <div class="wrap nx__foot"><span class="nx__tag">${n.tag}</span><span class="nx__go">View project <i>→</i></span></div>
  </button>`;
}

function openCase(id, push = true) {
  const p = byId[id];
  if (!p) return;
  const order = PROJECTS.map(x => x.id);
  const next = byId[order[(order.indexOf(id) + 1) % order.length]];
  caseCrumb.textContent = CATS[p.cat];
  const rest = p.text.slice(1);
  caseBody.innerHTML = `
    ${heroHTML(p, order.indexOf(id), order.length)}
    <div class="wrap">
      ${p.caseCover ? `<div class="cs__cover is-board rv"><img src="${sm(p.caseCover)}" alt="${p.name} cover" decoding="async"></div>` : ''}
      ${rest.length ? `<div class="cs__text${rest.length === 1 ? ' is-one' : ''}">${rest.map(([h, t]) => `<div><h4>${h}</h4><p>${t}</p></div>`).join('')}</div>` : '<div class="cs__gap"></div>'}
      ${p.media.map(mediaBlock).join('')}
      ${p.stat ? `<section class="cs__stat rv"><p class="cs__stat-k">Outcome</p><div class="cs__stat-n">${p.stat.n}</div><div class="cs__stat-b"><h4>${p.stat.label}</h4><p>${p.stat.text}</p></div></section>` : ''}
      ${p.quote ? `<blockquote class="cs__quote rv"><p>${p.quote}</p><cite>Art direction &amp; design by Romany Zaher</cite></blockquote>` : ''}
    </div>
    ${nextBlock(next, order.indexOf(next.id))}`;
  applyTheme(caseEl, THEMES[id], 'c');
  lbItems = $$('[data-lb]', caseBody);
  setupStrips(caseBody);
  setupCompare(caseBody);
  setupCaseMotion();
  setupHero();
  caseScroll.scrollTop = 0;
  caseEl.classList.add('is-open');
  caseEl.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  nav.classList.add('is-hidden');
  lenis && lenis.stop();
  $$('.cinema video, .slide video').forEach(v => v.pause());
  if (push) history.pushState({ case: id }, '', '#work/' + id);
  dispatchEvent(new CustomEvent('case:open', { detail: id }));
  document.title = `${p.name} — Romany Zaher`;
  if (hasGSAP && !reduced) {
    gsap.fromTo($$('.hx__title .w > span', caseBody), { yPercent: 105 }, { yPercent: 0, duration: 1.2, stagger: 0.08, ease: 'power4.out', delay: 0.3 });
    gsap.fromTo($$('.hx__idx, .hx__lede, .hx__ov, .hx__facts', caseBody), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.08, ease: 'power3.out', delay: 0.55 });
  }
  setTimeout(() => $('#caseClose').focus({ preventScroll: true }), 400);
}

function closeCase(push = true) {
  if (!caseEl.classList.contains('is-open')) return;
  if (hxCleanup) { hxCleanup(); hxCleanup = null; }
  caseEl.classList.remove('is-open');
  dispatchEvent(new CustomEvent('case:close'));
  caseEl.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
  nav.classList.remove('is-hidden');
  lenis && lenis.start();
  $$('video, iframe', caseBody).forEach(m => { if (m.pause) m.pause(); });
  setTimeout(() => { if (!caseEl.classList.contains('is-open')) caseBody.innerHTML = ''; }, 900);
  if (push) history.pushState(null, '', '#work');
  document.title = 'Romany Zaher — Multimedia Designer';
  renderFlow();
}

$('#caseClose').addEventListener('click', () => closeCase());
$('#caseX').addEventListener('click', () => closeCase());
caseBody.addEventListener('click', e => {
  const n = e.target.closest('[data-next]');
  if (n) {
    const id = n.dataset.next;
    caseBody.classList.add('is-swapping');
    applyTheme(caseEl, THEMES[id], 'c');
    const smoothTop = () => new Promise(r => {
      caseScroll.scrollTo({ top: 0, behavior: 'auto' });
      setTimeout(r, 50);
    });
    setTimeout(async () => {
      await smoothTop();
      openCase(id, false);
      history.replaceState({ case: id }, '', '#work/' + id);
      requestAnimationFrame(() => caseBody.classList.remove('is-swapping'));
    }, 450);
    return;
  }
  const it = e.target.closest('[data-lb]');
  if (it) openLightbox(lbItems.indexOf(it));
});
addEventListener('popstate', route);
function route() {
  const m = location.hash.match(/^#work\/([\w-]+)/);
  if (m && byId[m[1]]) openCase(m[1], false); else closeCase(false);
}

/* ---------------- Lightbox ---------------- */
const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCount = $('#lbCount');
function showLb() {
  const it = lbItems[lbIndex];
  lbImg.src = it.dataset.lb;
  lbImg.alt = $('img', it).alt;
  lbCount.textContent = `${lbIndex + 1} / ${lbItems.length}`;
}
function openLightbox(i) { lbIndex = i; showLb(); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); }
function closeLightbox() { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); }
const lbStep = d => { lbIndex = (lbIndex + d + lbItems.length) % lbItems.length; showLb(); };
$('#lbClose').addEventListener('click', closeLightbox);
$('#lbPrev').addEventListener('click', () => lbStep(-1));
$('#lbNext').addEventListener('click', () => lbStep(1));
lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
addEventListener('keydown', e => {
  if (lb.classList.contains('is-open')) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') lbStep(1);
    if (e.key === 'ArrowLeft') lbStep(-1);
    return;
  }
  if (e.key === 'Escape' && caseEl.classList.contains('is-open')) closeCase();
});

/* ---------------- Copy email ---------------- */
$('#copyMail').addEventListener('click', async () => {
  const hint = $('#copyHint');
  try { await navigator.clipboard.writeText('romanyzaher950@gmail.com'); hint.textContent = 'Copied ✓'; }
  catch { location.href = 'mailto:romanyzaher950@gmail.com'; }
  setTimeout(() => { hint.textContent = 'Click to copy'; }, 2200);
});

/* ---------------- Reveals & counters ---------------- */
function counters() {
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count;
    if (!hasGSAP || reduced) { el.textContent = end; return; }
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } })
    });
  });
}
function reveals() {
  if (!hasGSAP || reduced) return;
  const sel = '.journey .eyebrow, .journey .display, .work__head > *, .flow, .flow__meta, .index .eyebrow, .index__list li, .cinema__head > *, .cinema__feature, .cinema__tile, .toolkit__intro > *, .toolkit__label, .toolkit li, .services .eyebrow, .services .display, .svc__row, .about__photo, .about__copy > *, .stats > div, .cv__h, .cv__item, .chips li, .contact .eyebrow, .contact__mail, .contact__links .btn';
  const els = $$(sel);
  gsap.set(els, { y: 50, opacity: 0 });
  ScrollTrigger.batch(els, {
    start: 'top 92%', once: true,
    onEnter: batch => gsap.to(batch, { y: 0, opacity: 1, duration: 1.1, stagger: 0.06, ease: 'power4.out', overwrite: true })
  });
  // headline line reveal for contact
  gsap.from('.contact__title > *', { yPercent: 40, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'power4.out', scrollTrigger: { trigger: '.contact__title', start: 'top 85%' } });
  // cinema parallax zoom
  gsap.fromTo('.cinema__feature video', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.cinema__feature', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.about__cut', { yPercent: 4 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about__photo', start: 'top bottom', end: 'bottom top', scrub: true } });
}

/* ---------------- Loader / intro ---------------- */
function runIntro() {
  const loader = $('.loader'), count = $('#count'), orbit = $('#ldOrbit');
  let spinTick = null;
  const done = () => {
    if (spinTick) gsap.ticker.remove(spinTick);
    document.body.classList.remove('is-loading');
    loader.remove();
    gsap.set && hasGSAP && gsap.set('.portrait', { clearProps: 'zIndex' });
    hasGSAP && ScrollTrigger.refresh();
    route();
  };
  if (!hasGSAP || reduced) { done(); return; }

  // one continuous ribbon of work riding a 3D path: rises from bottom-left, sweeps right past the camera, then streams away up-right
  const mobI = innerWidth < 700, NI = 22;
  const order = mobI ? [0,2,5,8,11,13,16,18,1,4,6,9,12,14,19,20] : [...Array(NI).keys()];
  const cards = order.map(n => { const d = document.createElement('div'); d.className = 'ld__card'; d.innerHTML = `<img src="art/loader/r${String(n).padStart(2, '0')}.webp" alt="" decoding="async">`; orbit.appendChild(d); return d; });
  const N = cards.length, st = { head: 0 };
  // control points: x,y as fraction of the viewport (from centre), z in px (camera at +PERSP)
  const CP = mobI
    ? [[-1.1,.5,-250],[-.6,.16,-450],[0,-.02,-560],[.65,-.04,-420],[.85,0,0],[.35,.02,330],[-.35,.02,330],[-.9,.02,-40],[-1.05,.03,-380],[-.6,-.12,-520],[.1,-.26,-520],[.8,-.38,-520],[1.7,-.55,-520]]
    : [[-.8,.75,-300],[-.38,.24,-750],[.05,.03,-950],[.46,-.02,-700],[.6,0,20],[.26,.02,430],[-.26,.02,430],[-.66,.02,-60],[-.8,.04,-700],[-.45,-.12,-950],[.05,-.29,-950],[.6,-.47,-950],[1.35,-.72,-950]];
  const PERSP = mobI ? 800 : 1000;
  let W, H, CW, GAP, LUT, LEN, TLEN, TT;
  const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
  const build = () => {
    W = innerWidth; H = innerHeight;
    CW = Math.round(mobI ? W * 0.46 : Math.max(180, Math.min(W * 0.17, 260)));
    GAP = CW + Math.max(3, CW * 0.018);
    orbit.style.setProperty('--cw', CW + 'px'); orbit.parentNode.style.perspective = PERSP + 'px';
    const P = CP.map(([x, y, z]) => [x * W, y * H, z]); const pts = [];
    for (let k = 0; k < P.length - 1; k++) {
      const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(P.length - 1, k + 2)];
      for (let q = 0; q < 60; q++) { const t = q / 60; pts.push([0, 1, 2].map(c => cr(p0[c], p1[c], p2[c], p3[c], t))); }
    }
    pts.push(P[P.length - 1]);
    let acc = 0; LUT = pts.map((p, i) => { if (i) acc += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]); return [acc, p]; });
    LEN = acc; TLEN = LEN + GAP * N;
    // "time" table: slow the ribbon down while it is close to the camera (like the reference)
    TT = []; let tt = 0;
    for (let h = 0; h <= TLEN; h += 40) { const m = at(h - GAP * N * 0.5); const near = m ? Math.max(0, m[2]) / (PERSP * 0.45) : 0; tt += 40 * (1 + 1.4 * Math.min(1, near)); TT.push([h, tt]); }
  };
  const at = s => {
    if (s < 0 || s > LEN) return null;
    let lo = 0, hi = LUT.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (LUT[m][0] < s) lo = m; else hi = m; }
    const [s0, a] = LUT[lo], [s1, b] = LUT[hi], f = (s - s0) / ((s1 - s0) || 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  };
  const headAt = p => { const T = TT[TT.length - 1][1] * p; let lo = 0, hi = TT.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TT[m][1] < T) lo = m; else hi = m; } const [h0, t0] = TT[lo], [h1, t1] = TT[hi]; return h0 + (h1 - h0) * ((T - t0) / ((t1 - t0) || 1)); };
  build(); addEventListener('resize', build);
  let last = performance.now();
  spinTick = () => {
    const head = headAt(st.head);
    for (let i = 0; i < N; i++) {
      const s = head - i * GAP, c = cards[i], p = at(s), q = p && (at(s + 6) || p), r = p && (at(s - 6) || p);
      if (!p) { c.style.visibility = 'hidden'; continue; }
      let tx = q[0] - r[0], ty = q[1] - r[1], tz = q[2] - r[2];
      if (tx < 0) { tx = -tx; ty = -ty; tz = -tz; } // keep the face towards the camera
      const yaw = Math.atan2(-tz, tx) * 57.2958, roll = Math.atan2(ty, Math.hypot(tx, tz)) * 57.2958;
      c.style.visibility = 'visible';
      c.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,${p[2].toFixed(1)}px) rotateY(${yaw.toFixed(2)}deg) rotateZ(${roll.toFixed(2)}deg)`;
      c.style.zIndex = Math.round(4000 + p[2]);
      const edge = Math.min(1, s / 260, (LEN - s) / 120);
      c.style.opacity = Math.max(0, edge).toFixed(3);
    }
  };
  gsap.ticker.add(spinTick);

  const o = { v: 0 }, imgReady = Promise.race([Promise.all(cards.map(c => c.firstChild.decode().catch(() => {}))), new Promise(r => setTimeout(r, 500))]);
  const paint = () => { count.textContent = Math.round(o.v); };
  const RIB = mobI ? 4 : 4.6;
  const tl = gsap.timeline({ paused: true, onComplete: done });
  tl.from('.ld__core', { y: 18, opacity: 0, duration: 0.7, ease: 'expo.out' }, 0)
    .to(st, { head: 1, duration: RIB, ease: 'sine.inOut' }, 0)
    .to(o, { v: 100, duration: RIB * 0.52, ease: 'power2.inOut', onUpdate: paint }, 0.05)
    .to('.ld__core, .ld__foot', { opacity: 0, filter: 'blur(8px)', duration: 0.5, ease: 'power2.in' }, RIB * 0.56)
    .to(loader, { backgroundColor: 'rgba(239,236,230,0)', duration: 0.7, ease: 'power2.inOut' }, RIB * 0.6)
    .set(loader, { pointerEvents: 'none' }, RIB * 0.6)
    .set('.portrait', { zIndex: 1001 }, RIB * 0.6)
    .from('.portrait', { yPercent: 70, duration: 1.4, ease: 'expo.out' }, RIB * 0.6)
    .from('.hero__title .line > span', { yPercent: 110, duration: 1.2, stagger: 0.1, ease: 'expo.out' }, '<0.1')
    .from('.hero__intro .eyebrow, .hero__lede, .hero__actions', { y: 24, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out' }, '<0.25')
    .fromTo(hero, { enter: 0 }, { enter: 1, duration: 1.6, ease: 'expo.out' }, '<0.1')
    .add(playHero, '<')
    .from('.nav > *', { y: -30, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', clearProps: 'opacity,transform,translate,rotate,scale' }, '<0.2')
    .from('.hero__foot', { opacity: 0, duration: 1 }, '<');  imgReady.then(() => { last = performance.now(); tl.play(); });
}

counters();
reveals();
const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
Promise.race([fontsReady, new Promise(r => setTimeout(r, 1500))]).then(runIntro);
addEventListener('load', () => hasGSAP && ScrollTrigger.refresh());
onScrollNav();
})();
