/* ChangeGrows Living Leaf v3 — original sculptural animations, shared across corporate pages. */
(() => {
  'use strict';
  const root=document.querySelector('[data-living-leaf]');
  if(!root)return;
  const canvas=root.querySelector('canvas');
  const c=canvas&&canvas.getContext('2d',{alpha:true});
  if(!c)return;
  const W=640,H=373,TAU=Math.PI*2,HOLD=2500,MORPH=1100,DURATION=HOLD+MORPH;
  const scenes=['glass','metal','origami','botanical','butterflies','liquid','cosmos','cubes','neon','autumn','flowers','water'];
  const colors=['#8be7ea','#e6b5fc','#ffce9c','#b5f4a8','#b4d2ff','#f5b6bc'];
  const epoch='changegrows.corporate.leaf.sculpture.v3';
  let start=Date.now(),running=false,frame=0,ready=false,pts=[],stamp=0;
  try{const saved=Number(sessionStorage.getItem(epoch));if(saved>0&&saved<=start)start=saved;else sessionStorage.setItem(epoch,''+start)}catch(e){}
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const mask=document.createElement('canvas'),sceneCanvas=document.createElement('canvas');
  mask.width=sceneCanvas.width=W;mask.height=sceneCanvas.height=H;
  const maskCtx=mask.getContext('2d',{willReadFrequently:true}),g=sceneCanvas.getContext('2d');
  canvas.width=W*2;canvas.height=H*2;c.setTransform(2,0,0,2,0,0);
  const rnd=(n,s=0)=>{const v=Math.sin(n*127.1+s*311.7)*43758.545;return v-Math.floor(v)};
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const gradient=(ctx,cs,angle=0)=>{let x=Math.cos(angle),y=Math.sin(angle),gr=ctx.createLinearGradient(W*(1-x)/2,H*(1-y)/2,W*(1+x)/2,H*(1+y)/2);cs.forEach((col,i)=>gr.addColorStop(i/(cs.length-1),col));return gr};
  const circle=(ctx,x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill()};
  const line=(ctx,points,color,w=1)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()};
  const poly=(ctx,ps,fill,stroke)=>{ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=1.4;ctx.strokeStyle=stroke;ctx.stroke()}};
  const petal=(ctx,x,y,r,rot,color)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();ctx.ellipse(0,0,r*1.5,r*.56,0,0,TAU);ctx.fillStyle=color;ctx.fill();ctx.restore()};
  const wing=(ctx,x,y,r,rot,flutter,col)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=col;
    const f=.3+.7*Math.abs(Math.cos(flutter));
    ctx.beginPath();ctx.ellipse(-r*.51,-r*.14,r*.78*f,r*.85,-.42,0,TAU);
    ctx.ellipse(r*.51,-r*.14,r*.78*f,r*.85,.42,0,TAU);ctx.fill();
    line(ctx,[[0,-r*.4],[0,r*.7]],'#272237',Math.max(.6,r*.16));ctx.restore()};
  function drawMaterial(kind,t){
    g.clearRect(0,0,W,H);
    if(kind==='glass'){
      g.fillStyle=gradient(g,['#b6f7fe','#629cd1','#a68ada','#f5b7d5','#e8fffb'],.9);g.fillRect(0,0,W,H);
      for(let i=-4;i<13;i++){let x=i*77+Math.sin(t*.9)*30;poly(g,[[x-85,0],[x-10,0],[x+118,H],[x+39,H]],'#ffffff16','#e9ffff55')}
      for(let i=0;i<11;i++)line(g,[[i*75-95,0],[i*75+142,H]],'#ffffff77',i%3?2:5);
    }else if(kind==='metal'){
      g.fillStyle=gradient(g,['#1a2230','#f7fcff','#778aa3','#e7faff','#253146','#b7cad5','#171c28'],.13+Math.sin(t*.4)*.08);g.fillRect(0,0,W,H);
      for(let i=0;i<13;i++){const x=((i*99+t*68)%(W+240))-120;line(g,[[x,0],[x-160,H]],'#ffffff40',2+rnd(i,2)*7)}
    }else if(kind==='origami'){
      g.fillStyle=gradient(g,['#dce2ff','#e6b9d0','#f7dfc2'],1.8);g.fillRect(0,0,W,H);
      for(let j=-1;j<9;j++)for(let i=-1;i<12;i++){let x=i*72,y=j*62,col=['#d3cde8','#b7d7e6','#f3cec0','#e5d5b9'][(i+j+40)%4];
        poly(g,[[x,y],[x+72,y],[x+36,y+62]],col,'#36405a30');poly(g,[[x,y],[x+36,y+62],[x-10,y+62]],'#ffffff2c')}
    }else if(kind==='botanical'){
      g.fillStyle=gradient(g,['#174f3e','#56a47d','#c2e8a8'],1);g.fillRect(0,0,W,H);
      for(let i=0;i<60;i++){let x=rnd(i,1)*W,y=rnd(i,2)*H,r=7+rnd(i,3)*13;
        line(g,[[x,y+r],[x,y-r]],'#d6f3b6b0',2);petal(g,x-r*.48,y,r*.55,-.5,'#9ad89b');petal(g,x+r*.42,y-r*.44,r*.6,.5,'#e0ffb8')}
      for(let i=0;i<90;i++)circle(g,rnd(i,4)*W,rnd(i,5)*H,1+rnd(i,6)*2,'#e4ffd6a8');
    }else if(kind==='butterflies'){
      g.fillStyle=gradient(g,['#51365f','#9e74ba','#e6aad4'],1.4);g.fillRect(0,0,W,H);
      for(let i=0;i<180;i++)wing(g,rnd(i,2)*W,rnd(i,3)*H,2+rnd(i,4)*4,rnd(i,5)*TAU,t*5+i,colors[i%6]);
    }else if(kind==='liquid'){
      g.fillStyle=gradient(g,['#ae6ced','#ed97c8','#ffc480','#a5e5a8','#79cdf1'],.8+Math.sin(t*.2)*.1);g.fillRect(0,0,W,H);
      for(let i=0;i<18;i++){let x=rnd(i,2)*W+Math.sin(t*2+i)*18,y=rnd(i,3)*H+Math.cos(t*2+i)*20,r=25+rnd(i,4)*46;
        const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,colors[i%6]+'bd');rg.addColorStop(1,'#ffffff00');circle(g,x,y,r,rg)}
    }else if(kind==='cosmos'){
      g.fillStyle=gradient(g,['#070d25','#392a74','#975da4'],.7);g.fillRect(0,0,W,H);
      for(let i=0;i<420;i++)circle(g,rnd(i,2)*W,rnd(i,3)*H,.35+rnd(i,4)*1.8,i%3?'#f5d7ffdd':'#bbfaff');
      const x=W*.52+Math.cos(t*.3)*50,y=H*.5+Math.sin(t*.3)*30,rad=g.createRadialGradient(x,y,0,x,y,126);
      rad.addColorStop(0,'#e4b5ffbd');rad.addColorStop(1,'#e4b5ff00');g.fillStyle=rad;g.fillRect(0,0,W,H);
    }else if(kind==='cubes'){
      g.fillStyle='#263554';g.fillRect(0,0,W,H);
      for(let y=-25;y<H+50;y+=38)for(let x=-38;x<W+60;x+=54){let xx=x+(Math.floor(y/38)%2)*26,s=25,i=x+y*19;
        poly(g,[[xx,y],[xx+s,y-13],[xx+s*2,y],[xx+s,y+13]],colors[Math.floor(rnd(i,4)*6)],'#1a284a');
        poly(g,[[xx,y],[xx+s,y+13],[xx+s,y+37],[xx,y+24]],'#7191c9','#1a284a');
        poly(g,[[xx+s,y+13],[xx+s*2,y],[xx+s*2,y+24],[xx+s,y+37]],'#395b98','#1a284a')}
    }else if(kind==='neon'){
      g.fillStyle='#11172a';g.fillRect(0,0,W,H);
      for(let i=0;i<33;i++){let x=rnd(i,1)*W,y=rnd(i,2)*H;
        line(g,[[x-20,y],[x+20,y],[x+20,y+18]],i%2?'#a890ffcc':'#68f1f1dd',2+rnd(i,4)*2);
        circle(g,x-20,y,2,'#e9ffff');circle(g,x+20,y+18,2,'#c6a7ff')}
    }else if(kind==='autumn'){
      g.fillStyle=gradient(g,['#6b382b','#c56d3b','#f5ca7d','#d4a04d'],1.3);g.fillRect(0,0,W,H);
      for(let i=0;i<110;i++)petal(g,rnd(i,2)*W,rnd(i,3)*H,3+rnd(i,4)*4,t*.3+i*.6,['#e6ac62','#fee1a3','#ad4936'][i%3]);
    }else if(kind==='flowers'){
      g.fillStyle=gradient(g,['#447265','#a7c99e','#edc4d8'],1.4);g.fillRect(0,0,W,H);
      for(let i=0;i<135;i++){let x=rnd(i,2)*W,y=rnd(i,3)*H,r=2+rnd(i,4)*4;for(let j=0;j<5;j++)petal(g,x+Math.cos(j*TAU/5)*r,y+Math.sin(j*TAU/5)*r,r*.7,j*TAU/5,colors[i%6]);circle(g,x,y,r*.3,'#ffe8ab')}
    }else if(kind==='water'){
      g.fillStyle=gradient(g,['#0a5d94','#37b4ce','#b6eff6'],1.2);g.fillRect(0,0,W,H);
      for(let y=0;y<H;y+=21){g.beginPath();for(let x=0;x<W;x+=6){const yy=y+Math.sin(x*.023+t*3+y)*7;x?g.lineTo(x,yy):g.moveTo(x,yy)}g.strokeStyle='#e6feff77';g.lineWidth=2.8;g.stroke()}
      for(let i=0;i<100;i++)circle(g,rnd(i,1)*W,rnd(i,2)*H,1+rnd(i,3)*4,'#e6ffff7a');
    }
    g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);g.globalCompositeOperation='source-over';
  }
  function assemble(kind,t,holdProgress){
    drawMaterial(kind,t);
    c.save();
    // Material is the actual leaf surface, not a picture behind it.
    const breathe=1+Math.sin(t*1.45)*.007;
    c.translate(W/2,H/2);c.scale(breathe,breathe);c.translate(-W/2,-H/2);
    c.drawImage(sceneCanvas,0,0);
    c.restore();
    if(kind==='metal'||kind==='glass'){
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=.28;
      c.drawImage(sceneCanvas,Math.sin(t*1.1)*3,-1,W,H);c.restore();
    }
  }
  const flightMode=k=>k==='butterflies'?'butterfly':k==='autumn'?'leaf':k==='flowers'||k==='botanical'?'petal':k==='water'||k==='liquid'||k==='metal'||k==='glass'?'drop':k==='origami'?'paper':k==='cubes'?'cube':k==='neon'?'line':k==='cosmos'?'star':'pixel';
  function fragment(ctx,kind,x,y,r,rot,t,id){
    const color=colors[(id*3)%6];ctx.save();ctx.translate(x,y);ctx.rotate(rot);
    if(kind==='butterfly')wing(ctx,0,0,r*1.6,0,t*8+id,color);
    else if(kind==='leaf'||kind==='petal'||kind==='paper')petal(ctx,0,0,r*1.7,0,kind==='leaf'?['#f8ba62','#e08b4b','#eacb8a'][id%3]:color);
    else if(kind==='cube'){poly(ctx,[[-r,-r],[r*.6,-r*1.45],[r*1.4,-r*.3],[-r*.3,r]],color,'#edfaff55')}
    else if(kind==='line'){line(ctx,[[-r*2,0],[0,0],[0,r*2]],color,1.7)}
    else if(kind==='star'){line(ctx,[[-r,0],[r,0]],'#fff1e2',1.3);line(ctx,[[0,-r],[0,r]],'#e6d7ff',1.3)}
    else if(kind==='pixel'){ctx.fillStyle=color;ctx.fillRect(-r,-r,2*r,2*r)}
    else if(kind==='drop'){const shine=ctx.createRadialGradient(-r*.4,-r*.5,.1,0,0,r*1.2);shine.addColorStop(0,'#fff');shine.addColorStop(.48,kind==='drop'?'#9fd6ea':color);shine.addColorStop(1,'#657aa2');circle(ctx,0,0,r,shine)}
    ctx.restore();
  }
  function breakup(kind,t,amount,inward){
    // Individual pieces move through free space; no persistent silhouette mask.
    // The new form reassembles from the same trajectory in reverse.
    const mode=flightMode(kind),ease=smooth(amount);
    if(ease<.001)return;
    const count=kind==='butterflies'?115:kind==='origami'||kind==='cubes'?145:170;
    for(let i=0;i<count;i++){
      const p=pts[Math.floor(rnd(i,18)*pts.length)];
      if(!p)continue;
      const angle=rnd(i,10)*TAU,d=20+rnd(i,11)*95;
      let x=p.x+Math.cos(angle)*ease*d,y=p.y+Math.sin(angle)*ease*d;
      if(mode==='leaf'){x+=ease*78;y-=ease*30}
      if(mode==='butterfly'||mode==='star'){y-=ease*46}
      if(mode==='drop'){y+=ease*22}
      const r=(mode==='butterfly'?2.2:2)+rnd(i,16)*3.2;
      c.globalAlpha=Math.max(.08,1-ease*.72);
      fragment(c,mode,x,y,r,angle+t*.8,t,i);
    }
    c.globalAlpha=1;
  }
  function transition(from,to,u,t){
    // Physically contract/rotate the old sculpted material before rebuilding the
    // next one. This is not a cross-fade slideshow.
    const exit=smooth(Math.min(1,u/.56)),enter=smooth(Math.max(0,(u-.24)/.76));
    drawMaterial(from,t);
    c.save();c.translate(W/2,H/2);
    const spin=(flightMode(from)==='paper'?.23:flightMode(from)==='drop'?.15:.1)*exit;
    c.rotate(spin);c.scale(1-exit*.55,1-exit*.38);c.translate(-W/2,-H/2);
    c.globalAlpha=1-exit*.86;c.drawImage(sceneCanvas,0,0);c.restore();
    breakup(from,t,exit,false);
    drawMaterial(to,t);
    c.save();c.translate(W/2,H/2);
    const twist=(flightMode(to)==='paper'?.23:flightMode(to)==='drop'?.15:.1)*(1-enter);
    c.rotate(-twist);c.scale(.58+enter*.42,.66+enter*.34);c.translate(-W/2,-H/2);
    c.globalAlpha=Math.max(.10,enter);
    c.drawImage(sceneCanvas,0,0);c.restore();
    c.save();c.globalAlpha=(1-enter)*.67;breakup(to,t,1-enter,true);c.restore();
  }
  function draw(){
    if(!running)return;
    const elapsed=(Date.now()-start)%(DURATION*scenes.length),i=Math.floor(elapsed/DURATION),p=elapsed%DURATION,t=(Date.now()-start)/1000;
    c.clearRect(0,0,W,H);
    if(p<HOLD)assemble(scenes[i],t,p/HOLD);
    else transition(scenes[i],scenes[(i+1)%scenes.length],(p-HOLD)/MORPH,t);
    frame=requestAnimationFrame(draw);
  }
  function stop(){running=false;cancelAnimationFrame(frame)}
  function resume(){stop();if(!ready)return;
    if(media.matches){c.clearRect(0,0,W,H);assemble('glass',0,0);return}
    if(document.hidden)return;running=true;draw();
  }
  const svg=new Image();
  svg.onload=()=>{
    // The official SVG fits precisely in this drawing viewport, with no extra
    // internal scaling. This corrects the tiny leaf in the previous engine.
    // Fit the real leaf shape against the complete canvas, avoiding the
    // misleading transparent margins that made the displayed mark tiny.
    // The SVG's viewBox has the original 1030:600 ratio.
    const safeInset=4;
    maskCtx.clearRect(0,0,W,H);
    maskCtx.drawImage(svg,safeInset,safeInset,W-safeInset*2,H-safeInset*2);
    const data=maskCtx.getImageData(0,0,W,H).data;
    for(let y=2;y<H;y+=5)for(let x=2;x<W;x+=5)if(data[(y*W+x)*4+3]>160)pts.push({x,y});
    ready=true;root.classList.add('is-ready');resume();
  };
  svg.onerror=()=>root.classList.add('is-static');
  svg.src='/assets/changegrows-leaf.svg';
  document.addEventListener('visibilitychange',()=>document.hidden?stop():resume());
  media.addEventListener?.('change',resume);
})();