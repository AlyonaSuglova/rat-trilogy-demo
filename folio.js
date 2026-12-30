'use strict';
// A single print per book. Different cuts of the same plate introduce its chapters.
const covers = [
  {photo:'plates/sea', title:['Слушай','песню','ветра'], date:'Август 1970', deck:'Восемнадцать августовских дней у моря. Студент возвращается в родной город и проводит вечера с Крысой в баре Джея'},
];
const issueLine = v => `<span>${v===3?'Продолжение трилогии':'Трилогия Крысы'}</span><span>${v===3?'Роман':'Том '+ID(v+1)}</span>`;
function displayName(v){
 const [a,b,c]=covers[v].title;
 return `<h1 class="displayName" aria-label="${esc(BOOKS[v].title)}"><span class="volumeTitle" data-title-ink="${v}">${a}<br>${bindWords(b)}${c?' '+c:''}</span></h1>`;
}
function impression(v,c,mini=false){
 const n=c*1.35+v*.45;
 const x=51+Math.sin(n)*22, y=46+Math.sin(n*1.52)*16;
 return `<span aria-hidden="true" class="impression print-${v}${mini?' mini':''}" style="--cx:${x.toFixed(2)}%;--cy:${y.toFixed(2)}%;--angle:${Math.round(n*28)%360}deg;--sun:${(1+.2*Math.sin(n*.7)).toFixed(2)}">
  <span class="mistFields"><i></i><b></b></span>
  <span class="corona"><span class="sun"></span></span>
  <img draggable="false" alt="" class="exposure" src="assets/${covers[v].photo}.jpg">
  <span class="bloom"></span>
 </span>`;
}
// Gradients are continuously composited. Pointer motion moves the colour wash
// farther than the printed foreground, without moving text or changing hit areas.
function plateTouch(el,area=el){
 let raf=0,x=0,y=0,tx=0,ty=0;
 const draw=()=>{
   raf=0;
   if(reduced())tx=ty=x=y=0;
   x+=(tx-x)*.106;y+=(ty-y)*.106;
   el.style.setProperty('--mx',x.toFixed(4));el.style.setProperty('--my',y.toFixed(4));
   if(Math.abs(x-tx)+Math.abs(y-ty)>.002&&el.isConnected)raf=requestAnimationFrame(draw)
 };
 const loop=()=>{if(!raf)raf=requestAnimationFrame(draw)};
 area.onpointermove=area.onpointerdown=e=>{
   if(reduced()||!e.isPrimary)return;
   const box=el.getBoundingClientRect();
   const cap=z=>Math.max(-.5,Math.min(.5,z));
   tx=cap((e.clientX-box.left)/box.width-.5);ty=cap((e.clientY-box.top)/box.height-.5);
   loop()
 };
 area.onpointerleave=area.onpointercancel=()=>{tx=ty=0;loop()};
 return ()=>{cancelAnimationFrame(raf)}
}
function folioGesture(el,move){
 let drag,suppress=0;
 el.addEventListener('pointerdown',e=>{
   if(e.button||!e.isPrimary||e.target.closest('button'))return;
   drag={x:e.clientX,y:e.clientY,id:e.pointerId};
   if(e.pointerType==='mouse')e.preventDefault();
   const capture=e.target.closest('.frontMain')||el;
   if(capture.hasPointerCapture?.(e.pointerId)===false&&e.isTrusted)capture.setPointerCapture(e.pointerId)
 });
 el.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;drag=null;
   if(Math.abs(x)>Math.max(32,Math.abs(y)*1.25)){
     suppress=performance.now()+360;move(x<0?1:-1)
   }
 });
 el.addEventListener('pointercancel',()=>{drag=null});
 el.addEventListener('click',e=>{if(performance.now()<suppress){e.preventDefault();e.stopPropagation()}},true)
}
function aboutPlate(v,style){
 const label='О книге «'+BOOKS[v].title+'»';
 return act('blurb',impression(v,0,true)+
   '<span class="plateLabel" lang="ja">'+jp[v]+'</span>'+
   '<span class="plateInfo" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 11v5"/><circle cx="12" cy="7.5" r=".45"/></svg></span>',
   'aboutPlate '+style,label)
}

