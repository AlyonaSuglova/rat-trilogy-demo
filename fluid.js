// Only screen replacements and the journal's own grid can start an exposure.
// In particular, score changes and dialog content never trigger list effects.
(() => {
  'use strict';
  const app = document.getElementById('app');
  const contrast = matchMedia('(forced-colors: active)');
  let page;

  function expose(grid) {
    if (reduced() || document.hidden || contrast.matches) return;
    const journal = grid.matches('.tiles');
    const clip = grid.parentElement.getBoundingClientRect();
    const shots = [];
    for (const card of grid.children) {
      const rect = card.getBoundingClientRect();
      if (rect.bottom <= clip.top || rect.top >= clip.bottom) continue;
      // Sync with the existing game entrance or the journal's CSS stagger.
      const face = journal ? card.querySelector('.episodeTile') : card;
      const opening = face.getAnimations().find(a => a.id === 'opening' || a.animationName === 'fluidPrint');
      shots.push([face, opening?.effect.getTiming().delay || 0]);
    }
    for (const [face, delay] of shots) {
      const light = document.createElement('i');
      light.className = 'fluidLight';
      light.setAttribute('aria-hidden', 'true');
      light.style.setProperty('--light-delay', delay + 'ms');
      const clear = () => light.remove();
      light.addEventListener('animationend', clear, {once:true});
      light.addEventListener('animationcancel', clear, {once:true});
      face.append(light);
    }
  }

  // The selected word changes width between “Все” and “3D-сцены”.
  // Move one underline, so an opposite tap can reverse it in flight.
  function underline() {
    const rail = page?.querySelector('.dashFilters');
    const button = rail?.querySelector('button[aria-pressed=true]');
    if (!button) return;
    const range = document.createRange();
    range.selectNodeContents(button);
    const text = range.getBoundingClientRect();
    const box = rail.getBoundingClientRect();
    if (!text.width) return;
    rail.style.setProperty('--line-x', (text.left - box.left) + 'px');
    rail.style.setProperty('--line-y', (text.bottom - box.top + 2) + 'px');
    rail.style.setProperty('--line-k', text.width / 32);
    rail.setAttribute('data-line', '');
  }

  const resize = new ResizeObserver(underline);
  const changes = new MutationObserver(([change]) => {
    underline();
    expose(change.target);
  });
  function visibility() {
    if (page?.matches('.dashboard')) page.toggleAttribute('data-rest', document.hidden);
  }
  function mount() {
    if (page === app.firstElementChild) return;
    changes.disconnect();
    resize.disconnect();
    page = app.firstElementChild;
    if (page?.matches('.dashboard')) {
      const grid = page.querySelector('.tiles');
      visibility();
      changes.observe(grid, {childList:true});
      resize.observe(page.querySelector('.dashFilters'));
      expose(grid);
    } else if (page?.matches('.arcade')) {
      expose(page.querySelector('.arcade-grid'));
    }
  }
  document.addEventListener('visibilitychange', visibility);
  document.fonts.ready.then(underline);
  new MutationObserver(mount).observe(app, {childList:true});
  mount();
})();
