
'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const root=$('#app'),modal=$('#dialog'),toolsBar=$('#tools');
const act=(cmd,body,cls='',label='',extra='')=>`<button type="button" class="${cls}" data-do="${cmd}" ${label?`aria-label="${esc(label)}" title="${esc(label)}"`:''} ${extra}>${body}</button>`;
const btn=(a,k,title,cls='')=>act(a,ico(k),'ib '+cls,title);
window.TRIAL=false;
const keyName=window.TRIAL?'rat-review-2':guideMode?'rat-wind-demo-v1':'rat-edition-1';
const defaults={mark:BOOKS.map(()=>null),seen:BOOKS.map(()=>[]),awards:BOOKS.map(()=>null),events:[],played:[],confirmed:[],pins:[],notes:[],discs:[],font:18,serif:false,leading:1.5,theme:'night',reduced:false,quiet:false,sound:true,list:false};
let S=structuredClone(defaults);
try{Object.assign(S,JSON.parse(localStorage.getItem(keyName)||'{}'))}catch{}
S.awards=BOOKS.map((_,v)=>Number.isInteger(S.awards?.[v])&&S.awards[v]>0?S.awards[v]:null);
delete S.v; // Older saves included the last folder alongside reading progress.
// Migrate the old preset as a unit. A different type size, face, or line
// spacing is a custom preset. The reader's colour choice is independent.
if((S.readingLayout??0)<4 && S.font===19 && S.serif===true && S.leading===1.55)
 Object.assign(S,{serif:defaults.serif,font:defaults.font,leading:defaults.leading});
