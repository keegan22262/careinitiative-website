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
      'care-footer-logo.webp'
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

  // ── SOCIAL SHARING ─────────────────────────────────────
  const nativeShareButtons = document.querySelectorAll('[data-native-share]');
  const shareStatus = document.querySelector('.social-share-status');
  nativeShareButtons.forEach(button => {
    button.addEventListener('click', async () => {
      shareStatus.hidden = true;
      shareStatus.textContent = '';

      const shareData = {
        title: 'CARE Initiative',
        text: 'Support CARE Initiative, a youth-led organisation building resilient communities in Migori County, Kenya.',
        url: 'https://careinitiative.ngo/',
      };

      try {
        if (navigator.share) {
          await navigator.share(shareData);
          return;
        }

        await navigator.clipboard.writeText(shareData.url);
        shareStatus.textContent = `Link copied. Paste it into ${button.dataset.nativeShare} to share: ${shareData.url}`;
      } catch (error) {
        if (error.name === 'AbortError') {
          return;
        }
        shareStatus.textContent = `Copy this link to share on ${button.dataset.nativeShare}: ${shareData.url}`;
      }

      shareStatus.hidden = false;
    });
  });

  // ── CONTACT FORM ───────────────────────────────────────
  const contactForm = document.querySelector('.ct-form');
  if (contactForm) {
    const status = contactForm.querySelector('.ct-form-status');
    const submitButton = contactForm.querySelector('.ct-submit');
    const submitLabel = submitButton.querySelector('span');
    const submitLabelDefault = submitLabel.textContent;
    const interestButtons = contactForm.querySelectorAll('[data-contact-interest]');

    interestButtons.forEach(button => {
      button.addEventListener('click', () => {
        const isSelected = button.getAttribute('aria-pressed') === 'true';
        button.setAttribute('aria-pressed', String(!isSelected));
        button.classList.toggle('sel', !isSelected);
      });
    });

    contactForm.addEventListener('submit', async event => {
      event.preventDefault();
      status.hidden = true;
      status.textContent = '';
      submitButton.disabled = true;
      submitLabel.textContent = 'Sending...';

      const payload = Object.fromEntries(new FormData(contactForm).entries());
      payload.interests = Array.from(interestButtons)
        .filter(button => button.getAttribute('aria-pressed') === 'true')
        .map(button => button.dataset.contactInterest);

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        let result;
        try {
          result = await response.json();
        } catch {
          throw new Error('The email service returned an unexpected response. Please email careinitiative13@gmail.com.');
        }

        if (!response.ok) {
          throw new Error(result.error || 'Your message could not be sent. Please try again.');
        }

        contactForm.reset();
        interestButtons.forEach(button => {
          const isSelected = button.dataset.defaultSelected === 'true';
          button.setAttribute('aria-pressed', String(isSelected));
          button.classList.toggle('sel', isSelected);
        });
        status.dataset.state = 'success';
        status.textContent = result.message;
      } catch (error) {
        status.dataset.state = 'error';
        status.textContent = error instanceof TypeError
          ? 'Unable to reach the email service. Please try again or email careinitiative13@gmail.com.'
          : error.message;
      } finally {
        status.hidden = false;
        submitButton.disabled = false;
        submitLabel.textContent = submitLabelDefault;
      }
    });
  }

});