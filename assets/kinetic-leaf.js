/* ChangeGrows kinetic leaf: 20 bespoke material studies in one official silhouette. */
(() => {
'use strict';
const host=document.querySelector('[data-living-leaf]');
if(!host||host.dataset.kineticLeaf)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const studyIds=Object.freeze(['chrome','neon','puzzle','voxels','origami','stained-glass','kintsugi','circuit','vinyl','darkroom','graffiti','hologram','lava-lamp','mirror','typography','blueprint','oil-paint','led','smoke','disco','sunrise','starfield','seed','day','house','road','rain','life','shop','phone','book','city','train','boat','garden','hearts','rocket','spring','fire','bridge','mountains','family']);
const W=800,H=470,TAU=Math.PI*2,COUNT=42,DURATION=1000;
const sceneGlows=['#b9e6ff','#f488df','#ffe0c5','#a39bf1','#ffddc2','#a2f8ef','#f5ca84','#79f6dc','#dc9ce8','#e5a8a0','#ff88a7','#91ecff','#ffbd86','#b8daff','#e5b998','#8fdaff','#f8b691','#c4b8ff','#c4bbde','#ffc987'];
const lightReflective=new Set([0,1,5,6,7,8,11,13,19]);
const scenes=['Liquid chrome','City neon','Puzzle assembly','Voxels','Origami','Stained glass','Kintsugi marble','Circuit traces','Vinyl grooves','Darkroom photograph','Graffiti','Hologram','Lava lamp','Mirror shards','Typography','Blueprint','Oil painting','LED matrix','Ink cloud','Disco prism'];
const layer=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const mask=layer(),a=layer(),b=layer(),lettering=layer(),m=mask.getContext('2d'),ac=a.getContext('2d'),bc=b.getContext('2d'),letterCtx=lettering.getContext('2d');
let letteringRendered=false;
const out=host.querySelector('canvas.cg-material-canvas')||document.createElement('canvas');out.className='cg-material-canvas cg-kinetic-canvas';out.setAttribute('aria-hidden','true');const ctx=out.getContext('2d',{alpha:true});
if(!ctx)return;
let frame=0,visible=!document.hidden,ready=false,t0=0,last=-100,ratio=1,lastScene=-1;
const rnd=(i,k=0)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const sat=n=>Math.max(0,Math.min(1,n)),smooth=n=>{const x=sat(n);return x*x*(3-2*x)};
const point=(g,x,y,r,color)=>{g.beginPath();g.arc(x,y,Math.max(.05,r),0,TAU);g.fillStyle=color;g.fill()};
const seg=(g,x,y,x2,y2,color,w=2)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.lineWidth=w;g.strokeStyle=color;g.stroke()};
const polygon=(g,pts,color,outline)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();if(outline){g.strokeStyle=outline;g.lineWidth=1.5;g.stroke()}};
const oval=(g,x,y,rx,ry,color,rot=0)=>{g.beginPath();g.ellipse(x,y,Math.max(.05,rx),Math.max(.05,ry),rot,0,TAU);g.fillStyle=color;g.fill()};
const grad=(g,colors,angle=.45)=>{const dx=Math.cos(angle)*480,dy=Math.sin(angle)*280,z=g.createLinearGradient(400-dx,235-dy,400+dx,235+dy);colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z};
const fill=(g,color)=>{g.fillStyle=color;g.fillRect(0,0,W,H)};
function paint(g,i,t){
 g.clearRect(0,0,W,H);g.save();const oscillate=Math.sin(t*TAU);
 switch(i){
 case 0: // molten liquid chrome
  fill(g,grad(g,['#162030','#d8e8f8','#ffffff','#405069','#f8faff','#151d32'],.12+oscillate*.13));
  for(let j=0;j<29;j++){const y=j*19+Math.sin(j*.6+t*TAU)*7;seg(g,40,y,770,y+Math.cos(j+t*TAU)*15,j%3?'#1d2b4666':'#ffffff9f',j%5?3:13)}
  for(let j=0;j<18;j++)oval(g,75+rnd(j,2)*650+oscillate*10,65+rnd(j,3)*350,4+rnd(j,4)*11,5+rnd(j,5)*18,'#ffffffb9');
  break;
 case 1: // glowing neon reflected against city
  fill(g,'#0a1127');
  for(let j=0;j<29;j++){const x=j*29,ht=60+rnd(j,2)*155;g.fillStyle=j%2?'#1a2541':'#131b30';g.fillRect(x,H-ht,28,ht);
   for(let y=H-ht+10;y<H-7;y+=16)if(rnd(j+y,3)>.43){g.fillStyle='#ffb5d3ad';g.fillRect(x+8,y,4,5)}}
  g.globalAlpha=.42+(t>.09&&t<.17?.1:t>.3&&t<.37?.08:.46);fill(g,grad(g,['#e846a5','#8ce5ff','#9b8dfc','#f272c0'],1.1));g.globalAlpha=1;for(let y=4;y<H;y+=8)seg(g,0,y,W,y,'#0f18336b',3);
  break;
 case 2: // ceramic puzzle pieces
  fill(g,'#f6e8db');
  for(let row=0;row<8;row++)for(let col=0;col<13;col++){const j=row*13+col,x=col*68-27,y=row*63-25;
   const settle=1-smooth(t*1.4);g.save();g.translate((rnd(j,6)-.5)*84*settle,(rnd(j,7)-.5)*84*settle);
   polygon(g,[[x,y],[x+67,y],[x+67,y+62],[x,y+62]],['#e19eb0','#bba2d9','#85c4c3','#f4bf9a'][j%4],'#faf2eb');
   point(g,x+67,y+31,8,'#fbecdd');point(g,x+33,y+62,8,['#e19eb0','#bba2d9','#85c4c3','#f4bf9a'][j%4]);g.restore()}
  break;
 case 3: // isometric pixel cubes
  fill(g,'#242039');
  for(let row=0;row<16;row++)for(let col=0;col<27;col++){const j=row*27+col,x=col*31-12,y=row*31-16;
   if(rnd(j,7)<.12 || (row+col*.42)/29>smooth(t*1.6))continue;
   polygon(g,[[x,y],[x+15,y-7],[x+30,y],[x+15,y+8]],'#ffe3d1');
   polygon(g,[[x,y],[x+15,y+8],[x+15,y+27],[x,y+19]],['#ffa96d','#a5a0f8','#5ecad2'][j%3]);
   polygon(g,[[x+15,y+8],[x+30,y],[x+30,y+19],[x+15,y+27]],'#4e527d')}
  break;
 case 4: // folded paper facets
  fill(g,'#f3eadc');
  for(let row=0;row<7;row++)for(let col=0;col<10;col++){const x=col*94-48,y=row*85-33;g.save();g.translate((1-smooth(t*1.5))*(col%2?16:-16),0);
   polygon(g,[[x,y],[x+110,y-8],[x+45,y+90]],['#fefbf2','#ddcbe9','#f0b7b1'][col%3],'#ffffffab');
   polygon(g,[[x,y],[x+45,y+90],[x-13,y+93]],'#82759b38','#ffffff75');g.restore()}
  break;
 case 5: // cathedral stained glass
  fill(g,'#24243d');
  for(let row=0;row<8;row++)for(let col=0;col<12;col++){const j=row*12+col,x=col*80-35,y=row*75-30;
   polygon(g,[[x,y],[x+80,y-17],[x+73,y+66]],['#8ce8de','#ffa47a','#b795f5','#ffe6a0','#7ac6ea'][j%5],'#24243d');
   polygon(g,[[x,y],[x+73,y+66],[x-15,y+78]],['#f287ae','#b4a8ef','#ffe19a'][j%3],'#24243d')}g.globalAlpha=.16+.16*Math.sin(t*TAU);fill(g,grad(g,['#fffbe1','#97edff','#ffbfdc'],.48));g.globalAlpha=1;
  break;
 case 6: // white marble split with gold-filled seams
  fill(g,grad(g,['#dbdcde','#ffffff','#9da5ad','#f6f0ed'],.4));
  for(let j=0;j<26;j++){let x=rnd(j,2)*W,y=-15;g.beginPath();g.moveTo(x,y);
   for(let k=0;k<12;k++){x+=Math.sin(j*1.3+k*.7)*16;y+=43;g.lineTo(x,y)}
   g.strokeStyle=j%4===0?'#adbbc7':'#ffffff9c';g.lineWidth=j%4===0?13:18;g.stroke();
   g.strokeStyle=j%4===0&&j/26<t*1.7?'#e5b34b':'#bdc0c4';g.lineWidth=j%4===0?4:1;g.stroke()}
  break;
 case 7: // glowing electronic pathways
  fill(g,'#093c37');
  for(let j=0;j<70;j++){const x=rnd(j,1)*W,y=rnd(j,2)*H,x2=x+(rnd(j,3)>.5?1:-1)*(40+rnd(j,4)*190),y2=y+(rnd(j,5)>.5?1:-1)*80;
   seg(g,x,y,x,y2,j%4?'#3dbfa980':'#ffd178ad',j%4?2:3);seg(g,x,y2,x2,y2,j%4?'#3dbfa980':'#ffd178ad',j%4?2:3);
   point(g,x,y,3,'#efc975');point(g,x2,y2,3,'#90f8e2');if(j%3===0)point(g,x+(x2-x)*t,y2,3,'#f7ffce')}
  break;
 case 8: // etched black vinyl and rotating highlights
  fill(g,'#16111c');
  for(let j=0;j<88;j++){g.beginPath();g.arc(400,235,17+j*5.5,0,TAU);g.strokeStyle=j%7?'#61546d':'#eac4f1';g.lineWidth=j%7?1:2;g.stroke()}
  point(g,400,235,57,'#bf688e');point(g,400,235,11,'#fff0d5');
  g.translate(400,235);g.rotate(t*TAU);polygon(g,[[-370,-32],[370,-32],[370,33],[-370,33]],'#fff4ea1e');
  break;
 case 9: // photograph emerging in ruby darkroom
  fill(g,'#411a2a');g.globalAlpha=.9;fill(g,grad(g,['#deb49b','#95a5ba','#35465d','#e78c77'],.6));g.globalAlpha=1;
  for(let j=0;j<85;j++)oval(g,rnd(j,1)*W,rnd(j,2)*H,3+rnd(j,3)*25,3+rnd(j,4)*18,['#22374754','#f6e0c255','#71445b59'][j%3]);
  for(let j=0;j<1300;j++){g.fillStyle=j%2?'#fff3d71c':'#120c181d';g.fillRect(rnd(j,5)*W,rnd(j,7)*H,2,2)}g.globalAlpha=.75*(1-smooth(t*1.3));fill(g,'#3e0c24');g.globalAlpha=1;
  break;
 case 10: // graffiti layers, sprayed pigment
  fill(g,'#eee0c6');const ink=['#f44883','#584eac','#09ada8','#ed9f37'];
  for(let j=0;j<23;j++){if(j/23>smooth(t*1.35))continue;const x=rnd(j,1)*W,y=rnd(j,2)*H;g.save();g.translate(x,y);g.rotate((rnd(j,3)-.5)*1.3);g.fillStyle=ink[j%4];g.fillRect(-170,-7-rnd(j,4)*9,400,10+rnd(j,5)*22);g.restore()}
  for(let j=0;j<1200;j++)point(g,rnd(j,5)*W,rnd(j,6)*H,.4+rnd(j,2)*2.4,ink[j%4]+'99');
  break;
 case 11: // scanning hologram
  fill(g,grad(g,['#8af9fa','#7e84fa','#ee9de8','#71e6df'],1.2));
  for(let y=1;y<H;y+=6)seg(g,0,y,W,y,'#0b214499',2);
  for(let j=0;j<24;j++){g.fillStyle=j%2?'#f6faff86':'#19234c9e';g.fillRect(rnd(j,1)*W+Math.sin(t*TAU+j)*21,rnd(j,2)*H,30+rnd(j,3)*170,2+rnd(j,4)*7)}
  break;
 case 12: // lava bubbles, buoyant oil
  fill(g,'#48233e');for(let j=0;j<35;j++){const x=rnd(j,1)*W+Math.sin(t*TAU+j)*16,y=rnd(j,2)*H+Math.cos(t*TAU+j)*30,r=14+rnd(j,3)*49;
   oval(g,x,y,r,r*(.9+rnd(j,4)*.4),['#ff9769','#e677ac','#ffc66f','#b989e1'][j%4])}
  break;
 case 13: // fractured mirrors
  fill(g,'#273543');
  for(let row=0;row<9;row++)for(let col=0;col<12;col++){const j=row*12+col,x=col*77-45,y=row*69-30;
   polygon(g,[[x,y],[x+76,y-8],[x+31,y+76]],['#f6f9fc','#85a1bc','#b9cadb','#f4d9c9','#637b99'][j%5],'#f5faff9e');
   polygon(g,[[x+76,y-8],[x+76,y+72],[x+31,y+76]],['#182b3d','#eaf3ff','#7d8fa9'][j%3],'#f5faff9e')}
  break;
 case 14: // illustrated letterpress: cached type with animated reveal
  fill(g,'#f8efe2');
  if(!letteringRendered){
   const letters='CHANGEGROWS•MAKELIFESIMPLE•';
   letterCtx.textAlign='center';letterCtx.textBaseline='middle';
   for(let row=0;row<15;row++)for(let col=0;col<32;col++){const j=row*32+col;
    letterCtx.fillStyle=['#34354c','#ac657f','#c18b69','#6f909d'][j%4];
    letterCtx.font=(15+rnd(j,4)*9)+'px Georgia,serif';
    letterCtx.fillText(letters[(j+row)%letters.length],col*26,row*32+12)}
   letteringRendered=true;
  }
  g.save();g.beginPath();g.rect(0,0,W*smooth(t*1.5),H);g.clip();g.drawImage(lettering,0,0);g.restore();
  break;
 case 15: // technical architectural blueprint
  fill(g,'#16365a');
  for(let x=0;x<W;x+=25)seg(g,x,0,x,H,'#8acaee2b',1);
  for(let y=0;y<H;y+=25)seg(g,0,y,W,y,'#8acaee2b',1);
  for(let j=0;j<32;j++){if(j/32>smooth(t*1.4))continue;const x=rnd(j,1)*W,y=rnd(j,2)*H,w=35+rnd(j,3)*145,h=24+rnd(j,4)*85;
   g.strokeStyle='#e4f6ffb8';g.lineWidth=1.3;g.strokeRect(x,y,w,h);seg(g,x,y,x+w,y+h,'#c8ecff6e',1)}
  break;
 case 16: // thick oil-paint impasto
  fill(g,'#d9c7aa');const oil=['#c36e65','#e4bd83','#769ba1','#78649d','#a77a8d','#eee1c5'];
  for(let j=0;j<155;j++){if(j/155>smooth(t*1.35))continue;const x=rnd(j,1)*W,y=rnd(j,2)*H,dx=20+rnd(j,3)*145,dy=(rnd(j,4)-.5)*65;
   seg(g,x,y,x+dx,y+dy,oil[j%6],5+rnd(j,5)*20);seg(g,x,y-3,x+dx,y+dy-3,'#fff4e64a',1.5)}
  break;
 case 17: // LED pixel grid
  fill(g,'#13192a');for(let row=0;row<29;row++)for(let col=0;col<49;col++){const j=row*49+col,x=col*17,y=row*17;
   if((row+col*.34)/45>smooth(t*1.45))continue;point(g,x,y,4,['#ffbba9','#a7deff','#edbdfa','#fdd6a3'][j%4]);if(j%7===0)point(g,x,y,6,'#ffffff20')}
  break;
 case 18: // suspended smoke and ink
  fill(g,'#e2d8d2');const cloud=['#a49dd028','#ee869c32','#4babc12c','#ffd39b30'];
  for(let j=0;j<280;j++){const x=rnd(j,1)*W+Math.sin(j+t*TAU)*10,y=rnd(j,2)*H,r=9+rnd(j,3)*48;
   oval(g,x,y,r,r*(.5+rnd(j,4)),cloud[j%4])}
  break;
 case 19: // 1970s soul, prism and disco radiance
  fill(g,'#221431');const prism=['#ffb565','#ff72a1','#ac89f5','#76c9e6','#ffe6a0'];
  for(let j=0;j<26;j++){const angle=j*TAU/26+t*.35,x=400+Math.cos(angle)*640,y=235+Math.sin(angle)*410;
   polygon(g,[[400,235],[x-25,y-25],[x+25,y+25]],prism[j%5]+'72')}
  for(let j=0;j<150;j++){const angle=j*TAU/150+t*.4,r=40+rnd(j,1)*450;
   point(g,400+Math.cos(angle)*r,235+Math.sin(angle)*r*.62,1+rnd(j,2)*3,prism[j%5])}
  break;

 case 20: fill(g,grad(g,['#34265c','#ed7197','#ffc66c','#fff0b0'],t*2.8));break;
 case 21: fill(g,'#11152f');for(let j=0;j<180;j++)point(g,rnd(j,1)*W,rnd(j,2)*H,1+2*rnd(j,3),'rgba(255,240,210,'+(.3+.7*Math.sin(j+t*TAU)**2)+')');break;
 default: story(g,i-22,t);break;
 }
 g.restore();g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);g.globalCompositeOperation='source-over';
}