// Both the wheel and the full leaf use the heading printed in the book.
function sectionName(v,c){
 if(c!==0)return '';
 return v===1?'Вступление':v===2?'Часть I':''
}
function frontispiece(){
 const {v,c}=state,b=getVol(),ch=b.chapters[c];
 const title=ch.num?ch.title.replace(/^Глава\s+\d+\s*(?:·\s*)?/,''):ch.title;
 const label=guideMode?'Эпизод':ch.num?(v===2?'Часть '+groupNames[ch.group]+'   /   Глава':'Глава'):sectionName(v,c);
 const num=ch.num?ID(+ch.num):'';
 const kind=num?(title?'named':'plain'):'special';
 const part=v===2&&ch.part&&ch.group<4?ch.part:'';
 const numeral=num?`<span class="front-number">${num}</span>`:'';
 root.innerHTML=`<article class="frontispiece ${kind}" data-issue="${v}" data-cut="${c%4}">
 ${impression(v,c)}
 <header class="frontTop">${act('chapters',ico('back',20)+(guideMode?'<span>Эпизоды</span>':'<span>Главы</span>'),'folioBack','К оглавлению')}<span data-title-ink="${v}">${esc(b.title)}</span></header>
 <div class="frontMain">
 <h1 class="front-title" aria-label="${esc([label,num,title].filter(Boolean).join(' '))}">
   ${label?`<span class="front-section">${label}</span>`:''}
   ${numeral}
   ${title?`<span class="front-heading">${esc(bindWords(title))}</span>`:''}
 </h1>
 </div>
 <div class="frontMeta"><span lang="ja">${jp[v]}</span><span>${esc(part)}</span><span>${ch.mins} мин</span></div>
 <footer class="frontFoot">
 ${act('frontBack',ico('back',20),'frontPrev',guideMode?(c?'К предыдущему эпизоду':'К эпизодам'):(c?'Последняя страница предыдущей главы':'Назад к главам'))}
 ${act('beginChapter','<span>Читать</span>'+ico('arrow',28),'beginChapter','Читать с первой страницы')}
 </footer></article>`;
 const page=$('.frontispiece');
 const cleanup=plateTouch(page);
 $('.frontMain',page).onclick=()=>go('read',v,c);
 folioGesture(page,d=>d>0?go('read',v,c):backFromFront());
 const key=e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||modal.open)return;
   if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();backFromFront();return}
   if(e.key==='ArrowRight'||e.key==='PageDown'||(['Enter',' '].includes(e.key)&&!e.target.closest('button'))){
      e.preventDefault();go('read',v,c)
   }
 };
 window.addEventListener('keydown',key);
 // A full chapter heading can be 60 characters. Fit the actual Cyrillic lines
 // to the space left by the numeral without measuring any transformed element.
 const heading=$('.front-heading',page),main=$('.frontMain',page);
 function fit(){
   if(!heading||!page.isConnected)return;
   let lo=12,hi=Math.min(main.clientWidth*(num ? .14 : .24),main.clientHeight*.36,148);
   const area=$('.front-title',page);
   for(let j=0;j<9;j++){
     const px=(lo+hi)/2;heading.style.fontSize=px+'px';
     if(area.offsetHeight>main.clientHeight*.95||heading.scrollWidth>main.clientWidth+1)hi=px;else lo=px
   }
   heading.style.fontSize=Math.floor(lo*10)/10+'px'
 }
 fit();
 const ro=new ResizeObserver(fit);ro.observe(main);
 document.fonts.ready.then(fit);
 disposeView=()=>{cleanup();ro.disconnect();window.removeEventListener('keydown',key)}
}
function backFromFront(){
 if(state.name!=='front')return;
 const {v,c}=state;
 if(!c){go('chapters',v);return}
 go('read',v,c-1);
 readerFlush.last()
}
function openFront(origin){
 const page=$('.frontispiece'),number=$('.front-number',page);
 const stamp=$('.front-title',page),heading=$('.front-heading',stamp);
 const ease={easing:'cubic-bezier(.3,.02,.17,1)',duration:815,fill:'backwards',id:'opening'};
 $('.impression',page).animate([{opacity:.30,scale:'1.12'},{opacity:1,scale:'1'}],ease);
 const face=number||heading;
 const lift=origin&&face&&origin.label===face.textContent;
 if(lift){
   const b=face.getBoundingClientRect(),dx=origin.x-b.left-b.width/2,dy=origin.y-b.top-b.height/2;
   face.animate([{transform:`translate(${dx}px,${dy}px) scale(${origin.size/parseFloat(getComputedStyle(face).fontSize)}) rotateX(${origin.tilt})`,color:origin.color},{transform:'none',color:'#fff'}],ease)
 }else floatIn(number,26,50,685);
 floatIn($('.front-section',stamp),18,155,650);
 if(number||!lift)floatIn(heading,24,160,675);
 floatIn($('.frontTop',page),-17,140,600);
 floatIn($('.frontMeta',page),22,180);
 floatIn($('.frontFoot',page),23,210)
}

