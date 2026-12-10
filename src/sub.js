// Alt sayfalar: ortak davranış + galeri ışık kutusu + YouTube tıklayınca yükleme.
import AOS from 'aos';
import { initCommon, icons } from './common.js';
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
          ${m.links.length ? `<div class="member__links">${m.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener" aria-label="${m.name} ${l.type === 'github' ? 'GitHub' : 'LinkedIn'} profili">${icons[l.type]}</a>`).join('')}</div>` : ''}
        </div>
      </article>
    </div>`;
  teamRoot.innerHTML = `
    <div class="captain-card" data-aos="fade-up">
      <img src="${photo(captain)}" alt="${captain.name}" width="120" height="120">
      <div>
        <p class="member__role" style="color:var(--signal);font-weight:650">${captain.role}</p>
        <h2>${captain.name}</h2>
        <p>${captain.dept}</p>
        <div class="member__links" style="margin-top:.8rem">${captain.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener" aria-label="${captain.name} LinkedIn profili">${icons[l.type]}</a>`).join('')}</div>
      </div>
    </div>` + squads.map((s) => `
    <section class="squad-block" id="${s.id}" aria-labelledby="${s.id}-title">
      <header><h2 id="${s.id}-title">${s.name}</h2><p>${s.focus}</p></header>
      ${s.groups.map((g) => `
        ${g.name ? `<h3 class="subgroup-title">${g.name}</h3>` : ''}
        <div class="row g-3">${g.members.map(card).join('')}</div>`).join('')}
    </section>`).join('');
}

AOS.refreshHard();

/* --- Galeri ışık kutusu --- */
const gallery = document.querySelector('[data-gallery]');
if (gallery) {
  const imgs = [...gallery.querySelectorAll('img')];
  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Fotoğraf görüntüleyici');
  dlg.innerHTML = `
    <img alt="">
    <button class="lightbox__btn lightbox__close" type="button" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <button class="lightbox__btn lightbox__prev" type="button" aria-label="Önceki fotoğraf"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button class="lightbox__btn lightbox__next" type="button" aria-label="Sonraki fotoğraf"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>`;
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
    btn.setAttribute('aria-label', `Fotoğrafı büyüt: ${img.alt}`);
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
