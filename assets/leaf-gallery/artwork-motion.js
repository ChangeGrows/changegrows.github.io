/* ChangeGrows Art of Change: moving details, immutable approved illustrations. */
(() => {
  'use strict';
  const root = document.querySelector('[data-living-leaf]');
  if (!root || root.dataset.artworkMotionLoaded) return;
  root.dataset.artworkMotionLoaded = 'v1';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ids = ['first-horizon','digital-pulse','free-thought','made-by-hand',
    'the-learning-journey','connected-people','creative-energy','playfulness',
    'fluid-intelligence','nature-meets-technology','layers-of-possibility',
    'building-blocks','new-horizons','the-makers','wellness-and-balance',
    'global-perspective','everyday-innovation','the-next-chapter'];
  const canvas = document.createElement('canvas');
  canvas.className = 'cg-artwork-internal-motion';
  canvas.width = 1030;
  canvas.height = 600;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;' +
    '-webkit-mask:url("/assets/changegrows-leaf.svg") center/100% 100% no-repeat;' +
    'mask:url("/assets/changegrows-leaf.svg") center/100% 100% no-repeat';
  root.appendChild(canvas);
  const g = canvas.getContext('2d', {alpha:true});
  if (!g) { canvas.remove(); return; }
  const TAU = Math.PI * 2;
  const ease = v => { v=Math.max(0,Math.min(1,v));return v*v*(3-2*v); };
  const wave = (t,s=1,p=0) => Math.sin(t*s+p);
  function curve(a,b,c,d,e,f,h,i,color,width=2,alpha=.3,progress=1) {
    if(progress<=0)return;
    g.save();g.strokeStyle=color;g.globalAlpha*=alpha;g.lineWidth=width;g.lineCap='round';
    g.beginPath();g.moveTo(a,b);g.bezierCurveTo(c,d,e,f,h,i);
    if(progress<1)g.setLineDash([Math.max(1,progress*1000),1000]);
    g.stroke();g.restore();
  }
  function dot(x,y,r,color,alpha=1) {
    g.save();g.globalAlpha*=alpha;g.fillStyle=color;
    g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore();
  }
  function glow(x,y,r,color,alpha=.25) {
    g.save();g.globalAlpha*=alpha;
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
    g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
  function travel(points,t,speed,color) {
    const n=points.length-1,p=((t*speed)%1+1)%1*n;
    const i=Math.min(n-1,Math.floor(p)),a=p-i;
    const x=points[i][0]+(points[i+1][0]-points[i][0])*a;
    const y=points[i][1]+(points[i+1][1]-points[i][1])*a;
    glow(x,y,26,color,.30);dot(x,y,4,color,.85);
  }
  function stars(t,positions,color) {
    positions.forEach(([x,y],i)=>dot(x,y,1.5,color,.15+.45*Math.pow(Math.max(0,wave(t,5,i*2.2)),2)));
  }
  function scene(id,t,life) {
    const draw=ease(life/.8);
    switch(id) {
      case 'first-horizon':
        curve(180,267,305,245,425,280,552,257,'#fff0d6',4,.2);
        curve(310+wave(t,1.8)*13,185,390,167,490,184,575,169,'#ffe3dc',9,.2);
        glow(324+wave(t,.85)*22,167,160,'#fff2df',.28);break;
      case 'digital-pulse':
        travel([[240,420],[350,389],[450,377],[555,314],[638,228],[765,112]],t,1.15,'#ffe2a4');
        travel([[280,340],[425,335],[560,295],[670,201],[788,86]],t,1.33,'#fff0b8');break;
      case 'free-thought':
        curve(211,398,302,146,453,156,394,330,'#2862bf',3,.45,draw);
        curve(375,445,515,355,688,14,798,76,'#2862bf',3,.45,draw);
        curve(493,375,599,229,770,285,675,380,'#2862bf',3,.4,draw);break;
      case 'made-by-hand':
      case 'creative-energy':
        curve(182,350,332,240,497,290,748,117,'#ffda78',7,.26,draw);
        curve(165,407,369,303,544,290,803,205,'#fff1d6',3,.2,draw);break;
      case 'the-learning-journey':
        curve(480,340,463,285,460,254,451,219,'#748638',2,.45,draw);
        curve(451,257,424,241,408,232,398,207,'#859642',2,.4,draw);
        curve(640,203,667,150,700,130,723,108,'#8d9042',2,.35,draw);
        curve(320,348,450,357,577,353,696,340+wave(t,5)*5,'#f6e1b4',3,.4);break;
      case 'connected-people':
        glow(630+wave(t,1.6)*11,251,160,'#ffe49a',.25);
        curve(370,224,440,172,532,149,623,151,'#fff5d6',2,.23,draw);break;
      case 'playfulness': {
        const blink=Math.max(0,1-Math.abs(t%2.7-2.28)/.115);
        if(blink>0) [465,523].forEach(x=>{
          g.save();g.fillStyle='#fbefcf';g.globalAlpha=.98;
          g.beginPath();g.ellipse(x,297,13,23*blink,0,0,TAU);g.fill();g.restore();
          curve(x-9,294,x-4,290,x+4,290,x+9,294,'#322c2d',2,.85);
        });
        stars(t,[[339,178],[751,247],[693,119]],'#fff4d3');break;
      }
      case 'fluid-intelligence':
        curve(165,356,345,179,436,312,548,318,'#fff3cd',4,.26);
        curve(530,287,698,294,585,87,840,57,'#fff4d4',3,.3);
        travel([[248,374],[375,271],[497,326],[631,248],[738,133]],t,.72,'#f9e7bc');break;
      case 'nature-meets-technology':
        travel([[475,505],[518,430],[558,372],[618,306],[677,255],[734,180],[812,109]],t,1.12,'#e5ffff');
        stars(t,[[441,369],[536,342],[703,296],[785,130]],'#cefffb');break;
      case 'layers-of-possibility':
        curve(175,368,345,230,458,262,596,306,'#fff5e0',3,.3,draw);
        curve(473,310,655,372,765,226,895,157,'#ffefdb',2,.26,draw);break;
      case 'building-blocks':
        [[235,288],[312,286],[397,285],[473,261],[556,235],[639,181],[727,138],[799,83]]
          .forEach(([x,y],i)=>{
            const a=Math.max(0,1-Math.abs((t*5+i*.76)%8-3.5)/2.3)*.24;
            g.save();g.strokeStyle=i%2?'#ffe7b7':'#cce7ff';g.lineWidth=3;g.globalAlpha=a;
            g.strokeRect(x-32,y-31,65,65);g.restore();
          });break;
      case 'new-horizons':
        glow(707,166+wave(t,1.4)*12,133,'#ffedaa',.23);
        curve(192,257,348,205,474,242,637,222,'#ffe2b1',3,.29,draw);break;
      case 'the-makers':
        curve(405,284,495,275,597,282,675,271,'#7f6a43',2,.35,draw);
        curve(431,322,446,381,493,418,541,429,'#ae7e38',2,.3,draw);
        glow(603+wave(t,1.7)*9,252,125,'#ffe09a',.21);break;
      case 'wellness-and-balance':
        for(let i=0;i<3;i++){
          g.save();g.globalAlpha=.2;g.strokeStyle='#d8f1db';g.lineWidth=1.5;
          g.beginPath();g.ellipse(556,492,65+i*30+(t*28)%30,8+i*2,0,0,TAU);g.stroke();g.restore();
        }
        curve(176,360,250+wave(t,1.1)*6,297,295,257,336,223,'#a0bb5d',2,.22);break;
      case 'global-perspective': {
        const a=t*1.5,x=535+322*Math.cos(a),y=297+110*Math.sin(a);
        g.save();g.strokeStyle='#fdf0cb';g.globalAlpha=.26;g.lineWidth=2;
        g.beginPath();g.ellipse(535,297,322,110,0,-.7,2.7);g.stroke();g.restore();
        if(x>175&&x<910&&y>60&&y<515){glow(x,y,24,'#ffe6ad',.4);dot(x,y,4,'#fff2d8',.8);}
        stars(t,[[237,210],[307,151],[778,120],[833,248]],'#fff3c6');break;
      }
      case 'everyday-innovation':
        [[279,255],[279,301],[382,280],[383,324],[650,345],[724,352]]
          .forEach(([x,y],i)=>{
            g.save();g.fillStyle='#fff0ad';
            g.globalAlpha=.08+.36*Math.pow(Math.max(0,wave(t,2,i*1.9)),2);
            g.fillRect(x-8,y-13,16,24);g.restore();
          });
        curve(712,156,747+wave(t,2)*8,145,783+wave(t,2)*10,125,829,93,'#d5df91',2,.31);break;
      case 'the-next-chapter':
        curve(266,412,360,376-wave(t,3.6)*10,434,380,484,427,'#fff5d3',3,.36);
        curve(534,427,643,379-wave(t,3.6)*10,742,383,819,408,'#fff4cd',3,.34);
        travel([[512,404],[535,360],[575,291],[649,249],[710,193]],t,.95,'#ffed9c');
        stars(t,[[275,314],[389,199],[710,164],[770,122]],'#ffefbb');break;
    }
  }
  let visible=true,current=-1,startAt=0,lastAt=0;
  function tick(now){
    requestAnimationFrame(tick);
    if(now-lastAt<28)return;
    lastAt=now;
    if(reduced.matches||document.hidden||!visible||root.dataset.artChangeReady!=='yes'){
      g.clearRect(0,0,1030,600);return;
    }
    const index=ids.indexOf(root.dataset.galleryScene);
    if(index<0){g.clearRect(0,0,1030,600);return;}
    if(index!==current){current=index;startAt=now;}
    const life=Math.max(0,(now-startAt)/1000);
    g.clearRect(0,0,1030,600);
    g.save();g.globalAlpha=ease(life/.23);
    scene(ids[index],now/1000,life);g.restore();
    root.dataset.galleryMotionScene=ids[index];
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);},
      {threshold:.04}).observe(root);
  }
  if(reduced.addEventListener)reduced.addEventListener('change',()=>{
    if(reduced.matches)g.clearRect(0,0,1030,600);
  });
  requestAnimationFrame(tick);
})();
