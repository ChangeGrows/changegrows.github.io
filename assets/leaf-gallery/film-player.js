/* The Art of Change — original 18 approved artworks.
 * One shared, wall-clock-synchronized film across Companies, Careers and Investors.
 * Premium reveal shapes never distort the logo, original images, or layout. */
(() => {
  'use strict';
  const root=document.querySelector('[data-living-leaf]');
  if(!root||root.dataset.artChangeReady)return;
  root.dataset.artChangeReady='loading';
  const version='art-of-change-approved-v13';
  const timelineKey='changegrows.art-of-change.timeline.v2';
  const STEP=1000, TRANSITION=470;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // A single fixed SVG mask clips every artwork + scene motion together.
  // Keeping the mask on one static parent avoids Safari re-rasterizing
  // softened image edges on every transition frame.
  const stage=document.createElement('div');
  stage.className='cg-leaf-art-stage';
  stage.setAttribute('aria-hidden','true');
  root.appendChild(stage);
  const layers=[new Image(),new Image()];
  layers.forEach((img,i)=>{
    img.className='cg-art-image';
    img.alt='';img.decoding='async';img.dataset.artLayer=String(i);
    img.setAttribute('aria-hidden','true');stage.appendChild(img);
  });
  const transitionNames=['iris','prism','ink','diagonal','ripple','cross','curtain','orbit','mosaic'];
  let gallery=[],visibleLayer=0,current=-1,timer=null,exitTimer=null;
  let pageVisible=!document.hidden,leafVisible=true,busy=false;
  let origin=Date.now(),epochStarted=false;
  const stamp=()=>Date.now();
  const mod=(n,m)=>((n%m)+m)%m;
  // Force clients to fetch regenerated sharp WebPs, not cached blurred v13 files.
  const artworkRevision='lossless-sharp-originals-20261212';
  const url=i=>gallery[i].artwork+'?v='+version+'-'+artworkRevision;
  const canPlay=()=>!reduced.matches&&pageVisible&&leafVisible;
  const stop=()=>{if(timer!==null)clearTimeout(timer);timer=null;};
  const readTimeline=()=>{
    // localStorage survives page navigation in the same browser tab.
    // A durable origin means a route reload resumes at the same artwork and
    // phase instead of showing the first image and restarting from zero.
    let saved=NaN;
    try{saved=Number(localStorage.getItem(timelineKey));}catch(_){}
    if(Number.isFinite(saved)&&saved>0&&saved<=stamp()&&stamp()-saved<30*86400000){
      origin=saved;
    }else{
      origin=stamp();
      try{localStorage.setItem(timelineKey,String(origin));}catch(_){}
    }
    epochStarted=true;
  };
  const stateAt=(now=stamp())=>{
    const step=Math.max(0,Math.floor((now-origin)/STEP));
    const phase=mod(now-origin,STEP);
    return {index:mod(step,gallery.length),step,phase};
  };
  const load=src=>new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>resolve(src);img.onerror=()=>reject(new Error('Artwork failed: '+src));
    img.src=src;if(img.complete&&img.naturalWidth>0)resolve(src);
  });
  const preload=(i)=>{
    if(!gallery.length)return;
    const next=new Image();next.src=url(mod(i,gallery.length));
  };
  const describe=(index)=>{
    root.dataset.galleryScene=gallery[index].id;
    root.dataset.galleryTitle=gallery[index].title;
    root.dataset.galleryIndex=String(index);
    root.dataset.galleryStep=String(stateAt().step);
  };
  const clearExit=()=>{
    if(exitTimer!==null){clearTimeout(exitTimer);exitTimer=null;}
    layers.forEach(img=>img.classList.remove('is-exiting'));
  };
  const showImmediate=(index)=>{
    clearExit();
    const img=layers[visibleLayer],other=layers[1-visibleLayer];
    other.classList.remove('is-active','is-initial','is-exiting');
    img.classList.remove('is-active','is-exiting');
    img.dataset.transition='none';
    img.classList.add('is-active','is-initial');
    img.src=url(index);
    root.dataset.galleryTransition='none';
    current=index;describe(index);
  };
  function setTransition(img,index){
    const name=transitionNames[mod(index,transitionNames.length)];
    img.dataset.transition=name;
    root.dataset.galleryTransition=name;
    const factor=(index%4);
    img.style.setProperty('--cg-transition-angle',factor===0?'38deg':factor===1?'143deg':factor===2?'226deg':'315deg');
    return name;
  }
  const schedule=()=>{
    stop();if(!canPlay()||busy||!gallery.length)return;
    const phase=stateAt().phase;
    timer=setTimeout(tick,Math.max(18,STEP-phase+12));
  };
  async function tick(){
    stop();if(!canPlay()||busy||!gallery.length)return;
    const target=stateAt();
    if(target.index===current){schedule();return;}
    busy=true;
    const nextIndex=target.index;
    const incoming=layers[1-visibleLayer],leaving=layers[visibleLayer];
    try{
      const source=await load(url(nextIndex));
      if(!canPlay())return;
      // If navigation or delayed asset loads skipped more than one frame,
      // show the exact wall-clock scene without animating through missed art.
      const latest=stateAt();
      if(latest.index!==nextIndex||latest.phase>230){
        showImmediate(latest.index);
        preload(latest.index+1);preload(latest.index+2);
        return;
      }
      clearExit();
      incoming.classList.remove('is-active','is-exiting','is-initial');
      incoming.src=source;
      setTransition(incoming,nextIndex);
      // Install the incoming mask before triggering the CSS reveal.
      void incoming.offsetWidth;
      leaving.classList.remove('is-active','is-initial');
      leaving.classList.add('is-exiting');
      incoming.classList.add('is-active');
      visibleLayer=1-visibleLayer;current=nextIndex;
      describe(current);
      exitTimer=setTimeout(()=>{leaving.classList.remove('is-exiting');exitTimer=null;},TRANSITION+35);
      preload(current+1);preload(current+2);
    }catch(error){
      root.dataset.artAssetError=gallery[nextIndex].id;
      console.error('[The Art of Change]',error);
    }finally{busy=false;schedule();}
  }
  const resume=()=>{
    if(!gallery.length)return;
    if(!canPlay()){stop();return;}
    const target=stateAt();
    if(target.index!==current){
      showImmediate(target.index);
      preload(target.index+1);preload(target.index+2);
    }
    schedule();
  };
  document.addEventListener('visibilitychange',()=>{
    pageVisible=!document.hidden;
    if(!pageVisible)stop();else resume();
  });
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      leafVisible=entries.some(entry=>entry.isIntersecting);
      if(!leafVisible)stop();else resume();
    },{threshold:.08}).observe(root);
  }
  const onMotionChange=()=>{
    if(reduced.matches){stop();clearExit();}
    else resume();
  };
  if(reduced.addEventListener)reduced.addEventListener('change',onMotionChange);
  else if(reduced.addListener)reduced.addListener(onMotionChange);
  fetch('/assets/leaf-gallery/manifest.json?v='+version,{cache:'no-store'})
    .then(response=>{
      if(!response.ok)throw Error('Manifest HTTP '+response.status);
      return response.json();
    })
    .then(async data=>{
      if(data.version!==version||!Array.isArray(data.films)||data.films.length!==18)
        throw Error('Unexpected approved artwork gallery');
      gallery=data.films;
      readTimeline();
      const target=stateAt();
      await load(url(target.index));
      // Resolve against the clock again after network load, so a slow phone
      // or cross-page navigation cannot force the animation back to scene 1.
      const present=stateAt();
      await load(url(present.index));
      showImmediate(present.index);
      root.classList.add('is-ready','cg-gallery-ready');
      root.dataset.artChangeReady='yes';
      root.dataset.leafGallery=version;
      root.dataset.galleryCount=String(gallery.length);
      root.dataset.galleryTimeline='shared-v2';
      root.dataset.galleryEpoch=String(origin);
      preload(present.index+1);preload(present.index+2);preload(present.index+3);
      resume();
    })
    .catch(error=>{
      root.dataset.artChangeReady='asset-error';
      root.dataset.leafGallery='fallback';
      console.error('[The Art of Change]',error);
    });
})();
