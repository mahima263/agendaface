/* ==========================================================================
   FACE 2026 — interactions
   Nav · scroll state · scrollspy · countdown · gallery & video lightbox · AOS
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll reveal ----------
     Self-hosted, no CDN. Har [data-aos] element viewport me aate hi reveal
     hota hai. Do layer hain: ek IntersectionObserver (efficient) aur ek
     rAF-throttled scroll sweep (fail-safe), taaki tez scroll ya lazy images
     ke baad bhi koi section invisible na reh jaaye. */
  var pending = Array.prototype.slice.call(document.querySelectorAll('[data-aos]'));

  function reveal(el) {
    if (el.classList.contains('is-revealed')) return;
    var delay = parseInt(el.getAttribute('data-aos-delay') || '0', 10);
    if (delay) el.style.transitionDelay = delay + 'ms';
    el.classList.add('is-revealed');
  }

  function sweep() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    pending = pending.filter(function (el) {
      var r = el.getBoundingClientRect();
      // In-view ya scroll-past — dono case me reveal. Neeche wale pending rehte hain.
      if (r.top < vh - Math.min(vh * 0.08, 90)) { reveal(el); return false; }
      return true;
    });
  }

  {
    var ticking = false;
    function onSweep() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; sweep(); });
    }

    sweep();
    window.addEventListener('scroll', onSweep, { passive: true });
    window.addEventListener('resize', onSweep, { passive: true });
    window.addEventListener('load', onSweep);

    if ('IntersectionObserver' in window) {
      var revealObserver = new IntersectionObserver(function (entries) {
        var hit = false;
        entries.forEach(function (entry) { if (entry.isIntersecting) hit = true; });
        if (hit) sweep();
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
      pending.forEach(function (el) { revealObserver.observe(el); });
    }

    // Aakhri fail-safe: 3s ke baad viewport ka sab kuch khol do.
    window.setTimeout(sweep, 3000);
  }

  /* ---------- Mobile nav ---------- */
  var header = document.getElementById('siteHeader');
  var nav = document.getElementById('primaryNav');
  var toggle = document.getElementById('navToggle');
  var scrim = document.getElementById('navScrim');

  function setNav(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-open', open);
    scrim.hidden = !open;
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'));
    });
  }
  if (scrim) scrim.addEventListener('click', function () { setNav(false); });

  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setNav(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setNav(false);
      toggle.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1100 && nav.classList.contains('is-open')) setNav(false);
  });

  /* ---------- Sticky header state ---------- */
  var stuck = false;
  function onScroll() {
    var should = window.scrollY > 40;
    if (should !== stuck) {
      stuck = should;
      header.classList.toggle('is-stuck', stuck);
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Scrollspy (IntersectionObserver, lightweight) ---------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('.nav__list a'))
    .filter(function (a) { return (a.getAttribute('href') || '').charAt(0) === '#'; });
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Countdown ---------- */
  var cd = document.getElementById('countdown');
  if (cd) {
    var target = new Date(cd.getAttribute('data-target')).getTime();
    var fields = {
      days: cd.querySelector('[data-cd="days"]'),
      hours: cd.querySelector('[data-cd="hours"]'),
      minutes: cd.querySelector('[data-cd="minutes"]'),
      seconds: cd.querySelector('[data-cd="seconds"]')
    };
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };

    var tick = function () {
      var diff = target - Date.now();
      if (diff <= 0) {
        cd.querySelector('.countdown__label').textContent = 'FACE 2026 is here';
        Object.keys(fields).forEach(function (k) { fields[k].textContent = '00'; });
        clearInterval(timer);
        return;
      }
      var s = Math.floor(diff / 1000);
      fields.days.textContent = Math.floor(s / 86400);
      fields.hours.textContent = pad(Math.floor(s / 3600) % 24);
      fields.minutes.textContent = pad(Math.floor(s / 60) % 60);
      fields.seconds.textContent = pad(s % 60);
    };
    tick();
    var timer = setInterval(tick, 1000);
  }

  /* ---------- Lightbox: gallery images + video ---------- */
  var lb = document.getElementById('lightbox');
  var stage = document.getElementById('lightboxStage');
  var btnClose = document.getElementById('lightboxClose');
  var btnPrev = document.getElementById('lightboxPrev');
  var btnNext = document.getElementById('lightboxNext');
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery__item'));
  var index = 0;
  var lastFocus = null;

  function renderImage(i) {
    var img = galleryItems[i].querySelector('img');
    stage.innerHTML = '';
    var full = document.createElement('img');
    full.src = img.getAttribute('src');
    full.alt = img.getAttribute('alt') || '';
    stage.appendChild(full);
  }

  function openLightbox(mode, payload) {
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.classList.add('nav-open');
    var isGallery = mode === 'image';
    btnPrev.hidden = !isGallery;
    btnNext.hidden = !isGallery;

    if (isGallery) {
      index = payload;
      renderImage(index);
    } else if (mode === 'agenda') {
      stage.innerHTML = '';
      var pic = document.createElement('img');
      pic.className = 'lb-agenda';
      pic.src = 'images/agenda-p1.jpg';
      pic.alt = 'FACE 2026 — full day agenda';
      stage.appendChild(pic);
      var dl = document.createElement('a');
      dl.className = 'btn btn--solid lb-agenda-dl';
      dl.href = 'FACE-2026-Agenda.pdf';
      dl.setAttribute('download', 'FACE-2026-Agenda.pdf');
      dl.textContent = 'Download the Agenda';
      stage.appendChild(dl);
    } else {
      stage.innerHTML = '';
      var wrap = document.createElement('div');
      wrap.className = 'lb-video';
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube.com/embed/' + payload + '?autoplay=1&rel=0&playsinline=1';
      frame.title = 'FACE 2025 film';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      wrap.appendChild(frame);
      stage.appendChild(wrap);
      // Agar embed block ho (Error 153 waghaira) to seedha YouTube kholne ka raasta
      var fb = document.createElement('a');
      fb.className = 'lb-ytlink';
      fb.href = 'https://www.youtube.com/watch?v=' + payload;
      fb.target = '_blank';
      fb.rel = 'noopener';
      fb.textContent = 'Video not playing? Watch on YouTube \u2197';
      stage.appendChild(fb);
    }
    btnClose.focus();
  }

  function closeLightbox() {
    lb.hidden = true;
    stage.innerHTML = '';
    document.body.classList.remove('nav-open');
    if (lastFocus) lastFocus.focus();
  }

  function step(dir) {
    index = (index + dir + galleryItems.length) % galleryItems.length;
    renderImage(index);
  }

  galleryItems.forEach(function (item, i) {
    item.addEventListener('click', function () { openLightbox('image', i); });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.video-open'), function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-video');
      // file:// (local preview) me YouTube embed Error 153 deta hai —
      // wahan seedha YouTube new tab me kholte hain. Server pe inline chalega.
      if (window.location.protocol === 'file:') {
        window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener');
        return;
      }
      openLightbox('video', id);
    });
  });

  /* ---------- Agenda popup ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.agenda-open'), function (btn) {
    btn.addEventListener('click', function () {
      if (nav.classList.contains('is-open')) setNav(false);
      openLightbox('agenda');
    });
  });

  btnClose.addEventListener('click', closeLightbox);
  btnPrev.addEventListener('click', function () { step(-1); });
  btnNext.addEventListener('click', function () { step(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });

  /* ---------- Floating contact widget ---------- */
  var fab = document.getElementById('fab');
  var fabBtn = document.getElementById('fabBtn');
  var fabCard = document.getElementById('fabCard');

  function setFab(open) {
    fabCard.hidden = !open;
    fabBtn.setAttribute('aria-expanded', String(open));
    fabBtn.setAttribute('aria-label', open ? 'Close contact' : 'Contact us');
  }
  if (fabBtn) {
    fabBtn.addEventListener('click', function () { setFab(fabCard.hidden); });
    document.addEventListener('click', function (e) {
      if (!fabCard.hidden && !fab.contains(e.target)) setFab(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !fabCard.hidden) { setFab(false); fabBtn.focus(); }
    });
  }

  /* ---------- FAQ: ek column me ek hi item khula rahe ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.faq__col'), function (col) {
    var items = Array.prototype.slice.call(col.querySelectorAll('details'));
    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        items.forEach(function (other) { if (other !== item) other.open = false; });
      });
    });
  });

  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (btnPrev.hidden) return;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
})();