if((S.readingLayout??0)<5&&S.font===17&&!S.serif&&S.leading===1.5)S.font=defaults.font;
S.readingLayout=5;
while(S.mark.length<BOOKS.length)S.mark.push(null);while(S.seen.length<BOOKS.length)S.seen.push([]);
for(const bucket of [S.events,S.played]){const n=bucket.indexOf('1-420');if(n!==-1)bucket.splice(n,1)}
if(TRIAL)S.events=BOOKS.flatMap(b=>b.events.map(e=>e.id));
if(S.mark[0]&&!BOOKS[0].chapters[S.mark[0].c])S.mark[0]=null;
const state={printed:true,name:'library',v:0,c:0,i:0}, getVol=()=>BOOKS[state.v];
let disposeView,disposeDialog,tipTimer,closeAction,readerFlush,restoring=false;
const reduced=()=>S.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
// Reading and completing a scene are monotone, even across preview tabs.
const eventIds=new Set(BOOKS.flatMap(b=>b.events.map(e=>e.id)));
function mergeUnlocks(){
 try{
   const stored=JSON.parse(localStorage.getItem(keyName));
   if(!stored)return;
   // Keep the first completion date even if a different tab is still reading.
   stored.awards?.forEach((time,v)=>{
     if(BOOKS[v]&&Number.isInteger(time)&&time>0&&(!S.awards[v]||time<S.awards[v]))S.awards[v]=time
   });
   for(const bucket of ['events','played','confirmed']){
     if(Array.isArray(stored[bucket]))for(const id of stored[bucket])
       if(eventIds.has(id)&&!S[bucket].includes(id))S[bucket].push(id)
   }
 }catch{}
}
function syncEpisodes(){
 if(guideMode)S.seen=BOOKS.map(b=>b.events.filter(visited).map(e=>e.c))
}
function persist(){try{mergeUnlocks();syncEpisodes();localStorage.setItem(keyName,JSON.stringify(S))}catch{tip('В этом окне изменения сохранятся до перезагрузки')}}
function tip(msg){const out=$('#tip');out.textContent=msg;out.classList.add('on');clearTimeout(tipTimer);tipTimer=setTimeout(()=>out.classList.remove('on'),2200)}
function appearance(v=state.name==='library'?Number($('.volumeFile[data-level=front]')?.dataset.volume||0):state.v){
 // Direct visits should paint immediately in the right colour. Interpolate only
 // once an actual volume has been shown and the user is changing it.
 if(document.body.hasAttribute('data-v')&&!reduced())document.body.classList.add('changingVolume');
 document.documentElement.style.setProperty('--accent',tones[v]);
 document.body.dataset.v=v; document.body.dataset.paper=S.theme;
 document.querySelector('meta[name=theme-color]').content=({paper:'#faf9f5',night:'#101012',mist:'#d8d6e0'})[S.theme];document.body.classList.toggle('still',reduced());
 root.style.setProperty('--bodySize',S.font+'px');root.style.setProperty('--leading',S.leading);
 root.style.setProperty('--bookWeight',S.serif?'400':'395');root.style.setProperty('--reading',S.serif?'Georgia,"Times New Roman",serif':'Onest,Arial,sans-serif');
}
function dismiss(){
 if(!modal.open)return;
 disposeDialog?.();disposeDialog=null;modal.close();modal.replaceChildren();modal.className='';modal.style.removeProperty('--accent');closeAction=null;readerFlush?.showText?.();
}
function dialog(cls,title,html,close){
 dismiss();toolsBar.hidden=true;modal.className=cls;modal.setAttribute('aria-label',title);modal.innerHTML=html;closeAction=close;modal.showModal();
}
function sheet(title,content,cls=''){dialog('sheet '+cls,title,`<div class="sheet-inner"><header><h2>${esc(title)}</h2>${btn('close','close','Закрыть')}</header>${content}</div>`)}
modal.addEventListener('cancel',e=>{e.preventDefault();(closeAction||dismiss)()});
modal.addEventListener('click',e=>{if(e.target===modal&&modal.classList.contains('sheet'))dismiss()});
function topbar(prefix,actions=''){
 return `<header class="mast">${prefix}<div class="rightActions">${actions}</div></header>`
}
function commonActions(){return (state.name==='library'&&musicAvailable()?musicButton():'')+btn('marks','bookmark','Закладки и заметки')+btn('settings','prefs','Настройки чтения')}
const backTo=(cmd,title)=>act(cmd,ico('back')+`<span>${title}</span>`,'backlink');
const subNav=(tab)=>`<nav class="dock" aria-label="Основная навигация">${act('library','тома',tab==='library'?'sel':'','','aria-current="'+(tab==='library'?'page':'false')+'"')}${act('resume',ico('arrow',28),'resume',S.mark[state.v]?'Продолжить чтение':'Начать чтение')}${act('journal','наблюдения',tab==='journal'?'sel':'','','aria-current="'+(tab==='journal'?'page':'false')+'"')}</nav>`;
// Keep navigation synchronous. Only the displayed layers move, never the
// measuring boxes of chapter rows, the text columns or their tap targets.
const openingEase='cubic-bezier(.26,.04,.16,1)';
function floatIn(node,y=24,delay=0,duration=510){
 if(!node||reduced()||!node.animate)return;
 for(const a of node.getAnimations())if(a.id==='opening')a.cancel();
 return node.animate([{opacity:0,translate:'0 '+y+'px'},{opacity:1,translate:'0 0'}],
   {duration,delay,easing:openingEase,fill:'backwards',id:'opening'})
}
function chapterOrigin(c){
 const figure=$('.chapterEntry[data-cur="'+c+'"] .chapterOrbit b',root);
 if(!figure||reduced())return;
 const clip=$('.chapterScroll',root).getBoundingClientRect();
 const r=figure.getBoundingClientRect(),row=figure.closest('.chapterEntry').getBoundingClientRect();
 if(row.bottom<clip.top||row.top>clip.bottom)return;
 const y=Math.min(clip.bottom,Math.max(clip.top,r.top+r.height/2));
 const style=getComputedStyle(figure);
 return {x:r.left+r.width/2,y,size:parseFloat(style.fontSize),tilt:S.list?'0deg':style.getPropertyValue('--tilt')||'0deg',
    color:style.color,shadow:style.textShadow,label:figure.textContent}
}
function slideTabMark(from){
 const active=$('.dock .sel',root),previous=$('.dock button[data-do="'+from+'"]',root);
 if(!active||!previous)return;
 // Measure the words themselves. The labels have different widths
 // and the spacing changes again in landscape.
 const rect=node=>{
   const range=document.createRange();range.selectNodeContents(node);
   return range.getBoundingClientRect()
 };
 const a=rect(previous),b=rect(active),slot=active.getBoundingClientRect();
 if(!a.width||!b.width)return;
 const mark=document.createElement('i');
 mark.setAttribute('aria-hidden','true');
 Object.assign(mark.style,{position:'absolute',pointerEvents:'none',height:'1.5px',borderRadius:'4px',
   background:getComputedStyle(active).textDecorationColor,width:b.width+'px',left:b.left-slot.left+'px',
   top:b.bottom-slot.top+1+'px',transformOrigin:'left center'});
 active.style.textDecorationLine='none';
 active.append(mark);
 const anim=mark.animate([
   {transform:'translateX('+(a.left-b.left)+'px) scaleX('+a.width/b.width+')'},
   {transform:'none'}
 ],{duration:480,easing:openingEase,id:'opening'});
 anim.oncancel=anim.onfinish=()=>{mark.remove();active.style.removeProperty('text-decoration-line')}
}
function openView(name,from,origin,spread){
 if(reduced()||!root.animate||name===from)return;
 if(name==='library'&&!from&&window.editionLaunch?.active)return;
 if(name==='front')illuminateFront(!!spread);
 if(spread){turnSpread(spread);return}
 const raise=(selector,...args)=>floatIn($(selector,root),...args);
 const sharedDock=[from,name].every(page=>['journal','library'].includes(page));
 if(name==='front'){openFront(origin);return}
 if(name==='read'){
   raise('.rTop',-15,0,410);
   raise('.readScroll',24,48,490);
   raise('.rBottom',26,112,515);
   return
 }
 if(name==='chapters'){
   raise('.contNav',-8,0,420);
   $$('.displayName>span',root).forEach((line,i)=>floatIn(line,14+i*4,i*44,560));
   raise('.storyLinks',12,66,475);
   raise('.contBar',11,76,525);
   raise('.contFoot',14,98,560);
   const art=$('.aboutPlate .impression',root);
   if(art)art.animate([{opacity:.32,scale:'1.15'},{opacity:1,scale:'1'}],{duration:775,easing:'cubic-bezier(.30,.01,.16,1)',id:'opening'});
   raise('.openingStrip',10,75,545);
 }else if(name==='stats'){
   raise('.mast',-14,0,410);
   raise('.stats-cover h1',21,15);
   raise('.counter',23,46);
   raise('.stats-cover p',23,75);
   raise('.stat-tomes',36,100,560);
 }else if(name==='library'){
   raise('.mast',-14,0,410);
   raise('.heroCopy h1',24,10);
   raise('.heroCopy p',23,44);
   raise('.authorYears',21,68);
   raise('.files',32,72,560);
   $('.sky',root)?.animate([{opacity:.3},{opacity:1}],{duration:595,easing:openingEase});
 }else if(name==='games'){
   raise('.arcade-back',-10,0,390);
   raise('.arcade-heading',18,12,440);
   $$('.arcade-tile',root).forEach((el,k)=>floatIn(el,24,44+k*52,510));
 }else if(name==='journal'){
   raise('.dashTop',18,0,440);
   raise('.booksBar',21,35);
   raise('.dashFilters',22,60)
 }
 if(sharedDock)slideTabMark(from);
 else raise('.dock',22,100)
}
function go(name,v=state.v,c=0,p=null,i=0,mode='push'){
 if(v!==0||!Number.isInteger(c)||!BOOKS[0].chapters[c]){tip('Этот раздел не входит в демо');return}
 if(name==='read'&&p!==null&&chapterFor(0,p)!==c)p=null;
 // All reading routes use the same boundary, including history, pins and resume.
 let stopped;
 if(name==='read'||name==='front'){
   mergeUnlocks();
   const limit=nextObservation(v);
   if(limit&&(c>limit.c||c===limit.c&&p>limit.p)){
     stopped=limit;c=limit.c;p=limit.p;name='read';
     if(mode==='pop')mode='replace';
   }
 }
 const from=root.firstElementChild?state.name:'';
 settleSpread();
 const spread=!stopped&&!modal.open&&v===state.v?takeSpread(from,name,c):null;
 if(name==='chapters'&&mode!=='pop')c=['front','read'].includes(from)&&v===state.v?state.c:(S.mark[v]?.c??0);
 const origin=from==='chapters'&&name==='front'&&v===state.v&&!modal.open?chapterOrigin(demoNumbers[c]-1):null;
 if(mode==='push'&&from==='chapters'&&name==='front'&&state.v===v){
   history.replaceState({...state,c},'','#chapters/'+(v+1)+'/'+demoNumbers[c]+'//0')
 }
 if(name!=='journal'||state.name!=='journal'){journal.previous=null;journal.filter=0}
 restoring=mode==='pop';
 dismiss();toolsBar.hidden=true;disposeView?.();disposeView=null;readerFlush=null;
 Object.assign(state,{name,v,c,p,i});persist();appearance();
 const hash=name==='games'?'#games':'#'+[name,v+1,printNumber(name,c),p??'',i].join('/');
 if(mode==='push'&&hash===location.hash)mode='replace';
 if(mode!=='pop')history[mode+'State']({...state},'',hash);
 else if(history.state?.name!==name)history.replaceState({...state},'',hash);
 restoring=false;
 root.className='view-'+name;
 const restoreJournal=name==='journal'&&mode==='pop'&&history.state?.gamesReturn;
 if(restoreJournal)journal.filter=restoreJournal.filter;
 ({library,chapters,front:frontispiece,read:reader,journal,games,stats}[name])();
 if(restoreJournal)$('.dashScroller').scrollTop=restoreJournal.y;
 refreshMusic();
 openView(name,from,origin,spread);
 if(stopped)tip('Сначала завершите наблюдение «'+stopped.title+'»');
 document.title=(TRIAL?'Тест · ':'')+({library:'Трилогия Крысы',journal:'Наблюдения',games:'Игры',stats:'Моё чтение',chapters:getVol().title,front:getVol().chapters[c]?.short,read:getVol().chapters[c]?.short})[name]+' · Харуки Мураками';
}
function fromURL(){
 const [name,b,j,t,k]=location.hash.slice(1).split('/'),v=+b-1;
 const reading=['read','front','chapters'].includes(name);
 const prior=history.state;
 const old=reading&&prior&&!prior.printed&&prior.name===name&&prior.v===v&&prior.c===+j-1;
 const c=reading&&!old?demoNumbers.indexOf(+j):+j-1;
 if(name==='games'){
   const source=history.state?.name==='games'?history.state.v:v;
   go('games',BOOKS[source]?source:0,0,null,0,'pop');
   return
 }
 if(['library','chapters','journal','read','front','stats'].includes(name)&&BOOKS[v]?.chapters[c]&&BOOKS[v].events[+k||0]){
 const saved=history.state,anchor=saved?.name==='read'&&saved.v===v&&saved.c===c?saved.position:null;
 const explicit=t!==''&&Number.isInteger(+t)&&+t>=0?+t:null;
 go(name,v,c,name==='read'?(anchor?.p??explicit??(S.mark[v]?.c===c?S.mark[v].p:null)):null,+k||0,old?'replace':'pop')
 }else go('library',0,0,null,0,'replace');
}
function startApp(){
 history.scrollRestoration='manual';
 // Reopening our own library entry starts at volume one. Keep explicit
 // deep links and Back/Forward navigation pointed at the requested volume.
 const entry=history.state;
 if(entry?.name==='library' && location.hash.startsWith('#library/'+(entry.v+1)+'/') &&
    performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
   go('library',0,0,null,0,'replace');
 }else fromURL();
 window.addEventListener('popstate',()=>{
  if(modal.open){
    const position=readerFlush?.current(),{name,v,c,p,i}=state;
    history.pushState({...state,position,fromJournal:name==='games'&&!!history.state?.gamesReturn},'',name==='games'?'#games':'#'+[name,v+1,printNumber(name,c),p??'',i].join('/'));
    ($('dialog.visit-music[open]')||modal).dispatchEvent(new Event('cancel',{cancelable:true}));return;
  }
  fromURL()
 })
}
const percent=v=>Math.min(100,Math.floor(S.seen[v].length*100/BOOKS[v].pages));
const progress=v=>`<span class="meter" aria-hidden="true"><i style="width:${percent(v)}%"></i></span>`;
function openRead(v,c,p=null){const m=S.mark[v];go('read',v,c,p??(m?.c===c?m.p:null))}
function resume(v){const m=S.mark[v];if(m)openRead(v,m.c);else go('front',v,0)}