// Order within a volume: title n, text n, title n+1, text n+1.
// A turn can cross any one of these boundaries, in either direction.
let activeSpread=null;
function takeSpread(from,to,c){
 if(reduced()||!root.animate)return null;
 if(!((from==='read'&&to==='front')||(from==='front'&&to==='read')))return null;
 const dir=2*(c-state.c)+(to==='read'?1:-1);
 if(Math.abs(dir)!==1)return null;
 return {page:root.firstElementChild,dir,x:readerFlush?.sc.scrollLeft||0}
}
function settleSpread(){
 if(!activeSpread)return;
 const {animations,surface}=activeSpread;
 activeSpread=null;
 for(const animation of animations)animation.cancel();
 surface.remove()
}
function turnSpread({page,dir,x}){
 const incoming=root.firstElementChild;
 const surface=document.createElement('div'),curl=document.createElement('div');
 surface.className='paperSweep';surface.inert=true;surface.setAttribute('aria-hidden','true');
 curl.className='paperCurl';
 // Reuse the outgoing leaf once, without an active reader, duplicate commands
 // or a second animation of its headings. Reattaching resets column offsets.
 for(const node of page.querySelectorAll('[data-do],[id]')){
   node.removeAttribute('data-do');node.removeAttribute('id')
 }
 for(const anim of page.getAnimations({subtree:true}))if(anim.id==='opening')anim.cancel();
 surface.append(page,curl);root.append(surface);
 const oldColumn=$('.readScroll',page);
 if(oldColumn)oldColumn.scrollLeft=x;
 const animations=paperTurn(page,incoming,curl,root.getBoundingClientRect(),dir,true);
 activeSpread={animations,surface};
 animations[0].onfinish=animations[0].oncancel=()=>{
   if(activeSpread?.surface===surface)settleSpread()
 }
}

// The light is part of the incoming leaf. On a page turn it starts under
// the moving edge, with the original page-turn timing and gestures intact.
function illuminateFront(turning){
 const page=$('.frontispiece',root),plate=$('.impression',page),sun=$('.corona',plate);
 if(!plate||!sun||reduced())return;
 const cut=+page.dataset.cut;
 const disc=document.createElement('span'),ribbon=document.createElement('b'),shade=document.createElement('span');
 disc.className='folioLight';shade.className='folioShade';
 disc.append(ribbon);sun.after(disc);plate.append(shade);
 const move='cubic-bezier(.4,.02,.22,1)';
 const ms=turning?1390:1850, wait=turning?85:0;
 const arc=[1,-1,1,-1][cut];
 const play=(el,keyframes,easing='linear')=>el.animate(keyframes,{
   id:'folioGlow',duration:ms,delay:wait,fill:'backwards',easing
 });
 const arcStart=turning?1.9:2.9;
 play(sun,[{scale:turning?'1.25':'1.55',opacity:.25},{scale:'1',opacity:1}],move);
 play(ribbon,[
   {transform:'rotate('+(-11*arc)+'deg) translate3d(0,23%,0)'},
   {transform:'rotate('+(18*arc)+'deg) translate3d(0,-25%,0)'}
 ],'cubic-bezier(.34,.14,.31,.98)');
 const anim=play(disc,[
   {transform:'translate3d('+(-arc*13)+'%,14%,0) scale('+arcStart+')',opacity:turning ? .54 : .97,easing:move},
   {transform:'translate3d(0,0,0) scale(1.09)',opacity:.92,offset:.60,easing:'ease-in-out'},
   {transform:'translate3d(0,0,0) scale(.93)',opacity:0}
 ]);
 play(shade,[{opacity:.80},{opacity:.44,offset:.58},{opacity:0}]);
 anim.oncancel=anim.onfinish=()=>{disc.remove();shade.remove()}
}
