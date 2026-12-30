
'use strict';
function scanner(e){
 if(!unlocked(e)||e.kind!=='scan')return;
 dialog('full','Счёт у Джея','<div id="scanner"></div>');
 const scan=mountScan($('#scanner'),{volume:e.v,backLabel:state.name==='read'?'К чтению':'К наблюдениям',reduced:reduced(),close:dismiss,open(){
   remember(e);dismiss();
 }});
 disposeDialog=()=>scan.destroy()
}

 const inks=[
   '111020 242045 462575 7448a8 c48aca f3ac8a f8faab b7d9de 6193ac',
   '170f20 3b1a3b 851938 cc3629 fc762b ffd781 ffeec5 ffb6b5 d99dec',
   '0c1024 14213f 293454 286264 64a390 ffaa61 fcc1ae ece8df aaadf8',
   '0c1625 142439 3e315d 71356e b43b78 ee678b f7af96 fae5bd edc8de',
   '100f1b 161d3f 333570 655fb0 b899d8 f88576 ffc378 f9ecc6 b6cb8d',
   '100b1a 24112d 642348 97302e af3921 d04a18 ec7027 fcb055 ffe7be',
   '10152a 222947 1d275a 50224d 882745 9a3451 d5544d ff9252 feb98f'
 ];
 const journalDyes=inks.map((ink,i)=>{
   const rgb=ink.split(' ');
   const ramp=Array.from('RGB',(channel,k)=>{
     const values=rgb.map(c=>(parseInt(c.slice(k*2,k*2+2),16)/255).toFixed(3));
     return '<feFunc'+channel+' type="table" tableValues="'+values.join(' ')+'"/>'
   });
   return '<filter id="plate-ink-'+i+'" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feGaussianBlur stdDeviation=".68"/><feComponentTransfer result="tint">'+ramp.join('')+'</feComponentTransfer><feGaussianBlur stdDeviation="3" result="bloom"/><feComposite in="tint" in2="bloom" operator="arithmetic" k2=".74" k3=".45"/></filter>'
 }).join('');

