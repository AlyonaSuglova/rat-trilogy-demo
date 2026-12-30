/* Jay's bar · «Прилив» and «Ракета». The physics runs in playfield units. */
(() => {
  'use strict';
  const W = 384, H = 610, MID = 176.5, LAUNCH = 358.5, R = 8.6;
  const STEP = 1 / 240, TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const dist2 = (a,b) => (a.x-b.x)**2 + (a.y-b.y)**2;
  const mirror = x => 2 * MID - x;
  const amount = n => String(n).padStart(6,'0');
  const arc = (cx, cy, rx, ry, start, end, samples) => Array.from({length:samples+1}, (_,i) => {
    const a = start + (end-start)*i/samples;
    return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)];
  });
  const rim = [[10,475],...arc(192,121,182,111,Math.PI,TAU,48),[374,H]];
  const guide = [...arc(192,121,151,80,5.16,TAU,20),[343,H]];
  const sides = [x=>x, mirror];
  const aprons = sides.map(x=>[[x(10),475],[x(91),535]]);
  const slings = sides.map(x=>[[x(48),426],[x(97),496],[x(48),465]]);
  const upper = [[10,203],[50,246]];

  const wheelAwards=[300,500,700,400,900,400,700,500];
  // Saved physics is independent of canvas size and the host (bar or games).
  const saveKey=wind=>'rat-pinball-1-'+(window.TRIAL?'trial-':'reader-')+(wind?'tide':'rocket');
  const temporary=new Map();
  const validScore=n=>Number.isInteger(n)&&n>=0&&n<=999999;
  const vector=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<1e9);
  const numbers=['time','power','prize','lastSpin','gate','breeze','drum','reward',
    'startAngle','drumStart','drumSweep','rad','lodged','launched','lastCup','drainTime','spring','shot'];
  function validRun(p,wind){
    return p&&p.wind===wind&&['ready','spring','play'].includes(p.phase)&&validScore(p.score)&&
      [3,4].includes(p.turns)&&Number.isInteger(p.turn)&&p.turn>0&&p.turn<=p.turns&&
      numbers.every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<1e9)&&p.shot>0&&
      typeof p.saved==='boolean'&&typeof p.armed==='boolean'&&
      Number.isInteger(p.cup)&&p.cup>=-1&&p.cup<(wind?1:2)&&
      vector(p.ball,4)&&p.ball[0]>=0&&p.ball[0]<=W&&p.ball[1]>=0&&p.ball[1]<=H+R&&
      vector(p.bats,wind?8:6)&&vector(p.targets,wind?6:10)&&vector(p.pads,wind?3:4)&&vector(p.slings,2);
  }
  function load(wind){
    const key=saveKey(wind);
    let data=temporary.get(key);
    if(!data)try{data=JSON.parse(localStorage.getItem(key))}catch{}
    const run=validRun(data?.run,wind)?data.run:null;
    return {run,best:Math.max(validScore(data?.best)?data.best:0,run?.score||0)};
  }
  function write(wind,data){
    const key=saveKey(wind);
    try{localStorage.setItem(key,JSON.stringify(data));temporary.delete(key)}
    catch{temporary.set(key,data)}
  }
  window.pinballStatus=volume=>{
    const {run,best}=load(Number(volume)===0);
    return {active:!!run,score:run?.score??0,ball:run?.turn??1,best};
  };
  function machine(wind=false,run=null) {
    const ball = {x:LAUNCH,y:508,vx:0,vy:0};
    const pads = (wind?[[MID,137],[93,103],[260,103]]:[[105,144],[235,137],[174,216],[277,278]]).map(([x,y])=>({x,y,hit:-10}));
    const pockets = wind?[{x:MID,y:290,vx:230,vy:-560}]:
      [{x:66,y:85,vx:410,vy:255},{x:289,y:195,vx:-390,vy:265}];
    const rotor = wind?{x:MID,y:290}:{x:171,y:81};
    // A flipper points towards the centre. Its relative angle is mirrored on the right.
    const bats = [[91,535,1,71],[262,535,-1,71],...(wind?[[59,212,1,59],[294,212,-1,59]]:[[50,246,1,60]])].map(([x,y,dir,len])=>
      ({x,y,dir,len,angle:.46,speed:0}));
    const bank=wind?3:5;
    const targets = Array.from({length:bank*2},(_,i)=>({
      x:i<bank?22:331, y:wind?286+(i%bank)*55:291+(i%bank)*28, lit:false, hit:-1
    }));
    const walls = [];
    function segments(path, radius, elasticity, kind='') {
      for (let i=1;i<path.length;i++) {
        const [x,y] = path[i-1], [xx,yy] = path[i];
        const dx = xx-x, dy = yy-y, margin = radius+R;
        walls.push({x,y,dx,dy,den:dx*dx+dy*dy,radius,elasticity,kind,hit:-1,
          left:Math.min(x,xx)-margin,right:Math.max(x,xx)+margin,
          top:Math.min(y,yy)-margin,bottom:Math.max(y,yy)+margin});
      }
    }
    segments(rim,2,.56);
    segments(guide,2,.48);
    segments([[262,20],[257,50]],1.5,.4,'gate');
    for (const edge of wind?[...aprons,...sides.map(x=>[[x(10),156],[x(59),212]])]:[...aprons,upper]) segments(edge,10,.32,'apron');
    for (const [a,b,c] of slings) {
      segments([a,b],3,.67,'sling');
      segments([b,c,a],3,.41);
    }
    const s = {
      wind,ball,pads,bats,targets,rotor,pockets,slings:walls.filter(w=>w.kind==='sling'),
      phase:'ready', score:0, turn:1, turns:3, time:0, power:0, prize:0, lastSpin:-2,
      collected:0, left:false,right:false, cup:null, saved:false, gate:0,
      breeze:0,drum:0,reward:0,shoot,step,checkpoint
    };
    let armed=true,startAngle=0,drumStart=0,drumSweep=0,rad=0;
    let lodged = 0, launched = 0, lastCup = -1, drainTime = 0, spring = 0, shot = 0;
    // Keep cup and wheel timing, not just the ball coordinates. Held controls
    // always release on exit, so the launch spring cannot fire by itself.
    if(run){
      for(const key of ['phase','score','turn','turns','saved',...numbers])if(key in s)s[key]=run[key];
      ({armed,startAngle,drumStart,drumSweep,rad,lodged,launched,lastCup,drainTime,spring,shot}=run);
      [ball.x,ball.y,ball.vx,ball.vy]=run.ball;
      s.cup=pockets[run.cup]||null;
      bats.forEach((b,i)=>{b.angle=run.bats[2*i];b.speed=run.bats[2*i+1]});
      targets.forEach((t,i)=>{t.hit=run.targets[i];t.lit=t.hit>=0;if(t.lit)s.collected++});
      for(const key of ['pads','slings'])s[key].forEach((p,i)=>{p.hit=run[key][i]});
    }
    function checkpoint(){
      if(!shot||s.phase==='over'||(s.phase==='drain'&&s.turn===s.turns))return null;
      const {phase,score,turn,turns,saved,time,power,prize,lastSpin,gate,breeze,drum,reward}=s;
      const data={wind,phase,score,turn,turns,saved,time,power,prize,lastSpin,gate,breeze,drum,reward,
        armed,startAngle,drumStart,drumSweep,rad,lodged,launched,lastCup,drainTime,spring,shot,
        cup:pockets.indexOf(s.cup),ball:[ball.x,ball.y,ball.vx,ball.vy],
        bats:bats.flatMap(b=>[b.angle,b.speed]), targets:targets.map(t=>t.hit),
        pads:pads.map(p=>p.hit),slings:s.slings.map(w=>w.hit)};
      // Leaving during the short drain animation has already cost this ball.
      if(phase==='drain')Object.assign(data,{phase:'ready',turn:turn+1,saved:false,breeze:0,armed:true});
      if(data.phase==='ready'){data.ball=[LAUNCH,508,0,0];data.power=0}
      return data;
    }
    function ready() {
      s.phase='ready';
      s.breeze=0;armed=true;
      s.power=0;
      Object.assign(ball,{x:LAUNCH,y:508,vx:0,vy:0});
    }
    function shoot(power) {
      if (s.phase !== 'ready') return;
      s.phase='spring';
      s.power=clamp(power,0,1);
      spring=s.power;
      shot++;
      ball.y=508+46*spring;
      launched=s.time;
    }
    function score(value) { s.score=Math.min(999999,s.score+value); }

    // Shared closest-point contact for rails and moving, tapered flipper rubbers.
    // The local surface speed is omega cross r. Only motion into the surface rebounds.
    function contact(w,bat) {
      const t = clamp(((ball.x-w.x)*w.dx+(ball.y-w.y)*w.dy)/w.den,0,1);
      const rx = t*w.dx, ry = t*w.dy;
      const dx = ball.x-(w.x+rx), dy = ball.y-(w.y+ry);
      const limit = R+(bat ? 10-4*t : w.kind==='apron' ? 5+5*t : w.radius), d2 = dx*dx+dy*dy;
      if (d2>=limit*limit) return;
      const d = Math.sqrt(d2)||.001, nx = dx/d, ny = dy/d;
      ball.x+=nx*(limit-d);
      ball.y+=ny*(limit-d);
      const arm = (rx*ny-ry*nx);
      const vn = ball.vx*nx+ball.vy*ny-(bat ? bat.speed*bat.dir*arm : 0);
      if (vn>=0) return;
      const restitution=bat ? .47 : ball.x>254 && ball.y<122 ? .02 : w.elasticity;
      let impulse = -vn*(1+restitution);
      if (w.kind==='sling' && vn < -70 && s.time-w.hit>.2 && t>.02 && t<.98) {
        impulse+=265;
        score(100);
        w.hit=s.time;
      }
      ball.vx+=nx*impulse;
      ball.vy+=ny*impulse;
      if (bat) {
        bat.speed-=bat.dir*arm*impulse/(bat.len*bat.len*15);
        const drag = Math.abs(bat.speed)>1 ? .12 : .004;
        const friction = clamp((ball.vy*nx-ball.vx*ny)*drag,-impulse*.16,impulse*.16);
        ball.vx+=friction*ny;
        ball.vy-=friction*nx;
      }
    }
    function actuate(b) {
      const up=b.dir===1?s.left:s.right;
      // The coil accelerates first, then the end stop absorbs the stroke.
      b.speed=clamp(b.speed+(up?-490:236)*STEP,-17,11);
      b.angle+=b.speed*STEP;
      if (b.angle<-.49 || b.angle>.46) {
        b.angle=clamp(b.angle,-.49,.46);
        b.speed=Math.abs(b.speed)>3 ? -b.speed*.11 : 0;
      }
      b.dx=b.dir*b.len*Math.cos(b.angle);
      b.dy=b.len*Math.sin(b.angle);
      b.den=b.len*b.len;
    }
    function switches() {
      for (const p of pads) {
        const d2=dist2(p,ball);
        if (d2>(R+22)**2) continue;
        const d=Math.sqrt(d2)||1, nx=(ball.x-p.x)/d, ny=(ball.y-p.y)/d;
        ball.x=p.x+nx*(R+22);
        ball.y=p.y+ny*(R+22);
        const vn=nx*ball.vx+ny*ball.vy;
        if (vn>=0) continue;
        const kick=s.time-p.hit>.11;
        const impulse=kick ? Math.max(405,-vn*.8+125)-vn : -1.45*vn;
        ball.vx+=nx*impulse;
        ball.vy+=ny*impulse;
        if (kick) {p.hit=s.time; score(500);}
      }
      if (!wind && s.time-s.lastSpin>.18 && Math.abs(ball.x-rotor.x)<25 && Math.abs(ball.y-rotor.y)<10) {
        s.lastSpin=s.time;
        ball.vy*=.93;
        score(300);
      }
      for (const t of targets) {
        if (t.lit || Math.abs(ball.x-t.x)>R+6 || Math.abs(ball.y-t.y)>R+10) continue;
        t.lit=true; t.hit=s.time; s.collected++;
        score(s.breeze?6000:3000);
        ball.vx=(t.x<MID?1:-1)*Math.max(238,Math.abs(ball.vx)*.82);
        if (s.collected===targets.length) {
          score(10000); s.turns++; s.prize=s.time;
        }
      }
      if(wind&&ball.y>422)armed=true;
      if ((!wind||armed)&&s.time-lastCup>1.25) for (const p of pockets) {
        if (dist2(ball,p)>(wind?47:13)**2) continue;
        if(wind){
          armed=false;startAngle=Math.atan2(ball.y-p.y,ball.x-p.x);rad=Math.hypot(ball.y-p.y,ball.x-p.x);
          drumStart=s.drum;
          const slot=(Math.floor(s.time*37)+shot*3)%8;
          drumSweep=TAU*1.5+(8-slot)*TAU/8-(drumStart%TAU)-Math.PI;
          if(drumSweep<TAU*1.33)drumSweep+=TAU;
          s.reward=wheelAwards[slot];
          s.lastSpin=s.time
        }
        s.cup=p; lastCup=s.time;
        if(!wind)score(1500);
        break;
      }
    }
    function move() {
      if (s.cup) {
        const p=s.cup;
        if(wind){
          // The tide pool winds in, then releases the ball past the top pair.
          const t=clamp((s.time-lastCup)/1.08,0,1),k=1-(1-t)**2;
          s.drum=drumStart+drumSweep*k;
          const end=TAU*2.75+Math.sin(drumStart+s.lastSpin*3.48)*.96;
          const a=startAngle+(end-startAngle)*k,r=rad-13*Math.sin(Math.PI*t);
          ball.x=p.x+Math.cos(a)*r;ball.y=p.y+Math.sin(a)*r;
          if(t<1)return;
          s.drum%=TAU;s.cup=null;score(s.reward);s.breeze=1;
          ball.vx=510*Math.cos(a);ball.vy=510*Math.sin(a)
        }else{
          ball.x+=(p.x-ball.x)*.22;ball.y+=(p.y-ball.y)*.22;
          if(s.time-lastCup<.32)return;
          s.cup=null;ball.vx=p.vx;ball.vy=p.vy
        }
      }
      if(s.breeze&&s.time-s.lastSpin>3.1)s.breeze=0;
      ball.vy+=(wind?630:680)*STEP;
      const damping=1-.104*STEP;
      ball.vx*=damping; ball.vy*=damping;
      ball.x+=ball.vx*STEP; ball.y+=ball.vy*STEP;
      const opening=ball.y<60 && ball.x>235 && ball.x<295 && ball.vx<0;
      s.gate=clamp(s.gate+STEP*(opening?23:-9),0,1);
      for (const w of walls) {
        if (ball.x<w.left||ball.x>w.right||ball.y<w.top||ball.y>w.bottom) continue;
        if (w.kind==='gate' && (ball.vx<0||s.gate>.15)) continue;
        contact(w);
      }
      for (const b of bats) contact(b,b);
      switches();
      const speed=Math.hypot(ball.vx,ball.vy);
      if (speed>1240) {
        ball.vx*=1240/speed; ball.vy*=1240/speed;
      }
      // A held flipper is a legitimate cradle. Only free a stationary, unheld ball.
      lodged=speed<25 && !s.left && !s.right ? lodged+STEP : 0;
      if (lodged>.77) {
        ball.vx=ball.x<MID?120:-120; ball.vy=-240;
        lodged=0;
      }
      if (ball.y>H+R || (ball.y>555 && (ball.x<94 || ball.x>259) && ball.x<343)) {
        if (ball.x>343 || (s.time-launched<2.8 && !s.saved)) {
          s.saved=true;
          ready();
        } else {
          s.phase='drain'; drainTime=s.time;
        }
      }
    }
    function step() {
      s.time+=STEP;
      for (const bat of bats) actuate(bat);
      if (s.phase==='ready') ball.y=508+46*s.power;
      if (s.phase==='spring') {
        const t=clamp((s.time-launched)/.055,0,1);
        s.power=spring*(1-t*t);
        ball.y=508+46*s.power;
        if (t===1) {
          // A slight, repeatable offset as each new ball settles in the groove.
          ball.vx=2.3*Math.sin((shot-1)*2.1);
          ball.vy=-(975+247*spring);
          s.phase='play';
        }
      } else if (s.phase==='play') move();
      else if (s.phase==='drain' && s.time-drainTime>.44) {
        if (s.turn===s.turns) s.phase='over';
        else {s.turn++; s.saved=false; ready();}
      }
    }
    return s;
  }

  // Print the field once at screen density. The clear perimeter allows
  // the same moving light as on the library screen to wash around the rails.
  function table(canvas, s, quiet) {
    const back=document.createElement('canvas');
    const ink=back.getContext('2d'), live=canvas.getContext('2d');
    const wind=s.wind;
    const lime=wind?'#e6ff7c':'#e0ff5a', frost=wind?'#f4fcff':'#f5f5ff', lilac=wind?'#83f3df':'#bbb1ff', rose=wind?'#ff8b57':'#ff689e', dark=wind?'#082a34':'#101022';
    let c=ink;

    function line(points,color,width=1,fill=null){
      c.beginPath();c.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
      if(fill){c.closePath();c.fillStyle=fill;c.fill();}
      if(color){c.lineWidth=width;c.strokeStyle=color;c.stroke();}
    }
    function disk(x,y,r,fill,border,width=1){
      c.beginPath();c.arc(x,y,r,0,TAU);
      if(fill){c.fillStyle=fill;c.fill();}
      if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke();}
    }
    function light(x,y,r,color){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    function gradient(g,...stops) {
      stops.forEach(([at,color])=>g.addColorStop(at,color));return g;
    }
    function lettering(x,y,value,size,color,face='"JetBrains Mono", monospace',weight=400){
      c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
      c.font=weight+' '+size+'px '+face;c.fillText(value,x,y);
    }
    function shine(x,y,r,color){
      c.save();c.translate(x,y);
      c.fillStyle=color;c.beginPath();c.moveTo(0,-r);
      for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,r*.88,0);c.rotate(Math.PI/2)}
      c.fill();c.restore();
    }
    function tube(points,tint,width=2){
      line(points,tint+'10',width+11);
      line(points,tint+'25',width+5);
      line(points,tint,width);
    }
    // The sea and the dial share the same sunset as the glass on the cabinet.
    // Paint the emulsion and the pool of reflected light once per resize.
    function tidePrint(){
      const y=290;
      const outside=[...rim.slice(0,-1),[374,579],...arc(LAUNCH,579,15.5,15.5,0,Math.PI,17),[343,475]];
      c.save();
      const sky=gradient(c.createLinearGradient(0,0,0,580),[0,'#08091c'],[.27,'#0e1840'],[.50,'#254777'],[.64,'#397889'],[.66,'#387781'],[.661,'#11505f'],[.91,'#06172c'],[1,'#0a0a16']);
      line([...outside,[262,535],[MID,595],[91,535],[10,475]],null,0,sky);c.clip();
      light(24,234,216,'#197babcc');light(321,207,200,'#683ab8b5');
      light(164,301,155,'#e0848f7d');light(180,358,100,'#ffaa8654');
      const dusk=gradient(c.createLinearGradient(0,317,0,383),[0,'#ffb19600'],[1,'#ffbb957a']);
      c.fillStyle=dusk;c.fillRect(0,317,343,66);
      let seed=1970;
      const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let j=0;j<90;j++)disk(8+rnd()*332,26+235*rnd(),rnd()*.68+.1,'#eef5ff48');
      // Ripples lengthen and spread towards the player.
      for(let j=0;j<560;j++){
        const d=rnd()**1.6,x=9+rnd()*334,py=383+d*166;
        const w=(.05+rnd())*(12+23*d);
        c.fillStyle='rgba(123,239,235,'+((1-d)*rnd()*.29)+')';c.fillRect(x,py,w,.5+d*.65)
      }
      for(let j=0;j<134;j++){
        const d=rnd()**1.85,w=(12+rnd()*66)*(1-d*.61);
        const x=MID+(rnd()-.5)*(28+d*85);
        c.fillStyle='rgba(255,209,165,'+(rnd()*.67*(1-d))+')';c.fillRect(x-w*.5,383+d*130,w,.65)
      }
      const sunset=gradient(c.createLinearGradient(10,0,343,0),[0,'#c7ebff18'],[.36,'#ffdbb699'],[.5,'#fff4d8'],[.64,'#ffbf9299'],[1,'#b4ceff18']);
      line([[10,383],[343,383]],sunset,.8);
      line([[LAUNCH,122],[LAUNCH,610]],'#0a1430eb',31);
      // A subtle, stable film texture without overlaid noise on the controls.
      for(let j=0;j<35000;j++){
        c.fillStyle=j%2?'#ffffff0d':'#06061417';
        c.fillRect(rnd()*W,rnd()*H,.79,.79)
      }
      c.beginPath();c.rect(0,0,343,H);c.clip();
      c.globalCompositeOperation='destination-in';
      c.fillStyle=gradient(c.createLinearGradient(0,480,0,580),[0,'#000'],[1,'#0000']);c.fillRect(0,0,W,H);
      c.restore();
      const silver=gradient(c.createLinearGradient(0,0,332,444),[0,'#dcd5ff'],[.36,'#5bf5fa'],[.53,'#f8f6ff'],[.74,'#9088fa'],[1,'#86ffe9']);
      tube(outside,'#458edd',1.8);line(outside,silver,1.3);
      tube(guide.slice(0,-1).concat([[343,475]]),'#a6bafa',1.38);
      for(let i=0;i<57;i++){
        const yy=138+i*6.28,half=i%5?2.2:5.35;
        line([[LAUNCH-half,yy],[LAUNCH+half,yy]],i%5?'#b1dae968':'#c3efeb',.92)
      }
      for(let i=0;i<=70;i++){
        const a=Math.PI+i*Math.PI/70,x=Math.cos(a),v=Math.sin(a),l=i%5?2.3:5.5;
        line([[192+174*x,121+103*v],[192+(174-l)*x,121+(103-l)*v]],i%5?'#9ce7ff62':'#bcfff5c3',.9)
      }
      for(const {x,y} of s.pads){
        light(x,y,53,'#76fcffa8');disk(x,y+3,23,'#0d1533c2');
        disk(x,y,22,'#0b172b','#bafefc',1.15);
        const opal=gradient(c.createRadialGradient(x-6,y-9,1,x,y,23),[0,'#feffea'],[.25,'#caffee'],[.55,'#73edd8'],[.82,'#468fc9'],[1,'#5443aa']);
        disk(x,y,18,opal);lettering(x,y+.75,'500',11,'#093349',undefined,500);
        for(let i=0;i<2;i++)line(arc(x,y,27,27,i*Math.PI+.4,i*Math.PI+2.7,30),'#a4fff7a6',.72)
      }
      for(const x of sides){
        // The rails and the four flipper pivots share the actual collision points.
        for(const rail of [[[x(10),156],[x(59),212]],[[x(10),475],[x(91),535]]]){
          line(rail,'#0c0b27bb',10);tube(rail,'#6fa9ed',1.8);line(rail,'#dbfeff',1)
        }
        for(let j=0;j<2;j++){
          const yy=497+12*j;
          line([[x(10),yy],[x(84),yy+55],[x(118),yy+55]],j?'#79f8f070':'#ccfcfeb0',.9)
        }
        for(let i=0;i<3;i++){
          const yy=286+55*i;
          const pad=gradient(c.createLinearGradient(x(9),yy,x(54),yy),[0,'#151c46f0'],[1,'#0c1948a0']);
          line([[x(10),yy-20],[x(42),yy-9],[x(42),yy+9],[x(10),yy+20]],'#b1f3ff6e',.86,pad);
          line([[x(42),yy-8],[x(42),yy+8]],'#dbfaff',1.7)
        }
      }
      for(const [a,b,d] of slings){
        line([a,b,d,a],'#d9f4ffc0',1.3,'#0d1d39');
        tube([a,b],'#74fbe1',2.45);
        for(const [x,y] of [a,b,d])disk(x,y,3.8,'#0d1226','#e1fff9',1.24)
      }
      // A cold rim behind the warm lunar dial makes each award legible.
      light(MID,y,122,'#ff947989');
      disk(MID,y+2,83,'#09162bc4','#c7fcff99',.95);
      disk(MID,y,77,'#0c1631c4','#d4e3ff7c',.75);
      for(let i=0;i<80;i++){
        const a=i/80*TAU,x=Math.cos(a),v=Math.sin(a),l=i%10?1.7:5;
        line([[MID+x*(74-l),y+v*(74-l)],[MID+x*74,y+v*74]],i%10?'#cfd7ecaa':frost,1)
      }
      for(let j=0;j<2;j++){
        const a=j?Math.PI:0;
        line(arc(MID,y,89,89,a-.69,a+.69,48),'#ffdfd2bd',.94)
      }
      light(MID,204,21,'#ffd47691');
      line([[MID-7,200],[MID+7,200],[MID,212]],null,0,lime);
      light(MID,421,31,'#15172ccd');
      lettering(MID,422,'潮',19,'#fff7dd','"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif');
    }
    function drum(t){
      const y=290;
      c.save();c.translate(MID,y);c.rotate(s.drum);
      for(let i=0;i<8;i++){
        if(i)c.rotate(TAU/8);
        const active=Math.cos(s.drum+i*TAU/8)>.924;
        if(active)line(arc(0,0,66,66,-Math.PI*.61,-Math.PI*.39,18),lime,1.9);
        lettering(0,-56,wheelAwards[i],12,active?lime:frost);
        disk(25.15,-60.72,1.12,'#bec9ff9c')
      }
      c.restore();
      const px=MID+Math.cos(t*.74)*6,py=y+Math.sin(t*.86)*5;
      const orb=gradient(c.createRadialGradient(px-12,py-16,1,MID,y,45),
        [0,'#fffff8'],[.31,'#ffeec7'],[.68,'#ffbb88'],[.92,'#ff826b'],[1,'#d26b89']);
      light(MID,y,71,'#ff9b67a6');
      disk(MID,y,41,orb);
      if(s.cup||s.breeze){
        light(MID,207,36,'#d9ff76b3');
        if(s.breeze)lettering(MID,y,'×2',20,'#17152a')
      }
      // One moving highlight per half-ring and a broken reflection on the water.
      for(let j=0;j<2;j++){
        const a=Math.sin(t*.72)*.66+j*Math.PI,x=MID+Math.cos(a)*89,v=y+Math.sin(a)*89;
        light(x,v,10,'#b4ffff8e');disk(x,v,1.96,frost)
      }
      for(let i=0;i<18;i++){
        const x=MID+Math.sin(i*7.19+t*.64)*(28+i),v=384+i*3.13+Math.sin(i+t)*1.3;
        const w=(1+Math.cos(1.7*t+i))*(16-i*.54);
        line([[x-w,v],[x+w,v]],'rgba(255,235,190,'+(.34-i*.014)+')',.9)
      }
    }
    function fixed(){
      c=ink;
      c.clearRect(0,0,W,H);if(wind){tidePrint();return}
      // The launch lane and both lower drains are part of the silhouette.
      c.save();
      const bounds=[...rim.slice(0,-1),[374,579],...arc(358.5,579,15.5,15.5,0,Math.PI,12),[343,475],[262,535],[176,591],[91,535],[10,475]];
      const field=gradient(c.createLinearGradient(0,0,0,H),[0,'#101026'],[.28,'#0c0b1c'],[.68,'#131027'],[1,'#0a0a13']);
      line(bounds,null,0,field);c.clip();
      {
      light(272,72,187,'#5b43e487');light(30,343,236,'#3f27a1b0');
      light(266,315,144,'#ed4ba227');light(300,542,180,'#2854cc83');
      light(84,84,135,'#584ca137');
      // Thin measuring dots and a few glints of starlight.
      for(let y=13;y<591;y+=13)for(let x=14;x<378;x+=13){
        disk(x,y,.76,'#e1ddff1c');
      }
      for(const [x,y,r] of [[53,175,4],[131,58,3.8],[275,109,3.1],[244,209,5],[122,240,2.4],[263,390,5],[87,418,3.8],[285,454,1.8]]){
        shine(x,y,r,'#ebeaffda');
      }
      for(const [x,y,len] of [[64,320,40],[216,263,71],[258,371,44],[75,113,36],[149,173,68]]){
        const trail=c.createLinearGradient(x,y,x+len,y-len*.38);
        trail.addColorStop(0,'#dad8ff00');trail.addColorStop(1,'#dad8ffbc');
        line([[x,y],[x+len,y-len*.38]],trail,.75);
      }
      }
      // Fade the open drain into the light below the flippers, leaving the
      // launch lane at full opacity.
      c.beginPath();c.rect(0,0,343,H);c.clip();
      c.globalCompositeOperation='destination-in';
      c.fillStyle=gradient(c.createLinearGradient(0,488,0,576),[0,'#000'],[1,'#0000']);
      c.fillRect(0,0,W,H);
      c.restore();

      const crown=arc(192,121,182,111,Math.PI,TAU,55);
      const outside=[[10,475],...crown,[374,579],...arc(LAUNCH,579,15.5,15.5,0,Math.PI,13),[343,475]];
      tube(outside,'#918aff',1.8);
      line(outside,frost,.69);
      tube(guide.slice(0,-1).concat([[343,475]]),'#a29cff',1.35);
      // Thin radial tick marks echo the reading progress control.
      for(let i=0;i<=68;i++){
        const a=Math.PI+i*Math.PI/68,cs=Math.cos(a),sn=Math.sin(a);
        const scale=i%5?2.45:5.7;
        line([[192+174*cs,121+103*sn],[192+(174-scale)*cs,121+(103-scale)*sn]],i%5?'#b8afff8a':frost,i%5?.7:1);
      }
      {
      // The glow and the sign of the central planet match the volumes.
      const cx=MID,cy=328,r=62;
      light(cx,cy,134,'#c8fa6177');
      light(cx+12,cy-7,112,'#dde4ff61');
      c.save();c.translate(cx,cy);c.rotate(-.403);
      const orbit=(a,b,color,width)=>{
        c.beginPath();c.ellipse(0,0,109,23,0,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
      };
      orbit(Math.PI,TAU,'#eeedffbc',.92);
      disk(0,0,r,gradient(c.createRadialGradient(-12,-27,1,1,-17,80),
        [0,'#ffffff'],[.27,'#fffef7'],[.67,'#e2fe5f'],[.85,'#b4bae0'],[1,'#6859ef']));
      orbit(0,Math.PI,'#fffeff',1.2);
      c.restore();
      // Negative space around the name leaves the ball easy to follow.
      lettering(cx,413,'ロ ケ ッ ト',13,'#eeeeff','"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif');
      }
      // Bumpers and invisible-depth catch cups have contrasting interiors.
      for(const p of s.pads){
        const {x,y}=p;
        light(x,y,49,'#b5a2ff7b');
        disk(x,y+3,23,'#0d0b2f');
        disk(x,y,22,gradient(c.createRadialGradient(x-6,y-9,1,x,y,23),
          [0,'#746ab6'],[.65,'#352974'],[1,'#16143c']),lilac,1.65);
        disk(x,y,17,'#070719','#8c81f7',1);
        disk(x,y,10,'#19143e',lime,1.6);
        disk(x,y,3.6,lime);light(x,y,16,'#e4ff6f56');
      }
      for(const {x,y} of s.pockets){
        light(x,y,34,'#fa467260');
        disk(x,y,16,'#07070f',rose,1.4);
        disk(x,y,11,null,'#fc579b60',.85);
        for(let i=0;i<6;i++)disk(x+19*Math.sin(i*TAU/6),y+19*Math.cos(i*TAU/6),1,'#ffa8c6');
      }
      for(const side of sides){
        // Fixed rails taper to the same pin radius as the bats.
        const rail=[[side(10),474],[side(91),535]];
        line(rail,'#4e4b7f',9);line(rail,'#0d0b19',6);line(rail,lilac,1.5);
        for(let j=0;j<2;j++){
          const y=505+j*15;
          tube([[side(14),y],[side(97),y+62],[side(127),y+62]],(j?'#8171ee':'#b0a5ff'),1.28);
        }
        // Shift the pins inward to keep them physically on the elastic.
        const path=[[side(48),426],[side(97),496],[side(48),465],[side(48),426]];
        line(path,'#c0bbff',1.45,'#1c1738');
        tube([path[0],path[1]],'#ffa1cd',2.55);
        line([[side(55),450],[side(55),461],[side(76),475]],rose,1.25);
        for(const [x,y] of path.slice(0,3))disk(x,y,3.4,'#0f0b22','#ffc9db',1.15);
      }
      if(!wind){line(upper,'#4e4a77',9);line(upper,dark,6);line(upper,lilac,1.5)}
      for(let i=0;i<57;i++){
        const y=138+i*6.28,half=i%5?2.2:5.35;
        line([[LAUNCH-half,y],[LAUNCH+half,y]],'#d2d3ff55',.97);
      }
      // Table score markers record the ten drop targets and give a spare ball.
      line([[119,459],[234,459]],'#9c99c140',.7);
    }

    function bat(b,down) {
      c.save();c.translate(b.x,b.y);c.scale(b.dir,1);c.rotate(b.angle);
      const n=b.len;
      c.beginPath();c.arc(0,0,9.3,Math.PI*.5,Math.PI*1.5);
      c.arc(n,0,5.7,-Math.PI*.5,Math.PI*.5);c.closePath();
      if(wind){c.shadowColor='#d6fe7388';c.shadowBlur=down?14:6}
      c.fillStyle=down?lime:'#0b0b16';c.fill();
      c.strokeStyle=down?'#ffffff':lime;c.lineWidth=2.3;c.stroke();
      disk(0,0,4.85,down?dark:lime);
      line([[11,0],[n-5,0]],down?'#303317':'#d7f875a0',1.14);
      c.restore();
    }
    function draw(time=0) {
      c=live;c.clearRect(0,0,W,H);c.drawImage(back,0,0,W,H);
      const t=quiet?0:time/1000;
      if(wind)drum(t);
      const gate=.165+s.gate*1.29;
      line([[262,20],[262-Math.sin(gate)*30,20+Math.cos(gate)*30]],'#d3cbff',1.5);
      disk(262,20,3.55,dark,frost,1.25);
      for(const target of s.targets){
        const {x,y,lit,hit}=target;
        if(lit&&!quiet&&s.time-hit<.36){
          c.globalAlpha=1-(s.time-hit)/.36;light(x,y,36,'#e3ff70db');c.globalAlpha=1;
        }
        if(lit) light(x,y,17,'#d7ff32ad');
        disk(x,y,lit?4.6:6.8,lit?lime:'#0a0b1a',lit?frost:lilac,1.2);
        if(!lit)disk(x,y,2,lilac);
      }
      for(let i=0;i<s.targets.length;i++){
        const x=MID+(i-(s.targets.length-1)/2)*(wind?19:12);
        line([[x,452],[x,465]],i<s.collected?lime:'#8482ae',2.5);
      }
      if(s.prize){
        light(MID,437,28,'#dcff6477');shine(MID,437,8,lime);
      }
      for(const p of s.pads){
        const k=(s.time-p.hit)/.435;
        if(k>1)continue;
        c.globalAlpha=quiet?.38:(1-k)**1.35;
        light(p.x,p.y,51,'#f1ff8ef2');disk(p.x,p.y,16,'#f3ffd9');
        if(!quiet)disk(p.x,p.y,23+22*k,null,lime,1.55);
        c.globalAlpha=1;
      }
      for(const w of s.slings){
        if(s.time-w.hit<.15)line([[w.x,w.y],[w.x+w.dx,w.y+w.dy]],frost,4);
      }
      if(!wind){const {x,y}=s.rotor,dt=s.time-s.lastSpin;
      const spin=quiet?1:Math.cos(TAU*4*(1-Math.min(1,dt/.95))**2);
      c.save();c.translate(x,y);c.scale(1,spin);
      line([[-22,0],[22,0]],lilac,1);
      disk(-22,0,2.4,frost);disk(22,0,2.4,frost);
      c.fillStyle=dt<.5?frost:lime;c.fillRect(-16,-8,32,16);
      lettering(0,1,'300',11,dark);c.restore()}
      for(const b of s.bats) bat(b,b.dir>0?s.left:s.right);
      // Orbital satellite and the force gauge move even before launch.
      const a=quiet?.54:(t*.83+.54)%TAU;
      const ox=Math.cos(a)*109,oy=Math.sin(a)*23;
      if(!wind&&(a<=Math.PI||Math.hypot(ox,oy)>62)){
        c.save();c.translate(MID,328);c.rotate(-.403);
        light(ox,oy,12,'#ffb3cfb8');disk(ox,oy,3,rose);c.restore();
      }
      const y0=519+46*s.power;
      for(let i=0;i<10;i++){
        const y=y0+6+(580-y0)*i/10;
        line([[352.5,y],[364.5,y+2]],i<9*s.power?lime:'#d0caff',1.45);
      }
      line([[350,y0],[367,y0]],lime,3.5);
      for(let i=0;i<7;i++){
        const y=453-13*i;
        line([[352,y],[358.5,y-5],[365,y]],s.power*7>=i+1?lime:'#aaa5ed',1.45);
      }
      if(s.power){
        const h=352*s.power;
        light(LAUNCH,490-h,20,'#e4ff627b');
        line([[LAUNCH,490],[LAUNCH,490-h]],lime,1.87);
      }
      if(!['drain','over'].includes(s.phase)){
        const b=s.ball;
        if(!quiet&&!s.cup&&Math.hypot(b.vx,b.vy)>160){
          const x=b.x-b.vx*.028,y=b.y-b.vy*.028;
          const ray=c.createLinearGradient(x,y,b.x,b.y);
          ray.addColorStop(0,wind?'#66ffee00':'#fb479000');ray.addColorStop(1,wind?'#aaffefdc':'#ffc4dfba');
          line([[x,y],[b.x,b.y]],ray,R*1.5);
        }
        c.save();c.translate(b.x,b.y);
        if(s.cup&&!wind)c.scale(.75,.75);
        if(wind)light(0,0,23,'#001039fa');else if(Math.hypot(b.x-MID,b.y-328)<80)light(0,0,20,'#731542d5');
        light(0,0,26+(s.phase==='ready'?Math.cos(t*3)*4:0),wind?'#82fffbdc':'#ff4d9dd9');
        disk(0,0,R,gradient(c.createRadialGradient(-2,-3,.5,0,0,R),[0,'#fff'],[.36,'#fff6fb'],[.83,wind?'#87fff1':'#ff78b6'],[1,wind?'#44d1ff':'#fc3585']));
        c.restore();
      }
    }
    function resize(scale=clamp(canvas.getBoundingClientRect().width*devicePixelRatio/W,1.5,3.2)){
      for(const ctx of [ink,live]){
        ctx.canvas.width=Math.round(W*scale);
        ctx.canvas.height=Math.round(H*scale);
        ctx.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);
        ctx.lineCap=ctx.lineJoin='round';
      }
      fixed();draw(performance.now());
    }
    return {resize,draw};
  }
  window.drawPinballCover=(canvas,volume)=>{
    table(canvas,machine(Number(volume)===0),true).resize(1);
  };
  const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  const pauseIcon=icon('M8 5v14m8-14v14'), playIcon=icon('M7 5v14l11-7z');
  const flipper=`
    <svg viewBox="0 0 174 76" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M5 3V19L29 37" stroke-width="2.4" stroke-linecap="round"/>
      <g class="pb-bat">
        <path d="M29 22L147 26A11 11 0 0 1 147 48L29 52A15 15 0 0 1 29 22Z"
              fill="#0b0b16" stroke-width="4"/>
        <circle cx="29" cy="37" r="8" fill="currentColor" stroke="none"/>
        <path d="M48 37H139" opacity=".48" stroke-width="1.5" stroke-linecap="round"/>
      </g>
    </svg>`;
  const layout = wind=>`
    <div class="pb-dawn" aria-hidden="true"></div>
    <div class="pb-frame">
      <button type="button" class="pb-back">${icon('M21 12H3m8-8-8 8 8 8')}<span></span></button>
      <button type="button" class="pb-pause" aria-label="Пауза" aria-keyshortcuts="P">${pauseIcon}</button>
      <div class="pb-status">
        <div class="pb-mark">${wind?'Прилив':'Ракета'} <span lang="ja">${wind?'潮':'ロケット'}</span></div>
        <div class="pb-score" role="status" aria-label="Счёт">000000</div>
        <div class="pb-record">${wind?'<span>Прилив <b>潮</b></span><span class="pb-motto">Мишеней <b>6</b></span>':'Рекорд Крысы <b>92 500</b>'}</div>
        <div class="pb-round">Шар <b>1 / 3</b></div>
      </div>
      <div class="pb-well">
        <canvas tabindex="-1" width="384" height="610" aria-label="${wind?'Пинбол «Прилив». Слева и справа по два рычага':'Пинбол «Ракета». Слева два рычага, справа один'}"></canvas>
        <div class="pb-shade" hidden>
          <div class="pb-result"></div>
          <div class="pb-personal"></div>
          <div class="pb-detail"></div>
          <button type="button" class="pb-continue"></button>
          <button type="button" class="pb-restart" hidden>Начать заново</button>
        </div>
      </div>
      <div class="pb-controls">
        <div class="pb-hint" aria-live="polite"></div>
        <button type="button" class="pb-launch" aria-keyshortcuts="Space" aria-label="Пуск">
          <svg class="pb-charge" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5">
            <path pathLength="100" stroke-linecap="round" stroke-dasharray="0 100" />
          </svg>
          <span class="pb-verb">Пуск</span><kbd>Пробел</kbd><span class="pb-percent"></span>
        </button>
        <div class="pb-flips" hidden>
          <button type="button" class="pb-left" aria-label="Левые рычаги" aria-keyshortcuts="ArrowLeft A">${flipper}</button>
          <button type="button" class="pb-right" aria-label="${wind?'Правые рычаги':'Правый рычаг'}" aria-keyshortcuts="ArrowRight D">${flipper}</button>
        </div>
      </div>
    </div>`;

  window.mountPinball=function mountPinball(host,options={}) {
    const wind=Number(options.volume)===0;
    const quiet=options.reduced??matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch=matchMedia('(pointer:coarse)').matches;
    const root=document.createElement('div');
    root.className='pb-game '+(wind?'pb-wind':'pb-rocket');
    root.classList.toggle('pb-quiet',quiet);
    root.setAttribute('role','region');
    root.setAttribute('aria-label',wind?'Пинбол «Прилив»':'Пинбол «Ракета»');
    root.innerHTML=layout(wind);
    host.replaceChildren(root);
    const el=name=>root.querySelector('.pb-'+name);
    const canvas=root.querySelector('canvas'), launch=el('launch'), left=el('left'), right=el('right');
    const score=el('score'), round=el('round').querySelector('b'), hint=el('hint'), flips=el('flips');
    const pause=el('pause'), shade=el('shade'), resume=el('continue'),restart=el('restart');
    const backLabel=options.backLabel||'В бар';
    el('back').querySelector('span').textContent=backLabel;
    el('back').setAttribute('aria-label',backLabel);
    const listeners=new AbortController();
    const on=(obj,name,fn,capture=false)=>obj.addEventListener(name,fn,{capture,signal:listeners.signal});
    const held=new Map();
    const stored=load(wind);
    let game=machine(wind,stored.run), board=table(canvas,game,quiet);
    let lastIdle=0, frame=0, last=0, bank=0, disposed=false, paused=!!stored.run, charging=null;
    let best=stored.best,lastSave=game.time,dirty=false;
    function save(){
      if(!dirty)return;
      best=Math.max(best,game.score,load(wind).best);
      write(wind,{best,run:game.checkpoint()});
      dirty=false;lastSave=game.time;
    }
    let leftUntil=0,rightUntil=0,prevScore=-1,previous='';
    const charge=launch.querySelector('path'), percent=el('percent');
    // Match the exact outline of the responsive capsule, starting at its crown.
    function fitCharge(){
      const w=launch.clientWidth,h=launch.clientHeight;
      if(!w||!h)return;
      const r=h/2-3;
      charge.setAttribute('d','M'+w/2+' 3 H'+(w-h/2)+'a'+r+' '+r+' 0 0 1 0 '+(2*r)+'H'+h/2+'a'+r+' '+r+' 0 0 1 0 '+(-2*r)+'Z');
    }
    function tension(power){
      const f=power*100;
      charge.setAttribute('stroke-dasharray',f.toFixed(2)+' 100');
      percent.textContent=Math.round(f)+'%';
      launch.classList.toggle('pb-max',power>=1);
    }
    function sync() {
      if(prevScore!==game.score) {
        score.textContent=amount(game.score);
        prevScore=game.score;
      }
      const state=paused?'pause':game.phase;
      const label=state+'-'+game.turn+'-'+game.turns+'-'+game.saved+'-'+!!charging+'-'+game.collected+'-'+game.breeze+'-'+!!game.cup;
      if(previous===label)return;
      previous=label;
      const done=state==='over', ready=state==='ready';
      root.dataset.phase=state;
      round.textContent=game.turn+' / '+game.turns;
      pause.hidden=done;
      pause.innerHTML=paused?playIcon:pauseIcon;
      pause.setAttribute('aria-label',paused?'Снять с паузы':'Пауза');
      launch.hidden=!ready;
      flips.hidden=ready||done||paused;
      shade.hidden=!paused&&!done;
      if(paused||done) {
        el('result').textContent=paused?'Пауза':'Игра окончена';
        const tip=wind?'Попадите в барабан, чтобы удвоить очки за мишени':'Сбейте 10 мишеней для дополнительного шара';
        el('personal').textContent='Личный рекорд  '+amount(best);
        el('detail').textContent=paused?tip:'Ваш счёт  '+amount(game.score);
        resume.textContent=paused?'Продолжить':'Ещё раз';
        restart.hidden=!paused||!game.checkpoint();
        hint.textContent='';
        resume.focus({preventScroll:true});
      } else if(ready) {
        tension(0);
        el('verb').textContent='Пуск';
        hint.textContent=charging?'Отпустите, чтобы запустить шар':game.saved?'Шар возвращён':touch?'Зажмите кнопку и отпустите':'Зажмите кнопку или пробел';
      } else if (state==='drain') hint.textContent='Шар потерян';
      else if(game.prize) hint.textContent='Дополнительный шар';
      else if(wind&&game.cup) hint.textContent='Барабан вращается';
      else if(game.breeze) hint.textContent='+'+game.reward+' · мишени ×2';
      else if(wind&&!game.collected) hint.textContent='Цельтесь в барабан между рычагами';
      else if(!game.collected) hint.textContent=touch?'Нажимайте по краям поля':'Управляйте стрелками';
      else hint.textContent='Мишени  '+game.collected+' / '+game.targets.length;
    }
    function keys() {
      let a=false,b=false;
      for(const value of held.values()) {
        if(value==='left')a=true;
        if(value==='right')b=true;
      }
      game.left=a||game.time<leftUntil;
      game.right=b||game.time<rightUntil;
      left.classList.toggle('pb-pushed',game.left);
      right.classList.toggle('pb-pushed',game.right);
    }
    function hold(id,action,y=0) {
      if(disposed||paused||held.has(id))return;
      if(action==='launch') {
        if(game.phase!=='ready'||charging)return;
        charging={id,start:performance.now(),y,drag:0};
        launch.classList.add('pb-pushed');
      } else {
        if(!['play','spring'].includes(game.phase))return;
        if(action==='left')leftUntil=game.time+.078;
        else rightUntil=game.time+.078;
      }
      held.set(id,action);
      keys(); sync(); wake();
    }
    const force=()=>clamp(Math.max(charging.drag,(performance.now()-charging.start)/850),0,1);
    function release(id,cancel=false) {
      if(!held.delete(id))return;
      if(charging?.id===id) {
        if(!cancel) {
          game.shoot(force());
          dirty=true;save();
          canvas.focus({preventScroll:true});
        } else {game.power=0;game.ball.y=508;board.draw(performance.now());}
        charging=null;
        launch.classList.remove('pb-pushed');
      }
      keys(); sync(); wake();
    }
    function clear() {
      held.clear(); charging=null;
      launch.classList.remove('pb-pushed');
      leftUntil=rightUntil=0;
      if(game.phase==='ready'){game.power=0;game.ball.y=508;}
      keys();
    }
    function toggle() {
      if(game.phase==='over'||disposed)return;
      clear();
      paused=!paused;
      if(paused)save();
      last=0;
      sync(); wake();
      if(!paused)(game.phase==='ready'?launch:canvas).focus({preventScroll:true});
    }
    function reset() {
      if(disposed||(!paused&&game.phase!=='over'))return;
      clear();last=bank=0;
      paused=false;
      game=machine(wind);
      dirty=true;save();
      board=table(canvas,game,quiet);
      board.resize();
      sync();wake();
      launch.focus({preventScroll:true});
    }
    function close() {
      if(disposed)return;
      save();
      if(options.close)options.close(); else destroy();
    }
    function suspend() {
      if(!paused&&['spring','play','drain'].includes(game.phase))toggle();
      else if(charging){clear();sync();wake();}
      save();
    }
    function wake() {
      if(!disposed&&!frame)frame=requestAnimationFrame(tick);
    }
    function tick(now) {
      frame=0;
      if(disposed||paused||document.hidden||game.phase==='over') {last=0;return;}
      if(game.phase==='ready'&&!charging){
        if(!quiet){
          if(now-lastIdle>=1000/24){lastIdle=now;board.draw(now)}
          wake();
        }
        return;
      }
      if(charging){
        game.power=force();
        tension(game.power);
      }
      bank+=last?clamp((now-last)/1000,0,.065):1/60;
      last=now;
      if(game.left||game.right) keys();
      const before=game.phase;
      while(bank>=STEP){
        game.step();
        bank-=STEP;
      }
      if(before!=='ready'){
        dirty=true;
        if(game.time-lastSave>=1||before!==game.phase)save();
      }
      sync();
      board.draw(now);
      if(game.phase==='ready'&&!charging || game.phase==='over') {
        clear(); last=bank=0;
        if(game.phase==='ready'&&!quiet)wake();
      } else wake();
    }
    function point(e) {
      if(e.button!==0||paused||game.phase==='over')return;
      const field=e.currentTarget===canvas;
      const box=field?canvas.getBoundingClientRect():null;
      const action=field?(game.phase==='ready'?'launch':e.clientX<box.left+box.width*.5?'left':'right'):
        e.currentTarget===left?'left':e.currentTarget===right?'right':'launch';
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      hold(e.pointerId,action,e.clientY);
      if(action!=='launch'&&!quiet&&e.pointerType==='touch'&&held.has(e.pointerId))navigator.vibrate?.(9);
    }
    for (const button of [left,right,launch,canvas]) {
      on(button,'pointerdown',point);
      on(button,'pointerup',e=>release(e.pointerId));
      on(button,'pointercancel',e=>release(e.pointerId,true));
      on(button,'lostpointercapture',e=>release(e.pointerId,true));
      if(button!==canvas)on(button,'click',e=>{
        if(e.detail!==0)return;
        hold('access',button===left?'left':button===right?'right':'launch');
        release('access');
      });
    }
    on(root,'pointermove',e=>{
      if(charging?.id===e.pointerId)charging.drag=Math.max(0,(e.clientY-charging.y)/60);
    });
    on(root,'contextmenu',e=>e.preventDefault());
    on(pause,'click',toggle);
    on(el('back'),'click',close);
    on(resume,'click',()=>paused?toggle():reset());
    on(restart,'click',reset);
    const actionMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'launch',ArrowDown:'launch'};
    on(window,'keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||disposed)return;
      if(e.code==='Escape'||e.code==='KeyP') {
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat)(e.code==='Escape'?close:toggle)();
        return;
      }
      const action=actionMap[e.code];
      if(!action||paused||game.phase==='over')return;
      if(e.code==='Space' && e.target.tagName==='BUTTON' && e.target!==launch && root.contains(e.target))return;
      e.preventDefault(); e.stopPropagation();
      if(!e.repeat) hold(e.code,action);
    },true);
    on(window,'keyup',e=>{
      if(!held.has(e.code))return;
      e.preventDefault();e.stopPropagation();
      release(e.code);
    },true);
    on(window,'blur',suspend);
    on(window,'pagehide',suspend);
    on(document,'visibilitychange',()=>{
      if(document.hidden)suspend();
      else if(!paused)wake();
    });
    const dialog=host.closest('dialog');
    if(dialog)on(dialog,'cancel',e=>{e.preventDefault();e.stopImmediatePropagation();close();},true);
    const resize=new ResizeObserver(()=>{if(!disposed){board.resize();fitCharge();}});
    resize.observe(canvas);resize.observe(launch);
    function destroy() {
      if(disposed)return;
      save();
      disposed=true;
      listeners.abort(); resize.disconnect(); cancelAnimationFrame(frame);
      root.remove();
    }
    board.resize();sync();fitCharge();wake();
    if(!paused)canvas.focus({preventScroll:true});
    return {destroy};
  };
})();
