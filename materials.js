/* J's Bar · procedural surfaces & offline archival prints, see assets/bar/SOURCES.md */
(() => {
  'use strict';
  const printsURL = new URL('assets/bar/prints.js?v=36',document.currentScript?.src || location.href);
  let archives;
  function loadPrints() {
    // A data URI prevents a WebGL security exception when opening file:///index.html.
    if(window.JayArchive)return Promise.resolve(window.JayArchive);
    if(!archives) archives = new Promise(resolve => {
      const s = document.createElement('script');
      s.src = printsURL.href;
      s.onload = s.onerror = () => { resolve(window.JayArchive || {}); s.remove(); };
      document.head.appendChild(s);
    });
    return archives;
  }
  const PI = Math.PI, TAU = 2 * PI, jp = '"Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic","Noto Sans CJK JP","Meiryo",sans-serif';
  let seed = 1153;
  const rand = (max=1) => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296) * max;
  const rect = (c,col,x,y,w,h) => { c.fillStyle=col; c.fillRect(x,y,w,h); };
  function dot(c,col,x,y,r,b=r,tilt=0) { c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,b,tilt,0,TAU);c.fill(); }
  function line(c,col,size,...pts) { c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke(); }
  function ring(c,col,x,y,r,size=1) {c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=col;c.lineWidth=size;c.stroke();}
  function shape(c,col,d) { c.fillStyle=col;c.fill(new Path2D(d)); }
  function text(c,t,x,y,size,color,font=jp,weight=700,align='center',max=2048) {
    c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y,max);
  }
  function stops(g,a) { a.forEach((v,i)=>Array.isArray(v)?g.addColorStop(v[0],v[1]):g.addColorStop(i/(a.length-1),v));return g; }
  const gradient = (c,x,y,w,h,...a)=>stops(c.createLinearGradient(x,y,x+w,y+h),a);
  function haze(c,x,y,r,col,a=1) {
    const g=stops(c.createRadialGradient(x,y,0,x,y,r),[col,[.5,col.slice(0,7)+'55'],col.slice(0,7)+'00']);
    c.save();c.globalAlpha=a;rect(c,g,x-r,y-r,2*r,2*r);c.restore();
  }
  const raster=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');};
  const paint={}, images=Object.create(null);
  let grain;
  function paper(c,w,h,opacity=.19) {
    if (!grain) {
      const before=seed; seed=4195;
      const cc=raster(128,128), arr=cc.createImageData(128,128);
      for(let i=0;i<arr.data.length;i+=4){const k=rand()>0.5?255:0; arr.data[i]=arr.data[i+1]=arr.data[i+2]=k;arr.data[i+3]=rand(190);}
      cc.putImageData(arr,0,0);grain=cc.canvas;seed=before;
    }
    c.save(); c.globalCompositeOperation='overlay';c.globalAlpha=opacity;rect(c,c.createPattern(grain,'repeat'),0,0,w,h);c.restore();
  }
  function texture(T,key,w,h) {
    if(!images[key]) {
      seed=key.split('').reduce((a,ch)=>((a*33)^ch.charCodeAt(0))>>>0,5381);
      const c=raster(w,h);
      paint[key](c,w,h,key);
      images[key]=c.canvas;
    }
    const t=new T.CanvasTexture(images[key]); t.name='Jay / '+key;t.colorSpace=T.SRGBColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;return t;
  }
  window.jayPrints=loadPrints;
  let sessions=0,reclaim=0;
  window.JayMaterials = function(T) {
    const M={}, live=new Set();
    if (reclaim) { clearTimeout(reclaim); reclaim=0; }
    sessions++;
    let closed=false;
    // The basement never allocates the skyline. The upper floor skips the arcade.

    function make(key,w,h,spec=0x1d1614,shine=15,glow=0,more={}) {
      let mat;
      Object.defineProperty(M,key,{enumerable:true,get(){
        if (!mat) {
          const map=texture(T,key,w,h);
          if(key==='counter'||key==='bench'||key==='leather'){
            // Red stores height. Green stores the measured surface roughness.
            const wear=new T.CanvasTexture(images[key+'-surface']);
            wear.colorSpace=T.NoColorSpace;wear.anisotropy=4;
            wear.wrapS=wear.wrapT=T.RepeatWrapping;
            map.anisotropy=4;
            mat=new T.MeshStandardMaterial({map,bumpMap:wear,roughnessMap:wear,
              bumpScale:key==='leather'?.0021:.0017,roughness:.89});
          }else mat = shine===0 ? new T.MeshBasicMaterial({map,toneMapped:false,...more}) :
            new T.MeshPhongMaterial({map,specular:spec,shininess:shine,
              ...(glow?{emissive:0xffffff,emissiveMap:map,emissiveIntensity:glow}:{}),...more});
          if(['glaze','cedar','shino'].includes(key)){
            mat.bumpMap=map;
            mat.bumpScale=key==='glaze' ? .008 : .0016;
          }
          mat.name=map.name;live.add(mat);
        }
        return mat;
      }});
    }
    make('wood',512,256,0x42322b,24);
    make('woodDark',256,128,0x38241e,22);
    make('counter',640,640);
    make('bench',1536,288);
    make('cedar',512,512,0x362b24,22);
    make('slats',512,512,0x685143,27);
    make('floor',512,512,0x564343,36);
    make('plaster',256,256,0x100f10,9);
    make('wall78',256,256,0x231f28,14);
    make('floor78',512,512,0x726252,41);
    make('leather',384,384);
    make('vinyl',256,256,0xc0bccb,72,.17);
    make('label',128,128,0x221a12,12,.05);
    make('metal',128,128,0x949eab,68,.08);
    make('brass',128,128,0xffcf84,64,.1);
    make('glass',128,128,0xfffaff,100,.42,{transparent:true,opacity:.43,depthWrite:false});
    make('bottle',128,128,0xb4e3b2,75,.22);
    make('bottleAmber',128,128,0xfbb475,75,.25);
    make('lantern',512,288,0,0);
    make('linen',256,256,0x151820,7,.2,{side:T.DoubleSide});
    make('sleeves',768,256,0x1d1b14,13,.25);
    make('slips',896,384,0x211d11,12,.44);
    make('glaze',512,128,0xa9d2c8,39,.154);
    make('bamboo',512,256,0x151710,13,.08);
    make('shino',256,96,0x856a50,30,.19);
    make('plinth',512,128,0x474035,40,.16);
    make('sign',576,192,0,0);
    make('menu',640,256,0x151514,12,.18);
    make('draught',560,192,0,0);
    make('patina',384,512,0x42321e,24,.094);
    make('opal',96,112,0,0);
    make('menuCard',320,480,0x181510,8,.21);
    const prints = [];
    for (const [key,w,h] of [['kyoto',810,490],['orion',512,366],['kirin',350,526],['kirin26',350,540],['kirin27',350,516],['woodstock',333,512],['philly',425,610],...[["hachi",352,530],["shonan",352,530],["morinaga",352,530],["nagara",352,530],["tomowe",352,530],["mariko",576,386],["joak",352,530],["ashikaga",352,530],["stage",352,530],["kodansha",352,530],["kanagawa",576,386],["hakone",576,386],["hoshi",352,530],["metro",352,530],["kirin28",352,530],["hakodate",352,530],["kirin29",352,530],["yui",576,386],["festival",352,530],["minori",352,530],["koya",352,530],["calpis",324,566]]]) {
      Object.defineProperty(M, key, {get(){
        const c = raster(w,h);
        rect(c,'#301d13',0,0,w,h);
        const map = new T.CanvasTexture(c.canvas);
        map.colorSpace = T.SRGBColorSpace;
        map.anisotropy = 4;
        const material = new T.MeshPhongMaterial({map,specular:0x171210,shininess:8,emissiveMap:map,emissive:0xffe6c6,emissiveIntensity:.23});
        if(key!=='kyoto')material.userData.jayPrint=key;
        live.add(material);
        prints.push(loadPrints().then(async archive => {
          if(closed || !archive[key])return;
          const image = new Image();
          image.src = archive[key];
          await image.decode();
          if(closed)return;
          if(key==='kyoto'){
            // Mount the three-panel procession at its native 780:420 ratio.
            // Keep the 3,533 px image out of GPU memory until the reader zooms.
            rect(c,'#22231c',0,0,w,h);
            rect(c,'#ad8850',9,29,w-18,h-58);
            rect(c,'#161c18',11,31,w-22,h-62);
            c.drawImage(image,15,35,780,420);
          }else{
            // The scans have individual aspect ratios. Mount each under a paper mat.
            rect(c,'#dbc795',0,0,w,h);
            const fit=Math.min(w/image.width,h/image.height);
            const dw=image.width*fit,dh=image.height*fit;
            c.drawImage(image,(w-dw)*.5,(h-dh)*.5,dw,dh);
          }
          map.needsUpdate=true;
        }).catch(() => {}));
        Object.defineProperty(M,key,{value:material});
        return material;
      }, configurable:true});
    }
    M.ready = () => Promise.all(prints);
    const skyWidth=(navigator.deviceMemory||4)<4?1024:1536;
    make('window',skyWidth,skyWidth/2,0,0);
    make('window2',skyWidth,skyWidth/2,0,0);
    make('morning',skyWidth,skyWidth/2,0,0);
    make('morning2',skyWidth,skyWidth/2,0,0);
    make('sea',skyWidth,skyWidth/2,0,0,0,{transparent:true,opacity:0,depthWrite:false});
    make('beer',512,288,0xffdfb8,89,.38);
    make('foam',384,48,0xa6937d,26,.17);
    make('pinball',512,256,0,0);
    make('pinboard',256,512,0x776777,52,.28);
    make('tv',256,192,0,0);
    make('letter',256,181,0x110f0d,7,.14);
    M.bottleLabels=[0,1,2,3,4].map(i=>{const key='brew'+i;make(key,96,120,0x201a10,10,.12);return M[key];});
    M.dispose=()=>{
      if(closed)return;
      closed=true;
      for(const m of live){m.map.dispose();if(m.roughnessMap)m.roughnessMap.dispose();m.dispose();}
      live.clear();
      // Keep the drawings through a quick year change, then release canvas memory.
      if(--sessions===0)reclaim=setTimeout(()=>{
        for(const key of Object.keys(images)) {
          images[key].width=1; images[key].height=1; delete images[key];
        }
        grain=null;reclaim=0;
      },12000);
    };
    return M;
  };

  paint.wood=paint.woodDark=paint.counter=paint.bench=(c,w,h,k)=>{
    const col=k==='wood'?['#492217','#91502e','#ba7645','#582715']:
       k==='counter'||k==='bench'?['#602317','#a7522a','#db8742','#873d21']:['#1f1314','#472624','#60392d','#341d18'];
    rect(c,col[1],0,0,w,h);
    // Closed grain paths meet across horizontal repetitions.
    for(let i=-16;i<h+16;i+=.55) {
      const knots=Math.sin(i/15)+Math.sin(i/8), a=rand(1.7);
      c.beginPath();
      for(let x=0;x<=w;x+=4) {
        const f=x/w*TAU;
        c.lineTo(x,i+knots*1.9*Math.sin(f)+Math.sin(f*3+i/18)*1.6+Math.sin(f*2+i/30)*4+Math.sin(f*7+i/5)*a*.6+rand(.4));
      }
      c.lineWidth=.25+rand(1.5); c.globalAlpha=.12+rand(.5); c.strokeStyle=col[Math.floor(rand(4))];c.stroke();
    }
    c.globalAlpha=1;
    const bands=k==='counter'||k==='bench'?3:4;
    for(let i=0;i<bands;i++){const y=h*i/bands;rect(c,'#180d1377',0,y,w,1.3);rect(c,'#f8bc792e',0,y+1,w,.7);}
    for(let i=0;i<120;i++)rect(c,rand()>.5?'#ffcd9938':'#140f162c',rand(w),rand(h),rand(24),.4);
    if(k==='counter'||k==='bench') finishSurface(c,w,h,k);
    paper(c,w,h,.26);
  };

  // Pigment, height and roughness share the same broken marks. Side light
  // reveals knife cuts and little patches of bare wood as the camera moves.
  function finishSurface(c,w,h,k){
    const cloth=k==='leather', long=k==='bench', d=raster(w,h);
    images[k+'-surface']=d.canvas;
    rect(d,cloth?'#80a300':'#806d00',0,0,w,h);
    const both=(color,surface,fn)=>{fn(c,color);fn(d,surface)};
    for(let i=0;i<130;i++){
      const x=rand(w),y=rand(h),a=rand(82)+7,b=rand(cloth?54:24)+6;
      both(i%2?'#290e1420':'#ffd78b0d',i%2?'#5ad30022':'#93360024',
        (ctx,ink)=>dot(ctx,ink,x,y,a,b));
    }
    if(cloth){
      for(let i=0;i<12000;i++){
        const x=rand(w),y=rand(h),l=.5+rand(1.7);
        rect(d,i%2?'#3394006b':'#e2af0071',x,y,l,1.24);
        rect(c,i%2?'#2a0f112c':'#ffc9891c',x,y,l,1.24);
      }
    }else{
      for(let i=0;i<(long?12:5);i++){
        const r=h*(.046+rand(.026)),x=r+rand(w-2*r),y=r+rand(h-2*r),angle=rand(TAU);
        for(let j=0;j<3;j++){
          const first=angle+j*2,last=first+rand(2),size=r+rand(1.6);
          both('#391c117d','#628800cf',(ctx,ink)=>{
            ctx.beginPath();ctx.arc(x,y,size,first,last);ctx.lineWidth=1.6;
            ctx.strokeStyle=ink;ctx.stroke()
          });
        }
      }
    }
    for(let i=0;i<(cloth?86:long?245:143);i++){
      const x=rand(w),y=rand(h),a=rand(Math.PI),length=rand()**3*(cloth?42:99)+6;
      const dx=length*Math.cos(a),dy=length*Math.sin(a);
      const size=.49+rand()**2*(cloth?1.4:2.6);
      for(let j=0;j<(i%7?1:4);j++){
        const shift=rand(9),v=rand(.5)+.46;
        const stroke=(ctx,ink)=>line(ctx,ink,size,x+shift,y,x+dx*v+shift,y+dy*v);
        both(cloth?'#2510178b':'#311512aa','#2fbe00ce',stroke);
        both(cloth?'#efb67a44':'#ffdca697','#ab7b00d9',
          (ctx,ink)=>line(ctx,ink,size*.64,x+shift+size,y+size*.7,x+dx*v+shift+size,y+dy*v+size*.7));
      }
    }
    // Narrow worn welts, with most damage near the outer corners.
    for(const ctx of [c,d]){
      ctx.save();
      for(let i=0;i<4;i++){
        const span=i%2?h:w;
        const grad=ctx.createLinearGradient(0,0,0,h*.066);
        grad.addColorStop(0,ctx===c?'#2a0c12a7':'#4cbb00');
        grad.addColorStop(.33,ctx===c?'#ffcd835a':'#a34c00');
        grad.addColorStop(1,'#0000');
        rect(ctx,grad,0,0,span,h*.066);
        ctx.translate(span,0);ctx.rotate(Math.PI/2)
      }
      ctx.restore()
    }
    for(let i=0;i<340;i++){
      const x=rand(w),y=(i%2?h:0)+(i%2?-1:1)*rand()**2*h*.052;
      const r=rand()**3*9+.5;
      both('#ffc77a88','#31c700',(ctx,ink)=>dot(ctx,ink,x,y,r,r*.39))
    }
  }
  paint.cedar=paint.slats=paint.floor=(c,w,h,key)=>{
    const floor=key==='floor', deep=key==='slats';
    const pitch=floor?64:deep?16:56.89;
    rect(c,'#190f0f',0,0,w,h);
    for(let i=0;i<Math.round(w/pitch);i++){
      const x=Math.round(i*pitch), width=Math.round((i+1)*pitch)-x;
      const tint=12+rand(10), light=(floor?14:deep?19:24)+rand(9);
      rect(c,'hsl('+tint+','+(floor?32:47)+'%,'+light+'%)',x,0,width-1,h);
      c.save(); c.beginPath(); c.rect(x,0,width-1,h); c.clip();
      const knot=rand(h), distance=4+rand(11);
      for(let j=0;j<width*1.6;j++){
        c.strokeStyle=rand()>.42?'#230e1033':'#f3bb7724'; c.lineWidth=.2+rand(1.3);
        c.beginPath();
        for(let y=0;y<=h;y+=8){
          const offset = Math.exp(-(((y-knot)/45)**2)) * Math.sin(j*.13) * distance;
          c.lineTo(x+j*.63+Math.sin(y*.025+j*.2)+offset+rand(.8),y);
        }
        c.stroke();
      }
      rect(c,gradient(c,x,0,width,0,'#0000006c',[.1,'#ffb6803f'],[.46,'#ffdf9501'],[.8,'#13090829'],'#180b09a1'),x,0,width,h);
      rect(c,'#ffb17377',x+1,0,1,h);
      if(floor)rect(c,'#0c0909bb',x,Math.round(rand(512)),width,2);
      c.restore();
    }
    paper(c,w,h,.23);
  };
  paint.plaster=paint.leather=paint.wall78=(c,w,h,k)=>{
    const old=k==='plaster',damask=k==='wall78';
    rect(c,old?'#aa805a':damask?'#325053':'#80302a',0,0,w,h);
    if(damask){
      for(let y=-32;y<=h;y+=32)for(let x=0;x<=w;x+=32){
        line(c,'#dcd49f26',1,x,y+16,x+16,y,x+32,y+16,x+16,y+32,x,y+16);
        dot(c,'#deb9897c',x+16,y+16,2,4);dot(c,'#deb98966',x+16,y+16,4,1.25);
      }
    } else {
      for(let i=0;i<270;i++){const r=rand(old?34:12);dot(c,rand()>.5?'#120c1d08':'#ffc69707',rand(w),rand(h),r,r*.75);}
      if(old)for(let i=0;i<58;i++)rect(c,'#35151b15',rand(w),rand(h),rand(3),rand(90));
    }
    if(k==='leather')finishSurface(c,w,h,k);
    paper(c,w,h,old?.49:.31);
  };
  paint.floor78=(c,w,h)=>{
    for(let j=0;j<4;j++)for(let i=0;i<4;i++) {
      c.save();c.translate(i*128+64,j*128+64);c.rotate((i+j)%2*PI/2);c.translate(-64,-64);
      for(let n=0;n<4;n++){
        const y=n*32;
        rect(c,'hsl('+(18+rand(6))+',44%,'+(24+rand(12))+'%)',0,y,128,32);
        for(let l=0;l<25;l++)rect(c,rand()>.5?'#ffbc7930':'#12091a39',rand(110),y+rand(31),rand(18),rand(1.5));
        line(c,'#341d19',1.5,0,y+32,0,y,128,y);line(c,'#cc9f7d99',1,0,y+1,128,y+1);
      }
      c.restore();
    }
    paper(c,w,h,.28);
  };
  paint.glass=paint.metal=paint.brass=paint.bottle=paint.bottleAmber=(c,w,h,k)=>{
    const [a,b,d] = ({
      glass:['#122635','#88a59a','#e4faff'],metal:['#33252b','#78655d','#c8c0ac'],
      brass:['#462410','#b37432','#ffdc91'],bottle:['#031619','#124439','#608949'],
      bottleAmber:['#251012','#712812','#c26418']
    })[k];
    rect(c,gradient(c,0,0,w,0,a,[.21,b],[.25,d],[.29,b],[.35,a],[.68,b],[.72,d],[.75,b],[.85,a],a),0,0,w,h);
    rect(c,gradient(c,0,0,0,h,'#120718bb','#00000000','#fcab4725','#110515bb'),0,0,w,h);
    rect(c,gradient(c,0,9,0,h-18,'#d9fff000','#e8fafaee','#d7ffff00'),31,9,3,110);
    rect(c,'#ddfff899',36,34,1,32);rect(c,'#ffca9066',87,17,3,80);
    rect(c,'#fea65252',52,30,1,34);rect(c,'#bcfffe7c',23,20,2,8);
    paper(c,w,h,.12);
  };


  function neon(c,col,draw) {
    c.save();c.shadowColor=col;c.shadowBlur=22;draw();c.shadowBlur=7;draw();c.restore();
  }

  const mincho='"YuKyokasho","Klee","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
  // A hand-cut katakana logotype ジェイ. Individual tapered strokes instead of
  // a generic illuminated Western wordmark. Keep the two dots on the シ.
  function jay(c,ink){
    const paths=[
      'M17 25Q33 20 57 31C72 40 56 52 47 48Q26 32 17 25Z',
      'M2 57Q21 50 42 61Q60 69 44 79Q37 84 26 74Z',
      'M16 111Q28 118 41 110Q94 82 137 34Q132 56 110 81Q81 116 38 138Q18 143 16 111Z',
      'M92 9C105 11 124 23 114 31Q110 36 105 27Z',
      'M116 1C126-1 147 12 137 21Q131 27 126 16Z',
      'M161 72Q190 73 221 64Q237 63 241 74Q235 80 222 80L177 87Q166 88 161 72Z',
      'M191 82L207 76L209 100L203 118L190 118Q195 93 191 82Z',
      'M145 118Q180 116 227 107Q251 101 262 115Q263 125 241 121Q196 122 163 134Z',
      'M258 87Q307 61 343 16Q350 10 346 6Q369 8 372 21Q365 33 340 51Q296 88 258 87Z',
      'M318 63L337 50Q342 62 339 77L338 119Q339 143 329 146Q317 146 318 127Q322 78 318 63Z'
    ];
    for(const d of paths)shape(c,ink,d);
  }

  // A cut-paper J: the arc doubles as a record groove and the stylus as the
  // stem. It shares the sign's vermilion second ink on both menu and light box.
  function crest(c,x,y,size,ink,paperColor){
    c.save(); c.translate(x,y); c.scale(size/100,size/100);
    dot(c,ink,0,0,49);
    for(const radius of [34,39,44]){
      c.beginPath();c.arc(0,0,radius,.16,3.98);c.strokeStyle=paperColor;c.lineWidth=1.6;c.stroke();
    }
    shape(c,paperColor,'M-12 -29H26V-22L19 -20V7C19 28 -12 35 -24 14L-14 3C-10 15 3 21 3 4V-20L-12 -22Z');
    dot(c,paperColor,-19,8,7.3);
    dot(c,ink,-19,8,2.4);c.restore();
  }
  function letterhead(c,w,h){
    c.save();c.scale(w/630,h/190);
    const red='#a32b18',ink='#231e19',cream='#fae8c1';
    crest(c,86,92,169,red,cream);
    c.save();c.translate(191,25);c.transform(.935,-.028,-.02,1,0,0);
    jay(c,ink);c.restore();
    for(let i=0;i<3;i++)line(c,red,3,190,20+i*7,258-i*14,20+i*7);
    line(c,red,2,525,139,616,139);
    line(c,red,2,525,83,616,83);
    text(c,'バー',571,111,41,red,mincho,900);
    c.restore();
  }
  window.drawJayLettering=canvas=>{
    const c=canvas.getContext('2d');
    c.clearRect(0,0,canvas.width,canvas.height);
    letterhead(c,canvas.width,canvas.height);
  };

  paint.draught=(c,w,h)=>{
    rect(c,gradient(c,0,0,0,h,'#e99e38','#ffe794','#ffe5a7','#e09038'),0,0,w,h);
    rect(c,'#a02216',20,17,121,158);
    text(c,'生',81,93,91,'#fff0bd',mincho,900);
    text(c,'ビール',359,100,121,'#7c1e18',mincho,900,'center',380);
    for(const y of [16,175])line(c,'#9b2518',4,159,y,w-19,y);
    paper(c,w,h,.34);
  };
  paint.patina=(c,w,h)=>{
    rect(c,'#705432',0,0,w,h);
    for(let i=0;i<h;i+=.75){
      rect(c,rand()>.452?'#cfbd9740':'#3b0d2813',0,i,w,rand(1.85));
      if(rand()<.13) rect(c,'#1b142953',0,i,w,1.1)
    }
    for(let i=0;i<7;i++){
      let x=(i+.44)*w/7;
      rect(c,'#2620505f',x,0,2,h);
      rect(c,'#edd3a01d',x+2,0,2,h);
    }
    paper(c,w,h,.31);
  };

  paint.opal=(c,w,h)=>{
    rect(c,gradient(c,0,0,0,h,'#8e531f',[.18,'#df7831'],[.46,'#ffb156'],[.77,'#fff6b8'],'#ffed97'),0,0,w,h);
    for(let j=0;j<18;j++)rect(c,'#f9db6825',j*w/18,0,1.225,h);
    paper(c,w,h,.14);
  };
  paint.sign=(c,w,h)=>{
    rect(c,gradient(c,0,0,w,h,'#8e3b14','#e37b32','#ffbc65','#c96930','#8c3816'),0,0,w,h);
    rect(c,gradient(c,0,0,0,h,'#9b481b','#ffd481','#fff0ac','#ffdb81','#b97730'),5,6,w-10,h-12);
    haze(c,294,98,294,'#fffada',.55);
    c.strokeStyle='#6b2b16'; c.lineWidth=2; c.strokeRect(15,15,w-30,h-30);
    c.save();c.translate(33,22);letterhead(c,510,149);c.restore();
    for(let i=0;i<34;i++)rect(c,'#542b120c',rand(w),0,rand(1.8),rand(133));
    paper(c,w,h,.28);
  };
  paint.lantern=(c,w,h)=>{
    rect(c,gradient(c,0,0,0,h,'#64140d',[.13,'#ec3d0e'],[.47,'#ffa531'],[.63,'#ffb03d'],[.84,'#e3410c'],'#7c1607'),0,0,w,h);
    for(const x of [0,256,512]){
      haze(c,x,127,128,'#ffdf89',.93);
      text(c,'酒',x,95,89,'#3b1914',mincho,900);
      text(c,'場',x,185,89,'#321a0f',mincho,900);
    }
    for(const x of [128,384]){
      for(let j=0;j<3;j++)text(c,'ジェイ'[j],x,80+j*64,56,'#64220e',mincho,900);
    }
    for(let i=0;i<48;i++){
      const y=i*6;
      rect(c,'#40110855',0,y,w,1.35);
      rect(c,'#ffef893c',0,y+1.4,w,.95);
    }
    for(let i=0;i<32;i++)rect(c,'#4114101f',16*i,0,1.25,h);
    for(const y of [16,24,261,269])rect(c,'#36100bb5',0,y,w,3);
    paper(c,w,h,.33);
  };
  paint.linen=(c,w,h)=>{
    rect(c,gradient(c,0,0,w,0,'#11192b','#1b3547','#234957','#162633','#26404c','#152131'),0,0,w,h);
    for(let i=0;i<256;i++){
      rect(c,rand()>.5?'#ccd5b517':'#01040a29',i,0,rand(.85),h);
      rect(c,rand()>.5?'#9cc8b918':'#00050814',0,i,w,rand(.85));
    }
    for(const y of [9,224,245])rect(c,'#e6cc8b7b',0,y,w,1.2);
    c.save();c.translate(22,99);c.scale(.54,.54);jay(c,'#e7d8ac');c.restore();
    paper(c,w,h,.49);
  };
  paint.slips=(c,w,h)=>{
    // One UV strip per paper. Items are those actually ordered in the books.
    const list=['ビール','ピーナッツ','ポテト','ギムレット','白ワイン','ジンジャーエール','サンドイッチ','ウイスキー'];
    for(let i=0;i<8;i++){
      const x=i*112; c.save();c.translate(x,0);
      rect(c,gradient(c,0,0,112,384,'#987142','#d1ab6f','#f4e3b0','#f4dda9','#deb877'),0,0,112,384);
      for(let n=0;n<65;n++)rect(c,'#8744110f',rand(110),rand(380),rand(2),rand(23));
      c.strokeStyle=i%3?'#7b1512cb':'#1f271ef1';c.lineWidth=6;c.strokeRect(4,4,104,376);
      const ink=i===0||i===6?'#a12915':'#241b17';
      const size=Math.min(77,Math.floor(296/list[i].length));
      const vertical=list[i].split('');
      vertical.forEach((v,j)=>{
        c.save();c.translate(56+rand(5)-2,47+size*(.52+j));c.rotate((rand()-.5)*.11);
        if(v==='ー') c.rotate(Math.PI*.5);
        text(c,v,0,0,size*.99,ink,mincho,900);
        c.lineWidth=1.3;c.strokeStyle=ink;c.strokeText(v,0,0);
        c.restore();
      });
      rect(c,'#a3311d',68,349,25,24);
      text(c,'印',80,360,18,'#efd29a',mincho);
      c.restore();
    }
    paper(c,w,h,.37);
  };
  paint.sleeves=(c,w,h)=>{
    rect(c,'#151616',0,0,w,h);
    const colors=['#281c18','#7a2825','#404440','#dfc8a9','#d5c293','#132328','#3d5c61','#c27441','#2e3531','#d8ccaa','#cbb789','#ede2c6'];
    let x=0;
    while(x<w-3) {
      if(rand()<.15)x+=5;
      const t=rand(7)+4,y=6+rand(13),color=colors[Math.floor(rand(colors.length))];
      rect(c,color,x,y,t,h-y-6);
      rect(c,'#f1daac66',x+1,y,.8,h-y-8);
      rect(c,'#281816aa',x+t-1,y,1,h-y-8);
      for(let j=0;j<16;j++)rect(c,'#161811b5',x+t*.32,y+22*rand()+8*j,t*.39,rand(4));
      if(rand()<.45){
        rect(c,rand()>.5?'#edb554':'#c44724',x,168,t,59);
        for(let l=0;l<6;l++)rect(c,'#fff6b8',x+t*.15,176+l*8,t*.67,3);
      }
      rect(c,rand()>.4?'#120e0c':'#fbe6c3',x+t*.14,231,t*.68,4);
      x+=t+1;
    }
    rect(c,gradient(c,0,0,0,h,'#120d0af5',[.1,'#0e070873'],[.4,'#1c130e11'],[.89,'#01040b16'],'#120c09a5'),0,0,w,h);
    paper(c,w,h,.4);
  };

  paint.glaze=(c,w,h)=>{
    rect(c,'#494738',0,0,w,h);
    for(let i=0;i<8;i++)for(let j=0;j<2;j++){
      const x=i*64,y=j*64, color=['#336a5e','#6a865b','#2d6155','#384e36','#1e4851'][Math.floor(rand(5))];
      rect(c,gradient(c,x,y,10,57,'#19362e','#849176',color,'#2f3932'),x+1,y+1,61,61);
      rect(c,gradient(c,x,y,60,8,'#162a20b3','#9affbf23','#defcd828','#071f16ba'),x+1,y+1,61,61);
      line(c,'#fefbbb94',1.3,x+4,y+43,x+4,y+5,x+43,y+5);
      line(c,'#2b1d1991',1.6,x+2,y+61,x+61,y+61,x+61,y+2);
      for(let k=0;k<110;k++)dot(c,rand()>.42?'#0c030535':'#fbeba440',x+2+rand(58),y+2+rand(58),rand(1.7));
    }
    paper(c,w,h,.4);
  };
  paint.bamboo=(c,w,h)=>{
    rect(c,'#4e2c14',0,0,w,h);
    for(let i=0;i<128;i++)rect(c,gradient(c,i*4,0,4,0,'#704a2b','#e2b279','#b0784e','#361d12'),i*4,0,3.8,h);
    for(const y of [10,43,216,246])rect(c,'#724634',0,y,w,1.8);
    paper(c,w,h,.24);
  };
  paint.shino=(c,w,h)=>{
    rect(c,gradient(c,0,0,0,h,'#544639','#8f9383','#d8c796','#efe6cf','#344968'),0,0,w,h);
    for(let y=0;y<2;y++)for(let x=0;x<w;x+=32){
      c.strokeStyle='#1b3959';c.lineWidth=3.1;
      for(let k=0;k<4;k++){
        c.beginPath(); c.arc(x+16*y,66-y*12,15-k*4,PI,TAU); c.stroke();
      }
    }
    for(const y of [24,28,69,86])rect(c,'#213355',0,y,w,2);
    paper(c,w,h,.22);
  };
  paint.plinth=(c,w,h)=>{
    rect(c,gradient(c,0,0,0,h,'#efe5c3','#867e66','#b7ab8f','#554e42'),0,0,w,h);
    rect(c,'#171912',15,11,483,55);
    for(let i=0;i<82;i++){
      const x=i*5.7+24;
      rect(c,'#ffcc6d',x,19,1,i%10?8:17);
      if(i%10===0)text(c,String(76+i/5),x,49,13,'#ffd891','Arial');
    }
    rect(c,'#ff5314',282,17,3,44);
    paper(c,w,h,.22);
  };
  paint.window=paint.window2=(c,w,h,k)=>{
    const south=k==='window2';c.scale(w/1024,h/512);w=1024;h=512;
    rect(c,gradient(c,0,0,0,h,'#100d34',[.25,'#2b3075'],[.415,'#88609c'],[.49,south?'#928ab9':'#ff9672'],[.66,'#424064'],'#181127'),0,0,w,h);
    for(let i=0;i<230;i++) {
      const x=rand(w),y=rand(185);dot(c,'#f9ffff7d',x,y,.15+rand(.7));
    }
    for(let i=0;i<14;i++){
      const x=rand(w),y=79+rand(111),a=35+rand(142);
      c.save();c.translate(x,y);c.rotate(-.015);
      const tint=south?'#a1a0da':'#fdaf8c';
      dot(c,tint+'22',0,2,a*1.35,3.8);
      for(let j=0;j<30;j++) {
        const f=rand(2)-1;
        dot(c,'#29275230',f*a,-rand(8),a*(.08+rand(.4)),(1-f*f)*rand(11)+2);
      }
      for(let j=0;j<7;j++)dot(c,tint+'2b',a*(rand(2)-1),4+rand(7),a*rand(.6),.5+rand(1));
      c.restore();
    }
    if(!south){haze(c,265,233,208,'#fb875f',.47);haze(c,805,88,54,'#9cc5ef',.32);dot(c,'#fff6cd',805,88,8);}
    else haze(c,692,204,154,'#9571c4',.39);
    // Foothills beyond two levels of windows. The lower skyline closes every gap.
    for(let i=0;i<3;i++){
      let y=0;c.beginPath();c.moveTo(0,h);let n=0;
      for(let x=0;x<=w;x+=2) {
        n=n*.92+rand(4)-2;
        y=206+i*38+22*Math.sin((x+i*71)/127)+10*Math.sin(x/39)+5*Math.sin(x/17)+n+(south?-19:0);
        c.lineTo(x,y);
      }
      c.lineTo(w,h);c.fillStyle=['#775885','#433e73','#252752'][i];c.fill();
    }
    for(let i=0;i<1600;i++){
      const x=rand(w),y=241+rand(110)+22*Math.sin(x/142);
      const col=['#fbc47e','#70e7db','#fefdc4','#d05736'][Math.floor(rand(4))];
      rect(c,col,x,y,.5+rand(2),.4+rand(1));
    }
    function tower(x,y,b,step,tint){
      const windows=['#ffc86a','#ffdead','#94d5e0','#ffd07c','#58afb6','#ffc776'];
      rect(c,tint,x,y,b,h-y);
      rect(c,'#66405188',x+b*.78,y,b*.22,h-y);
      const roofs=rand();if(roofs>.45)rect(c,tint,x+4,y-step,b*.35,step);
      if(roofs>.8) {
        rect(c,tint,x+b*.67,y-b*.43,1,b*.43);
        dot(c,'#ff5d43',x+b*.67,y-b*.43,1.3);
      }
      const col=windows[Math.floor(rand(windows.length))];
      for(let cy=y+5;cy<h-3;cy+=step*1.12){
        for(let cx=x+3;cx<x+b-step*.67;cx+=step*.8){
          const bright=rand();
          c.globalAlpha=bright>.65 ? .29+Math.min(.71,rand(.94)): .035+rand(.088);
          const light=rand()>.86?'#ffe9b0':col;
          const size=step*(.34+rand(.23));
          rect(c,light,cx,cy,size,step*.43);
          if(bright>.966)haze(c,cx+size*.5,cy+size*.5,step*1.52,light,.41);
        }
      }
      c.globalAlpha=1;
    }
    for(let layer=0;layer<3;layer++){
      let x=-12;
      while(x<w) { const b=13+rand(22)+layer*12;
        tower(x,242+layer*55+rand(85),b,4+layer*2,['#243150','#15243c','#0a152b'][layer]);x+=b+rand(8); }
    }
    const tx=south?335:721;
    tower(tx,173,68,9,'#162439');tower(tx+71,223,46,8,'#122136');
    if(!south)tower(98,211,85,11,'#17273f');
    else {
      tower(751,251,79,6,'#1a2842');
      tower(652,272,95,9,'#0e2032');
    }
    for(let i=0;i<26;i++){
      const x=rand(w),y=320+rand(178);
      const col=rand()>.5?'#ff8141':'#26bdcc';haze(c,x,y,10+rand(31),col,.3);dot(c,col,x,y,1.7);
    }
    for(let j=0;j<2;j++) {
      const x=(south?150:540)+j*72,y=357+j*34;
      c.save();c.translate(x,y);
      const col=j===0?'#ec5a44':'#28cdd0';
      rect(c,'#0d1c2a',-8,-10,17,84);
      haze(c,0,23,50,col,.23);
      ['ホテル','珈琲店'][j].split('').forEach((a,i)=>text(c,a,0,2+i*19,14,col));
      c.restore();
    }
    rect(c,gradient(c,0,0,0,h,'#080a231c',[.5,'#0c174700'],'#080d268c'),0,0,w,h);
    paper(c,w,h,.064);
  };



  const offerings=['フライドポテト','ピーナッツ','ポテトチップス','サンドイッチ'];
  paint.menuCard=(c,w,h)=>{
    const dark='#2a2820',hot='#a23319';
    rect(c,'#f1debb',0,0,w,h);
    rect(c,hot,0,0,11,h);rect(c,hot,18,0,2,h);
    c.save();c.translate(37,21);letterhead(c,253,78);c.restore();
    line(c,hot,2,37,110,291,110);
    text(c,'お つ ま み',161,135,22,hot,mincho,700);
    line(c,hot,2,37,151,291,151);
    for(let i=0;i<4;i++){
      const y=188+i*60;
      text(c,offerings[i],38,y,23,dark,mincho,600,'left',184);
      text(c,'一皿',274,y,16,hot,mincho);
      line(c,'#9b7955',1,38,y+28,290,y+28);
    }
    text(c,'軽 食　・　お 飲 物',162,437,17,hot,mincho);
    paper(c,w,h,.33);
  };
  paint.menu=(c,w,h)=>{
    const red='#a32916',jade='#1c5147',pale='#eedfaa';
    rect(c,pale,0,0,w,h);rect(c,jade,0,0,w,12);rect(c,red,0,243,w,13);
    rect(c,jade,557,20,70,215);
    'お品書き'.split('').forEach((a,i)=>text(c,a,592,58+i*47,43,pale,jp,900));
    [...offerings,'ギムレット','白ワイン','ウイスキーロック','ビール'].forEach((s,i)=>{
      const x=521-i*65;line(c,'#98744591',1,x+26,26,x+26,228);
      s.split('').forEach((a,j)=>text(c,a==='ー'?'丨':a,x,44+20*j,20,j%4===0&&i%2===0?red:jade,jp,900));
      dot(c,red,x,220,4);
    });
    paper(c,w,h,.36);
  };



  paint.vinyl=(c,w,h)=>{
    const g=c.createConicGradient ? c.createConicGradient(.74,128,128) : c.createLinearGradient(0,0,256,256);
    for(let i=0;i<2;i++){
      ['#0c0a10','#11131a','#56555c','#17171e','#2f2c33','#11111b','#0c0a10'].forEach((col,j)=>g.addColorStop(i*.5+j/12,col));
    }
    rect(c,g,0,0,w,h);
    for(let r=44;r<126;r+=1.3)ring(c,'#06040ab5',128,128,r,.65);
    for(const r of [44,63,87,104,121,127])ring(c,'#090911',128,128,r,1.8);
    ring(c,'#f3d9cc52',128,128,125,.8);
    dot(c,'#15141c',128,128,43);
  };
  paint.label=(c,w,h)=>{
    rect(c,'#d8561e',0,0,w,h);dot(c,'#eeb75f',64,64,59);
    ring(c,'#552113',64,64,55,1);ring(c,'#552113',64,64,51,.7);
    text(c,'J A Y',64,37,20,'#311818','Georgia');text(c,'RECORDS',64,49,6,'#311818','Arial');
    text(c,'A',34,64,10,'#311818','Arial');text(c,'33⅓',93,64,8,'#311818','Arial');
    text(c,'MONO  710',64,85,8,'#311818','Arial');text(c,'NIGHT PRESS',64,96,6,'#311818','Arial');
    dot(c,'#120b09',64,64,4);paper(c,w,h,.32);
  };
  for(let i=0;i<5;i++)paint['brew'+i]=(c,w,h)=>{
    const [bg,ink,symbol,t]=[
      ['#e7dcb6','#9c2117','麦','LAGER'],['#173e32','#c8ae69','樽','RESERVE'],
      ['#e6bf7d','#35242c','星','MALT'],['#8d231a','#f7da89','山','BLEND'],['#e1cc93','#1d3435','金','DRY']
    ][i];
    rect(c,bg,0,0,w,h);
    rect(c,ink,2,2,92,116);rect(c,bg,4,4,88,112);
    rect(c,ink,7,9,82,13);text(c,'瓶　詰',48,16,9,bg,mincho);
    ring(c,ink,48,54,24,1.5);text(c,symbol,48,55,33,ink);
    text(c,['ビール','ウイスキー','麦酒','ウイスキー','白ワイン'][i],48,92,17,ink,mincho,900,'center',77);
    line(c,ink,1,16,102,80,102);text(c,'特　製',48,109,8,ink,mincho);
    paper(c,w,h,.4);
  };
  function stars(c,w,h,n){
    for(let i=0;i<n;i++){
      const x=rand(w),y=rand(h),r=rand(1.7);
      dot(c,'#ffe8b9',x,y,r);
      if(r>1.56){line(c,'#fffabc',.9,x-5,y,x+5,y);line(c,'#fffabc',.9,x,y-5,x,y+5);}
    }
  }
  function rocket(c,x,y,theta,sz){
    c.save();c.translate(x,y);c.rotate(theta);c.scale(sz,sz);
    shape(c,'#ffb233','M-16 51 Q-8 74 1 124 Q10 77 17 51Z');
    shape(c,'#fffcad','M-12 51 L0 102 L12 51Z');
    shape(c,'#ef4a27','M-16 -7 Q-56 26 -41 78 Q-28 43 2 47 Q25 44 42 79 Q49 23 14 -5Z');
    shape(c,'#ffebc1','M0 -84 Q-39 -29 -16 51 L16 51 Q38 -26 0 -84Z');
    shape(c,'#eb3727','M0 -84 Q-11 -64 -15 -48 L15 -48 Q10 -69 0 -84Z');
    dot(c,'#da571f',0,-16,17);dot(c,'#175862',0,-16,13);dot(c,'#8bd2be',-3,-20,7,4,-.8);
    rect(c,'#e83922',-17,30,34,8);c.restore();
  }
  paint.pinball=(c,w,h)=>{
    rect(c,gradient(c,0,0,0,h,'#092739','#066476','#0a3544'),0,0,w,h);stars(c,w,h,150);
    dot(c,'#ed5c26',74,119,63);dot(c,'#fdb12a',65,111,55);
    ring(c,'#ee6731',74,119,68,4);
    for(let i=0;i<7;i++)line(c,'#d95428',2,5,120+i*6,117,120+i*6);
    rocket(c,90,116,.55,1.08);
    c.save();c.transform(1,-.05,-.13,1,12,10);
    text(c,'ROCKET',328,83,91,'#b52f1d','Arial Black,Arial',900,'center',345);
    text(c,'ROCKET',325,76,91,'#ffda78','Arial Black,Arial',900,'center',345);
    c.restore();
    text(c,'ロ  ケ  ッ  ト',319,137,20,'#ffce69',jp,800);
    rect(c,'#ffd663',184,155,268,73);rect(c,'#260f17',189,160,258,63);
    neon(c,'#f54a1d',()=>text(c,'092500',318,197,58,'#ffa440','monospace',700));
    for(let i=0;i<2;i++)for(let j=0;j<28;j++)dot(c,'#fff8b6',13+j*18,10+i*235,3);
    paper(c,w,h,.3);
  };
  paint.pinboard=(c,w,h)=>{
    rect(c,'#112733',0,0,w,h);stars(c,w,h,160);
    for(let i=0;i<3;i++){
      c.save();c.translate(i===1?w:0,0);if(i===1)c.scale(-1,1);
      if(i<2) {
        line(c,'#ed5b38',10,16,433,16,75,64,24,128,24);
        line(c,'#e7c674',3,28,426,28,84,67,36,128,36);
        for(let l=0;l<5;l++){
          const x=32,y=227+l*29;
          dot(c,'#a33727',x,y,13);ring(c,'#f9d984',x,y,13);
          c.save();c.translate(x,y);if(i)c.scale(-1,1);text(c,(l+1+i*5)+'',0,0,15,'#ffe698','Arial');c.restore();
        }
        line(c,'#f8b650',7,18,351,62,384,83,372);
        line(c,'#d84629',7,18,365,62,398,83,386);
      }else{
        dot(c,'#c74a22',128,124,62);rocket(c,129,160,.12,1.2);
        text(c,'ROCKET',128,331,40,'#ffc460','Arial Black,Arial',900);
        const pts=[];
        for(let k=0;k<10;k++){
          const a=k*Math.PI/5, d=k%2?14:35;
          pts.push([128+Math.sin(a)*d,387-Math.cos(a)*d]);
        }
        line(c,'#f49c46',2,...pts.flat(),...pts[0]);
        for(const [x,y] of pts)dot(c,'#ffe585',x,y,4.2);
      }
      c.restore();
    }
    paper(c,w,h,.25);
  };
  paint.letter=(c,w,h)=>{
    rect(c,'#eed7a7',0,0,w,h);
    for(let i=0;i<8;i++)rect(c,'#b39d6c',22,37+i*16,w-44,.7);
    line(c,'#d99886',1,41,12,41,h-9);
    for(let l=0;l<7;l++){
      let x=l?46:123,y=34+l*16;
      while(x<211 && (l!==6||x<133)) {
        const len=4+rand(23);
        c.beginPath();c.moveTo(x,y);
        for(let a=1;a<len;a++)c.lineTo(x+a,y+rand(2)-Math.sin(a*2.7)*rand(7));
        c.strokeStyle='#414046';c.lineWidth=.9;c.stroke();x+=len+rand(8);
      }
    }
    line(c,'#b49a7b',1.5,85,0,85,181);line(c,'#f9e3b8',1.3,86,0,86,181);
    text(c,'鼠',203,148,18,'#45404c');paper(c,w,h,.35);
  };
  paint.tv=(c,w,h)=>{
    const ink='#1c272b';
    rect(c,'#718684',0,0,w,h);
    for(let i=0;i<270;i++){
      const p=rand(9)+1;
      rect(c,rand()>.42?'#c5dad765':'#10132655',rand(w),rand(h),p,rand(3));
    }
    rect(c,ink,0,105,w,87);rect(c,'#667575',0,111,w,38);
    // A baseball broadcast on a little monochrome CRT.
    dot(c,'#a6bab2',129,139,112,39);
    shape(c,ink,'M32 137L132 112L211 138L131 164Z');
    shape(c,'#96a5a1','M46 137L132 117L198 138L131 158Z');
    for(const [x,y] of [[131,106],[199,130],[68,80],[57,124],[166,89],[131,146],[106,142]]) {
      dot(c,'#121c1d',x,y,3);rect(c,'#d3d8ce',x-3,y+3,6,9);rect(c,ink,x-3,y+11,2,5);rect(c,ink,x+1,y+11,2,5);
    }
    rect(c,'#202829',13,14,100,26);text(c,'B  ２ー１  W',63,27,15,'#d6ebe2');
    text(c,'野球中継',208,27,15,'#d6ebe2');
    for(let i=0;i<h;i+=3)rect(c,'#0c171a66',0,i,w,1.5);
    rect(c,stops(c.createRadialGradient(128,96,55,128,96,160),['#18262000','#071112b9']),0,0,w,h);
    paper(c,w,h,.77);
  };



  // One continuous mountain skyline. The autumn morning and the former
  // shoreline are separate layers so the two views can be compared in situ.
  paint.morning=paint.morning2=paint.sea=(c,w,h,key)=>{
    const sea=key==='sea';
    c.scale(w/1024,h/512); w=1024;h=512;
    rect(c,gradient(c,0,0,0,272,...(sea ? ['#070f27','#243f60','#d37b5e'] : ['#96bcc8','#eacdb2','#ffe1a3'])),0,0,w,h);
    if(sea){dot(c,'#fff6dd',665,152,7);haze(c,665,152,55,'#8bd6ef',.4);}
    else {dot(c,'#fff8e2',608,165,21);haze(c,608,165,203,'#fff3da',.88);}
    for(let layer=0;layer<4;layer++){
      const colors=['#a6826a','#a95231','#9f321b','#59352d'];
      const foliage=['#cd4314','#ae2719','#cf642e','#e4923b','#db8a26','#6d522f','#ae2022'];
      for(let x=0;x<w;x++){
        const s=(x+layer*39);
        const y=144+layer*34+22*Math.sin(s/85)+8*Math.sin(x/22)+5*Math.sin(s/12)+rand(5);
        rect(c,sea?['#394c65','#263a57','#253852','#0b1d30'][layer]:colors[layer],x,y,1,h-y);
        if(!sea)for(let k=0;k<8;k++){
          c.globalAlpha=.4+rand(.48);
          dot(c,foliage[Math.floor(rand(foliage.length))],x+rand(10),y+rand(77),1+rand(4),2+rand(4));
          c.globalAlpha=1;
        }
      }
    }
    if(sea){
      rect(c,gradient(c,0,255,0,200,'#7698a7','#284460','#0b142b'),0,257,w,255);
      for(let i=0;i<3200;i++){
        const x=rand(w),y=257+rand(250);
        rect(c,Math.abs(x-665)<rand(80)?'#ffcd9488':'#a2dbff29',x,y,1+rand(17),rand(1.7));
      }
    } else {
      for(let i=0;i<90;i++){
        const x=rand(w),y=288+rand(109),d=15+rand(54);
        rect(c,'#7c584b',x,y,d,238);
        rect(c,'#a97b5f',x+4,y,d-4,222);
        for(let yy=y+4;yy<h;yy+=10)for(let j=7;j<d-6;j+=7)rect(c,'#4e4b47',x+j,yy,4,6);
      }
    }
    paper(c,w,h,.17);
  };

  paint.beer=(c,w,h)=>{
    const dark='#45200b',amber='#be4c07',glint='#f8b122';
    rect(c,gradient(c,0,0,w,0,amber,[.19,dark],[.24,glint],[.28,dark],[.34,'#ee9211'],[.47,amber],[.62,'#d96f0b'],[.68,glint],[.73,dark],[.82,'#e79513'],amber),0,0,w,h);
    rect(c,gradient(c,0,0,0,h,'#4e1b0ce8',[.16,'#35080016'],[.6,'#dd610900'],[.87,'#ffb416a6'],[.97,'#ffe273d9'],'#e68e208a'),0,0,w,h);
    for(let i=0;i<450;i++){
      const x=rand(w),y=rand(h),r=rand(1.35)+.42;
      dot(c,'#ee8d172c',x,y,r);ring(c,'#fce26e7d',x,y,r,.55);
      dot(c,'#fff6cabf',x-r*.36,y-r*.35,r*.49);
    }
    for(const [x,y,a,b] of [[145,8,7,213],[159,13,2,146],[187,36,13,92],[211,71,2,111],[254,16,2,65],[319,18,3,185],[343,22,10,224],[361,31,2,152],[419,9,10,175],[487,18,5,199]]) {
      const col=x===187||x===343?'#fff9bd6a':'#ffe6bfa3';
      rect(c,gradient(c,0,y,0,b,'#ffffff00',[.13,col],[.51,col],'#fff4cf00'),x,y,a,b);
      rect(c,'#fbfff0e8',x+1,y+17,1.3,36);
    }
    rect(c,'#fff8c480',0,4,w,1.4);rect(c,'#fff2a45c',0,h-19,w,2);
    paper(c,w,h,.12);
  };
  paint.foam=(c,w,h)=>{
    rect(c,gradient(c,0,0,0,h,'#fff2cb','#ffedc4','#d8bc88'),0,0,w,h);
    for(let i=0;i<1380;i++){
      const x=rand(w),y=rand(h),r=rand(1.8)+.3;
      dot(c,'#a3773449',x,y,r);dot(c,'#fff9dccc',x-r*.29,y-r*.33,r*.75);
    }
    paper(c,w,h,.16);
  };

})();
