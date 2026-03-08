/* =============================================
   DIGITAL INDIA AWARENESS PORTAL
   script.js — All JavaScript Interactivity
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ════════════════════════════════════════════
  // 1. ACTIVE NAV LINK
  // ════════════════════════════════════════════
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav-overlay a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ════════════════════════════════════════════
  // 2. HAMBURGER MENU
  // ════════════════════════════════════════════
  const ham = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  if (ham && mobileNav) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      mobileNav.classList.toggle('show');
      document.body.style.overflow = mobileNav.classList.contains('show') ? 'hidden' : '';
    });
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        ham.classList.remove('open');
        mobileNav.classList.remove('show');
        document.body.style.overflow = '';
      });
    });
  }

  // ════════════════════════════════════════════
  // 3. SCROLL REVEAL ANIMATION
  // ════════════════════════════════════════════
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('in'), i * 90);
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealEls.forEach(el => revealObs.observe(el));

  // ════════════════════════════════════════════
  // 4. ANIMATED STAT COUNTERS
  // ════════════════════════════════════════════
  const counters = document.querySelectorAll('[data-count]');
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end    = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const dec    = (el.dataset.count.includes('.')) ? 1 : 0;
      const dur    = 1800;
      const t0     = performance.now();

      const tick = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + (end * ease).toFixed(dec) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObs.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(el => countObs.observe(el));

  // ════════════════════════════════════════════
  // 5. FAQ ACCORDION
  // ════════════════════════════════════════════
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if (!q || !a) return;

    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      faqItems.forEach(f => {
        f.classList.remove('open');
        f.querySelector('.faq-a')?.classList.remove('open');
      });
      // Toggle clicked
      if (!isOpen) {
        item.classList.add('open');
        a.classList.add('open');
      }
    });
  });

  // ════════════════════════════════════════════
  // 6. GUIDE TAB SWITCHER
  // ════════════════════════════════════════════
  const tabs   = document.querySelectorAll('.guide-tab');
  const panels = document.querySelectorAll('.guide-panel');
  if (tabs.length) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        const target = document.getElementById(tab.dataset.target);
        if (target) target.classList.add('active');
      });
    });
  }

  // ════════════════════════════════════════════
  // 7. SERVICES FILTER (services.html)
  // ════════════════════════════════════════════
  const filterBtns = document.querySelectorAll('.filter-btn');
  const svcCards   = document.querySelectorAll('.svc-card[data-cat]');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.cat;
        svcCards.forEach(card => {
          const show = cat === 'all' || card.dataset.cat === cat;
          card.style.opacity = show ? '1' : '0';
          card.style.transform = show ? 'scale(1)' : 'scale(0.92)';
          card.style.pointerEvents = show ? 'auto' : 'none';
          card.style.display = show ? '' : 'none';
        });
      });
    });
  }

  // ════════════════════════════════════════════
  // 8. FEEDBACK FORM VALIDATION
  // ════════════════════════════════════════════
  const form = document.getElementById('feedbackForm');
  if (form) {
    const rules = {
      fname:   { min: 2,  msg: 'Please enter your full name (at least 2 characters).' },
      email:   { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Enter a valid email address.' },
      phone:   { pattern: /^[6-9]\d{9}$/, msg: 'Enter a valid 10-digit Indian mobile number.', optional: true },
      state:   { required: true, msg: 'Please select your state.' },
      service: { required: true, msg: 'Please select a government service.' },
      rating:  { required: true, msg: 'Please select a rating.' },
      message: { min: 20, msg: 'Please write at least 20 characters of feedback.' },
    };

    function validate(id, value) {
      const rule = rules[id];
      if (!rule) return '';
      if (rule.optional && !value.trim()) return '';
      if (rule.min && value.trim().length < rule.min) return rule.msg;
      if (rule.pattern && !rule.pattern.test(value.trim())) return rule.msg;
      if (rule.required && !value.trim()) return rule.msg;
      return '';
    }

    function setErr(id, msg) {
      const el  = document.getElementById(id);
      const err = document.getElementById(id + 'Err');
      if (!el) return;
      el.classList.toggle('err', !!msg);
      if (err) { err.textContent = msg; err.classList.toggle('show', !!msg); }
    }

    // Live validation on blur
    Object.keys(rules).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('blur', () => setErr(id, validate(id, el.value)));
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      Object.keys(rules).forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const err = validate(id, el.value);
        if (err) valid = false;
        setErr(id, err);
      });

      if (valid) {
        const name = document.getElementById('fname').value.trim();
        const email = document.getElementById('email').value.trim();
        form.style.display = 'none';
        const toast = document.getElementById('successToast');
        if (toast) {
          toast.classList.add('show');
          toast.querySelector('.s-name').textContent = name;
          toast.querySelector('.s-email').textContent = email;
        }
      } else {
        // Scroll to first error
        const firstErr = form.querySelector('.err');
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  // ════════════════════════════════════════════
  // 9. BACK TO TOP BUTTON
  // ════════════════════════════════════════════
  const backTop = document.getElementById('backTop');
  if (backTop) {
    window.addEventListener('scroll', () => {
      backTop.classList.toggle('show', window.scrollY > 500);
    });
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ════════════════════════════════════════════
  // 10. TOOLTIP ON HOVER (data-tip attribute)
  // ════════════════════════════════════════════
  document.querySelectorAll('[data-tip]').forEach(el => {
    const tip = document.createElement('div');
    tip.textContent = el.dataset.tip;
    Object.assign(tip.style, {
      position: 'fixed',
      background: '#0D1B3E',
      color: '#fff',
      padding: '6px 13px',
      borderRadius: '8px',
      fontSize: '12px',
      fontWeight: '600',
      pointerEvents: 'none',
      opacity: '0',
      transition: '0.2s',
      zIndex: '9999',
      whiteSpace: 'nowrap',
      boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
    });
    document.body.appendChild(tip);

    el.addEventListener('mousemove', evt => {
      tip.style.opacity = '1';
      tip.style.left = (evt.clientX + 12) + 'px';
      tip.style.top  = (evt.clientY - 28) + 'px';
    });
    el.addEventListener('mouseleave', () => { tip.style.opacity = '0'; });
  });

}); // end DOMContentLoaded
