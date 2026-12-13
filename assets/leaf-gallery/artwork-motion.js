/* ChangeGrows — subtle motion inside the 18 original approved artworks.
 * The original SVG silhouette, image assets, dimensions and page spacing remain unchanged.
 * Artwork is the full-bleed base. Scene-specific transparent motion is restrained,
 * never replaces, transforms, or resizes an approved image.
 */
(() => {
  'use strict';
  const root=document.querySelector('[data-living-leaf]');
  if(!root || root.dataset.artMotionLoaded)return;
  root.dataset.artMotionLoaded='yes';
  const canvas=document.createElement('canvas');
  canvas.className='cg-art-motion';
  canvas.width=1030;canvas.height=600;
  canvas.setAttribute('aria-hidden','true');
  // The artwork stage owns the only SVG edge mask. The motion canvas
  // joins that same stage rather than adding a second anti-aliased mask.
  const stage=root.querySelector('.cg-leaf-art-stage');
  (stage||root).appendChild(canvas);
  const g=canvas.getContext('2d',{alpha:true});
  if(!g)return;
  const W=1030,H=600,TAU=Math.PI*2;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=[
    'first-horizon','digital-pulse','free-thought','made-by-hand',
    'the-learning-journey','connected-people','creative-energy','playfulness',
    'fluid-intelligence','nature-meets-technology','layers-of-possibility',
    'building-blocks','new-horizons','the-makers','wellness-and-balance',
    'global-perspective','everyday-innovation','the-next-chapter'
  ];
  let raf=0,visible=true,frameTime=0;
  const frac=x=>x-Math.floor(x);
  const hash=(a,b=1)=>frac(Math.sin(a*127.1+b*311.7)*43758.5453);
  const ease=x=>{const a=Math.max(0,Math.min(1,x));return a*a*(3-2*a)};
  const dot=(x,y,r,color)=>{
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  };
  const line=(x,y,X,Y,color,width=2)=>{
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  };
  const curve=(x,y,X,Y,controlY,color,width=2)=>{
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);
    g.quadraticCurveTo((x+X)/2,controlY,X,Y);g.stroke();
  };
  const shine=(x,y,r,color)=>{
    const a=g.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,color);a.addColorStop(1,'transparent');
    g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);
  };
  const sweep=(time,color,slant=.14)=>{
    const x=frac(time*.26)*1370-170;
    const a=g.createLinearGradient(x-120,0,x+125,0);
    a.addColorStop(0,'transparent');a.addColorStop(.46,color);
    a.addColorStop(1,'transparent');
    g.save();g.translate(x,0);g.transform(1,0,slant,1,-x,0);
    g.fillStyle=a;g.fillRect(x-120,0,245,H);g.restore();
  };
  const particles=(time,count,color,up=true)=>{
    for(let i=0;i<count;i++){
      const speed=.10+hash(i,5)*.18;
      const p=frac(hash(i,3)+time*speed);
      const x=75+hash(i,1)*870+Math.sin(time*1.4+i)*16;
      const y=up?H+24-p*(H+65):p*(H+65)-24;
      g.globalAlpha=.2+(1-Math.abs(p-.5)*2)*.6;
      dot(x,y,1.5+hash(i,2)*3,color);
    }
    g.globalAlpha=1;
  };
  const loop=(time,i)=>{
    const t=time;
    g.lineCap='round';g.lineJoin='round';
    switch(i){
      case 0: { // Dawn: light and sky move across the actual landscape.
        shine(660+Math.sin(t*.42)*70,190,260,'rgba(255,216,153,.28)');
        for(let n=0;n<5;n++){
          const x=frac(n/5+t*.028)*1330-145,y=95+n*44;
          curve(x,y,x+210,y+3,y-15,'rgba(255,248,235,.27)',7);
        }break;
      }
      case 1: { // Connected signals, traveling through circuitry.
        for(let n=0;n<8;n++){
          const y=80+n*61,x=85+hash(n,3)*160;
          line(x,y,850-hash(n,2)*110,y,'rgba(255,177,125,.20)',2);
          line(850-hash(n,2)*110,y,910-hash(n,2)*110,y+27,'rgba(255,177,125,.20)',2);
          const p=frac(t*.47+n*.17);
          shine(x+p*720,y,22,'rgba(255,225,165,.60)');
          dot(x+p*720,y,3.2,'rgba(255,250,219,.95)');
        }break;
      }
      case 2: { // Pencil marks being actively sketched.
        g.setLineDash([25,23]);g.lineDashOffset=-t*95;
        for(let n=0;n<6;n++)curve(150,125+n*62,860,128+n*62,64+n*65,'rgba(243,242,255,.37)',2.5);
        g.setLineDash([]);break;
      }
      case 3: { // Cut paper catches changing light.
        for(let n=0;n<13;n++){
          const x=130+hash(n,2)*740,y=65+hash(n,7)*455;
          g.save();g.translate(x+Math.sin(t*1.2+n)*10,y+Math.cos(t*.9+n)*5);
          g.rotate(hash(n,3)*2.5+Math.sin(t*.6+n)*.15);
          g.fillStyle='rgba(255,255,248,.23)';
          g.fillRect(-18,-5,37,10);g.restore();
        }break;
      }
      case 4: { // Books: fine gilded highlights slide along page edges.
        for(let n=0;n<6;n++){
          const y=205+n*41,x=250+Math.sin(t*1.8+n*.64)*170;
          line(x,y,x+88,y-10,'rgba(255,237,181,.47)',3);
        }break;
      }
      case 5: { // Connection threads brighten sequentially.
        const nodes=[[260,350],[405,220],[535,365],[680,195],[805,365]];
        for(let n=0;n<nodes.length-1;n++){
          const a=nodes[n],b=nodes[n+1];
          line(...a,...b,'rgba(255,232,199,.21)',2);
          const p=frac(t*.29+n*.20);
          dot(a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p,5,'rgba(255,249,217,.86)');
        }break;
      }
      case 6: { // Paint stays textured as wet glints travel through it.
        for(let n=0;n<7;n++){
          const y=75+n*66,phase=t*.8+n*.9,x=170+Math.sin(phase)*160+n*60;
          curve(x,y,x+125,y+28,y-50,'rgba(255,245,221,.31)',5);
        }break;
      }
      case 7: { // Bright illustrated cloud: small floating playful bubbles.
        for(let n=0;n<13;n++){
          const p=frac(hash(n,5)+t*(.09+hash(n,2)*.05));
          const x=180+hash(n,3)*650+Math.sin(t*1.3+n)*23,y=550-p*510;
          g.strokeStyle='rgba(255,255,255,.47)';g.lineWidth=2;
          g.beginPath();g.arc(x,y,5+hash(n,7)*13,0,TAU);g.stroke();
        }break;
      }
      case 8: { // Flowing ink: ribbon motion rather than a blurred transition.
        for(let n=0;n<8;n++){
          g.beginPath();
          for(let k=0;k<=38;k++){
            const x=70+k*24,y=115+n*54+Math.sin(x*.014+t*2.2+n*.7)*15;
            if(k===0)g.moveTo(x,y);else g.lineTo(x,y);
          }
          g.strokeStyle=n%2?'rgba(255,245,228,.27)':'rgba(37,64,110,.31)';
          g.lineWidth=n%3===0?4:2;g.stroke();
        }break;
      }
      case 9: { // Technology waking up within a landscape.
        for(let n=0;n<8;n++){
          const y=85+n*61,x=160+hash(n,9)*200;
          line(x,y,x+400,y,'rgba(111,255,200,.23)',2);
          const p=frac(t*.4+n*.17);const X=x+p*400;
          dot(X,y,4,'rgba(215,255,225,.84)');shine(X,y,29,'rgba(110,255,214,.35)');
        }break;
      }
      case 10: { // Hand-cut layered craft slips a little against the light.
        for(let n=0;n<12;n++){
          const x=130+n*67,y=170+hash(n,5)*260;
          const p=frac(t*.23+n*.13);
          g.fillStyle='rgba(255,250,227,.21)';
          g.fillRect(x+Math.sin(t+n)*13,y+p*28,44,3);
        }break;
      }
      case 11: { // Color blocks light in sequence, not an image-scale animation.
        for(let n=0;n<9;n++){
          const row=n%3,col=Math.floor(n/3);
          const x=315+col*130,y=190+row*110;
          g.globalAlpha=.08+.38*ease((Math.sin(t*3.7+n*.9)+1)/2);
          g.fillStyle='#fff8db';g.fillRect(x,y,56,38);
        }
        g.globalAlpha=1;break;
      }
      case 12: { // Landscape: warm dawn moves without shifting its edges.
        shine(330+Math.sin(t*.5)*85,205,225,'rgba(255,241,164,.33)');
        sweep(t,'rgba(255,240,203,.18)',.08);break;
      }
      case 13: { // Drafting table: precise lines actively drawing.
        g.setLineDash([8,13]);g.lineDashOffset=-t*55;
        for(let n=0;n<6;n++)line(205,110+n*74,815,110+n*74,'rgba(255,248,225,.24)',1.5);
        for(let n=0;n<5;n++)line(250+n*127,90,250+n*127,510,'rgba(255,248,225,.15)',1);
        g.setLineDash([]);break;
      }
      case 14: { // Water and stones: gently propagating concentric ripples.
        for(let n=0;n<5;n++){
          const p=frac(t*.24+n*.20),x=280+(n%3)*166,y=360+(n%2)*43;
          g.strokeStyle='rgba(238,255,248,'+(.36*(1-p)).toFixed(3)+')';
          g.lineWidth=2;g.beginPath();g.ellipse(x,y,20+p*80,5+p*22,0,0,TAU);g.stroke();
        }break;
      }
      case 15: { // Orbital arcs for the illustrated Earth.
        g.save();g.translate(520,300);g.rotate(-.19);
        for(let n=0;n<3;n++){
          const r=165+n*44;
          g.strokeStyle='rgba(219,242,255,.28)';g.lineWidth=2;
          g.beginPath();g.ellipse(0,0,r,r*.37,0,0,TAU);g.stroke();
          const angle=t*(.44+n*.15)+n*2.1;
          dot(Math.cos(angle)*r,Math.sin(angle)*r*.37,4,'rgba(255,252,223,.88)');
        }g.restore();break;
      }
      case 16: { // Neighborhood: a light travels from window to window.
        for(let n=0;n<12;n++){
          const x=240+(n%6)*108,y=210+Math.floor(n/6)*151;
          const level=ease((Math.sin(t*3+n*1.3)+1)*.5);
          g.fillStyle='rgba(255,225,141,'+(level*.34).toFixed(3)+')';
          g.fillRect(x,y,16,22);
        }break;
      }
      case 17: { // The open book glows as tiny ideas rise from its pages.
        shine(520+Math.sin(t*.6)*30,356,195,'rgba(255,246,177,.26)');
        for(let n=0;n<23;n++){
          const p=frac(hash(n,1)+t*(.14+hash(n,2)*.12));
          const x=330+hash(n,4)*360+Math.sin(t+n)*19,y=520-p*420;
          g.globalAlpha=(1-p)*.65;dot(x,y,2+hash(n,7)*3,'#fff5ca');
        }g.globalAlpha=1;break;
      }
    }
  };
  const shouldDraw=()=>!motion.matches && visible && !document.hidden && root.dataset.artChangeReady==='yes';
  function frame(now){
    raf=0;if(!shouldDraw()){g.clearRect(0,0,W,H);return;}
    raf=requestAnimationFrame(frame);
    if(now-frameTime<32)return;frameTime=now;
    const scene=scenes.indexOf(root.dataset.galleryScene);
    g.clearRect(0,0,W,H);
    if(scene<0)return;
    g.save();g.globalCompositeOperation='screen';
    g.globalAlpha=.56;
    const epoch=Number(root.dataset.galleryEpoch);
    loop(Number.isFinite(epoch)&&epoch>0?(Date.now()-epoch)/1000:now/1000,scene);
    g.restore();
  }
  function sync(){
    if(shouldDraw()){if(!raf){frameTime=0;raf=requestAnimationFrame(frame);}}
    else{if(raf)cancelAnimationFrame(raf);raf=0;g.clearRect(0,0,W,H);}
  }
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-art-change-ready']});
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)
    new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);sync();},{threshold:.05}).observe(root);
  if(motion.addEventListener)motion.addEventListener('change',sync);
  else if(motion.addListener)motion.addListener(sync);
  sync();
})();
