/* A live, local check for paper and print. No codes or amounts are read. */
(() => {
  'use strict';
  const svg = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
  const camera = svg('<path d="M3 9a2 2 0 0 1 2-2h2l2-3h6l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="4"/>');
  const album = svg('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3.7 18 5-5 3 3 5.3-6 4 4"/>');
  const stop = svg('<rect x="4" y="4" width="16" height="16" rx="4"/>');
  const back = svg('<path d="M21 12H3m8-8-8 8 8 8"/>');
  const hint = 'Чтобы продолжить чтение, покажите камере любой чек или загрузите его фото';
  const noCamera = 'Камера недоступна\nВыберите снимок чека из галереи';
  const unrecognized = 'Чек не распознан\nСнимите крупнее строки с покупками и ценами';
  const rootMarkup = `
      <div class="sc-layout">
        <div class="sc-head">
          <h2>Счёт у Джея</h2>
          <button type="button" class="sc-close" aria-label="Закрыть сканер">${back}</button>
        </div>
        <div class="sc-stage">
          <div class="sc-ticket" role="img" aria-label="Бар Джея · Том I · ${guideMode?'Эпизод 4':'Глава 10'} · Пиво и сэндвич с мясом и кукурузой">
            <div class="sc-stock"></div>
            <div class="sc-band" aria-hidden="true"></div>
          </div>
          <div class="sc-view" hidden>
            <video playsinline muted autoplay></video>
            <div class="sc-aim" aria-hidden="true"></div>
          </div>
        </div>
        <div class="sc-panel">
          <p class="sc-status" role="status" aria-live="polite">${hint}</p>
          <div class="sc-actions">
            <button type="button" class="sc-camera">${camera}Сканировать камерой</button>
            <button type="button" class="sc-upload">${album}Загрузить фото</button>
            <input type="file" accept="image/*" aria-label="Выбрать снимок чека" hidden>
          </div>
          <small class="sc-privacy">Проверка на устройстве · без сохранения фото</small>
        </div>
      </div>`;

  // Two-colour line art printed on the same perforated slip as the order.
  const ticketPrint = `
      <div class="sc-stamp" lang="ja">ジェイ</div>
      <div class="sc-wordmark">J’S BAR</div>
      <div class="sc-meta"><span>ТОМ I</span><span>${guideMode?'ЭПИЗОД 4':'ГЛАВА 10'}</span></div>
      <svg viewBox="0 0 220 119" class="sc-engraving" fill="none" stroke="currentColor"
        stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <ellipse cx="70" cy="104" rx="45" ry="3" fill="currentColor" stroke="none"/>
        <ellipse cx="142" cy="108" rx="62" ry="3.6" fill="currentColor" stroke="none"/>
        <path d="M37 18q3 19 6 46l3 34q1 7 22 7t21-7l3-34q3-27 6-46z" fill="#efe9d8"/>
        <path d="M41 25q4 23 7 61l.5 6q18 5 38 0q1-19 8-67z" fill="#cf843d" stroke="none"/>
        <path d="M38 31Q68 36 96 31M45 94Q67 100 89 94"/>
        <path d="M39 22C26 20 33 8 44 12C49 1 57 8 60 8C67 0 75 4 78 9Q90 4 94 13C108 12 104 25 95 23Q87 30 80 25Q72 31 66 26Q57 32 52 26Q45 30 39 22Z" fill="#fffbed"/>
        <path d="M40 17q2-3 6-2m17-2q3-4 9-2m9 7q3-3 6-1M58 19l2 1m-8-4 1 1"/>
        <path d="M47 36l5 43m3 8v-2m9-39v1m-4 12v1m9 15v1m16-36-2 17" stroke="#fff9df" stroke-width="3"/>
        <path d="M106 65L154 40L201 62L193 88L151 108L89 89L80 71z" fill="#faf2df"/>
        <path d="M84 79L151 98L197 77M151 98L150 107"/>
        <path d="M81 75q-6 7 5 9q6 4 10-1q6 9 13 3q4 8 13 4q5 9 13 5q9 7 19 2q9 0 15-8q8 2 12-6q9 3 12-5q10-2 6-9L147 77Z" fill="#914c2b"/>
        <path d="M79 70Q74 81 95 77Q97 84 111 82Q116 92 128 86Q141 98 157 89Q170 89 170 81Q181 87 188 76Q207 76 202 63L153 74Z" fill="#d2a43d"/>
        <path d="M79 61L159 35L202 54V65L151 86L80 72Z" fill="#f3d9a8"/>
        <path d="M79 61L157 32Q163 30 170 34L201 50Q207 53 198 56L151 76Z" fill="#fff8e6"/>
        <path d="M151 76V86M99 62L114 56M111 64L146 50M127 65L168 48M142 66L175 53M157 66L178 57" stroke="#af612e"/>
        <path d="M92 93l-11-3m103 12 7-3m10-4 3-2M32 100h3m-8-9 4 2"/>
      </svg>
      <div class="sc-order">
        <div>Пиво</div>
        <div>Сэндвич с мясом<br>и кукурузой</div>
      </div>
      <div class="sc-chapter"><span class="sc-hidden">К ОПЛАТЕ</span><strong>ОПЛАЧЕНО</strong></div>
      <div class="sc-title">Слушай песню ветра</div>
      <div class="sc-bye" lang="ja">ありがとうございました</div>`;

  // A QR finder is a dark/white/dark/white/dark run of 1:1:3:1:1 units.
  // Three differently placed, vertically confirmed finders are enough here.
  // This checks the visual structure only, without decoding the content.
  function hasCode(gray,w,h,threshold) {
    const centers=[];
    const match = (a,b,c,d,e) => {
      const unit=(a+b+c+d+e)/7;
      return unit>=1 && Math.abs(3*unit-c)<unit &&
        [a,b,d,e].every(v=>Math.abs(unit-v)<unit*.62);
    };
    for(let y=2;y<h-2;y+=2) {
      let last=false, n=0, a=0,b=0,c=0,d=0;
      for(let x=0;x<w;x++){
        const black=gray[y*w+x]<threshold;
        if(black===last){n++;continue;}
        if(!black && a && match(a,b,c,d,n)) {
          const cx=Math.round(x-n-d-c/2);
          const dark=k=>gray[k*w+cx]<threshold;
          let top=y,bottom=y+1;
          while(top>0 && dark(top-1)) top--;
          while(bottom<h && dark(bottom)) bottom++;
          const core=bottom-top, cy=(top+bottom)/2;
          let lo=top,hi=bottom;
          while(top>0 && !dark(top-1)) top--;
          while(bottom<h && !dark(bottom)) bottom++;
          const u=lo-top,v=bottom-hi;
          lo=top;hi=bottom;
          while(top>0 && dark(top-1)) top--;
          while(bottom<h && dark(bottom)) bottom++;
          if (core>.55*c && core<1.6*c && match(lo-top,u,core,v,bottom-hi) &&
              centers.every(p=>Math.hypot(p.x-cx,p.y-cy)>core*2)) {
            centers.push({x:cx,y:cy});
            if (centers.length===3) return true;
          }
        }
        a=b;b=c;c=d;d=n;n=1;last=black;
      }
    }
    return false;
  }

  // Group light, nearly neutral tiles into a paper silhouette. On each
  // candidate look for separate rows of dark strokes, not amounts or words.
  function looksPrinted(rgba,w,h) {
    if (Math.min(w,h)<50) return false;
    const pixels=w*h, gray=new Uint8Array(pixels), histogram=new Uint32Array(256);
    for(let i=0,k=0;i<pixels;i++,k+=4) {
      const v=(77*rgba[k]+150*rgba[k+1]+29*rgba[k+2])>>8;
      gray[i]=v;
      histogram[v]++;
    }
    const percentile=q=>{
      let n=q*pixels;
      for(let i=0;i<256;i++) if((n-=histogram[i])<=0) return i;
      return 255;
    };
    const white=percentile(.94), dark=percentile(.018);
    if(white<85 || white-dark<27) return false;
    const split=white-Math.max(27,(white-dark)*.46);
    // A standalone QR code, a barcode and a page of unbroken prose are
    // insufficient. Require rows of strokes and a repeating price column.
    const code=hasCode(gray,w,h,split);
    const block=6, cols=Math.floor(w/block), rows=Math.floor(h/block);
    const mask=new Uint8Array(cols*rows);
    const threshold=white-Math.min(60,Math.max(26,(white-dark)*.24));
    for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
      let bright=0;
      for(let j=0;j<block;j++) for(let i=0;i<block;i++){
        const pos=(y*block+j)*w+x*block+i,k=4*pos;
        if(gray[pos]>threshold && Math.abs(rgba[k]-rgba[k+2])<84) bright++;
      }
      if(bright>=17) mask[y*cols+x]=1;
    }
    const queue=new Int32Array(mask.length);
    for(let start=0;start<mask.length;start++) {
      if(!mask[start]) continue;
      let minX=cols,minY=rows,maxX=0,maxY=0,head=0,tail=0;
      function push(id) {
        if (mask[id]) { mask[id]=0; queue[tail++]=id; }
      }
      push(start);
      while(head<tail) {
        const pos=queue[head++],x=pos%cols,y=Math.floor(pos/cols);
        minX=Math.min(minX,x);maxX=Math.max(maxX,x);
        minY=Math.min(minY,y);maxY=Math.max(maxY,y);
        if (x>0) push(pos-1);
        if (x+1<cols) push(pos+1);
        push(pos-cols);push(pos+cols);
      }
      if (tail<mask.length*.05 || tail<(maxX-minX+1)*(maxY-minY+1)*.34) continue;
      const left=minX*block,right=(maxX+1)*block,top=minY*block,bottom=(maxY+1)*block;
      const pw=right-left, ph=bottom-top;
      if (Math.min(pw,ph)<40 || Math.max(pw,ph)<78) continue;
      const ink = Math.min(white-25, threshold+4);
      const points=[];
      for(let y=top+3;y<bottom-3;y++) for(let x=left+3;x<right-3;x++){
        const i=y*w+x;
        // Opposite sides of a stroke are bright. An edge of blank paper has only one.
        if (gray[i]>=ink) continue;
        const horizontal=Math.min(gray[i-3],gray[i+3])-gray[i];
        const vertical=Math.min(gray[i-3*w],gray[i+3*w])-gray[i];
        if (Math.max(horizontal,vertical)>23) points.push(x-left,y-top);
      }
      if(points.length<62 || points.length>pw*ph*.49) continue;
      // Use the projection with the clearest rows. Testing every tilt for
      // columns would cut ordinary prose into spurious pairs of price tags.
      let best=-1,receipt=false;
      for(const rotate of [false,true]) {
        const width=rotate?ph:pw,height=rotate?pw:ph;
        if (width>height*1.36) continue;
        for(const slope of [0,.05,-.05,.1,-.1,.16,-.16,.21,-.21,.27,-.27,.34,-.34,.42,-.42]) {
          const pad=Math.ceil(width*Math.abs(slope)),n=height+pad*2+1;
          const hits=new Uint16Array(n), first=new Int16Array(n).fill(width), last=new Int16Array(n);
          const bins=new Uint32Array(n);
          for(let j=0;j<points.length;j+=2){
            const x=points[j+Number(rotate)],y=points[j+Number(!rotate)];
            const row=pad+y+Math.round(x*slope);
            bins[row]|=1<<Math.min(31,Math.floor(32*x/width));
            hits[row]++;first[row]=Math.min(first[row],x);last[row]=Math.max(last[row],x);
          }
          let score=0;
          for(const row of hits)score+=row*row;
          if(score<=best)continue;
          best=score;
          let startRow=-1,endRow=-1,occupied=0,merged=0,rowsHigh=0;
          const prices=[];
          let lines=0;
          function readLine(){
            if(rowsHigh<2)return;
            let gap=0,ink=0,edge=0,left=32,largest=0;
            for(let col=0;col<32;col++){
              if((merged>>>col)&1){
                if(ink>=2&&col>13&&col<31)largest=Math.max(largest,gap);
                edge=col;left=Math.min(left,col);ink++;gap=0;
              }else gap++;
            }
            if(ink>27||ink<5)return;
            lines++;
            if(edge>=19 && edge-left>=12 && largest>=3)prices.push(edge);
          }
          for(let i=0;i<n;i++){
            if(hits[i]<Math.max(4,width*.024) || last[i]-first[i]<width*.17) continue;
            if(startRow===-1) startRow=i;
            if (endRow!==-1 && i-endRow>Math.max(2,height*.008)){
              readLine();merged=rowsHigh=0;
            }
            merged|=bins[i];rowsHigh++;
            endRow=i;occupied++;
          }
          readLine();
          const aligned=prices.some(edge=>prices.filter(x=>Math.abs(x-edge)<=3).length>=2);
          receipt=lines>=4 && occupied>=9 && endRow-startRow>height*.24 &&
            occupied<(endRow-startRow)*.86 && (aligned||(code&&prices.length));
        }
      }
      if(receipt)return true;
    }
    return false;
  }

  // Project contiguous horizontal strips of the printed stock. Only the single
  // original canvas holds a capture. The strips contain the printed artwork.
  function spectrum(element) {
    let raf=0,wrap=null;
    return {
      start(){
        const ticket=element.parentElement,stock=ticket.querySelector('.sc-stock');
        const pass=2540,count=40,slips=[],h=ticket.clientHeight,w=ticket.clientWidth;
        const finish=()=>{wrap?.remove();wrap=null;stock.style.removeProperty('opacity');element.style.opacity='0'};
        wrap=document.createElement('div');
        wrap.className='sc-bend';wrap.ariaHidden='true';
        for(let i=0;i<count;i++){
          const strip=document.createElement('div');
          strip.className='sc-strip';
          const print=document.createElement('div');
          print.className='sc-stock';
          print.innerHTML=ticketPrint+'<div class="sc-exposure"></div>';
          print.style.top=(-i*h/count)+'px';print.style.height=h+'px';
          strip.style.height=(h/count+1)+'px';
          strip.append(print);wrap.append(strip);slips.push(strip);
        }
        ticket.insertBefore(wrap,element);
        // Keep the photo in the stock, clipping its lower edge as the beam moves up.
        const photo=stock.querySelector('.sc-frame');
        if(!photo.hidden){ticket.insertBefore(photo,element);photo.classList.add('sc-capture')}
        stock.style.opacity='0';
        const start=performance.now();
        function draw(now){
          const t=Math.max(0,Math.min(1,(now-start)/pass));
          if(t>=1){if(!photo.hidden){photo.hidden=true;photo.width=photo.height=0}stock.append(photo);finish();return}
          const ease=t*t*(3-2*t);
          const beam=1-1.09*ease;
          const amount=Math.sin(Math.PI*t);
          // Bend towards the viewer as the line passes. Endpoint projection
          // preserves continuity between successive strips of type.
          function sample(y){
            const u=(y-beam)*6,arc=amount*Math.exp(-u*u);
            const z=.114*arc+.043*amount*Math.sin(Math.PI*y);
            const scale=1/(1-z);
            return {y:((y-.5)*scale+.5)*h,x:w*(.016*arc+.034*amount*(y-.5)),scale,shade:arc*u};
          }
          let a=sample(0);
          for(let i=0;i<count;i++){
            // Match both sloping edges at the shared boundary. The last
            // column divides by (1 + g*y), mapping a rectangle to a trapezoid.
            const b=sample((i+1)/count),dh=h/count,k=a.scale/b.scale;
            const x0=a.x+(1-a.scale)*w*.5, x1=b.x+(1-b.scale)*w*.5;
            const strip=slips[i];
            strip.style.transform='matrix3d('+[a.scale,0,0,0,(k*x1-x0)/dh,(k*b.y-a.y)/dh,0,(k-1)/dh,0,0,1,0,x0,a.y,0,1].join(',')+')';
            strip.style.setProperty('--fold-top',Math.max(0,-a.shade*.35));
            strip.style.setProperty('--fold-bottom',Math.max(0,-b.shade*.35));
            a=b;
          }
          const pt=sample(beam);
          if(!photo.hidden)photo.style.clipPath='inset(0 0 '+Math.max(0,100-pt.y/h*100)+'% 0)';
          element.style.transform='translate3d('+pt.x+'px,'+pt.y+'px,0) scaleX('+pt.scale+')';
          element.style.opacity=Math.min(1,(1-t)*6);
          raf=requestAnimationFrame(draw);
        }
        draw(start);
      },
      stop(){cancelAnimationFrame(raf);wrap?.remove()}
    };
  }

  window.mountScan = function mountScan(container,{volume=0,close=()=>{},open=()=>{},reduced=false,backLabel='К чтению'}={}) {
    const root=document.createElement('div');
    root.className='jay-scan';
    root.toggleAttribute('data-static',reduced);
    root.innerHTML=rootMarkup;
    const find=key=>root.querySelector('.sc-'+key);
    find('close').setAttribute('aria-label',backLabel);
    const stock=find('stock'),ticket=find('ticket'),status=find('status'),cam=find('camera');
    const view=find('view'),video=root.querySelector('video'),input=root.querySelector('input');
    const upload=find('upload');
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
    const life=new AbortController();
    let mode='ready',session=0,stream,timer,scanTimer,imageSrc=null;
    stock.innerHTML=ticketPrint+'<canvas class="sc-frame" aria-hidden="true" hidden></canvas><div class="sc-exposure" aria-hidden="true"></div>';
    const frame=find('frame'),band=find('band'),light=spectrum(band);
    function clearFrame(){
      frame.hidden=true;frame.width=frame.height=0;
    }
    // A single, low-resolution frame lives only in this dialog and is
    // wiped as soon as the scan reveals the printed receipt beneath it.
    function showFrame(){
      if(reduced||!canvas.width||!canvas.height)return;
      frame.width=canvas.width;frame.height=canvas.height;
      frame.getContext('2d').drawImage(canvas,0,0);
      frame.hidden=false;
    }
    frame.onanimationend=clearFrame;
    container.replaceChildren(root);

    function setMode(next,message) {
      mode=next;
      root.dataset.mode=next;
      const live=next==='live', usingCamera=live||next==='asking';
      cam.innerHTML=usingCamera ? stop+(live?'Выключить камеру':'Отменить') : camera+'Сканировать камерой';
      if(live && band.parentElement!==view)view.append(band);
      if(!live && band.parentElement!==ticket)ticket.append(band);
      view.hidden=!live;
      ticket.hidden=live;
      cam.disabled=next==='photo';
      upload.disabled=cam.disabled;
      find('actions').inert=next==='success';
      if (message) status.textContent=message;
    }

    // Late permission grants and image decodes are ignored after a reset.
    function halt() {
      session++;
      clearTimeout(scanTimer);
      if (stream) stream.getTracks().forEach(track=>track.stop());
      stream=null;
      video.pause();
      video.srcObject=null;
      if (imageSrc) URL.revokeObjectURL(imageSrc);
      imageSrc=null;
      input.value='';
      canvas.width=canvas.height=0;
    }
    function reset(message=hint) {
      halt();clearFrame();setMode('ready',message);
    }
    function destroy() {
      if(mode==='ended') return;
      mode='ended';
      life.abort();halt();light.stop();clearFrame();clearTimeout(timer);
      root.remove();
    }
    find('close').onclick=()=>{destroy();close();};
    function complete() {
      if(mode!=='live'&&mode!=='photo')return;
      showFrame();
      halt();
      setMode('success','Герой рассчитался с Джеем');
      if(!reduced){
        root.style.setProperty('--ticket-flight','4100ms');
        light.start();
      }
      timer=setTimeout(()=>{if(mode==='success'){clearFrame();open(0);}},reduced?730:4100);
    }
    function detect(src,x,y,w,h,limit) {
      const ratio=Math.min(1,limit/Math.max(w,h));
      const dw=Math.max(1,Math.round(w*ratio)),dh=Math.max(1,Math.round(h*ratio));
      if(canvas.width!==dw||canvas.height!==dh){canvas.width=dw;canvas.height=dh;}
      ctx.fillStyle='#fff';ctx.fillRect(0,0,dw,dh);
      ctx.drawImage(src,x,y,w,h,0,0,dw,dh);
      return looksPrinted(ctx.getImageData(0,0,dw,dh).data,dw,dh);
    }
    let frames=0, matches=0;
    function decodeCamera(id) {
      if(session!==id || mode!=='live') return;
      if(video.readyState>=2 && video.videoWidth) {
        try {
          const w=video.videoWidth,h=video.videoHeight,side=Math.min(w,h);
          matches=detect(video,(w-side)/2,(h-side)/2,side,side,420) ? matches+1 : 0;
          if(matches>=2) {complete();return;}
        } catch { reset(noCamera);return; }
      }
      if (++frames===12) status.textContent='Держите чек ровно, чтобы были видны покупки и цены';
      scanTimer=setTimeout(()=>decodeCamera(id),250);
    }
    cam.onclick=async()=>{
      if(['asking','live'].includes(mode)){ reset();return; }
      if(!['ready','uncertain'].includes(mode)) return;
      if(!navigator.mediaDevices?.getUserMedia){reset(noCamera);return;}
      halt();clearFrame();
      const id=session;
      setMode('asking','Разрешите доступ к камере, чтобы распознать чек');
      try {
        const media=await navigator.mediaDevices.getUserMedia({
          audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}
        });
        if(id!==session||document.hidden){media.getTracks().forEach(t=>t.stop());return;}
        stream=media;
        stream.getVideoTracks()[0]?.addEventListener('ended',()=>{if(id===session)reset(noCamera);},{once:true,signal:life.signal});
        video.srcObject=media;
        setMode('live','Поместите бумажный чек в рамку');
        await video.play();
        if(id!==session)return;
        matches=frames=0;
        decodeCamera(id);
      } catch(error) {
        if(id===session) reset(error.name==='NotAllowedError'?'Нет доступа к камере\nВыберите снимок чека из галереи':noCamera);
      }
    };
    upload.onclick=()=>{
      if(mode==='ended'||mode==='success') return;
      reset(); input.click();
    };
    input.onchange=async()=>{
      const file=input.files?.[0];
      if(!file || mode==='ended' || mode==='success')return;
      halt();
      const id=session;
      setMode('photo','Проверяем снимок на устройстве…');
      const img=new Image();
      try {
        imageSrc=URL.createObjectURL(file);
        img.src=imageSrc;
        await img.decode();
        if(id!==session) return;
        const w=img.naturalWidth,h=img.naturalHeight;
        if(detect(img,0,0,w,h,592)) complete();
        else { clearFrame();halt();setMode('uncertain',unrecognized); }
      } catch {
        if(id===session) reset('Снимок не открылся\nВыберите фото в формате JPG или PNG');
      } finally {img.removeAttribute('src');}
    };
    const pauseStream=()=>{if(['asking','live'].includes(mode))reset('Камера выключена\nЧтобы продолжить, включите её снова');};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseStream();},{signal:life.signal});
    window.addEventListener('pagehide',pauseStream,{signal:life.signal});
    document.addEventListener('freeze',pauseStream,{signal:life.signal});
    setMode('ready');
    return {destroy};
  };
})();
