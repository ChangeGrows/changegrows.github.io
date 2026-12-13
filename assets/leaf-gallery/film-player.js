/* The Art of Change — 18 handcrafted materials, one fixed original leaf.
   A new material every second. Crisp edge wipes, no blur/breathing/pause. */
(() => {
  'use strict';
  const root=document.querySelector('[data-living-leaf]');
  if(!root || root.dataset.artChangeReady)return;
  root.dataset.artChangeReady='loading';
  const version='art-of-change-approved-v13';
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const layers=[new Image(),new Image()];
  layers.forEach((img,i)=>{
    img.className='cg-art-image';img.alt='';img.decoding='async';
    img.dataset.artLayer=String(i);img.setAttribute('aria-hidden','true');
    root.appendChild(img);
  });
  let gallery=[],current=0,visibleLayer=0,timer=null,exitTimer=null;
  let changing=false,pageVisible=!document.hidden,leafVisible=true;
  const srcFor=i=>gallery[i].artwork+'?v='+version;
  const canPlay=()=>!motion.matches && pageVisible && leafVisible;
  const stopTimer=()=>{if(timer!==null)clearTimeout(timer);timer=null;};
  const preload=i=>{
    if(!gallery.length)return;
    const img=new Image();img.src=srcFor(i%gallery.length);
  };
  const load=src=>new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>resolve(src);
    img.onerror=()=>reject(new Error('Material not found '+src));
    img.src=src;
    if(img.complete && img.naturalWidth>0)resolve(src);
  });
  const schedule=()=>{
    stopTimer();
    if(canPlay() && gallery.length && !changing)timer=setTimeout(next,1000);
  };
  async function next(){
    stopTimer();
    if(!canPlay() || changing || !gallery.length)return;
    changing=true;
    const index=(current+1)%gallery.length,alt=1-visibleLayer;
    const entering=layers[alt],leaving=layers[visibleLayer];
    try{
      const src=await load(srcFor(index));
      if(!canPlay())return;
      if(exitTimer!==null){clearTimeout(exitTimer);exitTimer=null;}
      entering.classList.remove('is-active','is-exiting','is-initial');
      entering.dataset.reveal=['left','right','up','down'][index%4];
      entering.src=src;
      // Ensure the starting clip is committed before the 230ms wipe.
      void entering.offsetWidth;
      leaving.classList.remove('is-active','is-initial');
      leaving.classList.add('is-exiting');
      entering.classList.add('is-active');
      exitTimer=setTimeout(()=>{
        leaving.classList.remove('is-exiting');exitTimer=null;
      },250);
      current=index;visibleLayer=alt;
      root.dataset.galleryScene=gallery[current].id;
      root.dataset.galleryTitle=gallery[current].title;
      preload((current+1)%gallery.length);
      preload((current+2)%gallery.length);
    }catch(error){
      root.dataset.artAssetError=gallery[index].id;
      console.error('[The Art of Change]',error);
    }finally{changing=false;schedule();}
  }
  document.addEventListener('visibilitychange',()=>{
    pageVisible=!document.hidden;
    if(!pageVisible)stopTimer();else schedule();
  });
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      leafVisible=entries.some(e=>e.isIntersecting);
      if(!leafVisible)stopTimer();else schedule();
    },{threshold:.08}).observe(root);
  }
  const onMotionChange=()=>{if(motion.matches)stopTimer();else schedule();};
  if(motion.addEventListener)motion.addEventListener('change',onMotionChange);
  else if(motion.addListener)motion.addListener(onMotionChange);
  fetch('/assets/leaf-gallery/manifest.json?v='+version,{cache:'no-store'})
    .then(response=>{
      if(!response.ok)throw new Error('Manifest HTTP '+response.status);
      return response.json();
    })
    .then(async data=>{
      if(data.version!==version || !Array.isArray(data.films) || data.films.length!==18)
        throw new Error('Unexpected approved gallery version/count');
      gallery=data.films;
      const src=await load(srcFor(0));
      layers[0].src=src;layers[0].classList.add('is-active','is-initial');
      root.classList.add('is-ready','cg-gallery-ready');
      root.dataset.artChangeReady='yes';
      root.dataset.leafGallery=version;
      root.dataset.galleryCount=String(gallery.length);
      root.dataset.galleryScene=gallery[0].id;
      root.dataset.galleryTitle=gallery[0].title;
      preload(1);preload(2);preload(3);schedule();
    })
    .catch(error=>{
      root.dataset.artChangeReady='asset-error';
      root.dataset.leafGallery='fallback';
      console.error('[The Art of Change]',error);
    });
  // This optional layer draws moving details above the original approved frames.
  // It never changes the poster assets, leaf SVG, image transforms or page spacing.
  const motionScript = document.createElement('script');
  motionScript.src = '/assets/leaf-gallery/artwork-motion.js?v=art-of-change-motion-v1';
  motionScript.async = true;
  document.head.appendChild(motionScript);

})();