function journal(){
 const {v,i}=state,b=getVol(),count=b.events.filter(unlocked).length;
 const scene=e=>e.id==='1-997'||['bar','pin','office','lobby','lift'].includes(e.kind);
 const type=e=>scene(e)?'3D-сцена':e.id==='2-2432'?'Фонарик':({note:'Запись',mail:'Письмо',press:'Газета',lift:'Лифт',scan:'Чек',vinyl:'Пластинка',moon:'Будильник',light:'Фонарик',wave:'Радио'})[e.kind];
 // False colour follows the photograph's luminance.
 const headline={
   '0-967':'Колодец|времени','1-621':'У воды','2-1678':'Горы|Хоккайдо','2-1038':'Под лупой','2-2384':'Три гири',
   '3-237':'Ключ от|номера','3-794':'За дверью','3-2313':'Звонок|Готанде','3-2389':'В машине','3-2659':'В проявочной','3-4557':'Рассвет',
   '1-312':'Телефонный|щит','2-627':'В конторе','2-894':'В четыре|руки',
   '0-13':'О хорошем|тексте','0-30':'Бар Джея','0-199':'У моря','0-351':'Счёт у Джея',
   '0-479':'Пластинка','0-765':'Пинбол|«Прилив»','0-769':'Музыкальный|автомат','0-1176':'Перед|отъездом',
   '1-122':'Перед сном','1-417':'Объявление','1-531':'После|закрытия','1-544':'У автомата','1-703':'Рекорд|Крысы',
   '2-738':'Снимок|Крысы','2-772':'Новый бар','2-2432':'Под торшером','2-2733':'В темноте','2-3025':'Снова|у Джея',
   '3-2':'Сон об отеле','3-689':'Этаж 16','3-1614':'У Готанды','3-3727':'Билл Эванс'
 };
 const times=(n,fn)=>Array.from({length:n},(_,k)=>fn(k,n)).join('');
 // Local photographs and attribution live together in assets/plates/SOURCES.md.
 const frames={
   '0-13':['plates/write',0,50,48,1.04],
   '0-30':['bar/1970-1000-0',5,40,50,1.02],
   '0-199':['plates/sea',2,48,21,1],
   '0-351':['plates/slip',6,50,50,1.03],
   '0-479':['plates/vinyl',3,28,44,1],
   '0-765':['bar/tide',2,50,46,1.31],
 };
 const photograph=e=>{
   const plate=({switchboard:window.switchboardPlate,wind:window.windPlate,twins:window.twinsPlate,sheep:window.sheepPlate,dance:window.dancePlate})[e.kind];
   if(plate)return '<span class="tileArt" aria-hidden="true"><span class="frame">'+plate(sceneIdentity(e))+'</span></span>';
   if(!frames[e.id])return '<span class="tileArt" aria-hidden="true"></span>';
   const [file,dye,x,y,zoom,pan=0]=frames[e.id];
   return '<span class="tileArt" aria-hidden="true"><span class="frame"><img draggable="false" alt="" src="assets/'+file+'.jpg?v=40b" style="object-position:'+x+'% '+y+'%;--pan:'+pan+'%;--zoom:'+zoom+';filter:url(#plate-ink-'+dye+')"></span></span>'
 };
 const tile=(e,j)=>{
  const open=unlocked(e),ch=b.chapters[e.c].short;
  const title=headline[e.id]||e.title;
  return `<article class="plate" style="--order:${j}">
   <button data-index="${e.i}" data-episode="${e.id}" class="episodeTile is-${e.kind} ${open?'':'locked'}" aria-label="${open?esc(title.replace('|',' '))+' · '+ch:'Закрыто · '+ch}">
    ${photograph(e)}
    <span class="tileCaption"><span class="tileKind">${ch}${scene(e)?' · 3D':''}</span>
    ${open?`<strong>${title.split('|').map(esc).join('<br>')}</strong>`:`<span class="tileLock">${ico('lock',25)}</span>`}</span>
   </button>
   ${open&&scene(e)?`<button class="plateInfo" data-about="${e.i}" aria-label="Об эпизоде «${esc(title.replace('|',' '))}»" title="О событии и переход к тексту"><svg viewBox="0 0 24 6" width="21" height="6" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.65"/><circle cx="12" cy="3" r="1.65"/><circle cx="21" cy="3" r="1.65"/></svg></button>`:''}
  </article>`
 };
 // Reuse the rail across book changes. CSS reverses an interrupted move at
 // its exact current position and the keyboard focus stays on a real button.
 const switching=journal.previous!=null&&$('.dashboard .booksBar',root);
 if(!switching){
   const strip=tones.map((tone,k)=>tone+' '+(k*25+6)+'% '+(k*25+19)+'%').join(',');
   root.innerHTML=`<div class="journal-layout dashboard"><svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${journalDyes}</defs></svg>
   <header class="dashTop"><h1>Наблюдения</h1><span class="dashProgress" role="status"></span></header>
   <nav class="booksBar" aria-label="Книги" style="--book-strip:linear-gradient(90deg,${strip})">
    ${BOOKS.map((a,j)=>act('tabVol:'+j,`Книга ${j+1}`,'',a.title)).join('')}
    <span class="bookMarker" aria-hidden="true"><span class="bookInk">${times(BOOKS.length,k=>'<span data-name="Книга '+(k+1)+'"></span>')}</span></span>
   </nav>
   <div class="dashFilters"><button aria-pressed="true">Все</button><button aria-pressed="false">3D-сцены</button>${act('music',`${musicAvailable()?'':ico('lock',14)}Музыка`,'music-nav')}${act('games','Игры','games-nav')}</div>
   <div class="dashScroller"><div class="tiles"></div></div>${subNav('journal')}</div>`;
 }
 const tiles=$('.tiles');
 const tab=$('.booksBar');
 const progress=$('.dashProgress');
 progress.setAttribute('aria-label',`Открыто ${count} из ${b.events.length}`);
 progress.innerHTML=`${ID(count)}<b>/</b>${ID(b.events.length)}<i>${times(b.events.length,k=>'<u class="'+(unlocked(b.events[k])?'found':'')+'"></u>')}</i>`;
 const resume=$('.dock .resume');
 resume.title=S.mark[v]?'Продолжить чтение':'Начать чтение';
 resume.setAttribute('aria-label',resume.title);
 $$('button',tab).forEach((el,k)=>el.setAttribute('aria-pressed',String(k===v)));
 tab.style.setProperty('--book-index',v);
 const swipe=switching&&!reduced()?Math.sign(v-journal.previous)*16:0;
 journal.previous=v;
 const filters=$$('.dashFilters button[aria-pressed]');
 filters[1].hidden=!b.events.some(scene);
 const scroller=$('.dashScroller');
 const exposure=!reduced()&&'IntersectionObserver' in window?new IntersectionObserver(entries=>{
   for(const entry of entries)entry.target.classList.toggle('exposed',entry.isIntersecting);
 },{root:scroller}):null;
 disposeView=()=>exposure?.disconnect();
 function choose(j,direct=false){
   const e=b.events[j],ch=b.chapters[e.c];state.i=j;
   history.replaceState({...state},'',`#journal/${v+1}/1//${j}`);
   if(direct===true&&scene(e)&&unlocked(e)){openEvent(e);return}
   if(!unlocked(e)){
     sheet(scene(e)?'3D-сцена закрыта':'Наблюдение закрыто',`<p>Дочитайте до этого эпизода, чтобы открыть его в коллекции</p><div class="dashActions">${act('chapter:'+e.c,`${ch.short} ${ico('arrow',18)}`,'pill')}</div>`);
   }else{
     sheet(e.title,`<div class="epType">${type(e)||'Интерактив'} · ${ch.short}</div><p>${esc(e.summary)}</p><div class="dashActions">${act('event:'+j,`${cueTitle(e)} ${ico('arrow',17)}`,'pill')}${act('readAt:'+e.p,'К абзацу','textlink')}</div>`);
   }
 }
 function render(n,offset=0){
   tiles.style.setProperty('--swipe',offset+'px');
   journal.filter=n;
   filters.forEach((el,k)=>el.setAttribute('aria-pressed',String(n===k)));
   exposure?.disconnect();
   scroller.scrollTop=0;
   tiles.innerHTML=b.events.filter(e=>n===0||scene(e)).map(tile).join('');
   if(exposure)for(const card of tiles.children)exposure.observe(card);
   $$('.episodeTile').forEach(node=>{
     node.onclick=()=>choose(+node.dataset.index,true);
     if(reduced())return;
     const surface=$('.tileArt',node);
     // Keep the chapter, title and hit box stationary while the illustration catches the light.
     function aim(ev){
       const r=node.getBoundingClientRect();
       surface.style.setProperty('--dx',(ev.clientX-r.left)/r.width-.5);
       surface.style.setProperty('--dy',(ev.clientY-r.top)/r.height-.5);
     }
     function centre(){surface.style.removeProperty('--dx');surface.style.removeProperty('--dy')}
     node.onpointermove=aim;
     node.onpointerdown=aim;
     node.onpointerleave=node.onpointerup=node.onpointercancel=centre;
   });
   $$('.plateInfo').forEach(node=>node.onclick=()=>choose(+node.dataset.about));
 }
 filters.forEach((el,k)=>{el.onclick=()=>{if(el.getAttribute('aria-pressed')!=='true')render(k)}});
 render(journal.filter===1&&b.events.some(scene)?1:0,swipe);
 // Returning from a passage or following a saved chapter link keeps the episode in view.
 if(i>0)tiles.querySelector('.episodeTile[data-index="'+i+'"]')?.closest('.plate').scrollIntoView({block:'nearest',behavior:'instant'});
 // A horizontal swipe changes book without hijacking vertical scrolling.
 let start=null;
 tiles.onpointerdown=e=>{
   if(e.pointerType!=='mouse'&&e.isPrimary)start=[e.clientX,e.clientY,e.pointerId]
 };
 tiles.onpointercancel=()=>start=null;
 tiles.onpointerup=e=>{
   if(!start||e.pointerId!==start[2])return;
   const dx=e.clientX-start[0],dy=Math.abs(e.clientY-start[1]);start=null;
   const next=v-Math.sign(dx);
   if(Math.abs(dx)>Math.max(58,dy*2.7)&&BOOKS[next])go('journal',next,0,null,0,'replace')
 };
 tab.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
   e.preventDefault();
   const next=e.key==='Home'?0:e.key==='End'?BOOKS.length-1:(v+(e.key==='ArrowRight'?1:-1)+BOOKS.length)%BOOKS.length;
   if(BOOKS[next]&&next!==v)go('journal',next,0,null,0,'replace');
   $('[aria-pressed=true]',tab).focus({preventScroll:true})
 };
}

