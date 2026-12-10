/*
 * Mobil akış: sticky bölümlerdeki tek büyük kart yerine yazılar ayrı bloklar halinde
 * parmakla aynı hızda alttan akar. Uçak üstte sabit kalır; her blok alttan girerken
 * yana kayıp belirir, ekranın üst kısmına (uçağın bölgesine) varınca söner.
 */
import { setWords } from './fx.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

export function initFeeds() {
  const mq = window.matchMedia('(max-width: 720px)');
  if (!mq.matches) return null;
  mq.addEventListener('change', () => location.reload());
  document.documentElement.classList.add('feed-mode');

  const defs = [
    { section: '#arge', track: '.chapter--arge .panel', items: 'h2, h3, .step > p, .systems li' },
    { section: '#vision', track: '.statements', items: '.statement h3, .statement p' },
    { section: '#achievements', wrap: ['#ach-title', '.route__intro', '.route', '.route__note'], items: '#ach-title, .route__intro, .waypoint, .route__note' },
  ];

  const feeds = defs.map((d) => {
    const section = document.querySelector(d.section);
    let track = d.track && document.querySelector(d.track);
    if (d.wrap) {
      track = document.createElement('div');
      const first = document.querySelector(d.wrap[0]);
      first.parentNode.insertBefore(track, first);
      d.wrap.forEach((s) => track.appendChild(document.querySelector(s)));
    }
    track.classList.add('feed-track');
    const items = [...track.querySelectorAll(d.items)];
    items.forEach((el, i) => { el.classList.add('feed-item'); el.dataset.side = i % 2 ? '1' : '-1'; });
    return { section, track, items, words: items.map((el) => el.matches('[data-words]') ? el : el.querySelector('[data-words]')) };
  });

  // Bölüm yüksekliği = yazının akacağı mesafe; kaydırma 1:1 hissedilir, gereksiz bekleme olmaz
  const size = () => {
    const vh = window.innerHeight;
    feeds.forEach((f) => {
      f.h = f.track.scrollHeight;
      f.section.style.height = `${Math.round(f.h + vh * 1.5)}px`;
    });
  };
  size();
  window.addEventListener('resize', size);
  window.addEventListener('load', size);
  document.fonts?.ready.then(size);

  return function update() {
    const vh = window.innerHeight;
    for (const f of feeds) {
      const top = f.section.getBoundingClientRect().top;
      if (top > vh * 1.2 || top + f.section.offsetHeight < -vh * 0.2) continue;
      // Bölüme girerken yazı ekranın altından başlar, sonunda son blok ortanın biraz altında durur
      const span = Math.max(1, f.section.offsetHeight - vh);
      const p = clamp(-top / span);
      const y = vh * 1.02 - p * (f.h + vh * 0.5);
      f.track.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      f.items.forEach((el, n) => {
        const r = el.getBoundingClientRect();
        const c = r.top + r.height * 0.5;
        const enter = smooth((vh * 0.98 - c) / (vh * 0.3));
        const leave = smooth((c - vh * 0.4) / (vh * 0.12));
        const k = Math.min(enter, leave);
        const side = Number(el.dataset.side);
        el.style.opacity = k.toFixed(3);
        el.style.transform = `translate3d(${((1 - enter) * 42 * side).toFixed(1)}px, 0, 0) scale(${(0.96 + 0.04 * enter).toFixed(3)})`;
        if (f.words[n]) setWords(f.words[n], enter * 1.15);
        el.classList.toggle('is-reached', enter > 0.6);
      });
    }
  };
}
