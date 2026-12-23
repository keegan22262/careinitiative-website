/* ============================================================
   CARE INITIATIVE — MAIN JAVASCRIPT
   Mobile menu, smooth scroll, interactions
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  // ── MOBILE MENU TOGGLE ──────────────────────────────────
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileNav    = document.querySelector('.main-nav');

  if (mobileToggle && mobileNav) {
    const icon = mobileToggle.querySelector('i');
    const logo = document.querySelector('.care-logo-image');
    const standardLogoSrc = logo?.getAttribute('src');
    const expandedLogoSrc = standardLogoSrc?.replace(
      /care-logo\.svg$/,
      'care-footer-logo.png'
    );

    const setMobileNavOpen = (isOpen) => {
      mobileNav.classList.toggle('nav-open', isOpen);
      document.body.classList.toggle('nav-open', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      mobileToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');

      if (logo && standardLogoSrc && expandedLogoSrc) {
        logo.src = isOpen ? expandedLogoSrc : standardLogoSrc;
      }

      if (icon) {
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-times', isOpen);
      }

      if (isOpen) {
        mobileNav.querySelector('a')?.focus();
      } else {
        mobileToggle.focus();
      }
    };

    mobileToggle.addEventListener('click', function () {
      setMobileNavOpen(!mobileNav.classList.contains('nav-open'));
    });

    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setMobileNavOpen(false));
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mobileNav.classList.contains('nav-open')) {
        setMobileNavOpen(false);
      }
    });
  }

  // ── STICKY HEADER SHADOW ────────────────────────────────
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // ── ACTIVE NAV LINK ─────────────────────────────────────
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav > ul > li:not(.care-nav-donate) a').forEach(link => {
    const linkPage = link.getAttribute('href');
    if (linkPage === currentPage ||
       (currentPage === '' && linkPage === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ── SCROLL REVEAL ───────────────────────────────────────
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, { threshold: 0.1 });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  // ── MOBILE TOGGLE BUTTON STYLING (in case header lacks CSS) ──
  document.querySelectorAll('.mobile-toggle').forEach(btn => {
    btn.style.cursor = 'pointer';
  });

});