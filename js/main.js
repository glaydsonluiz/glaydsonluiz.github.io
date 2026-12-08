/* ============================================================
   imcastro.space v2 — Editorial Curtain Transitions, Scroll Reveals,
   Reading Progress Bar, Drawer Menu & Archive Filters
   ============================================================ */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Inject Editorial Curtain overlay if not present
  let curtain = document.querySelector('.page-curtain');
  if (!curtain) {
    curtain = document.createElement('div');
    curtain.className = 'page-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = `
      <div class="page-curtain__lime"></div>
      <div class="page-curtain__bg"></div>
      <div class="page-curtain__label"></div>
    `;
    document.body.prepend(curtain);
  }
  const curtainLabel = curtain.querySelector('.page-curtain__label');

  // Play enter animation on page load
  if (!prefersReduced) {
    curtain.classList.add('is-entering');
    window.setTimeout(() => {
      curtain.classList.remove('is-entering');
    }, 820);
  }

  // Handle bfcache back/forward navigation cleanly
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      curtain.classList.remove('is-leaving', 'is-entering');
    }
  });

  // Intercept internal page links for smooth Editorial Curtain page-break transition
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http')) return;
    if (prefersReduced) return;

    e.preventDefault();
    const label = link.dataset.transitionLabel || link.textContent.trim().replace(/[→↗←]/g, '').trim() || 'CARREGANDO';
    if (curtainLabel) curtainLabel.textContent = `[ ${label} ]`;
    curtain.classList.remove('is-entering');
    curtain.classList.add('is-leaving');

    window.setTimeout(() => {
      window.location.href = href;
    }, 540);
  });

  // 2. Scroll Reveal Observer
  const revealEls = document.querySelectorAll('[data-reveal], [data-stagger]');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 3. Reading Progress Hairline
  const progressBar = document.querySelector('.reading-progress__bar');
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // 4. Mobile / Tablet Drawer Menu
  const menuBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const drawer = document.querySelector('.drawer-menu');
  if (menuBtn && drawer) {
    const setOpen = (open) => {
      drawer.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn.addEventListener('click', () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    drawer.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false);
    });
  }

  // 5. Archive Filters (trabalhos.html)
  const filterBtns = document.querySelectorAll('[data-filter]');
  const archiveRows = document.querySelectorAll('[data-category]');
  if (filterBtns.length && archiveRows.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        archiveRows.forEach((row) => {
          const cats = (row.dataset.category || '').split(' ');
          const show = cat === 'all' || cats.includes(cat);
          row.style.display = show ? '' : 'none';
        });
      });
    });
  }
})();
