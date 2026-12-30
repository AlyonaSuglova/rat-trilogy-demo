/* Three self-contained interludes. All artwork is drawn locally at the display resolution. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const SIZE = 360;
  const LIME = '#ccff00';
  const typeset = text => text.replace(/(?<!\S)(в|во|к|ко|у|с|со|о|об|от|до|за|на|по|из|под|над|для|без|при|через|и|или|не|ни) /giu,'$1\u00a0');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x));
  const random = seed => () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const icon = contents => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" width="20" height="20" aria-hidden="true">' + contents + '</svg>';
  const GLYPH = {
    tilt: icon('<g transform="rotate(18 12 12)"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></g>'),
    sun: icon('<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'),
    star: icon('<path d="m12 2 2.8 6.7 7.2.6-5.5 4.7 1.7 7-6.2-3.7L5.8 21l1.7-7L2 9.3l7.2-.6Z" fill="currentColor" stroke="none"/>'),
    torch: icon('<path d="M5 2h14v4l-3.5 5v10a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V11L5 6ZM5 6h14m-7 7v2"/>'),
  };

  function gradient(g, stops) {
    stops.forEach(([offset, color]) => g.addColorStop(offset, color));
    return g;
  }
  function linear(c, x1, y1, x2, y2, ...stops) {
    return gradient(c.createLinearGradient(x1, y1, x2, y2), stops);
  }
  function glow(c, x, y, r, color, via) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    if (via) g.addColorStop(.47, via);
    g.addColorStop(1, 'transparent');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function circle(c, x, y, r, fill, stroke, weight = 1) {
    c.beginPath(); c.arc(x, y, r, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke(); }
  }
  function poly(c, points, fill, stroke, weight = 1) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke(); }
  }
  function rect(c, x, y, w, h, color) {
    c.fillStyle = color; c.fillRect(x, y, w, h);
  }
  function drawLayer(c, canvas) { c.drawImage(canvas, 0, 0, SIZE, SIZE); }
  function layer(detail, paint) {
    const offscreen = document.createElement('canvas');
    offscreen.width = offscreen.height = SIZE * detail;
    const c = offscreen.getContext('2d');
    c.scale(detail, detail); paint(c);
    return offscreen;
  }
  // Fine tonal texture. Applied to still layers just once, never to the display canvas.
  function grain(c, amplitude) {
    const n = c.canvas.width, image = c.getImageData(0, 0, n, n), pixels = image.data;
    const rng = random(87);
    for (let i = 0; i < pixels.length; i += 4) {
      if (!pixels[i + 3]) continue;
      const j = (rng() - .5) * amplitude;
      pixels[i] += j; pixels[i + 1] += j; pixels[i + 2] += j;
    }
    c.putImageData(image, 0, 0);
  }
  function stars(c, n, alpha = 1) {
    const rng = random(81012);
    for (let i = 0; i < n; i++) {
      const x = rng() * 360, y = rng() * 186, r = rng() ** 3;
      circle(c, x, y, .36 + r * .79, 'rgba(255,255,255,' + (.18 + .72 * r) * alpha + ')');
      if (r > .8) glow(c, x, y, 6, '#ffffff38');
    }
  }

  window.mountRitual = (container, kind, options = {}) => {
    const create = { vinyl, sleep, light }[kind];
    if (!create) throw new RangeError('Unknown interlude: ' + kind);
    const root = document.createElement('section');
    root.className = 'ritual' + (options.reduced ? ' rt-reduced' : '');
    root.dataset.kind = kind;
    root.innerHTML = '<div class="rt-frame">' +
      '<div class="rt-intro" aria-live="polite" aria-atomic="true"><h2 class="rt-title"></h2><p class="rt-description"></p></div>' +
      '<div class="rt-scene"><canvas class="rt-art" aria-hidden="true"></canvas></div>' +
      '<div class="rt-controls"></div></div>';
    container.append(root);
    const canvas = root.querySelector('.rt-art'), controls = root.querySelector('.rt-controls');
    const detail = kind==='sleep' ? 1 : Math.ceil(clamp((canvas.clientWidth || 360) * (window.devicePixelRatio || 1) / SIZE, 2, 3));
    canvas.width = canvas.height = SIZE * detail;
    const c = canvas.getContext('2d');
    c.scale(detail, detail);
    const cleanups = [], events = new AbortController();
    const on = (el, type, fn) => el.addEventListener(type, fn, {signal: events.signal});
    const intro = (title, description) => {
      root.querySelector('.rt-title').textContent = typeset(title);
      root.querySelector('.rt-description').textContent = typeset(description);
    };
    let frameId, draw, previous = 0, time = 0;
    const schedule = () => {
      if (!events.signal.aborted && !frameId && !document.hidden) frameId = requestAnimationFrame(frame);
    };
    function frame(stamp) {
      frameId = 0;
      if (document.hidden || events.signal.aborted) return;
      const dt = previous ? clamp((stamp - previous) / 1000, 0, .075) : 0;
      previous = stamp; time += dt;
      c.clearRect(0, 0, SIZE, SIZE);
      c.save();
      const loop = draw(c, dt, time);
      c.restore();
      if (loop) schedule();
      else previous = 0;
    }
    const rt = {
      root, canvas, controls, intro, on, schedule, detail,
      reduced: !!options.reduced, volume: options.volume, muted: !!options.muted, completed: false,
      layer: paint => layer(detail, paint),
      after: fn => cleanups.push(fn),
      get alive() { return !events.signal.aborted; },
      complete(title, description, status) {
        if (this.completed || !this.alive) return;
        this.completed = true;
        root.classList.add('rt-complete');
        intro(title, description);
        const hadFocus = root.contains(document.activeElement);
        controls.innerHTML = '<div class="rt-finished" tabindex="-1">' + status + '</div>';
        if (hadFocus) controls.firstElementChild.focus({preventScroll: true});
        schedule();
        options.complete?.();
      },
    };
    on(document, 'visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(frameId); frameId = previous = 0; }
      else schedule();
    });
    draw = create(rt);
    schedule();
    return {
      setMuted(muted) {
        if (!rt.alive || kind !== 'vinyl') return;
        rt.muted = !!muted;
        if (rt.completed) playbackStatus(rt);
      },
      destroy() {
        if (!rt.alive) return;
        events.abort(); cancelAnimationFrame(frameId);
        cleanups.forEach(fn => fn());
        root.remove();
        draw = null;
      },
    };
  };

  function canTilt() {
    return window.isSecureContext && window.DeviceOrientationEvent &&
      (navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches);
  }
  // Request orientation inside the initiating gesture. A late permission answer cannot resume a closed scene.
  function tiltControl(rt, toggle, actions) {
    if (!toggle) return {stop() {}, get active() { return false; }};
    let pending = false, sensor = false, ticket = 0, timeout;
    const label = toggle.innerHTML;
    function stop() {
      ticket++; pending = sensor = false; clearTimeout(timeout);
      window.removeEventListener('deviceorientation', sense);
      toggle.disabled = false;
      toggle.innerHTML = label;
      toggle.setAttribute('aria-pressed','false');
    }
    function unavailable() { stop(); actions.denied(); }
    function sense(event) {
      if (!sensor || document.hidden || !Number.isFinite(event.gamma) || !Number.isFinite(event.beta)) return;
      clearTimeout(timeout);
      const degrees = screen.orientation?.angle ?? window.orientation ?? 0;
      const a = degrees * Math.PI / 180;
      actions.sense(event.gamma * Math.cos(a) + event.beta * Math.sin(a),
                    event.beta * Math.cos(a) - event.gamma * Math.sin(a));
    }
    const pause=()=>{if(sensor||pending){stop();actions.reset()}};
    rt.on(document,'visibilitychange',()=>{if(document.hidden)pause()});
    rt.on(window,'pagehide',pause);
    rt.after(stop);
    rt.on(toggle, 'click', async () => {
      if (sensor || pending) { stop(); actions.reset(); return; }
      const id = ++ticket;
      pending = true;
      toggle.disabled = true;
      try {
        const device = window.DeviceOrientationEvent;
        if (typeof device.requestPermission === 'function' && await device.requestPermission() !== 'granted') throw new Error();
        if (!rt.alive || id !== ticket) return;
        pending = false; sensor = true;
        toggle.disabled = false;
        toggle.innerHTML = GLYPH.tilt + 'Выкл. наклон';
        toggle.setAttribute('aria-pressed','true');
        actions.ready();
        window.addEventListener('deviceorientation', sense);
        timeout = setTimeout(unavailable, 3200);
      } catch {
        if (rt.alive && id === ticket) unavailable();
      }
    });
    return {stop, get active() { return pending || sensor; }};
  }

  // 01. The fine circular grooves stay still in screen space, so spinning
  // the radial reflections won't resample the grooves and make them flicker.
  function platter(c,accent) {
    c.translate(171,180);
    circle(c,0,0,140,'#101015','#74747a',1);
    circle(c,0,0,138,'#141419','#36363c',1);
    for(let i=0;i<26;i++){
      const r=49+i*3.47;
      circle(c,0,0,r,null,i%7===1?'#ffffff20':'#ffffff19',.93);
      circle(c,0,0,r+1,null,'#00000031',.54);
    }
    circle(c,0,0,47,'#101014','#34343a',.9);
    circle(c,0,0,46,accent);
    circle(c,0,0,3.8,'#0b0b0e');
  }
  function sheen(c) {
    c.translate(171,180);
    c.beginPath();c.arc(0,0,138,0,TAU);c.arc(0,0,47,0,TAU,true);
    c.clip('evenodd');
    if (typeof c.createConicGradient==='function') {
      const reflection=gradient(c.createConicGradient(-.57,0,0),[
        [0,'#e7e7fa39'],[.067,'#e7e7fa21'],[.18,'#e7e7fa07'],[.254,'#e7e7fa00'],
        [.36,'#e7e7fa13'],[.477,'#e7e7fa2d'],[.518,'#e7e7fa34'],
        [.623,'#e7e7fa10'],[.73,'#e7e7fa00'],[.865,'#e7e7fa09'],[.96,'#e7e7fa2f'],[1,'#e7e7fa39']
      ]);
      circle(c,0,0,138,reflection);
    }else{
      c.rotate(-.63);
      rect(c,-140,-140,280,280,linear(c,0,-140,0,140,
        [0,'#e7e7fa00'],[.5,'#e7e7fa36'],[1,'#e7e7fa00']));
    }
    // Narrow partial glints give the otherwise unmarked record a direction.
    c.lineWidth=.85;
    for(const [r,a,length] of [[53,2.1,.56],[81,-.83,.54],[104,2.45,.54],[129,-.69,.67]]) {
      c.beginPath();c.arc(0,0,r,a,a+length);c.strokeStyle='#ffffff2d';c.stroke();
    }
  }
  function arm(c,rotation,down,accent) {
    c.save();
    c.translate(322,55);
    c.rotate(rotation);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const shaft=[0,-26,0,113,-15,151],lift=1-down;
    c.save();
    c.translate(-1.6-lift*4,2+lift*6);
    poly(c,shaft,null,'#00000065',6);
    poly(c,[-15,151,-23,174],null,'#00000066',14);
    c.restore();
    poly(c,shaft,null,'#0b0b0f',6);
    poly(c,shaft,null,'#94989e',3.8);
    c.save();c.translate(-.76,0);poly(c,shaft,null,'#f3f5f6',1.5);c.restore();
    rect(c,-6,-29,12,12,'#43444b');
    rect(c,-5,-28,3,10,'#b3b4be');
    rect(c,-6,-21,12,1,accent);
    circle(c,0,0,15,'#0d0e10','#696971',1.25);
    circle(c,0,0,11.3,'#222329','#c2c3ca',1.25);
    circle(c,0,0,5,'#0d0e10');
    circle(c,0,0,2.5,accent);
    c.translate(-15,149+down*2.7);
    c.rotate(.38);
    c.scale(1+lift*.07,1+lift*.04);
    poly(c,[4,6,15,6,19,3],null,'#15151b',3);
    poly(c,[4,6,15,6,19,3],null,'#e7e8eb',1.5);
    if(down>0) {
      c.globalAlpha=down;
      glow(c,0,24,17,accent+'b0',accent+'28');
      circle(c,0,24,1.9,'#fff');
      c.globalAlpha=1;
    }
    poly(c,[-5,-2,5,-2,7,5,7,19,4,22,-4,22,-7,19,-7,5,-5,-2],'#131418','#e3e3ed',1.3);
    rect(c,-5.7,14,11.4,4.5,accent);
    for(let j=0;j<3;j++)rect(c,-3,3+j*3,6,.86,'#aaaab1');
    c.restore();
  }

  // The range receives input. The sphere is independent, so it can coast,
  // overshoot a moving target and bounce at the two ends of the scale.
  function balance(rt) {
    const { intro, controls, on, schedule, reduced } = rt;
    const touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches;
    const tilt = !!canTilt(), title = 'Поставьте пластинку';
    const helpKey='rat-record-guide-1';
    let first=true;
    try { first=sessionStorage.getItem(helpKey)!=='seen'; } catch {}
    const how = tilt ? 'Наклоняйте телефон и удерживайте шарик в рамке' :
      touch ? 'Ведите шарик пальцем за движущейся рамкой' : 'Ведите шарик за рамкой мышью или стрелками';
    const directions = first ? how+' 6\u00a0секунд, чтобы включить музыку и продолжить чтение' : how+' 6\u00a0секунд';
    const duration = 6, zone = .224;
    intro(title, directions);
    controls.innerHTML = '<div class="rt-instrument">' +
      '<div class="rt-timer" role="progressbar" aria-label="Секунды на метке" aria-valuemin="0" aria-valuemax="6" aria-valuenow="0">' +
      '<svg viewBox="0 0 52 52" fill="none" stroke-width="2.5" aria-hidden="true"><circle cx="26" cy="26" r="23" stroke="#ffffff30"/>' +
      '<circle class="rt-arc" cx="26" cy="26" r="23" stroke="currentColor" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" stroke-linecap="round" transform="rotate(-90 26 26)"/></svg>' +
      '<span>6 с</span></div>' +
      '<div class="rt-dial"><div class="rt-track" aria-hidden="true"><span class="rt-zone"></span><span class="rt-ball"></span></div>' +
      '<input class="rt-balance" type="range" min="-100" max="100" step="5" value="-65" aria-label="Ведите шарик за рамкой стрелками. Нажмите пробел, чтобы приблизиться к рамке"></div></div>' +
      (tilt ? '<div class="rt-vinyl-choices"><button type="button" class="rt-option" aria-pressed="false">' +
        GLYPH.tilt + 'Включить наклон</button><span>или ведите пальцем</span></div>' : '');
    const find = name => controls.querySelector(name);
    const input = find('input'), toggle = find('button'), ball = find('.rt-ball');
    const dial = find('.rt-dial'), track = find('.rt-track'), target = find('.rt-zone');
    const timer = find('.rt-timer'), timeText = find('.rt-timer span'), arc = find('.rt-arc');
    track.style.setProperty('--zone',zone*100+'%');
    let x = -.65, speed = reduced ? 0 : .66, aim = 0, mode = 'idle', pointer;
    const amplitude=reduced ? .52 : .64;
    let held=0, elapsed=-1, phase=1.84, pace=reduced?0:.78, drift=0;
    let mark=amplitude*Math.sin(phase), axis=0, onMark=false, lastHint='';
    // The label demonstrates the gesture on the actual scale. The demo
    // never earns time, and the very first touch/key takes over in place.
    const guide=document.createElement('span');
    guide.className='rt-vinyl-guide';
    guide.setAttribute('aria-hidden','true');
    guide.innerHTML=tilt ?
      icon('<rect x="6" y="2" width="12" height="20" rx="2.8"/><path d="M10 19.2h4M10 4.5h4M3 9l-2 3 2 3M21 9l2 3-2 3"/>') :
      touch ? icon('<path d="M8 12V6a2 2 0 1 1 4 0v5c3-1 4 1 5 1 2 0 3 .9 3 3l-1 5a2 2 0 0 1-2 1.6h-6.5a3 3 0 0 1-2-.9L3 15a2 2 0 0 1 2.8-2.8L8 14M4 3 2 5l2 2m15-4 2 2-2 2"/>') :
      icon('<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v8m-7 0h14"/><path d="M11 3a6 6 0 0 0-5 6h5z" fill="currentColor" stroke="none"/>');
    if(first)rt.root.querySelector('.rt-scene').append(guide);
    let demoTime=0;
    function takeControl() {
      if(!guide.isConnected)return;
      guide.classList.add('rt-vinyl-hide');
      dial.classList.remove('rt-preview');
    }
    const tiltMode = tiltControl(rt,toggle,{
      reset() { mode = 'free'; intro(title,directions); schedule(); },
      denied() { takeControl(); mode = 'free'; intro(title,'Наклон недоступен. Ведите шарик пальцем за рамкой 6\u00a0секунд, чтобы продолжить чтение'); schedule(); },
      ready() {
        takeControl();
        mode = 'free';
        intro(title,directions);
        schedule();
      },
      sense(degrees) {
        if (!Number.isFinite(degrees)||document.hidden) return;
        // A small dead band filters the natural tremor of a level phone.
        mode = 'tilt';
        aim = clamp(Math.sign(degrees)*Math.max(0,Math.abs(degrees)-.65)/20,-1.45,1.45);
        schedule();
      }
    });
    function steer(source,value) {
      if (held >= duration) return;
      if (tiltMode.active) { tiltMode.stop(); intro(title,directions); }
      if(mode==='idle')takeControl();
      mode = source;
      aim = clamp(value,-1,1);
      const n = Math.round(aim*20)*5;
      input.value = n;
      schedule();
    }
    function follow(event) {
      const area = track.getBoundingClientRect();
      steer('pointer',2*(event.clientX-area.left)/area.width-1);
    }
    function release() {
      axis=0;
      if (mode === 'pointer' || mode === 'key' || mode === 'arrows') {
        mode = 'free'; pointer = null; schedule();
      }
    }
    on(input,'pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || input.disabled) return;
      e.preventDefault();
      dial.classList.add('rt-pointing');
      input.focus({preventScroll:true});
      input.setPointerCapture(e.pointerId);
      pointer = e.pointerId; follow(e);
    });
    on(input,'pointermove', e => { if (pointer === e.pointerId) follow(e); });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      on(input,type,e=>{if (pointer === e.pointerId) release();});
    }
    on(input,'contextmenu', e => e.preventDefault());
    on(input,'blur',()=>{ dial.classList.remove('rt-pointing'); release(); });
    on(window,'blur',release);
    on(document,'visibilitychange',()=>{if(document.hidden)release();});
    on(input,'input', () => { if (pointer == null) steer('arrows',+input.value/100); });
    on(input,'keydown', e => {
      dial.classList.remove('rt-pointing');
      const direction={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
      if(direction) {
        e.preventDefault();
        if(!e.repeat){
          axis=direction;
          steer('arrows',(mode==='arrows'?aim:x)+.085*axis);
        }
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        // A single assisted step, not a way to lock on to the moving gate.
        if (!e.repeat) {axis=0;steer('key',mark);}
      }
    });
    on(input,'keyup', e => {
      if(e.key.startsWith('Arrow'))axis=0;
      if(mode==='key' && (e.key==='Enter'||e.key===' '))release();
    });
    // Let keyboard players start immediately instead of closing the dialog.
    if (!touch) {
      dial.classList.add('rt-pointing');
      input.focus({preventScroll:true});
    }
    function roll(dt) {
      if(mode==='arrows'&&axis)aim=clamp(aim+axis*1.12*dt,-1,1);
      if (mode === 'free') {
        // With no hand or phone supporting it, the ball rolls down a slight grade.
        speed += (-.92 - 1.44*speed)*dt;
      } else {
        const hand = mode !== 'tilt' && mode !== 'idle';
        const k = hand ? 145 : mode === 'tilt' ? 48 : 4;
        const drag = hand ? 17 : mode === 'tilt' ? 9.5 : 2.8;
        const target = mode === 'idle' ? -.65 : aim;
        speed += (k*(target-x) - drag*speed)*dt;
      }
      x += speed*dt;
      if (Math.abs(x)>1) {
        x = Math.sign(x);
        speed = Math.abs(speed)<.05 ? 0 : -speed*.38;
      }
      // The gate travels freely before first contact. On a miss it coasts
      // to a gentle hover until caught again. Parking the ball in one spot
      // cannot bank seconds on every return sweep.
      const engaged=mode!=='free'&&mode!=='idle';
      onMark=engaged&&Math.abs(x-mark)<=zone;
      if(onMark)held=Math.min(duration,held+dt);
      const advance=onMark ? 1 : (held>0||reduced ? 0 : .78);
      pace+=(advance-pace)*(1-Math.exp(-dt*(onMark?5.8:7)));
      phase+=dt*pace*(reduced ? .87 : 1.13);
      drift+=dt*1.92;
      mark=amplitude*Math.sin(phase)+(reduced?0:.039*Math.sin(drift));
    }
    function tick(dt) {
      // Short substeps keep the same response on 30, 60 and 120 Hz displays.
      for (let left = dt; left > 0 && held < duration; left -= 1/120) roll(Math.min(left,1/120));
      if (first && !reduced && mode==='idle' && demoTime<3.6) {
        demoTime+=dt;
        const weight=ease((demoTime-.38)/1.03)*ease((3.6-demoTime)/.7);
        const shown=-.65+weight*(mark+.65);
        speed=dt ? (shown-x)/dt : 0;
        x=shown;
        guide.style.setProperty('--tilt', (x*29).toFixed(2)+'deg');
        guide.style.setProperty('--shift', (x*30).toFixed(2)+'%');
        dial.classList.toggle('rt-preview',weight>.92);
      }
      if (held === duration) {
        tiltMode.stop(); input.disabled = true;
        if (toggle) toggle.disabled = true;
        x=mark; speed=0;
      }
      target.style.left=(50+mark*50).toFixed(2)+'%';
      ball.style.left = (50 + x*50).toFixed(2)+'%';
      if(!reduced){
        ball.style.setProperty('--tail',Math.min(1,Math.abs(speed)*.67).toFixed(2));
        ball.style.setProperty('--direction',speed<0?-1:1);
      }
      dial.classList.toggle('rt-caught',onMark);
      if(mode==='arrows'&&axis)input.value=Math.round(aim*20)*5;
      const hint=onMark?'Шарик в рамке':mark>x?'Рамка справа':'Рамка слева';
      if(hint!==lastHint){input.setAttribute('aria-valuetext',hint);lastHint=hint;}
      timer.classList.toggle('rt-paused', !onMark && held>0);
      const tenth = Math.floor(held*10);
      if (tenth !== elapsed && mode!=='idle') {
        elapsed = tenth;
        timeText.textContent = (elapsed/10).toFixed(1).replace('.',',');
        timer.setAttribute('aria-valuenow',String(elapsed/10));
      }
      arc.style.strokeDashoffset = 1 - held/duration;
    }
    return {
      tick,
      get x() { return x; },
      get fraction() { return held/duration; },
      get done() { return held === duration; },
      get moving() {
        if (!reduced||held>0||axis) return true;
        if (mode === 'idle') return Math.abs(x+.65)+Math.abs(speed)>.001;
        if (mode === 'free') return x>-1 || Math.abs(speed)>.001;
        return Math.abs(x-mark)<=zone || Math.abs(speed)>.001 || Math.abs(x-clamp(aim,-1,1))>.001;
      }
    };
  }
  function playbackStatus(rt) {
    const wave = [6,12,23,14,9,18,8].map((h,i) => '<i style="--wave:'+h+'px;--offset:-'+i*.24+'s"></i>').join('');
    const title = rt.muted ? 'Пластинка крутится' : 'Пластинка играет';
    const copy = rt.muted ? 'Игла опустилась на дорожку. Звук выключен' : 'Игла опустилась на дорожку. Можно вернуться к чтению';
    const status = (rt.muted ? '' : '<span aria-hidden="true" class="rt-signal">' + wave + '</span>') + '33⅓ об/мин';
    if (!rt.completed) {
      try { sessionStorage.setItem('rat-record-guide-1','seen'); } catch {}
      rt.complete(title,copy,status);
    }
    else {
      rt.intro(title,copy);
      rt.controls.querySelector('.rt-finished').innerHTML = status;
    }
  }

  function vinyl(rt) {
    const { reduced } = rt;
    const accent=rt.volume===3?'#ffad72':LIME;
    rt.root.style.setProperty('--accent',accent);
    const dial = balance(rt);
    const disc=rt.layer(c=>platter(c,accent)), light=rt.layer(sheen);
    let cue=0, angle=0, rotation=-.147;
    return (c, dt, elapsed) => {
      if (!dial.done) dial.tick(dt);
      const aligned = dial.done;
      if (aligned) cue += dt;
      const speed=reduced?0:ease(cue/.78);
      angle=(angle+dt*speed*TAU*(100/3)/60)%TAU;
      const down=reduced?+aligned:ease((cue-.74)/.32);
      const progress = dial.fraction;
      // The arm floats above the rim during alignment, lowers after spin-up
      // and then advances slowly across the playing surface.
      const sweep=.062*Math.sin(elapsed*2.75)*Math.sin(progress*Math.PI);
      const aim=aligned ? .092+.254*clamp((cue-1.06)/90) :
        -.147+.122*progress+sweep+.11*(.65-Math.abs(dial.x));
      rotation += (aim-rotation) * (reduced ? 1 : 1 - Math.exp(-dt*7));
      drawLayer(c,disc);
      c.save();
      c.translate(171,180);
      c.rotate(angle+(reduced?0:dial.x*.16));
      c.translate(-171,-180);
      drawLayer(c,light);
      c.restore();
      c.save();
      c.translate(171,180);
      c.setLineDash([3.5,3.5]);
      circle(c,0,0,153,null,accent+'82',1);
      if(progress>0&&speed<1){
        c.globalAlpha=1-speed;
        c.beginPath();c.arc(0,0,153,-TAU/4,TAU*(progress-.25));
        c.strokeStyle=accent;c.lineWidth=1.7;c.stroke();
        c.globalAlpha=1;
      }
      if(progress>0) {
        c.rotate(TAU*(progress-.25)+angle);
        c.globalCompositeOperation='screen';
        const tail=reduced?0:.19+.32*speed;
        if(tail){
          for(let i=12;i>0;i--){
            const t=i/12, a=tail*t;
            c.globalAlpha=.34*(1-t);
            glow(c,153*Math.cos(a),-153*Math.sin(a),11+t*13,accent+'fb',accent+'72');
          }
          c.globalAlpha=1;
        }
        glow(c,153,0,19,accent+'ed',accent+'3d');
        circle(c,153,0,3.6,'#fff');
      }
      c.restore();
      arm(c,rotation,down,accent);
      if (down===1 && !rt.completed) playbackStatus(rt);
      return aligned ? !reduced : dial.moving || Math.abs(aim-rotation)>.0005;
    };
  }

  // 02. Two separate actions share the same night sky. A web page cannot
  // inspect the Clock app, so returning can only offer a manual confirmation.
  const dayMinutes = 24 * 60;
  const wrapTime = minutes => (Math.round(minutes) % dayMinutes + dayMinutes) % dayMinutes;
  const pair = n => String(n).padStart(2,'0');
  const clockTime = minutes => pair(Math.floor(wrapTime(minutes)/60)) + ':' + pair(wrapTime(minutes)%60);

  function sky(c, elapsed, dawn, shade) {
    const drift = Math.sin(elapsed*.58);
    function haze(x,y,rx,ry,color) {
      c.save(); c.translate(x,y); c.scale(rx,ry);
      const g = c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,color); g.addColorStop(.38,color+'89'); g.addColorStop(1,color+'00');
      rect(c,-1,-1,2,2,g); c.restore();
    }
    c.globalCompositeOperation='screen';
    c.globalAlpha = (1-shade*.62)*(1-.73*dawn);
    haze(146+24*drift,146,153,142,'#2d20b0');
    haze(230-18*drift,188,144,122,'#633eb6');
    haze(137,212+drift*12,114,64,'#94539c');
    haze(190+18*drift,254,144,61,'#ffa17b');
    c.globalAlpha = dawn;
    haze(114,180,136,135,'#813caa');
    haze(211+12*drift,174,157,120,'#e47382');
    haze(190,230,173,104,'#ffb879');
    haze(163,252+drift*8,90,54,'#ffcd97');
  }

  function sleep(rt) {
    const lamp=rt.volume===2, {root,reduced}=rt;
    root.dataset.sleep=lamp?'lamp':'device';
    let sleeping=false, elapsed=0;
    function begin() {
      if(sleeping||!rt.alive)return;
      sleeping=true;
      root.dataset.alarm='sleep';
      rt.controls.replaceChildren();
      rt.intro('Спокойной ночи','');
      rt.schedule();
    }
    const entry=lamp ? lampEntry(rt,begin) : alarmEntry(rt,begin);
    return (c,dt,time) => {
      if(!sleeping)entry.tick?.(dt);
      if(sleeping&&!rt.completed)elapsed+=dt;
      const f=clamp(elapsed/(reduced ? .5 : 3.3));
      const dawn=reduced ? +(f===1) : ease((f-.15)/.85);
      sky(c,reduced?0:time,dawn,sleeping?1-dawn:entry.shade||0);
      entry.paint?.(dawn);
      if(f===1&&!rt.completed) {
        root.dataset.alarm='morning';
        const status=lamp?'Рассвет в горах':'Ваше время подъёма';
        rt.complete('Доброе утро','',GLYPH.sun+typeset(status));
      }
      return !reduced||entry.animating||(sleeping&&!rt.completed);
    };
  }

  function alarmEntry(rt,begin) {
    const { intro, controls, on, root } = rt;
    const scene = root.querySelector('.rt-scene');
    scene.insertAdjacentHTML('beforeend',
      '<div class="rt-clock" role="group" aria-label="Время из приложения «Часы»">' +
      '<input class="rt-hours" type="text" inputmode="numeric" enterkeyhint="next" autocomplete="off" maxlength="2" value="07" aria-label="Часы">' +
      '<span aria-hidden="true">:</span>' +
      '<input class="rt-minutes" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" maxlength="2" value="30" aria-label="Минуты"></div>' +
      '<div class="rt-ruler" role="slider" aria-label="Время пробуждения" aria-valuemin="0" aria-valuemax="1439" tabindex="0">' +
      '<div class="rt-ticks" aria-hidden="true"></div></div>');
    controls.innerHTML = '<button class="rt-primary rt-set" type="button"><span>Будильник уже стоит</span></button>';
    const get = name => root.querySelector('.rt-'+name);
    const hours = get('hours'), mins = get('minutes'), ruler = get('ruler'), ticks = get('ticks');
    const set = get('set');
    const labels = [];
    for (let i=-3;i<=3;i++) {
      const hour = document.createElement('span');
      hour.style.left=(i+3)*100/6+'%'; ticks.append(hour); labels.push(hour);
    }
    let chosenByReader=false, confirming=false, chosen=7*60+30, shown=-1, drag, away=false, locked=false;
    root.dataset.alarm='pick';
    intro('Перед сном','Откройте «Часы» на телефоне. Поставьте будильник и вернитесь в книгу');

    function display(minutes, preserve) {
      const m = wrapTime(minutes);
      if (shown===m && !preserve) return;
      shown=m;
      const h=Math.floor(m/60);
      if (preserve!==hours) hours.value=pair(h);
      if (preserve!==mins) mins.value=pair(m%60);
      ruler.setAttribute('aria-valuenow',String(m));
      ruler.setAttribute('aria-valuetext',clockTime(m));
      ticks.style.transform='translate3d('+(-(m%60)/60*100/6)+'%,0,0)';
      labels.forEach((node,i)=>{
        const value=pair((h+i+21)%24);
        if (node.textContent!==value) node.textContent=value;
      });
      if (confirming) set.firstElementChild.textContent=typeset('Подтвердить '+clockTime(chosen));
    }
    function choose(minutes, preserve) {
      if (locked) return;
      chosenByReader=true;set.disabled=false;
      chosen=wrapTime(minutes); display(chosen,preserve);
    }
    function confirmTime() {
      if(locked||confirming)return;
      confirming=true;
      root.dataset.alarm='confirm';
      set.disabled=!chosenByReader;
      intro('Время подъёма','Введите время из «Часов» или сдвиньте шкалу. Книга не видит ваши будильники');
      display(chosen,true);
    }
    function finish() {
      if(!chosenByReader||locked)return;
      locked=true;
      display(chosen,true);
      ruler.tabIndex=-1;
      ruler.setAttribute('aria-disabled','true');
      hours.readOnly=mins.readOnly=true;
      hours.tabIndex=mins.tabIndex=-1;
      begin();
    }
    // A return event cannot tell us which app the reader used. The button also
    // works when Clock is on a different device and this tab never loses focus.
    on(document,'visibilitychange',()=>{
      if(document.hidden)away=true;
      else if(away){away=false;confirmTime();}
    });
    on(window,'pageshow',e=>{if(e.persisted)confirmTime();});
    on(set,'click',()=>confirming?finish():confirmTime());
    for(const field of [hours,mins]) {
      const unit=field===hours?60:1;
      on(field,'focus',()=>{ if (!locked) field.select(); });
      on(field,'click',()=>{ if (!locked) field.select(); });
      on(field,'input',()=>{
        if (locked) return;
        field.value=field.value.replace(/[^0-9]/g,'').slice(0,2);
        if (!field.value) return;
        const n=Math.min(Number(field.value),field===hours?23:59);
        choose(field===hours ? n*60+chosen%60 : Math.floor(chosen/60)*60+n,field);
        if (field.value.length===2) {
          field.value=pair(n);
          if(field===hours) mins.focus({preventScroll:true});
        }
      });
      on(field,'blur',()=>{if(!locked) display(chosen,true);});
      on(field,'keydown',e=>{
        if(locked) return;
        if(e.key==='Enter') {e.preventDefault(); (field===hours?mins:set).focus({preventScroll:true});}
        if(['ArrowUp','ArrowDown'].includes(e.key)) {
          e.preventDefault(); choose(chosen+(e.key==='ArrowUp'?unit:-unit)); field.select();
        }
      });
    }
    on(ruler,'keydown',e=>{
      const offsets={ArrowRight:5,ArrowLeft:-5,ArrowUp:1,ArrowDown:-1,PageDown:-60,PageUp:60,Home:-chosen,End:1439-chosen};
      if(locked) return;
      if(e.key==='Enter') {e.preventDefault();set.focus({preventScroll:true});}
      if(!Object.hasOwn(offsets,e.key)) return;
      e.preventDefault(); choose(chosen+offsets[e.key]);
    });
    on(ruler,'pointerdown',e=>{
      if(locked||!e.isPrimary||e.button!==0) return;
      const box=ruler.getBoundingClientRect();
      drag={id:e.pointerId,x:e.clientX,center:box.left+box.width/2,pxPerStep:box.width/36,start:chosen};
      ruler.setPointerCapture(e.pointerId);
      ruler.classList.add('rt-dragging');
    });
    on(ruler,'pointermove',e=>{
      if(!drag||drag.id!==e.pointerId) return;
      const dx=drag.x-e.clientX;
      if(Math.abs(dx)>3) drag.moved=true;
      if(drag.moved) choose(drag.start+5*Math.round(dx/drag.pxPerStep));
    });
    on(ruler,'pointerup',e=>{
      if(!drag||drag.id!==e.pointerId) return;
      if(!drag.moved) choose(drag.start+5*Math.round((e.clientX-drag.center)/drag.pxPerStep));
    });
    on(ruler,'lostpointercapture',()=>{drag=null;ruler.classList.remove('rt-dragging');});
    on(ruler,'wheel',e=>{
      if (locked) return;
      e.preventDefault(); choose(chosen+5*Math.sign(e.deltaY||e.deltaX));
    });
    display(chosen);
    return {};
  }

  // The narrator reads Sherlock Holmes by a dim lamp before falling asleep.
  // Camera frames are never displayed or stored. Only a confirmed torch state
  // starts the phone path. The screen path is always an explicit choice.
  function lampEntry(rt,begin) {
    const {root,controls,intro,on,schedule}=rt;
    const orb=document.createElement('span');
    orb.className='rt-orb';
    orb.setAttribute('aria-hidden','true');
    root.querySelector('.rt-scene').append(orb);
    const canAsk=window.isSecureContext&&typeof navigator.mediaDevices?.getUserMedia==='function';
    controls.innerHTML=
      '<button class="rt-primary rt-lamp" type="button">'+GLYPH.torch+'<span>Включить фонарик</span></button>'+
      '<button class="rt-option rt-screen" type="button">'+GLYPH.sun+'<span>Свет на экране</span></button>'+
      '<label class="rt-dimmer" hidden><span>Яркость лампы</span><output>0%</output><input class="rt-lux" type="range" min="0" max="100" step="1" value="0" aria-label="Яркость лампы на экране"></label>'+
      '<button class="rt-primary rt-lights-out" type="button" hidden><span>Отменить</span></button>';
    const [phone,screen,dimmer,off]=controls.children;
    const lux=dimmer.querySelector('input'),percent=dimmer.querySelector('output');
    let ticket=0,stream=null,checkTimer,offTimer,guard;
    const stop=media=>{
      for(const track of media?.getTracks()||[]){
        try{
          if(track.getSettings?.()?.torch===true){
            track.applyConstraints({advanced:[{torch:false}]}).catch(()=>{});
          }
        }catch{}
        track.stop();
      }
    };
    function release(){
      ticket++;
      clearTimeout(checkTimer);clearTimeout(guard);clearTimeout(offTimer);
      const media=stream;stream=null;stop(media)
    }
    function idle(note=''){
      release();
      if(!rt.alive||rt.completed||['sleep','morning'].includes(root.dataset.alarm))return;
      root.dataset.alarm='wait';
      dimmer.hidden=true;lux.value=0;percent.textContent='0%';root.style.removeProperty('--lamp');
      phone.hidden=!canAsk;phone.disabled=false;off.hidden=true;screen.hidden=false;
      phone.querySelector('span').textContent=note?'Попробовать снова':'Включить фонарик';
      screen.className=canAsk&&!note?'rt-option rt-screen':'rt-primary rt-screen';
      phone.className=note?'rt-option rt-lamp':'rt-primary rt-lamp';
      intro('Книга под торшером',note||(canAsk?
        'Включите фонарик на три секунды. Для вспышки нужен доступ к камере':
        'Фонарик телефона недоступен. Зажгите свет на экране'));
      schedule()
    }
    const lit=()=>root.dataset.alarm==='phone'||root.dataset.alarm==='screen';
    const confirmed=track=>{
      try{return !!track&&track.readyState!=='ended'&&track.getSettings?.()?.torch===true}
      catch{return false}
    };
    function extinguish(){
      if(!rt.alive||!lit())return;
      if(document.hidden)return idle();
      if(stream&&!confirmed(stream.getVideoTracks()[0]))return idle('Фонарик погас. Можно включить свет на экране');
      release();begin(false)
    }
    function read(source){
      clearTimeout(guard);clearTimeout(checkTimer);
      root.dataset.alarm=source;
      phone.hidden=screen.hidden=dimmer.hidden=true;off.hidden=false;
      intro(source==='phone'?'Фонарик включён':'Свет на экране','На раскрытые «Записки о Шерлоке Холмсе» падает тёплый свет');
      offTimer=setTimeout(extinguish,3000);
      schedule()
    }
    on(phone,'click',async()=>{
      if(!canAsk||document.hidden||root.dataset.alarm!=='wait')return;
      const id=++ticket;
      const stale=()=>id!==ticket||!rt.alive||document.hidden;
      root.dataset.alarm='pending';
      phone.disabled=true;phone.querySelector('span').textContent='Включаем фонарик…';
      intro('Книга под торшером','Разрешите доступ к камере или выберите свет на экране');
      const unavailable=()=>{if(!stale())idle('Вспышка недоступна. Зажгите свет на экране')};
      try{
        const media=await navigator.mediaDevices.getUserMedia({
          audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:320},height:{ideal:240}}
        });
        if(stale()){stop(media);return}
        stream=media;
        const track=media.getVideoTracks()[0];
        const support=track?.getCapabilities?.()?.torch;
        if(!(support===true||Array.isArray(support)&&support.includes(true)))return unavailable();
        on(track,'ended',unavailable);
        guard=setTimeout(unavailable,2400);
        await track.applyConstraints({advanced:[{torch:true}]});
        // Some devices update getSettings one frame after applying constraints.
        const verify=tries=>{
          if(stale())return;
          if(confirmed(track))return read('phone');
          if(!tries)return unavailable();
          checkTimer=setTimeout(()=>verify(tries-1),90)
        };
        verify(4)
      }catch(error){
        if(!stale())idle(error?.name==='NotAllowedError'||error?.name==='SecurityError'?
          'Нет доступа к камере. Включите свет на экране':'Не удалось включить фонарик. Выберите свет на экране')
      }
    });
    on(screen,'click',()=>{
      if(document.hidden||!['wait','pending'].includes(root.dataset.alarm))return;
      release();
      root.dataset.alarm='dimmer';phone.hidden=screen.hidden=true;dimmer.hidden=off.hidden=false;
      root.style.setProperty('--lamp','0');
      intro('Свет на экране','Сдвиньте ползунок вправо до конца, чтобы осветить страницы');
      lux.focus({preventScroll:true});
    });
    on(lux,'input',()=>{
      if(document.hidden||root.dataset.alarm!=='dimmer')return;
      root.style.setProperty('--lamp',String(+lux.value/100));
      percent.textContent=lux.value+'%';
      if(+lux.value===100)read('screen')
    });
    on(off,'click',()=>idle());
    on(document,'visibilitychange',()=>{if(document.hidden)idle()});
    on(window,'pagehide',()=>idle());
    on(document,'freeze',()=>idle());
    rt.after(release);idle();
    return {
      paint(dawn){
        const position=(74+80*dawn).toFixed(1)+'%';
        if(orb.style.getPropertyValue('--cutout')!==position)orb.style.setProperty('--cutout',position)
      }
    }
  }

  // 03. The chimes in the dark room. The aperture reveals the pendulum first.
  function light(rt) {
    const { intro, controls, canvas, on, schedule, reduced } = rt;
    const mark={x:183,y:258};
    const still=new Image();
    const grainSeed=random(982);
    const dust=rt.layer(c=>{
      for(let i=0;i<64000;i++){
        c.fillStyle=i&1?'#e7eaff33':'#16062442';
        c.fillRect(grainSeed()*360,grainSeed()*360,.4+grainSeed(),.43+grainSeed())
      }
    });
    function exposure(c,lit){
      rect(c,0,0,360,360,'#0b081b');
      if(!still.naturalWidth)return;
      // The photo stays in its native aspect. Print stock shows through cyan
      // and red shadows, and a second exposure softens the highlights.
      c.save();c.beginPath();c.roundRect(75,5,210,346,28);c.clip();
      const draw=(dx,dy)=>c.drawImage(still,66+dx,-7+dy,228,228*still.naturalHeight/still.naturalWidth);
      c.filter='grayscale(1) contrast(1.65) brightness(.98) blur('+(lit?.58:4.7)*rt.detail+'px)';
      draw(0,0);
      c.globalCompositeOperation='multiply';
      const tint=linear(c,84,290,295,54,[0,'#6162ff'],[.25,'#fe4677'],[.56,'#ffa462'],[.86,'#fcfff5'],[1,'#52d3ff']);
      rect(c,0,0,360,360,tint);
      c.globalCompositeOperation='screen';
      c.filter='blur('+(lit?6:15)*rt.detail+'px)';c.globalAlpha=.63;
      draw(-5,5);
      c.restore();
      const vignette=c.createRadialGradient(180,164,50,180,171,166);
      vignette.addColorStop(0,'#0b081b00');vignette.addColorStop(.64,'#0b081b3d');vignette.addColorStop(1,'#0b081b');
      rect(c,0,0,360,360,vignette);
      const shade=linear(c,74,0,286,0,[0,'#0b081b'],[.11,'#0b081b8c'],[.25,'#0b081b00'],[.75,'#0b081b00'],[.89,'#0b081b8c'],[1,'#0b081b']);
      rect(c,74,0,212,360,shade);
      // The photograph reads 11:05. Rebuild the dial at the time in the book.
      c.save();c.translate(183,137);
      const brass=linear(c,-34,-35,31,37,[0,'#5b3731'],[.27,'#f8deb4'],[.63,'#7c4c30'],[1,'#ffdea2']);
      const enamel=gradient(c.createRadialGradient(-5,-5,2,0,0,40),[
        [0,'#e5c595'],[.72,'#e1ba7d'],[.9,'#cc9f66'],[1,'#885b3b']
      ]);
      circle(c,0,0,42,brass,'#261724',1.1);
      circle(c,0,0,39.7,enamel,'#472d26',.8);
      c.font='bold 10px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
      for(let i=0;i<60;i++){
        const a=i/60*TAU,dx=Math.sin(a),dy=-Math.cos(a),r=i%5?36:34;
        poly(c,[r*dx,r*dy,37.7*dx,37.7*dy],null,'#472d26',i%5?.44:.97);
        if(i%5===0){c.fillStyle='#341920';c.fillText(String(i/5||12),dx*28,dy*28+.5)}
      }
      c.lineCap='round';
      for(const [a,r,w] of [[Math.PI,32,1.53],[Math.PI*17/12,20,2.5]]){
        const dx=Math.sin(a),dy=-Math.cos(a);
        poly(c,[-dx*4,-dy*4,dx*r,dy*r],null,'#1c1120',w)
      }
      circle(c,0,0,2.7,'#3b1b25');
      circle(c,0,0,1.25,'#dbad63');
      c.restore();
      if(!lit)rect(c,0,0,360,360,'#0b081be2');
    }
    let night=rt.layer(c=>exposure(c,false)),bright=rt.layer(c=>exposure(c,true));
    still.onload=()=>{if(!rt.alive)return;night=rt.layer(c=>exposure(c,false));bright=rt.layer(c=>exposure(c,true));schedule()};
    still.src='assets/plates/clock.jpg';
    // Offscreen thermal separations of the digits. The afterglow rolls
    // through the face like a shutter between two successive readings.
    function numbers(time){
      return rt.layer(c=>{
        c.font='550 103px Onest, sans-serif';c.textBaseline='middle';c.textAlign='center';
        for(const [col,dx,dy,b] of [['#f73742',-9,11,13],['#ff8853',-6,5,6],['#f5ffc2',-2,1,3.8],['#69efef',1,-1,2.4],['#9859ec',2,-1,1.5],['#3b1b8c',3,-3,.82]]){
          c.filter='blur('+b*rt.detail+'px)';c.fillStyle=col;c.fillText(time,181+dx,184+dy,278)
        }
      })
    }
    const before=numbers('20:30'),after=numbers('21:00');
    const instruction='Направьте луч на маятник под циферблатом и задержите его на мгновение';
    const canTryTorch = window.isSecureContext && !!navigator.mediaDevices?.getUserMedia &&
      (navigator.maxTouchPoints > 0 || navigator.mediaDevices.getSupportedConstraints?.().torch);
    const device = canTryTorch?'Для фонарика нужен доступ к камере. Изображение не записывается':
      'Здесь доступен экранный фонарик. Включите свет, чтобы разглядеть часы у камина';
    controls.innerHTML =
      '<button class="rt-primary rt-torch" type="button">'+GLYPH.torch+'<span>Включить фонарик</span></button>'+
      '<button class="rt-option rt-screen" type="button">Экранный луч без камеры</button>'+
      '<div class="rt-devices"><button class="rt-option rt-power" type="button">'+GLYPH.torch+'Выключить</button>'+
      '<button class="rt-option rt-help" type="button">Подсказка</button></div>';
    const [torch,screen,buttons]=controls.children;
    const [power,help]=buttons.children;
    const label=torch.querySelector('span');
    const active=()=>mode==='phone'||mode==='screen';
    canvas.classList.add('rt-beam');
    canvas.setAttribute('role','button');
    canvas.setAttribute('aria-label','Перемещайте луч стрелками. Чтобы подсветить маятник, нажмите Enter');
    let level,toggle,stream,ticket=0,mode='idle',verify,timeout;
    let x=183,y=137,targetX=x,targetY=y,advance=0,wake=0,hold=0;
    let found=false,hint=false,selected=false,aimed=false;
    if(canTilt()){
      toggle=document.createElement('button');toggle.type='button';toggle.className='rt-option rt-tilt';
      toggle.innerHTML=GLYPH.tilt+'Наклон';buttons.append(toggle)
    }
    const tiltMode=tiltControl(rt,toggle,{
      reset:()=>intro('Часы у камина',instruction),
      denied:()=>intro('Часы у камина','Наклон недоступен. Подсветите маятник пальцем'),
      ready(){
        level=null;
        intro('Часы у камина','Слегка наклоните телефон и направьте свет на маятник')
      },
      sense(a,b){
        if(!level)level={a,b,x:targetX,y:targetY};
        move(level.x+(a-level.a)*7,level.y+(b-level.b)*7)
      }
    });
    function phase(next){
      mode=rt.root.dataset.beam=next;
      const lit=active(),pending=next==='pending';
      torch.hidden=found||lit;
      torch.disabled=pending;
      label.textContent=pending?'Включаем фонарик…':canTryTorch?'Включить фонарик':'Включить экранный луч';
      screen.hidden=found||lit||!canTryTorch;
      buttons.hidden=!lit;
      canvas.tabIndex=lit?0:-1;
      canvas.setAttribute('aria-hidden',String(!lit));
      schedule()
    }
    // Never attach camera frames to the document. Stop the stream even if a
    // pending request resolves after the user has left, or selected screen light.
    function stop(media){
      for(const track of media?.getTracks()||[]){
        try{if(track.getSettings?.()?.torch===true)track.applyConstraints({advanced:[{torch:false}]}).catch(()=>{})}catch{}
        track.stop()
      }
    }
    function off(){
      ticket++;clearTimeout(verify);clearTimeout(timeout);
      stop(stream);stream=null;
      tiltMode.stop();selected=false
    }
    function idle(){
      off();
      if(found||!rt.alive)return;
      wake=hold=0;hint=aimed=false;
      x=targetX=183;y=targetY=137;
      help.textContent='Подсказка';
      phase('idle');intro('В темноте',device)
    }
    function illuminate(title,description){
      if(found||!rt.alive||document.hidden)return;
      phase(stream?'phone':'screen');
      intro(title,description);
      if(!navigator.maxTouchPoints)canvas.focus({preventScroll:true})
    }
    function fallback(denied=false){
      off();
      illuminate('Экранный фонарик',denied?'Нет доступа к камере. Ведите луч по экрану и подсветите маятник':
        'Вспышка недоступна. Ведите луч по экрану и подсветите маятник')
    }
    on(torch,'click',async()=>{
      if(mode!=='idle'||document.hidden)return;
      if(!canTryTorch){illuminate('Экранный фонарик',instruction);return}
      phase('pending');
      intro('Фонарик телефона','Разрешите доступ к камере или выберите экранный луч');
      const id=++ticket;
      const stale=()=>id!==ticket||!rt.alive||document.hidden||found;
      try{
        const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:320},height:{ideal:240}},audio:false});
        if(stale()){stop(media);return}
        stream=media;
        const track=media.getVideoTracks()[0];
        const torch=track?.getCapabilities?.()?.torch;
        if(!(torch===true||Array.isArray(torch)&&torch.includes(true)))throw new Error('No torch');
        timeout=setTimeout(()=>{if(!stale())fallback()},2400);
        on(track,'ended',()=>{if(!stale())fallback()});
        await track.applyConstraints({advanced:[{torch:true}]});
        function checkTorch(tries){
          if(stale())return;
          let lit=false;
          try{lit=track.readyState!=='ended'&&track.getSettings?.()?.torch===true}catch{}
          if(lit){clearTimeout(timeout);illuminate('Фонарик включён',instruction)}
          else if(tries)verify=setTimeout(()=>checkTorch(tries-1),90);
          else fallback()
        }
        checkTorch(4)
      }catch(error){
        if(!stale())fallback(error.name==='NotAllowedError'||error.name==='SecurityError')
      }
    });
    on(screen,'click',()=>{off();illuminate('Экранный фонарик',instruction)});
    on(power,'click',idle);
    on(document,'visibilitychange',()=>{if(document.hidden)idle()});
    on(window,'pagehide',idle);
    on(document,'freeze',idle);
    rt.after(off);
    idle();

    function move(a,b){
      if(!active())return;
      const k=Math.max(1,Math.hypot(a-180,b-180)/146);
      targetX=(a-180)/k+180;targetY=(b-180)/k+180;aimed=true;
      schedule()
    }
    function manual(){
      if(!tiltMode.active)return;
      tiltMode.stop();intro('Часы у камина',instruction)
    }
    function point(e){
      const bounds=canvas.getBoundingClientRect();
      move((e.clientX-bounds.left)*SIZE/bounds.width,(e.clientY-bounds.top)*SIZE/bounds.height)
    }
    on(canvas,'pointerdown',e=>{
      if(!active()||!e.isPrimary||e.button!==0)return;
      manual();canvas.setPointerCapture(e.pointerId);selected=true;point(e)
    });
    on(canvas,'pointermove',e=>{
      if(active()&&!tiltMode.active&&e.isPrimary&&(selected||e.pointerType==='mouse'))point(e)
    });
    on(canvas,'lostpointercapture',()=>{selected=false});
    on(canvas,'keydown',e=>{
      if(!active())return;
      if(e.key.startsWith('Arrow')||e.key==='Enter'||e.key===' ')manual();
      switch(e.key){
        case 'ArrowLeft': move(targetX-14,targetY);break;
        case 'ArrowRight': move(targetX+14,targetY);break;
        case 'ArrowUp': move(targetX,targetY-14);break;
        case 'ArrowDown': move(targetX,targetY+14);break;
        case 'Enter':
        case ' ': move(mark.x,mark.y);break;
        default:return;
      }
      e.stopPropagation();e.preventDefault()
    });
    on(canvas,'click',e=>{if(!e.detail)move(mark.x,mark.y)});
    on(help,'click',()=>{
      manual();hint=true;
      intro('Под циферблатом','Опустите луч ниже и коснитесь золотого диска');
      move(180,198)
    });

    // A pendulum traces the dark; the clock face is only exposed by the beam.
    function darkness(c,t){
      const angle=Math.sin(t*Math.PI)*.43;
      glow(c,180,180,170,'#090618','#15112b');
      const cx=180+128*Math.sin(angle),cy=160+128*Math.cos(angle);
      glow(c,cx,cy,81,'#9b67fa76','#6139cf48');
      c.beginPath();c.arc(180,160,128,Math.PI*.346,Math.PI*.654);c.strokeStyle='#c7b3ff4a';c.lineWidth=.85;c.stroke();
      const f=linear(c,180,160,cx,cy,[0,'#fae2ff00'],[1,'#e3ceff8a']);
      poly(c,[180,160,cx,cy],null,f,.85);
      for(let i=0;i<60;i++){
        const a=i/60*TAU,r=i%5?130:137;
        const dx=Math.cos(a),dy=Math.sin(a);
        poly(c,[180+128*dx,160+128*dy,180+r*dx,160+r*dy],null,i%5?'#baaef861':'#c4b8ff99',.95)
      }
      circle(c,cx,cy,7,'#e9dbff');
      glow(c,cx,cy,27,'#f9e4ffb9','#9b6aff98')
    }
    const aperture=rt.layer(()=>{}),mask=aperture.getContext('2d');
    return (c,dt,time)=>{
      c.save();c.beginPath();c.roundRect(9,8,342,344,52);c.clip();
      if(!active()&&!found){
        rect(c,0,0,360,360,'#0b081b');
        darkness(c,reduced?0:time);
        c.globalAlpha=.35;drawLayer(c,dust);c.restore();
        return !reduced
      }
      drawLayer(c,night);
      wake=reduced?1:clamp(wake+dt/.92);
      const flash=ease(wake/.28),spread=Math.sin(Math.PI*wake)**2;
      if(wake<.35){
        c.save();c.globalAlpha=1-flash;darkness(c,time);c.restore()
      }
      const rate=reduced?1:1-Math.exp(-dt*15);
      x+=(targetX-x)*rate;y+=(targetY-y)*rate;
      const aimedAtDisk=aimed&&Math.hypot(x-mark.x,y-mark.y)<33&&Math.hypot(targetX-mark.x,targetY-mark.y)<34;
      if(!found&&wake>.6)hold=clamp(hold+dt*(aimedAtDisk?2.2:-4));
      if(!found&&aimedAtDisk&&hold>=1){
        found=true;targetX=mark.x;targetY=mark.y;off();phase('chime');
        intro('Половина девятого','В темноте слышен только ход часов')
      }
      if(found)advance+=dt;
      const t=found?(reduced?5:advance):0,open=ease(t/.7),fade=ease((t-1.08)/.65),k=ease((t-2.27)/1.07);
      const r=1+flash*(93+open*216+spread*153);
      c.save();c.globalAlpha=flash*(.24+.38*spread+.38*open);drawLayer(c,bright);c.restore();
      mask.clearRect(0,0,360,360);
      const g=mask.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'white');g.addColorStop(.45,'white');g.addColorStop(.97,'#fff0');
      rect(mask,0,0,360,360,g);mask.globalCompositeOperation='source-in';drawLayer(mask,bright);mask.globalCompositeOperation='source-over';drawLayer(c,aperture);
      c.globalCompositeOperation='screen';
      const sw=reduced?0:Math.sin(time*Math.PI),mx=mark.x+sw*9;
      c.globalAlpha=flash;
      glow(c,mx,mark.y,24,'#ffd9899a','#ff603859');
      if(!found){
        glow(c,x,y,92,'#fcfff92f','#ffc96e43');
        glow(c,x+10,y-8,43,'#42d6ff26','#4e5cf633');
        circle(c,x,y,49,null,'#fff6',.85);
        if(hint||hold){
          circle(c,mark.x,mark.y,23+sw*2,null,'#ffe9b791',.9);
          c.beginPath();c.arc(mark.x,mark.y,26,-Math.PI/2,TAU*hold-Math.PI/2);
          c.strokeStyle='#ffeca3';c.lineWidth=2;c.stroke()
        }
      }
      c.globalAlpha=1;c.globalCompositeOperation='source-over';
      rect(c,0,0,360,360,'rgba(9,6,16,'+fade*.91+')');
      if(found){
        const trail=Math.sin(Math.PI*k);
        glow(c,120+125*k,180,146,'#6822b482','#23177542');
        for(const [img,f,offset] of [[before,1-k,-k],[after,k,1-k]]){
          if(f<=0)continue;
          c.save();c.globalAlpha=fade*f;
          c.translate(0,180+offset*81);c.transform(1,0,-.18*trail,1+.12*trail,0,0);c.translate(0,-180);
          drawLayer(c,img);c.restore()
        }
      }
      c.globalAlpha=found?.49:.34;drawLayer(c,dust);
      c.restore();
      if(t>=3.42&&!rt.completed)rt.complete('Девять вечера','Последний удар часов затихает',GLYPH.torch+'Часы у камина');
      return !rt.completed&&(!reduced||aimedAtDisk||hold>0)
    };
  }
})();
