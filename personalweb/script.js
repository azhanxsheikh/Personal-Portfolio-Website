/**
 * script.js — Azhan Sheikh Portfolio
 * =====================================================
 * This file orchestrates all interactive features:
 *
 *  1. Custom cursor
 *  2. Navbar scroll behavior (glassmorphism toggle + hide/show)
 *  3. Hamburger mobile menu toggle
 *  4. Intersection Observer — scroll-reveal animations
 *  5. Back-to-top button visibility
 *  6. Typewriter effect (hero subtitle)
 *  7. Animated stat counters (about section)
 *  8. Magnetic hover effect on project cards
 *  9. Particle canvas animation (hero background)
 * 10. Contact form validation
 * 11. Active nav link highlight on scroll
 * 12. Footer year
 * =====================================================
 */

'use strict';

/* =====================================================
   UTILITY — requestAnimationFrame throttle
   Used to limit mousemove / scroll callbacks
   ===================================================== */
function rafThrottle(fn) {
  let rafId = null;
  return function (...args) {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      fn.apply(this, args);
      rafId = null;
    });
  };
}

/* =====================================================
   1. CUSTOM CURSOR
   ===================================================== */
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  // Check for pointer device support
  if (!window.matchMedia('(hover: hover)').matches) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;

  // Move dot instantly; ring follows with lag
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = `${mouseX}px`;
    dot.style.top  = `${mouseY}px`;
  });

  // Smooth ring lerp
  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = `${ringX}px`;
    ring.style.top  = `${ringY}px`;
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Grow ring on interactive elements
  const interactives = document.querySelectorAll(
    'a, button, input, textarea, .project-card, .skill-card'
  );
  interactives.forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-grow'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-grow'));
  });
})();

/* =====================================================
   2. NAVBAR — Scroll behavior
   ===================================================== */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = rafThrottle(() => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();

/* =====================================================
   3. HAMBURGER — Mobile menu toggle
   =====================================================
   Toggles:
   - .is-open on the hamburger button (CSS handles the
     three-line → X animation via transform).
   - .is-open on the nav-links panel (CSS slides it in).
   - aria-expanded for accessibility.
   - body overflow:hidden to prevent scroll behind overlay.
   ===================================================== */
(function initMobileMenu() {
  const btn      = document.getElementById('hamburgerBtn');
  const navLinks = document.getElementById('navLinks');
  if (!btn || !navLinks) return;

  function openMenu() {
    btn.classList.add('is-open');
    navLinks.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    btn.classList.remove('is-open');
    navLinks.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  // Toggle on button click
  btn.addEventListener('click', () => {
    const isOpen = btn.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close when any nav link is clicked
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.classList.contains('is-open')) closeMenu();
  });

  // Close on resize if going above mobile breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && btn.classList.contains('is-open')) closeMenu();
  });
})();

/* =====================================================
   4. INTERSECTION OBSERVER — Scroll-reveal
   =====================================================
   How it works:
   - We query all elements with the .reveal class.
   - An IntersectionObserver watches each element.
   - When an element crosses the 15% threshold (i.e.,
     15% of the element is within the viewport), the
     observer adds the .is-visible class.
   - CSS transitions defined on .reveal handle the actual
     fade-in + slide-up animation (no JS animation needed).
   - After becoming visible, the element is unobserved to
     save memory and avoid redundant callbacks.
   ===================================================== */
(function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  // Respect user motion preferences
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // Fire once
        }
      });
    },
    {
      threshold: 0.15,   // Trigger when 15% visible
      rootMargin: '0px 0px -40px 0px', // Slight bottom offset for natural feel
    }
  );

  targets.forEach((el) => observer.observe(el));
})();

/* =====================================================
   5. BACK-TO-TOP BUTTON
   =====================================================
   - Becomes visible (.visible class) after scrolling
     past the height of the hero section.
   - Smoothly scrolls back to top on click.
   ===================================================== */