function remember(e){
 if(!S.played.includes(e.id))S.played.push(e.id);
 if(needsConfirmation(e)&&!S.confirmed.includes(e.id))S.confirmed.push(e.id);
 persist();
 readerFlush?.releaseGate(e);
 const line=$(`[data-cue="${e.id}"] small`);
 if(line){
   line.textContent='Повторить';
   if(line.nextSibling?.nodeType===Node.TEXT_NODE)line.nextSibling.textContent=cueTitle(e)
 }
}
function sceneIdentity(e){
 return guideMode&&['dance','twins','sheep'].includes(e.kind)?{...e,p:e.source}:e
}
function openEvent(e,returnToGames){
 const viaGames=state.name==='games'&&typeof returnToGames==='function';
 if(!e||!unlocked(e)||(!viaGames&&state.v!==e.v))return;
 const exit=viaGames?returnToGames:dismiss;
 const fromBook=state.name==='read';const backLabel=viaGames?'К играм':fromBook?'К чтению':'К наблюдениям';
 const mount=({office:window.mountOffice,lobby:window.mountLobby,switchboard:window.mountSwitchboard,wind:window.mountWind,twins:window.mountTwins,sheep:window.mountSheep,dance:window.mountDance})[e.kind];
 if(mount){
   dialog('full chapterScene',e.title,`<div id="${e.kind}"></div>`,exit);
   if(viaGames)modal.style.setProperty('--accent',tones[e.v]);
   // Re-enter the actual scene for review, even if a past run earned its reward.
   const replay=TRIAL&&['2-627','1-621','3-794','3-2313'].includes(e.id);
   const show=mount(modal.firstElementChild,{episode:sceneIdentity(e),close:exit,complete:()=>remember(e),
     rhythm:e.kind==='lobby'?(host,close)=>startRhythm(host,{episode:e,close,backLabel:'К роялю',sound:S.sound,reduced:reduced()}):null,reduced:reduced(),completed:!replay&&visited(e),backLabel,sound:S.sound});
   disposeDialog=()=>show.destroy();
   return
 }
 if(e.kind==='lift'){floor16(e);return}
 if(e.kind==='press'){pressScene(e);return}
 if(e.kind==='scan'){scanner(e);return}
 if(e.kind==='note'||e.kind==='mail'){writeMoment(e);return}
 if(e.kind==='wave'){seaRadio(e,backLabel);return}
 if(['bar','pin'].includes(e.kind)){
   // A visit belongs to one paragraph and one place in time.
   dialog('full','Бар Джея','<div id="visit"></div>',exit);
   if(viaGames)modal.style.setProperty('--accent',tones[e.v]);
   const barObjects=S.jayObjects;
   if(!barObjects||typeof barObjects!=='object'||Array.isArray(barObjects))S.jayObjects={};
   const show=mountVisit($('#visit'),{episode:e.id,test:TRIAL,completed:visited(e),onComplete:()=>remember(e),
     played:S.played,barObjects:S.jayObjects,onObjectRead:persist,
     windFound:S.events.includes('0-765')&&S.played.includes('0-765'),hasKey:TRIAL||S.played.includes('1-544'),
     familiarMenu:e.v===0&&(S.jayMenu||S.played.includes('0-30')),
     year:e.v===2?1978:1970,backLabel,reduced:reduced(),close:exit});
   disposeDialog=()=>show.destroy();return
 }
 const kind=e.kind==='moon'?'sleep':e.kind;
 dialog('full','Наблюдение · '+e.title,`<div class="actionModal"><div class="moment-top">${btn('close','back',backLabel)}<span>Том ${ID(e.v+1)} · ${getVol().chapters[e.c].short}</span>${kind==='vinyl'?btn('toggleSound',S.sound?'sound':'mute',S.sound?'Выключить звук':'Включить звук'):'<span></span>'}</div><div id="ritual"></div>
 <footer>${act('close',`${backLabel} ${ico('arrow',19)}`,'pill')}</footer></div>`);
 const host=$('#ritual'),toggle=$('[data-do=toggleSound]',modal);
 const events=new AbortController();
 let complete=false,attempt=0;
 // Select the very same audio element used by the reader, inside the tap
 // opening the episode. A swipe or tilt may finish long after that tap.
 const record=selectAudio(0,true);
 const live=()=>!events.signal.aborted&&player===record;
 function prime(){
   if(!S.sound)return;
   const ticket=++attempt;
   record.muted=true;
   record.play().then(()=>{
     if(!live()||complete||attempt!==ticket)return;
     record.pause();
     record.currentTime=0;
   }).catch(()=>{}); // The audible play below has an explicit retry path.
 }
 function label(action,icon){
   toggle.title=action;
   toggle.setAttribute('aria-label',action);
   toggle.innerHTML=ico(icon);
 }
 function paused(){
   ritual.setMuted(true);
   const action=S.sound?'Запустить звук':'Включить звук';
   if(S.sound){
     label(action,'play');
     $('.rt-description',host).textContent=record.error?'Не удалось загрузить запись. Попробуйте ещё раз':'Нажмите «Запустить звук», чтобы услышать музыку';
   }
   const status=$('.rt-finished',host);
   status.innerHTML=act('playRecord',ico('play',18)+action,'rt-option');
   $('button',status).onclick=enable;
 }
 function start(){
   const ticket=++attempt;
   if(record.error)record.load();
   record.muted=false;
   record.volume=readingAudio.level();
   const current=()=>live()&&ticket===attempt&&S.sound;
   const promise=record.play();
   $('.rt-title',host).textContent='Пластинка крутится';
   $('.rt-description',host).textContent='Игла опустилась на дорожку';
   $('.rt-finished',host).textContent='33⅓ об/мин';
   promise.then(()=>{
     if(!current())return;
     if(record.paused){paused();return}
     ritual.setMuted(false);
     label('Выключить звук','sound');
   }).catch(()=>{if(current())paused()});
 }
 function enable(){
   S.sound=true;
   if(!readingAudio.level())S.volume=.72;
   persist();
   label('Выключить звук','sound');
   if(complete)start();
   else prime();
 }
 toggle.onclick=()=>{
   if(!S.sound||(complete&&record.paused)){enable();return}
   ++attempt;
   S.sound=false;
   record.muted=true;
   record.pause();
   label('Включить звук','mute');
   persist();
   if(complete)paused();
   refreshMusic();
 };
 // If the device interrupts playback, the reader can resume in one tap.
 record.addEventListener('pause',()=>{
   if(live()&&complete&&S.sound&&record.paused)paused()
 },{signal:events.signal});
 prime();
 const ritual=mountRitual(host,kind,{volume:e.v,muted:!S.sound,reduced:reduced(),complete(){
   complete=true;
   remember(e);
   $('.actionModal').classList.add('done');
   $('.actionModal footer').insertAdjacentHTML('afterbegin',act('music',ico('vinyl',16)+' Музыка','pill musicLink'));
   record.currentTime=0;
   if(S.sound)enable();else paused();
   refreshMusic();
 }});
 disposeDialog=()=>{
   events.abort();
   ritual.destroy();
   if(!complete)record.pause();
   refreshMusic();
 };

}
function stats(){
 const total=S.seen.flat().length,all=BOOKS.reduce((a,b)=>a+b.pages,0),v=state.v;
 const digits=[...String(total)].map((n,j)=>`<span class="digit"><span style="--j:${j};--slide:-${Number(n)+(j?10:0)}em">${Array.from({length:Number(n)+(j?11:1)},(_,k)=>`<span>${k%10}</span>`).join('')}</span></span>`).join('');
 root.innerHTML=`<div class="stats-layout">${topbar(backTo('stats-back','Назад'),btn('marks','bookmark','Закладки и заметки'))}
 <div class="stat-body"><section class="stats-cover">
 <h1>${guideMode?'Пройдено':'Прочитано'}</h1>
 <div class="counter" aria-label="${guideMode?'Пройдено':'Прочитано'} ${total}"><div aria-hidden="true">${digits}</div><span>${(guideMode?quantity(total,'эпизод','эпизода','эпизодов'):quantity(total,'страница','страницы','страниц')).split(' ')[1]} из ${all}</span></div>
 <p>Вы открыли <strong>${ico('eye',24)} ${quantity(S.events.length,'наблюдение','наблюдения','наблюдений')}</strong> и сохранили <strong>${ico('note',22)} ${quantity(S.notes.length,'запись','записи','записей')}</strong></p>
 ${awardShelf()}
 </section><section class="stat-tomes">
 ${BOOKS.map((b,k)=>act('volume:'+k,`<span style="color:${['#6255ed','#c13678','#127d82','#ab4e23'][k]}">${ico(symbols[k],23)}</span><span><span data-title-ink="${k}">${b.title}</span><small>${S.seen[k].length} из ${b.pages} ${guideMode?'эпизодов':'стр'}</small></span><b>${percent(k)}%</b>`,'logentry')).join('')}
 <p>${S.awards[0]?'Экслибрис уже в коллекции. К любому эпизоду можно вернуться через «Наблюдения».':guideMode?'Пройдите шесть эпизодов и переверните последнюю страницу, чтобы получить экслибрис.':`Одна страница — около ${pageSize} знаков. Каждую страницу учитываем только один раз`}</p>${act('resume',`${S.mark[v]?'Продолжить':'Начать чтение'} ${ico('arrow',22)}`,'mainbtn')}</section></div></div>`;
 for(const card of $$('.awardCell canvas',root))drawExlibris(card,+card.dataset.volume,S.awards[card.dataset.volume])
}






