
'use strict';
const unlocked=e=>S.events.includes(e.id);
// In older saves just opening a note, letter or sample receipt earned credit.
const needsConfirmation=e=>['note','scan','mail'].includes(e.kind);
const visited=e=>S.played.includes(e.id)&&(!needsConfirmation(e)||S.confirmed.includes(e.id)||
 (e.kind==='note'&&S.notes.some(n=>n.event===e.id&&n.text?.trim())));
const nextObservation=v=>BOOKS[v].events.find(e=>!visited(e));
const reachedText=(v,p)=>p<=(nextObservation(v)?.p??Infinity);
// A cue is attached to the original FB2 paragraph. Stage the action before
// its outcome, keeping only whole introductory sentences on the visible page.
// Entries which reflect on a passage (e.g. the dream) stay after that passage.
const sceneLead={
 '0-30':1,'0-199':5,'0-351':0,'0-479':0,'0-765':1,'0-769':1,'0-967':0,'0-1176':2,'0-1197':1,
 '1-122':0,'1-312':3,'1-417':0,'1-531':0,'1-544':1,'1-621':0,'1-703':4,'1-997':2,'1-1177':1,
 '2-627':1,'2-738':2,'2-772':1,'2-894':5,'2-1038':0,'2-1678':1,'2-2384':3,'2-2432':0,'2-2733':0,'2-3025':4,
 '3-237':1,'3-689':2,'3-794':0,'3-1614':0,'3-2313':0,'3-2389':1,'3-2659':1,'3-3727':0,'3-4557':0
};
function leadText(e){
 const source=BOOKS[e.v].p[e.p],count=sceneLead[e.id];
 if(guideMode||count==null)return source;
 if(!count)return '';
 return source.split(/(?<=[.!?…]) +/).slice(0,count).join(' ')
}
function availablePassage(v,p){
 const stop=nextObservation(v);
 if(!stop||p<stop.p)return BOOKS[v].p[p];
 return p===stop.p?leadText(stop):''
}
const gateAction=e=>({'0-30':'Зайти в бар Джея','0-351':'Загрузить чек','0-765':'Найти пинбол','2-738':'Вскрыть конверт'}[e.id]||e.cta);
const oldBarOpen=()=>BOOKS.slice(0,2).some(b=>b.events.some(e=>unlocked(e)&&['bar','pin'].includes(e.kind)));
const cueTitle=e=>e.id==='2-772'&&!oldBarOpen()?'Войти в бар Джея':
 visited(e)&&e.id==='0-765'?'Играть в пинбол':visited(e)&&e.id==='1-703'?'Открыть снимок':e.cta;
