/* ChangeGrows Living Leaf — materials morph on the original company silhouette. */
(() => {
  'use strict';
  const host = document.querySelector('[data-living-leaf]');
  const epochKey='changegrows.corporate.leaf.start.v2';
  let origin=Date.now();
  try { const saved=Number(sessionStorage.getItem(epochKey)); if(saved>0 && saved<=origin) origin=saved; else sessionStorage.setItem(epochKey,String(origin)); } catch(e) {} 
  document.documentElement.style.setProperty('--cg-spectrum-delay',(-((Date.now()-origin)%24000)/1000)+'s');
  if (!host) return;
  const canvas = host.querySelector('canvas');
  if (!canvas) return;
  const screen = canvas.getContext('2d', { alpha: true });
  if (!screen) return;
  const W = 640, H = 373, TAU = Math.PI * 2, HOLD = 2600, TRANSITION = 1050, PERIOD = HOLD + TRANSITION;
  const scenes = ['autumn','chrome','butterflies','sprout','glass','cosmos','origami','water','fireflies','pixels','puzzle','flowers','cubes','neon','light','liquid'];
  const palette = ['#80d6d3','#b8a4fa','#ffc77e','#e6a9cd','#a6d0ff'];
  const sheets = [document.createElement('canvas'), document.createElement('canvas')];
  const painters = sheets.map(c => { c.width=W; c.height=H; return c.getContext('2d'); });
  const mask = document.createElement('canvas'); mask.width=W; mask.height=H;
  const maskCtx = mask.getContext('2d', { willReadFrequently:true });
  let points = [], ready=false, running=false, raf=0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const seed = (a,b=0) => { const x=Math.sin(a*127.1+b*78.7)*43758.5453123; return x-Math.floor(x); };
  const grad = (ctx,stops) => { const g=ctx.createLinearGradient(0,10,W,H-10); stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));ctx.fillStyle=g;ctx.fillRect(0,0,W,H); };
  const dot = (ctx,x,y,r,color) => { ctx.beginPath();ctx.arc(x,y,Math.max(.25,r),0,TAU);ctx.fillStyle=color;ctx.fill(); };
  const stroke = (ctx,x,y,xx,yy,color,w=1) => {ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();};
  const petal = (ctx,x,y,r,angle,color) => {ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath();ctx.ellipse(0,0,r*1.15,r*.42,0,0,TAU);ctx.fillStyle=color;ctx.fill();ctx.restore();};
  const butterfly = (ctx,x,y,s,t,c) => {
    const f=.55+.45*Math.abs(Math.sin(t*12+x*.13)); ctx.save();ctx.translate(x,y);
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(-s*.55,-s*.15,s*.6*f,s*.7,-.35,0,TAU);ctx.ellipse(s*.55,-s*.15,s*.6*f,s*.7,.35,0,TAU);ctx.fill();
    stroke(ctx,0,-s*.4,0,s*.55,'#1e2432',Math.max(.6,s*.12));ctx.restore();
  };
  const polygon = (ctx,pts,fill,lineColor) => {ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(lineColor){ctx.strokeStyle=lineColor;ctx.lineWidth=1.5;ctx.stroke();}};
  function paint(c,name,t) {
    c.clearRect(0,0,W,H);
    if(name==='autumn'){
      grad(c,['#442519','#ad5429','#f4ae57','#e4cf86']);
      for(let i=0;i<165;i++){let x=seed(i,1)*W,y=seed(i,2)*H;petal(c,x+Math.sin(t*4+i)*5,y,2+seed(i,3)*6,seed(i,4)*TAU+t,['#f1c178','#e88b49','#ad4b3d','#ffe0a5'][i%4]);}
    }else if(name==='chrome'){
      const g=c.createLinearGradient(0,0,W,0);['#181f31','#f7f9ff','#657a99','#fafcff','#26334b','#b4c2cf','#131923'].forEach((v,i)=>g.addColorStop(i/6,v));c.fillStyle=g;c.fillRect(0,0,W,H);
      for(let i=0;i<11;i++){let x=(i*100+t*120)%(W+220)-100;stroke(c,x,0,x-135,H,'#ffffff45',2+seed(i,1)*7);}
      for(let i=0;i<62;i++)dot(c,seed(i,2)*W,seed(i,3)*H,1+seed(i,4)*4,'#f4f8ff6a');
    }else if(name==='butterflies'){
      grad(c,['#39244e','#8e73ad','#d6a0cc']);
      for(let i=0;i<210;i++)butterfly(c,seed(i,1)*W,seed(i,2)*H,2+seed(i,3)*4,t,palette[i%5]);
    }else if(name==='sprout'){
      grad(c,['#123c2f','#43996b','#d5ee9c']);
      for(let i=0;i<80;i++){const x=seed(i,2)*W,y=seed(i,3)*H,sz=8+seed(i,4)*18;
        stroke(c,x,y+sz,x,y-sz,'#d6f6b782',2);petal(c,x-sz*.6,y,sz*.55,-.5,'#abe39d');petal(c,x+sz*.6,y-sz*.45,sz*.58,.5,'#d7faa8');}
    }else if(name==='glass'){
      grad(c,['#baf5ff','#746fd4','#e7b6f5','#eefcff']);
      for(let i=0;i<16;i++){const x=i*52+t*25;polygon(c,[[x-95,0],[x+40,0],[x+195,H],[x+60,H]],'#ffffff15','#f7ffff55');}
      for(let i=0;i<12;i++)stroke(c,i*67,0,i*67+145,H,'#ffffff55',2);
    }else if(name==='cosmos'){
      grad(c,['#090f32','#493671','#a06faf']);
      for(let i=0;i<300;i++){let x=seed(i,1)*W,y=seed(i,2)*H,r=.5+seed(i,3)*1.5;dot(c,x,y,r,['#fff','#d2b7ff','#9edaff'][i%3]);}
      const x=W*.48+Math.cos(t)*35,y=H*.5+Math.sin(t)*28;
      let g=c.createRadialGradient(x,y,0,x,y,120);g.addColorStop(0,'#db9fff8c');g.addColorStop(1,'#a7a8ff00');c.fillStyle=g;c.fillRect(0,0,W,H);
    }else if(name==='origami'){
      grad(c,['#b9c9de','#efc7ba','#b7aed8']);
      for(let i=0;i<100;i++){const x=(i%12)*64,y=Math.floor(i/12)*58,s=55;
        polygon(c,[[x,y],[x+s,y],[x+s*.5,y+s*.83]],['#d8c6ed','#b8cfe4','#f4cfb7','#e3d8c8'][i%4],'#171f3440');}
    }else if(name==='water'){
      grad(c,['#104b87','#26bdd2','#d9ffff']);
      for(let j=0;j<18;j++){c.beginPath();for(let x=0;x<=W;x+=6){let y=j*24+Math.sin(x*.019+t*8+j)*9;if(!x)c.moveTo(x,y);else c.lineTo(x,y);}c.strokeStyle='#e7fbff69';c.lineWidth=2.5;c.stroke();}
      for(let i=0;i<95;i++){let x=seed(i,1)*W,y=seed(i,2)*H;dot(c,x,y,1+seed(i,3)*5,'#e6ffff7a');}
    }else if(name==='fireflies'){
      grad(c,['#0f2725','#244c35','#2c342c']);
      for(let i=0;i<500;i++){let x=seed(i,1)*W,y=seed(i,2)*H,a=.25+.75*Math.abs(Math.sin(t*13+i));dot(c,x,y,.7+seed(i,3)*2.6,'rgba(232,253,146,'+a+')');}
    }else if(name==='pixels'){
      grad(c,['#1c2c56','#5f4e9e']);
      for(let y=0;y<H;y+=11)for(let x=0;x<W;x+=11){let i=x*5+y;const p=['#7ee5eb','#9d91f3','#e7a9d9','#ffcf83','#e8f9ff'][Math.floor(seed(i,3)*5)];c.fillStyle=p;c.globalAlpha=.48+.45*seed(i,1);c.fillRect(x+1,y+1,9,9);}c.globalAlpha=1;
    }else if(name==='puzzle'){
      grad(c,['#302b59','#b09be2','#79d2d3']);
      for(let y=0;y<H;y+=37)for(let x=0;x<W;x+=43){let i=x*17+y,cx=x+21,cy=y+18;
        c.fillStyle=palette[Math.floor(seed(i,2)*5)];c.fillRect(x+1,y+1,41,35);
        dot(c,x+42,cy,5,c.fillStyle);dot(c,cx,y+36,5,c.fillStyle);
        c.strokeStyle='#222b4055';c.lineWidth=1.5;c.strokeRect(x+1,y+1,41,35);}
    }else if(name==='flowers'){
      grad(c,['#285044','#8ec79a','#e3c6e8']);
      for(let i=0;i<110;i++){const x=seed(i,1)*W,y=seed(i,2)*H,s=3+seed(i,3)*5;for(let j=0;j<5;j++)petal(c,x+Math.cos(j*TAU/5)*s*.8,y+Math.sin(j*TAU/5)*s*.8,s*.65,j*TAU/5,palette[i%5]);dot(c,x,y,s*.34,'#ffe9a7');}
    }else if(name==='cubes'){
      grad(c,['#192643','#667ba1']);
      for(let y=-18;y<H+32;y+=38)for(let x=-35;x<W+55;x+=48){let x0=x+((Math.floor(y/38)%2)*24);const s=21;polygon(c,[[x0,y],[x0+s,y-12],[x0+2*s,y],[x0+s,y+12]],'#d8e7fc','#1d2c4b6b');polygon(c,[[x0,y],[x0+s,y+12],[x0+s,y+33],[x0,y+20]],'#8ab4df','#1d2c4b5e');polygon(c,[[x0+s,y+12],[x0+2*s,y],[x0+2*s,y+20],[x0+s,y+33]],'#546baf','#1d2c4b5e');}
    }else if(name==='neon'){
      grad(c,['#131330','#31245b','#0e1e38']);
      for(let i=0;i<50;i++){const x=seed(i,1)*W,y=seed(i,2)*H;stroke(c,x-10,y,x+10,y,'#77edffbb',2.5);stroke(c,x,y-10,x,y+10,'#bcb1ff77',1.5);}
      for(let j=0;j<13;j++){c.strokeStyle=j%2?'#dc88ff77':'#7df6ffbb';c.lineWidth=j%2?4:2;c.strokeRect(j*37+Math.sin(t*5+j)*7,30,15,H-60);}
    }else if(name==='light'){
      grad(c,['#715d51','#f5b97b','#fff2d3','#c9aceb']);
      for(let i=0;i<22;i++){const x=i*43+t*180;polygon(c,[[x-180,0],[x-145,0],[x+40,H],[x+9,H]],'#fff9d056');}
    }else{
      grad(c,['#977ae7','#f4a3bd','#ffc678','#a6e9aa','#77d6ed','#947ae7']);
      for(let i=0;i<28;i++){let x=seed(i,1)*W+Math.sin(t*4+i)*12,y=seed(i,2)*H,r=22+seed(i,3)*35;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,palette[i%5]+'bb');g.addColorStop(1,'#ffffff00');dot(c,x,y,r,g);}
    }
    c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0,W,H);c.globalCompositeOperation='source-over';
  }
  function fragments(ctx,scene,phase,t){
    if(!points.length || phase<=0)return;
    const mode=scene==='butterflies'?'butterfly':scene==='fireflies'?'firefly':scene==='autumn'?'leaf':scene==='water'?'drop':scene==='pixels'?'pixel':scene==='origami'?'paper':'spark';
    const n=Math.min(135,points.length);ctx.save();ctx.globalAlpha=(1-phase)*.8;
    for(let i=0;i<n;i++){const p=points[Math.floor(seed(i,14)*points.length)],v=15+seed(i,11)*56,angle=seed(i,12)*TAU;
      const x=p.x+Math.cos(angle)*phase*v,y=p.y+Math.sin(angle)*phase*v-(mode==='butterfly'||mode==='firefly'?phase*24:0);
      const col=palette[i%5],r=1+seed(i,5)*2.8;
      if(mode==='butterfly')butterfly(ctx,x,y,r*1.1,t,col);
      else if(mode==='leaf'||mode==='paper')petal(ctx,x,y,r*1.8,angle+t,col);
      else if(mode==='pixel'){ctx.fillStyle=col;ctx.fillRect(x,y,r*2,r*2);}
      else dot(ctx,x,y,r,mode==='firefly'?'#fff1a1':col);
    }ctx.restore();
  }
  const image = new Image();
  image.onload=()=>{maskCtx.clearRect(0,0,W,H);maskCtx.drawImage(image,0,0,W,H);
    const alpha=maskCtx.getImageData(0,0,W,H).data;
    for(let y=4;y<H;y+=5)for(let x=4;x<W;x+=5)if(alpha[(y*W+x)*4+3]>180)points.push({x,y});
    ready=true;host.classList.add('is-ready');start();
  };
  image.onerror=()=>{host.classList.add('is-static');};
  image.src='/assets/changegrows-leaf.svg';
  canvas.width=W;canvas.height=H;
  // A material remains fully assembled for 2.6 seconds, then transforms for 1.05 seconds.
  // The clock is shared through sessionStorage, so switching corporate pages does not
  // restart the loop or flash a new frame.
  function render(now){
    if(!running)return;
    const elapsed=(Date.now()-origin)%(PERIOD*scenes.length);
    const index=Math.floor(elapsed/PERIOD);
    const local=elapsed%PERIOD;
    const name=scenes[index],next=scenes[(index+1)%scenes.length];
    const t=(Date.now()-origin)/1000;
    screen.clearRect(0,0,W,H);

    // Always paint the whole real leaf silhouette; it never collapses to sparse dots.
    // The mask is applied to the material itself, not to arbitrary decorations outside.
    const enteringTransition=local>=HOLD;
    const u=enteringTransition?(local-HOLD)/TRANSITION:0;
    const ease=u*u*(3-2*u);
    paint(painters[0],name,t);
    if(enteringTransition)paint(painters[1],next,t);

    screen.save();
    screen.translate(W/2,H/2);
    screen.scale(.72,.72);
    screen.translate(-W/2,-H/2);
    screen.drawImage(sheets[0],0,0);
    if(enteringTransition){
      screen.globalAlpha=ease;
      screen.drawImage(sheets[1],0,0);
    }
    screen.restore();
    screen.globalAlpha=1;

    // Material-specific motion occurs only in the FINAL part of a transition,
    // never for an entire scene; use a small controlled burst to keep the shape.
    if(enteringTransition && u>.46 && u<.96){
      const burst=Math.sin(Math.PI*(u-.46)/.5);
      const amount=Math.max(0,burst)*.55;
      const mode=name==='butterflies'?'butterfly':name==='autumn'?'leaf':name==='pixels'?'pixel':name==='fireflies'?'firefly':name==='water'?'drop':name==='origami'?'paper':null;
      if(mode && points.length){
        screen.save();screen.globalAlpha=amount;
        const n=mode==='pixel'?88:65;
        for(let i=0;i<n;i++){
          const pt=points[Math.floor(seed(i,14)*points.length)];
          const angle=seed(i,12)*TAU,displacement=(8+seed(i,11)*30)*amount;
          const x=W*.14+pt.x*.72+Math.cos(angle)*displacement;
          const y=H*.14+pt.y*.72+Math.sin(angle)*displacement;
          const size=1.4+seed(i,5)*2;
          const col=palette[i%5];
          if(mode==='butterfly')butterfly(screen,x,y,size*1.6,t,col);
          else if(mode==='leaf'||mode==='paper')petal(screen,x,y,size*1.6,angle+t,col);
          else if(mode==='pixel'){screen.fillStyle=col;screen.fillRect(x,y,size*2,size*2);}
          else dot(screen,x,y,size,mode==='firefly'?'#fff1a1':col);
        }
        screen.restore();
      }
    }
    raf=requestAnimationFrame(render);
  }
  function stop(){running=false;cancelAnimationFrame(raf);}
  function start(){stop();if(!ready)return;if(reduced.matches){screen.clearRect(0,0,W,H);paint(painters[0],'glass',0);screen.drawImage(sheets[0],0,0);return;}if(document.hidden)return;running=true;raf=requestAnimationFrame(render);}
  reduced.addEventListener?.('change',start);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
})();