/* ChangeGrows Living Gradients: one seamless, shared 30-palette timeline.
   The official SVG silhouette is never modified or moved. */
(() => {
  'use strict';
  const host = document.querySelector('[data-living-leaf]');
  if (!host || host.dataset.gradientLeafReady) return;
  host.dataset.gradientLeafReady = 'loading';
  const palette = [
    ['#164C39','#B9DB9C'],['#267B63','#D8DF9B'],['#AD681B','#FFE49A'],
    ['#D89025','#FBE6B3'],['#E87942','#FFE2A1'],['#E65C55','#FFBD9B'],
    ['#F49B80','#FFE4CD'],['#C36B91','#FAD6DF'],['#D17C9F','#FFE8EF'],
    ['#B94E8A','#E4A9D7'],['#78274D','#D78FAE'],['#48204F','#C382A6'],
    ['#8534AD','#F1A7E7'],['#6841A5','#E4C8FF'],['#696AC7','#BFCBFF'],
    ['#25265D','#9A81D9'],['#1835A8','#799BFF'],['#345E9D','#A4C8EF'],
    ['#72A5CE','#E3F7FF'],['#328E9E','#B7ECED'],['#007F9B','#9CE7DC'],
    ['#216E91','#B4F1C4'],['#007C68','#A8E5BD'],['#667F60','#D8E4CB'],
    ['#163F2A','#759F61'],['#654735','#D8BFA1'],['#BB8A60','#F4DCC1'],
    ['#B6A080','#FFF0D1'],['#707D91','#E5E9EF'],['#526A9E','#9DC5D7']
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
    const left=blended(labs[step][0],labs[next][0],t);
    const right=blended(labs[step][1],labs[next][1],t);
    // Gentle directional gradient drift is independent from the palette timeline.
    const drift=elapsed/1000;
    const x=50+Math.sin(drift*.31)*18;
    const y=45+Math.sin(drift*.23+1.2)*20;
    sheet.style.background=`linear-gradient(${120+Math.sin(drift*.29)*18}deg,${css(left)} 0%,${css(right)} 100%)`;
    sheet.style.transform=`translate3d(${(x-50)*.17}%,${(y-45)*.17}%,0) scale(1.24)`;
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