function openBookPage(v,c){go('front',v,c)}
const signalLine=()=>'<span class="signal-line"><svg viewBox="0 0 320 8" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4q10-3.6 20 0'+'t20 0'.repeat(15)+'" fill="none" stroke="currentColor" stroke-width="1.25"/></svg></span>';
function momentControl(e){
 return `<div class="cue" data-cue="${e.id}">${signalLine()}${act('event:'+e.i,`<span class="cueSymbol">${ico(e.kind,21)}</span><span><small>${visited(e)?'Повторить':'Наблюдение открыто'}</small>${esc(cueTitle(e))}</span>${ico('arrow')}`,'cueButton')}${signalLine()}</div>`;
}
function flipper(left){
 const label=left?'‹ Назад':'Вперёд ›';
 return act(left?'prevPage':'pageNext',`<span class="bat"><span>${label}</span></span>`,'flipper '+(left?'left':'right'),left?'Листать назад':'Листать вперёд')
}
// Both the text column and a full-bleed title leaf use this exact fold.
// On a full sheet the moving seam carries the shadow, keeping the colour
// of the printed artwork and paper opaque on either side.
function paperTurn(outgoing,incoming,curl,layout,dir,full=false){
   const clips=[[],[]],edge=[],forward=dir>0;
   // The top corner lags behind the pulled bottom corner. Interpolate the
   // same seam for both faces, so letters never cross the turning edge.
   for(let j=0;j<=16;j++){
     const t=j/16,bend=Math.sin(Math.PI*t),center=104-108*t;
     const slope=bend*Math.min(15,9*layout.height/layout.width);
     const x=val=>forward?val:100-val;
     const path=[x(center+slope*.5)+'% 0%',x(center-slope*.5)+'% 100%'];
     for(const k of [0,1]){
       const end=x(100*k)+'%';
       clips[k].push({clipPath:'polygon('+[end+' 0%',...path,end+' 100%'].join(',')+')'})
     }
     edge.push({transform:'translateX('+(x(center)-50)+'%) scaleX('+(dir*(.05+bend*.95))+') skewX('+
       (-Math.atan2(slope*layout.width*.01,Math.max(1,layout.height)*(.05+bend*.95)))+'rad)',opacity:Math.min(1,bend*4)})
   }
   const timing={duration:580,easing:'cubic-bezier(.33,.03,.19,1)',fill:'both'};
   return [outgoing.animate(clips[0],timing),incoming.animate(clips[1],timing),curl.animate(edge,timing),
    outgoing.animate([{opacity:1},{opacity:full?1:.66}],timing),
    incoming.animate([{opacity:full?1:.44},{opacity:1}],timing)];
}
function reader(){
 const {v,c,p}=state,b=getVol(),ch=b.chapters[c];
 const last=c===b.chapters.length-1,previous=history.state?.position??S.mark[v],restore=previous?.c===c&&previous.p===p;
 const target=p!==null&&p>=ch.start&&p<ch.end?p:ch.start;
 const footnote=s=>esc(bindWords(s)).replace(/⟦(\w+)⟧/g,(_,key)=>act('fn:'+key,key.replace(/\D/g,''),'fn','Сноска '+key.replace(/\D/g,'')));
 // Only render up to the current episode. Selection, search and assistive
 // technology cannot reach the rest of the text behind the blurred button.
 function portion(start){
   let body='';
   for(let i=start;i<ch.end;i++){
     const ev=ch.events.find(e=>e.p===i);
     const visible=ev&&!visited(ev)?leadText(ev):b.p[i],phrase=strip(visible);
     if(visible)body+=`<p data-p="${i}" ${/^\* *\* *\*$/.test(phrase)?'class="pause"':''}>${listeningText(footnote(visible),v)}</p>`;

     if(!ev)continue;
     if(visited(ev)){
       body+=`<div class="cueSlot" data-end="${i}">${momentControl(ev)}</div>`;
       continue
     }
     const line=gateAction(ev),detail=ev.kind==='vinyl'?'Сигнал не пойман':ev.title;
     const copy=strip([...b.p.slice(Math.max(0,i-3),i),visible,''].join(' ')).repeat(6).slice(0,980);
     const prompt=`<span class="unlockPrompt">
       <small>${ico('lock',13)}${esc(bindWords(detail))}</small>
       <span>${esc(bindWords(line))} ${ico('arrow',18)}</span>
       <em>Завершите наблюдение, чтобы читать дальше</em>
     </span>`;
     const locked=act('event:'+ev.i,`${signalLine()}<span class="lockedCopy" aria-hidden="true">${esc(bindWords(copy))}</span>${prompt}${signalLine()}`,'gatedText',line+', чтобы читать дальше');
     body+=`<div class="cueSlot gated${unlocked(ev)?'':' pending'}" data-end="${i}">${locked}</div>`;
     break
   }
   return body;
 }
 const volumeName=b.title;
 root.innerHTML=`<div class="readerWrap ${S.quiet?'no-cues':''}">
 <header class="rTop">${act('chapters',ico('back',20),'rIcon rBack',guideMode?'К эпизодам':'К главам')}
 ${act('marks',ico('note',16),'rIcon rMarks','Заметки и закладки')}
 ${act('settings',`<span data-title-ink="${v}">${volumeName}</span><small>${ch.short}</small>`,'rBook','Настройки чтения')}
 ${act('settings','Аа','rIcon rSettings','Настройки чтения')}${act('pinCurrent',ico('bookmark',18),'rIcon','Поставить закладку','id="bookmarkCurrent"')}</header>
 <section class="readScroll" tabindex="0" aria-label="Текст книги"><article class="prose">
 <header class="rIntro"><h1>${esc(bindWords(ch.short))}</h1><i aria-hidden="true"></i><small>${ch.mins} мин</small></header>
 ${portion(ch.start)}
 </article></section>
 <footer class="rBottom">
 <svg class="rails" viewBox="0 0 390 88" preserveAspectRatio="none" aria-hidden="true"><path d="M14 4V50L50 78M376 4V50L340 78" stroke="currentColor" stroke-width="1.45" fill="none"/></svg>
 <div class="rProgress"><span class="rTrack"><i></i></span><span class="readNumbers"><span>${esc(ch.short)}</span><span id="readerPage" aria-live="polite"></span></span><input type="range" min="1" step="1" class="rSeek" aria-label="${guideMode?'Страница эпизода':'Страница главы'}"></div>
 <div class="flips">${flipper(true)}<span class="tapcopy">Тап · листай</span>${flipper(false)}</div></footer></div>`;

 const sc=$('.readScroll'),wrap=$('.readerWrap'),prose=$('.prose'),slider=$('.rSeek'),track=$('.rTrack i');
 let paragraphs=$$('[data-p]',sc),slots=$$('[data-end]',sc);
 const at=i=>paragraphs[i-ch.start];
 let alive=true,idx=0,stride=0,pages=[],pendingUnlock,stamp='',touched=0,raf=0,lockSwipe=0,skip=0,drag=false,tabTurn;
 let anchors=new Map(),locations=new Map(),reveal,layoutAnchor,wideLayout=false;
 const row=()=>pages[idx]?.[0],position=()=>row()?.p??ch.start;
 function current(){return {c,p:position(),page:idx,ratio:row()?.a||0,top:idx===0,layout:stamp}}
 function snapshot(){
  if(!alive||!pages.length)return;
  S.mark[v]=current();S.recent=v;
  if(!restoring&&history.state?.name==='read')history.replaceState({...state,p:S.mark[v].p,position:S.mark[v]},'');
  persist()
 }
 function indexAt(pos){
  if(pos?.top)return 0;
  if(pos?.layout===stamp&&Number.isInteger(pos.page)&&pages[pos.page]?.some(x=>x.p===pos.p))return pos.page;
  const fragments=anchors.get(pos?.p);
  if(!fragments?.length)return pages.length-1;
  return fragments[Math.min(fragments.length-1,Math.floor(Math.max(0,pos.ratio||0)*fragments.length))];
 }
 function display(){
  const n=pages.length;
  slider.max=String(n);slider.value=String(idx+1);slider.disabled=n<2;
  slider.setAttribute('aria-valuetext',`Страница ${idx+1} из ${n} ${guideMode?'в этом эпизоде':'в этой главе'}`);
  $('#readerPage').textContent=`Стр. ${idx+1} / ${n}`;
  track.style.width=(n===1?100:idx/(n-1)*100)+'%';
  $('.rBottom [data-do=prevPage]').disabled=false;
  const ahead=$('.rBottom [data-do=pageNext]');
  const boundary=idx===n-1&&$('.gated',sc);
  const event=boundary&&ch.events.find(e=>e.p===+boundary.dataset.end);
  const finish=last&&idx===n-1&&!event;
  ahead.title=event?gateAction(event):idx<n-1?'Следующая страница':finish?(guideMode?'Завершить демо':'Завершить книгу'):(guideMode?'Следующий эпизод':'Следующая глава');
  const label=$('.bat span',ahead),caption=finish?'Завершить':'Вперёд ›';
  if(label.textContent!==caption)label.textContent=caption;
  wrap.classList.toggle('lastLeaf',finish);
  ahead.setAttribute('aria-label',ahead.title);
  wrap.classList.toggle('at-observation',!!event);
  // A locked page is actionable on its very first frame. No invisible filler.
  for(const e of ch.events){
    if(locations.get(e.p)===idx)earn(e);
  }
  sc.dispatchEvent(new Event('pagechange'));
 }
 // Freeze the outgoing column before changing the chapter. Both sheets are
 // clipped independently: the reader's scroll position always stays integral.
 function takeLeaf(){
   settleLeaf();
   if(reduced()||!sc.animate)return null;
   // A first swipe may arrive while the heading is still moving.
   for(const a of sc.getAnimations())if(a.id==='opening')a.cancel();
   root.querySelector('.openingInk')?.remove();
   const page=sc.cloneNode(true);
   page.inert=true;page.setAttribute('aria-hidden','true');
   page.removeAttribute('tabindex');
   page.classList.add('paperGhost');
   for(const node of page.querySelectorAll('[data-do],[data-p],[data-end],[data-cue],[id]')){
     for(const key of ['data-do','data-p','data-end','data-cue','id'])node.removeAttribute(key)
   }
   return {page,x:sc.scrollLeft}
 }
 function settleLeaf(){
   if(!tabTurn)return;
   const {animations,surface}=tabTurn;tabTurn=null;
   animations.forEach(a=>a.cancel());surface.remove()
 }
 function sweepLeaf(from,dir){
   if(!from||reduced()||!alive)return;
   settleLeaf();
   const surface=document.createElement('div'),curl=document.createElement('div');
   surface.className='paperSweep';surface.inert=true;surface.setAttribute('aria-hidden','true');
   curl.className='paperCurl';
   const layout=sc.getBoundingClientRect(),parent=wrap.getBoundingClientRect();
   surface.style.cssText='left:'+(layout.left-parent.left)+'px;top:'+(layout.top-parent.top)+'px;width:'+layout.width+'px;height:'+layout.height+'px';
   surface.append(from.page,curl);wrap.append(surface);
   from.page.scrollLeft=from.x;
   const animations=paperTurn(from.page,sc,curl,layout,dir);
   tabTurn={animations,surface};
   animations[0].onfinish=()=>{if(tabTurn?.surface===surface)settleLeaf()}
 }
 function nextLeaf(dir){
   // The title leaf sits immediately before its chapter, including chapter one.
   go('front',v,dir<0?c:c+1)
 }
 function turn(n,animate=true,save=true){
  layoutAnchor=null;
  const before=idx,next=Math.max(0,Math.min(pages.length-1,n));
  if(animate&&before!==next)settleSpread();
  if(before!==next)reveal?.cancel();
  const from=animate&&before!==next?takeLeaf():null;
  if(!from&&before!==next)settleLeaf();
  idx=next;
  touched=performance.now();sc.scrollLeft=Math.round(idx*stride);sc.scrollTop=0;
  display();if(save)snapshot();
  if(from)sweepLeaf(from,Math.sign(idx-before))
 }
 function restorePosition(pos){
  if(!alive||pos?.c!=null&&pos.c!==c)return;
  if(tabTurn&&(sc.clientWidth!==tabTurn.surface.clientWidth||sc.clientHeight!==tabTurn.surface.clientHeight))settleLeaf();
  const r=sc.getBoundingClientRect();
  if(!sc.clientWidth||!sc.clientHeight)return;
  const locked=$('.gatedText',prose);
  if(locked){
    // Fit the signal to the remaining space without moving it into the next column.
    locked.style.removeProperty('height');
    const box=locked.getBoundingClientRect();
    const available=Math.floor(r.bottom-box.top-10);
    if(available>box.height)locked.style.height=Math.min(available,Math.round(r.height*.84))+'px'
  }
  const gap=parseFloat(getComputedStyle(prose).columnGap);
  stride=prose.getBoundingClientRect().width+gap;
  stamp=[Math.round(stride),sc.clientHeight,S.font,S.leading,S.serif,S.quiet,slots.filter(s=>s.classList.contains('gated')).map(s=>s.dataset.end)].join(':');
  pages=Array.from({length:Math.max(1,Math.round((sc.scrollWidth+gap)/stride))},()=>[]);
  anchors.clear();locations.clear();
  const x=sc.scrollLeft-r.left;
  const col=rect=>Math.min(pages.length-1,Math.max(0,Math.round((rect.left+x)/stride)));
  for(const el of paragraphs){
   const p=+el.dataset.p;
   const cols=[...new Set(Array.from(el.getClientRects()).filter(rect=>rect.height>0).map(col))];
   if(cols.length)anchors.set(p,cols);
   cols.forEach((column,k)=>pages[column].push({p,a:k/cols.length,b:(k+1)/cols.length}))
  }
  for(const el of slots){
   const rect=el.getClientRects()[0];
   if(rect)locations.set(+el.dataset.end,col(rect))
  }
  let prev=ch.start;
  pages.forEach((rows,column)=>{
   if(!rows.length)rows.push({p:Array.from(locations).find(([,x])=>x===column)?.[0]??prev,a:0,b:0});
   prev=rows.at(-1).p
  });
  const locate=pos?.event?locations.get(pos.p):null;
  turn(locate??indexAt(pos),false);
  // Keep the original reading position through a series of resizes. A taller
  // column can start several paragraphs earlier than the passage in view.
  // Re-anchoring to that new first paragraph on every resize loses the page.
  // Keep the anchor if a tablet briefly crosses into the compact layout.
  wideLayout ||= matchMedia('(min-width:720px) and (min-height:500px)').matches;
  if(wideLayout)layoutAnchor=pos;
 }
 function reflow(){restorePosition(layoutAnchor??current())}
 const init=restore&&!ch.events.some(e=>e.p===p&&!visited(e))?previous:{p:target,ratio:0,top:target===ch.start,event:target===p&&ch.events.some(e=>e.p===target)};
 restorePosition(init);
 const unbind=window.bindNotes?.(sc,position);
 const relayout=()=>{if(!alive)return;cancelAnimationFrame(raf);raf=requestAnimationFrame(reflow)};
 const observer=new ResizeObserver(relayout);observer.observe(sc);
 document.fonts.ready.then(relayout);
 function earn(e){
  if(unlocked(e))return;
  S.events.push(e.id);persist();
  const slot=$(`[data-end="${e.p}"]`,sc);
  slot.classList.remove('pending');slot.firstElementChild.inert=false;
  if(!S.quiet&&!slot.classList.contains('gated')&&!reduced())slot.firstElementChild.classList.add('new')
 }
 function readTick(){
  if(!alive||document.hidden||modal.open||!toolsBar.hidden||drag){touched=performance.now();return}
  const elapsed=performance.now()-touched;
  if(elapsed<480)return;
  for(const e of ch.events){
   const page=locations.get(e.p)??anchors.get(e.p)?.at(-1);
   if(page===idx)earn(e)
  }
  if(elapsed<1500||!pages[idx])return;
  touched=Infinity;
  for(const {p,a,b:f} of pages[idx]){
   if(f===0)continue;
   const visible=availablePassage(v,p);
   if(f===1&&visible===b.p[p])catalogPassage(v,p);
   if(guideMode)continue;
   const length=strip(visible).length+1,begin=b.offsets[p]+length*a,end=b.offsets[p]+length*f;
   const total=b.offsets.at(-1)+strip(b.p.at(-1)).length+1;
   for(let j=Math.floor(begin/pageSize);j<b.pages&&j*pageSize<end;j++){
    const mid=j*pageSize+Math.min(pageSize,total-j*pageSize)/2;
    if(begin<=mid&&end>mid&&!S.seen[v].includes(j))S.seen[v].push(j)
   }
  }
  persist()
 }
 function onProgress(event){
   if(event.key!==keyName||!event.newValue||!alive)return;
   mergeUnlocks();
   const slot=$('.gated',sc);
   if(!slot)return;
   const pending=ch.events.find(e=>e.p===+slot.dataset.end);
   if(pending&&visited(pending))releaseGate(pending,true)
 }
 window.addEventListener('storage',onProgress);
 const hidden=()=>{touched=performance.now();snapshot()};
 document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',hidden);
 const clock=setInterval(readTick,140);
 function page(dir){
  if(!alive||drag)return;
  const bat=$(dir<0?'.left .bat':'.right .bat',wrap);
  if(!reduced()&&bat&&!bat.parentElement.disabled){
   const rotation=dir<0?1:-1;
   bat.animate([15,-25,-25,19,15].map(n=>({transform:'rotate('+(rotation*n)+'deg)'})),{duration:320,easing:'ease-out'})
  }
  if(idx+dir<0){
   nextLeaf(-1)
  }else if(idx+dir>=pages.length){
   const gate=$('.gated',sc);
   if(gate){
     const e=ch.events.find(ev=>ev.p===+gate.dataset.end);
     if(visited(e))releaseGate(e);else{earn(e);openEvent(e)}
     return
   }
   if(!last){nextLeaf(1);return}
   // Only the explicit turn past the final page can earn a print. Merely
   // opening a chapter or viewing all unlocked thumbnails never qualifies.
   mergeUnlocks();
   const pending=nextObservation(v);
   if(pending){go('read',v,pending.c,pending.p);return}
   settleSpread();settleLeaf();
   const first=!S.awards[v];
   if(first)S.awards[v]=Date.now();
   snapshot();
   showAward(v,first?'earned':'again')
  }else turn(idx+dir)
 }
 function releaseGate(e,remote=false){
  const slot=$(`.gated[data-end="${e.p}"]`,sc);
  if(!slot||!visited(e)||e.v!==v||e.c!==c)return;
  pendingUnlock=()=>{
   if(!alive)return;
   settleLeaf();
   const pos=current(),follow=!remote||locations.get(e.p)===idx;
   const lead=leadText(e),split=lead!==b.p[e.p];
   // Replace the partial paragraph with the exact source once. This keeps
   // punctuation, share selections and saved annotation offsets intact.
   if(split)at(e.p)?.remove();
   if(split)slot.remove();
   else{slot.classList.remove('gated','pending');slot.innerHTML=momentControl(e)}
   const resumeAt=split?e.p:e.p+1;
   prose.insertAdjacentHTML('beforeend',portion(resumeAt));
   paragraphs=$$('[data-p]',sc);slots=$$('[data-end]',sc);
   sc.dispatchEvent(new Event('passageadded'));
   restorePosition(pos);
   if(!follow)return;
   if(resumeAt===ch.end&&!last){nextLeaf(1);return}
   let next=anchors.get(resumeAt)?.[0]??idx;
   if(split&&lead&&anchors.get(resumeAt)?.length>1){
     const walker=document.createTreeWalker(at(resumeAt),NodeFilter.SHOW_TEXT);
     let offset=strip(lead).length+1;
     while(walker.nextNode()){
       const node=walker.currentNode;
       if(offset>=node.length){offset-=node.length;continue}
       const range=document.createRange();range.setStart(node,offset);range.setEnd(node,offset+1);
       next=Math.floor((range.getBoundingClientRect().left-sc.getBoundingClientRect().left+sc.scrollLeft+1)/stride);
       break
     }
   }
   turn(next,false);
   refreshBookMusic();
   if(!split)floatIn(slot,9,0,410);
   if(!reduced())developText(resumeAt)
  };
  if(!modal.open)showText()
 }
 function developText(start){
   const pageBox=sc.getBoundingClientRect(),parent=wrap.getBoundingClientRect();
   let top=pageBox.bottom;
   const lines=[];
   for(const fragment of pages[idx]){
     if(fragment.p<start)continue;
     const node=at(fragment.p);
     if(!node)continue;
     const part=Array.from(node.getClientRects()).find(r=>r.right>pageBox.left&&r.left<pageBox.right);
     if(!part)continue;
     top=Math.min(top,part.top);lines.push([node,part.top])
   }
   if(!lines.length)return;
   const height=Math.max(1,pageBox.bottom-top);
   for(const [node,y] of lines){
     node.animate([{filter:'blur(5px)',opacity:.18},{filter:'blur(0)',opacity:1}],
       {duration:540,delay:(y-top)/height*360,fill:'backwards',easing:'ease-out'})
   }
   reveal?.cancel();
   const wave=document.createElement('i');
   wave.className='signalRelease';wave.setAttribute('aria-hidden','true');
   wave.style.cssText='left:'+(pageBox.left-parent.left)+'px;top:'+(top-parent.top)+'px;width:'+pageBox.width+'px';
   wrap.append(wave);
   reveal=wave.animate([{opacity:0,translate:'0 0'},{opacity:.64,offset:.12},
     {opacity:0,translate:'0 '+height+'px'}],{duration:790,easing:'cubic-bezier(.22,.64,.26,1)'});
   reveal.oncancel=reveal.onfinish=()=>wave.remove()
 }
 function showText(){if(pendingUnlock){const task=pendingUnlock;pendingUnlock=null;task()}}
 const keys=e=>{
  if(modal.open||!toolsBar.hidden||e.metaKey||e.ctrlKey||e.altKey||e.target===slider)return;
  if(['ArrowRight','ArrowLeft','PageUp','PageDown'].includes(e.key)){page(['ArrowRight','PageDown'].includes(e.key)?1:-1);e.preventDefault()}
 };
 window.addEventListener('keydown',keys);
 // A tap on the graduated scale turns one leaf to the selected place. A
 // continuous scrub follows the thumb without queuing a stack of turns.
 let seeking=false;
 slider.onpointerdown=()=>{settleSpread();settleLeaf();drag=true;seeking=false};
 slider.onpointerup=slider.onpointercancel=slider.onlostpointercapture=()=>{drag=seeking=false;touched=performance.now();snapshot()};
 slider.oninput=()=>{turn(+slider.value-1,!seeking,!drag);seeking=drag};
 slider.onchange=()=>{drag=seeking=false;snapshot()};
 slider.onblur=()=>{drag=seeking=false};
 sc.addEventListener('pointerdown',e=>{
  settleLeaf();
  if(e.target.closest('button,mark,a')||e.pointerType==='mouse'||!e.isPrimary){lockSwipe=null;return}
  lockSwipe={x:e.clientX,y:e.clientY,t:performance.now()}
 });
 sc.onpointercancel=()=>{lockSwipe=null};
 sc.addEventListener('pointerup',e=>{
  if(!lockSwipe)return;
  const {x,y,t}=lockSwipe;lockSwipe=null;
  if(Math.abs(x-e.clientX)>38&&Math.abs(x-e.clientX)>Math.abs(y-e.clientY)*1.5&&performance.now()-t<760&&!getSelection()?.toString()){
   skip=performance.now()+480;page(x>e.clientX?1:-1)
  }
 });
 sc.addEventListener('click',e=>{
  if(performance.now()<skip||e.target.closest('button,mark,a')||getSelection()?.toString()||!toolsBar.hidden)return;
  if(e.target.closest('.listen-word[role=button]')){playFromBook();return}
  wrap.classList.toggle('focus-mode')
 });
 sc.addEventListener('keydown',e=>{
  if(e.target.matches('.listen-word[role=button]')&&['Enter',' '].includes(e.key)){
   e.preventDefault();if(!e.repeat)playFromBook()
  }
 });
 sc.addEventListener('focusin',e=>{
  const slot=e.target.closest('[data-end]'),p=e.target.closest('[data-p]');
  const column=slot?locations.get(+slot.dataset.end):p?anchors.get(+p.dataset.p)?.[0]:null;
  if(column!=null&&column!==idx&&e.target.matches(':focus-visible'))turn(column,false)
 });
 sc.onscroll=()=>{
  if(!alive||!pages.length)return;
  if(Math.abs(sc.scrollLeft-idx*stride)>1)sc.scrollLeft=Math.round(idx*stride);
  if(sc.scrollTop)sc.scrollTop=0
 };
 readerFlush={page,current,sweepLeaf,restorePosition,reflow,sc,wrap,snapshot,releaseGate,showText,last:()=>turn(pages.length-1,false),indexAt};
 disposeView=()=>{window.removeEventListener('storage',onProgress);snapshot();settleLeaf();alive=false;observer.disconnect();clearInterval(clock);cancelAnimationFrame(raf);unbind?.();window.removeEventListener('keydown',keys);window.removeEventListener('pagehide',hidden);document.removeEventListener('visibilitychange',hidden)};


}
function readerAction(cmd,arg,extra,el){
 const {v,c}=state;
 if(cmd==='fn')sheet('Примечание '+arg.replace(/\D/g,''),`<p>${esc(getVol().notes[arg])}</p>`);
 if(cmd==='prevPage'||cmd==='pageNext')readerFlush?.page(cmd==='prevPage'?-1:1);
 if(cmd==='nextChapter'&&getVol().chapters[c+1])openBookPage(v,c+1);
 if(cmd==='nextVolume')go('chapters',Number(arg));
}
function settings(){
 const group=(title,prop,opts)=>`<div class="prefRow"><span>${title}</span><div class="prefOptions">${opts.map(([x,str])=>`<button data-option="${prop}" value="${x}" aria-pressed="${S[prop]===x}">${str}</button>`).join('')}</div></div>`;
 const toggle=(title,prop)=>`<button class="toggle" role="switch" aria-checked="${S[prop]}" data-toggle="${prop}"><span>${title}</span><i></i></button>`;
 sheet('Настройки',`<p class="sample">Ветер с моря принёс еле слышный паровой гудок</p>
 ${group('Тема','theme',[['paper','Бумага'],['night','Ночь'],['mist','Сумерки']])}
 ${group('Шрифт','serif',[[true,'С засечками'],[false,'Гротеск']])}
 <div class="prefRow"><span>Размер</span><div class="prefOptions range"><button data-size="-1" aria-label="Уменьшить шрифт">−</button><output>${S.font}</output><button data-size="1" aria-label="Увеличить шрифт">+</button></div></div>
 ${group('Интервал','leading',[[1.35,'1,35'],S.leading===1.55?[1.55,'1,55']:[1.5,'1,5'],[1.85,'1,85']])}
 ${toggle('Скрыть пройденные наблюдения','quiet')}${toggle('Звук пластинки','sound')}${toggle('Сократить движение','reduced')}
 <p class="prefHelp">В тихом режиме найденные эпизоды остаются в «Наблюдениях»</p>`,'settings');
 function refresh(){
  appearance();const example=$('.sample');example.style.fontSize=S.font+'px';example.style.lineHeight=S.leading;example.style.fontFamily=S.serif?'Georgia,serif':'Onest, sans-serif';
  $('.range output').textContent=S.font;
  for(const el of $$('[data-option]'))el.setAttribute('aria-pressed',el.value===String(S[el.dataset.option]));
  for(const el of $$('[data-toggle]'))el.setAttribute('aria-checked',S[el.dataset.toggle]);
 }
 refresh();$('.settings .sheet-inner').onclick=e=>{
  const el=e.target.closest('button');if(!el)return;
  const {size,option,toggle}=el.dataset;
  if(size)S.font=Math.min(30,Math.max(15,S.font+Number(size)));
  if(option)S[option]=option==='serif'?el.value==='true':option==='leading'?Number(el.value):el.value;
  if(toggle)S[toggle]=!S[toggle];
  if(toggle==='sound'&&player){player.muted=!S.sound;if(!S.sound)player.pause();refreshMusic()}
  persist();refresh();
  if(option||size)floatIn($('.sample',modal),7,0,295);
  if(readerFlush){readerFlush.wrap.classList.toggle('no-cues',S.quiet);readerFlush.reflow();refreshBookMusic()}
 };
}

