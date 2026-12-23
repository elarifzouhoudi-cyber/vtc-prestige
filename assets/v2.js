/* Taxi Marseille Alternatif — v2 */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var doc = document.documentElement, body = document.body;
  var lenis = null;

  /* Défilement fluide */
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }
  function goTo(target) {
    if (lenis) lenis.scrollTo(target, { offset: -20 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  /* Menu */
  var burger = document.querySelector('.burger');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Ancres internes (#reservation, …) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a) return;
    var url = new URL(a.href, location.href);
    if (url.pathname.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '') || !url.hash) { setMenu(false); return; }
    var t = document.getElementById(url.hash.slice(1));
    if (!t) return;
    e.preventDefault(); setMenu(false);
    setTimeout(function () { goTo(t); }, body.classList.contains('menu-open') ? 0 : 10);
    history.replaceState(null, '', url.hash);
  });
  window.addEventListener('load', function () {
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { goTo(t); }, 150); }
  });

  /* Mots qui s'éclairent */
  document.querySelectorAll('.reveal-words').forEach(function (el) {
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  });

  /* Longueur des tracés SVG */
  document.querySelectorAll('.route .path').forEach(function (p) {
    try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
  });

  /* Apparitions */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  document.querySelectorAll('.rv, .clip, .lm-group, .route').forEach(function (el) { io.observe(el); });

  /* Boucle de défilement */
  var nav = document.querySelector('.nav');
  var words = document.querySelectorAll('.reveal-words');
  var steps = document.querySelectorAll('.steps');
  var para = document.querySelectorAll('[data-speed]');
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight, y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    words.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
      var w = el.querySelectorAll('.w'), n = Math.round(p * w.length);
      w.forEach(function (s, i) { s.classList.toggle('on', i < n); });
    });
    steps.forEach(function (el) {
      var fill = el.querySelector('.steps-fill'); if (!fill) return;
      var r = el.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * .7 - r.top) / (r.height * .9)));
      fill.style.transform = window.innerWidth > 900 ? 'scaleX(' + p + ')' : 'scaleY(' + p + ')';
    });
    if (!reduce) para.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.transform = 'translate3d(0,' + (p * parseFloat(img.dataset.speed) * -100).toFixed(1) + 'px,0)';
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();

  /* Aperçu image au survol de l'index des services */
  var thumb = document.querySelector('.svc-thumb');
  if (thumb && fine) {
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    function loop() { cx += (tx - cx) * .16; cy += (ty - cy) * .16; thumb.style.left = cx + 'px'; thumb.style.top = cy + 'px'; if (run) requestAnimationFrame(loop); }
    document.querySelectorAll('.svc-row').forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        var k = row.dataset.thumb;
        thumb.querySelectorAll('[data-k]').forEach(function (m) { m.classList.toggle('on', m.dataset.k === k); });
        thumb.classList.add('on'); if (!run) { run = true; loop(); }
      });
      row.addEventListener('mouseleave', function () { thumb.classList.remove('on'); run = false; });
      row.addEventListener('mousemove', function (e) { tx = e.clientX + 170; ty = e.clientY; });
    });
  }

  /* Boutons magnétiques + halo curseur */
  if (fine && !reduce) {
    document.querySelectorAll('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate3d(' + ((e.clientX - r.left - r.width / 2) * .3).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px,0)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
    var spot = document.querySelector('.spot');
    if (spot) window.addEventListener('mousemove', function (e) { spot.style.setProperty('--mx', e.clientX + 'px'); spot.style.setProperty('--my', e.clientY + 'px'); }, { passive: true });
  }

  /* Boutons ronds masqués pendant la saisie */
  document.addEventListener('focusin', function (e) { if (e.target.matches('form input, form select, form textarea')) body.classList.add('form-active'); });
  document.addEventListener('focusout', function () {
    setTimeout(function () { if (!document.activeElement || !document.activeElement.matches('form input, form select, form textarea')) body.classList.remove('form-active'); }, 150);
  });

  /* Formulaire → WhatsApp (rien n'est stocké) */
  var form = document.getElementById('bookingForm');
  if (form) {
    var d = form.elements.date; if (d) d.min = new Date().toISOString().slice(0, 10);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form, v = function (n) { return (f.elements[n] && f.elements[n].value || '').trim(); };
      var en = doc.lang === 'en';
      var err = document.getElementById('bookingError'), ok = document.getElementById('bookingOk');
      function fail(msg, field) { err.textContent = msg; err.hidden = false; ok.hidden = true; f.elements[field].focus(); }
      if (v('tel').replace(/\D/g, '').length < 8) return fail(en ? 'Please check your phone number.' : 'Vérifiez votre numéro de téléphone.', 'tel');
      var when = new Date(v('date') + 'T' + v('heure'));
      if (!(when.getTime() >= Date.now() + 30 * 60000)) return fail(en ? 'Please choose a departure at least 30 minutes from now. For an urgent request, call +33 6 58 50 04 39.' : 'Choisissez un départ dans 30 minutes au minimum. Pour une demande urgente, appelez le 06 58 50 04 39.', 'heure');
      err.hidden = true;
      var jour = when.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      var lines = ['*DEMANDE DE COURSE*' + (en ? ' (client anglophone)' : ''), '',
        '*Départ :* ' + v('depart'), '*Destination :* ' + v('arrivee'),
        '*Date :* ' + jour + ' à ' + v('heure').replace(':', 'h'),
        '*Passagers :* ' + v('pax'), '*Nom :* ' + v('nom'), '*Téléphone :* ' + v('tel')];
      var extra = [];
      if (v('email')) extra.push('E-mail : ' + v('email'));
      if (v('type')) extra.push('Type : ' + v('type'));
      if (v('num')) extra.push('Vol, train ou navire : ' + v('num'));
      if (v('bag')) extra.push('Bagages : ' + v('bag'));
      if (f.elements.retour && f.elements.retour.checked) extra.push('Aller-retour : oui');
      if (f.elements.siege && f.elements.siege.checked) extra.push('Siège bébé ou rehausseur : oui');
      if (v('msg')) extra.push('Remarque : ' + v('msg'));
      if (extra.length) { lines.push('', '*Précisions*'); extra.forEach(function (x) { lines.push('- ' + x); }); }
      lines.push('', en ? 'Could you please confirm the price?' : 'Pouvez-vous me confirmer le prix ?');
      window.open('https://wa.me/33658500439?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      ok.hidden = false;
    });
  }

  /* Entrée du hero */
  requestAnimationFrame(function () {
    body.classList.add('loaded');
    document.querySelectorAll('.hero .lm-group').forEach(function (el) { el.classList.add('is-in'); });
  });
})();