const sky=()=>`<div class="sky" aria-hidden="true"><div class="tide"><i></i><b></b><em></em></div><div class="planet"><div></div><i></i></div></div>`;
function tideMotion(){
 const sky=$('.sky');if(!sky||reduced())return ()=>{};
 const sphere=$('.planet',sky),halo=$('.tide',sky),layers=[...halo.children];
 const move=new AbortController(),glows=[];
 let px=.56,py=.49,x=px,y=py,heat=0,last=0,f=0,stamp=-1e4,width=0,height=0,press=null;
 const approach=(a,b,k)=>a+(b-a)*k;
 const bound=n=>Math.min(1,Math.max(0,n));
 const metrics=()=>{width=sky.clientWidth;height=sky.clientHeight};metrics();
 const observer=new ResizeObserver(metrics);observer.observe(sky);
 for(let i=0;i<3;i++){
   const el=document.createElement('span');el.className='wake wake'+i;
   halo.append(el);glows.push({el,x,y})
 }
 function paint(t){
   f=0;const dt=Math.max(.001,Math.min(.045,(t-last)*.001));last=t;
   const releasing=press===null&&t-stamp>310;
   heat=approach(heat,releasing?0:1,1-Math.exp(-(releasing?2.45:12)*dt));
   const k=1-Math.exp(-7*dt);
   x=approach(x,px,k);y=approach(y,py,k);
   const u=(x-.56)*heat,v=(y-.49)*heat;
   sphere.style.transform='translate3d('+Math.min(38,width*.073)*u+'px,'+26*v+'px,0) rotate('+u*18+'deg)';
   sphere.firstElementChild.style.setProperty('--shift',((v-u)*54)+'deg');
   layers.forEach((layer,i)=>{const a=[6,-4,3][i];layer.style.translate=(u*a)+'% '+(v*a)+'%'});
   // The three colours diffuse at different speeds, like light in moving water.
   for(let i=0;i<glows.length;i++){
     const g=glows[i],k=1-Math.exp(-dt*[14,6,3.8][i]);
     g.x=approach(g.x,px,k);g.y=approach(g.y,py,k);
     const dx=(px-g.x)*width,dy=(py-g.y)*height;
     const length=Math.min(1.45,Math.hypot(dx,dy)/Math.min(width,height)*2.5);
     const size=1+i*.36+(1-heat)*.75;
     g.el.style.transform='translate3d('+((g.x-.5)*width)+'px,'+((g.y-.5)*height)+'px,0) rotate('+Math.atan2(dy,dx)+'rad) scale('+(size+length)+','+size+')';
     g.el.style.opacity=heat*[.72,.5,.56][i]
   }
   if(!releasing||heat>.001)f=requestAnimationFrame(paint)
 }
 function interact(e){
   if(!e.isPrimary)return;
   if(e.type==='pointerdown')press=e.pointerId;
   const b=sky.getBoundingClientRect();stamp=performance.now();
   px=bound((e.clientX-b.left)/b.width);py=bound((e.clientY-b.top)/b.height);
   if(heat<.025)glows.forEach(g=>{g.x=px;g.y=py});
   if(!f){last=stamp;f=requestAnimationFrame(paint)}
 }
 const passive={signal:move.signal,passive:true};
 for(const evt of ['pointermove','pointerdown'])root.addEventListener(evt,interact,passive);
 for(const evt of ['pointerup','pointercancel','blur'])window.addEventListener(evt,e=>{
   if(e.pointerId===press||e.type==='blur'){press=null;stamp=performance.now()}
 },passive);
 return ()=>{move.abort();observer.disconnect();cancelAnimationFrame(f)}
}
// Display-only titles. A cover selection must never select a volume in the reader.
const coversOnly=[BOOKS[0].title,'Пинбол-1973','Охота на овец','Дэнс, дэнс, дэнс'];
function library(){
 const numbers=[['18','дней одного<br>лета 1970'],['1973','Осень<br>в Токио'],['1978','На север<br>Японии'],['1983','Снова<br>в Саппоро']];
 const done=S.seen[0].length,mark=S.mark[0],ch=BOOKS[0].chapters[mark?.c||0];
 const book=(title,v)=>{
  const status=v
   ? '<span class="meter" aria-hidden="true"></span><span class="fileNote">Недоступно в демо'+ico('lock',16)+'</span>'
   : progress(0)+'<span class="fileNote"><span>'+esc(ch.short)+'</span><span>'+done+' / '+BOOKS[0].pages+'</span><b>'+percent(0)+'%</b></span>';
  return act(v?'pick:'+v:'volume:0',`<span class="fileTab"></span><span class="fileBody">
   <span class="fileHead"><b>${ID(v+1)}</b><span class="fileShort" data-title-ink="${v}">${esc(title)}</span>
    <span class="fileJP" lang="ja">${jp[v]}</span>${v?ico('lock',16):''}</span>
   <span class="fileInside"><span class="fileName" data-title-ink="${v}">${esc(title)}</span>
    <span class="fileFact"><span class="countNum${v?' yearFact':''}">${numbers[v][0]}</span><span>${numbers[v][1]}</span><i lang="ja" aria-hidden="true">${['風','球','羊','踊'][v]}</i></span>
    ${status}</span></span>`,'volumeFile',title,`data-volume="${v}" style="--tone:${v===0?'#88ebff':tones[v]};--shade:${['#4838de','#c22364','#006e7e','#b93813'][v]};--glow:${['#7068ff','#ba41ff','#288bff','#ff578d'][v]}"`)
 };
 root.innerHTML=`<div class="library-wrap volumes">${sky()}
 ${topbar('<span class="logotype" lang="ja">村上 春樹</span>',commonActions())}
 <section class="bookGrid">
 <div class="heroCopy"><h1 data-title-ink="series">Трилогия<br>Крысы</h1><p>Харуки Мураками</p>
 ${act('stats',`${done?'Пройдено '+done+' из 6':'1979 — 1982'} ${ico('chart',15)}`,'authorYears','Моё чтение')}</div>
 <div class="files">
 <div class="fileDeck" aria-label="Выберите том">${coversOnly.map(book).join('')}</div>
 <div class="fileTabs">${coversOnly.map((title,v)=>act('pick:'+v,'<i></i>','fileDot',title+(v?' · закрыто':''))).join('')}</div></div>
 </section>${subNav('library')}</div>`;
 initDeck($('.fileDeck'))
}

