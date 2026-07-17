/* ==================================================================
   NØCTIS — script.js
   Lenis (smooth scroll) + GSAP/ScrollTrigger (animaciones) + microinteracciones
   ================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- LOADER ---------------- */
  const loader = document.getElementById('loader');
  const loaderMark = document.getElementById('loaderMark');

  window.addEventListener('load', () => {
    if (window.gsap) {
      gsap.to(loaderMark, { opacity: 1, duration: .6, ease: 'power2.out' });
      gsap.to(loader, {
        opacity: 0,
        duration: .9,
        delay: 1.1,
        ease: 'power2.inOut',
        onComplete: () => { loader.style.display = 'none'; document.body.style.overflow = ''; }
      });
    } else {
      setTimeout(() => { loader.style.display = 'none'; }, 900);
    }
  });
  document.body.style.overflow = 'hidden';
  setTimeout(() => { document.body.style.overflow = ''; }, 2200);

  /* ---------------- LENIS SMOOTH SCROLL ---------------- */
  let lenis;
  if (window.Lenis && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    if (window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ---------------- ANCHOR LINKS -> LENIS ---------------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          if (lenis) lenis.scrollTo(target, { offset: -40 });
          else target.scrollIntoView({ behavior: 'smooth' });
          document.getElementById('mobileMenu').classList.remove('is-open');
        }
      }
    });
  });

  /* ---------------- NAV SCROLL STATE + PROGRESS BAR ---------------- */
  const nav = document.getElementById('nav');
  const progressBar = document.getElementById('progressBar');

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (y / max) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- MOBILE MENU ---------------- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  burger.addEventListener('click', () => mobileMenu.classList.toggle('is-open'));

  /* ---------------- CURSOR GLOW (mouse follow) ---------------- */
  const glow = document.getElementById('cursorGlow');
  if (!('ontouchstart' in window)) {
    window.addEventListener('mousemove', (e) => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
    });
  }

  /* ---------------- MAGNETIC BUTTONS ---------------- */
  if (!prefersReducedMotion && !('ontouchstart' in window)) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.28}px, ${y * 0.42}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
    });
  }

  /* ---------------- SCROLL REVEAL ---------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------------- GSAP: hero parallax + section fades ---------------- */
  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.ambient__orb').forEach((orb, i) => {
      gsap.to(orb, {
        y: (i % 2 === 0 ? 1 : -1) * 120,
        ease: 'none',
        scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 }
      });
    });

    gsap.to('.orbit-stage', {
      rotate: 6,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
  }

  /* ---------------- SHOWCASE INTERACTIVO ---------------- */
  const showcaseItems = document.querySelectorAll('.showcase-detail__item');
  const showcaseStage = document.getElementById('showcaseStage');
  showcaseItems.forEach((item) => {
    item.addEventListener('mouseenter', () => {
      showcaseItems.forEach((i) => i.classList.remove('is-active'));
      item.classList.add('is-active');
      showcaseStage.classList.add('is-active');
    });
    item.addEventListener('mouseleave', () => showcaseStage.classList.remove('is-active'));
  });

  /* ---------------- ORBIT PARTICLES (ambient) ---------------- */
  const orbitStage = document.querySelector('.orbit-stage');
  if (orbitStage) {
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('span');
      p.className = 'orbit-particle';
      p.style.top = Math.random() * 100 + '%';
      p.style.left = Math.random() * 100 + '%';
      p.style.animation = `orbitFloat ${6 + Math.random() * 6}s ease-in-out ${Math.random() * 4}s infinite`;
      orbitStage.appendChild(p);
    }
  }
})();
