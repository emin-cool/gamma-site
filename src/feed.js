/*
 * Mobil akış: AR-GE, Vizyon ve Başarılar mobilde sabitlenmez; yazı normal sayfa gibi
 * kutusuz, parmakla birebir akar. Uçak arkadaki sabit tuvalde uçmaya devam eder.
 * Tek efekt: yazı uçağın bölgesine (ekranın üstüne) yaklaşınca söner, alttan girerken
 * kelimeleri aydınlanır. Hiçbir şey konum değiştirmez, kaydırma hızı bozulmaz.
 */
import { setWords } from './fx.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function initFeeds() {
  const mq = window.matchMedia('(max-width: 720px)');
  if (!mq.matches) return null;
  mq.addEventListener('change', () => location.reload());
  document.documentElement.classList.add('feed-mode');

  const sel = [
    '#about h2, #about p, #about .facts div',
    '#arge h2, #arge h3, #arge .step > p, #arge .systems li',
    '#vision .statement h3, #vision .statement p',
    '#ach-title, .route__intro, .waypoint, .route__note',
  ].join(', ');
  const items = [...document.querySelectorAll(sel)];
  const words = items.map((el) => (el.matches('[data-words="manual"]') ? el : null));

  return function update() {
    const vh = window.innerHeight;
    items.forEach((el, n) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const c = r.top + Math.min(r.height, 80) * 0.5;
      // Uçağın bulunduğu üst bölgeye girince sön
      // Alttan girerken bulanıktan netleşir, uçağın bölgesine yaklaşınca söner
      const enter = clamp((vh * 1.0 - r.top) / (vh * 0.22));
      const leave = clamp((c - vh * 0.34) / (vh * 0.12));
      el.style.opacity = Math.min(leave, 0.25 + 0.75 * enter).toFixed(3);
      el.style.filter = enter < 1 ? `blur(${((1 - enter) * 6).toFixed(1)}px)` : '';
      if (words[n]) setWords(words[n], (vh * 0.98 - r.top) / (r.height * 0.6 + vh * 0.15));
      if (el.classList.contains('waypoint')) el.classList.toggle('is-reached', r.top < vh * 0.82);
    });
  };
}
