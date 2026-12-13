/* The Art of Change — the eighteen artworks approved in the user-supplied reference sheet.
   Renders exact approved colors and textures remapped to the original unchanged ChangeGrows SVG mask.
   No pause button, mascot overlays, geometric replacements, or visible player UI. */
(() => {
  'use strict';
  const root = document.querySelector('[data-living-leaf]');
  if (!root || root.dataset.artChangeReady) return;
  root.dataset.artChangeReady = 'loading';
  const version = 'art-of-change-approved-v12';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const layers = [new Image(), new Image()];
  layers.forEach((img, i) => {
    img.className = 'cg-art-image';
    img.alt = '';
    img.decoding = 'async';
    img.dataset.artLayer = String(i);
    img.setAttribute('aria-hidden','true');
    root.appendChild(img);
  });
  // The only element outside the logo is the first scene's actual illustrated shoes.
  const foreground = new Image();
  foreground.className = 'cg-art-foreground';
  foreground.alt = '';
  foreground.decoding = 'async';
  foreground.setAttribute('aria-hidden','true');
  root.appendChild(foreground);
  let gallery = [], current = 0, visibleLayer = 0, timer = null;
  let pageVisible = !document.hidden, leafVisible = true, changing = false;
  const srcFor = (index) => gallery[index].artwork + '?v=' + version;
  const canPlay = () => !motion.matches && pageVisible && leafVisible;
  const stopTimer = () => { if(timer!==null)clearTimeout(timer); timer=null; };
  function load(src) {
    return new Promise((resolve,reject) => {
      const image = new Image();
      image.onload = () => resolve(src);
      image.onerror = () => reject(new Error('Failed to load approved artwork '+src));
      image.src = src;
      if(image.complete && image.naturalWidth > 0) resolve(src);
    });
  }
  function preload(index) {
    if(!gallery.length)return;
    const image = new Image();
    image.src = srcFor(index % gallery.length);
  }
  function schedule() {
    stopTimer();
    if(canPlay() && gallery.length && !changing)
      timer = setTimeout(next, (gallery[current].seconds || 1.6) * 1000);
  }
  async function next() {
    stopTimer();
    if(!canPlay() || changing || !gallery.length) return;
    changing=true;
    const nextIndex=(current+1)%gallery.length;
    const alternate=1-visibleLayer;
    try {
      const src=await load(srcFor(nextIndex));
      if(!canPlay())return;
      // One uninterrupted morphing blend; preloaded art keeps the beat steady.
      // Remove the initial no-transition flag after its first display.
      layers[visibleLayer].classList.remove('is-initial');
      layers[alternate].src=src;
      layers[alternate].classList.add('is-active');
      layers[visibleLayer].classList.remove('is-active');
      visibleLayer=alternate;
      current=nextIndex;
      root.dataset.galleryScene=gallery[current].id;
      root.dataset.galleryTitle=gallery[current].title;
      foreground.classList.toggle('is-active',current===0);
      preload((current+1)%gallery.length);
    } catch(error) {
      root.dataset.artAssetError=gallery[nextIndex].id;
      console.error('[The Art of Change]',error);
    } finally { changing=false; schedule(); }
  }
  document.addEventListener('visibilitychange',()=>{
    pageVisible=!document.hidden;
    if(!pageVisible)stopTimer();else schedule();
  });
  if('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      leafVisible=entries.some(entry=>entry.isIntersecting);
      if(!leafVisible)stopTimer();else schedule();
    },{threshold:.08}).observe(root);
  }
  const onMotionChange=()=>{if(motion.matches)stopTimer();else schedule();};
  if(motion.addEventListener) motion.addEventListener('change',onMotionChange);
  else if(motion.addListener) motion.addListener(onMotionChange);
  fetch('/assets/leaf-gallery/manifest.json?v='+version,{cache:'no-store'})
    .then(response=>{
      if(!response.ok)throw new Error('Gallery manifest HTTP '+response.status);
      return response.json();
    })
    .then(async data=>{
      if(data.version!==version || !Array.isArray(data.films) || data.films.length!==18)
        throw new Error('Approved gallery version or scene count does not match');
      gallery=data.films;
      const src=await load(srcFor(0));
      const shoes='/assets/leaf-gallery/canonical/01-foreground.webp?v='+version;
      await load(shoes);
      foreground.src=shoes;
      foreground.classList.add('is-active');
      layers[0].src=src;
      layers[0].classList.add('is-active','is-initial');
      root.classList.add('is-ready','cg-gallery-ready');
      root.dataset.artChangeReady='yes';
      root.dataset.leafGallery=version;
      root.dataset.galleryCount=String(gallery.length);
      root.dataset.galleryScene=gallery[0].id;
      root.dataset.galleryTitle=gallery[0].title;
      preload(1);schedule();
    })
    .catch(error=>{
      root.dataset.artChangeReady='asset-error';
      root.dataset.leafGallery='fallback';
      console.error('[The Art of Change]',error);
    });
})();