function syncDemoDeck(cards,selected,pos){
 cards.forEach((card,v)=>{
   const n=pos(v),sel=n===0,locked=sel&&v!==0;
   card.dataset.level=['front','middle','back','last'][n];
   card.setAttribute('aria-current',String(sel));
   card.setAttribute('aria-disabled',String(locked));
   card.dataset.do=sel?(locked?'lockedVolume':'volume:0'):'pick:'+v;
   card.title=(sel?'':'Выбрать том · ')+coversOnly[v]+(v?' · недоступно в демо':'');
   card.setAttribute('aria-label',card.title)
 });
 const button=$('.resume');
 button.dataset.do=selected?'lockedVolume':'resume';
 button.setAttribute('aria-disabled',String(!!selected));
 button.innerHTML=selected?ico('lock',23):ico('arrow',28);
 button.title=selected?'Том недоступен в демо':S.mark[0]?'Продолжить чтение':'Начать чтение';
 button.setAttribute('aria-label',button.title);
}

function flip(dir){$('.fileDeck')?.move(dir)}
function initDeck(deck){
 let selected=0;
 const dots=deck.nextElementSibling;
 const lights=$('.volumes .planet > div');
 // The highlight rolls under the orbit, without scaling or replacing the planet.
 function tintBook(i,dir){
   dots.style.setProperty('--index',i);
   if(reduced()||!lights.animate)return;
   const glow=document.createElement('span');
   glow.className='page-glint';
   const card=cards[i];
   glow.style.setProperty('--flare',card.style.getPropertyValue('--tone'));
   glow.style.setProperty('--spill',card.style.getPropertyValue('--glow'));
   const number=$('.countNum',dir>0?card:ghosts[i].el);
   number.animate([{translate:'0 '+(dir*.26)+'em',opacity:.1},{translate:'0 0',opacity:1}],
     {duration:485,delay:Math.max(0,1-Math.abs(offset))*295,easing:'cubic-bezier(.27,.025,.17,1)',fill:'backwards'});
   lights.append(glow);
   const a=glow.animate([
     {transform:'translate3d(0,'+dir*27+'%,0) rotate(-17deg)',opacity:0},
     {opacity:.68,offset:.46},{transform:'translate3d(0,'+dir*-36+'%,0) rotate(23deg)',opacity:0}
   ],{duration:860,easing:'cubic-bezier(.32,.08,.28,.99)'});
   a.oncancel=a.onfinish=()=>glow.remove()
 }
 const cards=$$('.volumeFile',deck);
 let drag=null,until=0,wheel=0,total=0,frame=0,offset=0,settling=false,queue=0,h=deck.clientHeight;
 const N=cards.length,pos=v=>(v-selected+N)%N;
 const map=(n,min,max)=>Math.max(0,Math.min(1,(n-min)/(max-min)));
 const smooth=x=>x*x*(3-2*x);
 const parts=el=>({el,small:$('.fileShort',el),inside:$('.fileInside',el),ja:$('.fileJP',el)});
 const nodes=cards.map(parts);
 const ghosts=cards.map(card=>{
  const el=card.cloneNode(true);el.inert=true;el.setAttribute('aria-hidden','true');el.removeAttribute('data-do');el.classList.add('fileEcho');el.hidden=true;deck.append(el);return parts(el)
 });
 function sync(){
  dots.style.setProperty('--index',selected);
  if(!S.seen.flat().length) $('.authorYears').firstChild.data=(selected===3?'Продолжение':'1979 — 1982')+' ';
  syncDemoDeck(cards,selected,pos);
  $$('.fileDot').forEach((el,v)=>el.setAttribute('aria-pressed',String(v===selected)));
 }
 function paint(node,n){
   const {el,small,inside,ja}=node,leaving=map(-n,0,1),receding=map(n,N-1,N);
   const compact=smooth(map(n,.11,.73)),j=Math.max(0,Math.min(N-1,n));
   const y=(.405-j*.129)+leaving*.47+receding*.055;
   const scale=1-.032*j-.07*receding;
   const alpha=(1-smooth(map(leaving,.52,.97)))*(1-smooth(map(receding,.18,.94)));
   el.style.transform=`translate3d(0,${Number.isInteger(n)?Math.round(y*h):(y*h).toFixed(2)}px,0) rotateX(${(-leaving*83).toFixed(2)}deg) scale(${scale.toFixed(5)})`;
   el.style.zIndex=Math.round(40-10*n);el.style.opacity=alpha;
   small.style.opacity=smooth(map(n,.42,.9));
   inside.style.opacity=(1-smooth(map(n,.02,.57)))*(1-smooth(map(leaving,.35,.74)));
   inside.style.transform=`translateY(${(-compact*10).toFixed(2)}px)`;
   ja.style.transform=`scale(${1-compact*.15})`;
 }
 function draw(f){
   offset=f;
   for(let v=0;v<N;v++){
    paint(nodes[v],pos(v)-f);
    const ghost=ghosts[v],show=f>0?pos(v)===0:f<0&&pos(v)===N-1;
    if(ghost.el.hidden===show)ghost.el.hidden=!show;
    if(show)paint(ghost,f>0?N-f:-1-f)
   }
 }
 function settle(dir){
  settling=true;
  const from=offset,duration=reduced()?0:Math.max(175,Math.min(1,Math.abs(dir-from))*(dir?825:420));
  const start=performance.now();
  if(dir){
    const target=(selected+dir+N)%N;appearance(target);tintBook(target,dir);
    $$('.fileDot').forEach((el,v)=>el.setAttribute('aria-pressed',String(v===target)))
  }
  function frameStep(now){
   const t=duration?map(now-start,0,duration):1;
   if(t<1){
    const ease=from===0?t*t*(3-2*t):1-Math.pow(1-t,3);
    draw(from+(dir-from)*ease);frame=requestAnimationFrame(frameStep);return
   }
   if(dir){selected=(selected+dir+N)%N}
   settling=false;draw(0);sync();
   const next=queue;queue=0;if(next&&next!==selected+1)request(next-1-selected)
  }
  if(duration)frame=requestAnimationFrame(frameStep);else frameStep(start)
 }
 function request(d){
  const n=((selected+d)%N+N)%N;
  if(settling){queue=n+1;return}
  if(n!==selected){if(pos(n)===2)queue=n+1;settle(pos(n)<=2?1:-1)}
 }
 deck.move=request;deck.pick=n=>request(n-selected);
 sync();draw(0);
 const observer=new ResizeObserver(()=>{h=deck.clientHeight;draw(offset)});observer.observe(deck);
 deck.addEventListener('pointerdown',e=>{
   if(e.button||!e.isPrimary||settling)return;
   const el=e.target.closest('button');
   if(!el)return;
   drag={x:e.clientX,y:e.clientY,el,start:performance.now()};
   el.setPointerCapture(e.pointerId)
 });
 deck.onpointermove=e=>{
   if(!drag||reduced())return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y,d=Math.abs(dx)>Math.abs(dy)?dx:dy;
   if(Math.abs(d)<4&&offset===0)return;
   draw(Math.min(.96,Math.max(-.96,-d/(h*.65))))
 };
 deck.onpointercancel=()=>{if(drag){drag=null;settle(0)}};
 deck.onpointerup=e=>{
   if(!drag)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y,d=Math.abs(dx)>Math.abs(dy)?dx:dy;
   const fast=performance.now()-drag.start<240;drag=null;
   if(Math.abs(d)>(fast?20:38)){until=performance.now()+240;settle(d<0?1:-1)}
   else if(offset){until=performance.now()+170;settle(0)}
 };
 deck.addEventListener('click',e=>{if(settling||performance.now()<until){e.preventDefault();e.stopPropagation()}},true);
 root.querySelector('.bookGrid').onwheel=e=>{
   if(e.ctrlKey||Math.abs(e.deltaY)+Math.abs(e.deltaX)<1)return;
   const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
   const now=performance.now();
   if(now-wheel>135)total=0;
   wheel=now;
   if(total===Infinity)return;
   total+=delta;
   if(Math.abs(total)>22){request(Math.sign(total));total=Infinity}
 };
 const stopTide=tideMotion();
 disposeView=()=>{stopTide();observer.disconnect();cancelAnimationFrame(frame)}
}

