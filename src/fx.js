/*
 * Kaydırma hissi veren efektler (ana sayfa ve alt sayfalar ortak):
 *  [data-words]          paragraf kaydırdıkça kelime kelime aydınlanır
 *  [data-words="manual"] aynısı, ama ilerlemeyi çağıran kod verir (sticky bölümler)
 *  [data-parallax="0.12"] görsel, sayfadan farklı hızda kayar
 *  [data-rise]           başlık kaydırmaya bağlı olarak aşağıdan yükselir
 *  [data-slide="1|-1"]   kart kaydırdıkça yandan kayarak yerine oturur
 */
import { reducedMotion } from './common.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function splitWords(el) {
  if (el.dataset.split) return el;
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'w';
    s.style.setProperty('--i', i);
    s.textContent = w;
    el.append(s, ' ');
  });
  el.style.setProperty('--n', words.length);
  el.dataset.split = '1';
  return el;
}

export const setWords = (el, p) => el.style.setProperty('--p', clamp(p).toFixed(3));

export function initScrollFx(root = document) {
  if (reducedMotion) {
    root.querySelectorAll('[data-words]').forEach((el) => el.style.setProperty('--p', 1));
    return;
  }
  // Soluk başlayıp kelime kelime aydınlanan yazı kaldırıldı: metin baştan tam okunur
  root.querySelectorAll('[data-words]').forEach((el) => el.style.setProperty('--p', 1));
  const words = [];
  const parallax = [...root.querySelectorAll('[data-parallax]')];
  const rise = [...root.querySelectorAll('[data-rise]')];
  const slide = [...root.querySelectorAll('[data-slide]')];

  const tick = () => {
    const vh = window.innerHeight;
    for (const el of words) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      setWords(el, (vh * 0.92 - r.top) / (vh * 0.5 + r.height * 0.6));
    }
    for (const el of parallax) {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      const k = Number(el.dataset.parallax) || 0.1;
      el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -k).toFixed(1)}px, 0) scale(${1 + k * 1.4})`;
    }
    for (const el of rise) {
      const r = el.getBoundingClientRect();
      if (r.top > vh + 80 || r.bottom < -80) continue;
      const p = clamp((vh - r.top) / (vh * 0.45));
      el.style.transform = `translate3d(0, ${((1 - p) * 46).toFixed(1)}px, 0)`;
      el.style.opacity = (0.15 + 0.85 * p).toFixed(3);
    }
    for (const el of slide) {
      const r = el.getBoundingClientRect();
      if (r.top > vh + 80 || r.bottom < -80) continue;
      const p = clamp((vh - r.top) / (vh * 0.55));
      const dir = Number(el.dataset.slide) || 1;
      el.style.transform = `translate3d(${((1 - p) * 70 * dir).toFixed(1)}px, ${((1 - p) * 30).toFixed(1)}px, 0) rotate(${((1 - p) * 1.5 * dir).toFixed(2)}deg)`;
      el.style.opacity = (0.1 + 0.9 * p).toFixed(3);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
