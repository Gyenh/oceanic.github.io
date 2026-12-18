/* ===== OCEANIC — scripts (vanilla, sans dépendance) ===== */

// ⚙️ À PERSONNALISER : date et heure d'ouverture
const OPENING_DATE = new Date('2027-03-01T11:45:00+01:00');
// ⚙️ Adresse pour la carte Google Maps
const MAP_QUERY = 'Échirolles 38130';

document.addEventListener('DOMContentLoaded', () => {
  // Année du footer
  document.getElementById('year').textContent = new Date().getFullYear();

  // Header : ombre au scroll
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu mobile
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const toggleNav = (open) => {
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  };
  burger.addEventListener('click', () => toggleNav(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggleNav(false)));

  // Bande défilante : on duplique le contenu pour une boucle sans couture
  const track = document.querySelector('.strip__track');
  track.innerHTML += track.innerHTML;
  [...track.children].forEach((el, i, all) => { if (i >= all.length / 2) el.setAttribute('aria-hidden', 'true'); });

  // Photos : charge images/xxx.jpg si le fichier existe, sinon garde le visuel coloré
  document.querySelectorAll('[data-img]').forEach((el) => {
    const src = el.dataset.img;
    const img = new Image();
    img.onload = () => { el.style.backgroundImage = `url("${src}")`; el.classList.add('has-img'); };
    img.src = src;
  });
  // Photo de fond du hero (facultative) : images/hero.jpg
  const heroBg = document.querySelector('.hero__bg');
  const heroImg = new Image();
  heroImg.onload = () => { heroBg.style.backgroundImage = 'url("images/hero.jpg")'; heroBg.classList.add('has-img'); };
  heroImg.src = 'images/hero.jpg';

  // Apparition au scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // Compteurs animés
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min((t - t0) / 1400, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach((el) => counterIO.observe(el));

  // Compte à rebours
  const cd = {
    d: document.getElementById('cd-d'), h: document.getElementById('cd-h'),
    m: document.getElementById('cd-m'), s: document.getElementById('cd-s'),
  };
  const pad = (n) => String(n).padStart(2, '0');
  let timer;
  const tick = () => {
    const diff = Math.max(0, OPENING_DATE - Date.now()) / 1000;
    if (diff <= 0) {
      document.getElementById('countdown').outerHTML = '<p class="btn btn--gold">🎉 OCEANIC est ouvert !</p>';
      clearInterval(timer);
      return;
    }
    cd.d.textContent = Math.floor(diff / 86400);
    cd.h.textContent = pad(Math.floor((diff % 86400) / 3600));
    cd.m.textContent = pad(Math.floor((diff % 3600) / 60));
    cd.s.textContent = pad(Math.floor(diff % 60));
  };
  timer = setInterval(tick, 1000);
  tick();

  // Formulaire « Être prévenu »
  // ⚙️ Pour recevoir réellement les e-mails, branchez un service (Formspree, Brevo, Mailchimp…)
  // en ajoutant action="URL_DU_SERVICE" method="POST" sur le <form> et en supprimant ce gestionnaire.
  document.getElementById('notify').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('notify-msg').textContent = 'Merci ! Vous serez prévenu dès l\'ouverture 🌊';
    e.target.reset();
  });

  // Carte Google Maps chargée uniquement sur demande (RGPD + performance)
  document.getElementById('map-load').addEventListener('click', () => {
    const map = document.getElementById('map');
    map.innerHTML = `<iframe title="Plan d'accès OCEANIC" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
      src="https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed"></iframe>`;
    map.classList.add('loaded');
  });

  // Lightbox galerie
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  document.querySelectorAll('.g-item').forEach((item) => {
    item.addEventListener('click', () => {
      const hasImg = item.classList.contains('has-img');
      const phClass = [...item.classList].find((c) => c.startsWith('ph--'));
      lbImg.className = 'lightbox__img ' + (hasImg ? '' : phClass);
      lbImg.style.backgroundImage = hasImg ? item.style.backgroundImage : '';
      lb.hidden = false;
    });
  });
  const closeLb = () => { lb.hidden = true; };
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lightbox__close')) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeLb(); toggleNav(false); } });
});
