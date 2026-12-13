/* ChangeGrows leaf gallery: curated artworks, cinematic render-ready playback. */
(() => {
'use strict';
const host=document.querySelector('[data-living-leaf]');
if (!host || host.dataset.leafGallery) return;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const explicitPlayback=host.dataset.autoplay==='true';
const motionBlocked=()=>reduce.matches&&!explicitPlayback;
host.dataset.leafGallery='loading';
if (motionBlocked()) { host.dataset.leafGallery='reduced-motion'; return; }
let films=[],front=0,index=0,timer=0,visible=!document.hidden,onscreen=true,disposed=false;
const layers=[document.createElement('div'),document.createElement('div')];
layers.forEach((el,i)=>{el.className='cg-gallery-layer';el.dataset.galleryLayer=String(i);el.setAttribute('aria-hidden','true');host.appendChild(el)});
function clear(){window.clearTimeout(timer);timer=0}
function retire(layer){for(const video of layer.querySelectorAll('video')){video.pause();video.removeAttribute('src');video.load()}layer.replaceChildren()}
function sculpturalScene(film){
 const canvas=document.createElement('canvas');canvas.width=1030;canvas.height=600;canvas.className='cg-gallery-artwork';canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');const palettes=[['#ff735d','#ffbd42','#7c6cff','#28b9ff','#20cbb0','#f75ba9'],['#86e9ff','#a88bff','#ffffff'],['#f6e1ba','#dba54a','#fff8e9'],['#ff8c55','#b94d29','#ffc58a'],['#ef335e','#335fff','#f8cc35'],['#f8a9df','#b4a5ff','#ffe1b0']];const scene=Number(film.id.slice(0,2))-1;const palette=palettes[scene%palettes.length];
 let seed=71;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const shapes=Array.from({length:145},(_,i)=>({x:rand()*1030,y:rand()*600,r:18+rand()*65,c:palette[i%palette.length],a:rand()*6.28,k:(i+scene)%4,p:rand()*6.28}));
 let frame=0,start=performance.now();
 function draw(now){
 if(!canvas.isConnected)return;
 if(document.hidden||!onscreen||motionBlocked()){frame=requestAnimationFrame(draw);return}
 const t=(now-start)/1000;ctx.clearRect(0,0,1030,600);
 const bg=ctx.createLinearGradient(0,600,1030,0);bg.addColorStop(0,'#21104b');bg.addColorStop(.5,'#111d48');bg.addColorStop(1,'#51213f');ctx.fillStyle=bg;ctx.fillRect(0,0,1030,600);
 const assembly=Math.min(1,t/1.8);const ease=1-Math.pow(1-assembly,3);
 for(const o of shapes){
 const x=o.x+(1-ease)*(o.x-515)*.8+Math.sin(t*.65+o.p)*13,y=o.y+(1-ease)*(o.y-300)*.8+Math.cos(t*.72+o.p)*11;
 ctx.save();ctx.translate(x,y);ctx.rotate(o.a+Math.sin(t*.4+o.p)*.3);const r=o.r;
 ctx.shadowColor='#08091c';ctx.shadowBlur=12;ctx.shadowOffsetY=7;
 const g=ctx.createRadialGradient(-r*.35,-r*.45,1,0,0,r*1.25);g.addColorStop(0,'#fff');g.addColorStop(.24,o.c);g.addColorStop(.72,o.c);g.addColorStop(1,'#15102d');ctx.fillStyle=g;
 ctx.beginPath();
 if(o.k===0)ctx.ellipse(0,0,r,r*.84,0,0,Math.PI*2);
 else if(o.k===1)ctx.roundRect(-r*.8,-r*.6,r*1.6,r*1.2,r*.23);
 else if(o.k===2){ctx.ellipse(0,0,r,r*.75,0,0,Math.PI*2);ctx.ellipse(0,0,r*.48,r*.35,0,0,Math.PI*2,true)}
 else{for(let j=0;j<4;j++){const a=j*Math.PI/2;ctx.moveTo(Math.cos(a)*r*.45+r*.56,Math.sin(a)*r*.45);ctx.arc(Math.cos(a)*r*.45,Math.sin(a)*r*.45,r*.56,0,Math.PI*2)}}
 ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
 }
 frame=requestAnimationFrame(draw);
 }
 frame=requestAnimationFrame(draw);return canvas;
}

function motionArtwork(film){
 const c=document.createElement('canvas');c.width=1030;c.height=600;c.className='cg-gallery-artwork';c.setAttribute('aria-hidden','true');
 const g=c.getContext('2d'),mode=film.motion,colors=film.colors;let start=performance.now();
 function draw(now){
 if(!c.isConnected)return;
 if(document.hidden||!onscreen||motionBlocked()){requestAnimationFrame(draw);return}
 const t=(now-start)/1000,w=1030,h=600;g.fillStyle=colors[0];g.fillRect(0,0,w,h);
 for(let i=0;i<84;i++){
 const a=i*2.39996+t*.35,r=30+Math.sqrt(i)*49,x=515+Math.cos(a)*r,y=300+Math.sin(a)*r*.65;
 g.save();g.translate(x,y);g.rotate(a+t*.4);g.fillStyle=colors[1+i%(colors.length-1)];g.strokeStyle=g.fillStyle;g.lineWidth=3+i%7;
 if(mode>=18){
 const k=mode-18, u=t*1.6+i*.13;
 const grad=g.createLinearGradient(-45,-45,45,45);grad.addColorStop(0,'#ffffff');grad.addColorStop(.3,colors[1+i%(colors.length-1)]);grad.addColorStop(1,colors[0]);g.fillStyle=grad;
 if(k%6===0){g.rotate(-a);g.beginPath();g.ellipse(0,0,35+18*Math.sin(u),12, u,0,Math.PI*2);g.fill();}
 else if(k%6===1){g.beginPath();g.moveTo(-45,0);g.quadraticCurveTo(0,-65,45,0);g.quadraticCurveTo(0,65,-45,0);g.fill();}
 else if(k%6===2){g.rotate(u);g.fillRect(-30,-30,60,60);}
 else if(k%6===3){g.lineWidth=12;g.beginPath();g.arc(0,0,32, u,u+4.5);g.stroke();}
 else if(k%6===4){for(let j=0;j<5;j++){g.rotate(Math.PI*2/5);g.beginPath();g.ellipse(20,0,26,10,0,0,Math.PI*2);g.fill();}}
 else{g.beginPath();g.moveTo(0,-45);g.lineTo(30,0);g.lineTo(0,45);g.lineTo(-30,0);g.closePath();g.fill();}
 }else switch(mode%9){
 case 0:g.beginPath();g.arc(0,0,8+i%23,0,Math.PI*2);g.fill();break;
 case 1:g.fillRect(-20,-20,40+12*Math.sin(t*3+i),40);break;
 case 2:g.beginPath();g.ellipse(0,0,60,12+8*Math.sin(t*2+i),0,0,Math.PI*2);g.stroke();break;
 case 3:g.beginPath();g.moveTo(-40,25);g.lineTo(0,-45);g.lineTo(40,25);g.closePath();g.fill();break;
 case 4:g.beginPath();g.moveTo(-70,0);g.bezierCurveTo(-20,-65,20,65,70,0);g.stroke();break;
 case 5:g.fillRect(-3,-65,6,130);g.beginPath();g.arc(0,-65,8,0,7);g.fill();break;
 case 6:g.beginPath();for(let j=0;j<6;j++){let b=j*Math.PI/3;g.lineTo(Math.cos(b)*35,Math.sin(b)*35)}g.closePath();g.stroke();break;
 case 7:g.font='bold 42px sans-serif';g.fillText('✳',-20,15);break;
 case 8:g.beginPath();g.arc(0,0,35,0,Math.PI*(1.1+.5*Math.sin(t*2+i)));g.stroke();break;
 }g.restore();
 }requestAnimationFrame(draw);
 }requestAnimationFrame(draw);return c;
}

function makeMedia(film) {
 if(Number.isInteger(film.motion))return motionArtwork(film);
 if(film.id==='01-liquid-chrome')return motionArtwork({...film,motion:18,colors:['#101426','#ffce82','#f78ca8','#8bcfff']});
 const node=document.createElement(film.rendered?'video':'img');
 node.className='cg-gallery-artwork';node.setAttribute('aria-hidden','true');
 if(film.rendered){
  node.muted=true;node.autoplay=true;node.loop=true;node.playsInline=true;
  node.preload='auto';node.poster=film.poster;
  const types=film.webm&&film.mp4?[[film.webm,'video/webm'],[film.mp4,'video/mp4']]:film.webm?[[film.webm,'video/webm']]:film.mp4?[[film.mp4,'video/mp4']]:[];
  types.forEach(([src,type])=>{const source=document.createElement('source');source.src=src;source.type=type;node.appendChild(source)});
 }else {node.src=film.poster;node.loading='eager';node.decoding='async'}
 return node;
}
function prepare(film,layer,done){
 retire(layer);
 const node=makeMedia(film);
 const finish=()=>{node.removeEventListener('load',finish);node.removeEventListener('canplay',finish);done()};
 node.addEventListener('load',finish,{once:true});
 node.addEventListener('canplay',finish,{once:true});
 const fail=()=>{if(node.tagName==='VIDEO'){retire(layer);let img=document.createElement('img');img.className='cg-gallery-artwork';img.alt='';img.src=film.poster;img.addEventListener('load',done,{once:true});layer.appendChild(img)}else{host.dataset.leafGallery='asset-error'}};
 node.addEventListener('error',fail,{once:true});
 layer.appendChild(node);
 if(node.tagName==='CANVAS'){done();return;}
 if(node.complete && node.tagName==='IMG' && node.naturalWidth)finish();
 if(node.tagName==='VIDEO')node.play().catch(()=>{});
}
function advance(){
 if(disposed || !visible || !onscreen || !films.length || motionBlocked())return;
 const next=(index+1)%films.length,back=1-front,film=films[next],layer=layers[back];
 prepare(film,layer,()=>{
  if(disposed||!visible||!onscreen)return;
  layers[back].classList.add('is-active');layers[front].classList.remove('is-active');
  front=back;index=next;host.dataset.galleryScene=film.id;
  host.style.setProperty('--cg-leaf-glow',film.glow||'#c2b4dd');
  clear();timer=setTimeout(advance,Math.max(1000,film.seconds*1000));
  // Allow a full crossfade before removing outgoing media.
  setTimeout(()=>{if(front===back)retire(layers[1-back])},420);
 });
}
function resume(){if(disposed||!visible||!onscreen||motionBlocked()||!films.length)return;clear();for(const v of layers[front].querySelectorAll('video'))v.play().catch(()=>{});timer=setTimeout(advance,Math.max(1000,films[index].seconds*1000))}
function pause(){clear();for(const layer of layers)for(const v of layer.querySelectorAll('video'))v.pause()}
fetch('/assets/leaf-gallery/manifest.json?v=gallery-4-thirty',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('gallery manifest '+r.status);return r.json()}).then(manifest=>{
 films=(manifest.films||[]).filter(f=>f.poster&&f.seconds>0);
 if(!films.length)throw Error('empty gallery');
 const first=films[0];
 prepare(first,layers[0],()=>{
  if(disposed)return;
  layers[0].classList.add('is-active');
  host.classList.add('cg-gallery-ready','is-ready');
  host.dataset.leafGallery=manifest.version;
  host.dataset.galleryScene=first.id;
  host.dataset.galleryCount=String(films.length);
  host.style.setProperty('--cg-leaf-glow',first.glow||'#d0e2f0');
  if(visible&&onscreen)resume();
 });
}).catch(e=>{host.dataset.leafGallery='fallback';console.error('[ChangeGrows gallery]',e)});
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)resume();else pause()});
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{onscreen=entries.some(x=>x.isIntersecting);if(onscreen)resume();else pause()},{threshold:.08});observer.observe(host)}
if(reduce.addEventListener)reduce.addEventListener('change',()=>{if(motionBlocked()){disposed=true;pause();layers.forEach(retire);host.classList.remove('is-ready','cg-gallery-ready');host.dataset.leafGallery='reduced-motion'}else window.location.reload()});
})();
