'use strict';
// A single print master for the reader, collection, and 1350 × 1920 PNG.
const plateTitles=[['СЛУШАЙ','ПЕСНЮ ВЕТРА'],['ПИНБОЛ-','1973'],['ОХОТА','НА ОВЕЦ'],['ДЭНС, ДЭНС,','ДЭНС']];
const printColors=[['#8beeff','#b9acff','#475bfb'],['#ffaccc','#ffc6a5','#ea327b'],['#96ffef','#a5d9ff','#04abb6'],['#ffd19d','#ffa3bb','#ff7542']];
const plateDate=ms=>new Date(ms).toLocaleDateString('ru-RU',{year:'numeric',month:'2-digit',day:'2-digit'});
function drawExlibris(canvas,v,date){
 const g=canvas.getContext('2d'),scale=canvas.width/900,tau=Math.PI*2;
 let seed=459+v*777;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.save();g.scale(scale,scale);
 function ramp(grad,...colors){colors.forEach((c,j)=>grad.addColorStop(j/(colors.length-1),c));return grad}
 function sky(y,h,...colors){g.fillStyle=ramp(g.createLinearGradient(0,y,0,y+h),...colors);g.fillRect(0,y,900,h)}
 function glow(x,y,w,h,ang,...colors){
  g.save();g.translate(x,y);g.rotate(ang);g.scale(w,h);
  // Canvas gradients interpolate straight RGB, so fade to the same hue at zero alpha.
  const edge=colors[colors.length-1];
  const end=edge==='white'?'#ffffff00':edge.length===4?edge+'0':edge.slice(0,7)+'00';
  g.fillStyle=ramp(g.createRadialGradient(0,0,0,0,0,1),...colors,end);
  g.fillRect(-1,-1,2,2);g.restore()
 }
 function arc(x,y,rx,ry,r,color,width=2,start=0,end=tau){
  g.beginPath();g.ellipse(x,y,rx,ry,r,start,end);g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function disc(x,y,r,inks){
  g.fillStyle=ramp(g.createRadialGradient(x-.32*r,y-.5*r,r*.03,x,y,r),...inks);
  g.beginPath();g.arc(x,y,r,0,tau);g.fill()
 }
 const [a,b]=printColors[v];
 if(v===0){
  // Air above the sea, striated reflection below.
  sky(0,1280,'#302897','#284ae4','#4884ff','#649bff','#bbacff','#353eec','#10094e');
  glow(0,306,783,520,-.95,'#8a6fff','#784afea9','#a92dfa28');
  glow(920,164,730,310,-.66,'#58faff','#38e2ffa6','#1782fb48');
  glow(135,731,930,532,-.17,'#e1fdff','#74dbffed','#426bff66');
  glow(710,690,680,381,-.46,'#ffecff','#ffbabcdf','#a496ff61');
  const cx=486,y=720;
  glow(cx,y,386,360,0,'#fbfff7','#fcfff9a6','#a3eaff79');
  disc(cx,y,229,['#fffef4','#edfffc','#a2f6ff','#97bdff','#837fff']);
  arc(cx,y,566,74,-.36,'#efffffbe',2.4,0,Math.PI);
  glow(131,906,90,90,0,'#fff','#e8fbff8a');
  disc(131,906,13,['#fff','#ccfaff']);
  sky(809,471,'#8b94fd','#574bfb','#322ad7','#260e83');
  glow(93,951,782,207,-.21,'#01eafa','#1269faba');
  glow(923,990,622,280,-.49,'#ffd7fd','#bf6bffb5','#8351fa4a');
  glow(495,819,374,200,0,'#cfffff','#898dffb8');
  for(let i=0;i<165;i++){
   let t=i/165,yy=811+233*t**1.25,dx=(200+45*t)*(1-t**.7)*(1+random()*.46);
   g.fillStyle=['#ffffff','#affdff','#fec9f8'][i%3];g.globalAlpha=(1-t)*random()*.63;
   g.fillRect(490-dx+65*Math.sin(i*.18)*t,yy,dx*2,random()*2.2+1)
  }
  g.globalAlpha=1;
  for(let i=0;i<26;i++){
   g.beginPath();
   for(let x=0;x<=900;x+=4)g.lineTo(x,827+i*7.7+Math.sin(x*.012+i*.1)*(5+i*.63)+Math.cos(x*.004-i*.15)*9)
   g.strokeStyle=i%4?'#e7ffff68':'#ffecffb2';g.lineWidth=1.6;g.stroke()
  }

 }else if(v===1){
   // Light trails around the steel ball.
   sky(0,1280,'#66155f','#ba125a','#e61670','#fa428c','#811b69','#4a0650');
   glow(967,26,680,654,.3,'#ec83fd','#6312e6af','#5410cd56');
   glow(45,333,873,242,-.76,'#ffb457','#ff70638e','#ff428c55');
   glow(693,1186,710,362,.18,'#ff999f','#fa107f9f','#ee269744');
   glow(0,610,870,780,0,'#ffb385','#ff3886','#f4006799');
   glow(908,735,790,635,-.15,'#3528eb','#1f0cb8','#180492a1');
   glow(430,677,463,462,0,'#f1e4ff','#ff3d8d','#fc409e70');
   const ring=(front)=>{
     for(let j=0;j<5;j++)arc(450,690,582-j*16,159+j*17,-.55,j===0?'#ffffea':'#ffe6d6a1',j===0?4:1.75,front?0:Math.PI,front?Math.PI:tau)
   };
   ring(false);
   disc(450,680,249,['#fffef7','#ffefcc','#ff9a92','#6214bd','#1b093f','#2b1d87','#ffb3cf']);
   glow(329,551,162,94,-.66,'white','#fffade88');
   ring(true);
   glow(755,272,130,162,-.53,'#ffffff','#ff826caa');
   disc(749,267,39,['#ffffff','#fff8cd','#ff7899']);
   glow(155,1029,123,128,0,'#ffe85e','#ff4953bf');
   disc(155,1029,23,['#fff','#ffef5c','#ff694f']);
 }else if(v===2){
   // The star in the fleece, in five soft beams of aurora.
   sky(0,1280,'#072e57','#007869','#12a69b','#12898f','#0f6aaa','#003551');
   glow(160,114,608,466,.53,'#2191ff','#1458f099','#303aff33');
   glow(920,252,711,281,-.93,'#c7ff8b','#09e69caa','#07c0c388');
   glow(34,891,906,370,-.82,'#a4f5ff','#00fee581','#00e6ff45');
   glow(890,965,801,275,-.74,'#a1fcef','#6e6bffbd','#3256f750');
   glow(430,694,745,499,.13,'#c6ffeb','#55f9da','#00b9d1');
   g.save();g.translate(450,746);g.scale(.82,.82);g.translate(-450,-691);
   for(let j=0;j<5;j++){
     const a=j*tau/5-Math.PI/2+.18;
     glow(450+218*Math.cos(a),691+218*Math.sin(a),332,128,a,'#f4ffff','#78ffea','#6ce5fa99')
   }
   for(let i=0;i<64;i++){
     g.beginPath();
     for(let j=0;j<=10;j++){
       const a=j*tau/10-Math.PI/2+.18+i*.0018,r=(j%2?.466:1)*(380-4.1*i);
       g.lineTo(450+r*Math.cos(a),691+r*Math.sin(a))
     }
     g.closePath();g.fillStyle='rgba(0,24,33,.049)';g.fill();
     if(i%8===0){g.strokeStyle='#e7ffdb69';g.lineWidth=1.8;g.stroke()}
   }
   glow(450,691,123,122,0,'#fffdf9','#baffff','#43fbf666');
   disc(450,691,24,['#fff','#dffffc']);g.restore();
 }else{
   // A lit passage between the hotel and the sixteenth floor.
   sky(0,1280,'#79255c','#bc393f','#ff7437','#ffab33','#da2367','#862150');
   glow(852,139,728,652,.4,'#ffda67','#ff7b369e','#ff6f3543');
   glow(30,1089,696,442,-.98,'#ffbb6c','#ff742d9a','#ff745133');
   glow(636,729,768,516,-.48,'#ffba6b','#ff614f','#df40ad72');
   glow(169,396,760,494,.12,'#4142fb','#2506c4a0');
   glow(436,910,730,311,0,'#f9895b','#ff378c','#680abc66');
   g.save();g.translate(450,790);g.scale(.92,.9);g.translate(-450,-762);
   for(let j=0;j<22;j++){
     const width=131*Math.pow(1.071,j),height=width*1.72;
     const x=450-width/2-3*j,y=762-height*.56-3*j;
     g.strokeStyle='rgba(255,215,254,'+(.78-j*.032)+')';
     g.lineWidth=2.8;
     g.strokeRect(x,y,width,height)
   }
   glow(450,735,217,331,0,'white','#ffeeb1','#ff9664ce');
   g.fillStyle='#fffee1';g.fillRect(385,636,130,223);
   glow(450,870,128,502,-.09,'#fff9c9b3','#ffc26485');
   g.save();g.fillStyle='#fffced55';g.beginPath();g.moveTo(385,859);g.lineTo(515,859);g.lineTo(705,1175);g.lineTo(121,1175);g.fill();g.restore();g.restore()
 }
 sky(0,490,'#0809238c','#09082c61','#09082c50','#09082c00');
 sky(1010,270,'#06062300','#0a072549','#0e0b2ba8');
 const grain=document.createElement('canvas');grain.width=grain.height=152;
 const ink=grain.getContext('2d'),bits=ink.createImageData(152,152);
 for(let i=0;i<bits.data.length;i+=4){
  bits.data[i]=bits.data[i+1]=bits.data[i+2]=random()>.5?255:0;
  bits.data[i+3]=random()*13
 }
 ink.putImageData(bits,0,0);g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,900,1280);
 function label(s,x,y,size,weight,align='left',tracking=0,limit=800,color='#fffcff'){
  g.font=weight+' '+size+'px "Helvetica Neue",Helvetica,Arial,"Hiragino Kaku Gothic ProN",sans-serif';
  g.textAlign=align;g.fillStyle=color;
  if('letterSpacing' in g)g.letterSpacing=tracking+'px';
  const w=Math.max(.1,g.measureText(s).width);
  g.save();g.translate(x,y);if(w>limit)g.scale(limit/w,1);
  g.fillText(s,0,0);g.restore()
 }
 label('EX LIBRIS',53,85,36,500,'left',3);
 label(jp[v],850,85,32,400,'right',1,493);
 const words=plateTitles[v];
 const fs=[107,141,148,118][v];
 const inkTitle=ramp(g.createLinearGradient(0,130,770,390),'#ffffff','#f7f8ff',a);
 label(words[0],44,158+fs*.75,fs,700,'left',-fs*.045,806,inkTitle);
 label(words[1],44,158+fs*1.67,fs,700,'left',-fs*.045,806,inkTitle);
 label('Харуки Мураками',51,1205,43,500,'left',-1.6,426);
 label(plateDate(date),850,1204,37,400,'right',.3,338);
 g.restore()
}