function story(g,i,t){
 const p=smooth(t),sky=['#202d54','#654777','#e7a17e'],gold='#ffd38a',green='#83c7a1',white='#fff1d4';
 fill(g,grad(g,sky,1.5));
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const line=(x,y,a,b,c=white,w=4)=>seg(g,x,y,a,b,c,w);
 const sun=(x,y,r=40)=>point(g,x,y,r,gold);
 const hills=()=>{polygon(g,[[0,350],[150,150],[310,340],[490,120],[800,350],[800,470],[0,470]],'#354b69');rect(0,350,800,120,'#294c52')};
 const stars=()=>{for(let j=0;j<65;j++)point(g,rnd(j,1)*800,rnd(j,2)*280,1+2*rnd(j,3),white)};
 const person=(x,y,h,c=white)=>{point(g,x,y-h,h*.14,c);line(x,y-h*.82,x,y-h*.35,c,h*.12);line(x,y-h*.35,x-h*.2,y,c,5);line(x,y-h*.35,x+h*.2,y,c,5);line(x-h*.22,y-h*.6,x+h*.22,y-h*.6,c,4)};
 const flower=(x,y,h)=>{line(x,y,x,y-h,green,5);oval(g,x-13,y-h*.45,17,7,green,-.5);if(h>35)for(let j=0;j<5;j++)point(g,x+Math.cos(j*TAU/5)*12,y-h+Math.sin(j*TAU/5)*12,9,'#f3a0bb');point(g,x,y-h,7,gold)};
 const house=(x,y,w)=>{rect(x,y-w*.65,w,w*.65,'#33435f');polygon(g,[[x-10,y-w*.65],[x+w/2,y-w],[x+w+10,y-w*.65]],'#a47786');for(let j=0;j<4;j++)rect(x+12+(j%2)*w*.5,y-w*.57+Math.floor(j/2)*w*.28,w*.22,w*.18,p>j*.19?gold:'#15263c')};
 const heart=(x,y,r)=>{point(g,x-r*.45,y-r*.25,r*.6,'#f68ca8');point(g,x+r*.45,y-r*.25,r*.6,'#f68ca8');polygon(g,[[x-r,y],[x+r,y],[x,y+r]],'#f68ca8')};
 switch(i){
 case 0:case 12:case 15:rect(0,350,800,120,'#354e49');for(let j=0;j<(i===12?12:6);j++)flower(75+j*(i===12?60:130),370,Math.max(2,150*smooth(t*1.6-j*.07)));if(i===0&&t>.7)for(let j=0;j<18;j++)point(g,100+rnd(j,1)*600+(t-.7)*100,180-rnd(j,2)*100-(t-.7)*180,3,gold);if(i===15&&t<.5)for(let j=0;j<70;j++)point(g,rnd(j,1)*800,(rnd(j,2)*470+t*240)%470,3,'#ffffff');break;
 case 1:fill(g,grad(g,t<.65?['#634e83','#f6a17e','#ffda8a']:['#11172f','#344775'],1.5));if(t<.65)sun(80+t*970,320-Math.sin(t/.65*Math.PI)*240);else stars();hills();break;
 case 2:fill(g,'#17243d');stars();house(90,370,210);house(490,370,210);break;
 case 3:hills();g.beginPath();g.moveTo(0,400);g.bezierCurveTo(250,180,520,460,800,210);g.strokeStyle='#aab0ba';g.lineWidth=40;g.stroke();{let u=1-p,x=800*p,y=u*u*u*400+3*u*u*p*180+3*u*p*p*460+p*p*p*210;rect(x-20,y-13,40,18,'#f5ad85');point(g,x-12,y+7,6,'#182338');point(g,x+12,y+7,6,'#182338')}break;
 case 4:hills();if(t<.65){for(let j=0;j<90;j++){let x=rnd(j,1)*800,y=(rnd(j,2)*470+t*700)%470;line(x,y,x-9,y+20,'#b9dfff',2)}for(let j=0;j<8;j++)oval(g,j*110,400,35*p,5,'#91c9db')}else sun(620,90);break;
 case 5:hills();for(let j=0;j<3;j++)person(145+j*245,380,45+75*smooth(t*2-j*.35),['#ffd9a6','#f5b4c6','#c4d7ef'][j]);break;
 case 6:house(70,365,240);house(480,365,240);for(let j=0;j<4;j++)person(350+j*55-p*150,400,55);break;
 case 7:for(let j=0;j<2;j++){rect(90+j*460,110,150,240,'#17253d');rect(100+j*460,125,130,205,'#91c6dc')}for(let j=0;j<8;j++){let x=240+320*((t+j*.13)%1);rect(x,170+j*16,35,20,'#fff1d4')}break;
 case 8:polygon(g,[[90,150],[400,195],[710,150],[710,365],[400,410],[90,365]],white);for(let j=0;j<8;j++){line(115,180+j*20,365,215+j*20,'#a49bb0',2);line(435,215+j*20,685,180+j*20,'#a49bb0',2)}polygon(g,[[400,195],[400+280*Math.cos(t*Math.PI),150],[400+280*Math.cos(t*Math.PI),365],[400,410]],'#e5d8c6');if(t>.55)stars();break;
 case 9:for(let j=0;j<13;j++){let h=(70+rnd(j,2)*220)*smooth(t*2-j*.08);rect(j*65,410-h,58,h,'#304361');for(let y=420-h;y<400;y+=24)rect(j*65+12,y,10,8,gold)}break;
 case 10:hills();line(0,365,800,365,'#c6c4c0',8);for(let j=0;j<4;j++){let x=p*1050-j*100-100;rect(x,315,90,45,'#d89b83');rect(x+10,322,65,15,gold);point(g,x+20,362,8,'#202b42');point(g,x+70,362,8,'#202b42')}break;
 case 11:for(let j=0;j<7;j++){g.beginPath();g.moveTo(0,470);for(let x=0;x<=800;x+=10)g.lineTo(x,230+j*35+Math.sin(x*.015+t*TAU+j)*20);g.lineTo(800,470);g.fillStyle=['#416f9a','#579db2','#8bc7c7'][j%3];g.fill()}polygon(g,[[p*700,245],[p*700+100,245],[p*700+75,275],[p*700+20,275]],'#f4b584');polygon(g,[[p*700+45,240],[p*700+45,155],[p*700+95,240]],white);break;
 case 13:for(let j=0;j<15;j++)if(j/15<p+.08)heart(80+j%5*160,110+Math.floor(j/5)*125,25+8*Math.sin(t*TAU+j)**2);break;
 case 14:fill(g,'#17213c');stars();{let x=400+240*Math.sin(t*TAU),y=360-250*Math.sin(t*Math.PI);polygon(g,[[x,y-65],[x-18,y],[x+18,y]],white);polygon(g,[[x-10,y],[x+10,y],[x,y+45]],gold)}break;
 case 16:fill(g,'#211b35');for(let j=0;j<45;j++){let x=400+(rnd(j,1)-.5)*350*(1-t*.5),y=390-rnd(j,2)*280*p;oval(g,x,y,8+rnd(j,3)*20,15+rnd(j,4)*35,['#f9bf65','#ed795e','#ffdba0'][j%3])}break;
 case 17:rect(0,320,800,150,'#487d9b');line(0,300,800*p,300,white,12);for(let j=0;j<8;j++)if(j/8<p)line(j*110,300,j*110,450,'#b4c5d4',8);if(t>.55)for(let j=0;j<5;j++)person(50+(t-.55)*900+j*90,295,50);break;
 case 18:sun(400,300-p*180,65);hills();for(let j=0;j<8;j++){let x=(j*110+t*250)%800,y=70+j%3*40;line(x-12,y-7,x,y,white,3);line(x,y,x+12,y-7,white,3)}break;
 case 19:for(let j=0;j<3;j++){let x=150+j*250;line(x,410,x,150,'#b99783',14);for(let k=0;k<7;k++){let a=k*TAU/7,xx=x+Math.cos(a)*95*p,yy=150+Math.sin(a)*85*p;line(x,200,xx,yy,'#b99783',5);point(g,xx,yy,18*p,green)}}break;
 }
}

