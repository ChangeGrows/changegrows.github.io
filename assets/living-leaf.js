/* Living Leaf IV — seven hand-choreographed transformations.
 * The official ChangeGrows leaf is the geometry for every sequence.
 * Scenes are individual moving artworks, not a texture/particle slideshow.
 */
(() => {
  'use strict';
  const host=document.querySelector('[data-living-leaf]');
  const canvas=host&&host.querySelector('canvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  const W=824,H=480,CX=W*.5,CY=H*.52,TAU=Math.PI*2,HOLD=2800,CHANGE=1500,STEP=HOLD+CHANGE;
  const stories=['prism','chrome','origami','butterfly','koi','jellyfish','balloons','paperbird','dandelion','garden','watercolor','starlight'];
  const palette=['#68e5dc','#e7b8fd','#ffbd88','#a5e6ba','#a3c7ff','#f7a4c2'];
  const clockKey='changegrows.living-leaf.motion-art.v5';
  let epoch=Date.now(),active=false,raf=0,last=-Infinity,loaded=false,lastPalette=-1;
  try{const saved=Number(sessionStorage.getItem(clockKey));if(saved>0&&saved<=epoch)epoch=saved;else sessionStorage.setItem(clockKey,String(epoch))}catch(e){}
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const mask=document.createElement('canvas'),surface=document.createElement('canvas');
  const left=document.createElement('canvas'),right=document.createElement('canvas');
  for(const v of [mask,surface,left,right]){v.width=W;v.height=H}
  const m=mask.getContext('2d',{willReadFrequently:true}),s=surface.getContext('2d'),lc=left.getContext('2d'),rc=right.getContext('2d');
  const hash=(n,o=1)=>{const x=Math.sin(n*127.7+o*341.3)*43758.5453;return x-Math.floor(x)};
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,p)=>a+(b-a)*p;
  function grad(g,stops,a=0){const vx=Math.cos(a),vy=Math.sin(a),o=g.createLinearGradient(W*.5-vx*W*.6,H*.5-vy*H*.6,W*.5+vx*W*.6,H*.5+vy*H*.6);stops.forEach((c,i)=>o.addColorStop(i/(stops.length-1),c));return o}
  function disc(g,x,y,r,color){g.beginPath();g.arc(x,y,Math.max(.1,r),0,TAU);g.fillStyle=color;g.fill()}
  function stroke(g,coords,color,w=2){g.beginPath();coords.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=w;g.stroke()}
  function ellipse(g,x,y,rx,ry,angle,col){g.beginPath();g.ellipse(x,y,rx,ry,angle,0,TAU);g.fillStyle=col;g.fill()}
  function polygon(g,vertices,col,edge){g.beginPath();vertices.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill();if(edge){g.lineWidth=1.3;g.strokeStyle=edge;g.stroke()}}
  function source(type,time){
    s.clearRect(0,0,W,H);
    if(type==='prism'){
      s.fillStyle=grad(s,['#8be8ef','#aec6fb','#e9b9f0','#e2fdf2','#a1d0f3'],.4+Math.sin(time*.24)*.13);s.fillRect(0,0,W,H);
      for(let i=-2;i<13;i++){const x=i*93+Math.sin(time*.85)*30;
        polygon(s,[[x-140,0],[x-76,0],[x+200,H],[x+119,H]],'#ffffff17','#ffffff30');
      }
      for(let i=0;i<9;i++){const x=i*129-150+Math.sin(time*.7+i)*14;stroke(s,[[x,0],[x+173,H]],i%2?'#fcffff76':'#79c8f9a2',i%2?3:7)}
    }else if(type==='chrome'){
      s.fillStyle=grad(s,['#151c2a','#9bafc3','#f8fdff','#475568','#fdfaff','#7c99a6','#1b2031'],.16+Math.sin(time*.25)*.08);s.fillRect(0,0,W,H);
      for(let i=0;i<9;i++){let x=((i*127+time*82)%(W+360))-180;polygon(s,[[x-60,0],[x-45,0],[x+65,H],[x+17,H]],'#ffffff28')}
      for(let i=0;i<8;i++)stroke(s,[[i*155-270,0],[i*155-45,H]],'#ddf6ff3a',4);
    }else if(type==='origami'){
      s.fillStyle=grad(s,['#fbeddc','#e8bace','#ded4f4','#c0e5e9'],1.7);s.fillRect(0,0,W,H);
      for(let i=-2;i<11;i++)for(let j=-2;j<8;j++){
        let x=i*100+(j%2)*50,y=j*85;
        polygon(s,[[x,y],[x+102,y-12],[x+54,y+75]],['#ffffff42','#b6a8d34f','#e5a6a54f'][(i+j+30)%3],'#ffffff5e');
        polygon(s,[[x,y],[x+54,y+75],[x-12,y+86]],'#5d698d15');
      }
    }else if(type==='butterfly'){
      s.fillStyle=grad(s,['#a49ef5','#e6a4d0','#ffc7a2','#70e3dc'],.8);s.fillRect(0,0,W,H);
      for(let i=0;i<18;i++){let x=hash(i,3)*W,y=hash(i,5)*H,r=7+hash(i,6)*25;disc(s,x,y,r,'#f9f0e44a');disc(s,x,y,r*.44,'#4338762d')}
      for(let i=0;i<10;i++){stroke(s,[[CX,360],[hash(i,4)*W,hash(i,8)*H]],'#ffffff26',2)}
    }else if(type==='garden'){
      s.fillStyle=grad(s,['#174f43','#3c9a72','#b1e6a7','#5aac82'],.5+Math.sin(time*.2)*.08);s.fillRect(0,0,W,H);
      for(let i=0;i<27;i++){let x=hash(i,2)*W,y=hash(i,5)*H,r=8+hash(i,7)*18;ellipse(s,x,y,r,r*.53,hash(i,8)*TAU,'#d0ffba36')}
      for(let i=0;i<70;i++){let x=hash(i,4)*W,y=hash(i,1)*H;disc(s,x,y,1+hash(i,2)*2,'#eeffd88e')}
      stroke(s,[[CX,447],[CX-21,355],[CX-43,280],[CX-107,205]],'#d1f6bb85',7);
      stroke(s,[[CX,447],[CX+12,343],[CX+42,267],[CX+106,172]],'#d1f6bb85',6);
    }else if(type==='watercolor'){
      s.fillStyle=grad(s,['#f7abc0','#f2d1af','#abd6bd','#80cbd9','#bab8e7'],.9);s.fillRect(0,0,W,H);
      for(let i=0;i<90;i++){const x=hash(i,5)*W,y=hash(i,2)*H,r=6+hash(i,3)*23;ellipse(s,x,y,r,r*.7,hash(i,6)*TAU,
        ['#e988a538','#8aabdb38','#edd09b3c','#9bdfc238'][i%4])}
      for(let i=0;i<17;i++){let x=hash(i,11)*W,y=hash(i,13)*H;stroke(s,[[x,y],[x+30,y+8],[x+48,y+28]],'#ffffff26',3)}
    }else if(type==='starlight'){
      s.fillStyle=grad(s,['#0b1335','#1f3572','#563b8a','#8465ac'],.7);s.fillRect(0,0,W,H);
      for(let i=0;i<190;i++){const x=hash(i,1)*W,y=hash(i,2)*H;disc(s,x,y,.6+hash(i,3)*2.6,i%3?'#d7d7ffca':'#b2fbff')}
      for(let i=0;i<18;i++){let x=hash(i,7)*W,y=hash(i,8)*H;stroke(s,[[x,y],[x+30,y+20],[x+54,y+8]],'#aed5ff47',1.2)}
      let x=CX+Math.sin(time*.4)*135,y=CY+Math.cos(time*.3)*62;
      const glow=s.createRadialGradient(x,y,0,x,y,155);glow.addColorStop(0,'#e3ccff6d');glow.addColorStop(1,'#b8b7ff00');s.fillStyle=glow;s.fillRect(0,0,W,H);
    }
    s.globalCompositeOperation='destination-in';s.drawImage(mask,0,0);s.globalCompositeOperation='source-over';
    return surface;
  }
  function split(){
    lc.clearRect(0,0,W,H);rc.clearRect(0,0,W,H);
    lc.drawImage(surface,0,0);lc.globalCompositeOperation='destination-in';lc.fillStyle='#fff';lc.fillRect(0,0,W*.49,H);lc.globalCompositeOperation='source-over';
    rc.drawImage(surface,0,0);rc.globalCompositeOperation='destination-in';rc.fillStyle='#fff';rc.fillRect(W*.49,0,W*.51,H);rc.globalCompositeOperation='source-over';
  }
  function halves(kind,time,leftAngle,rightAngle,wide=1,offsetY=0){
    source(kind,time);split();
    ctx.save();ctx.translate(CX,425+offsetY);
    ctx.rotate(leftAngle);ctx.scale(wide,1);ctx.translate(-CX,-425);ctx.drawImage(left,0,0);ctx.restore();
    ctx.save();ctx.translate(CX,425+offsetY);
    ctx.rotate(rightAngle);ctx.scale(wide,1);ctx.translate(-CX,-425);ctx.drawImage(right,0,0);ctx.restore();
  }
  function edge(){
    ctx.save();ctx.shadowColor='#c3e9ff';ctx.shadowBlur=13;ctx.globalAlpha=.22;ctx.drawImage(surface,0,0);ctx.restore();
  }
  function livingFlower(x,y,r,bloom,time,i){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(time*1.3+i)*.10);
    for(let k=0;k<5;k++){ctx.save();ctx.rotate(k*TAU/5);ellipse(ctx,0,-r*bloom*.78,r*.48*bloom,r*.9*bloom,0,['#ffe3bc','#eeb2d8','#c9e7d1'][i%3]);ctx.restore()}
    disc(ctx,0,0,Math.max(1.1,r*.28*bloom),'#ffe2a4');ctx.restore();
  }
  function antenna(time){
    ctx.save();ctx.lineCap='round';
    const sway=Math.sin(time*3)*5;
    stroke(ctx,[[CX-7,321],[CX-18,296],[CX-30+sway,275]],'#f7edf0',2.5);
    stroke(ctx,[[CX+7,321],[CX+18,296],[CX+30+sway,275]],'#f7edf0',2.5);
    disc(ctx,CX-30+sway,275,3,'#f8d5fc');disc(ctx,CX+30+sway,275,3,'#f8d5fc');
    ctx.restore();
  }
  function butterflyScene(time,wingAmount=1,raise=0){
    const flap=Math.sin(time*8)*.125*wingAmount;
    halves('butterfly',time,-.09-flap,.09+flap,1-.1*Math.abs(flap),raise+Math.sin(time*2.2)*4);
    ctx.save();ctx.translate(0,raise);
    antenna(time);
    const spine=ctx.createLinearGradient(CX-10,0,CX+12,0);spine.addColorStop(0,'#463c79');spine.addColorStop(.5,'#f4c9e7');spine.addColorStop(1,'#4f397a');
    ellipse(ctx,CX,378,13,65,0,spine);disc(ctx,CX,320,11,'#f9d2e0');ctx.restore();
  }
  function scene(kind,time){
    if(kind==='butterfly'){butterflyScene(time);return}
    if(kind==='origami'){
      halves(kind,time,-.012+Math.sin(time*1.3)*.018,.012-Math.sin(time*1.3)*.018,1);
      return;
    }
    if(kind==='garden'){
      halves(kind,time,-.009+Math.sin(time*1.1)*.014,.009+Math.sin(time*1.1)*.014,1);
      const p=.76+.24*Math.sin(time*.5);
      for(let i=0;i<8;i++){
        const x=235+i*50,y=130+Math.sin(i*1.65+time*.3)*30;
        livingFlower(x,y,5+hash(i,4)*9,p,time,i);
      }
      return;
    }
    source(kind,time);
    ctx.save();ctx.translate(CX,CY);
    const angle=kind==='prism'?Math.sin(time*.55)*.016:kind==='chrome'?Math.sin(time*.7)*.007:kind==='watercolor'?Math.sin(time*.85)*.01:0;
    ctx.rotate(angle);ctx.scale(1+Math.sin(time*1.4)*.006,1+Math.cos(time*1.4)*.006);ctx.translate(-CX,-CY);
    if(kind==='prism'||kind==='chrome')edge();
    ctx.drawImage(surface,0,0);ctx.restore();
    if(kind==='prism'){
      ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.25;ctx.drawImage(surface,Math.sin(time)*5,-2);ctx.restore();
    }
  }
  function blossomTransition(p,time){
    const q=ease(p);
    scene('garden',time);
    ctx.save();ctx.globalAlpha=q;for(let i=0;i<17;i++){let x=240+i*22+Math.sin(time*1.3+i)*14;
      let y=280-Math.sin(q*Math.PI)*45-Math.cos(time*.6+i)*12;
      livingFlower(x,y,10+hash(i,11)*7,Math.sin(q*Math.PI)*.92,time,i);
    }ctx.restore();
    // Pressed flower petals become pools of wet watercolor pigment.
    if(p>.4){const v=ease((p-.4)/.6);source('watercolor',time);ctx.save();
      ctx.beginPath();ctx.ellipse(CX,CY,W*.75*v,H*.80*v,0,0,TAU);ctx.clip();ctx.drawImage(surface,0,0);ctx.restore();
    }
  }
  function fracture(time,p){
    source('prism',time);
    const u=ease(p),count=9;
    // Large refracting physical glass sections slide and turn. Not generic dots.
    for(let i=0;i<count;i++){const x0=i*W/count,x1=(i+1)*W/count,sign=i%2?1:-1,dx=sign*u*(33+hash(i,9)*55),dy=u*Math.sin(i*1.8)*42;
      ctx.save();ctx.translate(x0+dx+W/count/2,dy+CY);ctx.rotate(sign*u*.18);ctx.translate(-x0-W/count/2,-CY);
      ctx.beginPath();ctx.rect(x0-1,0,x1-x0+2,H);ctx.clip();ctx.globalAlpha=1-ease((p-.50)/.50);
      ctx.drawImage(surface,0,0);ctx.restore();
    }
    // Metallic droplets coalesce into a continuous sculpture.
    const join=ease((p-.22)/.78);
    source('chrome',time);
    ctx.save();ctx.beginPath();ctx.ellipse(CX,CY,join*W*.84,join*H*.88,0,0,TAU);ctx.clip();ctx.drawImage(surface,0,0);ctx.restore();
    if(join<.91){for(let i=0;i<16;i++){
      const q=hash(i,8)*TAU,dist=(1-join)*(120+hash(i,4)*110);
      const x=CX+Math.cos(q)*dist,y=CY+Math.sin(q)*dist;
      disc(ctx,x,y,3+hash(i,6)*7,'#cbdce9aa');
    }}
  }
  function meltIntoPaper(time,p){
    const u=ease(p);
    source('chrome',time);
    // Actual liquid displacement: horizontal strips slump down before folding flat.
    const slices=42,sh=H/slices;
    for(let i=0;i<slices;i++){
      let y=i*sh,dy=Math.sin(i*.58+time*2)*u*21+u*u*(i%6-3)*3;
      ctx.save();ctx.globalAlpha=1-ease((p-.47)/.32);
      ctx.drawImage(surface,0,y,W,sh+1,0,y+dy,W,sh+1);ctx.restore();
    }
    if(p>.34){
      const k=ease((p-.34)/.66);source('origami',time);split();
      ctx.save();ctx.translate(CX,425);ctx.scale(k,1);ctx.rotate(-.28*(1-k));ctx.translate(-CX,-425);ctx.drawImage(left,0,0);ctx.restore();
      ctx.save();ctx.translate(CX,425);ctx.scale(k,1);ctx.rotate(.28*(1-k));ctx.translate(-CX,-425);ctx.drawImage(right,0,0);ctx.restore();
    }
  }
  function paperToButterfly(time,p){
    const u=ease(p);
    // The paper halves themselves fold up into wings; there is no cloud reset.
    if(p<.42){
      const q=ease(p/.42);halves('origami',time,-.04-q*.42,.04+q*.42,1-q*.24);
    }else{
      const q=ease((p-.42)/.58);
      // One continuous pair of folded physical wings: butterfly pigments
      // travel outward along the unfolding paper rather than popping in.
      halves('origami',time,-.46+q*.35,.46-q*.35,.76+q*.24);
      ctx.save();
      ctx.beginPath();ctx.rect(CX-W*.62*q,0,W*1.24*q,H);
      ctx.clip();
      butterflyScene(time,.25+q*.75,-26*(1-q));
      ctx.restore();
      ctx.save();ctx.globalAlpha=(1-q)*.68;
      stroke(ctx,[[CX,413],[260,233],[270,180]],'#fff7e8',3);
      stroke(ctx,[[CX,413],[576,218],[549,169]],'#fff7e8',3);
      ctx.restore();
    }
  }
  function butterflyToGarden(time,p){
    const q=ease(p);
    // Wings really flap and lift as a butterfly, then settle into botanical leaves.
    if(p<.52){const fly=ease(p/.52);ctx.save();ctx.translate(0,-fly*60);ctx.scale(1,1-fly*.09);butterflyScene(time,1+fly*.3);ctx.restore()}
    else{
      const grow=ease((p-.52)/.48);
      // The same butterfly lifts away while the actual garden artwork
      // grows upward from the stem. The last frame equals the next hold.
      ctx.save();ctx.globalAlpha=1-ease((p-.52)/.40);
      ctx.translate(0,-60-grow*80);butterflyScene(time);ctx.restore();
      ctx.save();ctx.beginPath();ctx.rect(0,H*(1-grow),W,H*grow);ctx.clip();
      scene('garden',time);ctx.restore();
    }
  }
  function watercolorToStars(time,p){
    const q=ease(p);
    // Pigment follows long curling ink ribbons before crystallizing into light.
    source('watercolor',time);
    ctx.save();ctx.globalAlpha=1-q;
    ctx.translate(CX,CY);ctx.rotate(q*.14);ctx.scale(1-q*.13,1-q*.08);ctx.translate(-CX,-CY);ctx.drawImage(surface,0,0);ctx.restore();
    source('starlight',time);
    ctx.save();ctx.beginPath();ctx.arc(CX,CY,Math.max(.1,W*.8*q),0,TAU);ctx.clip();ctx.drawImage(surface,0,0);ctx.restore();
    if(q>.10&&q<.95)for(let i=0;i<23;i++){const angle=i*2.399+time*.1,r=105+q*210*hash(i,4);
      const x=CX+Math.cos(angle)*r,y=CY+Math.sin(angle)*r*.6;
      stroke(ctx,[[x-4,y],[x+4,y]],'#f8ebff88',1.8);
    }
  }
  function starsToGlass(time,p){
    const q=ease(p);
    source('starlight',time);
    const sections=12;
    for(let i=0;i<sections;i++){
      let a=(i/sections)*TAU;
      ctx.save();ctx.translate(CX,CY);ctx.rotate(q*.17);ctx.translate(-CX,-CY);
      ctx.beginPath();ctx.moveTo(CX,CY);ctx.arc(CX,CY,530,a,a+TAU/sections+.002);ctx.closePath();ctx.clip();
      ctx.globalAlpha=1-q;ctx.drawImage(surface,0,0);ctx.restore();
    }
    source('prism',time);
    ctx.save();ctx.translate(CX,CY);ctx.scale(.6+.4*q,.6+.4*q);ctx.translate(-CX,-CY);
    ctx.globalAlpha=q;ctx.drawImage(surface,0,0);ctx.restore();
  }

  // Distinct illustration performances. Each character and object is physically
  // constructed with paths; these are not icons or photos inside the leaf mask.
  function ovalPath(g,x,y,rx,ry,r=0){g.beginPath();g.ellipse(x,y,Math.max(.2,rx),Math.max(.2,ry),r,0,TAU)}
  function petal(g,x,y,dx,dy,radius,color,light){
    g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx)+Math.PI/2);
    const gr=g.createLinearGradient(-radius,-radius,radius,radius);
    gr.addColorStop(0,light);gr.addColorStop(1,color);g.fillStyle=gr;
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-radius,-radius*.5,-radius*.83,-radius*2.1,0,-radius*2.55);
    g.bezierCurveTo(radius*.85,-radius*2.2,radius,-radius*.54,0,0);g.fill();g.restore();
  }
  function koi(x,y,rotation,scale,color,clock,phase){
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale);
    const sway=Math.sin(clock*4+phase);
    // Tail joins the body and oscillates through the water; each fish is one illustration.
    ctx.save();ctx.translate(-92,0);ctx.rotate(sway*.15);
    const tail=ctx.createLinearGradient(-62,-42,-5,42);tail.addColorStop(0,'#fff4e3');tail.addColorStop(.5,color);tail.addColorStop(1,'#faf0e4');
    ctx.beginPath();ctx.moveTo(-2,0);ctx.bezierCurveTo(-28,-12,-37,-50,-74,-47);
    ctx.quadraticCurveTo(-62,0,-74,47);ctx.bezierCurveTo(-38,45,-19,12,-2,0);ctx.fillStyle=tail;ctx.fill();
    ctx.restore();
    const body=ctx.createLinearGradient(0,-53,10,54);
    body.addColorStop(0,'#fffdf4');body.addColorStop(.25,color);body.addColorStop(.6,color);body.addColorStop(1,'#783b5d');
    ovalPath(ctx,-5,0,104,43);ctx.shadowColor=color;ctx.shadowBlur=14;ctx.fillStyle=body;ctx.fill();ctx.shadowBlur=0;
    petal(ctx,-8,-24,25,-70,16,color,'#ffffff');petal(ctx,20,24,23,76,15,color,'#ffffff');
    ctx.fillStyle='#fff7ea';ovalPath(ctx,32,-15,20,10,-.36);ctx.fill();
    ctx.fillStyle='#243142';disc(ctx,53,-11,4.7,'#172b42');disc(ctx,54,-13,1.7,'#ffffff');
    ctx.lineWidth=2.2;ctx.strokeStyle='#fef6e7';ctx.beginPath();ctx.moveTo(89,0);ctx.quadraticCurveTo(101,4,88,10);ctx.stroke();
    ctx.restore();
  }
  function koiArt(t){
    // Two leaf lobes become two koi turning around a common center.
    const sway=Math.sin(t*.55)*.13;
    koi(CX-121,CY-12,Math.PI*.06+sway,.92,'#f28f68',t,0);
    koi(CX+121,CY+8,Math.PI+.12+sway,.92,'#8bbde7',t,2.4);
    ctx.save();ctx.globalAlpha=.19;
    for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(CX,CY,140+i*24,67+i*10,0,0,TAU);
      ctx.lineWidth=1.5;ctx.strokeStyle='#b9eaff';ctx.stroke()}
    ctx.restore();
  }
  function jellyfishArt(t){
    const y=Math.sin(t*1.5)*9,flow=Math.sin(t*2)*.07;
    ctx.save();ctx.translate(CX,CY-34+y);
    for(let i=-5;i<=5;i++){
      const x=i*20,dy=65+Math.abs(i)*4;
      ctx.beginPath();ctx.moveTo(x,24);
      ctx.bezierCurveTo(x+Math.sin(t*2+i)*25,dy,
        x+Math.cos(t*1.1+i)*40,dy+60,
        x+Math.sin(t*1.6+i)*33,dy+102);
      ctx.lineWidth=(i%2?2.5:4);ctx.strokeStyle=i%2?'#fcd6fa9e':'#98ecf9bc';ctx.stroke();
    }
    const bell=ctx.createLinearGradient(-140,-110,125,80);
    bell.addColorStop(0,'#a1f8f1');bell.addColorStop(.35,'#b9b9ff');bell.addColorStop(.8,'#f4addc');bell.addColorStop(1,'#a0ebee');
    ctx.beginPath();ctx.moveTo(-151,26);ctx.bezierCurveTo(-145,-120,-74,-155,0,-158);
    ctx.bezierCurveTo(90,-153,148,-96,153,26);
    ctx.bezierCurveTo(117,43,86,19,53,31);ctx.bezierCurveTo(18,46,-12,31,-48,31);ctx.bezierCurveTo(-89,14,-119,44,-151,26);
    ctx.closePath();ctx.shadowColor='#a3dcff';ctx.shadowBlur=28;ctx.fillStyle=bell;ctx.globalAlpha=.92;ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;
    ctx.beginPath();ctx.moveTo(-122,3);ctx.bezierCurveTo(-118,-120,-48,-143,12,-142);
    ctx.strokeStyle='#ffffffa6';ctx.lineWidth=5;ctx.stroke();
    ctx.fillStyle='#ffffff38';ovalPath(ctx,0,-77,64,47,flow);ctx.fill();
    for(let i=-5;i<=5;i++)disc(ctx,i*24,26+Math.sin(t*2+i)*4,3.8,'#edfcff');
    ctx.restore();
  }
  function balloonArt(t){
    const colors=['#ffb09a','#a4dfe6','#d7b0f8','#f4ce90','#a8d8b4'];
    const pos=[[-133,-29],[-70,-96],[0,-124],[74,-92],[136,-20]];
    for(let i=0;i<5;i++){
      const [px,py]=pos[i],wobble=Math.sin(t*1.3+i*.8)*7;
      ctx.save();ctx.translate(CX+px+wobble,CY+py+Math.sin(t*1.2+i)*5);
      stroke(ctx,[[0,65],[Math.sin(t+i)*7,96],[(-px)*.19,189-py*.2]],'#f4e5d893',1.8);
      const gr=ctx.createRadialGradient(-14,-24,1,4,13,75);
      gr.addColorStop(0,'#fff8ec');gr.addColorStop(.34,colors[i]);gr.addColorStop(1,'#574c75');
      ellipse(ctx,0,0,39,59,-.07,gr);
      ellipse(ctx,-13,-24,9,23,-.28,'#ffffff5a');
      polygon(ctx,[[-6,55],[6,55],[0,68]],colors[i]);
      ctx.restore();
    }
    // A single delicately braided knot keeps the balloons tangible.
    stroke(ctx,[[CX-25,CY+160],[CX,CY+175],[CX+24,CY+161]],'#e7d2e9b2',2);
  }
  function paperBirdArt(t){
    ctx.save();ctx.translate(CX,CY+14);ctx.rotate(Math.sin(t*.7)*.045);
    const flap=Math.sin(t*3)*.095;
    const paper=ctx.createLinearGradient(-140,-170,160,150);
    paper.addColorStop(0,'#ffedd1');paper.addColorStop(.45,'#c6d7fc');paper.addColorStop(1,'#efaac6');
    // One folded paper bird, with visible creases and triangular plane shading.
    polygon(ctx,[[-12,-11],[-176,-132],[-70,5],[-12,45]],'#efd2dc','#ffffff80');
    polygon(ctx,[[4,-14],[168,-128],[80,13],[4,48]],paper,'#fffdf5a1');
    polygon(ctx,[[-176,-132],[-58,-33],[-13,44]],'#cfabc994','#fbf4f1aa');
    polygon(ctx,[[168,-128],[60,-25],[4,48]],'#ffffff77','#f7def4');
    ctx.save();ctx.translate(-12,-18);ctx.rotate(-flap);
    polygon(ctx,[[-2,26],[-103,-160],[-77,-20]],'#ffddad','#fff5d4');
    ctx.restore();
    ctx.save();ctx.translate(7,-21);ctx.rotate(flap);
    polygon(ctx,[[0,30],[106,-162],[79,-16]],'#b6b8fa','#ffdef7');
    ctx.restore();
    polygon(ctx,[[-72,8],[0,57],[78,8],[0,29]],'#cc91bc','#f8edfa');
    polygon(ctx,[[0,25],[128,9],[69,49]],'#f7c5a6');
    polygon(ctx,[[-15,8],[-64,-41],[-26,-27]],'#ffe8da');
    ctx.restore();
  }
  function dandelionArt(t,release=0){
    ctx.save();ctx.translate(CX,CY+56);
    const stem=ctx.createLinearGradient(0,-105,0,167);stem.addColorStop(0,'#cceda1');stem.addColorStop(1,'#3e956f');
    ctx.beginPath();ctx.moveTo(0,171);ctx.bezierCurveTo(20,70,-15,-52,0,-110);
    ctx.strokeStyle=stem;ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke();
    // The leaf becomes an actual botanical clock, whose seeds detach individually.
    const N=94;
    for(let i=0;i<N;i++){
      const ang=(i/N)*TAU*4.3,ratio=Math.sqrt((i+.5)/N);
      const inner=22+ratio*67;
      const a=ang+t*.035;
      const releaseTime=clamp((release-.08-hash(i,7)*.54)/.36);
      const drift=ease(releaseTime)*(45+hash(i,19)*240);
      const x=Math.cos(a)*inner+drift*.86;
      const y=-110+Math.sin(a)*inner*.77-drift*.36;
      ctx.save();ctx.globalAlpha=1-releaseTime*.58;
      stroke(ctx,[[x,y],[x+Math.cos(a)*8,y+Math.sin(a)*8]],'#d7e8da',.85);
      const xx=x+Math.cos(a)*10,yy=y+Math.sin(a)*10;
      for(let k=0;k<4;k++){
        const b=a+k*TAU/4;
        stroke(ctx,[[xx,yy],[xx+Math.cos(b)*7,yy+Math.sin(b)*7]],'#f9f2e8b5',.65);
      }
      ctx.restore();
    }
    disc(ctx,0,-110,12,'#d7bc86');
    ctx.restore();
  }
  function illustrated(kind,t){
    switch(kind){
      case 'koi':koiArt(t);return;
      case 'jellyfish':jellyfishArt(t);return;
      case 'balloons':balloonArt(t);return;
      case 'paperbird':paperBirdArt(t);return;
      case 'dandelion':dandelionArt(t);return;
      default:scene(kind,t);
    }
  }
  function transformation(from,to,t,p){
    const q=ease(p),lift=ease((p-.15)/.78),vanish=1-ease((p-.42)/.58);
    const show=ease((p-.10)/.87);
    ctx.save();
    if(from==='butterfly'&&to==='koi'){
      // Each leaf-wing curls into a swimming body; two fish separate along
      // their own curved arcs. The complete butterfly is not replaced by dots.
      ctx.save();
      ctx.translate(CX,CY);ctx.rotate(-q*.18);ctx.scale(1-q*.53,1-q*.42);ctx.translate(-CX,-CY);
      ctx.globalAlpha=vanish;butterflyScene(t,1+q*.6);ctx.restore();
      const glide=(1-q)*78,fishScale=.18+.82*show;
      ctx.globalAlpha=show;
      koi(CX-121+glide,CY-12-glide*.23,.06+(.12*q),.92*fishScale,'#f28f68',t,0);
      koi(CX+121-glide,CY+8+glide*.23,Math.PI+.12,.92*fishScale,'#8bbde7',t,2.4);
      ctx.globalAlpha=1;
      if(q<.93){
        ctx.save();ctx.globalAlpha=Math.sin(Math.PI*q)*.45;
        for(const sign of [-1,1]){
          ctx.beginPath();ctx.moveTo(CX+sign*40,CY+42);
          ctx.bezierCurveTo(CX+sign*73,CY-58,CX+sign*147,CY+84,CX+sign*116,CY+24);
          ctx.strokeStyle=sign<0?'#fbd5c7':'#b7dfff';ctx.lineWidth=3;ctx.stroke();
        }ctx.restore();
      }
    }else if(from==='koi'&&to==='jellyfish'){
      // Fins flow into ribbons and converge beneath a growing translucent bell.
      ctx.save();ctx.translate(CX,CY);ctx.rotate(q*.35);
      ctx.scale(1-q*.44,1-q*.42);ctx.translate(-CX,-CY);
      ctx.globalAlpha=vanish;koiArt(t+q*1.8);ctx.restore();
      ctx.save();ctx.globalAlpha=show;
      ctx.translate(CX,CY);ctx.scale(.55+.45*show,.55+.45*show);ctx.translate(-CX,-CY);
      jellyfishArt(t);ctx.restore();
      ctx.save();ctx.globalAlpha=Math.sin(Math.PI*q)*.53;
      for(let i=0;i<6;i++){
        const x=CX+(i-2.5)*36;
        ctx.beginPath();ctx.moveTo(x,CY+40);
        ctx.bezierCurveTo(x-38+Math.sin(t+i)*25,CY+80,x+20,CY+132,x-18,CY+180);
        ctx.lineWidth=3;ctx.strokeStyle=i%2?'#e6c9ed':'#b6eafa';ctx.stroke();
      }ctx.restore();
    }else if(from==='jellyfish'&&to==='balloons'){
      // Floating bell rises; its tendrils resolve into balloon strings.
      ctx.save();ctx.globalAlpha=vanish;
      ctx.translate(CX,CY);ctx.scale(1+q*.15,1-q*.57);ctx.translate(-CX,-CY-q*75);
      jellyfishArt(t);ctx.restore();
      ctx.save();ctx.globalAlpha=show;
      ctx.translate(CX,CY);ctx.rotate((1-show)*-.15);
      ctx.scale(.58+.42*show,.58+.42*show);ctx.translate(-CX,-CY);
      balloonArt(t);ctx.restore();
    }else if(from==='balloons'&&to==='paperbird'){
      // The balloon cluster contracts like a pulled bundle of paper,
      // which unfolds into a single three-dimensional crane.
      ctx.save();ctx.globalAlpha=vanish;
      ctx.translate(CX,CY);ctx.rotate(-q*.18);
      ctx.scale(1-q*.64,1-q*.64);ctx.translate(-CX,-CY-q*67);
      balloonArt(t);ctx.restore();
      ctx.save();ctx.globalAlpha=show;
      ctx.translate(CX,CY);ctx.rotate((1-show)*.26);
      ctx.scale(.32+.68*show,.55+.45*show);ctx.translate(-CX,-CY);
      paperBirdArt(t);ctx.restore();
      ctx.save();ctx.globalAlpha=Math.sin(q*Math.PI)*.48;
      for(let i=0;i<4;i++)stroke(ctx,[[CX-80+i*37,CY+80],[CX-25+i*28,CY+15],[CX+i*8,CY-76]],'#fff4e8',1.5);
      ctx.restore();
    }else if(from==='paperbird'&&to==='dandelion'){
      // Folded planes open like petals; the fine seed clock takes over.
      ctx.save();ctx.globalAlpha=vanish;ctx.translate(CX,CY);
      ctx.rotate(-q*.4);ctx.scale(1-q*.5,1-q*.17);ctx.translate(-CX,-CY);
      paperBirdArt(t);ctx.restore();
      ctx.save();ctx.globalAlpha=show;
      ctx.translate(CX,CY);ctx.scale(.3+.7*show,.3+.7*show);ctx.translate(-CX,-CY);
      dandelionArt(t);ctx.restore();
      const petals=Math.sin(q*Math.PI);
      ctx.save();ctx.globalAlpha=petals*.55;
      for(let i=0;i<12;i++){
        const a=i*TAU/12+t*.14;
        const x=CX+Math.cos(a)*q*132,y=CY+Math.sin(a)*q*90;
        ellipse(ctx,x,y,10*petals,3.5*petals,a,'#fff2da');
      }ctx.restore();
    }else if(from==='dandelion'&&to==='garden'){
      // Every floating seed leaves the clock and the leaf grows upward.
      ctx.save();ctx.globalAlpha=vanish;
      ctx.translate(CX,CY);ctx.scale(1-q*.32,1-q*.32);
      ctx.translate(-CX,-CY);dandelionArt(t,q);ctx.restore();
      ctx.save();ctx.globalAlpha=show;
      ctx.translate(CX,CY+48*(1-show));ctx.scale(.46+.54*show,.38+.62*show);
      ctx.translate(-CX,-CY);scene('garden',t);ctx.restore();
    }
    ctx.restore();
  }

  function drawAt(timestamp){
    if(!active)return;
    raf=requestAnimationFrame(drawAt);
    if(timestamp-last<30)return; // predictable load on phones
    last=timestamp;
    const elapsed=(Date.now()-epoch)%(STEP*stories.length),index=Math.floor(elapsed/STEP),local=elapsed%STEP;
    const time=(Date.now()-epoch)/1000;
    if(index!==lastPalette){
      lastPalette=index;
      const tones=['#99e5ec','#e9d5ee','#efd0b4','#d5a8f2','#ffaf8d','#a4eaf5','#ffce9b','#eac3df','#dae8bf','#afe9b5','#f6c3c9','#bbabf7'];
      host.style.setProperty('--cg-leaf-glow',tones[index]);
    }
    ctx.clearRect(0,0,W,H);
    if(local<HOLD){illustrated(stories[index],time);return}
    const p=(local-HOLD)/CHANGE;
    switch(stories[index]){
      case 'prism': fracture(time,p);break;
      case 'chrome': meltIntoPaper(time,p);break;
      case 'origami': paperToButterfly(time,p);break;
      case 'butterfly': transformation('butterfly','koi',time,p);break;
      case 'koi': transformation('koi','jellyfish',time,p);break;
      case 'jellyfish': transformation('jellyfish','balloons',time,p);break;
      case 'balloons': transformation('balloons','paperbird',time,p);break;
      case 'paperbird': transformation('paperbird','dandelion',time,p);break;
      case 'dandelion': transformation('dandelion','garden',time,p);break;
      case 'garden': blossomTransition(p,time);break;
      case 'watercolor': watercolorToStars(time,p);break;
      default: starsToGlass(time,p);
    }
  }
  function stop(){active=false;cancelAnimationFrame(raf)}
  function start(){stop();if(!loaded)return;
    if(reduced.matches){ctx.clearRect(0,0,W,H);illustrated('prism',0);return}
    if(document.hidden)return;
    active=true;last=-Infinity;raf=requestAnimationFrame(drawAt);
  }
  const svg=new Image();
  svg.onload=()=>{
    m.clearRect(0,0,W,H);m.drawImage(svg,0,0,W,H);
    loaded=true;host.classList.add('is-ready');start();
  };
  svg.onerror=()=>host.classList.add('is-static');
  const density=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(W*density);canvas.height=Math.round(H*density);
  ctx.setTransform(density,0,0,density,0,0);
  svg.src='/assets/changegrows-leaf.svg';
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  if(reduced.addEventListener)reduced.addEventListener('change',start);
})();
