/* ChangeGrows leaf gallery: curated artworks, cinematic render-ready playback. */
(() => {
'use strict';
const host=document.querySelector('[data-living-leaf]');
if (!host || host.dataset.leafGallery) return;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
host.dataset.leafGallery='loading';
if (reduce.matches) { host.dataset.leafGallery='reduced-motion'; return; }
let films=[],front=0,index=0,timer=0,visible=!document.hidden,onscreen=true,disposed=false;
const layers=[document.createElement('div'),document.createElement('div')];
layers.forEach((el,i)=>{el.className='cg-gallery-layer';el.dataset.galleryLayer=String(i);el.setAttribute('aria-hidden','true');host.appendChild(el)});
function clear(){window.clearTimeout(timer);timer=0}
function retire(layer){for(const video of layer.querySelectorAll('video')){video.pause();video.removeAttribute('src');video.load()}layer.replaceChildren()}
function makeMedia(film) {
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
 if(node.complete && node.tagName==='IMG' && node.naturalWidth)finish();
 if(node.tagName==='VIDEO')node.play().catch(()=>{});
}
function advance(){
 if(disposed || !visible || !onscreen || !films.length || reduce.matches)return;
 const next=(index+1)%films.length,back=1-front,film=films[next],layer=layers[back];
 prepare(film,layer,()=>{
  if(disposed||!visible||!onscreen)return;
  layers[back].classList.add('is-active');layers[front].classList.remove('is-active');
  front=back;index=next;host.dataset.galleryScene=film.id;
  host.style.setProperty('--cg-leaf-glow',film.glow||'#c2b4dd');
  clear();timer=setTimeout(advance,Math.max(2200,film.seconds*1000));
  // Allow a full crossfade before removing outgoing media.
  setTimeout(()=>{if(front===back)retire(layers[1-back])},1150);
 });
}
function resume(){if(disposed||!visible||!onscreen||reduce.matches||!films.length)return;clear();for(const v of layers[front].querySelectorAll('video'))v.play().catch(()=>{});timer=setTimeout(advance,Math.max(2200,films[index].seconds*1000))}
function pause(){clear();for(const layer of layers)for(const v of layer.querySelectorAll('video'))v.pause()}
fetch('/assets/leaf-gallery/manifest.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('gallery manifest '+r.status);return r.json()}).then(manifest=>{
 films=(manifest.films||[]).filter(f=>f.poster&&f.seconds>0);
 if(films.length!==12)throw Error('expected twelve curated gallery films');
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
if(reduce.addEventListener)reduce.addEventListener('change',()=>{if(reduce.matches){disposed=true;pause();layers.forEach(retire);host.classList.remove('is-ready','cg-gallery-ready');host.dataset.leafGallery='reduced-motion'}else window.location.reload()});
})();
