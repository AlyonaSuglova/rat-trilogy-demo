/* A compact, self-contained note editor. It keeps the browser's own text selection and IME. */
(() => {
  'use strict';
  const svg = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const icons = {
    back: svg('<path d="M20 12H4m7-7-7 7 7 7"/>'),
    sun: svg('<circle cx="12" cy="12" r="4.3"/><path d="M12 1.8v2.6m0 15.2v2.6M1.8 12h2.6m15.2 0h2.6M4.8 4.8l1.8 1.8m10.8 10.8 1.8 1.8M4.8 19.2l1.8-1.8m10.8-10.8 1.8-1.8"/>'),
    moon: svg('<path d="M21 13.2A9.2 9.2 0 0 1 10.8 3 9.2 9.2 0 1 0 21 13.2Z"/>'),
  };
  const corners = (value, min, max) => Math.min(max,Math.max(min,value));
  function shorten(value, limit) {
    const clean = String(value || '').trim().replace(/[\r\n\t ]+/gu,' ');
    const chars = Array.from(clean);
    if (chars.length <= limit) return clean;
    return chars.slice(0,limit-1).join('').replace(/\s+\S{0,14}$/u,'') + '…';
  }
  window.mountWriter = (container, {text='', quote='', title='', reduced=false, save, cancel} = {}) => {
    const root = document.createElement('section');
    root.className = 'writer tw-night' + (reduced ? ' tw-still' : '');
    root.setAttribute('aria-label','Заметка');
    const fragment = shorten(quote, 88);
    root.innerHTML = [
      '<div class="tw-header">',
      '<button class="tw-back" type="button" aria-label="Назад без сохранения">' + icons.back + '</button>',
      '<h2>Заметка</h2><button class="tw-save" type="button">Сохранить</button></div>',
      '<div class="tw-source-area">',
      '<div class="tw-sheet">',
      '<div class="tw-paper">',
      '<div class="tw-source"><div class="tw-book"></div><blockquote></blockquote></div>',
      '<div class="tw-writing">',
      '<textarea aria-label="Текст заметки" placeholder="О&#160;чём вы&#160;подумали?" rows="3" spellcheck="true" autocapitalize="sentences" wrap="soft"></textarea>',
      '<div class="tw-measure" aria-hidden="true" data-literal></div>',
      '</div></div></div></div>',
      '<div class="tw-machine">',
      '<div class="tw-rail" aria-hidden="true"><div class="tw-roller"></div><div class="tw-ruler"></div>',
      '<div class="tw-carriage"><div class="tw-head"><div class="tw-arm"></div><div class="tw-lens"></div><div class="tw-brass"></div></div></div></div>',
      '<div class="tw-deck"><span class="tw-plate" aria-hidden="true">ネズミ</span><button type="button" class="tw-switch" aria-pressed="true" aria-label="Осветить весь лист" title="Осветить весь лист">'+ icons.moon +'</button></div></div>',
    ].join('');
    container.append(root);
    const find = name => root.querySelector(name);
    const input = find('textarea'), mirror = find('.tw-measure');
    const back = find('.tw-back'), submit = find('.tw-save'), lamp = find('.tw-switch');
    const source = find('.tw-source'), quoteEl = find('blockquote'), book = find('.tw-book');
    const area = find('.tw-source-area');
    const paper = find('.tw-paper'), sheet = find('.tw-sheet');
    const rail = find('.tw-rail'), carriage = find('.tw-carriage'), head = find('.tw-head');
    const prefix = document.createTextNode(''), caret = document.createElement('span'), suffix = document.createTextNode('');
    mirror.append(prefix, caret, suffix);
    book.textContent = shorten(title, 62);
    book.hidden = !book.textContent;
    quoteEl.textContent = fragment;
    quoteEl.hidden = !fragment;
    source.hidden = !fragment && book.hidden;
    input.value = String(text || '');
    input.setSelectionRange(input.value.length,input.value.length);
    const events = new AbortController();
    const on = (el,type,fn) => el.addEventListener(type,fn,{signal:events.signal});
    const viewport = window.visualViewport;
    const touch = window.matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
    let closed = false, delivered = false, composing = false;
    let x = 0, y = 0, line = 0, scheduled;
    let flash, feed, prevHeight = 0;
    function valid() { return Boolean(input.value.trim() || fragment); }
    function finish(accept) {
      if (closed || delivered || (accept && !valid())) return;
      delivered = true;
      if (accept) save?.(input.value);
      else cancel?.();
    }
    function size() {
      if (closed) return;
      const keyboard = viewport && window.innerHeight - viewport.height > 100 && viewport.scale < 1.1;
      root.classList.toggle('tw-native',Boolean(keyboard));
      root.style.setProperty('--tw-height',(viewport?.height || innerHeight)+'px');
      root.style.setProperty('--tw-top',(viewport?.offsetTop || 0)+'px');
      request();
    }
    function request() {
      if (closed || scheduled) return;
      scheduled = requestAnimationFrame(position);
    }
    // A mirror with the same width, tabs and wrapping keeps the lamp on the native caret,
    // including explicit newlines, a backward selection, long words and pasted paragraphs.
    function position() {
      scheduled = 0;
      if (closed) return;
      const end = input.selectionDirection === 'backward' ? input.selectionStart : input.selectionEnd;
      const before = input.value.slice(0,end), after = input.value.slice(end);
      prefix.data = before;
      caret.textContent = after ? String.fromCodePoint(after.codePointAt(0)) : '\u200b';
      suffix.data = after.slice(caret.textContent.length);
      const style = getComputedStyle(input), lineHeight = parseFloat(style.lineHeight);
      const paperCSS = getComputedStyle(paper), editorCSS = getComputedStyle(mirror.parentNode);
      const space = parseFloat(paperCSS.paddingTop) + parseFloat(paperCSS.paddingBottom) + source.offsetHeight + parseFloat(editorCSS.marginTop);
      const limit = Math.max(lineHeight,area.clientHeight - space - 8);
      const rows = Math.max(1,Math.floor(limit/lineHeight));
      const minRows = Math.min(rows, Math.max(2,Math.floor(rows * .77)));
      const desired = Math.min(rows,Math.max(minRows,Math.round(mirror.scrollHeight/lineHeight)));
      const height = Math.round(desired * lineHeight);
      if (prevHeight && !reduced && Math.abs(prevHeight-height)>12 && Math.abs(prevHeight-height)<48 && paper.animate) {
        feed?.cancel();
        feed=paper.animate([
          {transform:'translateY('+(height-prevHeight)+'px)'},
          {transform:'translateY(0px)'},
        ],{duration:142,easing:'cubic-bezier(.15,.83,.3,1)'});
      }
      prevHeight=height;
      if (input.offsetHeight !== height) input.style.height = height + 'px';
      const box = input.getBoundingClientRect();
      const bounds = mirror.getBoundingClientRect(), cursor = caret.getBoundingClientRect();
      const page = paper.getBoundingClientRect(), base = rail.getBoundingClientRect();
      const nextX = box.left + corners(cursor.left-bounds.left,0,box.width);
      const nextY = box.top + corners(cursor.top-bounds.top+cursor.height*.5-input.scrollTop,lineHeight*.44,box.height-lineHeight*.44);
      const nextLine = Math.round((cursor.top-bounds.top)/lineHeight);
      const movingBack = x && (nextLine !== line || nextX < x - 60);
      x = nextX; y = nextY; line = nextLine;
      const duration = reduced ? 0 : movingBack ? 180 : 66;
      carriage.style.transitionDuration = duration + 'ms';
      carriage.style.transform = 'translate3d(' + (x-base.left) + 'px,0,0)';
      paper.style.setProperty('--tw-x', (x-page.left) + 'px');
      paper.style.setProperty('--tw-top-band', Math.max(0,box.top-page.top-10) + 'px');
      paper.style.setProperty('--tw-rise', Math.max(28, page.bottom-y) + 'px');
      paper.style.setProperty('--tw-speed', duration + 'ms');
      sheet.classList.add('tw-ready');
    }
    function feedback() {
      if (reduced) return;
      if (touch && navigator.vibrate && navigator.userActivation?.hasBeenActive) {
        try { navigator.vibrate(6); } catch { /* Haptics are optional. */ }
      }
      if (!head.animate) return;
      flash?.cancel();
      flash = head.animate([{transform:'translateY(0)'},{transform:'translateY(-2.2px)',offset:.28},{transform:'translateY(0)'}],{duration:106,easing:'ease-out'});
    }
    function changed() {
      submit.disabled = !valid();
      feedback(); request();
    }
    function scrollToCaret() {
      cancelAnimationFrame(scheduled);
      position();
      const pos = caret.getBoundingClientRect().top-mirror.getBoundingClientRect().top;
      const lineHeight = parseFloat(getComputedStyle(input).lineHeight);
      const top = Math.floor(pos/lineHeight)*lineHeight;
      if (top < input.scrollTop) input.scrollTop=top;
      else if (top + lineHeight > input.clientHeight + input.scrollTop) input.scrollTop=top+lineHeight-input.clientHeight;
      request();
    }
    on(input,'input', () => {
      if (composing) request(); else changed();
    });
    on(input,'compositionstart',()=>{ composing=true; });
    on(input,'compositionend',()=>{ composing=false; changed(); });
    for (const type of ['select','click','keyup','scroll','focus']) on(input,type,request);
    on(document,'selectionchange',()=>{ if (document.activeElement===input) request(); });
    on(root,'keydown',e=>{
      if (e.isComposing || composing) return;
      if ((e.ctrlKey || e.metaKey) && (e.key==='Enter'||e.code==='KeyS')) {
        e.preventDefault(); finish(true);
      } else if (e.key==='Escape') {
        e.preventDefault(); finish(false);
      }
      e.stopPropagation();
    });
    on(back,'click',()=>finish(false));
    on(submit,'click',()=>finish(true));
    for (const button of [lamp,back,submit]) on(button,'pointerdown',e=>e.preventDefault());
    on(lamp,'click',()=>{
      const dark=root.classList.toggle('tw-night');
      lamp.innerHTML = dark ? icons.moon : icons.sun;
      lamp.title=dark ? 'Осветить весь лист' : 'Включить фонарик';
      lamp.setAttribute('aria-pressed',String(dark));
      lamp.setAttribute('aria-label',lamp.title);
    });
    size();
    submit.disabled = !valid();
    on(window,'resize',size);
    if (viewport) { on(viewport,'resize',size); on(viewport,'scroll',size); }
    const observer = new ResizeObserver(request);
    observer.observe(area); observer.observe(source);
    document.fonts?.ready.then(()=>{if(!closed) scrollToCaret();});
    scrollToCaret();
    input.focus({preventScroll:true});
    return {
      destroy() {
        if (closed) return;
        closed=true;
        events.abort(); observer.disconnect();
        cancelAnimationFrame(scheduled);
        flash?.cancel(); feed?.cancel();
        root.remove();
      },
    };
  };
})();
