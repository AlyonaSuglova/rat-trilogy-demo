/* One moving window over a fixed spectrum. Keep the buttons, focus, camera
   and swipe handlers intact. The bar uses the rail's children as its index. */
(() => {
  'use strict';
  const selector = '.jv-stops,.jv-sheets,.lens-stops,.prefOptions:not(.range),.nb-tabs,.nb-formats,.nb-tones,.m-box-cuts,.volpick,.contBar';
  const mounted = new WeakSet();
  const px = n => n.toFixed(3) + 'px';

  // Mirror the foreground only inside the window, so text changes colour
  // precisely at the moving edge, including on an interrupted transition.
  function foreground(button) {
    // Visit replaces the label on every camera move. A pseudo-element keeps
    // its transition even when the underlying text node has been replaced.
    if (button.parentElement.matches('.jv-stops')) {
      button.dataset.glideLabel = button.textContent;
      return;
    }
    if (button.querySelector(':scope > .glideInk')) return;
    const ink = document.createElement('i');
    ink.className = 'glideInk';
    ink.setAttribute('aria-hidden', 'true');
    for (const node of button.childNodes) {
      if (node.nodeType === 3) {
        const label = document.createElement('em');
        label.dataset.label = node.data;
        ink.append(label);
      } else if (node.matches?.('svg,.pauseIcon')) {
        ink.append(node.cloneNode(true));
      } else if (node.matches?.('span')) {
        const count = document.createElement('span');
        count.dataset.label = node.textContent;
        ink.append(count);
      }
    }
    button.append(ink);
  }

  function mount(rail) {
    if (mounted.has(rail)) return;
    const buttons = [...rail.querySelectorAll(rail.matches('.contBar') ? ':scope > .filter[aria-pressed]' : ':scope > button')];
    if (buttons.length < 2) return;
    mounted.add(rail);
    const swatches = rail.matches('.nb-tones');
    const inset = rail.matches('.lens-stops') ? 3 : 0;
    let frames;
    function select() {
      if (!frames) return;
      const index = buttons.findIndex(b => b.getAttribute('aria-pressed') === 'true');
      rail.toggleAttribute('data-glide-empty', index < 0);
      if (index < 0) return;
      const {x,y,w,h} = frames[index];
      rail.style.setProperty('--gx', px(x + inset));
      rail.style.setProperty('--gy', px(y + inset));
      rail.style.setProperty('--gw', px(w - inset * 2));
      rail.style.setProperty('--gh', px(h - inset * 2));
    }
    function layout() {
      if (!rail.isConnected || !rail.offsetWidth) return;
      const box = rail.getBoundingClientRect();
      const left = box.left + rail.clientLeft, top = box.top + rail.clientTop;
      frames = buttons.map(button => {
        const rect = button.getBoundingClientRect();
        return {x:rect.left-left, y:rect.top-top, w:rect.width, h:rect.height,
          bx:button.clientLeft, by:button.clientTop};
      });
      const strip = [];
      frames.forEach(({x,y,w,bx,by},i) => {
        if (swatches) return;
        const b = buttons[i];
        b.style.setProperty('--gx0', px(x+bx));
        b.style.setProperty('--gy0', px(y+by));
        // Use the journal's optical stops even for unequal button widths.
        const tint = tones[i%tones.length];
        strip.push(tint + ' ' + px(x+w*.24) + ' ' + px(x+w*.76));
      });
      if (!swatches) rail.style.setProperty('--glide-strip', 'linear-gradient(90deg,' + strip.join(',') + ')');
      select();
      rail.setAttribute('data-glide','');
    }
    // Visit.sync and the jukebox rewrite button contents on a state change.
    function sync() {
      if (!swatches) buttons.forEach(foreground);
      select();
    }
    sync();
    const observer = new MutationObserver(changes => {
      if (changes.some(c => c.type === 'attributes' || !c.addedNodes[0]?.classList?.contains('glideInk'))) sync();
    });
    observer.observe(rail, {subtree:true, childList:true, attributes:true, attributeFilter:['aria-pressed']});
    const size = new ResizeObserver(layout);
    size.observe(rail);
    buttons.forEach(button => size.observe(button));
  }

  // Screens and dialogs are created on demand. Ignore per-frame text updates.
  const scan = node => {
    if (node.nodeType !== 1 || !node.childElementCount) return;
    if (node.matches(selector)) mount(node);
    else node.querySelectorAll(selector).forEach(mount);
  };
  const views = new MutationObserver(changes => {
    for (const change of changes) for (const node of change.addedNodes) scan(node);
  });
  // The jukebox dialog is a sibling of both #dialog and #app.
  views.observe(document.body, {subtree:true,childList:true});
  scan(document.body);
})();
