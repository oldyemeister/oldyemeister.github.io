(() => {
  const root = document.documentElement;
  const basePath = document.body.dataset.goldenBase || '/golden/';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const overlay = document.querySelector('.page-wipe');
  const panes = [...overlay.children];
  // P4G section-entry adaptation: growing diamonds, solid cover, content reveal.
  function createDiamondWipe() {
    const diamondOverlay = document.querySelector('.diamond-wipe');
    if (!diamondOverlay || typeof diamondOverlay.replaceChildren !== 'function') return undefined;
    const COVER_MS = 620;
    const REVEAL_MS = 340;
    return {
      cover() {
        diamondOverlay.replaceChildren();
        const width = window.innerWidth;
        const height = window.innerHeight;
        const pitch = Math.max(180, width / 4);
        // A diamond's final radius must reach the corner between four centres.
        const side = pitch * Math.SQRT2 + 2;
        const fragment = document.createDocumentFragment();
        for (let y = 0; y <= height + pitch; y += pitch) {
          for (let x = 0; x <= width + pitch; x += pitch) {
            const diamond = document.createElement('i');
            Object.assign(diamond.style, {
              left: `${x - side / 2}px`, top: `${y - side / 2}px`,
              width: `${side}px`, height: `${side}px`
            });
            fragment.append(diamond);
          }
        }
        diamondOverlay.append(fragment);
        return [...diamondOverlay.children].map(diamond => diamond.animate([
          { transform: 'rotate(45deg) scale(0)', offset: 0 },
          { transform: 'rotate(45deg) scale(1)', offset: .84 },
          { transform: 'rotate(45deg) scale(1)', offset: 1 }
        ], { duration: COVER_MS, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }));
      },
      reveal() {
        return [diamondOverlay.animate([{ opacity: 1 }, { opacity: 0 }],
          { duration: REVEAL_MS, easing: 'ease-out', fill: 'both' })];
      },
      reset() { diamondOverlay.replaceChildren(); }
    };
  }
  const diamonds = window.goldenDiamondWipe || createDiamondWipe();
  let busy = false;
  let animations = [];
  let recoveryTimer;
  let transitionVersion = 0;
  let pendingDiamondUrl;

  // Split visible text only. Preserve spaces, word wrapping, existing icons,
  // semantic headings, and one continuous accessible label for each text node.
  const targets = document.querySelectorAll([
    '.site-identity > span:last-child', '.text-link',
    '.project-links a', '.contact-links a', '.case-study-source',
    'h1', 'h2', '.project-content h3', '#home .hero-reference-copy p'
  ].join(','));
  targets.forEach(target => {
    if (target.closest('.hero-title-art')) return;
    target.classList.add('kinetic-text');
    const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.textContent.trim() && !node.parentElement.closest('[aria-hidden], .sr-only')
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let index = 0;
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      const accessible = document.createElement('span');
      accessible.className = 'sr-only';
      accessible.textContent = node.textContent;
      const visual = document.createElement('span');
      visual.className = 'kinetic-label';
      visual.setAttribute('aria-hidden', 'true');
      node.textContent.split(/(\s+)/).forEach(word => {
        if (!word) return;
        if (/^\s+$/.test(word)) { visual.append(word); return; }
        const group = document.createElement('span');
        group.className = 'kinetic-word';
        [...word].forEach(character => {
          const letter = document.createElement('span');
          letter.className = 'kinetic-letter';
          letter.style.setProperty('--letter-delay', `${index++ % 12 * 18}ms`);
          letter.textContent = character;
          group.append(letter);
        });
        visual.append(group);
      });
      fragment.append(accessible, visual);
      node.replaceWith(fragment);
    });
  });

  function reset() {
    transitionVersion += 1;
    animations.forEach(animation => animation.cancel());
    animations = [];
    root.classList.remove('golden-arriving', 'golden-navigating', 'golden-diamond', 'golden-diamond-covered');
    diamonds?.reset();
    pendingDiamondUrl = undefined;
    clearTimeout(window.goldenArrivalTimeout);
    clearTimeout(recoveryTimer);
    busy = false;
  }

  function wipeTiming() {
    const style = getComputedStyle(root);
    const duration = Number.parseFloat(style.getPropertyValue('--wipe-duration'));
    const stagger = Number.parseFloat(style.getPropertyValue('--wipe-stagger'));
    return {
      duration: Number.isFinite(duration) ? Math.max(0, duration) : 550,
      stagger: Number.isFinite(stagger) ? Math.max(0, stagger) : 80
    };
  }

  function recoveryDelay() {
    const { duration, stagger } = wipeTiming();
    return 2 * (duration + stagger * (panes.length - 1)) + 5000;
  }

  async function sweep(entering, diamond = false) {
    if (diamond) {
      animations = entering ? diamonds.cover() : diamonds.reveal();
      await Promise.all(animations.map(animation => animation.finished.catch(() => {})));
      return;
    }
    const { duration, stagger } = wipeTiming();
    const offset = entering ? -130 : 130;
    animations = panes.map((pane, index) => pane.animate([
      { transform: `translateX(${entering ? offset : 0}%) skewX(-12deg)` },
      { transform: `translateX(${entering ? 0 : offset}%) skewX(-12deg)` }
    ], { duration, delay: index * stagger, easing: 'cubic-bezier(.75,0,.2,1)', fill: 'both' }));
    await Promise.all(animations.map(animation => animation.finished.catch(() => {})));
  }

  function arrive() {
    const diamond = root.classList.contains('golden-diamond') && Boolean(diamonds);
    reset();
    if (motion.matches || !Element.prototype.animate) return;
    busy = true;
    root.classList.add('golden-arriving');
    if (diamond) root.classList.add('golden-diamond');
    const version = transitionVersion;
    recoveryTimer = setTimeout(reset, recoveryDelay());
    sweep(false, diamond).finally(() => { if (version === transitionVersion) reset(); });
  }
  if (root.classList.contains('golden-arriving')) arrive();
  window.addEventListener('pageshow', event => {
    // A cached page is already visible. Covering it now creates a yellow flash.
    if (event.persisted) reset();
  });
  // Native Back/Forward restores scroll without an extra arrival curtain.
  window.addEventListener('popstate', reset);
  window.addEventListener('pagehide', reset);
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    const destination = pendingDiamondUrl;
    reset();
    if (destination) location.assign(destination);
  });

  // The fixed HUD documents real browser focus/activation behavior. Tab and
  // the arrow keys stay native; the open menu handles its own arrow keys.
  const hud = document.querySelector('.golden-hud');
  const menuTrigger = document.querySelector('[data-menu-toggle]');
  hud.querySelectorAll('[data-hud-menu-toggle]').forEach(button => {
    button.addEventListener('click', () => {
      menuTrigger?.focus({ preventScroll: true });
      menuTrigger?.click();
    });
  });
  const sizeHud = () => {
    root.style.setProperty('--hud-height', `${hud.getBoundingClientRect().height}px`);
  };
  if ('ResizeObserver' in window) new ResizeObserver(sizeHud).observe(hud);
  else window.addEventListener('resize', sizeHud);
  sizeHud();

  // Esc toggles the navigation menu on every page. It never leaves the page,
  // so a game in progress isn't lost. The menu itself closes on Esc first.
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || document.fullscreenElement ||
        event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"], dialog')) return;
    event.preventDefault();
    if (event.repeat || busy) return;
    menuTrigger?.focus({ preventScroll: true });
    menuTrigger?.click();
  });

  document.addEventListener('click', async event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.hasAttribute('download') || (link.target && link.target !== '_self') ||
        link.classList.contains('skip-link')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(basePath) ||
        url.pathname.startsWith('/original/') ||
        motion.matches || !Element.prototype.animate) return;
    if (busy) { event.preventDefault(); return; }
    const samePage = url.pathname === location.pathname && url.search === location.search;
    let destination;
    if (samePage) {
      try { destination = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1))); }
      catch { return; }
      if (!destination) return;
    }
    event.preventDefault();
    busy = true;
    const diamond = !samePage && Boolean(diamonds) && Boolean(link.closest('#projects')) &&
      url.pathname.startsWith(`${basePath}projects/`);
    if (diamond) {
      root.classList.add('golden-diamond');
      pendingDiamondUrl = url.href;
    }
    const version = transitionVersion;
    root.classList.add('golden-navigating');
    // Also recovers from failed/cancelled document loads.
    recoveryTimer = setTimeout(reset, recoveryDelay());
    await sweep(true, diamond);
    if (version !== transitionVersion) return;
    if (samePage) {
      history.pushState(null, '', url);
      destination.querySelectorAll('.reveal-item').forEach(el => el.classList.add('is-revealed'));
      destination.scrollIntoView({ behavior: 'instant', block: 'start' });
      const hadTabindex = destination.hasAttribute('tabindex');
      if (!hadTabindex) destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
      if (!hadTabindex) destination.addEventListener('blur', () => destination.removeAttribute('tabindex'), { once: true });
      animations.forEach(animation => animation.cancel());
      await sweep(false);
      if (version === transitionVersion) reset();
    } else {
      if (diamond) root.classList.add('golden-diamond-covered');
      try { sessionStorage.setItem('golden-arrival', JSON.stringify({ url: url.href, time: Date.now(), effect: diamond ? 'diamond' : 'panes' })); }
      catch { /* The outgoing wipe still works without storage. */ }
      location.assign(url.href);
    }
  });
})();
