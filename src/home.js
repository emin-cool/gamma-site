import AOS from 'aos';
import { initCommon, reducedMotion, t, applyI18n } from './common.js';
import { initTraffic } from './traffic.js';
import { squads, captain, photo, allMembers } from './data/team.js';
import { gsap } from 'gsap';
import { initScrollFx, setWords } from './fx.js';
import { initFeeds } from './feed.js';

initCommon();
const root = document.documentElement;
const vh = () => window.innerHeight;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

/* --- Ekip önizlemesi --- */
const squadList = $('[data-squads]');
squadList.innerHTML = `
  <li class="squad squad--captain" data-slide="-1">
    <img class="squad__face" src="${photo(captain)}" alt="" width="64" height="64" loading="lazy">
    <div><h3>${captain.name}</h3><p>${t(captain.role)}, ${t(captain.dept)}</p></div>
  </li>` + squads.map((s) => {
  const members = allMembers(s);
  const leads = members.filter((m) => m.lead);
  return `<li class="squad" data-slide="${squads.indexOf(s) % 2 ? -1 : 1}">
    <div class="squad__faces">${leads.map((m) => `<img src="${photo(m)}" alt="" width="52" height="52" loading="lazy">`).join('')}</div>
    <h3>${s.name}</h3>
    <p>${s.focus}</p>
    <p class="squad__count">${members.length} ${t('üye')}</p>
  </li>`;
}).join('');

applyI18n(squadList);
AOS.refreshHard();

document.querySelectorAll('.project__media img').forEach((img) => (img.dataset.parallax = '0.08'));
initScrollFx();

