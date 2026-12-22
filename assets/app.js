/* ── Burger menu ── */
    function toggleMenu() {
      const btn = document.getElementById('burgerBtn');
      const overlay = document.getElementById('menuOverlay');
      btn.classList.toggle('open');
      overlay.classList.toggle('open');
      document.body.style.overflow = overlay.classList.contains('open') ? 'hidden' : '';
      if (lenis) overlay.classList.contains('open') ? lenis.stop() : lenis.start();
    }
    function closeMenu() {
      document.getElementById('burgerBtn').classList.remove('open');
      document.getElementById('menuOverlay').classList.remove('open');
      document.body.style.overflow = '';
      if (lenis) lenis.start();
    }

    /* ── Scroll: nav style ── */
    window.addEventListener('scroll', () => {
      document.getElementById('mainNav').classList.toggle('scrolled', window.scrollY > 60);
    });

    /* ── Reveal on scroll ── */
    function initReveal() {
      const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0.12 });
      els.forEach(el => {
        el.classList.remove('visible');
        obs.observe(el);
      });
    }

    /* ── Counter animation ── */
    function initCounters() {
      document.querySelectorAll('[data-target]').forEach(el => {
        const target = +el.dataset.target;
        const suffix = target === 6 ? ' ans' : (target === 24 ? 'h' : (target === 7 ? 'j' : ''));
        let start = 0;
        const step = target / 60;
        const timer = setInterval(() => {
          start = Math.min(start + step, target);
          el.textContent = Math.floor(start) + suffix;
          if (start >= target) clearInterval(timer);
        }, 22);
      });
    }

    /* ── Particles canvas ── */
    function initParticles() {
      const canvas = document.getElementById('particlesCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      let w, h, particles = [];

      function resize() {
        w = canvas.width  = canvas.offsetWidth;
        h = canvas.height = canvas.offsetHeight;
      }

      function Particle() {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.size = Math.random() * 1.5 + .3;
        this.speedY = -(Math.random() * .6 + .2);
        this.speedX = (Math.random() - .5) * .3;
        this.opacity = 0;
        this.maxOpacity = Math.random() * .5 + .15;
        this.life = 0;
        this.maxLife = Math.random() * 300 + 150;
      }

      function draw() {
        ctx.clearRect(0, 0, w, h);
        if (particles.length < 55) particles.push(new Particle());
        particles = particles.filter(p => p.life < p.maxLife);
        particles.forEach(p => {
          p.life++;
          p.x += p.speedX;
          p.y += p.speedY;
          const progress = p.life / p.maxLife;
          p.opacity = progress < .1
            ? p.maxOpacity * (progress / .1)
            : progress > .8
              ? p.maxOpacity * (1 - (progress - .8) / .2)
              : p.maxOpacity;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(59,130,246,${p.opacity})`;
          ctx.fill();
        });
        requestAnimationFrame(draw);
      }

      window.addEventListener('resize', resize);
      resize();
      draw();
    }

    /* ── Hero image zoom on load ── */
    function initHero() {
      const hero = document.querySelector('.hero');
      if (hero) {
        const img = new Image();
        img.onload = () => hero.classList.add('loaded');
        img.src = '/img/hero-marseille.webp';
      }
    }

    /* ── Tilt 3D on fleet cards ── */
    function initTilt() {
      document.querySelectorAll('.fleet-card').forEach(card => {
        card.addEventListener('mousemove', e => {
          const rect  = card.getBoundingClientRect();
          const cx    = rect.left + rect.width  / 2;
          const cy    = rect.top  + rect.height / 2;
          const dx    = (e.clientX - cx) / (rect.width  / 2);
          const dy    = (e.clientY - cy) / (rect.height / 2);
          card.style.transform = `perspective(900px) rotateY(${dx * 6}deg) rotateX(${-dy * 5}deg) translateY(-6px)`;
          card.style.boxShadow = `${-dx * 12}px ${-dy * 12}px 40px rgba(0,0,0,.5), 0 0 30px rgba(59,130,246,.15)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
          card.style.boxShadow = '';
        });
      });
    }

    /* ── Fleet photo carousels ── */
    function initFleetCarousels() {
      document.querySelectorAll('.fleet-img-wrap').forEach(wrap => {
        const track = wrap.querySelector('.carousel-track');
        const prev  = wrap.querySelector('.carousel-prev');
        const next  = wrap.querySelector('.carousel-next');
        const dots  = wrap.querySelectorAll('.carousel-dot');
        const slides = track ? track.children : [];
        if (!track || slides.length <= 1) {
          if (prev) prev.style.display = 'none';
          if (next) next.style.display = 'none';
          if (dots.length) dots.forEach(d => d.style.display = 'none');
          return;
        }
        let index = 0;
        function goTo(i) {
          index = (i + slides.length) % slides.length;
          track.style.transform = `translateX(-${index * 100}%)`;
          dots.forEach((d, di) => d.classList.toggle('active', di === index));
        }
        prev.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); goTo(index - 1); });
        next.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); goTo(index + 1); });
        dots.forEach((d, di) => d.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); goTo(di); }));
      });
    }

    /* ── Cursor spotlight ── */
    function initCursor() {
      const spot = document.getElementById('cursor-spotlight');
      if (!spot || window.matchMedia('(pointer:coarse)').matches) return;
      document.addEventListener('mousemove', e => {
        spot.style.left = e.clientX + 'px';
        spot.style.top  = e.clientY + 'px';
        spot.style.opacity = '1';
      });
      document.addEventListener('mouseleave', () => { spot.style.opacity = '0'; });
    }

    /* ── Formulaire de réservation → WhatsApp ── */
    /* Message destiné au chauffeur : toujours en français, l'essentiel d'abord */
    function handleBooking(e) {
      e.preventDefault();
      const f = e.target, v = n => f.elements[n].value.trim();
      const en = document.documentElement.lang === 'en';
      const err = document.getElementById('bookingError'), ok = document.getElementById('bookingOk');
      const fail = (msg, field) => { err.textContent = msg; err.hidden = false; ok.hidden = true; f.elements[field].focus(); };
      if (v('tel').replace(/\D/g, '').length < 8) return fail(en ? 'Please check your phone number.' : 'Vérifiez votre numéro de téléphone.', 'tel');
      const when = new Date(v('date') + 'T' + v('heure'));
      if (!(when.getTime() >= Date.now() + 30 * 60000)) return fail(en ? 'Please choose a departure at least 30 minutes from now. For an urgent request, call +33 6 58 50 04 39.' : 'Choisissez un départ dans 30 minutes au minimum. Pour une demande urgente, appelez le 06 58 50 04 39.', 'heure');
      err.hidden = true;
      const jour = when.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const lines = [
        '*DEMANDE DE COURSE*' + (en ? ' (client anglophone)' : ''), '',
        '*Départ :* ' + v('depart'),
        '*Destination :* ' + v('arrivee'),
        '*Date :* ' + jour + ' à ' + v('heure').replace(':', 'h'),
        '*Passagers :* ' + v('pax'),
        '*Nom :* ' + v('nom'),
        '*Téléphone :* ' + v('tel')
      ];
      const extra = [];
      if (v('email')) extra.push('E-mail : ' + v('email'));
      if (v('type')) extra.push('Type : ' + v('type'));
      if (v('num')) extra.push('Vol, train ou navire : ' + v('num'));
      if (v('bag')) extra.push('Bagages : ' + v('bag'));
      if (f.elements.retour.checked) extra.push('Aller-retour : oui');
      if (f.elements.siege.checked) extra.push('Siège bébé ou rehausseur : oui');
      if (v('msg')) extra.push('Remarque : ' + v('msg'));
      if (extra.length) lines.push('', '*Précisions*', ...extra.map(x => '- ' + x));
      lines.push('', en ? 'Could you please confirm the price?' : 'Pouvez-vous me confirmer le prix ?');
      window.open('https://wa.me/33658500439?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      ok.hidden = false;
    }

    /* ═══════════════ FOCUS — interactions premium ═══════════════ */
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    let lenis = null;

    function initLenis() {
      if (reduceMotion || typeof Lenis === 'undefined') return;
      lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
      function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }

    /* Titres en lignes masquées */
    function initLineMasks() {
      const obs = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); }
      }), { threshold: .2 });
      document.querySelectorAll('.page.active .hero-title, .page.active .final-title').forEach(el => { el.classList.remove('is-in'); obs.observe(el); });
    }

    /* Texte qui s'allume mot par mot */
    function splitWords(el) {
      if (el.dataset.split) return;
      el.dataset.split = '1';
      const walk = node => {
        [...node.childNodes].forEach(n => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(part => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(el);
    }
    document.querySelectorAll('.reveal-words').forEach(splitWords);

    /* Boucle de défilement : mots, parallaxe, ligne des étapes, services */
    function onScrollFx() {
      const vh = window.innerHeight;
      document.querySelectorAll('.page.active .reveal-words').forEach(el => {
        const words = el.querySelectorAll('.w');
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
        const n = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < n));
      });
      if (!reduceMotion) document.querySelectorAll('.page.active .parallax').forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.transform = `translate3d(0, ${(-p * (+img.dataset.speed || .15) * 100).toFixed(2)}%, 0)`;
      });
      const fill = document.getElementById('stepsFill');
      if (fill && fill.offsetParent) {
        const r = fill.parentElement.parentElement.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * .75 - r.top) / (r.height * .8)));
        fill.style.transform = window.innerWidth > 900 ? `scaleX(${p})` : `scaleY(${p})`;
      }
      const items = document.querySelectorAll('.page.active .svc');
      if (items.length) {
        let best = 0, bestD = Infinity;
        items.forEach((it, i) => { const r = it.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - vh / 2); if (d < bestD) { bestD = d; best = i; } });
        items.forEach((it, i) => it.classList.toggle('active', i === best));
        document.querySelectorAll('.swap-img').forEach(img => img.classList.toggle('active', +img.dataset.img === +(items[best].dataset.img ?? best)));
        const cap = document.getElementById('swapCaption');
        if (cap) cap.textContent = items[best].querySelector('.svc-title').textContent;
      }
    }
    let fxTicking = false;
    window.addEventListener('scroll', () => { if (!fxTicking) { fxTicking = true; requestAnimationFrame(() => { onScrollFx(); fxTicking = false; }); } }, { passive: true });
    window.addEventListener('resize', onScrollFx);

    /* Grilles en cascade */
    function initStagger() {
      const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } }), { threshold: .15 });
      document.querySelectorAll('.page.active .stagger').forEach(el => { el.classList.remove('visible'); obs.observe(el); });
    }

    /* Boutons aimantés */
    function initMagnetic() {
      if (!finePointer || reduceMotion) return;
      document.querySelectorAll('.magnetic').forEach(btn => {
        btn.addEventListener('mousemove', e => {
          const r = btn.getBoundingClientRect();
          btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .3}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
          btn.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1)';
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.transition = 'transform .9s cubic-bezier(.34,1.56,.64,1)';
          btn.style.transform = '';
        });
      });
    }

    function focusRefresh() { initLineMasks(); initStagger(); onScrollFx(); }

    /* ── Init ── */
    document.addEventListener('DOMContentLoaded', () => {
      initReveal();
      initCounters();
      initParticles();
      initHero();
      initTilt();
      initFleetCarousels();
      initLenis();
      initMagnetic();
      focusRefresh();
      const mail = document.getElementById('bf-email');
      if (mail) mail.addEventListener('invalid', () => { mail.closest('details').open = true; });
      const bd = document.getElementById('bf-date');
      if (bd) { const n = new Date(); bd.min = new Date(n - n.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
      /* anciens liens du type /#tarifs -> nouvelles adresses */
      const legacyRoutes = {"accueil": "/", "apropos": "/a-propos", "services": "/services", "flotte": "/flotte", "contact": "/contact", "zones": "/zones-desservies", "aeroport": "/transfert-aeroport-marseille", "gare": "/transfert-gare-saint-charles-marseille", "tarifs": "/tarifs", "mentions": "/mentions-legales"};
      const h = location.hash.slice(1);
      if (h && legacyRoutes[h] && legacyRoutes[h] !== location.pathname && h !== 'reservation') { location.replace(legacyRoutes[h]); return; }
      initCursor();
      document.querySelector('.nav-logo').addEventListener('click', closeMenu);
      document.querySelectorAll('.menu-nav-list a[href*="#"]').forEach(l => l.addEventListener('click', closeMenu));
    });

/* ── Boutons ronds masqués pendant la saisie d'un formulaire ── */
(function () {
  const isField = el => el && el.closest && el.closest('form') && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
  document.addEventListener('focusin', e => { if (isField(e.target)) document.body.classList.add('form-active'); });
  document.addEventListener('focusout', () => setTimeout(() => {
    if (!isField(document.activeElement)) document.body.classList.remove('form-active');
  }, 150));
})();