// Preserve the published sampler's compact episode indices in local storage.
// The table of contents and visible URLs use the printed chapter numbers.
const tocMinutes=[6,1,3,3,3,1,3,1,8,4,2,2,1,1,2,1,2,1,3,4,1,6,1,1,1,2,3,3,2,1,6,4,2,2,4,3,3,2,2,2,2];
const demoContents=tocMinutes.map((mins,j)=>{
 const episode=demoNumbers.indexOf(j+1),chapter=BOOKS[0].chapters[episode];
 if(chapter)return {...chapter,episode};
 const afterword=j===tocMinutes.length-1;
 return {episode,num:afterword?'':String(j+1),title:afterword?'Послесловие':'',mins,events:[]}
});
const printNumber=(name,c)=>['read','front','chapters'].includes(name)?demoNumbers[c]:c+1;
function demoChapterButton(button,chosen,mark,stop){
 const selected=demoContents[chosen],i=selected?.episode;
 const unavailable=i===-1,waiting=stop&&i>stop.c;
 button.dataset.do=unavailable?'lockedChapter':!selected?'resume':waiting?'chapter:'+stop.c:'chapter:'+i;
 button.setAttribute('aria-disabled',String(unavailable));
 button.firstElementChild.textContent=unavailable?'Недоступно в демо':
   !selected?(mark?'Продолжить чтение':'Начать чтение'):
   waiting?'К главе '+ID(demoNumbers[stop.c]):'Открыть главу';
}

