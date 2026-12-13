/* The Art of Change — original illustrated scenes in the authentic ChangeGrows leaf.
   No player controls, no photography, no external artwork fetches. */
(() => {
  'use strict';
  const host = document.querySelector('[data-living-leaf]');
  if (!host || host.dataset.artChangeReady) return;
  host.dataset.artChangeReady = 'loading';
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const layers = [new Image(), new Image()];
  layers.forEach((img,i) => {
    img.className = 'cg-art-image';
    img.alt = '';
    img.decoding = 'async';
    img.dataset.artLayer = String(i);
    img.setAttribute('aria-hidden','true');
    host.appendChild(img);
  });
  const mascotLayer = document.createElement('div');
  mascotLayer.className = 'cg-art-mascot-layer';
  mascotLayer.setAttribute('aria-hidden','true');
  const bee = new Image();
  bee.className = 'cg-art-mascot cg-art-mascot--curious';
  bee.src = '/assets/leaf-gallery/characters/buzzibee-curious.svg';
  bee.alt = '';
  const pixelBee = new Image();
  pixelBee.className = 'cg-art-mascot cg-art-mascot--pixel';
  pixelBee.src = '/assets/leaf-gallery/characters/buzzibee-pixel.svg';
  pixelBee.alt = '';
  mascotLayer.append(bee, pixelBee);
  host.appendChild(mascotLayer);
  function syncMascot(i) {
    mascotLayer.classList.toggle('is-active', i === 2 || i === 8);
    bee.hidden = i !== 2;
    pixelBee.hidden = i !== 8;
  }
  let films=[],index=0,active=0,timer=0,visible=!document.hidden,inView=true,transitioning=false,killed=false;
  const artworkUrl = (i) => '/assets/leaf-gallery/illustrations/' + String(i+1).padStart(2,'0') + '.svg?v=art-of-change-illustrated-v6';
  const canAdvance = () => !motionPreference.matches && visible && inView && !killed;
  function clear(){clearTimeout(timer);timer=0;}
  function load(url){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error('Missing illustration: '+url));
      img.src=url;
      if(img.complete && img.naturalWidth)resolve(img);
    });
  }
  function prefetch(i){if(!films.length)return;const img=new Image();img.src=artworkUrl(i%films.length);}
  function schedule(){
    clear();
    if(canAdvance() && films.length && !transitioning)
      timer=setTimeout(advance,Math.max(1500,(films[index].seconds||2.5)*1000));
  }
  async function advance(){
    clear();
    if(!canAdvance() || transitioning || !films.length)return;
    transitioning=true;
    const nextIndex=(index+1)%films.length, nextLayer=1-active;
    try{
      const asset=await load(artworkUrl(nextIndex));
      if(!canAdvance())return;
      layers[nextLayer].src=asset.src;
      layers[nextLayer].classList.add('is-active');
      layers[active].classList.remove('is-active');
      active=nextLayer;index=nextIndex;
      host.dataset.galleryScene=films[index].id;
      syncMascot(index);
      prefetch((index+1)%films.length);
    }catch(error){
      host.dataset.artAssetError=films[nextIndex].id;
      console.error('[The Art of Change]',error);
    }finally{transitioning=false;schedule();}
  }
  document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(!visible)clear();else schedule();});
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      inView=entries.some(e=>e.isIntersecting);
      if(!inView)clear();else schedule();
    },{threshold:.08}).observe(host);
  }
  motionPreference.addEventListener?.('change',()=>{if(motionPreference.matches)clear();else schedule();});
  fetch('/assets/leaf-gallery/manifest.json?v=art-of-change-illustrated-v6',{cache:'no-store'})
    .then(r=>{if(!r.ok)throw new Error('Manifest HTTP '+r.status);return r.json();})
    .then(async data=>{
      if(!Array.isArray(data.films)||data.films.length!==18)throw new Error('Expected 18 illustrations');
      films=data.films;
      const first=await load(artworkUrl(0));
      layers[0].src=first.src;
      layers[0].classList.add('is-active','is-initial');
      setTimeout(()=>layers[0].classList.remove('is-initial'),170);
      host.classList.add('is-ready','cg-gallery-ready');
      host.dataset.leafGallery='art-of-change-illustrated-v6';
      host.dataset.artChangeReady='yes';
      host.dataset.galleryCount=String(films.length);
      host.dataset.galleryScene=films[0].id;
      syncMascot(0);
      prefetch(1);schedule();
    })
    .catch(error=>{
      host.dataset.artChangeReady='asset-error';
      host.dataset.leafGallery='fallback';
      console.error('[The Art of Change]',error);
      layers.forEach(el=>el.remove());
      mascotLayer.remove();
    });
})();