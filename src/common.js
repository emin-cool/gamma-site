// Tüm sayfalarda ortak: stiller, yumuşak kaydırma, mobil menü, AOS.
import 'bootstrap/dist/css/bootstrap-reboot.min.css';
import 'bootstrap/dist/css/bootstrap-grid.min.css';
import 'aos/dist/aos.css';
import './styles/main.css';
import AOS from 'aos';
import Lenis from 'lenis';
import { initI18n, t } from './i18n.js';
export { t, applyI18n } from './i18n.js';

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initCommon() {
  initI18n();
  let lenis = null;
  if (!reducedMotion) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    if (import.meta.env.DEV) window.__lenis = lenis;
    window.addEventListener('load', () => lenis.resize());
    document.fonts?.ready.then(() => lenis.resize());
  }

  // Bölüme atla: sayfa kendi "bitmiş hal" konumunu bildirebilir (window.__sectionTarget).
  // Animasyonları tek tek gezmek yerine kısa bir perdeyle doğrudan oraya geçilir.
  const veil = document.createElement('div');
  veil.className = 'jump-veil';
  document.body.appendChild(veil);
  function targetY(el) {
    const custom = window.__sectionTarget?.(el.id);
    return custom ?? el.getBoundingClientRect().top + window.scrollY;
  }
  function jumpTo(el) {
    const y = Math.max(0, targetY(el));
    if (!lenis || reducedMotion) { window.scrollTo(0, y); return; }
    if (Math.abs(y - window.scrollY) < window.innerHeight * 1.2) { lenis.scrollTo(y, { duration: 0.9 }); return; }
    veil.classList.add('is-on');
    setTimeout(() => {
      lenis.scrollTo(y, { immediate: true, force: true });
      requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.remove('is-on')));
    }, 260);
  }
  window.__jumpTo = jumpTo;

  // Sayfa içi bağlantılar (ör. /#about ana sayfadayken)
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    const norm = (x) => x.replace(/index\.html$/, '');
    if (norm(url.pathname) !== norm(location.pathname)) return;
    const target = document.querySelector(url.hash);
    if (!target) return;
    ev.preventDefault();
    closeMenu();
    jumpTo(target);
    history.replaceState(null, '', url.hash);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  // Mobil menü
  const nav = document.querySelector('[data-nav]');
  const toggle = nav?.querySelector('.site-nav__toggle');
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', t('Menüyü aç'));
    document.documentElement.classList.remove('menu-open');
    lenis?.start();
  }
  toggle?.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', t(open ? 'Menüyü kapat' : 'Menüyü aç'));
    document.documentElement.classList.toggle('menu-open', open);
    if (open) lenis?.stop(); else closeMenu();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  // Kaydırınca nav arka planı
  const onScroll = () => nav?.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Geçerli sayfayı işaretle
  document.querySelectorAll('.site-nav__links a').forEach((a) => {
    const p = new URL(a.href).pathname;
    if (p !== import.meta.env.BASE_URL && location.pathname.startsWith(p.replace('.html', ''))) a.setAttribute('aria-current', 'page');
  });

  AOS.init({ once: true, duration: window.innerWidth < 720 ? 450 : 700, easing: 'ease-out-cubic', offset: 60, disable: reducedMotion });
  return { lenis };
}

export const icons = {
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.2v.1M11.5 17v-3.8c0-1.6 1-2.7 2.4-2.7s2.1 1 2.1 2.6V17M11.5 10.5V17"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1.3-4-2-5.6-2.4M14.6 21v-3.4c0-1 .1-1.6-.5-2.2 2.6-.3 5.4-1.3 5.4-5.8a4.5 4.5 0 0 0-1.2-3.1 4.2 4.2 0 0 0-.1-3.1s-1-.3-3.3 1.2a11.4 11.4 0 0 0-6 0C6.6 3.1 5.6 3.4 5.6 3.4a4.2 4.2 0 0 0-.1 3.1 4.5 4.5 0 0 0-1.2 3.1c0 4.5 2.8 5.5 5.4 5.8-.6.6-.6 1.2-.5 2.2V21"/></svg>',
};