(function initBackToTop() {
  const btn  = document.getElementById('backToTop');
  const hero = document.getElementById('hero');
  if (!btn || !hero) return;

  const onScroll = rafThrottle(() => {
    const threshold = hero.offsetHeight;
    if (window.scrollY > threshold) {
      btn.classList.add('visible');
      btn.hidden = false;
    } else {
      btn.classList.remove('visible');
      // Delay hiding until transition completes
      setTimeout(() => { if (!btn.classList.contains('visible')) btn.hidden = true; }, 400);
    }
  });

  window.addEventListener('scroll', onScroll, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* =====================================================
   6. TYPEWRITER EFFECT — Hero subtitle
   ===================================================== */
(function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;

  const phrases = [
    'Senior Frontend Developer',
    'UI/UX Engineer',
    'React Specialist',
    'Performance Optimizer',
    'Open-Source Contributor',
  ];

  let phraseIdx = 0;
  let charIdx   = 0;
  let deleting  = false;
  let paused    = false;

  // Timing (ms)
  const TYPE_SPEED   = 72;
  const DELETE_SPEED = 38;
  const PAUSE_END    = 1800;
  const PAUSE_START  = 350;

  function tick() {
    const current = phrases[phraseIdx];

    if (paused) return;

    if (!deleting) {
      // Typing forward
      el.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) {
        paused = true;
        setTimeout(() => { deleting = true; paused = false; tick(); }, PAUSE_END);
        return;
      }
      setTimeout(tick, TYPE_SPEED);
    } else {
      // Deleting
      el.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        paused = true;
        setTimeout(() => { paused = false; tick(); }, PAUSE_START);
        return;
      }
      setTimeout(tick, DELETE_SPEED);
    }
  }

  // Slight initial delay so hero animation settles first
  setTimeout(tick, 900);
})();

/* =====================================================
   7. ANIMATED STAT COUNTERS — About section
   ===================================================== */
(function initCounters() {
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  if (!statNumbers.length) return;

  const DURATION = 1800; // ms

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const start  = performance.now();

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / DURATION, 1);
      // Ease-out quad
      const eased = 1 - (1 - progress) ** 2;
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target;
    }

    requestAnimationFrame(update);
  }

  // Only run when the about section becomes visible
  const aboutSection = document.getElementById('about');
  if (!aboutSection) return;

  let ran = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !ran) {
        ran = true;
        statNumbers.forEach(animateCounter);
        observer.disconnect();
      }
    });
  }, { threshold: 0.4 });

  observer.observe(aboutSection);
})();

/* =====================================================
   8. MAGNETIC HOVER EFFECT — Project cards
   =====================================================
   How it works:
   - On mousemove within a card, we compute the cursor
     offset from the card center.
   - We apply a subtle CSS transform (translateX/Y + rotateX/Y)
     to make the card appear to tilt toward the cursor.
   - CSS transition on the card handles the spring-back
     when the cursor leaves (mouseleave event).
   ===================================================== */
