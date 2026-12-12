/* ChangeGrows kinetic leaf: 20 bespoke material studies in one official silhouette. */
(() => {
'use strict';
const host=document.querySelector('[data-living-leaf]');
if(!host||host.dataset.kineticLeaf)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const studyIds=Object.freeze(['chrome','neon','puzzle','voxels','origami','stained-glass','kintsugi','circuit','vinyl','darkroom','graffiti','hologram','lava-lamp','mirror','typography','blueprint','oil-paint','led','smoke','disco']);
const W=800,H=470,TAU=Math.PI*2,COUNT=20,DURATION=1000;
const sceneGlows=['#b9e6ff','#f488df','#ffe0c5','#a39bf1','#ffddc2','#a2f8ef','#f5ca84','#79f6dc','#dc9ce8','#e5a8a0','#ff88a7','#91ecff','#ffbd86','#b8daff','#e5b998','#8fdaff','#f8b691','#c4b8ff','#c4bbde','#ffc987'];
const lightReflective=new Set([0,1,5,6,7,8,11,13,19]);
const scenes=['Liquid chrome','City neon','Puzzle assembly','Voxels','Origami','Stained glass','Kintsugi marble','Circuit traces','Vinyl grooves','Darkroom photograph','Graffiti','Hologram','Lava lamp','Mirror shards','Typography','Blueprint','Oil painting','LED matrix','Ink cloud','Disco prism'];
const layer=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const mask=layer(),a=layer(),b=layer(),lettering=layer(),m=mask.getContext('2d'),ac=a.getContext('2d'),bc=b.getContext('2d'),letterCtx=lettering.getContext('2d');
let letteringRendered=false;
const out=host.querySelector('canvas.cg-material-canvas')||document.createElement('canvas');out.className='cg-material-canvas cg-kinetic-canvas';out.setAttribute('aria-hidden','true');const ctx=out.getContext('2d',{alpha:true});
if(!ctx)return;
let frame=0,visible=!document.hidden,ready=false,t0=0,last=-100,ratio=1,lastScene=-1;
const rnd=(i,k=0)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const sat=n=>Math.max(0,Math.min(1,n)),smooth=n=>{const x=sat(n);return x*x*(3-2*x)};
const point=(g,x,y,r,color)=>{g.beginPath();g.arc(x,y,Math.max(.05,r),0,TAU);g.fillStyle=color;g.fill()};
const seg=(g,x,y,x2,y2,color,w=2)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.lineWidth=w;g.strokeStyle=color;g.stroke()};
const polygon=(g,pts,color,outline)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();if(outline){g.strokeStyle=outline;g.lineWidth=1.5;g.stroke()}};
const oval=(g,x,y,rx,ry,color,rot=0)=>{g.beginPath();g.ellipse(x,y,Math.max(.05,rx),Math.max(.05,ry),rot,0,TAU);g.fillStyle=color;g.fill()};
const grad=(g,colors,angle=.45)=>{const dx=Math.cos(angle)*480,dy=Math.sin(angle)*280,z=g.createLinearGradient(400-dx,235-dy,400+dx,235+dy);colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z};
const fill=(g,color)=>{g.fillStyle=color;g.fillRect(0,0,W,H)};
function paint(g,i,t){
 g.clearRect(0,0,W,H);g.save();const oscillate=Math.sin(t*TAU);
 switch(i){
 case 0: // molten liquid chrome
  fill(g,grad(g,['#162030','#d8e8f8','#ffffff','#405069','#f8faff','#151d32'],.12+oscillate*.13));
  for(let j=0;j<29;j++){const y=j*19+Math.sin(j*.6+t*TAU)*7;seg(g,40,y,770,y+Math.cos(j+t*TAU)*15,j%3?'#1d2b4666':'#ffffff9f',j%5?3:13)}
  for(let j=0;j<18;j++)oval(g,75+rnd(j,2)*650+oscillate*10,65+rnd(j,3)*350,4+rnd(j,4)*11,5+rnd(j,5)*18,'#ffffffb9');
  break;
 case 1: // glowing neon reflected against city
  fill(g,'#0a1127');
  for(let j=0;j<29;j++){const x=j*29,ht=60+rnd(j,2)*155;g.fillStyle=j%2?'#1a2541':'#131b30';g.fillRect(x,H-ht,28,ht);
   for(let y=H-ht+10;y<H-7;y+=16)if(rnd(j+y,3)>.43){g.fillStyle='#ffb5d3ad';g.fillRect(x+8,y,4,5)}}
  g.globalAlpha=.42+(t>.09&&t<.17?.1:t>.3&&t<.37?.08:.46);fill(g,grad(g,['#e846a5','#8ce5ff','#9b8dfc','#f272c0'],1.1));g.globalAlpha=1;for(let y=4;y<H;y+=8)seg(g,0,y,W,y,'#0f18336b',3);
  break;
 case 2: // ceramic puzzle pieces
  fill(g,'#f6e8db');
  for(let row=0;row<8;row++)for(let col=0;col<13;col++){const j=row*13+col,x=col*68-27,y=row*63-25;
   const settle=1-smooth(t*1.4);g.save();g.translate((rnd(j,6)-.5)*84*settle,(rnd(j,7)-.5)*84*settle);
   polygon(g,[[x,y],[x+67,y],[x+67,y+62],[x,y+62]],['#e19eb0','#bba2d9','#85c4c3','#f4bf9a'][j%4],'#faf2eb');
   point(g,x+67,y+31,8,'#fbecdd');point(g,x+33,y+62,8,['#e19eb0','#bba2d9','#85c4c3','#f4bf9a'][j%4]);g.restore()}
  break;
 case 3: // isometric pixel cubes
  fill(g,'#242039');
  for(let row=0;row<16;row++)for(let col=0;col<27;col++){const j=row*27+col,x=col*31-12,y=row*31-16;
   if(rnd(j,7)<.12 || (row+col*.42)/29>smooth(t*1.6))continue;
   polygon(g,[[x,y],[x+15,y-7],[x+30,y],[x+15,y+8]],'#ffe3d1');
   polygon(g,[[x,y],[x+15,y+8],[x+15,y+27],[x,y+19]],['#ffa96d','#a5a0f8','#5ecad2'][j%3]);
   polygon(g,[[x+15,y+8],[x+30,y],[x+30,y+19],[x+15,y+27]],'#4e527d')}
  break;
 case 4: // folded paper facets
  fill(g,'#f3eadc');
  for(let row=0;row<7;row++)for(let col=0;col<10;col++){const x=col*94-48,y=row*85-33;g.save();g.translate((1-smooth(t*1.5))*(col%2?16:-16),0);
   polygon(g,[[x,y],[x+110,y-8],[x+45,y+90]],['#fefbf2','#ddcbe9','#f0b7b1'][col%3],'#ffffffab');
   polygon(g,[[x,y],[x+45,y+90],[x-13,y+93]],'#82759b38','#ffffff75');g.restore()}
  break;
 case 5: // cathedral stained glass
  fill(g,'#24243d');
  for(let row=0;row<8;row++)for(let col=0;col<12;col++){const j=row*12+col,x=col*80-35,y=row*75-30;
   polygon(g,[[x,y],[x+80,y-17],[x+73,y+66]],['#8ce8de','#ffa47a','#b795f5','#ffe6a0','#7ac6ea'][j%5],'#24243d');
   polygon(g,[[x,y],[x+73,y+66],[x-15,y+78]],['#f287ae','#b4a8ef','#ffe19a'][j%3],'#24243d')}g.globalAlpha=.16+.16*Math.sin(t*TAU);fill(g,grad(g,['#fffbe1','#97edff','#ffbfdc'],.48));g.globalAlpha=1;
  break;
 case 6: // white marble split with gold-filled seams
  fill(g,grad(g,['#dbdcde','#ffffff','#9da5ad','#f6f0ed'],.4));
  for(let j=0;j<26;j++){let x=rnd(j,2)*W,y=-15;g.beginPath();g.moveTo(x,y);
   for(let k=0;k<12;k++){x+=Math.sin(j*1.3+k*.7)*16;y+=43;g.lineTo(x,y)}
   g.strokeStyle=j%4===0?'#adbbc7':'#ffffff9c';g.lineWidth=j%4===0?13:18;g.stroke();
   g.strokeStyle=j%4===0&&j/26<t*1.7?'#e5b34b':'#bdc0c4';g.lineWidth=j%4===0?4:1;g.stroke()}
  break;
 case 7: // glowing electronic pathways
  fill(g,'#093c37');
  for(let j=0;j<70;j++){const x=rnd(j,1)*W,y=rnd(j,2)*H,x2=x+(rnd(j,3)>.5?1:-1)*(40+rnd(j,4)*190),y2=y+(rnd(j,5)>.5?1:-1)*80;
   seg(g,x,y,x,y2,j%4?'#3dbfa980':'#ffd178ad',j%4?2:3);seg(g,x,y2,x2,y2,j%4?'#3dbfa980':'#ffd178ad',j%4?2:3);
   point(g,x,y,3,'#efc975');point(g,x2,y2,3,'#90f8e2');if(j%3===0)point(g,x+(x2-x)*t,y2,3,'#f7ffce')}
  break;
 case 8: // etched black vinyl and rotating highlights
  fill(g,'#16111c');
  for(let j=0;j<88;j++){g.beginPath();g.arc(400,235,17+j*5.5,0,TAU);g.strokeStyle=j%7?'#61546d':'#eac4f1';g.lineWidth=j%7?1:2;g.stroke()}
  point(g,400,235,57,'#bf688e');point(g,400,235,11,'#fff0d5');
  g.translate(400,235);g.rotate(t*TAU);polygon(g,[[-370,-32],[370,-32],[370,33],[-370,33]],'#fff4ea1e');
  break;
 case 9: // photograph emerging in ruby darkroom
  fill(g,'#411a2a');g.globalAlpha=.9;fill(g,grad(g,['#deb49b','#95a5ba','#35465d','#e78c77'],.6));g.globalAlpha=1;
  for(let j=0;j<85;j++)oval(g,rnd(j,1)*W,rnd(j,2)*H,3+rnd(j,3)*25,3+rnd(j,4)*18,['#22374754','#f6e0c255','#71445b59'][j%3]);
  for(let j=0;j<1300;j++){g.fillStyle=j%2?'#fff3d71c':'#120c181d';g.fillRect(rnd(j,5)*W,rnd(j,7)*H,2,2)}g.globalAlpha=.75*(1-smooth(t*1.3));fill(g,'#3e0c24');g.globalAlpha=1;
  break;
 case 10: // graffiti layers, sprayed pigment
  fill(g,'#eee0c6');const ink=['#f44883','#584eac','#09ada8','#ed9f37'];
  for(let j=0;j<23;j++){if(j/23>smooth(t*1.35))continue;const x=rnd(j,1)*W,y=rnd(j,2)*H;g.save();g.translate(x,y);g.rotate((rnd(j,3)-.5)*1.3);g.fillStyle=ink[j%4];g.fillRect(-170,-7-rnd(j,4)*9,400,10+rnd(j,5)*22);g.restore()}
  for(let j=0;j<1200;j++)point(g,rnd(j,5)*W,rnd(j,6)*H,.4+rnd(j,2)*2.4,ink[j%4]+'99');
  break;
 case 11: // scanning hologram
  fill(g,grad(g,['#8af9fa','#7e84fa','#ee9de8','#71e6df'],1.2));
  for(let y=1;y<H;y+=6)seg(g,0,y,W,y,'#0b214499',2);
  for(let j=0;j<24;j++){g.fillStyle=j%2?'#f6faff86':'#19234c9e';g.fillRect(rnd(j,1)*W+Math.sin(t*TAU+j)*21,rnd(j,2)*H,30+rnd(j,3)*170,2+rnd(j,4)*7)}
  break;
 case 12: // lava bubbles, buoyant oil
  fill(g,'#48233e');for(let j=0;j<35;j++){const x=rnd(j,1)*W+Math.sin(t*TAU+j)*16,y=rnd(j,2)*H+Math.cos(t*TAU+j)*30,r=14+rnd(j,3)*49;
   oval(g,x,y,r,r*(.9+rnd(j,4)*.4),['#ff9769','#e677ac','#ffc66f','#b989e1'][j%4])}
  break;
 case 13: // fractured mirrors
  fill(g,'#273543');
  for(let row=0;row<9;row++)for(let col=0;col<12;col++){const j=row*12+col,x=col*77-45,y=row*69-30;
   polygon(g,[[x,y],[x+76,y-8],[x+31,y+76]],['#f6f9fc','#85a1bc','#b9cadb','#f4d9c9','#637b99'][j%5],'#f5faff9e');
   polygon(g,[[x+76,y-8],[x+76,y+72],[x+31,y+76]],['#182b3d','#eaf3ff','#7d8fa9'][j%3],'#f5faff9e')}
  break;
 case 14: // illustrated letterpress: cached type with animated reveal
  fill(g,'#f8efe2');
  if(!letteringRendered){
   const letters='CHANGEGROWS•MAKELIFESIMPLE•';
   letterCtx.textAlign='center';letterCtx.textBaseline='middle';
   for(let row=0;row<15;row++)for(let col=0;col<32;col++){const j=row*32+col;
    letterCtx.fillStyle=['#34354c','#ac657f','#c18b69','#6f909d'][j%4];
    letterCtx.font=(15+rnd(j,4)*9)+'px Georgia,serif';
    letterCtx.fillText(letters[(j+row)%letters.length],col*26,row*32+12)}
   letteringRendered=true;
  }
  g.save();g.beginPath();g.rect(0,0,W*smooth(t*1.5),H);g.clip();g.drawImage(lettering,0,0);g.restore();
  break;
 case 15: // technical architectural blueprint
  fill(g,'#16365a');
  for(let x=0;x<W;x+=25)seg(g,x,0,x,H,'#8acaee2b',1);
  for(let y=0;y<H;y+=25)seg(g,0,y,W,y,'#8acaee2b',1);
  for(let j=0;j<32;j++){if(j/32>smooth(t*1.4))continue;const x=rnd(j,1)*W,y=rnd(j,2)*H,w=35+rnd(j,3)*145,h=24+rnd(j,4)*85;
   g.strokeStyle='#e4f6ffb8';g.lineWidth=1.3;g.strokeRect(x,y,w,h);seg(g,x,y,x+w,y+h,'#c8ecff6e',1)}
  break;
 case 16: // thick oil-paint impasto
  fill(g,'#d9c7aa');const oil=['#c36e65','#e4bd83','#769ba1','#78649d','#a77a8d','#eee1c5'];
  for(let j=0;j<155;j++){if(j/155>smooth(t*1.35))continue;const x=rnd(j,1)*W,y=rnd(j,2)*H,dx=20+rnd(j,3)*145,dy=(rnd(j,4)-.5)*65;
   seg(g,x,y,x+dx,y+dy,oil[j%6],5+rnd(j,5)*20);seg(g,x,y-3,x+dx,y+dy-3,'#fff4e64a',1.5)}
  break;
 case 17: // LED pixel grid
  fill(g,'#13192a');for(let row=0;row<29;row++)for(let col=0;col<49;col++){const j=row*49+col,x=col*17,y=row*17;
   if((row+col*.34)/45>smooth(t*1.45))continue;point(g,x,y,4,['#ffbba9','#a7deff','#edbdfa','#fdd6a3'][j%4]);if(j%7===0)point(g,x,y,6,'#ffffff20')}
  break;
 case 18: // suspended smoke and ink
  fill(g,'#e2d8d2');const cloud=['#a49dd028','#ee869c32','#4babc12c','#ffd39b30'];
  for(let j=0;j<280;j++){const x=rnd(j,1)*W+Math.sin(j+t*TAU)*10,y=rnd(j,2)*H,r=9+rnd(j,3)*48;
   oval(g,x,y,r,r*(.5+rnd(j,4)),cloud[j%4])}
  break;
 case 19: // 1970s soul, prism and disco radiance
  fill(g,'#221431');const prism=['#ffb565','#ff72a1','#ac89f5','#76c9e6','#ffe6a0'];
  for(let j=0;j<26;j++){const angle=j*TAU/26+t*.35,x=400+Math.cos(angle)*640,y=235+Math.sin(angle)*410;
   polygon(g,[[400,235],[x-25,y-25],[x+25,y+25]],prism[j%5]+'72')}
  for(let j=0;j<150;j++){const angle=j*TAU/150+t*.4,r=40+rnd(j,1)*450;
   point(g,400+Math.cos(angle)*r,235+Math.sin(angle)*r*.62,1+rnd(j,2)*3,prism[j%5])}
  break;
 }
 g.restore();g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);g.globalCompositeOperation='source-over';
}
function draw(ms){
 // Twenty precisely timed one-second material studies, with a continuous 270ms
 // handoff that preserves the two-leaf outline at every moment.
 const phase=((ms%(COUNT*DURATION))+COUNT*DURATION)%(COUNT*DURATION)/DURATION;
 const i=Math.floor(phase),p=phase-i,prev=(i+COUNT-1)%COUNT;
 const firstFrame=ms<DURATION&&i===0;
 const mix=firstFrame?1:smooth(p/.27);
 if(i!==lastScene){
  lastScene=i;host.dataset.kineticStudy=studyIds[i];
  host.style.setProperty('--cg-leaf-glow',sceneGlows[i]);
 }
 paint(bc,i,p);
 ctx.clearRect(0,0,W,H);
 if(mix>=1)ctx.drawImage(b,0,0);
 else {
  // The outgoing material is held on its *last* frame. Its final moment
  // matches the new second's first moment; no reset, blank frame or pop.
  paint(ac,prev,1);
  ctx.drawImage(a,0,0);
  if(mix>0){
   const sw=W/80;ctx.save();
   for(let j=0;j<80;j++){
    const x=j*sw,stagger=(rnd(j,2)-.5)*.14;
    const reveal=smooth((mix+stagger)*1.065);
    if(reveal<=0)continue;
    const h=H*reveal;
    const off=Math.sin(j*.46+p*TAU)*Math.sin(Math.PI*reveal)*3.5;
    ctx.drawImage(b,x,0,sw+1,h,x+off,0,sw+1,h);
   }
   ctx.restore();
  }
 }
 // A narrow moving specular highlight belongs only to reflective materials.
 // Organic scenes retain their grain, texture and nonmetallic surfaces.
 if(lightReflective.has(i)){
  const travel=-190+p*1190;
  const gleam=ctx.createLinearGradient(travel-120,20,travel+130,H-20);
  gleam.addColorStop(0,'#ffffff00');
  gleam.addColorStop(.42,'#ffffff00');
  gleam.addColorStop(.51,'#ffffff74');
  gleam.addColorStop(.58,'#ffffff16');
  gleam.addColorStop(1,'#ffffff00');
  ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=i===0?.48:.28;
  ctx.fillStyle=gleam;ctx.fillRect(0,0,W,H);ctx.restore();
 }
}
function resize(){ratio=Math.min(devicePixelRatio||1,2);out.width=W*ratio;out.height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);if(ready)draw(reduced.matches?270:performance.now()-t0)}
function stop(){cancelAnimationFrame(frame);frame=0}
function loop(ts){if(!visible||reduced.matches||!ready)return;frame=requestAnimationFrame(loop);if(ts-last<32)return;last=ts;draw(ts-t0)}
function start(){stop();if(!ready)return;if(reduced.matches){draw(0);return}if(!visible)return;t0=performance.now();last=-100;frame=requestAnimationFrame(loop)}
resize();
// Pre-render typography before the first visible cycle to avoid its first-use hitch.
paint(ac,14,.8);
const svg=new Image();
svg.onload=()=>{m.clearRect(0,0,W,H);m.drawImage(svg,55,34,690,402);ready=true;if(out.parentNode!==host)host.appendChild(out);draw(0);host.classList.add('cg-kinetic-ready','is-ready');host.dataset.kineticLeaf='twenty-studies-v4';host.dataset.kineticSequence=studyIds.join(',');start()};
svg.onerror=()=>{host.dataset.kineticLeaf='';};
svg.src='/assets/changegrows-leaf.svg';
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;visible?start():stop()});
if(reduced.addEventListener)reduced.addEventListener('change',start);
window.addEventListener('resize',resize,{passive:true});
})();