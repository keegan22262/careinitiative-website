/* ============================================================
   CARE INITIATIVE — MAIN JAVASCRIPT
   Mobile menu, smooth scroll, interactions
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  // ── MOBILE MENU TOGGLE ──────────────────────────────────
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileNav    = document.querySelector('.main-nav');

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', function () {
      mobileNav.classList.toggle('nav-open');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
      }
    });
  }

  // ── CLOSE MENU ON LINK CLICK ────────────────────────────
  const navLinks = document.querySelectorAll('.main-nav a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (mobileNav) mobileNav.classList.remove('nav-open');
    });
  });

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
  document.querySelectorAll('.main-nav a').forEach(link => {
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