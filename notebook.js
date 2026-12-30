/* Positions are paragraph IDs and UTF-16 offsets in the original prose.
   Numbered references, buttons and other reading controls are never counted. */
(() => {
  'use strict';
  let refresh = null;
  let clearSelection = () => window.getSelection()?.removeAllRanges();
  // The reader ties short words to their neighbours. A stored or copied
  // passage uses plain spaces, without changing its UTF-16 offsets.
  const plain = text => text.replace(/[\u00a0\u202f]/g,' ');
  const typeset = text => bindWords(text);

  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const notePaths = {
    note: '<path d="M12 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6"/><path d="m9 15 1-4 8.3-8.3a1.5 1.5 0 0 1 2.1 0l.9.9a1.5 1.5 0 0 1 0 2.1L13 14l-4 1Zm8-11 3 3"/>',
    share: '<path d="M7 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1M12 15V2.5m-4 4 4-4 4 4"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16a3 3 0 0 1-2-2.8V6a3 3 0 0 1 3-3h7.2A3 3 0 0 1 16 5"/>',
    marker: '<path d="m5 13 10-10a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3L11 19l-6-6Zm1 1-3 4 3 3 4-3m-7 3h3m8 0h7"/>',
    trash: '<path d="M3 6h18M9 6V4a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 4v2m-9.5 0 .9 13A2.2 2.2 0 0 0 8.6 21h6.8a2.2 2.2 0 0 0 2.2-2l.9-13M10 10v7m4-7v7"/>'
  };
  const glyph = icon => notePaths[icon] ?
    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${notePaths[icon]}</svg>` : ico(icon,19);
  function action(label, icon, click, cls = 'nb-icon', caption = '') {
    const button = make('button',cls);
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label',label);
    if (icon) button.insertAdjacentHTML('beforeend',glyph(icon));
    if (caption) button.append(caption);
    button.onclick = click;
    return button;
  }
  const same = (a,b) => a.v===b.v && a.c===b.c && a.p===b.p;
  const bookOf = entry => BOOKS[entry.v];
  const source = entry => bookOf(entry).title + ' · ' + bookOf(entry).chapters[entry.c].short;
  const momentOf = entry => entry.event && bookOf(entry).events.find(e=>e.id===entry.event);
  function changed() {
    persist();
    refresh?.();
  }
  function saveEntry(entry,text) {
    if (!S.notes.includes(entry)) {
      entry.created = Date.now();
      S.notes.push(entry);
    }
    entry.updated = Date.now();
    entry.text = plain(text.trim());
    if (entry.quote) entry.quote = plain(entry.quote);
    changed();
  }

  function viewport() {
    const vv=window.visualViewport;
    const x=vv?.offsetLeft||0, y=vv?.offsetTop||0;
    return {left:x+9, top:y+9, right:x+(vv?.width||innerWidth)-9, bottom:y+(vv?.height||innerHeight)-9};
  }
  // A range may span a page break. Only fragments in the visible column
  // should affect placement, even when both pages share the same y position.
  function visibleBox(area,el,view) {
    const host=el.getBoundingClientRect();
    const left=Math.max(view.left,host.left), right=Math.min(view.right,host.right);
    const top=Math.max(view.top,host.top), bottom=Math.min(view.bottom,host.bottom);
    const box={left:right,right:left,top:bottom,bottom:top};
    for (const r of area.getClientRects()) {
      if (!r.width || !r.height || r.right<=left || r.left>=right || r.bottom<=top || r.top>=bottom) continue;
      box.left=Math.min(box.left,Math.max(left,r.left));
      box.right=Math.max(box.right,Math.min(right,r.right));
      box.top=Math.min(box.top,Math.max(top,r.top));
      box.bottom=Math.max(box.bottom,Math.min(bottom,r.bottom));
    }
    return box.left<box.right ? box : null;
  }
  function positionAt(node,box,view) {
    const center=box ? (box.left+box.right)/2 : (view.left+view.right)/2;
    const h=node.offsetHeight, w=node.offsetWidth;
    let top=(view.top+view.bottom-h)/2;
    if (box) {
      const below=view.bottom-box.bottom, above=box.top-view.top;
      top=below>=h+9 || below>=above ? box.bottom+9 : box.top-h-9;
    }
    node.style.left=Math.round(Math.max(view.left,Math.min(view.right-w,center-w/2)))+'px';
    node.style.top=Math.round(Math.max(view.top,Math.min(view.bottom-h,top)))+'px';
  }
  function quickEdit(entry,back,anchor) {
    const leave=()=>{ dismiss(); back?.(); };
    dialog('nb-pop',entry.text?'Изменить заметку':'Добавить заметку',
      '<header class="nb-source">'+glyph('note')+'<span></span></header><blockquote id="nb-fragment"></blockquote><textarea aria-label="Текст заметки" aria-describedby="nb-fragment" rows="3" placeholder="Напишите заметку" spellcheck="true" autofocus></textarea><div class="nb-pop-actions"></div>',leave);
    const area=modal.querySelector('textarea');
    const excerpt=modal.querySelector('blockquote');
    modal.querySelector('.nb-source span').textContent=typeset(bookOf(entry).chapters[entry.c].short);
    modal.style.setProperty('--noteTone',tones[entry.v]);
    excerpt.textContent=typeset(entry.quote);
    area.value=entry.text||'';
    const save=action('Сохранить заметку',null,()=>{
      if (save.disabled) return;
      saveEntry(entry,area.value);
      leave();
      if (!back) tip('Заметка сохранена');
    },'nb-pop-save','Сохранить');
    modal.lastElementChild.append(action('Отмена',null,leave,'nb-pop-cancel','Отмена'),save);
    const update=()=>{ save.disabled=!area.value.trim(); };
    area.oninput=update;
    area.onkeydown=e=>{
      if (e.key==='Enter' && (e.ctrlKey||e.metaKey) && !e.isComposing) { e.preventDefault(); save.click(); }
    };
    update();
    const events=new AbortController();
    const options={signal:events.signal};
    if (anchor?.area instanceof Range && CSS.highlights && window.Highlight) {
      CSS.highlights.set('nb-draft',new Highlight(anchor.area));
    }
    function place() {
      const view=viewport();
      modal.style.maxWidth=view.right-view.left+'px';
      modal.style.maxHeight=view.bottom-view.top+'px';
      modal.classList.toggle('nb-compact',view.bottom-view.top<335);
      
      positionAt(modal,null,view);
    }
    window.addEventListener('resize',place,options);
    window.visualViewport?.addEventListener('resize',place,options);
    window.visualViewport?.addEventListener('scroll',place,options);
    modal.addEventListener('click',e=>{
      if (e.target!==modal || area.value!==(entry.text||'')) return;
      const r=modal.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) leave();
    },options);
    disposeDialog=()=>{
      events.abort();
      CSS.highlights?.delete('nb-draft');
      modal.style.removeProperty('--noteTone');
      for (const key of ['maxWidth','maxHeight','left','top']) modal.style[key]='';
    };
    place();
    area.focus({preventScroll:true});
    area.setSelectionRange(area.value.length,area.value.length);
  }
  function edit(entry, back = null, anchor = null) {
    clearSelection();
    if (!entry.event) return quickEdit(entry,back,anchor);
    const event = momentOf(entry);
    const leave = () => { dismiss(); back?.(); };
    dialog('nb-editor','Заметка','',leave);
    const writer = mountWriter(modal,{
      quote:entry.quote,
      title:typeset(event ? event.title : source(entry)),
      text:entry.text || '',
      reduced:reduced(),
      save(text) {
        saveEntry(entry,text);
        if(event?.kind==='note'&&text.trim())remember(event);
        leave();
        if (!back) tip(entry.text ? 'Заметка сохранена' : 'Цитата сохранена');
      },
      cancel:leave
    });
    if(event?.kind==='note')$('textarea',modal).placeholder=event.v===3?'Каким вам запомнился отель во сне?':'Что для вас значит хороший текст?';
    disposeDialog = () => writer.destroy();
  }
  window.writeMoment = e => {
    const {v,c,p,id} = e;
    const entry = S.notes.find(n=>n.v===v && n.event===id) || {v,c,p,event:id,quote:'',text:''};
    
    edit(entry);
  };

  function remove(entry, next) {
    const list = S.pins.includes(entry) ? S.pins : S.notes;
    const i = list.indexOf(entry);
    if (i !== -1) { list.splice(i,1); changed(); }
    next?.();
  }
  function confirmDelete(entry, next) {
    const cancel = () => { dismiss(); next?.(); };
    const what = S.pins.includes(entry) ? 'закладку' : entry.quote ? (entry.text ? 'цитату и заметку' : 'цитату') : 'заметку';
    const title = 'Удалить ' + what + '?';
    dialog('nb-confirm', title, '<div class="nb-question"><h2></h2><div></div></div>', cancel);
    const pane = modal.firstElementChild;
    pane.querySelector('h2').textContent = typeset(title);
    pane.querySelector('div').append(
      action('Отмена',null,cancel,'nb-neutral','Отмена'),
      action('Удалить',null,() => { dismiss(); remove(entry,next); },'nb-danger','Удалить')
    );
  }
  async function share(entry) {
    const text=plain(entry.quote)+'\n\nХаруки Мураками · '+source(entry);
    if (navigator.share) {
      try { await navigator.share({title:source(entry),text}); return; }
      catch (err) { if (err.name==='AbortError') return; }
    }
    copy({quote:text},null,'Цитата с\u00a0подписью скопирована');
  }
  async function copy(entry, button,success='Скопировано') {
    const str = plain(entry.quote || entry.text);
    let ok = false;
    try { await navigator.clipboard.writeText(str); ok = true; }
    catch {
      const box = make('textarea','nb-clipboard');
      box.value = str;
      box.readOnly = true;
      const focus = document.activeElement;
      (modal.open ? modal : document.body).append(box);
      box.focus({preventScroll:true});
      box.select();
      try { ok = document.execCommand('copy'); } catch {}
      box.remove();
      focus?.focus({preventScroll:true});
    }
    const msg=ok ? success : 'Нет доступа к\u00a0буферу обмена';
    if (!modal.open) tip(msg);
    else if (button?.isConnected) {
      const status = modal.querySelector('.nb-feedback');
      if (status) {
        status.textContent = msg;
        setTimeout(() => { if (status.isConnected) status.textContent = ''; },2000);
      }
    }
  }

  window.notebook = function notebook(preferred = '', scroll = 0) {
    clearSelection();
    const tabs = [
      ['pins','Закладки',S.pins,'Нажмите на закладку вверху страницы, чтобы запомнить место в книге'],
      ['quotes','Цитаты',S.notes.filter(n=>n.quote),'Выделите фразу в книге и нажмите на маркер, чтобы сохранить её здесь'],
      ['notes','Заметки',S.notes.filter(n=>n.text),'Выделите фразу и нажмите на карандаш или запишите мысль в эпизоде']
    ];
    let current = tabs.find(t=>t[0]===preferred) || tabs.find(t=>t[2].length) || tabs[0];
    sheet('Сохранённое','<div class="nb-tabs" role="group" aria-label="Разделы"></div><div class="nb-stack"></div><div class="nb-feedback" role="status"></div>','nb-library');
    const nav = $('.nb-tabs',modal), stack = $('.nb-stack',modal);
    const buttons = tabs.map(t => {
      const button = action(t[1],null,()=>{
        if(current===t)return;
        current=t;render();stack.scrollTop=0;
        floatIn(stack,19,0,465)
      },'nb-tab',t[1]);
      button.append(make('span','',t[2].length));
      nav.append(button);
      return button;
    });
    function render() {
      const [tab,,records,empty] = current;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(tabs[i]===current)));
      stack.replaceChildren();
      if (!records.length) {
        const blank = make('div','nb-empty');
        blank.insertAdjacentHTML('beforeend',ico({pins:'bookmark',quotes:'quote',notes:'note'}[tab],32));
        blank.append(make('p','',typeset(empty)));
        stack.append(blank);
        return;
      }
      const pins = tab==='pins';
      for (const item of [...records].sort((a,b)=>(b.updated||b.created)-(a.updated||a.created))) {
        const row = make('article','nb-row');
        row.style.setProperty('--tone',tones[item.v]);
        const header = make('div','nb-meta');
        const book = make('span','',typeset(bookOf(item).title));
        const page=pins&&Number.isInteger(item.place?.page)?' · стр. '+(item.place.page+1):'';
        header.append(book,make('span','',bookOf(item).chapters[item.c].short+page));
        const sourceText=pins ? (item.from?'…':'')+strip(availablePassage(item.v,item.p)).slice(item.from||0).trimStart() : item.quote;
        const jump = action('Перейти к тексту',null,()=>{
          openRead(item.v,item.c,item.p);
          if(item.place && reachedText(item.v,item.p) && (pins||item.place.layout===readerFlush?.current().layout))readerFlush?.restorePosition(item.place)
        },'nb-jump');
        jump.append(header);
        if (sourceText&&reachedText(item.v,item.p)) jump.append(make('span',pins?'nb-passage':'nb-quote',typeset(sourceText)));
        const event = momentOf(item);
        if (event) jump.append(make('span','nb-event',typeset(event.title)));
        if (item.text) jump.append(make('span','nb-comment',item.text));
        const actions = make('div','nb-actions');
        const back = () => { const y = stack.scrollTop; return () => notebook(tab,y); };
        const read = action('К тексту','book',jump.onclick,'nb-read','К тексту');
        actions.append(read);
        if (!pins) {
          actions.append(action(item.text?'Изменить заметку':'Добавить заметку','note',()=>edit(item,back())));
          if (item.quote) actions.append(action('Карточка цитаты','quote',()=>card(item,back())));
          actions.append(action('Копировать','copy',e=>copy(item,e.currentTarget)));
        }
        actions.append(action('Удалить','trash',()=>confirmDelete(item,back())));
        row.append(jump,actions);
        stack.append(row);
      }
      stack.scrollTop = 0;
    }
    render();
    stack.scrollTop = scroll;
  };

  // Walk the existing text nodes rather than replacing the HTML of a paragraph.
  const textRuns = p => {
    const out = [];
    const walker = document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
    let at = 0, node;
    while ((node=walker.nextNode())) {
      if (!node.length || node.parentElement.closest('button,.fn,[aria-hidden=true]')) continue;
      out.push({node,at});
      at += node.length;
    }
    return out;
  };

  function rangeEntry(el,range,v,c) {
    const inside = el.contains(range.startContainer) && el.contains(range.endContainer);
    if (!inside || range.collapsed) return;
    let first, last;
    const lines = [];
    const para = range.commonAncestorContainer.parentElement?.closest('p[data-p]');
    const candidates = para ? [para] : el.querySelectorAll('p[data-p]');
    for (const p of candidates) {
      if (!range.intersectsNode(p)) continue;
      let text = '', start;
      for (const {node,at} of textRuns(p)) {
        if (!range.intersectsNode(node)) continue;
        const lo = node===range.startContainer ? range.startOffset : 0;
        const hi = node===range.endContainer ? range.endOffset : node.length;
        if (hi<=lo) continue;
        start ??= at + lo;
        text += node.data.slice(lo,hi);
      }
      if (!text.trim()) continue;
      const index = +p.dataset.p;
      first ??= {v,c,p:index,start:start+text.length-text.trimStart().length};
      last = {endP:index,end:start+text.trimEnd().length};
      lines.push(plain(text.trim()));
    }
    if (!first) return;
    return {...first,...last,quote:lines.join('\n'),text:'',place:readerFlush?.current()};
  }

  // Two pages of the same long paragraph should have different previews.
  // Store only the first visible character's offset, never a copy of the page.
  function pageOffset(el,p) {
    const para=el.querySelector('p[data-p="'+p+'"]');
    if (!para) return 0;
    const view=viewport(), range=document.createRange();
    for (const {node,at} of textRuns(para)) {
      range.selectNodeContents(node);
      if (!visibleBox(range,el,view)) continue;
      let left=1, right=node.length;
      while (left<right) {
        const mid=Math.floor((left+right)/2);
        range.setEnd(node,mid);
        if (visibleBox(range,el,view)) right=mid;
        else left=mid+1;
      }
      return at+left-1;
    }
    return 0;
  }

  function paint(el, notes, anchors) {
    const x = el.scrollLeft, y = el.scrollTop;
    const touched = new Set();
    for (const mark of el.querySelectorAll('mark.nb-highlight')) {
      touched.add(mark.parentNode);
      mark.replaceWith(document.createTextNode(mark.textContent));
    }
    touched.forEach(p=>p.normalize());
    if (notes.length) for (const p of el.querySelectorAll('p[data-p]')) {
      const index = +p.dataset.p;
      const relevant = notes.filter(n=>n.p<=index && index<=n.endP);
      if (!relevant.length) continue;
      const ranges = relevant.map(n=>({
        start: n.p===index ? n.start : 0, end: n.endP===index ? n.end : Infinity, entry:n
      })).sort((a,b)=>b.entry.updated-a.entry.updated);
      for (const {node,at} of textRuns(p)) {
        // Split only at range edges. An overlap is painted once and opens the newest note.
        const end = at + node.length;
        const cuts = new Set([at,end]);
        for (const r of ranges) {
          if (r.start>at && r.start<end) cuts.add(r.start);
          if (r.end>at && r.end<end) cuts.add(r.end);
        }
        const parts = [...cuts].sort((a,b)=>a-b);
        const frag = document.createDocumentFragment();
        for (let i=0;i<parts.length-1;i++) {
          const left = parts[i], right = parts[i+1];
          const text = node.data.slice(left-at,right-at);
          const hit = ranges.find(r=>r.start<=left && r.end>=right);
          if (!hit) { frag.append(text); continue; }
          const mark = make('mark','nb-highlight',text);
          anchors.set(mark,hit.entry);
          mark.tabIndex = 0;
          mark.setAttribute('role','button');
          mark.setAttribute('aria-haspopup','true');
          if (hit.entry.text) mark.classList.add('nb-has-note');
          frag.append(mark);
        }
        node.replaceWith(frag);
      }
    }
    if (el.scrollLeft!==x || el.scrollTop!==y) el.scrollTo({left:x,top:y,behavior:'instant'});
  }

  window.bindNotes = (el,position) => {
    const {v,c} = state;
    const pin = $('#bookmarkCurrent');
    const anchors = new WeakMap();
    const events = new AbortController();
    const on = (target,key,fn,capture=false) => target?.addEventListener(key,fn,{capture,signal:events.signal});
    let raf=0, syncFrame=0, current=null, area=null, anchored=false;
    const pinsHere = () => { const p=position(); return S.pins.find(n=>n.v===v&&n.c===c&&(n.place&&readerFlush?.indexAt?readerFlush.indexAt(n.place)===readerFlush.current().page:n.p===p)); };
    function paintPin() {
      if (!pin) return;
      const active=!!pinsHere();
      const label = active ? 'Убрать закладку' : 'Добавить закладку';
      pin.setAttribute('aria-pressed',String(active));
      pin.setAttribute('aria-label',label);
      pin.title = label;
    }
    function repaint() {
      paintPin();
      paint(el,S.notes.filter(n=>n.v===v && n.c===c && n.quote),anchors);
    }
    on(pin,'click',() => {
      const here = pinsHere();
      if (here) { remove(here); tip('Закладка удалена'); }
      else {
        const p=position();
        S.pins.push({v,c,p,from:pageOffset(el,p),place:readerFlush?.current(),created:Date.now()});
        persist(); paintPin(); tip('Закладка добавлена');
      }
    });
    function hide() {
      toolsBar.hidden = true;
      toolsBar.replaceChildren();
      current = area = null;
      anchored = false;
    }
    function reset() { hide(); window.getSelection()?.removeAllRanges(); }
    function place() {
      if (!area || modal.open) { hide(); return; }
      const view=viewport(), box=visibleBox(area,el,view);
      if (!box) { toolsBar.hidden = true; return; }
      toolsBar.hidden = false;
      toolsBar.style.maxWidth=view.right-view.left+'px';
      toolsBar.dataset.edge=box.bottom+toolsBar.offsetHeight+9<=view.bottom?'bottom':'top';
      positionAt(toolsBar,box,view);
    }
    function tools(entry,region,fromMark=false) {
      const saved = S.notes.includes(entry);
      if (current && area && current.p===entry.p && current.start===entry.start &&
          current.endP===entry.endP && current.end===entry.end && anchored===fromMark) {
        area=region; place(); return;
      }
      const entering=toolsBar.hidden;
      current=entry; area=region; anchored=fromMark;
      toolsBar.setAttribute('aria-label','Действия с цитатой');
      toolsBar.setAttribute('role','group');
      toolsBar.replaceChildren();
      const use = fn => () => { reset(); fn(entry); };
      toolsBar.append(
        action(entry.text?'Изменить заметку':'Добавить заметку','note',()=>edit(entry,null,{area:area.cloneRange?.()||area,el})),
        action('Карточка цитаты','share',use(card)),
        action('Копировать цитату','copy',use(copy)),
        saved ? action('Удалить выделение','trash',use(n=>confirmDelete(n))) :
          action('Сохранить выделение','marker',use(n=>{ saveEntry(n,''); tip('Цитата сохранена'); }),'nb-marker')
      );
      place();
      // Keep the bar steady as the native selection handles move.
      if (entering && !reduced() && !toolsBar.hidden) {
        const lift = toolsBar.dataset.edge==='top' ? '6px' : '-6px';
        toolsBar.animate([{opacity:0,transform:'translateY('+lift+') scale(.93)'},{opacity:1,transform:'none'}],
          {duration:230,easing:'cubic-bezier(.15,.83,.26,1)'});
      }
    }
    function observe() {
      syncFrame=0;
      if (modal.open) { hide(); return; }
      const sel=window.getSelection();
      if (!sel?.rangeCount || sel.isCollapsed) { if (!anchored) hide(); return; }
      const range=sel.getRangeAt(0);
      const entry = rangeEntry(el,range,v,c);
      if (!entry) { hide(); return; }
      const existing = S.notes.find(n=>same(n,entry) && n.start===entry.start && n.endP===entry.endP && n.end===entry.end);
      tools(existing||entry,range);
    }
    function sync() {
      if (!syncFrame) syncFrame=requestAnimationFrame(observe);
    }
    function scroll() {
      if (raf) return;
      raf=requestAnimationFrame(()=>{ raf=0; paintPin(); if (area) place(); });
    }
    function showMark(e) {
      const mark = e.target.closest('mark.nb-highlight');
      if (!mark || !anchors.has(mark) || !window.getSelection()?.isCollapsed) return;
      e.stopPropagation();
      if (area===mark) hide(); else tools(anchors.get(mark),mark,true);
    }
    // Native selection handles remain in charge. A few WebViews dispatch a
    // normal tap after a held touch instead of selecting the word.
    let hold=null, skipTapUntil=0;
    on(el,'touchstart',e=>{
      const finger=e.touches[0];
      hold=null;
      if (e.touches.length!==1 || !e.target.closest('p[data-p]') || e.target.closest('button')) return;
      hold={x:finger.clientX,y:finger.clientY,at:performance.now(),p:e.target.closest('p[data-p]')};
    });
    on(el,'touchmove',e=>{
      if (!hold) return;
      const t=e.touches[0];
      if (!t || Math.hypot(hold.x-t.clientX,hold.y-t.clientY)>9) hold=null;
    });
    on(el,'touchcancel',()=>{hold=null;});
    on(el,'touchend',()=>{
      if (!hold) return;
      const {x,y,at,p}=hold;
      hold=null;
      const sel=window.getSelection();
      if (performance.now()-at < 550 || !sel?.isCollapsed || modal.open) return;
      const hit=document.caretPositionFromPoint?.(x,y);
      const caret=hit ? null : document.caretRangeFromPoint?.(x,y);
      const node=hit?.offsetNode ?? caret?.startContainer, offset=hit?.offset ?? caret?.startOffset;
      if (!node || node.nodeType!==3 || !p.contains(node) || node.parentElement.closest('button')) return;
      const word=[...node.data.matchAll(/[\p{L}\p{N}]+(?:[-’][\p{L}\p{N}]+)*/gu)].find(m=>m.index<=offset && offset<=m.index+m[0].length);
      if (!word) return;
      const r=document.createRange();
      r.setStart(node,word.index); r.setEnd(node,word.index+word[0].length);
      const onGlyph=[...r.getClientRects()].some(b=>x>=b.left-3 && x<=b.right+3 && y>=b.top-4 && y<=b.bottom+4);
      if (!onGlyph) return;
      sel.removeAllRanges(); sel.addRange(r);
      skipTapUntil=performance.now()+410;
      sync();
    });
    on(el,'click',e=>{
      if (performance.now()<skipTapUntil && e.target.closest('p[data-p]') && !e.target.closest('button')) {
        e.preventDefault(); e.stopImmediatePropagation(); skipTapUntil=0;
      } else showMark(e);
    },true);
    on(el,'keydown',e=>{
      if (['Enter',' '].includes(e.key) && e.target.matches('mark.nb-highlight')) {
        e.preventDefault(); showMark(e);
        if (!toolsBar.hidden) toolsBar.firstElementChild.focus({preventScroll:true});
      }
    });
    on(document,'selectionchange',sync);
    on(document,'pointerdown',e=>{
      if (toolsBar.contains(e.target) || modal.open || !current) return;
      if (anchored) hide();
      else if (!el.contains(e.target)) reset();
    },true);
    on(toolsBar,'pointerdown',e=>e.preventDefault());
    on(window,'keydown',e=>{
      if (e.key==='Escape' && !modal.open && !toolsBar.hidden) {
        e.preventDefault(); e.stopImmediatePropagation(); reset();
      }
    },true);
    on(el,'pagechange',scroll);
    on(el,'passageadded',repaint);
    on(el,'scroll',scroll);
    on(window,'resize',scroll);
    on(window.visualViewport,'resize',scroll);
    on(window.visualViewport,'scroll',scroll);
    refresh=repaint;
    clearSelection=reset;
    repaint();
    scroll();
    return () => {
      events.abort();
      cancelAnimationFrame(raf); cancelAnimationFrame(syncFrame);
      reset();
      refresh = null;
      clearSelection=()=>window.getSelection()?.removeAllRanges();
    };
  };

  function wrap(ctx, quote, width) {
    const lines = [];
    for (const paragraph of quote.split('\n')) {
      let line = '';
      for (const word of typeset(paragraph).split(/[ \t]+/u)) {
        const joined = line ? line+' '+word : word;
        if (ctx.measureText(joined).width<=width) { line=joined; continue; }
        if (line) lines.push(line);
        line='';
        for (const ch of word) {
          if (ctx.measureText(line+ch).width>width) { lines.push(line); line=''; }
          line+=ch;
        }
      }
      if (line) lines.push(line);
    }
    return lines;
  }
  function card(entry,back=null) {
    clearSelection();
    const leave = () => { dismiss(); back?.(); };
    sheet('Карточка цитаты',`
      <div class="nb-preview"><canvas role="img"></canvas></div>
      <div class="nb-pages" hidden><span></span></div>
      <div class="nb-settings"><div class="nb-options">
        <div class="nb-formats" role="group" aria-label="Формат">
          <button type="button" aria-pressed="true">Широкая</button>
          <button type="button" aria-pressed="false">Квадрат</button>
        </div>
        <div class="nb-tones" role="group" aria-label="Фон">
          <button type="button" aria-pressed="true" aria-label="Бумага"></button>
          <button type="button" aria-pressed="false" aria-label="Ночь"></button>
        </div>
      </div>
      <div class="nb-transmit"><button type="button" class="nb-send">Поделиться</button><button type="button" class="mainbtn nb-export">${ico('save')}Скачать PNG</button></div><div class="nb-feedback" role="status"></div></div>`,'nb-card');
    const canvas = $('.nb-preview canvas',modal), pages = $('.nb-pages',modal), count = pages.firstElementChild;
    const ctx = canvas.getContext('2d');
    const download = $('.nb-export',modal);
    $('.nb-send',modal).onclick=()=>share(entry);
    const previous = action('Предыдущая карточка','prev',()=>{ page--; draw(); });
    const next = action('Следующая карточка','next',()=>{ page++; draw(); });
    pages.prepend(previous); pages.append(next);
    let dark=false, square=false, page=0, lines=[], rows, size;
    const book = bookOf(entry);
    function layout() {
      canvas.width=1440;
      canvas.height=square ? 1440 : 810;
      const available=canvas.height-306;
      const text=entry.quote;
      for (size=square?112:92; size>=44; size-=4) {
        ctx.font='670 '+size+'px Onest, Arial, sans-serif';
        rows=Math.floor(available/(size*1.14));
        lines=wrap(ctx,text,1170);
        if (lines.length<=rows || size===44) break;
      }
      page=0;
      draw();
    }
    function draw() {
      const w=canvas.width, h=canvas.height;
      const paper=dark?'#151517':'#ffffff', ink=dark?'#f8f6f1':'#14131a';
      const total=Math.ceil(lines.length/rows);
      pages.hidden=total===1;
      count.textContent=(page+1)+' / '+total;
      previous.disabled=page===0;
      next.disabled=page+1===total;
      const words=lines.slice(page*rows,(page+1)*rows);
      canvas.setAttribute('aria-label',words.join(' ')+' — Харуки Мураками, '+book.title);
      ctx.fillStyle=paper;
      ctx.fillRect(0,0,w,h);
      const lh=size*1.14,top=Math.round((h-163-words.length*lh)/2);
      ctx.fillStyle=ink;
      ctx.fillRect(90,top,15,words.length*lh);
      ctx.font='670 '+size+'px Onest, Arial, sans-serif';
      words.forEach((s,i)=>ctx.fillText(s,165,top+lh*(i+.79)));
      ctx.font='610 51px Onest, Arial, sans-serif';
      ctx.fillText('Харуки Мураками',90,h-134);
      ctx.fillStyle=dark?'#c5c4ca':'#47474a';
      ctx.font='410 43px Onest, Arial, sans-serif';
      ctx.fillText(book.title,90,h-76);
      if(total>1){ctx.textAlign='right';ctx.fillText((page+1)+' / '+total,w-90,h-76);ctx.textAlign='left'}
    }
    for (const name of ['formats','tones']) {
      const buttons = $$('.nb-'+name+' button',modal);
      buttons.forEach((button,index)=>button.onclick=()=>{
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        if (name==='formats') {
          square=!!index; layout();
          if(!reduced()) canvas.animate([{opacity:.3,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
        }
        else { dark=!!index; draw(); }
      });
    }
    download.onclick=()=>{
      const link = document.createElement('a');
      link.download='Murakami-'+ID(entry.v+1)+'-'+ID(entry.c+1)+'-'+ID(page+1)+'.png';
      link.href=canvas.toDataURL('image/png');
      modal.append(link); link.click(); link.remove();
    };
    if (back) {
      closeAction=leave;
      $('.sheet-inner header button',modal).onclick=e=>{e.stopPropagation(); leave();};
    }
    layout();
    document.fonts.ready.then(()=>{ if (canvas.isConnected) layout(); });
  }
})();
