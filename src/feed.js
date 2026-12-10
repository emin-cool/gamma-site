/*
 * Mobil akış: 3D uçak yok. Bölümler eski sitedeki gibi alt alta, ama her blok ekrana
 * girerken bir kez, sırayla netleşerek yükselir. Kaydırmaya bağlı konum değişimi yok,
 * parmak 1:1 akar. Paragraflar girince kelime kelime aydınlanır, başarılar listesinde
 * soldaki rota çizgisi kaydırdıkça uzar.
 */
import { setWords } from './fx.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const isMobileFlow = () => window.matchMedia('(max-width: 720px)').matches;

export function initFeeds() {
  const mq = window.matchMedia('(max-width: 720px)');
  if (!mq.matches) return null;
  mq.addEventListener('change', () => location.reload());
  document.documentElement.classList.add('feed-mode');
  const reveal = initReveal([
    '#about h2, #about p, #about .facts div',
    '#arge h2, #arge h3, #arge .step > p, #arge .systems li',
    '#vision .statement h3, #vision .statement p',
    '#ach-title, .route__intro, .waypoint, .route__note',
  ].join(', '));
  const stops = document.querySelector('.route__stops');
  return function update() {
    reveal();
    if (stops) {
      const r = stops.getBoundingClientRect();
      stops.style.setProperty('--rail', clamp((window.innerHeight * 0.8 - r.top) / r.height).toFixed(3));
    }
  };
}

/** Mobilde verilen öğeler ekrana girince bir kez, sırayla netleşerek belirir. */
export function initReveal(sel) {
  document.documentElement.classList.add('m-flow');
  const items = [...document.querySelectorAll(sel)];
  items.forEach((el) => el.classList.add('rv'));
  let pending = items.slice();
  return function reveal() {
    const vh = window.innerHeight;
    let stagger = 0;
    if (pending.length) {
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top > vh * 0.9) return true;
        // Aynı anda girenler sırayla gelsin; atlanıp üstte kalanlar beklemeden
        el.style.transitionDelay = r.bottom < 0 ? '0ms' : `${Math.min(stagger, 4) * 90}ms`;
        stagger++;
        el.classList.add('is-in');
        if (el.matches('[data-words="manual"]')) setWords(el, 1);
        if (el.classList.contains('waypoint')) el.classList.add('is-reached');
        return false;
      });
    }
  };
}
