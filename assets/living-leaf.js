/* Original ChangeGrows Living Leaf: hand-built lightweight procedural miniature worlds. */
(()=>{'use strict';
const root=document.querySelector('[data-living-leaf]');if(!root)return;
const stage=root.querySelector('.cg-leaf-scene');if(!stage)return;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const themes=[["butterflies","butterfly"],["ocean","fish"],["fireflies","firefly"],["seasons","petal"],["rain","drop"],["city","building"],["people","person"],["origami","fold"],["heartbeat","pulse"],["aurora","ribbon"],["underwater","coral"],["ink","bloom"],["universe","planet"],["music","note"],["beginnings","seed"],["buzzigarden","bee"],["bohodream","cloud"],["wondrbot","lamp"],["bioluminescence","microbe"],["hourglass","grain"]];
const canvas=document.createElement('canvas');canvas.className='cg-world-canvas';canvas.setAttribute('aria-hidden','true');
stage.replaceChildren(canvas);
const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
const W=320,H=200,TAU=Math.PI*2;canvas.width=W*2;canvas.height=H*2;ctx.setTransform(2,0,0,2,0,0);
let current=0,started=performance.now(),frame=0,last=0,active=!reduced.matches;
const seeded=(i,n)=>{const x=Math.sin(i*127.17+n*39.41)*43758.5453;return x-Math.floor(x)};
const circle=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,Math.max(.15,r),0,TAU);ctx.fill()};
const line=(x,y,xx,yy,color,w=1)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()};
const ellipse=(x,y,rx,ry,color,rot=0)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,TAU);ctx.fillStyle=color;ctx.fill();ctx.restore()};
const bg=(a,b)=>{const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)};
const path=(pts,color,width=1)=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
const star=(x,y,r,c)=>{line(x-r,y,x+r,y,c,.7);line(x,y-r,x,y+r,c,.7);circle(x,y,r*.18,c)};
const colors=['#8fe9d1','#d29ff9','#ffd06e','#a5c6ff','#ef96b5'];
function draw(name,t,dt){
ctx.clearRect(0,0,W,H);
switch(name){
case'butterflies':{
bg('#0a2633','#407c72');
for(let i=0;i<25;i++){const x=seeded(i,1)*W,y=seeded(i,2)*H;star(x,y,seeded(i,3)*2,'#a5d9c7')};
for(let i=0;i<21;i++){const phase=t*2.4+seeded(i,5)*TAU,x=seeded(i,6)*W+Math.sin(phase)*13,y=seeded(i,7)*H+Math.cos(phase*.7)*11,s=3+seeded(i,8)*5;ellipse(x-s/2,y,s/2,s*.7,colors[i%5],-.4-Math.sin(phase)*.3);ellipse(x+s/2,y,s/2,s*.7,colors[i%5],.4+Math.sin(phase)*.3);line(x,y-3,x,y+4,'#142736',1.4)}break}
case'ocean':{
bg('#071b3a','#13899b');for(let j=0;j<6;j++){ctx.beginPath();for(let x=0;x<=W;x+=4){const y=65+j*23+Math.sin(x*.033+t*1.7+j*.7)*9;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.strokeStyle='rgba(158,234,246,'+(.12+j*.035)+')';ctx.lineWidth=2;ctx.stroke()}
for(let i=0;i<14;i++){const x=((seeded(i,1)*W+t*(9+i%3*6))%(W+35))-15,y=40+seeded(i,2)*125,s=2+seeded(i,3)*4;ellipse(x,y,s*1.5,s,colors[i%5]);path([[x-s*1.3,y],[x-s*3,y-s],[x-s*3,y+s],[x-s*1.3,y]],colors[i%5],.8)}break}
case'fireflies':{
bg('#071d1c','#244a35');for(let i=0;i<105;i++){const x=seeded(i,1)*W+Math.sin(t*1.8+seeded(i,2)*9)*7,y=seeded(i,3)*H+Math.cos(t*1.5+seeded(i,4)*12)*9;const r=1+seeded(i,5)*1.7;circle(x,y,r*2.4,'rgba(190,255,99,.08)');circle(x,y,r, 'rgba(235,255,151,'+(.5+.45*Math.sin(t*3+i)) +')')}break}
case'seasons':{
const season=Math.floor((t/0.74)%4);bg(['#a9a1c2','#6bbf96','#ca8c52','#7aaac8'][season],['#f2c6d4','#1b685e','#552f35','#283853'][season]);for(let i=0;i<55;i++){const x=seeded(i,1)*W+Math.sin(t+i)*10,y=((seeded(i,2)*H+t*(season===3?17:25))%(H+20))-10,r=2+seeded(i,3)*3;if(season===3)star(x,y,r,'#e9f5ff');else if(season===0)ellipse(x,y,r,r*.65,'#ffdae9',t+i);else if(season===1)ellipse(x,y,r,r*.45,'#a7f09f',t+i);else ellipse(x,y,r,r*.6,'#f7c260',t+i)}break}
case'rain':{
bg('#375e7a','#91bbcf');for(let i=0;i<90;i++){const x=seeded(i,1)*W,y=(seeded(i,2)*H+t*(40+seeded(i,3)*45))%H;line(x,y,x-3,y+9,'rgba(233,247,255,.55)',1.3)}for(let i=0;i<12;i++){const x=seeded(i,4)*W,y=(seeded(i,5)*H+t*15)%H;ellipse(x,y,2.3,6,'#ffffff6e')}break}
case'city':{
bg('#142544','#665e7b');for(let i=0;i<24;i++){const x=i*15,h=20+seeded(i,1)*115,y=H-h;ctx.fillStyle=['#1b2c46','#273752','#344765'][i%3];ctx.fillRect(x,y,13,h);for(let yy=y+8;yy<H-6;yy+=10)for(let xx=x+3;xx<x+12;xx+=5)if(seeded(i+yy+xx,2)>.42)ctx.fillStyle='#f7d98d',ctx.fillRect(xx,yy,2,3)}for(let i=0;i<6;i++)star(seeded(i,5)*W,seeded(i,6)*60,3,'#eee9ff');break}
case'people':{
bg('#24434c','#9e7481');ctx.fillStyle='#b8b9b07e';ctx.fillRect(0,H-30,W,30);for(let i=0;i<14;i++){const x=seeded(i,1)*W+Math.sin(t+seeded(i,2)*6)*12,y=85+seeded(i,3)*78,s=3+seeded(i,4)*3;circle(x,y-10,s,colors[i%5]);line(x,y-5,x+Math.sin(t*4+i)*1.5,y+18,colors[i%5],s*1.5);line(x,y+17,x-5,y+27,'#ede7d7',2);line(x,y+17,x+5,y+27,'#ede7d7',2)}break}
case'origami':{
bg('#3b3b59','#d0b9ad');for(let i=0;i<8;i++){const x=45+(i%4)*70,y=45+Math.floor(i/4)*90,s=20+seeded(i,3)*14;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t+i)*.22);ctx.fillStyle=['#eac6d1','#a7cee0','#f1dbab','#c7b0e9'][i%4];ctx.beginPath();ctx.moveTo(-s,0);ctx.lineTo(0,-s*.7);ctx.lineTo(s,0);ctx.lineTo(0,s*.85);ctx.closePath();ctx.fill();line(-s,0,s,0,'#43345155',1);line(0,-s*.7,0,s*.85,'#fff7',1);ctx.restore()}break}
case'heartbeat':{
bg('#25142e','#7e3658');ctx.beginPath();for(let x=0;x<W;x+=2){const z=(x/W*4-t*1.35)%1;const d=Math.min(Math.abs(z-.5),1-Math.abs(z-.5));const spike=(d<.06?Math.sin((d/.06)*Math.PI)*44:0);const y=H/2-spike+Math.sin(x*.04-t)*3;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.strokeStyle='#ffc0ca';ctx.lineWidth=3;ctx.shadowColor='#ff719b';ctx.shadowBlur=14;ctx.stroke();ctx.shadowBlur=0;break}
case'aurora':{
bg('#07192a','#183d53');for(let i=0;i<9;i++){ctx.beginPath();const y=35+i*14;for(let x=0;x<=W;x+=4){const yy=y+Math.sin(x*.018+t*1.2+i*.4)*20+Math.cos(x*.031+t*.6)*9;if(x===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy)}ctx.strokeStyle=['#7cf4c177','#7dcbff85','#cb97f288'][i%3];ctx.lineWidth=10;ctx.stroke()}break}
case'underwater':{
bg('#11364f','#2b9a94');for(let i=0;i<16;i++){const x=seeded(i,1)*W;for(let j=0;j<5;j++){const y=H-j*12;line(x,H,x+Math.sin(t+i+j)*j*3,y,['#f4a4a2','#e0b6e9','#90e0bd'][i%3],2+j*.2)}}for(let i=0;i<33;i++){const x=seeded(i,2)*W,y=H-((seeded(i,3)*H+t*(6+seeded(i,4)*10))%H);circle(x,y,1+seeded(i,5)*3,'#c8f5fc99')}break}
case'ink':{
bg('#f1ceda','#cbdcf1');ctx.save();ctx.globalAlpha=.48;for(let i=0;i<20;i++){const x=seeded(i,1)*W+Math.sin(t+i)*12,y=seeded(i,2)*H+Math.cos(t*.6+i)*13,r=(12+seeded(i,3)*27)*(1+.25*Math.sin(t+i));const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,colors[i%5]);g.addColorStop(1,'#ffffff00');circle(x,y,r,g)}ctx.restore();break}
case'universe':{
bg('#0b1531','#433577');for(let i=0;i<70;i++)circle(seeded(i,1)*W,seeded(i,2)*H,seeded(i,3)*1.4,'#ffffffb0');circle(160,100,17,'#ffdc94');for(let i=0;i<6;i++){const rx=24+i*15,ry=9+i*7,x=160+Math.cos(t*(.8-i*.07)+i)*rx,y=100+Math.sin(t*(.8-i*.07)+i)*ry;ellipse(160,100,rx,ry,'#ffffff00');ctx.strokeStyle='#e6d8ff3f';ctx.beginPath();ctx.ellipse(160,100,rx,ry,0,0,TAU);ctx.stroke();circle(x,y,3+i*.5,colors[i%5])}break}
case'music':{
bg('#24264c','#755296');for(let i=0;i<39;i++){const x=5+i*8,y=H/2,h=(9+Math.abs(Math.sin(t*3+i*.35))*70);line(x,y-h/2,x,y+h/2,colors[i%5],3)}for(let i=0;i<8;i++){const x=(seeded(i,1)*W+t*17)%W,y=(seeded(i,2)*H+Math.sin(t+i)*17)%H;circle(x,y,3,'#f9d8ff');line(x+4,y,x+4,y-13,'#f9d8ff',2)}break}
case'beginnings':{
bg('#163329','#7daa6a');const grow=Math.min(1,(t%3)/1.7);ellipse(160,H-15,95,22,'#403f2f');line(160,H-18,160,H-18-grow*113,'#c0ee9f',5);ellipse(160-grow*20,H-50-grow*45,23*grow,9*grow,'#87e8ac',-.5);ellipse(160+grow*19,H-47-grow*47,24*grow,10*grow,'#b5f099',.5);circle(160,H-21,4,'#f9d993');break}
case'buzzigarden':{
bg('#2a4237','#a6ce84');for(let i=0;i<22;i++){const x=seeded(i,1)*W,y=H-30-seeded(i,2)*85;line(x,H,x,y,'#51875e',2);circle(x,y,5,colors[i%5]);circle(x,y,2,'#f9e9a8')}const x=160+Math.sin(t*2)*95,y=60+Math.cos(t*2.4)*28;ellipse(x-8,y,7,5,'#fff6c0aa',-.4);ellipse(x+6,y-5,7,5,'#fff6c0aa',.6);ellipse(x,y,12,8,'#ffb74b');line(x-3,y-6,x-3,y+6,'#47342f',2);line(x+4,y-6,x+4,y+6,'#47342f',2);circle(x+8,y-2,1.5,'#252739');break}
case'bohodream':{
bg('#292744','#786fa7');for(let i=0;i<35;i++)star(seeded(i,1)*W,seeded(i,2)*H,1+seeded(i,3)*2,'#e8e0ff99');for(let i=0;i<7;i++){const x=seeded(i,4)*W,y=seeded(i,5)*H+Math.sin(t+i)*5;ellipse(x,y,19,9,'#d5dbff88')}ellipse(165,105,32,29,'#c5b1e4');ellipse(157,108,17,13,'#272842');ellipse(175,108,17,13,'#272842');line(145,108,155,111,'#fff',2);line(177,111,187,108,'#fff',2);break}
case'wondrbot':{
bg('#132533','#245a68');for(let i=0;i<37;i++){const x=seeded(i,1)*W,y=seeded(i,2)*H;circle(x,y,1.5,'#d4efb288')}const x=160+Math.sin(t*2)*26,y=100+Math.cos(t*1.8)*18;const glow=ctx.createRadialGradient(x,y,0,x,y,65);glow.addColorStop(0,'#defdb9aa');glow.addColorStop(1,'#cbebca00');circle(x,y,65,glow);ellipse(x,y,17,16,'#ffdb79');ellipse(x-15,y-10,13,9,'#d4f9ff77',-.4);ellipse(x+15,y-10,13,9,'#d4f9ff77',.4);circle(x+5,y-3,2,'#202c38');break}
case'bioluminescence':{
bg('#06172d','#11465d');for(let i=0;i<67;i++){const x=seeded(i,1)*W+Math.sin(t+i)*8,y=seeded(i,2)*H+Math.cos(t+i)*7,r=1+seeded(i,3)*4;circle(x,y,r*3,'#0faee612');circle(x,y,r,'#66def0bb')}break}
case'hourglass':{
bg('#333044','#b68e73');ctx.strokeStyle='#f0d9be';ctx.lineWidth=4;path([[106,28],[214,28],[130,164],[190,164],[106,28]],'#f0d9be',2);path([[214,28],[106,164],[214,164]],'#f0d9be',2);for(let i=0;i<105;i++){const q=seeded(i,1),yy=22+((q*120+t*32)%145),xx=160+Math.sin(yy*.02+i)*Math.max(2,Math.abs(yy-95)*.46)*seeded(i,2);circle(xx,yy,1,'#ffe0a5bb')}break}
}
}
// Sample the actual corporate SVG, then release its colored fragments into open space.
const escapeCanvas=document.createElement('canvas');escapeCanvas.className='cg-leaf-escape';escapeCanvas.setAttribute('aria-hidden','true');root.appendChild(escapeCanvas);
const ew=480,eh=320;escapeCanvas.width=ew*2;escapeCanvas.height=eh*2;const ec=escapeCanvas.getContext('2d');ec.scale(2,2);
const mask=document.createElement('canvas');mask.width=W;mask.height=H;const mc=mask.getContext('2d',{willReadFrequently:true});
const logo=new Image();let points=[];logo.onload=()=>{const s=Math.min(W/logo.naturalWidth,H/logo.naturalHeight),w=logo.naturalWidth*s,h=logo.naturalHeight*s;mc.drawImage(logo,(W-w)/2,(H-h)/2,w,h);const d=mc.getImageData(0,0,W,H).data;for(let y=2;y<H;y+=4)for(let x=2;x<W;x+=4)if(d[(y*W+x)*4+3]>180)points.push({x,y,i:points.length});};logo.src='/assets/changegrows-leaf.svg';
const lengths=[1800,2200,1650,2400,1900,2200,1800,2000,1600,2400,1900,2100,2300,1650,2500,2000,2300,1800,2000,2200];
const total=lengths.reduce((a,b)=>a+b,0);
const modes=['butterfly','water','firefly','petal','water','pixel','paper','paper','spark','spark','water','ink','star','spark','seed','petal','star','firefly','spark','sand'];
function scatter(p,scene,time){ec.clearRect(0,0,ew,eh);if(!points.length||p<=0)return;const mode=modes[scene],ease=p*p*(3-2*p);const source=ctx.getImageData(0,0,W*2,H*2).data;
for(const q of points){const i=q.i,r=seeded(i,11),v=seeded(i,12),angle=seeded(i,13)*TAU;const x=80+q.x+Math.cos(angle)*ease*(22+v*80)+(mode==='petal'||mode==='sand'?ease*70:0),y=60+q.y+Math.sin(angle)*ease*(18+r*60)-(mode==='firefly'||mode==='butterfly'?ease*35:0);const off=((q.y*2)*W*2+q.x*2)*4;ec.fillStyle='rgb('+source[off]+','+source[off+1]+','+source[off+2]+')';ec.globalAlpha=Math.min(1,(1-p)*2.7);ec.save();ec.translate(x,y);ec.rotate(angle+ease*2);const size=1.5+r*2.3;
if(mode==='butterfly'){ec.beginPath();ec.ellipse(-size*.65,0,size*.75,size*(.55+.4*Math.abs(Math.sin(time*12+i))),0,0,TAU);ec.ellipse(size*.65,0,size*.75,size*.8,0,0,TAU);ec.fill()}
else if(mode==='petal'||mode==='seed'){ec.beginPath();ec.ellipse(0,0,size*1.6,size*.65,0,0,TAU);ec.fill()}
else if(mode==='paper'||mode==='pixel'){ec.fillRect(-size,-size,size*2,size*2)}
else{ec.beginPath();ec.arc(0,0,size*(mode==='water'?1.15:.75),0,TAU);ec.fill()}ec.restore()}ec.globalAlpha=1}
function render(now){if(!active)return;let elapsed=(now-started)%total,scene=0;while(elapsed>=lengths[scene])elapsed-=lengths[scene++];const progress=elapsed/lengths[scene],t=elapsed/1000;draw(themes[scene][0],t,progress);let p=0;if(progress>.62)p=(progress-.62)/.38;else if(progress<.19)p=1-progress/.19;stage.style.opacity=String(points.length?Math.max(0,1-p*2.4):1);scatter(p,scene,t);frame=requestAnimationFrame(render)}
function stop(){active=false;cancelAnimationFrame(frame);stage.style.opacity='1';ec.clearRect(0,0,ew,eh)}
function start(){stop();if(!reduced.matches&&!document.hidden){active=true;started=performance.now();frame=requestAnimationFrame(render)}else{draw('beginnings',1,0)}}
reduced.addEventListener?.('change',start);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});start();
})();