/* --- Yükleniyor ekranı: gerçek yüklemeye bağlı, irtifa 0'dan 1.000 m'ye --- */
const loaderEl = $('.loader');
const loaderSkip = root.classList.contains('skip-loader');
const loadTasks = [];
let loadDone = 0, shown = 0, loaderFinished = false;
const loadStart = performance.now();
function track(p) { loadTasks.push(p); Promise.resolve(p).catch(() => {}).then(() => { loadDone++; }); return p; }
track(document.fonts ? document.fonts.ready : null);
const heroImg = $('[data-hero-photo]');
if (heroImg && heroImg.offsetParent !== null && !heroImg.complete) track(new Promise((r) => { heroImg.addEventListener('load', r, { once: true }); heroImg.addEventListener('error', r, { once: true }); }));
let stageReady; const stagePromise = new Promise((r) => { stageReady = r; });
function finishLoader() {
  if (loaderFinished) return;
  loaderFinished = true;
  try { sessionStorage.setItem('gamma-loaded', '1'); } catch {}
  root.classList.add('is-loaded');
  playHeroIntro();
  setTimeout(() => loaderEl?.remove(), 1200);
}
if (!loaderEl || loaderSkip) { loaderEl?.remove(); requestAnimationFrame(() => playHeroIntro()); loaderFinished = true; }
else {
  const bar = $('[data-loader-bar]'), alt = $('[data-loader-alt]');
  let last = performance.now();
  const tick = () => {
    if (loaderFinished) return;
    const now = performance.now(), dt = Math.min(250, now - last); last = now;
    const target = loadTasks.length ? loadDone / loadTasks.length : 1;
    const t = now - loadStart;
    // Zamana bağlı yumuşak ilerleme: yavaş cihazda da ~0,3 sn'de hedefe yetişir
    shown += (target - shown) * (reducedMotion ? 1 : 1 - Math.exp(-dt / 110));
    if (target < 1) shown = Math.max(shown, Math.min(0.85, t / 5000));
    bar.style.transform = `scaleX(${shown.toFixed(3)})`;
    alt.textContent = Math.round(shown * 1000).toLocaleString('tr-TR');
    if ((target >= 1 && shown > 0.99 && t > 900) || t > 5000) {
      bar.style.transform = 'scaleX(1)'; alt.textContent = '1.000';
      setTimeout(finishLoader, 180);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* --- Hero girişi --- */
function playHeroIntro() {
if (!reducedMotion) {
  gsap.from('.hero__itu, .hero__gamma', { yPercent: 110, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.15 });
  gsap.from('.hero__badge, .hero__lede, .hero__actions, .hero__news', { y: 18, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.55 });
  gsap.from('.hero__cue', { opacity: 0, duration: 1, delay: 1.2 });
  gsap.from('.hero__photo', { opacity: 0, scale: 1.12, duration: 1.8, ease: 'power2.out' });
}
}

/* --- Kaydırmaya bağlı arayüz --- */
const sections = Object.fromEntries(['hero', 'about', 'arge', 'vision', 'achievements', 'projects', 'team'].map((id) => [id, document.getElementById(id)]));
function progress(el) {
  const top = el.getBoundingClientRect().top;
  return clamp(-top / Math.max(1, el.offsetHeight - vh()));
}
const steps = $$('[data-step]');
const statements = $$('[data-statement]');
const statementsWrap = $('.statements');
const argeWords = $$('.step[data-step="0"] [data-words]');
const visionWords = $$('.statement [data-words]');
const systemsItems = $$('.systems li');
const drifts = Object.fromEntries($$('[data-drift]').map((d) => [d.dataset.drift, d]));
const argePanel = $('.panel--steps');
const waypoints = $$('.waypoint');
const routePath = $('.route__path path');
routePath.setAttribute('pathLength', '1');
const altEl = $('[data-alt]');
const altFill = $('[data-alt-fill]');
const bar = $('[data-progress]');
const stops = $$('.altimeter__stops a');
const fmt = new Intl.NumberFormat('tr-TR');
let lastAlt = -1;

const feedUpdate = !reducedMotion ? initFeeds() : null;

/* --- Tuşlar bölümün bitmiş haline götürür --- */
const DONE = { about: 0.15, arge: 0.8, vision: 0.62, achievements: 0.94 };
window.__sectionTarget = (id) => {
  const el = sections[id];
  if (!el || root.classList.contains('no-3d')) return null;
  const top = el.getBoundingClientRect().top + window.scrollY;
  if (id === 'projects') {
    // Üç proje kartı tek ekranda: başlık menünün hemen altına gelsin
    const h = el.querySelector('h2');
    return h.getBoundingClientRect().top + window.scrollY - 110;
  }
  if (!(id in DONE)) return null;
  return top + DONE[id] * Math.max(0, el.offsetHeight - vh());
};
if (location.hash && sections[location.hash.slice(1)]) {
  // Görseller ve yazı tipleri yüklenince sayfa boyu değişebilir: bir kez daha düzelt
  const go = () => window.__jumpTo?.(sections[location.hash.slice(1)]);
  window.addEventListener('load', () => { setTimeout(go, 400); setTimeout(go, 1300); });
}

const footEl = $('footer');
const heroPhoto = $('[data-hero-photo]');
const mobileHero = window.matchMedia('(max-width: 720px)').matches;

function updateUI() {
  if (mobileHero) {
    // Mobil açılış fotoğrafla: kaydırınca fotoğraf yavaşça yukarı kayıp büyür
    const k = clamp(window.scrollY / vh());
    if (heroPhoto) heroPhoto.style.transform = `translate3d(0, ${(k * vh() * 0.35).toFixed(1)}px, 0) scale(${(1.04 + k * 0.08).toFixed(3)})`;
  }
  if (feedUpdate) feedUpdate();
  else updateChapters();
  const rp = clamp((progress(sections.achievements) - 0.08) / 0.8);
  routePath.style.strokeDashoffset = (1 - rp).toFixed(4);
  if (drifts.route) drifts.route.style.transform = `translate3d(${(-progress(sections.achievements) * 55).toFixed(2)}%, 0, 0)`;
  if (drifts.arge) drifts.arge.style.transform = `translate3d(${(-progress(sections.arge) * 60).toFixed(2)}%, 0, 0)`;
  if (drifts.vision) drifts.vision.style.transform = `translate3d(${(-10 - progress(sections.vision) * 55).toFixed(2)}%, 0, 0)`;
  updateMeters();
  // Altbilgiye gelince sağdaki irtifa rotası çekilir, içeriğin üstüne binmez
  if (footEl) root.classList.toggle('at-footer', footEl.getBoundingClientRect().top < vh() * 0.92);
}

function updateChapters() {
  const ap = progress(sections.arge);
  const step = ap > 0.3 ? 1 : 0;
  steps.forEach((s, i) => s.classList.toggle('is-active', i === step));
  // Kaydırdıkça: metin kelime kelime aydınlanır, sistemler sırayla kayarak gelir, dev yazı yana akar
  argeWords.forEach((el, i) => setWords(el, (ap - 0.02 - i * 0.1) / 0.16));
  systemsItems.forEach((li, i) => {
    const k = clamp((ap - 0.36 - i * 0.09) / 0.12);
    li.style.opacity = (0.08 + 0.92 * k).toFixed(3);
    li.style.transform = `translate3d(${((1 - k) * -34).toFixed(1)}px, 0, 0)`;
  });
  if (argePanel) argePanel.style.transform = `translate3d(0, ${(-ap * 30).toFixed(1)}px, 0)`;

  const vp = progress(sections.vision);
  statements.forEach((st, i) => {
    const k = clamp((vp - 0.12 - i * 0.14) / 0.16);
    st.style.opacity = k.toFixed(3);
    st.style.transform = `translateY(${((1 - k) * 24).toFixed(1)}px)`;
  });
  statementsWrap.style.opacity = clamp((vp - 0.08) / 0.12).toFixed(3);
  visionWords.forEach((el, i) => setWords(el, (vp - 0.18 - i * 0.14) / 0.3));
  statementsWrap.style.transform = `translate3d(0, ${((0.55 - vp) * 50).toFixed(1)}px, 0)`;

  const rp = clamp((progress(sections.achievements) - 0.08) / 0.8);
  waypoints.forEach((w, i) => w.classList.toggle('is-reached', rp >= (i + 0.15) / waypoints.length));
}

function updateMeters() {

  const doc = document.documentElement.scrollHeight - vh();
  const p = clamp(window.scrollY / Math.max(1, doc));
  const alt = Math.round((p * 1240) / 10) * 10;
  if (alt !== lastAlt) { altEl.textContent = fmt.format(alt); lastAlt = alt; }
  altFill.style.transform = `scaleY(${p.toFixed(4)})`;
  bar.style.transform = `scaleX(${p.toFixed(4)})`;

  let current = 0;
  Object.values(sections).forEach((el, i) => { if (el.getBoundingClientRect().top < vh() * 0.5) current = i; });
  stops.forEach((a, i) => a.toggleAttribute('aria-current', i === current));
}

/* --- Etiketler (patlatılmış görünüm) --- */
const callouts = $$('.callout');
const lineSvg = $('.callout-lines');
const lines = callouts.map(() => {
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  lineSvg.appendChild(l);
  return l;
});
const flash = $('.flash');

function updateCallouts(s, { anchors, center, mobile }) {
  const vis = s.i < 0.05 ? clamp((s.e - 0.8) / 0.2) : 0;
  root.style.setProperty('--callouts', vis.toFixed(3));
  if (vis <= 0) return;
  callouts.forEach((c, n) => {
    const a = anchors[c.dataset.anchor];
    let [dx, dy] = c.dataset.dir.split(',').map(Number);
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const reach = mobile ? 0 : 64;
    const lx = a.x + dx * reach, ly = a.y + dy * reach - (mobile ? 0 : 10);
    c.style.transform = `translate(${a.x}px, ${a.y}px)`;
    c.style.setProperty('--lx', `${lx - a.x}px`);
    c.style.setProperty('--ly', `${ly - a.y}px`);
    c.classList.toggle('is-left', dx < 0);
    const l = lines[n];
    l.setAttribute('x1', a.x); l.setAttribute('y1', a.y);
    l.setAttribute('x2', lx); l.setAttribute('y2', ly);
  });
}

function onFrame(s, info) {
  flash.style.opacity = s.fl.toFixed(3);
  root.style.setProperty('--inside', s.i.toFixed(3));
  updateCallouts(s, info);
}

/* --- 3D sahne (yoksa fotoğraflı yedek) --- */
function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { return false; }
}

const loop = () => { updateUI(); requestAnimationFrame(loop); };
requestAnimationFrame(loop);

track(stagePromise);
if (reducedMotion || !webglOK() || mobileHero) {
  // Mobilde 3D uçak yok: sayfa eski sitedeki gibi bölüm bölüm akar
  root.classList.add('no-3d');
  stageReady();
} else {
  const lite = window.innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4;
  import('./scene/stage.js').then(({ createStage }) => {
    createStage({ canvas: $('.stage'), lite, onFrame });
    root.classList.add('has-3d');
    requestAnimationFrame(() => requestAnimationFrame(stageReady));
  }).catch((err) => {
    console.error(err);
    root.classList.add('no-3d');
    stageReady();
  });
  initTraffic({ hero: sections.hero, layer: $('.traffic') });
}
