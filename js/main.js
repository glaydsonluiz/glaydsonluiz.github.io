/* ============================================================
   imcastro.space v2 — Editorial Curtain Transitions, Scroll Reveals,
   Reading Progress Bar, Drawer Menu & Archive Filters
   ============================================================ */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Inject Editorial Curtain overlay if not present (1s lime preloader + giant case title)
  let curtain = document.querySelector('.page-curtain');
  if (!curtain) {
    curtain = document.createElement('div');
    curtain.className = 'page-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = `
      <div class="page-curtain__bg"></div>
      <div class="page-curtain__lime"></div>
      <div class="page-curtain__content">
        <span class="page-curtain__kicker"></span>
        <span class="page-curtain__label"></span>
      </div>
      <div class="page-curtain__bar"><div class="page-curtain__bar-fill"></div></div>
    `;
    document.body.prepend(curtain);
  }
  const curtainKicker = curtain.querySelector('.page-curtain__kicker');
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

  // Intercept internal page links for smooth 1s lime preloader transition with giant title
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http')) return;
    if (prefersReduced) return;

    e.preventDefault();
    const isEn = document.documentElement.lang.toLowerCase().startsWith('en');
    const isCaseLink = /(?:^|\/)cases\//.test(href) || /\/cases\//.test(window.location.pathname) && /\.html$/.test(href) && !href.includes('index') && !href.includes('trabalhos') && !href.includes('sobre');
    const rawLabel = link.dataset.transitionLabel || link.textContent.trim().replace(/[→↗←]/g, '').trim() || (isEn ? 'Loading' : 'Carregando');
    const label = (window.__castroTranslateLabel ? window.__castroTranslateLabel(rawLabel) : rawLabel);
    if (curtainKicker) {
      curtainKicker.textContent = isCaseLink
        ? (isEn ? '[ Opening case study ]' : '[ Abrindo case ]')
        : (isEn ? '[ Loading ]' : '[ Carregando ]');
    }
    if (curtainLabel) curtainLabel.textContent = label;
    curtain.classList.remove('is-entering');
    curtain.classList.add('is-leaving');

    window.setTimeout(() => {
      window.location.href = href;
    }, 1050);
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
  // 6. Name effect: on hover/tap, "Glaydson" slides in from the left and "Castro" from the right
  //    (hairlines draw with them); while moving, letters near the cursor lift and shift to a subtle green.
  const nameWrap = document.querySelector('.wordmark-text--name');
  const firstEl = document.querySelector('.wordmark-first');
  const lastEl = document.querySelector('.wordmark-last');
  if (nameWrap && firstEl && lastEl) {
    const split = (el) => {
      const text = el.textContent;
      el.setAttribute('aria-label', text);
      el.innerHTML = [...text].map((c) => `<span class="ch" aria-hidden="true">${c}</span>`).join('');
      return [...el.querySelectorAll('.ch')];
    };
    const firstChars = split(firstEl);
    const lastChars = split(lastEl);
    const allChars = [...firstChars, ...lastChars];

    let entering = false;
    const play = () => {
      if (prefersReduced || entering) return;
      entering = true;
      const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';
      const anims = [];
      firstChars.forEach((c, i) => {
        anims.push(c.animate(
          [{ transform: 'translateX(-0.6em)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
          { duration: 650, delay: i * 55, easing: ease, fill: 'backwards' }));
      });
      // Castro enters from the right: the last letter appears first
      lastChars.forEach((c, j) => {
        anims.push(c.animate(
          [{ transform: 'translateX(0.6em)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
          { duration: 650, delay: (lastChars.length - 1 - j) * 55, easing: ease, fill: 'backwards' }));
      });
      const drawLine = (el, pseudo) => el.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: 700, delay: 120, easing: ease, fill: 'backwards', pseudoElement: pseudo });
      try {
        anims.push(drawLine(firstEl, '::after'));
        anims.push(drawLine(lastEl, '::before'));
      } catch (e) { /* pseudoElement animations unsupported: lines simply stay visible */ }
      Promise.allSettled(anims.map((a) => a.finished)).then(() => { entering = false; });
    };

    const radius = () => nameWrap.getBoundingClientRect().width * 0.16;
    const follow = (e) => {
      const r = radius();
      allChars.forEach((c) => {
        const b = c.getBoundingClientRect();
        const d = Math.abs(e.clientX - (b.left + b.width / 2));
        c.style.setProperty('--lift', Math.max(0, 1 - d / r).toFixed(3));
      });
    };
    const reset = () => allChars.forEach((c) => c.style.setProperty('--lift', 0));

    nameWrap.addEventListener('pointerenter', (e) => { play(); follow(e); });
    nameWrap.addEventListener('pointermove', follow);
    nameWrap.addEventListener('pointerleave', reset);
    nameWrap.addEventListener('pointerdown', (e) => { play(); follow(e); });
  }
})();
