import { t, lang } from './i18n.js';
/*
 * Hero'daki uçak trafiği + GAMMA kilitlenme sürprizi.
 * Her uçuş için rastgele rota üretilir; burun daima gidiş yönüne bakar.
 * Ara sıra (ya da bir uçağa tıklayınca) GAMMA uçağı hedefin arkasına geçer ve
 * Savaşan İHA'daki kural gibi 4 saniye kilitlenir.
 */
const MAX_ACTIVE = 5;
const LOCK_MS = 4000;
const NS = 'http://www.w3.org/2000/svg';

export function initTraffic({ hero, layer }) {
  if (!hero || !layer) return;
  const lockEl = layer.querySelector('[data-lock]');
  const label = layer.querySelector('[data-lock-label]');
  const hunter = layer.querySelector('[data-hunter]');
  const planes = new Set();
  let visible = true;
  let lock = null;

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    layer.classList.toggle('is-off', !visible);
  }, { threshold: 0.15 }).observe(hero);

  function launch() {
    if (!visible || planes.size >= MAX_ACTIVE || document.hidden) return;
    const w = window.innerWidth, h = window.innerHeight;
    const pad = 60;
    // Soldan sağa ya da sağdan sola, hafif eğimli rotalar
    const ltr = Math.random() > 0.5;
    const y0 = h * (0.08 + Math.random() * 0.6);
    const y1 = Math.min(h * 0.85, Math.max(h * 0.05, y0 + (Math.random() - 0.5) * h * 0.5));
    const from = { x: ltr ? -pad : w + pad, y: y0 };
    const to = { x: ltr ? w + pad : -pad, y: y1 };
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const size = 16 + Math.random() * 18;
    const depth = size / 34;
    const dur = (Math.hypot(to.x - from.x, to.y - from.y) / (60 + depth * 70)) * 1000;

    const el = document.createElementNS(NS, 'svg');
    el.setAttribute('viewBox', '0 0 40 40');
    el.classList.add('traffic__plane');
    el.style.width = el.style.height = `${size}px`;
    el.style.opacity = (0.28 + depth * 0.45).toFixed(2);
    const use = document.createElementNS(NS, 'use');
    use.setAttribute('href', '#plane-silhouette');
    el.appendChild(use);
    el.dataset.angle = angle;
    layer.appendChild(el);
    const deg = (angle * 180) / Math.PI;
    const anim = el.animate([
      { transform: `translate(${from.x}px, ${from.y}px) rotate(${deg}deg)` },
      { transform: `translate(${to.x}px, ${to.y}px) rotate(${deg}deg)` },
    ], { duration: dur, easing: 'linear' });
    const plane = { el, anim, angle, end: performance.now() + dur };
    planes.add(plane);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); startLock(plane); });
    anim.onfinish = () => {
      planes.delete(plane);
      el.remove();
      if (lock?.target === plane) endLock(false);
    };
  }

  function schedule() {
    launch();
    setTimeout(schedule, 1400 + Math.random() * 3200);
  }

  function centerOf(plane) {
    const r = plane.el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width };
  }

  function startLock(plane) {
    if (lock || performance.now() > plane.end - LOCK_MS - 400) return;
    lock = { target: plane, t0: performance.now() };
    layer.classList.add('is-locking');
    requestAnimationFrame(track);
  }

  function endLock(success) {
    if (!lock) return;
    lockEl.classList.toggle('is-locked', success);
    label.textContent = t(success ? 'Kilitlendi' : 'Hedef kayboldu');
    const done = lock;
    lock = null;
    setTimeout(() => {
      if (lock) return;
      layer.classList.remove('is-locking');
      lockEl.classList.remove('is-locked');
    }, success ? 1100 : 500);
    return done;
  }

  function track(now) {
    if (!lock) return;
    const c = centerOf(lock.target);
    const box = Math.max(46, c.size * 2.2);
    lockEl.style.transform = `translate(${c.x - box / 2}px, ${c.y - box / 2}px)`;
    lockEl.style.width = lockEl.style.height = `${box}px`;
    const a = lock.target.angle;
    const lag = 64 + c.size;
    const enter = Math.min(1, (now - lock.t0) / 700);
    const hx = c.x - Math.cos(a) * lag * (2.4 - enter * 1.4);
    const hy = c.y - Math.sin(a) * lag * (2.4 - enter * 1.4);
    hunter.style.transform = `translate(${hx - 15}px, ${hy - 15}px) rotate(${(a * 180) / Math.PI}deg)`;
    const left = Math.max(0, LOCK_MS - (now - lock.t0));
    label.textContent = lang === 'en' ? `Lock ${(left / 1000).toFixed(1)} s` : `Kilit ${(left / 1000).toFixed(1).replace('.', ',')} sn`;
    if (left <= 0) { endLock(true); return; }
    if (c.x < -20 || c.x > window.innerWidth + 20) { endLock(false); return; }
    requestAnimationFrame(track);
  }

  // Kendiliğinden kilitlenme: ekranın ortalarındaki bir uçağı seçer.
  function autoLock() {
    if (visible && !lock) {
      const now = performance.now();
      const pick = [...planes].find((p) => {
        const c = centerOf(p);
        return p.end - now > LOCK_MS + 800 && c.x > innerWidth * 0.1 && c.x < innerWidth * 0.6;
      });
      if (pick) startLock(pick);
    }
    setTimeout(autoLock, 9000 + Math.random() * 7000);
  }

  schedule();
  setTimeout(autoLock, 5000);
}
