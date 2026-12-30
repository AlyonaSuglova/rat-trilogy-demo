/* J's Bar · controls, paper menu, Chapter 24 and a no-WebGL version. */
(() => {
  'use strict';
  const base = new URL('assets/bar/', document.currentScript?.src || document.baseURI);
  const items = [
    ['フライドポテト','Жареная картошка'],['ピーナッツ','Арахис'],['ポテトチップス','Картофельные чипсы'],['サンドイッチ','Сэндвич с мясом и кукурузой'],
    ['ビール','Пиво'],['ギムレット','Гимлет'],['白ワイン','Белое вино'],['ウイスキーロック','Виски со льдом']
  ];
  // Each object belongs to a specific paragraph in the FB2 edition.
  const objectives = {
    '0-30':['menu','Найдите арахис в японском меню','Открыть меню','Под ногами хрустит арахисовая шелуха'],
    '0-765':['pixels','Осмотритесь и найдите мерцающие пиксели','Проявить автомат','В дальнем углу появился пинбол'],
    '0-769':['music','Коснитесь музыкального автомата, чтобы опустить монету','Включить музыкальный автомат','Музыка из автомата'],
    '0-1176':['etching','Нажмите на лупу над стойкой и приблизьте панораму','Рассмотреть панораму','Две зелёные обезьяны'],
    '1-531':['glass','После закрытия наполните стакан Крысы','Налить пиво','Свет горит только над стойкой'],
    '1-703':['score','Снимите на «Кодак» рекорд Крысы — 92 500 очков','Снять табло','Рекорд Крысы на снимке'],
    '2-772':['window','Подойдите к окну, чтобы увидеть прежний берег','Сравнить виды','Раньше отсюда было видно море'],
    '2-3025':['peanuts','Расколите арахис на стойке','Взять арахис','За окном краснеют клёны']
  };
  const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  // The recollection in book two takes place in 1970. Its score belongs
  // to a different machine. A personal playlist is not the coin quest.
  function visitMemory(options, episode, year) {
    const era=episode==='1-531'?1973:year;
    const objects=options.barObjects||{};
    const played=new Set(options.played||[]);
    const primary=objectives[episode]?.[0];
    function id(key){
      if(key===primary&&!['menu','music'].includes(key))return era+':'+episode+':'+key;
      if(key==='music'&&episode==='0-769')key='coin';
      else if(key==='music'&&episode!=='0-1176')key='player';
      return era+':'+key;
    }
    function known(key){
      if(objects[id(key)]===true)return true;
      if(key==='menu'&&era===1970)return options.familiarMenu||played.has('0-30');
      if(key==='music'&&episode==='0-1176')return played.has('0-769');
      return false;
    }
    function read(key){
      if(known(key))return;
      objects[id(key)]=true;
      if(key==='menu')options.onMenuRead?.();
      options.onObjectRead?.();
    }
    return {known,read};
  }
  const back = icon('<path d="M21 12H3m8-8-8 8 8 8"/>');
  const album = icon('<circle cx="12" cy="12" r="9.4"/><circle cx="12" cy="12" r="2"/><path d="M5.8 12A6.2 6.2 0 0 1 12 5.8M18.2 12a6.2 6.2 0 0 1-6.2 6.2"/>');
  const repeat = icon('<path d="M4 10a8 8 0 1 1 1 6M4 4v6h6"/>');
  const closeIcon = icon('<path d="m5 5 14 14m0-14L5 19"/>');
  const star = icon('<path stroke="none" fill="currentColor" d="M12 0C11.1 9.5 9.5 11.1 0 12c9.5.9 11.1 2.5 12 12 .9-9.5 2.5-11.1 12-12C14.5 11.1 12.9 9.5 12 0Z"/>');
  const template = `
    <div class="jv-room">
      <div class="jv-stage"></div>
      <canvas class="jv-pixels" aria-hidden="true" hidden></canvas>
      <div class="jv-shade"></div>
      <button class="jv-action" hidden>${star}</button>
      <button class="jv-action jv-second" hidden></button>
      <button class="jv-action jv-third" hidden></button>
      <button class="jv-cabinet" type="button" hidden></button>
      <button class="jv-clue" aria-label="Проявить пинбол" hidden><canvas width="17" height="23"></canvas></button>
      <div class="jv-head">
        <button class="jv-exit">${back}<span></span></button>
        <span class="jv-years lockedYear"></span>
        <div class="jv-toggles">
        <button class="jv-filmButton" aria-label="Открыть снимок" title="Открыть снимок" hidden>${icon('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 17h18M4 16l5-6 4 4 3-3 5 5"/><circle cx="15" cy="7" r="1"/>')}</button>
        <button class="jv-posters" aria-label="Рассмотреть афиши" title="Афиши">${icon('<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8 16h8M8 18.5h5"/><circle cx="12" cy="9.5" r="3.3"/>')}</button>
        <button class="jv-far" aria-label="Отдалить до фасада" title="Отдалить до фасада">${icon('<circle cx="10" cy="10" r="7"/><path d="M7 10h6m2 5 6 6"/>')}</button>
        <button class="jv-light" aria-label="Открыть музыку" title="Открыть музыку">${album}</button></div>
      </div>
      <button class="jv-spark" aria-label="Открыть меню бара" title="Меню бара" aria-haspopup="dialog" hidden>${star}</button>
      <div class="jv-foot">
        <div class="jv-caption">
          <h2>Бар Джея</h2>
          <span class="jv-hint"></span>
          <label class="jv-water" hidden><span>Город</span><input type="range" min="0" max="100" step="1" value="0" aria-label="Вернуть море на место высоток"><span>Море</span></label>
          <div class="jv-drive" hidden>
            <div class="jv-strip" role="slider" aria-valuemin="0" aria-valuemax="100" tabindex="0">
              <div><i></i><b></b></div>
            </div>
            <button type="button" class="jv-tilt" aria-pressed="false" hidden>Управлять наклоном</button>
          </div>
          <div class="jv-actions">
            <button class="jv-play" hidden>Играть в пинбол</button>
            <button class="jv-replay" hidden>${repeat}Повторить</button>
          </div>
        </div>
        <div class="jv-stops" role="group" aria-label="Точки обзора">
          <button></button><button></button><button></button><button></button>
        </div>
      </div>
      <div class="jv-sr" role="status" aria-live="polite"></div>
    </div>
    <div class="jv-menu" role="dialog" aria-modal="true" aria-label="Меню бара Джея" hidden>
      <div class="jv-sheet">
        <div class="jv-paper">
          <div class="jv-rows">
            ${['おつまみ','軽食','お飲み物','洋酒'].map((name,page)=>`
              <section class="jv-leaf ${page%2?'jv-recto':'jv-verso'} ${page>=2?'jv-green':''}" lang="ja" aria-label="${name}">
                <div class="jv-imprint">${page%2?'<strong>ジャズ酒場</strong>':'<canvas class="jv-seal" width="1008" height="304" role="img" aria-label="Бар Джея"></canvas>'}</div>
                <div class="jv-heading">${name}</div>
                <div class="jv-columns">
                  ${items.slice(page*2,page*2+2).map(([jp,ru])=>`<button aria-label="${jp} — ${ru}"><span lang="ja" style="--letters:${jp.length}">${jp}<i></i><small>${page<2?'一皿':'一杯'}</small></span><span class="jv-ru" lang="ru">${ru}</span></button>`).join('')}
                </div>
                <div class="jv-cut" aria-hidden="true"></div>
                <div class="jv-number" aria-hidden="true">${['一','二','三','四'][page]}</div>
              </section>`).join('')}
          </div>
        </div>
      </div>
      <div class="jv-sheets" aria-label="Листы меню" role="group"><button>Закуски</button><button>Напитки</button></div>
      <div class="jv-reply"><div class="jv-translation" aria-live="polite"></div><div class="jv-tip" role="status"></div></div>
      <div class="jv-menu-controls">
        <button class="jv-resume" hidden></button>
        <button class="jv-return" aria-label="Закрыть меню">${closeIcon}</button>
      </div>
    </div>
    <div class="jv-detail" role="dialog" aria-modal="true" aria-label="Рассмотреть поближе" hidden>
      <div class="jv-object"></div><div class="jv-prompt" role="status"></div>
      <button class="jv-done" aria-label="Вернуться в бар">${closeIcon}</button>
    </div>
    <div class="jv-game" hidden></div>`;

  window.mountVisit = function mountVisit(container, options = {}) {
    const reduced = options.reduced ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = matchMedia('(pointer:coarse)').matches;
    const root = document.createElement('div');
    root.className = 'jay-visit';
    root.classList.toggle('jv-quiet', reduced);
    root.innerHTML = template;
    container.replaceChildren(root);
    const $ = sel => root.querySelector('.jv-' + sel);
    window.drawJayLettering?.($('seal'));
    const room = $('room'), stage = $('stage'), spark = $('spark'), years = $('years'), menu = $('menu');
    const stops = $('stops'), hint = $('hint'), replay = $('replay'), light = $('light'), pixels = $('pixels');
    const rows = $('rows'), sheet = $('sheet'), exit = $('exit');
    const reply=$('reply'), resumeReading=$('resume');
    const action=$('action'), cabinet=$('cabinet'), play=$('play'), game=$('game'), detail=$('detail'), clue=$('clue');
    const hotspots=[action,$('second'),$('third')];
    const pages=$('sheets'), water=$('water'), slider=water.querySelector('input');
    const drive=$('drive'), strip=$('strip'), tilt=$('tilt');
    let task=null, wipe=0;
    const labels = (options.backLabel || 'К чтению').replace(/^К /,'К ');
    exit.querySelector('span').textContent = labels;
    exit.setAttribute('aria-label', labels);
    resumeReading.textContent=labels;

    const listeners = new AbortController();
    function on(el, key, handler, capture = false) {
      el.addEventListener(key, handler, {capture, signal:listeners.signal});
    }
    let year = options.reveal || +options.year !== 1978 ? 1970 : 1978;
    const episode=options.episode || (options.reveal?'0-765':'');
    const startYear=year, objective=objectives[episode];
    const active=()=>year===startYear && !!objective;
    const discovery=episode==='0-765', photoVisit=episode==='1-703';
    const laterWind=episode==='0-769'||episode==='0-1176';
    const needsKey=episode==='1-531'&&!options.hasKey;
    const filmKey='rat-film-'+(options.test?'demo':'reader');
    const memory=visitMemory(options,episode,year);
    let complete=active()&&!!options.completed,comparing=false,pixelHeld=null;
    let credited=complete, replaying=false;
    let seen=discovery?complete:photoVisit||(laterWind&&!!options.windFound)||(!episode&&!!options.pinball);
    const homeView=discovery||photoVisit?2:episode==='0-769'||episode==='2-772'?1:0;
    let station=year===1978&&!reduced?5:complete?homeView:photoVisit?2:episode==='0-769'?1:year===1970&&!reduced&&episode==='0-30'?3:0;
    let bar, sceneOptions, flat=false, gameInstance=null;
    if(complete&&episode==='2-772')slider.value=100;
    years.textContent=episode==='1-531'?'1973':String(year);
    if(photoVisit){
      $('caption h2').textContent='Рекорд Крысы';
      replay.lastChild.textContent='Переснять';
    }
    let destroyed = false, busy = false, revealId = 0, trackingId = 0, trackUntil = 0, held = false;
    let previousFocus = null, selected = null, paperAnimation = null, openId = 0;
    const info = text => { $('sr').textContent = text; };

    // A visible cabinet (including the photo quest) is not a playable one yet.
    const canPlay=()=>!busy&&seen&&year===1970&&!!window.mountPinball&&
      ((discovery||photoVisit)?complete:laterWind&&!!options.windFound);
    // Both the renderer and the accessible buttons read this same state.
    // History can change the appearance, never the availability of a clue.
    function objectState(key){
      if(key==='pixels')return discovery&&!seen?'active':seen&&!photoVisit?'seen':'locked';
      if(key==='music'&&needsKey)return 'locked';
      if(active()&&key===objective[0]){
        if(complete)return 'seen';
        return !replaying&&memory.known(key)?'started':'active';
      }
      if(key==='etching'||key==='score'||key==='glass'||key==='peanuts'||key==='window')return 'locked';
      return memory.known(key)?'seen':'new';
    }
    function sync() {
      const outdoors=[3,4,5].includes(station);
      const names = outdoors&&year!==1978 ? ['К стойке','Фасад','Переулок','Общий вид'] : year===1978 ? ['Стойка', 'У окна', 'Столик','Общий вид'] : ['Стойка','Музыка',seen?'Пинбол':'У стены','Столики'];
      root.classList.toggle('jv-outside',outdoors);

      [...stops.children].forEach((el, i) => {
        el.textContent = names[i]; el.dataset.view=outdoors&&year!==1978?[0,3,4,5][i]:year===1978?[0,1,2,5][i]:[0,1,2,7][i];el.hidden=false;
        el.setAttribute('aria-pressed', String(+el.dataset.view === station));
      });
      [...years.children].forEach(el => el.setAttribute('aria-pressed', String(+el.dataset.year === year)));
      years.classList.toggle('jv-late', year === 1978);
      root.classList.toggle('jv-busy', busy);
      for (const node of [stage, years, light, stops, replay]) node.inert = busy;
      light.hidden=!window.visitMusic;
      const film=photoVisit&&complete&&station===2&&!busy;
      $('filmButton').hidden=!film;
      $('posters').hidden=outdoors||busy||film;
      const far=$('far'),near=outdoors&&station===5;
      far.hidden=false;
      far.setAttribute('aria-label',near?'Вернуться к стойке':year===1978||outdoors?'Общий вид':'Отдалить до фасада');
      far.title=far.getAttribute('aria-label');far.classList.toggle('near',near);

      replay.hidden=busy || !active() || !complete;
      play.hidden=!canPlay() ||
        !(station===2 || (active()&&complete&&(discovery||photoVisit)));
      play.textContent=!play.hidden&&window.pinballStatus?.(photoVisit?1:0)?.active?'Продолжить партию':photoVisit?'Играть в «Ракету»':'Играть в «Прилив»';
      water.hidden=!active() || !comparing;
      hint.hidden=!water.hidden || (!replay.hidden && !play.hidden);
      hint.textContent=station===7?'Нажмите на газету, чтобы прочитать её':outdoors?(flat?'Выберите ракурс или вернитесь к стойке':'Поверните диораму или подойдите к стойке'):active() ? objective[complete?3:1] :
        flat?'Выберите точку обзора':touch?'Проведите, чтобы осмотреться':'Потяните, чтобы осмотреться';
      track();
    }

    // Let the spark finish in the room before obscuring it with a sheet.
    // A new viewpoint or a different action supersedes the pending one.
    let activation=null;
    function cancelActivation(){
      if(!activation)return;
      cancelAnimationFrame(activation.frame);
      bar?.restore?.(activation.key);
      activation=null;
      if(!destroyed)track()
    }
    function afterBurst(key,open){
      if(destroyed||busy||!menu.hidden||!game.hidden||!detail.hidden||activation?.key===key)return;
      cancelActivation();
      const state=objectState(key);
      if(state==='locked')return;
      const duration=(['active','new'].includes(state)&&!flat&&!reduced&&bar.point?.(key))?bar.burst?.(key,true):0;
      const enter=()=>{
        if(key===objective?.[0]&&!complete)memory.read(key);
        open();
      };
      if(!duration){enter();return}
      const effect=activation={key,end:performance.now()+duration,frame:0};
      track();
      const wait=time=>{
        if(destroyed||activation!==effect)return;
        if(time<effect.end){effect.frame=requestAnimationFrame(wait);return}
        activation=null;
        if(!busy&&menu.hidden&&game.hidden&&detail.hidden)enter()
      };
      effect.frame=requestAnimationFrame(wait)
    }
    on(document,'visibilitychange',()=>{if(document.hidden)cancelActivation()});
    on(stage,'wheel',cancelActivation);
    function openMusic(event,paid=false){
      if(busy||destroyed||activation?.key==='music'||!window.visitMusic)return;
      const fromPlayer=event?.currentTarget===light;
      if(needsKey&&!fromPlayer)return;
      if(episode==='0-769'&&!complete&&!paid){
        if(!task)afterBurst('music',()=>instrument('music',()=>openMusic(null,true)));
        return;
      }
      stopInstrument();
      // The four songs at the counter belong to paragraph 769. A different
      // year (or an earlier visit) opens only the reader's own collection.
      const jukebox=episode==='0-769'||(episode==='0-1176'&&!fromPlayer);
      const enter=()=>{
        if(destroyed)return;
        bar.pause?.(true);
        const resume=()=>{if(!destroyed){bar.restore?.('music');bar.pause?.(false);track(200);sync()}};
        if(window.visitMusic(resume,{jukebox})===false)resume();
        else{
          if(!fromPlayer)memory.read('music');
          if(episode==='0-769'&&paid)finish()
        }
      };
      if(jukebox&&!fromPlayer&&!paid)afterBurst('music',enter);
      else{cancelActivation();enter()}
    }
    function finish(){
      if(complete || !active())return;
      complete=true;replaying=false;
      if(sceneOptions)sceneOptions.objective=null;
      bar?.restore?.(objective[0]);
      if(!credited){
        credited=true;
        if(episode==='0-765' && options.onReveal)options.onReveal();
        else options.onComplete?.();
      }
      info(objective[3]);
      sync();
    }
    function reset(){
      cancelActivation();
      complete=false;replaying=true;
      if(sceneOptions)sceneOptions.objective=objective[0];
      bar?.restore?.(objective[0]);
      comparing=false;
      slider.value=0;updateBank();
      bar.setWater(0);
      bar.setGlass(0);
      if(discovery){ seen=false; bar.setPinball(false); }
      turnTo(homeView);
    }
    // Project every hotspot into the current camera view, including free look.
    function positionStar(){
      trackingId=0;
      if(destroyed)return;
      if(flat)bar?.showEdges?.();
      const visible=!task && !busy && !activation && menu.hidden && detail.hidden && game.hidden;
      const w=stage.clientWidth,h=stage.clientHeight;
      function at(button,pos,dx=0,dy=0){
        button.hidden=!pos || pos.y<60 || pos.y>h-Math.min(h*.2,124);
        if(button.hidden)return;
        const x=Math.min(w-25,Math.max(25,pos.x+dx));
        button.style.transform=`translate3d(${Math.round(x)}px,${Math.round(pos.y+dy)}px,0) translate(-50%,-50%)`;
      }
      function mark(button,key,label){
        const state=objectState(key);
        if(button.dataset.object===key&&button.dataset.state===state)return;
        button.dataset.object=key;
        button.dataset.state=state;
        const text=state==='seen'?'Уже осмотрено · '+label:state==='started'?'Продолжить · '+label:label;
        button.setAttribute('aria-label',text);
        button.title=text;
      }
      at(spark,visible && bar?.menuPoint(),0,0);
      if(!spark.hidden)mark(spark,'menu','Открыть меню бара');
      const pin=visible && discovery && !seen && bar?.point('pixels');
      const focus=visible&&active()&&(!comparing||complete)?objective[0]:null;
      // Several objects can share the same shot. Let each visible anchor
      // retain a touch and keyboard target regardless of the starting seat.
      let used=0;
      const placeAction=key=>{
        const target=bar?.point(key);
        if(!target)return false;
        const button=hotspots[used];
        at(button,target,0,key==='score'&&!complete?-54:0);
        if(button.hidden)return false;
        used++;
        mark(button,key,key==='paper'?'Рассмотреть газету':key==='music'?'Включить музыкальный автомат':key==='etching'?'Увеличить панораму, чтобы найти двух обезьян':key==='score'&&complete?'Открыть снимок':objective[2]);
        if(button.dataset.art!==key){
          button.dataset.art=key;
          button.classList.toggle('jv-camera',key==='score');
          if(key==='score')button.dataset.photo='1';else delete button.dataset.photo;
          button.innerHTML=key==='paper'||key==='etching'?icon('<circle cx="10" cy="10" r="7"/><path d="M7 10h6m-3-3v6m5 2 6 6"/>'):key==='music'?album:
            key==='score'?icon('<path d="M3 6h4l2-3h6l2 3h4v14H3Z"/><circle cx="12" cy="13" r="4"/>'):star;
        }
        return true
      };
      if(focus&&focus!=='pixels'&&focus!=='menu')placeAction(focus);
      const paperInView=visible&&year===1970&&placeAction('paper');
      const playerInView=visible&&year===1970&&!needsKey&&(focus==='music'?used>0&&action.dataset.object==='music':placeAction('music'));
      for(let i=used;i<hotspots.length;i++)hotspots[i].hidden=true;
      at(cabinet,visible&&!photoVisit&&canPlay()&&bar.point('pixels'));
      if(!cabinet.hidden)mark(cabinet,'pixels','Играть в пинбол');
      at(clue,pin);
      if(!flat && visible){
        // While looking freely, highlight the object in view, without moving the camera.
        const view=bar.lookingAt();
        [...stops.children].forEach((el,i)=>{
          const flag=String(+el.dataset.view===view);
          if(el.getAttribute('aria-pressed')!==flag)el.setAttribute('aria-pressed',flag);
        });
      }
      if(task)return;
      if(pin){
        const bounds=bar.pinballRect();
        clue.style.width=Math.max(66,Math.min(w*.51,(bounds?.width||228)*.58,h*.256))+'px';
        hint.textContent='Протрите мерцающий силуэт пальцем';
      } else if(paperInView&&!playerInView&&used===1)hint.textContent='Нажмите на газету, чтобы прочитать её';
      else if(station===1&&needsKey)hint.textContent='Для автомата нужен ключ Джея. Читайте дальше';
      else if(playerInView&&!(complete&&episode==='0-769')&&(focus==='music'||used===1))hint.textContent=episode==='0-769'?objective[1]:laterWind?'Коснитесь музыкального автомата, чтобы включить пластинку':'Коснитесь автомата, чтобы открыть музыку для чтения';
      else if(station===2&&laterWind&&!seen)hint.textContent='Сначала найдите автомат в наблюдении «В дальнем углу»';
      else if(episode==='2-772'&&!action.hidden&&action.dataset.object==='window'&&!comparing&&!complete)hint.textContent='Коснитесь мерцания на стекле';
      else if((station<3||station===7)&&!comparing&&active()) hint.textContent=objective[complete?3:1];
      if(visible && (held || performance.now()<trackUntil))trackingId=requestAnimationFrame(positionStar);
    }
    function track(ms = 80) {
      trackUntil = Math.max(trackUntil, performance.now() + ms);
      if (!trackingId) trackingId = requestAnimationFrame(positionStar);
    }
    const resize = new ResizeObserver(() => track(120));
    resize.observe(stage);
    on(stage, 'pointerdown', () => { held = true; track(); });
    for (const key of ['pointerup','pointercancel','lostpointercapture']) {
      on(stage, key, () => { held = false; track(310); });
    }
    on(window, 'blur', () => { held = false; });

    function turnTo(i) {
      if (busy) return;
      cancelActivation();
      stopInstrument();
      resetWipe();
      station = i;
      if(i!==1&&comparing){
        comparing=false;
        if(!complete)bar.restore?.('window')
      }
      bar.go(i);
      track(2800);
      sync();
    }
    function loadRoom() {
      stopInstrument();
      cancelActivation();
      bar?.destroy();
      stage.replaceChildren();
      held = false;
      if (!flat) {
        try {
          sceneOptions = {year, reduced, pinball:seen,episode:active()?episode:'',initial:station,intro:station===3||(station===5&&year===1978),
            objective:active()?objective[0]:null,objectState,onEnter(){if(!destroyed)turnTo(complete?homeView:0)},onFrame(){if(!destroyed)track(60)},
            // Finish the physical card tap before placing the sheet under the pointer.
            onMusic:openMusic,onPaper:openPaper,onPrint:openPrint,
            onCue(key){
              if(key!==objective?.[0]||key!==action.dataset.object||busy||action.hidden||task||activation)return false;
              action.click();return true
            },onView(i){if(!busy&&!destroyed)turnTo(i)},onMenu() { openId = requestAnimationFrame(openMenu); }
          };
          // Build the cue once so a replay can revive it without replacing
          // the room. The render loop reads this same object on each frame.
          bar=window.mountBar(stage,sceneOptions);
          if(complete)sceneOptions.objective=null;
          stage.firstElementChild.addEventListener('webglcontextlost', handleLoss, {once:true});
        } catch (e) {
          console.warn('Бар Джея · резервный режим',e);flat = true;
          stage.replaceChildren();
        }
      }
      root.classList.toggle('jv-flat',flat);
      if (flat) {
        if(station===6)station=2;
        bar=stillRoom(stage,year,seen,openMenu,active()?episode:'',{
          initial:station,reduced,objectState,onEnter(){if(!destroyed)turnTo(complete?homeView:0)},onLand(){if(!destroyed)track()}
        });
      }

      if(complete && active() && episode==='1-531')bar.setGlass(1);
      if(active() && episode==='2-772')bar.setWater(+slider.value/100);
      sync();
    }
    function handleLoss(event) {
      if (destroyed || !stage.contains(event.target) || flat) return;
      flat = true;
      loadRoom();
    }
    on(exit, 'click', () => options.close?.());
    on(light, 'click',openMusic);
    on($('far'),'click',()=>turnTo(station===5?0:station===3||station===4||year===1978?5:3));

    [...stops.children].forEach((el, i) => on(el, 'click', () => {
      const n=+el.dataset.view;
      turnTo(n)
    }));

    function translate(el) {
      if (selected === el) return;
      if(selected){selected.classList.remove('jv-selected');selected.append($('translation').firstChild)}
      selected = el;
      const note=$('translation');
      if(selected)note.append(selected.lastElementChild);
      else note.replaceChildren();
      selected?.classList.add('jv-selected');
      if(selected && !reduced)note.firstElementChild.animate([
        {clipPath:'inset(0 100% 0 0)',transform:'translateX(-4px)'},
        {clipPath:'inset(0 0% 0 0)',transform:'none'}
      ],{duration:280,easing:'cubic-bezier(.15,.83,.25,1)'});
      if(menu.classList.contains('jv-found'))return;
      if(wantsPeanuts())$('tip').textContent=selected?'Проведите по\u00a0слову или\u00a0рисунку сверху вниз':menuHint;
      else if(complete && active() && episode==='0-30') $('tip').textContent=translationHint();
    }
    const translationHint=()=>touch?'Коснитесь названия для перевода':'Наведите на название для перевода';
    const paper=$('paper');
    const menuItems=[...rows.querySelectorAll('button')];
    const leaves=[...rows.children];
    const peanuts=menuItems[1], illustration=leaves[0].querySelector('.jv-cut');
    const wantsPeanuts=()=>episode==='0-30'&&active()&&!complete;
    const menuHint='Найдите арахис и\u00a0проведите по\u00a0нему сверху вниз';
    const imprint=$('seal');
    leaves[2].querySelector('canvas').getContext('2d').drawImage(imprint,0,0);
    // Two ink plates per spread, with a different cut on each page.
    const cuts=[
      '<path d="M56 49C33 56 21 41 23 30C25 19 36 15 46 20C56 25 65 34 71 33C88 32 92 44 87 55C83 65 69 67 56 49Z"/><path d="M44 21Q26 26 29 42M51 25Q36 28 35 48M57 30Q44 32 43 50M63 34Q54 37 52 48M71 34Q59 40 60 54M79 35Q67 44 67 60M85 41Q74 50 75 62M25 25Q54 31 79 61M23 33Q53 37 71 60M38 20Q62 39 85 48M95 48Q134 41 124 29Q111 18 95 48ZM96 49L121 30M94 41Q97 17 81 13Q70 23 94 41ZM92 38L81 18M11 68H138M32 73H91M100 73H124"/>',
      '<path d="M8 62Q78 78 151 62Q78 82 8 62ZM16 49L39 15L99 53L16 49ZM39 15L68 12L138 45L99 53M16 49V58L99 63L138 54V45M99 53V63M18 53L32 52L38 56L50 54L62 57L75 55L89 58L99 57L110 52L121 53L136 48M39 22L24 45L72 48M56 15L114 49M44 17L103 51M63 14L126 47M38 38H40M45 32H48M50 42H54M99 32L110 8M108 12L121 10L119 18L106 17"/>',
      '<path d="M36 17H94L89 68Q66 76 41 68ZM94 24C122 10 126 57 92 58M95 32C111 22 116 48 92 50M41 23V13Q47 5 56 10Q66 1 77 10Q90 5 91 19M41 24Q52 20 57 25T75 26Q83 22 91 25M43 32L47 63M49 32L52 64M55 32L57 65M61 32L62 66M67 32V66M73 32L72 65M79 32L77 64M85 32L83 63M32 69L18 71M97 70H139M45 75H115M122 26L134 18M127 32H143"/>',
      '<path d="M37 24Q75 12 115 24L108 65Q74 77 44 65ZM37 24Q76 36 115 24M42 43Q74 54 112 43M44 60Q74 71 108 60M51 24L57 9L75 15L72 26M76 25L91 12L103 23M51 32L65 38L60 46L48 42M74 32L83 42L99 35L91 31M47 48L49 58M54 50L55 60M61 51L62 61M68 52V62M75 52V63M82 52V62M89 51L88 61M96 50L95 60M103 48L102 58M28 66L10 68M119 67L144 69M39 74H124"/>'
    ];
    leaves.forEach((leaf,i)=>{
      leaf.querySelector('.jv-cut').innerHTML='<svg viewBox="0 0 160 80" fill="none" stroke="currentColor" stroke-width="2.55" stroke-linecap="round" stroke-linejoin="round">'+cuts[i]+'</svg>';
    });
    let menuPage=0,menuSwipe,menuFold,menuCover,turnFrame,swipedAt=-Infinity;
    function showMenuPage(n){
      translate(null);
      menuPage=n;
      [...pages.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)));
      leaves.forEach((el,i)=>{el.inert=Math.floor(i/2)!==n;});
      rows.scrollTop=rows.clientHeight*n;
    }
    // The first leaf opens from the red binding while the menu rises
    // from the table. The user can reach the menu from the first frame.
    function unfoldCover(){
      const cover=menuCover=document.createElement('div');
      cover.className='jv-cover-leaf';cover.inert=true;
      cover.setAttribute('aria-hidden','true');
      cover.innerHTML='<div class="jv-binding"><div lang="ja">ジャズ酒場</div><canvas width="1008" height="304"></canvas><strong lang="ja">御品書</strong></div>';
      cover.append(leaves[0].cloneNode(true));
      for(const canvas of cover.querySelectorAll('canvas'))canvas.getContext('2d').drawImage(imprint,0,0);
      sheet.append(cover);
      const anim=cover.animate([
        {transform:'perspective(2500px) rotateY(0deg)'},
        {transform:'perspective(2500px) rotateY(-180deg)'}
      ],{delay:210,duration:590,easing:'cubic-bezier(.36,.03,.38,1)',fill:'both'});
      anim.onfinish=()=>{cover.remove();if(menuCover===cover)menuCover=null;};
    }
    function finishMenuTurn(n=menuPage){
      cancelAnimationFrame(turnFrame);
      menuCover?.remove();menuCover=null;
      menuFold?.layer.remove();menuFold=null;
      if(!menu.hidden)showMenuPage(n);
    }
    // Two spreads share a hinge. Forwards and backwards use the same
    // curved sheet. Each strip has a printed recto and a printed verso.
    function makeMenuTurn(){
      const w=sheet.clientWidth,centre=w*.5,count=10,step=centre/count;
      const layer=document.createElement('div');
      layer.className='jv-folio';layer.inert=true;layer.setAttribute('aria-hidden','true');
      function print(panel,n,from){
        const page=leaves[n].cloneNode(true);
        page.style.cssText='position:absolute;top:0;left:'+-from+'px;width:'+centre+'px';
        page.querySelector('.jv-seal')?.getContext('2d').drawImage(imprint,0,0);
        panel.append(page);
      }
      const left=document.createElement('div');
      left.className='jv-folio-left';
      print(left,0,0);
      const shadow=document.createElement('div');shadow.className='jv-folio-shadow';
      layer.append(left,shadow);
      const strips=Array.from({length:count},(_,i)=>{
        const strip=document.createElement('div');
        strip.className='jv-segment';strip.style.width=step+.55+'px';
        strip.innerHTML='<div></div><div></div>';
        print(strip.firstChild,1,step*i);
        print(strip.lastChild,2,centre-step*(i+1)-.55);
        layer.append(strip);
        return strip;
      });
      sheet.append(layer);
      menuFold={layer,strips,step,w,shadow,t:menuPage};
    }
    function bendMenu(t){
      const {strips,step,w,shadow}=menuFold;
      menuFold.t=t;
      let x=0,z=0;
      const arc=Math.sin(t*Math.PI);
      const shade=q=>.37*Math.sin(Math.PI*t+(q-.5)*arc*1.61)**2+.048*arc;
      strips.forEach((strip,i)=>{
        const ratio=(i+.5)/strips.length;
        const theta=Math.PI*t+(ratio-.5)*arc*1.61;
        const width=Math.cos(theta),depth=Math.sin(theta);
        strip.style.transform='translate3d('+x+'px,0,'+z+'px) rotateY('+-theta+'rad)';
        strip.style.setProperty('--shade-l',shade(i/strips.length).toFixed(3));
        strip.style.setProperty('--shade-r',shade((i+1)/strips.length).toFixed(3));
        x+=step*width;z+=step*depth;
      });
      shadow.style.opacity=String(arc*.6);
      shadow.style.transform='translateX('+(x*.63)+'px) scaleX('+(1-Math.abs(x)/w)+')';
    }
    function turnMenu(n){
      menuCover?.remove();menuCover=null;
      if(!menuFold && n===menuPage)return;
      if(reduced){showMenuPage(n);return}
      cancelAnimationFrame(turnFrame);
      if(!menuFold){
        translate(null);
        makeMenuTurn();
        const start=menuPage;
        showMenuPage(1);
        bendMenu(start);
      }
      menuPage=n;
      const from=menuFold.t,start=performance.now();
      [...pages.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)));
      const duration=235+Math.abs(n-from)*665;
      function frame(now){
        if(!menuFold||menu.hidden||destroyed)return;
        const t=Math.max(0,Math.min(1,(now-start)/duration));
        bendMenu(from+(n-from)*t*t*(3-2*t));
        if(t===1)finishMenuTurn(n);else turnFrame=requestAnimationFrame(frame);
      }
      turnFrame=requestAnimationFrame(frame);
    }
    function openMenu() {
      if (busy || destroyed || !menu.hidden || !game.hidden || !detail.hidden) return;
      stopInstrument();
      afterBurst('menu',presentMenu);
    }
    function presentMenu(){
      memory.read('menu');
      menu.classList.remove('jv-found');
      menu.classList.toggle('jv-search',wantsPeanuts());
      resumeReading.hidden=episode!=='0-30'||!complete;
      $('tip').textContent=wantsPeanuts()?menuHint:translationHint();
      previousFocus = document.activeElement;
      const p = bar.menuPoint();
      room.inert = true;
      bar.pause?.(true);
      menu.hidden = false;
      showMenuPage(0);
      $('return').focus({preventScroll:true});
      translate(null);
      if (reduced) return;
      const x = p ? p.x - sheet.offsetLeft - sheet.offsetWidth/2 : 0;
      const y = p ? p.y - sheet.offsetTop - sheet.offsetHeight/2 : 0;
      paperAnimation = sheet.animate([
        {transform:`translate(${x}px,${y}px) scale(.16) rotate(-2deg)`,filter:'brightness(.5)'},
        {transform:'translate(0,0) scale(1) rotate(0deg)',filter:'brightness(1)'}
      ], {duration:470,easing:'cubic-bezier(.16,.88,.18,1)'});
      menu.animate([{opacity:0},{opacity:1}], {duration:190});
      unfoldCover();
    }
    function closeMenu() {
      paperAnimation?.cancel();
      clearSwipe();
      finishMenuTurn(0);
      menu.hidden = true;
      bar.restore?.('menu');
      bar.pause?.(false);
      room.inert = false;
      translate(null);
      if (room.contains(previousFocus)) previousFocus.focus({preventScroll:true});
      else exit.focus({preventScroll:true});
      track();
    }
    on(spark, 'click', openMenu);
    on(resumeReading,'click',()=>options.close?.());
    on($('return'), 'click', closeMenu);
    on(menu, 'click', e => {
      if(e.target===menu)closeMenu();
    });
    on(window, 'keydown', e => {
      if(!game.hidden||document.querySelector('dialog.visit-music[open]'))return;
      if(!detail.hidden){
        if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeDetail();}
        return;
      }
      if (menu.hidden) {
        if(task&&e.key==='Escape'){
          e.preventDefault();e.stopImmediatePropagation();stopInstrument();return
        }
        if(activation&&e.key==='Escape'){
          e.preventDefault();e.stopImmediatePropagation();cancelActivation();return
        }
        if (e.key.startsWith('Arrow')) track(300);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeMenu();
      } else if (['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.key)) {
        e.preventDefault();e.stopImmediatePropagation();
        const n=Number(e.key==='ArrowRight'||e.key==='PageDown');
        turnMenu(n);
        pages.children[n].focus({preventScroll:true});
      } else if (['ArrowDown','ArrowUp'].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        if(menuFold||menuCover)finishMenuTurn();
        const all = menuItems.slice(menuPage*4,menuPage*4+4);
        const i = all.indexOf(document.activeElement);
        all[e.key === 'ArrowDown' ? (i + 1) % all.length : i <= 0 ? all.length - 1 : i - 1].focus();
      } else if (e.key === 'Tab') {
        if(menuFold||menuCover)finishMenuTurn();
        const first = menuItems[menuPage*4], last = $('return');
        if ((e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    }, true);
    const dialog = container.closest('dialog');
    if (dialog) on(dialog, 'cancel', e => {
      if (!detail.hidden) { e.preventDefault(); e.stopImmediatePropagation(); closeDetail();return; }
      if (!game.hidden) { e.preventDefault(); e.stopImmediatePropagation(); closeGame();return; }
      if(task){e.preventDefault();e.stopImmediatePropagation();stopInstrument();return}
      if (menu.hidden) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      closeMenu();
    }, true);

    on(window,'resize',()=>{if(!menu.hidden){clearSwipe();finishMenuTurn();}});
    function menuChoice(el){
      translate(el);
      if(!wantsPeanuts())return;
      if(el!==peanuts){
        $('tip').textContent='Поищите в другом столбце';
        return
      }
      finish();
      menu.classList.remove('jv-search');
      menu.classList.add('jv-found');
      $('tip').textContent='Арахис найден · Текст открыт';
      resumeReading.hidden=false;
      if(!reduced)resumeReading.animate([
        {opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}
      ],{duration:320,easing:'ease-out'});
    }
    function menuTarget(e){
      if(!wantsPeanuts()||menuFold||menuPage!==0)return null;
      if(reply.contains(e.target))return selected;
      const button=e.target.closest('.jv-columns button');
      if(button&&rows.contains(button))return button;
      // The drawing and its caption are on the same printed leaf.
      if(illustration.contains(e.target))return peanuts;
      if(!sheet.contains(e.target))return null;
      const inside=(el,dx,dy)=>{
        const r=el.getBoundingClientRect();
        return e.clientX>=r.left-dx&&e.clientX<=r.right+dx&&e.clientY>=r.top-dy&&e.clientY<=r.bottom+dy
      };
      if(inside(illustration,8,12))return peanuts;
      return menuItems.slice(0,4).find(el=>inside(el,3,17));
    }
    function clearSwipe(){
      menuSwipe=null;
      menu.style.removeProperty('--jv-trace');
      menu.classList.remove('jv-tracing','jv-ready');
    }
    on(menu,'pointerdown',e=>{
      if(e.button!==0||(e.isTrusted&&!e.isPrimary)||menuSwipe)return;
      const onPaper=sheet.contains(e.target);
      if(!onPaper&&!reply.contains(e.target))return;
      const column=menuTarget(e);
      if(!onPaper&&!column)return;
      swipedAt=-Infinity;
      menuCover?.remove();menuCover=null;
      // Keep capture on a stable parent. The Russian label moves between
      // elements, and a page turn can make its original button inert.
      const owner=onPaper?sheet:reply;
      menuSwipe={id:e.pointerId,x:e.clientX,y:e.clientY,start:menuFold?.t??menuPage,owner,column,
        required:onPaper?Math.min(44,Math.max(25,sheet.clientHeight*.09)):22};
      if(column){
        translate(column);
        $('tip').textContent='Проведите по слову или рисунку сверху вниз';
      }
      if(e.isTrusted)owner.setPointerCapture(e.pointerId);
      // Capturing on the paper also retargets the following tap to it.
      if(!column&&!menuFold&&onPaper){
        const button=e.target.closest('.jv-columns button');
        if(button&&rows.contains(button))translate(button);
      }
    });
    function updateSwipe(e){
      const g=menuSwipe;
      if(!g||g.id!==e.pointerId)return;
      const dx=g.x-e.clientX,dy=e.clientY-g.y;
      if(!g.axis){
        if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
        if(g.column&&Math.abs(dx)<Math.max(16,Math.abs(dy)*1.25)){
          if(Math.abs(dy)<7)return;
          g.axis='read';
          menu.classList.add('jv-tracing');
        }else{
          if(g.owner===reply)return;
          g.axis=Math.abs(dy)>Math.abs(dx)*1.5?'y':'x';
          cancelAnimationFrame(turnFrame);
          if(!reduced&&!menuFold){
            translate(null);makeMenuTurn();showMenuPage(1);
          }
        }
      }
      if(g.axis==='read'){
        g.delta=dy;
        const t=Math.max(0,Math.min(1,dy/g.required));
        menu.style.setProperty('--jv-trace',t*100+'%');
        menu.classList.toggle('jv-ready',t===1);
        return
      }
      g.delta=g.axis==='y'?-dy:dx;
      const t=Math.max(0,Math.min(1,g.start+g.delta/(sheet.clientWidth*.8)));
      if(menuFold)bendMenu(t);
    }
    on(menu,'pointermove',updateSwipe);
    function endMenuSwipe(e){
      const g=menuSwipe;
      if(!g||g.id!==e.pointerId)return;
      if(e.type==='lostpointercapture'&&e.target!==g.owner)return;
      const released=e.type==='pointerup';
      // A quick flick may be delivered in just two events.
      if(released)updateSwipe(e);
      clearSwipe();
      if(!g.axis)return;
      swipedAt=performance.now();
      if(g.axis==='read'){
        if(released&&g.delta>=g.required)menuChoice(g.column);
        else $('tip').textContent=g.delta<0?'Проведите сверху вниз':'Проведите чуть ниже';
        return
      }
      const commit=released&&Math.abs(g.delta)>Math.min(46,sheet.clientWidth*.14);
      turnMenu(commit?Number(g.delta>0):Math.round(g.start));
    }
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(menu,ev,endMenuSwipe);
    on(menu,'click',e=>{
      if(performance.now()-swipedAt<220&&e.detail&&(e.target===menu||sheet.contains(e.target)||reply.contains(e.target))){
        e.preventDefault();e.stopPropagation();
      }
    },true);
    let wheelAt=-Infinity,wheelColumn=null,wheelDistance=0;
    on(menu,'wheel',e=>{
      if(menuSwipe||menuFold||e.ctrlKey)return;
      const vertical=Math.abs(e.deltaY)>Math.abs(e.deltaX);
      const column=vertical&&menuTarget(e);
      const now=performance.now();
      if(column||now-wheelAt<180){
        e.preventDefault();
        if(now-wheelAt>=180||column!==wheelColumn)wheelDistance=0;
        wheelAt=now;wheelColumn=column;
        if(column){
          translate(column);
          wheelDistance=Math.max(0,wheelDistance+e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?sheet.clientHeight:1));
          if(wheelDistance>=44)menuChoice(column);
        }
        return
      }
      const delta=vertical?e.deltaY:e.deltaX;
      if(sheet.contains(e.target)&&Math.abs(delta)>15)turnMenu(Number(delta>0));
    });
    on(illustration,'click',()=>{if(wantsPeanuts()&&!menuFold)translate(peanuts)});
    [...pages.children].forEach((el,i)=>on(el,'click',()=>turnMenu(i)));
    menuItems.forEach((el,i)=>{
      on(el,'pointerenter',e=>{if(e.pointerType==='mouse'&&!menuSwipe&&!menuFold&&!menuCover)translate(el);});
      on(el,'focus',()=>{if(!menuFold)translate(el)});
      on(el,'keydown',e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();menuChoice(el)}
      });
      on(el,'click',()=>{
        if(menuFold){finishMenuTurn();return;}
        translate(el);
      });
    });

    // Tapping the cabinet works as well as the text button. Panning past it is safe.
    // At steep angles a real poster can be visible under the edge of a
    // projected 46px tap target. Keep the keyboard action on its own button.
    on(room,'click',e=>{
      if(!e.detail||busy||task||activation||!detail.hidden||!game.hidden||!menu.hidden)return;
      if(e.target!==spark&&e.target!==cabinet&&e.target!==clue&&!hotspots.includes(e.target))return;
      if(bar.pickPrint?.(e)){e.preventDefault();e.stopImmediatePropagation()}
    },true);
    let cabinetDown=null;
    on(stage,'pointerdown',e=>{
      cabinetDown=year===1970 && seen && e.button===0 ? [e.clientX,e.clientY] : null;
    });
    on(stage,'pointercancel',()=>{cabinetDown=null;});
    on(stage,'pointerup',e=>{
      if(!cabinetDown||!detail.hidden||activation||busy||Math.hypot(e.clientX-cabinetDown[0],e.clientY-cabinetDown[1])>=4)return;
      cabinetDown=null;
      const p=bar.point('pixels'),box=bar.pinballRect();
      if(!p||!box)return;
      const rect=stage.getBoundingClientRect();
      const dx=(e.clientX-rect.left-p.x)/box.width, dy=(e.clientY-rect.top-p.y)/box.height;
      if(Math.abs(dx)>.31||dy<-.21||dy>.26)return;
      if(photoVisit&&!complete){if(!action.hidden&&action.dataset.photo)action.click()}
      else openGame();
    });
    function closeGame(){
      gameInstance?.destroy(); gameInstance=null; game.replaceChildren();game.hidden=true;
      room.inert=false;
      bar.pause?.(false);
      sync();(play.hidden?exit:play).focus({preventScroll:true});track();
    }
    on(play,'click',openGame);
    on(cabinet,'click',openGame);
    on($('filmButton'),'click',()=>{if(photoVisit&&complete&&!busy)showSavedShot()});
    function openGame(){
      if(!game.hidden||!canPlay())return;
      cancelActivation();
      room.inert=true;
      bar.pause?.(true);
      game.hidden=false;
      gameInstance=window.mountPinball(game,{close:closeGame,reduced,volume:Number(episode[0])||0});
    }
    let endInspect;
    function closeDetail(){
      if(detail.querySelector('.jv-shot'))turnTo(2);
      endInspect?.();endInspect=null;
      detail.hidden=true;
      $('object').replaceChildren();
      room.inert=false;
      bar.restore?.('paper');
      if(!complete&&active())bar.restore?.(objective[0]);
      bar.pause?.(false);
      (complete?play.hidden?exit:play:action).focus({preventScroll:true});
      track();
    }
    on($('done'),'click',closeDetail);
    on(detail,'click',e=>{if(e.target===detail)closeDetail();});
    function showDetail(object,prompt){
      cancelActivation();
      stopInstrument();
      $('object').innerHTML=object;
      $('prompt').textContent=prompt;
      room.inert=true;bar.pause?.(true);
      detail.hidden=false;
      $('done').focus({preventScroll:true});
      track();
    }
    function showShot(src){
      showDetail(`<figure class="jv-shot"><img alt="Пинбольный автомат «Ракета», 92 500"><figcaption>Kodak 126 <span>1970 · J’S BAR</span></figcaption></figure>`, 'Рекорд Крысы · 92 500 очков');
      $('shot img').src=src;
      const copy=document.createElement('a');
      copy.href=src;copy.download='Jays-Bar-92500.jpg';copy.textContent='Сохранить снимок';copy.className='jv-download';
      $('object').append(copy);
    }
    function showSavedShot(){
      let src;
      try{src=localStorage.getItem(filmKey)}catch{}
      showShot(src?.startsWith('data:image/jpeg;base64,')?src:new URL('kodak.jpg?v=36',base).href)
    }
    function crack(){
      const half=`<path fill="url(#jv-shell)" stroke="#88511e" stroke-width="1.5" d="M142 49c-23 2-36-16-67-18C8 28 1 124 69 129c33 2 37-18 73-16l-6-12 9-9-9-10 7-11-8-10Z"/>
      <g fill="none" stroke="#97531f" opacity=".58" stroke-width="2.3">
      <path d="M47 48q-19 35 0 66M64 40q-18 37 0 80M81 40q-14 40 1 80M98 44q-14 34 1 72M116 51q-10 36 2 59"/>
      <path d="M36 58Q65 40 125 64M30 74q44-14 98 0M30 89q45 10 101-3M33 105q31 11 92-8"/></g>`;
      showDetail(`<button class="jv-nut" aria-label="Расколоть скорлупу"><svg viewBox="0 0 284 160" aria-hidden="true">
        <defs><linearGradient id="jv-shell" x2="0" y2="1"><stop stop-color="#f8dfa5"/><stop offset=".43" stop-color="#eeb461"/><stop offset="1" stop-color="#955117"/></linearGradient></defs>
        <ellipse cx="113" cy="80" rx="26" ry="17" fill="#be744b"/><ellipse cx="170" cy="80" rx="24" ry="16" fill="#ca7846"/>
        <g class="jv-left">${half}</g><g class="jv-right"><g transform="translate(284 0) scale(-1 1)">${half}</g></g></svg></button>`,
        'Сдвиньте край скорлупы к середине пальцем или стрелками');
      const nut=$('nut');
      let grip=null,squeeze=0,cracked=false;
      const press=amount=>{
        if(cracked)return;
        squeeze=Math.max(0,Math.min(1,amount));
        nut.style.setProperty('--pinch',squeeze);
        if(squeeze<1)return;
        cracked=true;nut.classList.add('jv-cracked');
        $('prompt').textContent='Скорлупа легко поддалась. Джей умеет выбирать арахис';
        finish();
      };
      nut.onpointerdown=e=>{
        if(e.button||cracked||grip)return;
        const r=nut.getBoundingClientRect();
        grip={id:e.pointerId,x:e.clientX,sign:e.clientX>r.left+r.width/2?-1:1,width:r.width};
        if(e.isTrusted)nut.setPointerCapture(e.pointerId);
      };
      nut.onpointermove=e=>{
        if(grip?.id===e.pointerId)press(grip.sign*(e.clientX-grip.x)/(.23*grip.width));
      };
      nut.onpointerup=nut.onpointercancel=nut.onlostpointercapture=e=>{
        if(grip?.id===e.pointerId){grip=null;press(0)}
      };
      nut.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))return;
        e.preventDefault();press(squeeze+.25)
      };
    }

    function archive(edition,print){
      if(destroyed||!detail.hidden||busy||!menu.hidden||!game.hidden)return;
      endInspect=window.jayArchiveViewer({year,edition,print,show:showDetail,object:$('object'),prompt:$('prompt'),
        onRead:key=>{if(!destroyed)memory.read(key)}})
    }
    function openPaper(){afterBurst('paper',()=>archive(episode==='1-531'?73:70))}
    function openPrint(key){archive(null,key)}
    on($('posters'),'click',()=>openPrint(year===1978?'hakodate':'kirin'));
    function inspectPrint(){
      const critter=`<svg viewBox="0 0 64 58" fill="#426146" stroke="#382c1e" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M25 42C12 54 1 43 7 30S5 14 2 21C0 28 7 27 5 23M21 45C9 55-2 42 5 29" fill="none" stroke-width="2.2"/>
        <path d="M35 21Q20 21 15 34Q7 49 24 48L42 49L45 44L35 40L38 30Z"/>
        <path d="M34 22Q27 14 32 8Q39 1 45 9L46 13Q54 16 48 21Q43 24 36 22Z"/>
        <path d="M40 11Q46 10 46 14Q55 18 46 21Q38 22 37 15Z" fill="#d78a64"/>
        <circle cx="42" cy="14" r=".7"/><path d="M44 18L47 18M31 13Q24 10 28 17L32 18" fill="#d48b5f"/>
        <path d="M33 25Q39 32 46 27L55 21L57 23Q43 42 32 33M19 41Q19 35 29 38L37 45L33 48M34 49L41 49M17 30L22 28M16 33L20 32"/>
        <circle cx="57" cy="16" r="4" fill="#d6b653"/>
      </svg>`;
      showDetail(`<div class="jv-artTitle"><small>Киото · Кано Эйтоку</small><span>Панорама над стойкой</span><output>0 / 2</output></div>
        <div class="jv-lens" tabindex="0" aria-label="Поиск на панораме. Масштаб меняют плюс и минус, вид перемещают стрелки">
        <div class="jv-panorama"><img draggable="false" alt="Виды столицы и окрестностей, правая ширма" src="${new URL('kyoto.jpg',base).href}">
          <button type="button" class="jv-macaque" aria-label="Обезьяна у храма">${critter}</button>
          <button type="button" class="jv-macaque" aria-label="Обезьяна у корабля">${critter}</button>
        </div></div>
        <div class="jv-zoom"><button aria-label="Отдалить">−</button><button aria-label="Вся картина">1×</button><button aria-label="Приблизить">+</button><button class="jv-solve">Подсказка</button></div>`,
        'Дважды коснитесь картины или нажмите «+», чтобы найти двух зелёных обезьян');
      const viewport=$('lens'),layer=$('panorama'),targets=[...layer.querySelectorAll('button')],counter=$('artTitle').querySelector('output');
      const [less,reset,more,help]=$('zoom').querySelectorAll('button'),say=msg=>{$('prompt').textContent=msg};
      const coords=[[899/3533,750/1610],[2199/3533,1165/1610]];
      const clues=['В левой части картины поищите маленький храм с красными стенами среди деревьев','В правой половине панорамы найдите красный корабль в уличном шествии'];
      const pointers=new Map();
      let initial=true,x=0,y=0,z=1,w=0,h=0,baseW=0,baseH=0,found=0,stage=0,moved=false,origin,previous;
      const limit=(v,d)=>Math.min(Math.max(0,d),Math.max(-Math.max(0,d),v));
      function draw(ease=false){
        x=limit(x,(baseW*z-w)/2);y=limit(y,(baseH*z-h)/2);
        layer.classList.toggle('smooth',ease&&!reduced);
        layer.style.transform=`translate3d(${x}px,${y}px,0) scale(${z})`;
        layer.style.setProperty('--pad',Math.max(0,(44/(z*baseW)-.012)*100/.024)+'%');
        reset.textContent=String(+z.toFixed(1)).replace('.',',')+'×';
        less.disabled=z<=1.01;more.disabled=z>=15.99;
      }
      function fit(){
        const k=baseW||1;
        w=viewport.clientWidth;h=viewport.clientHeight;
        baseW=Math.min(w,h*3533/1610);baseH=baseW*1610/3533;
        layer.style.width=baseW+'px';layer.style.height=baseH+'px';
        x=x*baseW/k;y=y*baseW/k;
        if(initial&&baseH){initial=false;z=Math.min(5,Math.max(h/baseH,w/baseW));y=-.12*baseH*z}
        draw();
      }
      function zoom(next,px=0,py=0,ease=true){
        const scale=Math.max(1,Math.min(16,next));
        x=px+(x-px)*scale/z;y=py+(y-py)*scale/z;z=scale;draw(ease)
      }
      function focusOn(i,factor){
        z=Math.min(16,Math.max(2.5, factor/baseW));
        x=(.5-coords[i][0])*baseW*z;y=(.5-coords[i][1])*baseH*z;
        draw(true)
      }
      function reveal(i){
        const target=targets[i];
        if(target.dataset.found)return;
        if(z<1.73||baseW*z<890){
          focusOn(i,1140);say('Посмотрите внимательнее и коснитесь обезьянки');return
        }
        target.dataset.found='1';target.classList.remove('hinted');
        found++;counter.textContent=found+' / 2';
        if(found===2){
          say('Теперь понятно, кого Джей обещал разогнать перед отъездом друга');
          help.textContent='К стойке';help.onclick=closeDetail;
          finish();
        }else{
          say('Одна нашлась. Вторая прячется в другой части города');
          stage=0;help.textContent='Подсказка';
          zoom(Math.max(1,Math.min(4,h/baseH)));
        }
      }
      help.onclick=()=>{
        const i=targets.findIndex(t=>!t.dataset.found);
        if(i<0)return;
        stage++;
        if(stage>2){reveal(i);return}
        if(stage===1){
          say(clues[i]);help.textContent='Приблизить';
          z=Math.min(6,Math.max(1.6,890/baseW));
          x=(i?-.16:.18)*z*baseW;y=-.12*z*baseH;draw(true)
        }else{
          focusOn(i,3230);
          targets[i].classList.add('hinted');
          say(i?'Посмотрите у правого края красного корабля':'Посмотрите на левый скат крыши у дерева');
          help.textContent='Отметить';
        }
      };
      reset.onclick=()=>zoom(1);more.onclick=()=>zoom(z*1.72);less.onclick=()=>zoom(z/1.72);
      targets.forEach((b,i)=>{
        b.style.left=coords[i][0]*100+'%';b.style.top=coords[i][1]*100+'%';
        b.onclick=e=>{if(!e.detail||!moved)reveal(i)};
        b.onfocus=()=>{if(b.matches(':focus-visible'))focusOn(i,1750)};
      });
      const center=e=>{const r=viewport.getBoundingClientRect();return [e.clientX-r.left-w/2,e.clientY-r.top-h/2]};
      function point(){
        const [a,b]=pointers.values();
        return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:a
      }
      viewport.onwheel=e=>{
        e.preventDefault();const [a,b]=center(e);
        zoom(z*Math.exp(-e.deltaY*.003),a,b,false);
      };
      viewport.onpointerdown=e=>{
        if(e.button)return;
        pointers.set(e.pointerId,center(e));previous=point();
        if(pointers.size===1){origin=previous;moved=false}else moved=true;
        if(e.isTrusted)e.target.setPointerCapture(e.pointerId);
      };
      viewport.onpointermove=e=>{
        if(!pointers.has(e.pointerId))return;
        pointers.set(e.pointerId,center(e));
        const pt=point(),[a,b,d]=pt;
        if(!moved&&Math.hypot(a-origin[0],b-origin[1])<5)return;
        moved=true;x+=a-previous[0];y+=b-previous[1];
        if(d&&previous[2])zoom(z*d/previous[2],a,b,false);else draw();
        previous=pt;
      };
      viewport.onpointercancel=viewport.onlostpointercapture=viewport.onpointerup=e=>{
        if(pointers.delete(e.pointerId)&&pointers.size)previous=point()
      };
      viewport.onclick=e=>{
        if(moved||e.target.closest('button'))return;
        const [a,b]=center(e);zoom(z>=9?1:z*2,a,b)
      };
      viewport.onkeydown=e=>{
        const delta={ArrowLeft:[86,0],ArrowRight:[-86,0],ArrowDown:[0,-86],ArrowUp:[0,86]}[e.key];
        if(delta){x+=delta[0];y+=delta[1];draw(true)}
        else if(['+','=','-','0'].includes(e.key))zoom(e.key==='0'?1:z*(e.key==='-'?.64:1.55));
        else return;
        e.preventDefault()
      };
      fit();
      const observer=new ResizeObserver(fit);observer.observe(viewport);
      endInspect=()=>observer.disconnect();
    }

    function updateBank(){
      const n=+slider.value;
      water.style.setProperty('--sea',n+'%');
      water.dataset.bank=n>50?'sea':'town';
      slider.setAttribute('aria-valuetext',n===0?'Город':n===100?'Море':'Море на '+n+'%')
    }
    updateBank();
    // Keep every input path on the same timeline. Opening a control does
    // not count as completing it. The music gesture commits on release
    // so the audio player still has user activation on mobile Safari.
    const prompts={
      music:'Сдвиньте монету вправо до прорези и отпустите',
      glass:'Сдвиньте огонёк вправо, чтобы наполнить стакан',
      score:'Наведите резкость и оставьте огонёк между метками',
      window:'Проведите от города к морю'
    };
    const clamp=n=>Math.min(1,Math.max(0,n));
    function releaseTilt(){
      task?.sensor?.abort();
      if(task)task.sensor=null;
      tilt.setAttribute('aria-pressed','false');
      tilt.textContent='Управлять наклоном';
    }
    function stopInstrument(success=false){
      if(!task)return;
      const {key,frame}=task;
      cancelAnimationFrame(frame);
      releaseTilt();
      task=null;
      stage.inert=busy;
      drive.hidden=true;
      delete root.dataset.task;
      if(key==='glass'&&!success&&!destroyed)bar.setGlass(complete?1:0);
      if(key==='window'&&!success){
        comparing=false;
        if(!destroyed){slider.value=complete?100:0;updateBank();bar.setWater(complete?1:0)}
      }
      if(!destroyed){
        if(!success)bar.restore?.(key);
        sync()
      }
    }
    function commit(){
      if(!task||destroyed)return;
      const done=task.done;
      stopInstrument(true);
      done();
    }
    function adjust(n){
      if(!task)return;
      const v=task.v=clamp(n),percent=Math.round(v*100);
      strip.style.setProperty('--at',percent+'%');
      strip.setAttribute('aria-valuenow',percent);
      if(task.key==='window'){slider.value=percent;updateBank()}
      if(task.key==='score'){
        const sharp=Math.abs(v-.6)<=.075;
        root.classList.toggle('jv-sharp',sharp);
        strip.setAttribute('aria-valuetext',sharp?'В фокусе':v<.6?'Правее':'Левее');
      }else strip.removeAttribute('aria-valuetext');
    }
    function runInstrument(now){
      if(!task||destroyed)return;
      const {key,v}=task;
      const dt=Math.max(0,Math.min(125,now-task.last));
      task.last=now;
      if(!document.hidden){
        if(key==='glass'&&v>.18){
          task.fill=clamp(task.fill+dt*clamp((v-.18)/.82)/1450);
          bar.setGlass(task.fill)
        }else if(key==='window'&&(v!==task.fill||v>=.94)){
          task.fill+=(v-task.fill)*(reduced?1:1-Math.exp(-dt/140));
          if(Math.abs(task.fill-v)<.001)task.fill=v;
          bar.setWater(task.fill);
          if(task.fill>=.935&&v>=.94){
            slider.value=100;updateBank();bar.setWater(1);return commit()
          }
        }else if(key==='score'){
          task.fill=Math.abs(v-.6)<=.075?clamp(task.fill+dt/640):0;
        }
        if(key!=='window')strip.style.setProperty('--charge',Math.round(task.fill*100)+'%');
        if(task.fill>=1)return commit()
      }
      task.frame=requestAnimationFrame(runInstrument)
    }
    function instrument(key,done){
      if(task||destroyed)return;
      if(complete&&key==='glass')bar.setGlass(0);
      if(complete&&key==='window')bar.setWater(0);
      task={key,v:0,fill:0,last:performance.now(),done};
      comparing=key==='window';
      sync();
      stage.inert=true;
      root.dataset.task=key;
      strip.hidden=comparing;
      drive.hidden=false;
      tilt.hidden=!['glass','window'].includes(key)||!window.DeviceOrientationEvent;
      hint.hidden=false;
      hint.textContent=prompts[key];
      info(prompts[key]);
      strip.setAttribute('aria-label',prompts[key]);
      strip.style.setProperty('--charge','0%');
      strip.querySelector('b').textContent=key==='music'?'¥':'';
      adjust(0);
      (comparing?slider:strip).focus({preventScroll:true});
      if(key!=='music')task.frame=requestAnimationFrame(runInstrument)
    }
    on(tilt,'click',async()=>{
      if(!task||tilt.hidden)return;
      if(task.sensor){releaseTilt();hint.textContent=prompts[task.key];return}
      const sensor=task.sensor=new AbortController();
      const {signal}=sensor;
      const fallback=()=>{
        if(signal.aborted)return;
        releaseTilt();hint.textContent='Наклон недоступен. '+prompts[task.key]
      };
      tilt.setAttribute('aria-pressed','true');tilt.textContent='Вернуться к жесту';
      hint.textContent='Держите телефон ровно';
      try{
        const api=window.DeviceOrientationEvent;
        if(api.requestPermission&&await api.requestPermission()!=='granted')return fallback();
        if(signal.aborted)return;
        const timeout=setTimeout(fallback,2600);
        signal.addEventListener('abort',()=>clearTimeout(timeout),{once:true});
        let origin;
        window.addEventListener('deviceorientation',e=>{
          if(signal.aborted)return;
          const angle=window.screen.orientation?.angle??window.orientation??0;
          const axis=angle%180?e.beta:e.gamma;
          if(!Number.isFinite(axis))return;
          const raw=(angle===90||angle===180)?-axis:axis;
          if(origin===undefined){
            clearTimeout(timeout);origin=raw;
            hint.textContent=task.key==='glass'?'Наклоните телефон вправо, чтобы налить пиво':'Наклоните телефон вправо, чтобы увидеть море'
          }
          adjust(((raw-origin+540)%360-180)/24)
        },{signal})
      }catch{fallback()}
    });
    on(document,'visibilitychange',()=>{
      if(document.hidden&&task){
        releaseTilt();
        if(task.key==='glass')adjust(0);
        hint.textContent=prompts[task.key]
      }
    });
    on(strip,'pointerdown',e=>{
      if(!task||e.button||task.drag)return;
      releaseTilt();
      hint.textContent=prompts[task.key];
      task.drag={id:e.pointerId,x:e.clientX,v:task.v};
      if(e.isTrusted)strip.setPointerCapture(e.pointerId)
    });
    on(strip,'pointermove',e=>{
      const d=task?.drag;
      if(d&&d.id===e.pointerId)adjust(d.v+(e.clientX-d.x)/Math.max(1,strip.clientWidth-38));
    });
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(strip,ev,e=>{
      if(task?.drag?.id!==e.pointerId)return;
      task.drag=null;
      if(task.key==='music'){
        if(ev==='pointerup'&&task.v>=.91)commit();
        else adjust(0)
      }
    });
    on(strip,'keydown',e=>{
      if(!task)return;
      const n={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key];
      if(!n)return;
      e.preventDefault();e.stopPropagation();releaseTilt();adjust(task.v+n*.1);
      if(task.key==='music'&&task.v>=.99)commit()
    });
    on(slider,'input',()=>{
      updateBank();
      if(task?.key==='window'){releaseTilt();adjust(+slider.value/100)}
      else if(complete)bar.setWater(+slider.value/100)
    });
    for(const button of hotspots)on(button,'click',()=>{
      if(busy||button.hidden)return;
      const key=button.dataset.object;
      if(key==='paper'){openPaper();return}
      if(key==='music'){openMusic();return}
      if(!active()||key!==objective[0])return;
      if(complete&&key==='score'){showSavedShot();return}
      if(key==='glass'){
        afterBurst(key,()=>instrument(key,finish));
      }else if(key==='etching')afterBurst(key,inspectPrint);
      else if(key==='score'){
        const expose=src=>{
          if(destroyed)return;
          busy=false;root.classList.remove('jv-framing');
          try{localStorage.setItem(filmKey,src)}catch{}
          showShot(src);
          if(!reduced)detail.animate([{backgroundColor:'#fff5cc'},{backgroundColor:'#090709b8'}],{duration:480});
          finish();
        };
        afterBurst(key,()=>instrument(key,()=>{
          busy=true;sync();root.classList.add('jv-framing');
          if(bar.capture)bar.capture(expose);else expose(new URL('kodak.jpg?v=36',base).href)
        }));
      }else if(key==='window'){
        afterBurst(key,()=>instrument(key,finish));
      }else if(key==='peanuts')afterBurst(key,crack);
    });


    // A small mark in the room is the only trigger. Looking around never starts the effect.
    function shimmer(){
      const c=clue.firstElementChild.getContext('2d');
      const colors=['#ffd069','#fff6c1','#6fe5de','#ed6c4a','#d9ff7d'];
      let seed=812;
      const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let y=0;y<23;y++)for(let x=0;x<17;x++){
        const d=((x-8)/9)**2+((y-11)/13)**2;
        if(rnd()<d*.74+.05)continue;
        c.fillStyle=colors[Math.floor(rnd()*colors.length)];
        c.globalAlpha=(.4+rnd()*.6)*Math.max(.15,1-d*.8);
        c.fillRect(x,y,1,1);
      }
    }
    shimmer();
    function reveal(){
      if(busy||!discovery||!active()||seen||clue.hidden)return;
      busy=true;
      pixelHeld=null;
      bar.holdStill();
      sync();
      exit.focus({preventScroll:true});
      const finishReveal=()=>{
        pixels.hidden=true;
        pixels.width=pixels.height=1;
        if(!seen){seen=true;bar.setPinball(true)}
        busy=false;
        finish();
      };
      if(reduced){finishReveal();return;}
      if(bar.burst){
        bar.burst();
        const started=performance.now();
        const wait=t=>{
          if(destroyed)return;
          if(t-started>510&&!seen){seen=true;bar.setPinball(true)}
          if(t-started>=1180){finishReveal();return}
          revealId=requestAnimationFrame(wait)
        };
        revealId=requestAnimationFrame(wait);return
      }
      const burst=buildSparkles(stage,bar,pixels,flat);
      pixels.hidden=false;
      let start;
      const tick=now=>{
        if(destroyed)return;
        start??=now;
        const age=now-start;
        if(!seen && age>=610){seen=true;bar.setPinball(true);}
        burst(age);
        if(age>=1240){finishReveal();return;}
        revealId=requestAnimationFrame(tick);
      };
      revealId=requestAnimationFrame(tick);
    }
    function resetWipe(){
      wipe=0;pixelHeld=null;
      clue.style.removeProperty('--wipe')
    }
    function clean(distance){
      if(seen||busy||clue.hidden)return;
      wipe=Math.min(1,wipe+distance);
      clue.style.setProperty('--wipe',wipe*100+'%');
      if(wipe===1){resetWipe();reveal()}
    }
    on(clue,'pointerdown',e=>{
      if(e.button!==0||pixelHeld)return;
      pixelHeld={x:e.clientX,y:e.clientY,id:e.pointerId};
      if(e.isTrusted)clue.setPointerCapture(e.pointerId);
    });
    on(clue,'pointermove',e=>{
      if(pixelHeld?.id!==e.pointerId)return;
      const distance=Math.hypot(e.clientX-pixelHeld.x,e.clientY-pixelHeld.y);
      pixelHeld.x=e.clientX;pixelHeld.y=e.clientY;
      clean(distance/Math.max(56,clue.clientWidth*.8));
    });
    for(const ev of ['pointerup','lostpointercapture','pointercancel'])on(clue,ev,e=>{
      if(pixelHeld?.id===e.pointerId)pixelHeld=null
    });
    on(clue,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();clean(.25)
    });
    on(replay,'click',reset);
    loadRoom();
    if(photoVisit&&complete)showSavedShot();
    return {
      destroy() {
        endInspect?.();
        if (destroyed) return;
        destroyed = true;
        stopInstrument();
        cancelActivation();
        cancelAnimationFrame(openId);
        cancelAnimationFrame(revealId);
        cancelAnimationFrame(trackingId);
        resize.disconnect();
        listeners.abort();
        gameInstance?.destroy();
        bar.destroy();
        root.remove();
      }
    };
  };

  function buildSparkles(stage, bar, overlay, flat) {
    const w = stage.clientWidth, h = stage.clientHeight;
    const ctx = overlay.getContext('2d');
    overlay.width = w;
    overlay.height = h;
    const raw=bar.pinballRect() || {x:w*.2,y:h*.2,width:w*.6,height:h*.62};
    const x=Math.max(0,raw.x), y=Math.max(0,raw.y);
    const box={x,y,width:Math.max(1,Math.min(w,raw.x+raw.width)-x),height:Math.max(1,Math.min(h,raw.y+raw.height)-y)};
    const cell = Math.max(5,Math.round(box.height/66));
    const cols = Math.ceil(box.width/cell), rows = Math.ceil(box.height/cell);
    const dots = [];
    let seed = 17;
    const rnd = () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    const colors = ['#e2fb79','#ff7750','#fff0ad','#88eee3'];
    const frame = stage.querySelector('canvas');
    let empty, filled;
    if (!flat && frame) {
      // Read only two tiny buffers in the same frame the WebGL scene is drawn.
      const sample = document.createElement('canvas');
      sample.width = cols; sample.height = rows;
      const small = sample.getContext('2d', {willReadFrequently:true});
      const readFrame = () => {
        const sx=frame.width/w, sy=frame.height/h;
        small.clearRect(0,0,cols,rows);
        small.drawImage(frame, box.x*sx, box.y*sy,box.width*sx,box.height*sy,0,0,cols,rows);
        return small.getImageData(0,0,cols,rows).data;
      };
      try {
        empty = readFrame();
        bar.setPinball(true);
        bar.drawNow();
        filled = readFrame();
      } catch (_) {
        filled = null;
      } finally {
        bar.setPinball(false);
        bar.drawNow();
      }
    }
    for (let i=0; i<rows*cols; i++) {
      const j = i*4, u = (i%cols+.5)/cols, v = (Math.floor(i/cols)+.5)/rows;
      const x = box.x + box.width*u, y = box.y + box.height*v;
      if (x<0 || y<0 || x>w || y>h) continue;
      if (filled) {
        const delta = Math.abs(empty[j]-filled[j])+Math.abs(empty[j+1]-filled[j+1])+Math.abs(empty[j+2]-filled[j+2]);
        if (delta < 44) continue;
      } else if (!(u>.37 && u<.95 && v<.4 || u>.03 && v>.32 && v<.56 || v>.52 && [0.09,.57,.91].some(ax => Math.abs(u-ax)<.025))) continue;
      const angle = rnd()*Math.PI*2;
      const rgb = filled && rnd() < .61 ? 'rgb('+[filled[j],filled[j+1],filled[j+2]].join(',')+')' : colors[Math.floor(4*rnd())];
      dots.push({x,y,dx:Math.cos(angle),dy:Math.sin(angle),distance:(.06+rnd()*.44)*box.height,delay:(1-v)*164 + rnd()*170,rgb});
    }
    return age => {
      ctx.clearRect(0,0,w,h);
      const leaving = age>610;
      for (const p of dots) {
        const t = leaving ? Math.max(0,(age-610-p.delay*.46)/480) : Math.max(0,1-(age-p.delay)/285);
        if (t>=1) continue;
        const r = (leaving ? Math.sqrt(t)*.32 : t*t)*p.distance;
        const s = Math.ceil(cell*(1-t));
        ctx.globalAlpha = Math.min(1,(1-t)*1.5);
        ctx.fillStyle = p.rgb;
        ctx.fillRect(Math.floor(p.x+p.dx*r-s/2),Math.floor(p.y+p.dy*r-s/2),s,s);
      }
    };
  }

  // The fallback pictures are local renders from the same camera presets as the 3D scene.
  function stillRoom(stage, year, seen, openMenu, episode, options) {
    const {initial,reduced,onEnter,onLand,objectState}=options;
    const highRise=year===1978, tall=()=>stage.clientWidth/stage.clientHeight<.72;
    const name=(i,y=year)=>new URL([y,tall()?390:1000,i].join('-')+'.jpg?v=40b',base).href;
    const late=episode==='1-531';
    // The fallback stills contain baked light. Register clean exposures in
    // the same 390 x 844 coordinate space, cropping to the affected surfaces.
    const outlines={
      menu:late?[0,'M-8 371H46V448L55 450V455H-9Z','1-531',21,408,68,85]:
        [0,'M170 416H209L207 475L211 477V481L162 478V475L167 473Z',year,188,432,69,87],
      glass:[0,'M214 493L213 437Q227 431 242 437L239 493Q227 500 214 493Z','1-531',223,445,81,120],
      paper:[7,'M106 424L121 401L213 403L207 427Z',late?null:1970,159,382,97,77],
      music:[1,'M65 394C65 223 310 234 310 394L307 640L317 652L315 680L63 701L60 673L69 650Z',late?'1-531':1970,193,403,116,153],
      pixels:[2,'M116 286L257 288V421L323 484L322 560L164 572L128 486V425H116Z'],
      score:[2,'M143 386L241 385V359H143Z'],
      etching:[0,'M277 400L421 403L424 305L278 317Z'],
      peanuts:[0,'M217 484L227 479L244 475L258 477L271 484Q265 500 244 499Q226 500 217 484Z'],
      window:[1,'M-6 164L315 203L319 602L-6 631']
    };
    const view=document.createElement('div'),rooms=document.createElement('div');
    view.className='jv-still';
    rooms.className='jv-still-rooms';
    view.append(rooms);
    let station=initial,inside=initial===5&&highRise?0:initial;
    let layer=null,pending=null,blend=0,stopped=false,paused=false,arrival=0,auto=0;
    let rimLayer,liquid;
    function showEdges(){
      if(!layer||stopped||!tall())return;
      const active=Object.keys(outlines).filter(k=>outlines[k][0]===+layer.dataset.view&&
        !(k==='pixels'&&!seen)&&['seen','started'].includes(objectState(k)));
      const signature=active.map(k=>k+objectState(k)).join('/');
      if(layer.dataset.outlines!==signature){
        layer.dataset.outlines=signature;
        rimLayer?.remove();rimLayer=null;liquid=null;
        if(!active.length)return;
        rimLayer=document.createElement('div');
        rimLayer.className='jv-still-edges';rimLayer.setAttribute('aria-hidden','true');
        let paths='';
        for(const key of active){
          const [i,d,asset,x,y,rx,ry]=outlines[key];
          if(asset){
            const photo=new Image();photo.alt='';photo.draggable=false;
            photo.style.webkitMaskImage=photo.style.maskImage=`radial-gradient(ellipse ${rx}px ${ry}px at ${x}px ${y}px,black 78%,transparent)`;
            photo.src=new URL(asset+'-390-'+i+'-clean.jpg',base).href;
            rimLayer.append(photo)
          }
          if(key==='paper'&&late)paths+='<path d="M92 337H178L181 373L228 379V397L92 391Z" fill="#100d18" style="filter:blur(3px)"/>';
          if(key==='glass')paths+='<path class="jv-lager" fill="#d79236b3" stroke="#ffeab8" stroke-width="1" d="M215 443H239L237 491Q227 495 216 491Z"/>';
          paths+='<path class="jv-edge '+objectState(key)+'" d="'+d+'"/>'
        }
        rimLayer.insertAdjacentHTML('beforeend','<svg viewBox="0 0 390 844">'+paths+'</svg>');
        liquid=rimLayer.querySelector('.jv-lager');layer.append(rimLayer);
        if(liquid)liquid.style.transform='scaleY('+blend+')'
      }
      if(rimLayer)rimLayer.style.transform='translate(-50%,-50%) scale('+Math.max(stage.clientWidth/390,stage.clientHeight/844)+')';
    }
    const street=new Image(),tower=document.createElement('div'),cab=document.createElement('div');
    // Keep the car on the shaft of the original 1978 model. The two renders
    // have different camera distances and are centre-cropped by object-fit.
    let travel=station===5?0:1,raf=0,prev=0,streetReady=false;
    const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
    if(highRise){
      tower.className='jv-still-tower';street.className='jv-photo';
      street.draggable=false;street.alt='Бар Джея на третьем этаже';
      cab.className='jv-still-lift';cab.setAttribute('aria-hidden','true');
      tower.append(street,cab);
      view.append(tower);
    }
    function present(){
      if(!highRise)return;
      tower.hidden=travel===1;
      if(tower.hidden){rooms.style.transform='';return}
      const sw=stage.clientWidth,sh=stage.clientHeight;
      const rise=smooth((travel-.17)/.43),pan=smooth((travel-.56)/.28);
      const zoom=smooth(travel/.39),entry=smooth((travel-.66)/.34);
      const scale=1+1.04*zoom+.52*rise+1.57*entry;
      const portrait=tall();
      const p=portrait?place(266+5*rise,578-163*rise,32,49):place(584+9*rise,537-204*rise,39,61);
      const bar=portrait?place(155,404,0,0):place(443,319,0,0);
      const x=(p.x-sw*.5)*(1-pan)+(bar.x-sw*.5)*pan;
      const y=(p.y-sh*.5)*(1-pan)+(bar.y-sh*.5)*pan;
      const follow=zoom*.89+entry*.11;
      tower.style.transform='translate3d('+(-x*scale*follow)+'px,'+(-y*scale*follow)+'px,0) scale('+scale+')';
      tower.style.opacity=1-entry;
      rooms.style.transform=entry?'scale('+(1.19-.19*entry)+')':'';
      cab.style.width=p.width+'px';cab.style.height=p.height+'px';
      cab.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) translate(-50%,-50%) skewY('+(9-3*rise)+'deg)';
      cab.style.opacity=smooth(travel/.16)*(1-pan);
      const floor=String(1+Math.round(rise*2));
      if(cab.textContent!==floor)cab.textContent=floor;
    }
    function drive(now){
      raf=0;
      if(stopped||paused||!streetReady)return;
      const destination=station===5?0:1;
      const dt=prev?Math.min(now-prev,65):0;
      prev=now;
      // Reverse from the current point on the very same route. If a reader
      // picks a different seat in transit, keep riding while its photo loads.
      travel=destination?Math.min(pending?Math.max(travel,.69):1,travel+dt/3350):Math.max(0,travel-dt/2850);
      present();
      if(destination!==travel)raf=requestAnimationFrame(drive);
      else{prev=0;onLand()}
    }
    function move(){
      if(!highRise||stopped)return;
      if(reduced)travel=station===5?0:1;
      present();
      if(travel!==(station===5?0:1)&&!raf&&!paused&&streetReady)raf=requestAnimationFrame(drive)
    }
    function enter(){
      if(!auto||stopped||paused)return;
      clearTimeout(auto);
      auto=setTimeout(()=>{auto=0;if(!stopped&&!paused)onEnter()},1150)
    }
    function update(){
      if(stopped)return;
      if(highRise&&street.src!==name(5)){
        streetReady=false;
        street.onload=()=>{streetReady=true;prev=0;move();enter()};
        street.src=name(5);
      }
      const i=inside,empty=year===1970&&i===2&&!seen;
      const specific=episode==='0-30'||episode==='1-531'&&(i<3||i===7)||i<3&&(episode==='2-3025'||(episode==='0-1176'&&i===0));
      const edition=specific?episode:highRise?1978:episode==='1-703'&&[1,2].includes(i)?'1-703':!seen&&i===1?'0-765':year;
      const src=name(empty&&!specific?'empty':i,edition);
      if(pending?.src===src){move();return}
      if(pending){pending.onload=pending.onerror=null;pending=null}
      if(layer?.firstChild.src===src){move();return}
      const pic=pending=new Image();
      pic.alt='Бар Джея, '+(episode==='1-531'?1973:year)+' год';
      pic.className='jv-photo';pic.draggable=false;
      pic.onerror=()=>{
        if(edition==='0-765'){pic.onerror=null;pic.src=name(1,'0-30')}
        else{pending=null;move()}
      };
      pic.onload=()=>{
        if(stopped||pending!==pic)return;
        pic.onload=pic.onerror=null;pending=null;
        const old=layer,next=layer=document.createElement('div'),memory=new Image();
        next.className='jv-still-view';next.dataset.view=i;
        memory.className='jv-photo';memory.alt='';memory.draggable=false;memory.hidden=true;
        if((episode==='1-531'&&i===0)||(episode==='2-772'&&i===1)){
          memory.src=name(i===0?'filled':1,episode);
          memory.hidden=false;memory.style.opacity=blend;
        }
        next.append(pic,memory);rooms.append(next);showEdges();
        const arrive=()=>{
          // Rapid taps can leave more than one fading layer. Drop only
          // predecessors, never a newer selection.
          while(next.previousSibling)next.previousSibling.remove();
          if(layer===next&&!stopped){arrival=null;onLand()}
        };
        if(!reduced&&old&&travel>.72&&next.animate){
          const dir=Math.sign(i-Number(old.dataset.view));
          const duration=dir?745:400;
          const animation=next.animate([
            {opacity:0,transform:'translateX('+(dir*4.8)+'%) scale('+(dir?1.14:1.04)+')'},
            {opacity:1,offset:.77},{opacity:1,transform:'none'}
          ],{duration,easing:'cubic-bezier(.27,.12,.19,1)'});
          old.animate([{translate:'0px',scale:1},{translate:(-dir*3.4)+'%',scale:1.1}],
            {duration,easing:'cubic-bezier(.36,.03,.35,1)',fill:'forwards'});
          arrival=animation;animation.onfinish=arrive;
        }else arrive();
        if(!old&&!highRise)enter();
        move()
      };
      pic.src=src;move()
    }
    function place(x,y,width,height) {
      const sw=stage.clientWidth,sh=stage.clientHeight;
      const iw=tall()?390:1000, ih=tall()?844:690;
      const scale=Math.max(sw/iw,sh/ih);
      return {x:(sw-iw*scale)/2+x*scale,y:(sh-ih*scale)/2+y*scale,width:width*scale,height:height*scale};
    }
    const menuBox = () => episode==='1-531'
      ? (tall()?place(1,386,40,56):place(274,307,42,56))
      : (tall()?place(167,420,44,58):place(435,364,44,58));
    const ready=()=>!!layer&&!pending&&!arrival&&(!highRise||travel===1)&&station===inside;
    const observer=new ResizeObserver(update);
    stage.append(view);
    observer.observe(stage);
    if(!reduced&&((initial===5&&highRise)||(initial===3&&episode==='0-30')))auto=-1;
    update();
    view.onclick=e=>{
      if(!ready()||station!==0)return;
      const b=menuBox(),r=stage.getBoundingClientRect();
      if(Math.abs(e.clientX-r.left-b.x-b.width/2)<b.width/2&&Math.abs(e.clientY-r.top-b.y-b.height/2)<b.height/2)openMenu()
    };
    function mix(n){
      blend=n;
      if(layer)layer.children[1].style.opacity=n;
      if(liquid)liquid.style.transform='scaleY('+n+')'
    }
    return {
      go(i){
        clearTimeout(auto);auto=0;
        station=i;
        if(!highRise||i!==5)inside=i;
        update()
      },
      showEdges,
      setPinball(val){seen=val;update()},
      menuPoint(){
        const b=menuBox();
        return ready()&&station===0?{x:b.x+b.width/2,y:b.y+b.height/2}:null
      },
      point(key){
        const [i,a,b,c,d]={
          etching:[0,345,357,692,294],glass:[0,227,466,538,397],paper:[7,161,414,498,377],
          peanuts:[0,244,483,492,425],window:[1,121,407,411,327],
          music:[1,195,422,500,346],score:[2,193,372,497,289],pixels:[2,208,422,515,344]
        }[key];
        if(!ready()||station!==i)return null;
        const p=tall()?place(a,b,0,0):place(c,d,0,0);
        p.x=Math.min(stage.clientWidth-24,Math.max(24,p.x));
        return p;
      },
      pinballRect() {return tall()?place(92,180,332,641):place(383,69,378,730);},
      holdStill(){}, drawNow(){},
      snapshot(){return highRise&&station===5?street.src:layer?.firstChild.src||pending?.src},
      etching(){return new URL('etching.jpg',base).href},
      setWater(n){if(episode==='2-772')mix(n)},
      setGlass(n){if(episode==='1-531')mix(n)},
      pause(value){
        paused=value;
        if(paused){cancelAnimationFrame(raf);raf=prev=0;clearTimeout(auto)}
        else{move();enter()}
      },
      destroy(){
        stopped=true;clearTimeout(auto);cancelAnimationFrame(raf);observer.disconnect();
        if(pending)pending.onload=pending.onerror=null;
        street.onload=view.onclick=null;
        for(const animation of view.getAnimations?.({subtree:true})||[])animation.cancel();
        view.remove()
      }
    };
  }
})();
