// Alt sayfalar: ortak davranış + galeri ışık kutusu + YouTube tıklayınca yükleme.
import AOS from 'aos';
import { initCommon, icons, reducedMotion, t, applyI18n } from './common.js';
import { initScrollFx } from './fx.js';
import { initReveal, isMobileFlow } from './feed.js';

// Mobilde alt sayfalar da ana sayfa gibi akar: her blok ekrana girerken bir kez belirir
const mobileFlow = !reducedMotion && isMobileFlow();
import { gsap } from 'gsap';
import { squads, captain, photo } from './data/team.js';

initCommon();

/* --- Takım sayfası --- */
const teamRoot = document.querySelector('[data-team]');
if (teamRoot) {
  const card = (m) => `
    <div class="col-6 col-md-4 col-lg-3" data-aos="fade-up">
      <article class="member${m.lead ? ' member--lead' : ''}">
        <div class="member__photo"><img src="${photo(m)}" alt="${m.name}" loading="lazy" width="400" height="400"></div>
        <div class="member__body">
          <h3>${m.name}</h3>
          <p class="member__role">${m.role}</p>
          <p class="member__dept">${m.dept}</p>
          ${m.links.length ? `<div class="member__links">${m.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener" aria-label="${m.name} ${l.type === 'github' ? 'GitHub' : 'LinkedIn'} ${t('profili')}">${icons[l.type]}</a>`).join('')}</div>` : ''}
        </div>
      </article>
    </div>`;
  teamRoot.innerHTML = `
    <div class="captain-card" data-aos="fade-up">
      <img src="${photo(captain)}" alt="${captain.name}" width="120" height="120">
      <div>
        <p class="member__role" style="color:var(--signal-text);font-weight:650">${captain.role}</p>
        <h2>${captain.name}</h2>
        <p>${captain.dept}</p>
        <div class="member__links" style="margin-top:.8rem">${captain.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener" aria-label="${captain.name} LinkedIn ${t('profili')}">${icons[l.type]}</a>`).join('')}</div>
      </div>
    </div>` + squads.map((s) => `
    <section class="squad-block" id="${s.id}" aria-labelledby="${s.id}-title">
      <header><h2 id="${s.id}-title">${s.name}</h2><p>${s.focus}</p></header>
      ${s.groups.map((g) => `
        ${g.name ? `<h3 class="subgroup-title">${g.name}</h3>` : ''}
        <div class="row g-3">${g.members.map(card).join('')}</div>`).join('')}
    </section>`).join('');
  applyI18n(teamRoot);
}

if (mobileFlow) document.querySelectorAll('[data-aos]').forEach((el) => el.removeAttribute('data-aos'));
AOS.refreshHard();

/* --- Premium hareket: giriş, paralaks, kelime kelime okunan metin --- */
document.querySelectorAll('.project-hero__bg img').forEach((img) => (img.dataset.parallax = '0.18'));
if (!mobileFlow) document.querySelectorAll('.sub-section > h2, .sub-section > .wrap > h2, .squad-block > header h2').forEach((h) => (h.dataset.rise = ''));
document.querySelectorAll('.sub-section > .wrap > p:not(.form-fallback), .about-grid > div > p').forEach((p) => (p.dataset.words = mobileFlow ? 'manual' : ''));
initScrollFx();
if (!reducedMotion) {
  const h1 = document.querySelector('.page-hero h1, .project-hero h1');
  if (h1) {
    h1.innerHTML = `<span class="mask"><span class="mask__in">${h1.innerHTML}</span></span>`;
    gsap.from(h1.querySelector('.mask__in'), { yPercent: 105, duration: 1.1, ease: 'expo.out', delay: 0.1 });
  }
  gsap.from('.page-hero p, .project-hero p, .chips li, .back-link', { y: 16, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06, delay: 0.4 });
  gsap.from('.project-hero__bg img', { scale: 1.15, duration: 2.2, ease: 'power2.out' });
}

/* --- Galeri ışık kutusu --- */
const gallery = document.querySelector('[data-gallery]');
if (gallery) {
  const imgs = [...gallery.querySelectorAll('img')];
  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', t('Fotoğraf görüntüleyici'));
  dlg.innerHTML = `
    <img alt="">
    <button class="lightbox__btn lightbox__close" type="button" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <button class="lightbox__btn lightbox__prev" type="button" aria-label="Önceki fotoğraf"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button class="lightbox__btn lightbox__next" type="button" aria-label="Sonraki fotoğraf"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>`;
  applyI18n(dlg);
  document.body.appendChild(dlg);
  const big = dlg.querySelector('img');
  let idx = 0;
  const show = (i) => {
    idx = (i + imgs.length) % imgs.length;
    big.src = imgs[idx].src;
    big.alt = imgs[idx].alt;
  };
  imgs.forEach((img, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', `${t('Fotoğrafı büyüt:')} ${img.alt}`);
    img.replaceWith(btn);
    btn.appendChild(img);
    btn.addEventListener('click', () => { show(i); dlg.showModal(); });
  });
  dlg.querySelector('.lightbox__close').addEventListener('click', () => dlg.close());
  dlg.querySelector('.lightbox__prev').addEventListener('click', () => show(idx - 1));
  dlg.querySelector('.lightbox__next').addEventListener('click', () => show(idx + 1));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
}

/* --- YouTube: tıklayınca yükle --- */
document.querySelectorAll('[data-yt]').forEach((frame) => {
  const btn = frame.querySelector('button');
  btn?.addEventListener('click', () => {
    const id = frame.dataset.yt;
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${btn.getAttribute('aria-label')}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  });
});

/* --- Başvuru formu yüklenince "Yükleniyor" yazısını kaldır --- */
const form = document.querySelector('[data-form]');
form?.addEventListener('load', () => document.querySelector('[data-form-loading]')?.remove());

/* --- Başlık arkasında kaydırdıkça yana akan dev yazı --- */
const heroBox = document.querySelector('.page-hero, .project-hero');
if (heroBox && !reducedMotion) {
  const word = heroBox.querySelector('h1')?.textContent.trim() || '';
  const drift = document.createElement('div');
  drift.className = 'drift drift--hero';
  drift.setAttribute('aria-hidden', 'true');
  drift.innerHTML = `<span>${word}</span><span>İTÜ GAMMA</span><span>${word}</span>`;
  heroBox.appendChild(drift);
  const move = () => {
    drift.style.transform = `translate3d(${(-5 - window.scrollY * 0.06).toFixed(1)}%, 0, 0)`;
    requestAnimationFrame(move);
  };
  move();
}

/* --- Mobil akış --- */
if (mobileFlow) {
  const reveal = initReveal([
    '.sub-section h2', '.sub-section > p', '.sub-section > .wrap > p', '.about-grid p', '.about-grid li',
    '.capabilities li', '.summary', '.video', '.gallery button', '.other-projects a',
    '.captain-card', '.squad-block > header', '.subgroup-title', '.member',
    '.form-card', '.form-fallback', '.apply-aside li', '.apply-aside p',
  ].join(', '));
  const tick = () => { reveal(); requestAnimationFrame(tick); };
  tick();
}