const groupNames=['','I','II','III','IV','V','VI','VII','VIII',''];

function chapters(){
 const v=state.v,b=getVol(),m=S.mark[v],stop=nextObservation(v);
 const cur=demoNumbers[Math.min(state.c,stop?.c??Infinity)]-1;
 root.innerHTML=`<div class="contents">
 <div class="contNav">${topbar(backTo('library','Тома'),btn('marks','bookmark','Закладки и заметки')+btn('settings','prefs','Настройки'))}</div>
 <section class="contName" data-issue="${v}"><div class="contLabel">${issueLine(v)}</div>${displayName(v)}${aboutPlate(v,"contPrint")}</section>
 <div class="contPages"><div class="contBar"><h2>Главы</h2><span class="sampleCount">6 эпизодов в демо</span>${btn('layout',S.list?'layers':'list',S.list?'Номера глав':'Список глав')}</div>
 <div class="chapterScroll" tabindex="0" aria-label="Главы книги"></div></div>
 <footer class="contFoot">${act('resume',`<span>${m?'Продолжить чтение':'Начать чтение'}</span>${ico('arrow',22)}`,'mainbtn')}</footer></div>`;
 storyLinks();
 const holder=$('.chapterScroll'),openButton=$('.contFoot button');
 const plate=$('.contName .aboutPlate'),releaseLight=plateTouch(plate);
 const narrow=matchMedia('(max-width:599px) and (orientation:portrait), (max-width:520px)');
 function mountPlate(){
   // Keep the illustration visible when reopening a later chapter.
   const band=narrow.matches&&!S.list&&cur===0&&$('.openingStrip',holder);
   const mount=band||$('.contName');
   if(plate.parentElement!==mount)mount.append(plate);
   plate.classList.toggle('contPrint',!band)
 }
 narrow.addEventListener('change',mountPlate);
 openButton.insertAdjacentHTML('beforeend',ico('lock',20).replace('<svg ','<svg class="onlyLock" '));
 let shownChapter;
 let rows=[],positions=[],h=0,pivot=0,raf=0,glide=null,settleTimer=0,flatAnchor=null;
 let lastFine=-Infinity,down=null,suppress=0;
 const touches=new Set();
 const clampIndex=i=>Math.max(0,Math.min(rows.length-1,i));
 const centerIndex=y=>{
   const index=positions.findIndex(p=>p.center+p.height*.5>=y+pivot);
   return index<0?positions.length-1:index;
 };
 const centered=i=>Math.max(0,Math.min(holder.scrollHeight-h,positions[i].center-pivot));
 function updateOpen(){
   if(!positions.length)return;
   const chosen=S.list?-1:centerIndex(holder.scrollTop);
   if(shownChapter===chosen)return;
   shownChapter=chosen;
   demoChapterButton(openButton,chosen,m,stop);
 }
 // Keep a tap in the middle of a wheel gesture in sync with what is on screen.
 openButton.addEventListener('click',updateOpen);
 function stopGlide(){
   clearTimeout(settleTimer);
   glide=null;
 }
 function measure(){
   if(!rows.length)return;
   // Measure untransformed click targets. Both end spacers track the height
   // of the actual first/last rows, including after a viewport rotation.
   // The user can scroll before the first resize observer delivery.
   // The viewport can change during a gesture (mobile browser chrome).
   // Preserve the fractional row at both ends of a glide, not its old pixels.
   function anchor(y){
     const index=centerIndex(y),pos=positions[index];
     return {index,offset:(y+pivot-pos.center)/pos.height}
   }
   function restore({index,offset}){
     const pos=positions[index];
     return pos.center+offset*pos.height-pivot
   }
   const current=holder.scrollTop,prev=positions.length?anchor(current):null;
   const lead=glide&&prev?anchor(glide.from):null;
   h=holder.clientHeight;
   const axis=parseFloat(getComputedStyle(holder).getPropertyValue('--axis'))||.5;
   pivot=Math.max(rows[0].offsetHeight/2,h*axis);
   const y0=rows[0].getBoundingClientRect().height,yn=rows.at(-1).getBoundingClientRect().height;
   holder.style.setProperty('--first-gap',Math.max(0,pivot-y0/2)+'px');
   holder.style.setProperty('--last-gap',Math.max(0,h-pivot-yn/2)+'px');
   const origin=holder.getBoundingClientRect().top-holder.scrollTop;
   positions=rows.map(node=>{
     const r=node.getBoundingClientRect(),signal=$('.chapterSignal',node);
     return {number:node.firstElementChild,center:r.top-origin+r.height/2,height:r.height,signal,radius:signal?.offsetHeight/2||0};
   });
   if(prev){
     holder.scrollTop=restore(prev);
     if(down)down.top+=holder.scrollTop-current;
     if(lead){glide.from=restore(lead);glide.to=centered(glide.index)}
   }
   effect(true);
 }
 function effect(all=false){
   if(!h)return;
   updateOpen();
   const center=holder.scrollTop+pivot,still=reduced();
   for(const {number,height,signal,center:y,radius} of positions){
     const dy=center-y,distance=Math.abs(dy);
     if(!all&&distance>Math.max(h-pivot,pivot)+height*2)continue;
     if(signal)signal.style.opacity=Math.max(0,Math.min(1,(Math.min(pivot-dy,h-pivot+dy)-radius-1)/12)).toFixed(2);
     if(S.list)continue;
     // One horizontal axis. At the optical centre every number is face-on
     // and at its true size. Both sides recede by the same amount.
     const rail=pivot===h*.5?height*2:Math.max(height*2.35,(dy<0?h-pivot:pivot)+height*.4);
     const u=Math.max(0,Math.min(1,(distance-1)/Math.max(1,rail-2)));
     const travel=still?0:Math.sin(u*Math.PI*.5)*.48+u*.52;
     const angle=Math.sign(dy)*Math.PI*.5*travel;
     const recede=1-Math.cos(angle);
     number.style.setProperty('--tilt',(Math.sign(dy)*90*travel).toFixed(4)+'deg');
     number.style.setProperty('--depth',(-height*.86*recede).toFixed(2)+'px');
     number.style.setProperty('--light',(1-.5*recede).toFixed(3));
     number.style.setProperty('--edge',Math.max(0,1-Math.cos(angle)*5).toFixed(3));
     number.style.setProperty('--side',Math.min(1,Math.abs(Math.sin(angle))*4,Math.cos(angle)*9).toFixed(3));
   }
 }
 function render(){
   const keepFlat=flatAnchor&&Math.abs(holder.scrollTop-flatAnchor.y)<1;
   const focus=keepFlat?flatAnchor.index:positions.length?centerIndex(holder.scrollTop):cur;
   positions=[];stopGlide();
   holder.classList.toggle('simple',!!S.list);
   holder.innerHTML=(S.list?'':`<div class="openingStrip"><div class="chapterDeck"><span>${covers[v].date}</span><p>${esc(bindWords(covers[v].deck))}</p></div></div>`)+demoContents.map((c,j)=>{
     const locked=c.episode===-1,beyond=locked||!!(stop&&c.episode>stop.c);
     const event=!beyond&&(c.events.find(e=>unlocked(e)&&!visited(e))||c.events.find(unlocked)),active=j===cur&&m;
     const number=c.num?ID(+c.num):'';
     const heading=c.num&&beyond?'':c.num?c.title.replace(/^Глава\s+\d+\s*(?:·\s*)?/,''):c.title;
     const part=c.num?(v===2&&!guideMode?'Часть '+groupNames[c.group]:''):sectionName(v,j);
     const title=number&&(S.list||v!==2||guideMode)&&(!guideMode||!beyond)?heading:'';
     const moment=event||c.events[0],signal=!event&&!guideMode?'lock':moment?.id==='2-2432'?'light':moment?.kind;
     const glyph=beyond?`<span class="chapterSignal waiting" aria-hidden="true">${ico('lock',18)}</span>`:moment?`<span class="chapterSignal${event||guideMode?' ready':''}" aria-label="${event?esc(event.title):'Здесь есть наблюдение'}">${ico(signal,21)}</span>`:'';
     const depth=!number||S.list||reduced()?'':Array.from({length:8},(_,k)=>
       `<i class="chapterLayer" data-glyph="${number}" style="--z:${(k-4)*.012}em"></i>`).join('')+
       '<span class="chapterEdge">'+[...number].map(d=>`<i data-glyph="${d}"></i>`).join('')+'</span>';
     const ribbon=active?'<i class="chapterRibbon" aria-hidden="true"></i>':'';
     const face=`<span class="chapterFigure" aria-hidden="true"><span class="chapterOrbit">${depth}<b>${number||esc(bindWords(heading))}</b></span>${number?ribbon:''}</span>`;
     const label=[part,c.num?'Глава '+c.num:'',heading,c.mins+' мин',locked?'Не входит в демо':beyond?'Сначала завершите наблюдение':moment?'Есть наблюдение':''].filter(Boolean).join(' · ');
     return act(locked?'lockedChapter':beyond?'waitingChapter':`chapter:${c.episode}`,`${face}<span class="chapterDetails">${part?`<span class="partNum">${part}</span>`:''}${title?`<strong>${esc(title)}</strong>`:''}<span class="chapterMins">${c.mins} мин${number?'':ribbon}</span></span>${glyph}`,
       'chapterEntry'+(number?'':' unnumbered')+(active?' here':''),'',`data-cur="${j}" aria-disabled="${beyond}" aria-label="${esc(label)}"${active?' aria-current="location"':''}`)
   }).join('');
   mountPlate();
   rows=$$('.chapterEntry',holder);
   measure();
   holder.scrollTop=centered(focus);
   flatAnchor=S.list?{index:focus,y:holder.scrollTop}:null;
   effect(true);
   if(!reduced())for(const [j,el] of rows.filter(el=>el.offsetTop+el.offsetHeight>=holder.scrollTop&&el.offsetTop<holder.scrollTop+h).entries()){
     const delay=42+Math.min(j,6)*36;
     const face=$('.chapterOrbit',el);
     if(!S.list&&face){
       const tilt=parseFloat(el.firstElementChild.style.getPropertyValue('--tilt'));
       const start=tilt+(tilt>1?1:-1)*Math.max(0,76-Math.abs(tilt));
       face.animate([
         {rotate:'x '+(start-tilt)+'deg'},
         {rotate:'x 0deg'}
       ],{id:'dialEntry',duration:660,delay,easing:'cubic-bezier(.27,.025,.17,1)',fill:'backwards'})
     }
     el.animate([{opacity:0},{opacity:1}],{id:'dialEntry',duration:490,delay,easing:openingEase,fill:'backwards'});
     for(const child of el.children)child.animate([{translate:'0 12px'},{translate:'0 0'}],
       {id:'dialEntry',duration:550,delay,easing:openingEase,fill:'backwards'});
   }
 }
 function frame(now){
   raf=0;
   if(glide){
     const t=Math.max(0,Math.min(1,(now-glide.start)/glide.duration));
     const pace=glide.snap?1-(1-t)**3:t*t*(3-2*t);
     holder.scrollTop=glide.from+(glide.to-glide.from)*pace;
     if(t>=1)glide=null;else schedule();
   }
   effect();
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(frame)}
 function align(index,quick=false){
   stopGlide();
   index=clampIndex(index);
   const from=holder.scrollTop,to=centered(index);
   if(reduced()||Math.abs(to-from)<=1){
     holder.scrollTop=to;effect();return
   }
   glide={index,from,to,snap:quick,start:performance.now(),duration:quick?255:Math.min(630,385+.52*Math.abs(to-from))};
   schedule();
 }
 function settle(){
   clearTimeout(settleTimer);
   if(S.list||glide||down||touches.size)return;
   settleTimer=setTimeout(()=>{
     if(!glide&&!down&&!touches.size&&!S.list)align(centerIndex(holder.scrollTop),true);
   },135);
 }
 // Live tilt uses transform. The separate entry rotation can finish while scrolling.
 holder.onscroll=()=>{if(!glide)effect();settle()};
 holder.onkeydown=e=>{
   if(S.list||e.ctrlKey||e.altKey||e.metaKey){stopGlide();return}
   const target=glide?.index??centerIndex(holder.scrollTop);
   if(e.key==='Enter'&&e.target===holder){e.preventDefault();rows[target].click();return}
   const keys={Home:0,End:rows.length-1,ArrowDown:target+1,ArrowUp:target-1,PageDown:target+3,PageUp:target-3};
   if(!Object.hasOwn(keys,e.key))return;
   e.preventDefault();
   const i=clampIndex(keys[e.key]);
   if(e.target!==holder)rows[i].focus({preventScroll:true});
   align(i)
 };
 holder.onfocusin=e=>{
   if(S.list||down||touches.size||!e.target.matches('.chapterEntry[data-cur]:focus-visible'))return;
   align(+e.target.dataset.cur);
 };
 holder.addEventListener('wheel',e=>{
   const now=performance.now(),mode=e.deltaMode,dy=e.deltaY;
   const discrete=mode!==0||Math.abs(dy)>=80&&Number.isInteger(dy)&&now-lastFine>150;
   if(S.list||!discrete||e.deltaX||!dy||e.ctrlKey||e.shiftKey||!e.cancelable){
     lastFine=now;stopGlide();return
   }
   e.preventDefault();
   align((glide?.index??centerIndex(holder.scrollTop))+Math.sign(dy)*(mode===2?3:1));
 },{passive:false});
 holder.addEventListener('touchstart',e=>{
   stopGlide();for(const t of e.changedTouches)touches.add(t.identifier)
 },{passive:true});
 const release=e=>{for(const t of e.changedTouches)touches.delete(t.identifier);settle()};
 holder.addEventListener('touchend',release,{passive:true});
 holder.addEventListener('touchcancel',release,{passive:true});
 holder.onpointerdown=e=>{
   stopGlide();
   if(e.pointerType!=='mouse'||e.button)return;
   down={id:e.pointerId,y:e.clientY,top:holder.scrollTop,moved:false}
 };
 holder.onpointermove=e=>{
   if(!down||!e.buttons||down.id!==e.pointerId)return;
   const delta=down.y-e.clientY;
   if(!down.moved&&Math.abs(delta)<5)return;
   if(!down.moved)holder.setPointerCapture(down.id);
   holder.scrollTop=down.top+delta;down.moved=true
 };
 holder.onpointerup=holder.onpointercancel=e=>{
   if(!down||down.id!==e.pointerId)return;
   if(down.moved)suppress=performance.now()+120;
   down=null;settle()
 };
 holder.addEventListener('click',e=>{if(performance.now()<suppress)e.stopPropagation()},true);
 $('[data-do=layout]').onclick=e=>{S.list=!S.list;persist();const bb=e.currentTarget;bb.innerHTML=ico(S.list?'layers':'list');bb.title=S.list?'Номера глав':'Список глав';bb.setAttribute('aria-label',bb.title);render()};
 render();const ro=new ResizeObserver(measure);ro.observe(holder);disposeView=()=>{narrow.removeEventListener('change',mountPlate);releaseLight();stopGlide();ro.disconnect();cancelAnimationFrame(raf)}
}

