/* ChangeGrows Living Gradients: one seamless, shared 30-palette timeline.
   The official SVG silhouette is never modified or moved. */
(() => {
  'use strict';
  const host = document.querySelector('[data-living-leaf]');
  if (!host || host.dataset.gradientLeafReady) return;
  host.dataset.gradientLeafReady = 'loading';
  const palette = [
    ["#073B35","#008C72","#80D44C","#E7F8A1"],
    ["#004D40","#00A88F","#B9DF48","#FFF0A0"],
    ["#743009","#D76A0A","#FFB52B","#FFE69A"],
    ["#913A08","#F08012","#FFC747","#FFF0C2"],
    ["#A52D43","#F36A32","#FFB85C","#FFE4A1"],
    ["#A91E52","#EF435B","#FF9670","#FFD1A3"],
    ["#A12C66","#EF7290","#FFAE8D","#FFE2C7"],
    ["#702A80","#C44C9A","#F68DB9","#FFD7E7"],
    ["#8E286F","#E94D9A","#FF9DBA","#FFE5EF"],
    ["#51227C","#A739B4","#E86AC7","#F8B6E3"],
    ["#45123F","#9C285F","#E06B96","#FFC2D4"],
    ["#25134D","#70328F","#C25CA9","#F1B3D5"],
    ["#3B168A","#8737D8","#D56DF0","#F9B5E9"],
    ["#312078","#6950D7","#B18CFF","#EED1FF"],
    ["#252D91","#5368E8","#8DA7FF","#D5DFFF"],
    ["#171B56","#4C39A9","#9771E8","#D6B9FF"],
    ["#092A8C","#1559ED","#39A5FF","#A9E6FF"],
    ["#123C79","#2476C8","#5AC9F2","#C9F4FF"],
    ["#1856A2","#3397DE","#70DDF5","#D5FFFF"],
    ["#07536A","#009AA9","#4BDCCB","#C3FFF1"],
    ["#004C77","#008EB9","#28D8B7","#C1F8CF"],
    ["#154D86","#00A0A9","#52D59A","#D3F7AE"],
    ["#005440","#009D77","#60D695","#C8F6B5"],
    ["#304E32","#6B9B42","#B6D86D","#E9F4B9"],
    ["#143D28","#347B39","#83B64D","#D2E99D"],
    ["#48241D","#95512F","#D89B5B","#F5D4A4"],
    ["#78412C","#C47B43","#EAB47A","#FFE2B9"],
    ["#77502E","#B78B48","#E9C581","#FFF0CA"],
    ["#34405D","#7183A5","#B5C5DF","#F1F5FF"],
    ["#243F82","#5268C6","#56BBD8","#C1F4EE"]
  ];
  const DURATION = 4000;
  const timelineKey = 'changegrows.living-gradient.epoch.v1';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let origin = Date.now();
  try {
    const stored = Number(localStorage.getItem(timelineKey));
    if (Number.isFinite(stored) && stored > 0 && stored <= origin && origin - stored < 30 * 86400000) {
      origin = stored;
    } else {
      localStorage.setItem(timelineKey, String(origin));
    }
  } catch (_) {}
  const clamp = v => Math.max(0, Math.min(1, v));
  const srgbToLinear = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
  const linearToSrgb = x => x <= .0031308 ? x * 12.92 : 1.055 * (Math.max(0, x) ** (1 / 2.4)) - .055;
  function toLab(hex) {
    const c = [1,3,5].map(i => srgbToLinear(parseInt(hex.slice(i,i+2),16)/255));
    const l = .4122214708*c[0]+.5363325363*c[1]+.0514459929*c[2];
    const m = .2119034982*c[0]+.6806995451*c[1]+.1073969566*c[2];
    const s = .0883024619*c[0]+.2817188376*c[1]+.6299787005*c[2];
    const a=Math.cbrt(l),b=Math.cbrt(m),d=Math.cbrt(s);
    return [.2104542553*a+.793617785*b-.0040720468*d,
      1.9779984951*a-2.428592205*b+.4505937099*d,
      .0259040371*a+.7827717662*b-.808675766*d];
  }
  function fromLab(x) {
    const l=(x[0]+.3963377774*x[1]+.2158037573*x[2])**3;
    const m=(x[0]-.1055613458*x[1]-.0638541728*x[2])**3;
    const s=(x[0]-.0894841775*x[1]-1.291485548*x[2])**3;
    return [4.0767416621*l-3.3077115913*m+.2309699292*s,
      -1.2684380046*l+2.6097574011*m-.3413193965*s,
      -.0041960863*l-.7034186147*m+1.707614701*s]
      .map(v => Math.round(clamp(linearToSrgb(v))*255));
  }
  const labs=palette.map(pair=>pair.map(toLab));
  const mix=(a,b,t)=>a+(b-a)*t;
  const blended=(a,b,t)=>fromLab(a.map((v,i)=>mix(v,b[i],t)));
  const css=rgb=>`rgb(${rgb.join(',')})`;
  const stage=document.createElement('div');
  stage.className='cg-gradient-stage';
  stage.setAttribute('aria-hidden','true');
  const sheet=document.createElement('div');
  sheet.className='cg-gradient-sheet';
  stage.append(sheet);
  host.append(stage);
  let frame=0, visible=!document.hidden, inView=true, lastFrame=-Infinity;
  function render(now) {
    const elapsed=Math.max(0, now-origin);
    const step=Math.floor(elapsed/DURATION)%labs.length;
    const t=(elapsed%DURATION)/DURATION;
    const next=(step+1)%labs.length;
    const colors=labs[step].map((color,i)=>css(blended(color,labs[next][i],t)));
    const drift=elapsed/1000;
    const angle=90+Math.sin(drift*.29)*22;
    const mid=35+Math.sin(drift*.31)*6;
    sheet.style.background=`linear-gradient(${angle}deg,${colors[0]} 0%,${colors[1]} ${mid}%,${colors[2]} ${mid+32}%,${colors[3]} 100%)`;
    sheet.style.transform='none';
    host.dataset.gradientIndex=String(step);
  }
  function tick(now) {
    frame=0;
    if(!visible||!inView||reduced.matches)return;
    if(now-lastFrame>30){render(Date.now());lastFrame=now;}
    frame=requestAnimationFrame(tick);
  }
  function start() {
    cancelAnimationFrame(frame);frame=0;
    visible=!document.hidden;
    if(reduced.matches){render(origin);return;}
    if(visible&&inView)frame=requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window)
    new IntersectionObserver(entries=>{inView=entries.some(e=>e.isIntersecting);start();},{threshold:.01}).observe(host);
  document.addEventListener('visibilitychange',start);
  if(reduced.addEventListener)reduced.addEventListener('change',start);
  else if(reduced.addListener)reduced.addListener(start);
  host.classList.add('cg-gradient-ready','is-ready');
  host.dataset.gradientLeafReady='yes';
  host.dataset.gradientCount=String(palette.length);
  host.dataset.gradientDuration=String(DURATION);
  render(Date.now());
  start();
})();
