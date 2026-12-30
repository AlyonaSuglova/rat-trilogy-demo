'use strict';
// The same story events feed the reader, journal, bar and arcade. A checkpoint
// can only resume a game the reader has actually earned, even in test.html.
const arcadeTitles=[
 {id:'0-765',name:'Прилив',type:'Пинбол',hint:'В баре Джея найдите автомат в дальнем углу и коснитесь светящихся частиц'},
].map(item=>{
 const e=BOOKS.flatMap(b=>b.events).find(episode=>episode.id===item.id);
 return {...item,e,book:BOOKS[e.v],chapter:BOOKS[e.v].chapters[e.c].short}
});
const canReplay=e=>unlocked(e)&&visited(e);
function startRhythm(host,options){
 if(!canReplay(options.episode))return null;
 const readingTrack=player&&!player.paused&&!player.muted?player:null;
 if(readingTrack)readingAudio.toggle();
 const rhythm=window.mountRhythm(host,options);
 return {destroy(){
   rhythm.destroy();
   if(readingTrack&&player===readingTrack&&player.paused&&S.sound)readingAudio.toggle()
 }}
}
function games(){
 root.innerHTML=`<section class="arcade">
   <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${journalDyes}</defs></svg>
   <div class="arcade-back">${backTo('journal','К наблюдениям')}</div>
   <div class="arcade-heading"><h1>Игры</h1><span class="arcade-count" aria-live="polite"></span></div>
   <div class="arcade-scroll"><div class="arcade-grid"></div><p class="arcade-note"></p></div>
   </section>`;
 const grid=$('.arcade-grid');
 const count=$('.arcade-count');
 function progress(){
   const num=arcadeTitles.filter(item=>canReplay(item.e)).length;
   count.innerHTML=`<span>Открыто</span> ${ID(num)} <b>/</b> ${ID(arcadeTitles.length)}`;
   $('.arcade-note').textContent=num===arcadeTitles.length?'':num?'Пройдите шестой эпизод, чтобы играть снова':'Пройдите шестой эпизод, чтобы открыть игру'
 }
 function draw(tile,item){
   const {e,chapter,name,type}=item;
   const locked=!canReplay(e);
   tile.classList.toggle('sealed',locked);
   const chapterText=esc(chapter).replaceAll(' ',' ');
   if(locked){
     // No cover, title, personal record or description from an unread chapter.
     const reach=unlocked(e);
     tile.innerHTML=`<span class="arcade-kicker">Игра</span>
       <span class="arcade-lock" aria-hidden="true">${ico('lock',26)}</span>
       <span class="arcade-label">${chapterText}</span>
       <span class="arcade-meta">${reach?'К заданию':'Закрыто'}</span>`;
     tile.setAttribute('aria-label',`Игра закрыта, книга ${e.v+1}, ${chapter}${reach?', к заданию':''}`);
     return
   }
   const pin=e.kind==='pin',board=e.kind==='switchboard',piano=e.kind==='lobby';
   const status=piano?(window.rhythmStatus?.()||{}):pin?pinballStatus(e.v):board?switchboardStatus():atlasStatus();
   const action=status.active?'Продолжить':'Играть';
   const detail=piano?(status.active?'Счёт '+status.score:status.best?'Рекорд '+status.best:type):pin?(status.active?'Шар '+status.ball+' · '+status.score.toLocaleString('ru-RU'):status.best?'Рекорд '+status.best.toLocaleString('ru-RU'):type):
     status.active?'Раунд '+status.round+' / '+status.total:status.won?'Побед '+status.won:type;
   tile.setAttribute('aria-label',`${type}, ${name}. ${action}${detail===type?'':', '+detail}`);
   tile.innerHTML=`<span class="arcade-cover" aria-hidden="true">${'<canvas></canvas>'}</span>
     <span class="arcade-kicker">${detail}</span>
     <span class="arcade-label">${name}</span>
     <span class="arcade-meta">${action} ${ico('arrow',17)}</span>`;
   if(pin)drawPinballCover($('canvas',tile),e.v);
   else if(!board&&!piano)drawAtlasCover($('canvas',tile))
 }
 function open(item,tile){
   const {e,book,chapter,hint,name}=item;
   const wasLocked=!canReplay(e);
   const close=()=>{
     dismiss();
     draw(tile,item);progress();
     tile.focus({preventScroll:true});
     if(wasLocked&&canReplay(e)){
       tip('Открыта игра «'+name+'»');
       if(!reduced())floatIn($('.arcade-cover',tile),16,0,640)
     }
   };
   if(wasLocked){
     const reach=unlocked(e);
     const where=`<div class="epType">${esc(book.title)} · ${esc(chapter)}</div>`;
     const entry=reach?'<button class="pill story-entry">К заданию '+ico('arrow',18)+'</button>':
       act('volume:'+e.v,'К оглавлению '+ico('arrow',18),'pill');
     sheet(reach?'Сначала задание':'Игра закрыта',where+
       `<p>${reach?esc(hint):'Дойдите до этого эпизода и выполните задание в наблюдениях'}</p><div class="dashActions">${entry}</div>`);
     if(reach)$('.story-entry',modal).onclick=()=>openEvent(e,close);
     return
   }
   dialog('full chapterScene',name,'<div id="gameHost"></div>',close);
   modal.style.setProperty('--accent',tones[e.v]);
   const mount=window.mountPinball;
   const game=mount(modal.firstElementChild,{episode:sceneIdentity(e),volume:e.v,arcade:true,close,backLabel:'К играм',sound:S.sound,reduced:reduced()});
   disposeDialog=()=>game.destroy()
 }
 for(const item of arcadeTitles){
   const tile=document.createElement('button');
   tile.type='button';
   tile.className='arcade-tile';
   draw(tile,item);
   tile.onclick=()=>open(item,tile);
   grid.append(tile)
 }
 progress();
 const refresh=()=>{
   if(!modal.open&&state.name==='games'){
     arcadeTitles.forEach((g,i)=>draw(grid.children[i],g));
     progress()
   }
 };
 const storage=event=>{if(event.key===keyName){mergeUnlocks();refresh()}};
 window.addEventListener('storage',storage);
 disposeView=()=>window.removeEventListener('storage',storage)
}