function actions(e){
 const a=e.target.closest('button[data-do]');if(!a||a.disabled)return;
 const [cmd,arg,extra]=a.dataset.do.split(':'),v=state.v,n=Number(arg),b=getVol();
 switch(cmd){
 case 'close':dismiss();break;
 case 'games':
   if(state.name==='games')break;
   if(state.name==='journal'){
     history.replaceState({...history.state,gamesReturn:{filter:journal.filter,y:$('.dashScroller').scrollTop}},'');
     go('games');
     history.replaceState({...history.state,fromJournal:true},'')
   }else go('games');
   break;
 case 'library':case 'journal':case 'chapters':case 'stats':
   if(cmd==='journal'&&state.name==='games'&&history.state?.fromJournal){history.back();break}
   if(cmd!==state.name||!a.closest('.dock'))go(cmd);
   break;
 case 'resume':resume(v);break;
 case 'pick':$('.fileDeck')?.pick(n);break;
 case 'lockedVolume':tip('В демо доступна «Слушай песню ветра»');break;
 case 'lockedChapter':tip('Эта часть книги не входит в демо');break;
 case 'waitingChapter':tip('Сначала пройдите эпизод в главе '+ID(demoNumbers[nextObservation(0)?.c??0]));break;
 case 'flip':flip(n);break;
 case 'volume':go('chapters',n);break;
 case 'chapter':go('front',v,n);break;
 case 'beginChapter':if(state.name==='front')go('read',v,state.c);break;
 case 'frontBack':backFromFront();break;
 case 'settings':settings();break;
 case 'marks':notebook();break;
 case 'blurb':storyCard(false);break;
 case 'recap':storyCard(true);break;
 case 'award':if(S.awards[n])showAward(n,'collection');break;
 
 case 'music':musicRoom();break;

 case 'event':openEvent(b.events[n]);break;
 case 'observe':go('journal',v,0,null,n);break;
 case 'readAt':openRead(v,chapterFor(v,n),n);break;
 case 'tabVol':if(n!==v)go('journal',n,0,null,0,'replace');break;
 case 'stats-back':if(history.state?.name==='stats'&&history.length>1)history.back();else go('library');break;
 default:readerAction(cmd,arg,extra,a);
 }
}
document.addEventListener('click',actions);
window.addEventListener('keydown',e=>{
 if(modal.open||e.altKey||e.ctrlKey||e.metaKey||!toolsBar.hidden)return;
 if(state.name==='library'&&e.key==='Enter'&&(e.target===document.body||e.target===root)){
    e.preventDefault();$('.volumeFile[data-level=front]')?.click();return
 }
 if(state.name==='library'&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();flip(e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1)}
 if(e.key==='Escape'){if(state.name==='games'){if(history.state?.fromJournal)history.back();else go('journal')}else if(state.name==='read'||state.name==='front')go('chapters');else if(state.name!=='library')go('library')}
});

// Fixed monochrome emulsion. No noise regeneration while reading or scrolling.
(()=>{
 const film=document.createElement('canvas');film.width=film.height=256;
 const c=film.getContext('2d'),im=c.createImageData(256,256);
 let seed=814;
 for(let i=0;i<im.data.length;i+=4){
   seed=Math.imul(seed,1664525)+1013904223>>>0;
   im.data[i]=im.data[i+1]=im.data[i+2]=seed>>>24;im.data[i+3]=255
 }
 c.putImageData(im,0,0);
 document.documentElement.style.setProperty('--film-grain','url('+film.toDataURL('image/png')+')')
})();