// Том I, глава 9. Радио в автомобиле на берегу.
function seaRadio(e,backLabel){
 const paragraph=strip(BOOKS[e.v].p[e.p]);
 const memory=paragraph.match(/Когда долго смотришь на море[^.]*\./)?.[0]||paragraph;
 dialog('full seaRadio','У моря',`<section class="seaDial">
   <canvas aria-hidden="true"></canvas>
   <div class="coastNoise"></div>
   <header>${btn('close','back',backLabel)}<span>01 &nbsp; / &nbsp; ${guideMode?'ЭПИЗОД '+(e.c+1):'ГЛАВА 9'}</span>
   <button class="ib coastVolume" aria-label="Звук радио"></button></header>
   <section class="coastTitle"><h2>У моря</h2><p aria-live="polite">Поймайте сигнал</p></section>
   <div class="coastBottom">
    <div class="coastMemo">
     <p>Ведите точку за светлой полосой, пока голос не станет ясным</p>
     <blockquote hidden>${esc(bindWords(memory))}</blockquote>
    </div>
    <div class="coastTuner">
     <i></i><b></b>
     <input aria-label="Настройка радио" type="range" min="0" max="100" step="1" value="17">
     <div class="coastTrack" aria-hidden="true"></div>
    </div>
    <div class="coastActions">
     <button class="coastTilt" type="button" aria-pressed="false" hidden><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><g transform="rotate(18,12,12)"><rect x="7" y="3" width="10" height="18" rx="2.2"/><path d="M11 18h2"/></g><path d="m3 8-1 4m19 4 1-4"/></svg><span>Включить наклон</span></button>
     <button class="coastReplay" type="button" hidden>${ico('play',15)}Слушать ещё</button>
     <button class="coastRetry" type="button" hidden>Настроить заново</button>
    </div>
    ${act('close',backLabel+' '+ico('arrow'),'pill')}
   </div>
 </section>`);
 const panel=$('.seaDial'),canvas=$('canvas',panel),ctx=canvas.getContext('2d',{alpha:false}),slider=$('input',panel),mute=$('.coastVolume');
 const title=$('.coastTitle p',panel),hint=$('.coastMemo p',panel),quote=$('blockquote',panel);
 const tilt=$('.coastTilt',panel),replay=$('.coastReplay',panel),retry=$('.coastRetry',panel);
 const lowMotion=reduced(),canTilt=!!(window.isSecureContext&&window.DeviceOrientationEvent&&(navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches));
 const manual=hint.textContent,clamp=n=>Math.min(1,Math.max(0,n)),band=.083;
 const backgroundTrack=player,restore=backgroundTrack&&!backgroundTrack.paused;
 if(restore)backgroundTrack.pause();
 let x=.17,station=.65,tuned=false,ended=false,muted=!S.sound,raf=0,previous=0,w=0,h=0;
 let started=false,tracking=false,progress=0,seconds=0,aim=.5,tilting=false,orientationTicket=0,sensorTimeout;
 let ac,volume,staticGain,surfGain,noise,radioGain,radioFilter,interference,spoken,voiceError=false,blocked=false;
 let center=0,travel=0,voiceTicket=0;
 const clean=()=>tuned?1:clamp(1-Math.abs(x-station)/.35);
 const voice=new Audio('assets/radio.mp3');voice.preload='auto';
 function mix(){
   const quiet=muted||document.hidden||ended,clarity=clean(),depth=clarity**3;
   // Local files cannot always be connected to the Web Audio graph.
   // Where a phone locks element volume, wait for the full signal.
   let hold=false;
   if(!radioGain&&!quiet&&(started||ac))try{
     const target=tuned?1:depth*(.18+progress*.5);
     voice.volume=target;hold=!tuned&&Math.abs(voice.volume-target)>.01
   }catch{hold=!tuned}
   if(voice.muted!==(quiet||hold))voice.muted=quiet||hold;
   if(!ac)return;
   const now=ac.currentTime;
   volume.gain.setTargetAtTime(quiet?0:1,now,.047);
   staticGain.gain.setTargetAtTime(tuned?0:.15*(1-.89*clarity),now,.07);
   interference.frequency.setTargetAtTime(800+3000*x,now,.065);
   surfGain.gain.setTargetAtTime(tuned?.055:.068+.04*clarity,now,.15);
   radioGain?.gain.setTargetAtTime(tuned?.96:depth*(.18+progress*.5),now,.09);
   radioFilter?.frequency.setTargetAtTime(tuned?14500:190+(1150+3500*progress)*depth,now,.08)
 }
 function initSound(){
   if(ac||ended)return;
   try{
     ac=new (window.AudioContext||window.webkitAudioContext)();
     volume=ac.createGain();volume.gain.value=0;volume.connect(ac.destination);
     const buffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),data=buffer.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     noise=ac.createBufferSource();noise.buffer=buffer;noise.loop=true;
     function filter(type,f){
       const band=ac.createBiquadFilter(),gain=ac.createGain();
       band.type=type;band.frequency.value=f;band.Q.value=.55;
       noise.connect(band);band.connect(gain);gain.connect(volume);
       if(type==='bandpass')interference=band;
       return gain
     }
     staticGain=filter('bandpass',2150);surfGain=filter('lowpass',720);
     const breath=ac.createOscillator(),tide=ac.createGain();
     breath.frequency.value=.173;tide.gain.value=.032;
     breath.connect(tide);tide.connect(surfGain.gain);breath.start();noise.start()
   }catch{ac?.close().catch(()=>{});ac=null;return}
   // Local file previews may have opaque origins.
   if(location.protocol!=='file:')try{
     radioFilter=ac.createBiquadFilter();radioFilter.type='lowpass';radioFilter.frequency.value=200;
     radioGain=ac.createGain();radioGain.gain.value=0;
     ac.createMediaElementSource(voice).connect(radioFilter).connect(radioGain).connect(volume)
   }catch{radioGain=null}
 }
 function status(msg){if(title.textContent!==msg)title.textContent=msg}
 function stopSpeech(){
   if(spoken){spoken.onend=spoken.onerror=null;spoken=null;window.speechSynthesis?.cancel()}
 }
 function playbackStatus(){
   if(!tuned||ended)return;
   replay.hidden=retry.hidden=false;
   const playing=!muted&&(spoken||(!voice.paused&&!voice.ended&&!voiceError));
   status(muted?'Звук выключен':blocked?'Нажмите «Слушать»':playing?'В эфире':'Радио настроено');
   replay.innerHTML=ico('play',15)+(blocked||muted?'Слушать':playing?'Сначала':'Слушать ещё')
 }
 function speak(){
   if(!tuned||muted||ended||document.hidden||spoken)return;
   const synth=window.speechSynthesis;
   if(!synth||synth.speaking||!window.SpeechSynthesisUtterance){
     replay.hidden=true;status('Голос недоступен');return
   }
   const line=spoken=new SpeechSynthesisUtterance(memory);
   line.lang='ru-RU';line.rate=.94;
   line.onend=()=>{spoken=null;playbackStatus()};
   line.onerror=()=>{spoken=null;blocked=true;playbackStatus()};
   blocked=false;synth.speak(line);playbackStatus()
 }
 function listen(fromBeginning=false){
   if(muted||ended||document.hidden)return;
   initSound();
   if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
   mix();
   if(voiceError){speak();return}
   const ticket=++voiceTicket;
   if(fromBeginning)voice.currentTime=0;
   voice.loop=!tuned;
   blocked=false;
   voice.play().then(()=>{
     if(ended||ticket!==voiceTicket)return;
     blocked=!!radioGain&&ac.state!=='running';playbackStatus()
   }).catch(err=>{
     if(ended||ticket!==voiceTicket||err.name==='AbortError')return;
     if(voice.error||err.name==='NotSupportedError'){voiceError=true;speak()}
     else{blocked=true;playbackStatus()}
   });
   playbackStatus()
 }
 voice.onerror=()=>{voiceError=true;speak()};
 voice.onended=()=>playbackStatus();
 function mutedIcon(){
   mute.setAttribute('aria-pressed',String(!muted));
   mute.setAttribute('aria-label',muted?'Включить звук радио':'Выключить звук радио');
   mute.innerHTML=ico(muted?'mute':'sound',19)
 }
 mute.onclick=()=>{
   muted=!muted;mutedIcon();
   if(!muted)listen(tuned);else{voice.pause();stopSpeech();mix();playbackStatus()}
 };
 mutedIcon();
 replay.onclick=()=>{muted=false;mutedIcon();stopSpeech();listen(true)};
 function visibility(){
   if(document.hidden){voice.pause();stopSpeech();mix()}
   else if(started&&(!tuned||!voice.ended))listen(false)
 };
 const ratio=()=>Math.min(1.7,devicePixelRatio||1,Math.sqrt(1500000/(w*h)));
 function fit(){
   w=panel.clientWidth;h=panel.clientHeight;
   const bottom=$('.coastBottom',panel).getBoundingClientRect();
   travel=Math.max(0,bottom.width-24);
   center=bottom.left-panel.getBoundingClientRect().left+12+travel*.65;
   const k=ratio();canvas.width=w*k;canvas.height=h*k;ctx.setTransform(k,0,0,k,0,0);
   draw(0)
 }
 function draw(t){
    if(ended||!w||!h)return;
    const short=h<480,y0=h*(short?.44:.432);

    const daylight=clean(),size=Math.min(h*.054,w*.078),sunY=y0-size*1.38;
    const color=(x0,y1,x1,y2,colors)=>{
      const g=ctx.createLinearGradient(x0,y1,x1,y2);
      for(const [k,v] of colors)g.addColorStop(k,v);
      return g
    };
    ctx.fillStyle=color(0,0,0,y0,[[0,'#080914'],[.46,'#252053'],[.79,'#8267bc'],[1,'#ffb488']]);
    ctx.fillRect(0,0,w,y0+1);
    const halo=ctx.createRadialGradient(center,sunY,0,center,sunY,size*7);
    halo.addColorStop(0,'#ffffdd');halo.addColorStop(.21,'#ffd092');halo.addColorStop(.48,'#fe845870');halo.addColorStop(1,'#ec677000');
    ctx.fillStyle=halo;ctx.fillRect(0,0,w,y0);
    ctx.beginPath();ctx.arc(center,sunY,size,0,2*Math.PI);ctx.fillStyle='#fffee6';ctx.fill();
    ctx.fillStyle=color(0,y0,0,h,[[0,'#a97887'],[.033,'#5e5183'],[.22,'#1c1e49'],[.61,'#090a17'],[1,'#080911']]);
    ctx.fillRect(0,y0,w,h-y0);
    const d=h*.326;
    for(let i=0;i<94;i++){
      const n=(i+.28)/94,phase=i*693.74,k=n**1.48;
      const y=y0+1+k*d+Math.cos(phase+t*.98)*(.57+n*1.66);
      let xx=Math.cos(phase*6+t*.47)*w*.17;
      ctx.fillStyle=`rgba(11,12,53,${.33*(1-n)})`;
      ctx.fillRect(xx,y,w*.2+.37*w*Math.abs(Math.cos(i*13.4)),.45+n);
      ctx.fillRect(w*.56-xx,y+.92,w*.45,.45);
      const a=(1-n)*(.46+.44*Math.sin(phase*8+t*1.15));
      ctx.fillStyle=`rgba(255,235,177,${a})`;
      const length=(1.03+Math.sin(phase+t*.86))*(1+n*2.7)*size;
      const start=center+travel*(station-.65)*k+Math.cos(phase*5+t*.85)*size*(.32+n*2)-length*.5;
      ctx.fillRect(start,y,length,1.08+n);
      ctx.fillRect(start+length+4,y+.1,Math.abs(Math.sin(i))*size*.33,.78)
    }
    const v=ctx.createRadialGradient(center,sunY,0,center,sunY,Math.max(w,h)*.82);
    v.addColorStop(.27,'#09091700');v.addColorStop(1,'#03051098');ctx.fillStyle=v;ctx.fillRect(0,0,w,h);
 }
 function label(){
   const onSignal=Math.abs(x-station)<=band;
   const move=x<station?'Правее':'Левее';
   const message=!started?'Поймайте сигнал':onSignal?'Держите сигнал':move;
   slider.setAttribute('aria-valuetext',message);
   panel.classList.toggle('onSignal',onSignal);
   status(message)
 }
 function update(){
   panel.style.setProperty('--pos',(x*100)+'%');
   panel.style.setProperty('--station',(station*100)+'%');
   panel.style.setProperty('--lock',String(progress));
   panel.style.setProperty('--noise',String(tuned?0:(1-clean())*.15));
   if(!tuned)label();
   mix()
 }
 function begin(){
   if(tuned||ended)return;
   if(!started||blocked||ac?.state==='suspended')listen();
   started=true
 }
 function sense(event){
   if(!tilting||tuned||ended||event.gamma==null||!Number.isFinite(event.gamma))return;
   clearTimeout(sensorTimeout);
   const angle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
   const roll=event.gamma*Math.cos(angle)+(event.beta||0)*Math.sin(angle);
   aim=clamp(.5+roll/48)
 }
 function manualMode(){
   orientationTicket++;clearTimeout(sensorTimeout);tilting=false;
   window.removeEventListener('deviceorientation',sense);
   tilt.setAttribute('aria-pressed','false');
   $('span',tilt).textContent='Включить наклон';tilt.disabled=false;
   hint.textContent=manual
 }
 function unavailable(){
   manualMode();
   hint.textContent='Наклон недоступен. Ведите точку пальцем за светлой полосой'
 }
 tilt.hidden=!canTilt;
 tilt.onclick=async()=>{
   if(tilting){manualMode();return}
   const ticket=++orientationTicket;
   tilt.disabled=true;
   try{
     const device=window.DeviceOrientationEvent;
     const permission=device.requestPermission?.();
     begin();
     if(permission&&await permission!=='granted')throw Error('denied');
     if(ticket!==orientationTicket||ended||tuned)return;
     tilting=true;aim=.5;tilt.disabled=false;tilt.setAttribute('aria-pressed','true');
     $('span',tilt).textContent='Выключить наклон';
     hint.textContent='Наклоняйте телефон влево и вправо, следуя за светлой полосой';
     window.addEventListener('deviceorientation',sense);
     sensorTimeout=setTimeout(unavailable,2600)
   }catch{if(ticket===orientationTicket&&!ended)unavailable()}
 };
 slider.onpointerdown=slider.onkeydown=()=>{manualMode();begin()};
 slider.oninput=()=>{
   if(tuned)return;
   manualMode();begin();x=Number(slider.value)/100;update()
 };
 function found(){
   manualMode();tuned=true;x=station;progress=1;
   slider.value=Math.round(x*100);slider.disabled=true;
   panel.classList.add('tuned');
   hint.hidden=tilt.hidden=true;quote.hidden=false;
   remember(e);update();playbackStatus();listen(true)
 }
 retry.onclick=()=>{
   stopSpeech();voice.pause();voiceTicket++;
   tuned=started=tracking=false;progress=seconds=0;x=.17;station=.65;
   slider.value=17;slider.disabled=false;
   panel.classList.remove('tuned','onSignal');
   hint.hidden=false;quote.hidden=replay.hidden=retry.hidden=true;tilt.hidden=!canTilt;
   update();begin();slider.focus({preventScroll:true})
 };
 function loop(t){
   if(ended)return;
   if(t-previous>=32&&!document.hidden){
     const dt=Math.min(.07,(t-previous)/1000);previous=t;
     if(!tuned&&started){
       if(tilting){x+=(aim-x)*(1-Math.exp(-dt*12));slider.value=Math.round(x*100)}
       if(Math.abs(x-station)<=band)tracking=true;
       if(tracking){
         seconds+=dt;
         // A gentle slow sweep. Sweep only after the listener catches the station.
         if(!lowMotion)station=.51+.14*Math.cos(seconds*1.14)+.025*Math.sin(seconds*2.15);
         const drift=Math.abs(x-station);
         if(drift<=band)progress+=dt/3.65;
         else if(drift>band*1.55)progress=Math.max(0,progress-dt*.032)
       }
       if(progress>=1)found();else update()
     }
     if(!lowMotion||started&&!tuned)draw(lowMotion?0:t/1000)
   }
   raf=requestAnimationFrame(loop)
 }
 const ro=new ResizeObserver(fit);ro.observe(panel);
 document.addEventListener('visibilitychange',visibility);
 update();fit();raf=requestAnimationFrame(loop);
 disposeDialog=()=>{
   ended=true;manualMode();ro.disconnect();cancelAnimationFrame(raf);
   document.removeEventListener('visibilitychange',visibility);
   voice.onerror=voice.onended=null;voice.pause();voice.removeAttribute('src');voice.load();stopSpeech();
   if(ac){volume.gain.setTargetAtTime(0,ac.currentTime,.03);setTimeout(()=>{ac.close().catch(()=>{})},160)}
   if(restore&&player===backgroundTrack&&S.sound)backgroundTrack.play().catch(()=>{})
 }
}


