/* ChangeGrows Material Studio — original leaf silhouette, no artwork replacements.
   Four deliberate procedural materials, rendered and morphed inside the exact
   official SVG mask. No per-scene overlay stickers, fades or image transforms. */
(() => {
  'use strict';
  const host=document.querySelector('[data-living-leaf]');
  if(!host || host.dataset.materialStudio)return;
  host.dataset.materialStudio='loading';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const W=1030,H=600,TAU=Math.PI*2;
  const duration=1000, blendMs=460;
  const canvas=document.createElement('canvas');
  canvas.className='cg-material-studio';
  canvas.width=W;canvas.height=H;canvas.setAttribute('aria-hidden','true');
  const front=canvas.getContext('2d',{alpha:true,desynchronized:true});
  if(!front)return;
  const make=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
  const a=make(),b=make();
  const ac=a.getContext('2d'),bc=b.getContext('2d');
  const scenes=['liquid-chrome','refractive-glass','pigment-flow','folded-paper'];
  const colors=[
    ['#111827','#a9c1d3','#ffffff','#354960','#f1f8ff','#0f1729'],
    ['#0a2840','#63d1dc','#f8fbff','#ad98dc','#0c3243'],
    ['#182342','#385b98','#f59a99','#ffc77e','#70bdc0'],
    ['#222b54','#7884c1','#e8c5b8','#f4e7d6','#8ac4c8']
  ];
  let playing=false,visible=true,raf=0,start=0,pausedAt=0,lastPaint=-Infinity,loaded=false;
  const smooth=x=>{const z=Math.max(0,Math.min(1,x));return z*z*(3-2*z)};
  const shade=(g,stops,x0,y0,x1,y1)=>{
    const grad=g.createLinearGradient(x0,y0,x1,y1);
    stops.forEach((s,i)=>grad.addColorStop(i/(stops.length-1),s));
    return grad;
  };
  const mesh=(g,t,scene)=>{
    g.save();g.clearRect(0,0,W,H);
    if(scene===0){
      g.fillStyle=shade(g,colors[0],80,0,W-70,H);
      g.fillRect(0,0,W,H);
      // Dense flowing specular ribbons; warped centerlines read as liquid metal.
      for(let n=-8;n<38;n++){
        const base=n*22,swirl=Math.sin(t*1.7+n*.43)*32;
        const high=n%4===0,shadow=n%5===1;
        g.beginPath();
        for(let x=-90;x<=W+90;x+=18){
          const y=base+swirl+Math.sin(x*.011+t*2.15+n*.51)*18+
            Math.sin(x*.021-t*1.3+n*.37)*9;
          if(x===-90)g.moveTo(x,y);else g.lineTo(x,y);
        }
        g.lineWidth=high?10:shadow?16:3;
        g.strokeStyle=high?'rgba(255,255,255,.71)':shadow?'rgba(11,23,43,.50)':'rgba(205,233,251,.30)';
        g.stroke();
      }
      const beam=shade(g,['rgba(255,255,255,0)','rgba(255,255,255,.34)','rgba(255,255,255,0)'],200+Math.sin(t*.95)*340,0,690+Math.sin(t*.95)*340,H);
      g.fillStyle=beam;g.fillRect(0,0,W,H);
    }else if(scene===1){
      // Glass is rendered from changing panes, internal reflections and true
      // per-frame chromatic refraction, not shifting the leaf or an image.
      g.fillStyle=shade(g,colors[1],0,40,W,H-40);g.fillRect(0,0,W,H);
      for(let n=0;n<13;n++){
        const x=(n%5)*252-95,y=Math.floor(n/5)*230-75;
        const dx=Math.sin(t*.65+n)*24,dy=Math.cos(t*.7+n*.4)*15;
        g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(x+245+dx,y-30+dy);
        g.lineTo(x+190-dx*.35,y+225-dy*.35);g.lineTo(x-65-dx*.35,y+200-dy*.35);
        g.closePath();
        g.fillStyle=n%3===0?'rgba(237,246,255,.23)':n%3===1?'rgba(143,226,241,.19)':'rgba(192,174,240,.26)';
        g.fill();
        g.strokeStyle=n%2?'rgba(255,255,255,.53)':'rgba(58,133,162,.48)';
        g.lineWidth=n%3===0?4:2;g.stroke();
      }
      g.globalCompositeOperation='screen';
      for(let j=0;j<3;j++){
        g.beginPath();const offset=j*13;
        for(let x=0;x<=W;x+=14){
          const y=190+offset+Math.sin(x*.014+t*2+j)*42;
          if(!x)g.moveTo(x,y);else g.lineTo(x,y);
        }
        g.strokeStyle=['rgba(92,231,247,.41)','rgba(239,127,235,.31)','rgba(255,245,237,.49)'][j];
        g.lineWidth=6-j;g.stroke();
      }
      g.globalCompositeOperation='source-over';
    }else if(scene===2){
      g.fillStyle=shade(g,colors[2],80,H,W,0);g.fillRect(0,0,W,H);
      // Thick painterly filaments: moving color bands blend together rather
      // than floating isolated decorative elements over a static photograph.
      g.globalCompositeOperation='screen';
      for(let n=0;n<22;n++){
        const base=40+n*25;
        g.beginPath();
        for(let x=-40;x<=W+40;x+=13){
          const y=base+Math.sin(x*.006+t*.66+n*.53)*44+
            Math.sin(x*.014-t*.91+n*.37)*23;
          if(x===-40)g.moveTo(x,y);else g.lineTo(x,y);
        }
        g.strokeStyle=['rgba(244,132,124,.31)','rgba(255,211,148,.29)','rgba(89,174,219,.28)','rgba(234,166,223,.24)'][n%4];
        g.lineWidth=28+n%3*7;g.stroke();
      }
      g.globalCompositeOperation='source-over';
      for(let n=0;n<8;n++){
        const x=(n*147+180)%W,y=100+(n*111)%450;
        const dx=Math.sin(t*.88+n)*38;
        const bloom=g.createRadialGradient(x+dx,y,5,x+dx,y,115);
        bloom.addColorStop(0,n%2?'rgba(255,205,138,.38)':'rgba(255,138,187,.36)');
        bloom.addColorStop(1,'rgba(255,255,255,0)');
        g.fillStyle=bloom;g.fillRect(x+dx-115,y-115,230,230);
      }
    }else{
      g.fillStyle=shade(g,colors[3],0,0,W,H);g.fillRect(0,0,W,H);
      // Polygons share actual hinges. Light changes as faces rotate.
      for(let row=-1;row<6;row++)for(let col=-1;col<8;col++){
        const x=col*165+(row%2)*80,y=row*155;
        const fold=Math.sin(t*.95+row*.65+col*.38);
        const lift=fold*21,edge=fold*33;
        g.beginPath();g.moveTo(x,y);g.lineTo(x+168,y-14);
        g.lineTo(x+74+edge,y+155+lift);g.closePath();
        g.fillStyle=shade(g,fold>0?['#f6ece0','#d2c5d6']:['#999cc0','#e8d3d0'],x,y,x+168,y+155);
        g.fill();g.strokeStyle='rgba(39,44,76,.23)';g.lineWidth=1.8;g.stroke();
        g.beginPath();g.moveTo(x,y);g.lineTo(x+74+edge,y+155+lift);
        g.lineTo(x-73,y+152);g.closePath();
        g.fillStyle=fold>0?'rgba(49,64,118,.36)':'rgba(248,236,222,.49)';
        g.fill();
        g.strokeStyle='rgba(242,236,231,.45)';g.stroke();
      }
      const sheen=shade(g,['rgba(255,255,255,0)','rgba(255,255,255,.17)','rgba(255,255,255,0)'],130+Math.sin(t*.7)*230,0,610+Math.sin(t*.7)*230,H);
      g.fillStyle=sheen;g.fillRect(0,0,W,H);
    }
    g.restore();
  };
  function paint(timestamp){
    raf=0;
    if(!playing)return;
    raf=requestAnimationFrame(paint);
    if(timestamp-lastPaint<30)return;
    lastPaint=timestamp;
    const elapsed=Math.max(0,timestamp-start);
    const phase=Math.floor(elapsed/duration),progress=elapsed%duration;
    const nextScene=phase%scenes.length,prevScene=(nextScene+scenes.length-1)%scenes.length;
    const seconds=elapsed/1000;
    mesh(ac,seconds,nextScene);
    front.clearRect(0,0,W,H);
    if(phase>0 && progress<blendMs){
      // Refract source and destination through the same moving material mesh.
      // Each strip switches at a different wavefront; no full-image opacity
      // fade, curtain wipe, or whole-leaf scaling.
      mesh(bc,seconds,prevScene);
      const v=smooth(progress/blendMs);
      const strips=70,band=W/strips;
      const refract=Math.sin(v*Math.PI)*16;
      // A full base prevents transparent seams between warped columns.
      front.drawImage(b,0,0);
      for(let col=0;col<strips;col++){
        const x=col*band;
        const phase=col/strips;
        const wave=(Math.sin(phase*TAU*2.6+seconds*8)+Math.sin(phase*TAU*.9-seconds*5))*.064;
        const reveal=smooth((v-phase*.53-wave)*2.2);
        const offset=Math.sin(phase*32+seconds*11)*refract;
        if(reveal>.001){
          front.save();front.beginPath();
          front.rect(x-.5,0,band+1.5,H);front.clip();
          front.globalAlpha=reveal;
          // Each entering material column refracts relative to its neighbor.
          front.drawImage(a,offset,0);front.restore();
        }
      }
    }else front.drawImage(a,0,0);
    host.dataset.galleryScene=scenes[nextScene];
    host.dataset.galleryTitle=['Liquid Chrome','Refractive Glass','Pigment Flow','Folded Paper'][nextScene];
  }
  function update(){
    const should=!reduced.matches&&visible&&!document.hidden&&loaded;
    if(should&&!playing){
      playing=true;start=performance.now()-pausedAt;
      raf=requestAnimationFrame(paint);
    }else if(!should&&playing){
      pausedAt=performance.now()-start;
      playing=false;if(raf)cancelAnimationFrame(raf);raf=0;
    }
  }
  // The sole mask is the site's existing official SVG. Never regenerate paths.
  const logo=new Image();
  logo.onload=()=>{
    // Markup + style mask both reference the same SVG, not generated geometry.
    host.appendChild(canvas);
    loaded=true;host.classList.add('cg-gallery-ready','is-ready');
    host.dataset.artChangeReady='yes';
    host.dataset.leafGallery='material-studio-v1';
    host.dataset.galleryCount=String(scenes.length);
    host.dataset.galleryScene=scenes[0];
    host.dataset.galleryTitle='Liquid Chrome';
    update();
    if(reduced.matches){
      mesh(ac,0,0);front.drawImage(a,0,0);
    }
  };
  logo.onerror=()=>{host.dataset.artChangeReady='asset-error';};
  logo.src='/assets/changegrows-leaf.svg';
  document.addEventListener('visibilitychange',update);
  if('IntersectionObserver' in window)
    new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);update();},{threshold:.06}).observe(host);
  if(reduced.addEventListener)reduced.addEventListener('change',()=>{update();if(reduced.matches){mesh(ac,0,0);front.clearRect(0,0,W,H);front.drawImage(a,0,0);}});
  else if(reduced.addListener)reduced.addListener(update);
})();