function awardShelf(){
 const count=S.awards.filter(Boolean).length;
 return `<section class="awardShelf" aria-label="Экслибрисы">
 <header><h2>Экслибрис</h2><span>${count} / ${BOOKS.length}</span></header>
 <div class="awardRow">${BOOKS.map((book,v)=>{
   const date=S.awards[v];
   const content=date?`<canvas width="225" height="320" aria-hidden="true" data-volume="${v}"></canvas>`:
    `<span aria-hidden="true">${ID(v+1)}</span>${ico('lock',17)}`;
   return act('award:'+v,content,'awardCell',date?'Экслибрис «'+book.title+'» · '+plateDate(date):'Дочитайте «'+book.title+'»',
     `style="--tone:${printColors[v][0]}" ${date?'':'disabled'}`)
 }).join('')}</div>
 ${count===BOOKS.length?'':`<small>${guideMode?'Экслибрис откроется после шестого эпизода':'За каждую дочитанную книгу вы получите экслибрис'}</small>`}
 </section>`
}

function showAward(v,mode){
 const preview=mode==='preview'&&TRIAL;
 if(!preview&&!S.awards[v])return;
 const shelf=mode==='collection',date=preview?Date.now():S.awards[v];
 const next=v+1<BOOKS.length;
 const title=preview?'Экслибрис':shelf?'Мой экслибрис':guideMode?'Демо пройдено':'Книга прочитана';
 const hint=preview?'Так выглядит награда за прочтение книги':shelf?(guideMode?'Демо пройдено ':'Книга прочитана ')+plateDate(date):
   mode==='earned'?'Экслибрис добавлен в коллекцию':'Экслибрис в коллекции с '+plateDate(date);
 const action=preview?'Другой экслибрис':next?'К следующей книге':'Моё чтение';
 const name='Экслибрис «'+BOOKS[v].title+'»', [light,mid,deep]=printColors[v];
 const note=preview||shelf?'<p>'+hint+'</p>':act('awardStats',hint+ico('arrow',16),'awardStats',hint+'. Открыть коллекцию');
 dialog('achievement',title+'. '+name,'<div class="awardStage" style="--foil-a:'+light+';--foil-b:'+mid+';--foil-c:'+deep+'">'+
   '<div class="awardTop">'+btn('close','close','Закрыть','awardClose')+
   (preview?'<span>Предпросмотр</span>':act('awardSave',ico('save',21),'awardSave','Сохранить экслибрис в PNG'))+'</div>'+
   '<h1 class="awardTitle" tabindex="-1" autofocus>'+title+'</h1>'+
   '<div class="awardArt"><div class="awardOrbit" aria-hidden="true"><i></i><i></i></div>'+
   '<div class="awardPaper"><canvas class="exlibris" width="1350" height="1920" role="img" aria-label="'+esc(name)+' · '+plateDate(date)+'"></canvas></div></div>'+
   '<div class="awardInfo">'+note+'</div>'+
   (shelf?'':'<div class="awardButtons">'+act('awardNext',action+ico('arrow',20),'awardAdvance')+'</div>')+
   '</div>');

 const print=$('.exlibris',modal),art=$('.awardArt',modal),paper=$('.awardPaper',art);
 drawExlibris(print,v,date);
 const save=$('.awardSave',modal);
 if(save)save.onclick=()=>{
   print.toBlob(blob=>{
     if(!blob){save.title='Повторить сохранение';save.setAttribute?.('aria-label',save.title);return}
     const url=URL.createObjectURL(blob),a=document.createElement('a');
     a.download='Ex-libris-'+ID(v+1)+'-'+BOOKS[v].title+'.png';a.href=url;
     modal.append(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(url),30000)
   },'image/png')
 };
 const advance=$('.awardAdvance',modal);
 if(advance)advance.onclick=()=>{
   if(preview){showAward((v+1)%BOOKS.length,'preview');return}
   if(next)go('chapters',v+1);else go('stats',v)
 };
 const collection=$('.awardStats',modal);
 if(collection)collection.onclick=()=>go('stats',v);
 if(reduced())return;
 // A loose print catches the light as it is tilted. The PNG stays flat.
 const ease='cubic-bezier(.16,.76,.19,1)';
 art.animate([{opacity:0,translate:'0 24%',rotate:'-7deg',scale:'.84'},
   {opacity:1,translate:'0 -1%',rotate:'1deg',scale:'1.01',offset:.74},
   {opacity:1,translate:'0 0',rotate:'0deg',scale:'1'}],{duration:940,easing:ease});
 floatIn($('.awardTitle',modal),10,0,490);
 floatIn($('.awardInfo',modal),12,245,565);
 if(advance)floatIn(advance,10,380,530);
 art.onpointermove=art.onpointerdown=e=>{
   const box=art.getBoundingClientRect();
   const x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5;
   paper.style.transform='rotateY('+x*14+'deg) rotateX('+(-y*12)+'deg)';
   paper.style.setProperty('--shine',(50+x*105)+'%')
 };
 art.onpointerleave=art.onpointercancel=art.onpointerup=()=>{
   paper.style.transform='none';paper.style.removeProperty('--shine')
 }
}