function draw(ms){
 // Twenty precisely timed one-second material studies, with a continuous 270ms
 // handoff that preserves the two-leaf outline at every moment.
 const elapsed=((ms%62000)+62000)%62000;const i=elapsed<22000?Math.floor(elapsed/1000):22+Math.floor((elapsed-22000)/2000);const p=elapsed<22000?(elapsed%1000)/1000:((elapsed-22000)%2000)/2000,prev=(i+COUNT-1)%COUNT;const mix=ms<1000?1:smooth(p/(i<22?.22:.11));
 if(i!==lastScene){
  lastScene=i;host.dataset.kineticStudy=studyIds[i];
  host.style.setProperty('--cg-leaf-glow',sceneGlows[i%sceneGlows.length]);
 }
 paint(bc,i,p);
 ctx.clearRect(0,0,W,H);
 if(mix>=1)ctx.drawImage(b,0,0);
 else {
  // The outgoing material is held on its *last* frame. Its final moment
  // matches the new second's first moment; no reset, blank frame or pop.
  paint(ac,prev,1);
  ctx.drawImage(a,0,0);
  if(mix>0){
   const sw=W/80;ctx.save();
   for(let j=0;j<80;j++){
    const x=j*sw,stagger=(rnd(j,2)-.5)*.14;
    const reveal=smooth((mix+stagger)*1.065);
    if(reveal<=0)continue;
    const h=H*reveal;
    const off=Math.sin(j*.46+p*TAU)*Math.sin(Math.PI*reveal)*3.5;
    ctx.drawImage(b,x,0,sw+1,h,x+off,0,sw+1,h);
   }
   ctx.restore();
  }
 }
 // A narrow moving specular highlight belongs only to reflective materials.
 // Organic scenes retain their grain, texture and nonmetallic surfaces.
 if(lightReflective.has(i)){
  const travel=-190+p*1190;
  const gleam=ctx.createLinearGradient(travel-120,20,travel+130,H-20);
  gleam.addColorStop(0,'#ffffff00');
  gleam.addColorStop(.42,'#ffffff00');
  gleam.addColorStop(.51,'#ffffff74');
  gleam.addColorStop(.58,'#ffffff16');
  gleam.addColorStop(1,'#ffffff00');
  ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=i===0?.48:.28;
  ctx.fillStyle=gleam;ctx.fillRect(0,0,W,H);ctx.restore();
 }
 ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0);ctx.globalCompositeOperation='source-over';
}
function resize(){ratio=Math.min(devicePixelRatio||1,2);out.width=W*ratio;out.height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);if(ready)draw(reduced.matches?270:performance.now()-t0)}
function stop(){cancelAnimationFrame(frame);frame=0}
function loop(ts){if(!visible||reduced.matches||!ready)return;frame=requestAnimationFrame(loop);last=ts;draw(ts-t0)}
function start(){stop();if(!ready)return;if(reduced.matches){draw(0);return}if(!visible)return;t0=performance.now();last=-100;frame=requestAnimationFrame(loop)}
resize();
// Pre-render typography before the first visible cycle to avoid its first-use hitch.
paint(ac,14,.8);
const svg=new Image();
svg.onload=()=>{m.clearRect(0,0,W,H);m.drawImage(svg,55,34,690,402);ready=true;if(out.parentNode!==host)host.appendChild(out);draw(0);host.classList.add('cg-kinetic-ready','is-ready');host.dataset.kineticLeaf='forty-two-studies-v5';host.dataset.kineticSequence=studyIds.join(',');start()};
svg.onerror=()=>{host.dataset.kineticLeaf='';};
svg.src='/assets/changegrows-leaf.svg';
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;visible?start():stop()});
if(reduced.addEventListener)reduced.addEventListener('change',start);
window.addEventListener('resize',resize,{passive:true});
})();