(function initMagneticCards() {
  const cards = document.querySelectorAll('.magnetic-card');
  if (!cards.length) return;

  // Only run on pointer devices
  if (!window.matchMedia('(hover: hover)').matches) return;

  const STRENGTH = 14; // px magnitude of the magnetic pull
  const TILT     = 8;  // degrees of perspective tilt

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cX     = rect.left + rect.width  / 2;
      const cY     = rect.top  + rect.height / 2;
      const deltaX = (e.clientX - cX) / (rect.width  / 2);
      const deltaY = (e.clientY - cY) / (rect.height / 2);

      const tx = deltaX * STRENGTH;
      const ty = deltaY * STRENGTH;
      const rx = -deltaY * TILT;  // tilt X axis (pitch)
      const ry =  deltaX * TILT;  // tilt Y axis (yaw)

      card.style.transform = `perspective(600px) translate(${tx}px, ${ty}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      card.style.transition = 'transform 100ms ease-out';
    });

    card.addEventListener('mouseleave', () => {
      // Spring back to origin
      card.style.transform = 'perspective(600px) translate(0px, 0px) rotateX(0deg) rotateY(0deg)';
      card.style.transition = 'transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1)';
    });
  });
})();

/* =====================================================
   9. PARTICLE CANVAS — Hero background
   =====================================================
   Renders a lightweight floating-particle network on an
   HTML5 canvas layered behind the hero content.
   Uses requestAnimationFrame for GPU-composited rendering.
   ===================================================== */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;

  // Skip on reduced-motion or low-power devices
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles;

  const CONFIG = {
    count:      70,
    speed:      0.28,
    maxRadius:  2.4,
    linkDist:   140,
    primaryColor:   [139, 92, 246],   // violet
    secondaryColor: [34,  211, 238],  // cyan
  };

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : Math.random() * H;
      this.vx = (Math.random() - 0.5) * CONFIG.speed;
      this.vy = (Math.random() - 0.5) * CONFIG.speed;
      this.r  = Math.random() * CONFIG.maxRadius + 0.6;
      // Alternate between primary and secondary color
      this.color = Math.random() > 0.5
        ? CONFIG.primaryColor
        : CONFIG.secondaryColor;
      this.alpha = Math.random() * 0.5 + 0.2;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      // Wrap around edges
      if (this.x < 0) this.x = W;
      if (this.x > W) this.x = 0;
      if (this.y < 0) this.y = H;
      if (this.y > H) this.y = 0;
    }

    draw() {
      const [r, g, b] = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = Array.from({ length: CONFIG.count }, () => new Particle());
  }

  function drawLinks() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const p1 = particles[i];
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.hypot(dx, dy);

        if (dist < CONFIG.linkDist) {
          const alpha = (1 - dist / CONFIG.linkDist) * 0.18;
          const [r, g, b] = p1.color;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p) => { p.update(); p.draw(); });
    drawLinks();
    requestAnimationFrame(animate);
  }

  init();
  animate();

  // Resize handler with debounce
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(init, 200);
  });
})();

/* =====================================================
   10. CONTACT FORM — Validation & submission
   ===================================================== */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('contactSubmit');
  if (!form) return;

  function getField(id) {
    return document.getElementById(id);
  }

  const validations = [
    {
      input: getField('contactName'),
      error: getField('nameError'),
      validate: (v) => v.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).',
    },
    {
      input: getField('contactEmail'),
      error: getField('emailError'),
      validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
    },
    {
      input: getField('contactSubject'),
      error: getField('subjectError'),
      validate: (v) => v.trim().length >= 4 ? '' : 'Subject must be at least 4 characters.',
    },
    {
      input: getField('contactMessage'),
      error: getField('messageError'),
      validate: (v) => v.trim().length >= 20 ? '' : 'Message must be at least 20 characters.',
    },
  ];

  // Real-time validation on blur
  validations.forEach(({ input, error, validate }) => {
    if (!input) return;
    input.addEventListener('blur', () => {
      const msg = validate(input.value);
      error.textContent = msg;
      input.classList.toggle('error', !!msg);
    });
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        const msg = validate(input.value);
        error.textContent = msg;
        input.classList.toggle('error', !!msg);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;

    validations.forEach(({ input, error, validate }) => {
      if (!input) return;
      const msg = validate(input.value);
      error.textContent = msg;
      input.classList.toggle('error', !!msg);
      if (msg) isValid = false;
    });

    if (!isValid) return;

    // Simulate async submission
    const btnText = submitBtn.querySelector('.btn-text');
    const btnIcon = submitBtn.querySelector('.btn-icon');
    submitBtn.disabled = true;
    btnText.textContent = 'Sending…';
    btnIcon.textContent = '⏳';

    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      btnText.textContent = 'Send Message';
      btnIcon.textContent = '→';
      success.textContent = '🎉 Message sent! I\'ll get back to you within 24 hours.';
      // Hide success after 5 seconds
      setTimeout(() => { success.textContent = ''; }, 5000);
    }, 1800);
  });
})();

/* =====================================================
   11. ACTIVE NAV LINK — Highlight on scroll
   =====================================================
   Uses IntersectionObserver on each section to update
   which nav link has the .active class.
   ===================================================== */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  if (!sections.length) return;

  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle(
              'active',
              link.getAttribute('href') === `#${entry.target.id}`
            );
          });
        }
      });
    },
    {
      rootMargin: '-40% 0px -55% 0px', // Trigger when section is ~40% from top
    }
  );

  sections.forEach((s) => observer.observe(s));
})();

/* =====================================================
   12. FOOTER YEAR
   ===================================================== */
(function initFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();

/* =====================================================
   SMOOTH SCROLL — Native anchor links
   ===================================================== */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;
      e.preventDefault();
      const navH   = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 72;
      const top    = targetEl.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
