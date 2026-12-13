/* The Art of Change — 18 slow, hand-directed drawings inside the original ChangeGrows leaf. */
(() => {
"use strict";
const host=document.querySelector("[data-living-leaf]");
if(!host || host.dataset.artChangeReady) return;
host.dataset.artChangeReady="loading";
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
const canvas=document.createElement("canvas");
canvas.width=1030;canvas.height=600;canvas.className="cg-art-canvas";canvas.setAttribute("aria-hidden","true");
const g=canvas.getContext("2d",{alpha:true});
const panel=document.createElement("div");panel.className="cg-art-controls";
const button=document.createElement("button");button.type="button";button.className="cg-art-pause";button.setAttribute("aria-label","Pause The Art of Change");button.textContent="Pause";
panel.append(button);host.append(canvas,panel);
let films=[],sceneIndex=0,sceneStart=performance.now(),elapsed=0,paused=false,visible=!document.hidden,inView=true,raf=0,last=0;
const PI=Math.PI,TAU=2*PI;
function line(pts,color,width=3){g.strokeStyle=color;g.lineWidth=width;g.lineCap="round";g.lineJoin="round";g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function ellipse(x,y,rx,ry,color,a=0){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fill()}
function poly(points,col){g.fillStyle=col;g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()}
function soft(a,b,p){return a+(b-a)*p}
function wave(x,t,s=1){return Math.sin(x*.011+t*.55)*s}
function background(c,p){g.save();g.fillStyle=p[0];g.fillRect(0,0,1030,600);g.restore();const grad=g.createLinearGradient(0,0,1030,600);grad.addColorStop(0,p[0]);grad.addColorStop(1,p[1]+"44");g.fillStyle=grad;g.fillRect(0,0,1030,600)}
function petal(x,y,r,rotation,color){g.save();g.translate(x,y);g.rotate(rotation);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-r*.3,-r*.65,-r*.2,-r*1.15,0,-r*1.4);g.bezierCurveTo(r*.7,-r*.8,r*.7,-r*.25,0,0);g.fillStyle=color;g.fill();g.restore()}
function drawArt(id,t,p){
 const C=p[1],D=p[2],E=p[3],F=p[0];background(id,p);
 // These are eighteen distinct compositions, not a single particle template with recolors.
 switch(id){
 case 0: // Paper Poetry — cut-paper silhouettes, breathing gently.
 for(let i=0;i<16;i++){const x=115+i*61,y=210+Math.sin(i*1.8)*120+wave(i*26,t,7),r=28+(i%4)*13;g.save();g.translate(x,y);g.rotate(.2*Math.sin(t*.4+i));poly([[-r,-r],[r*.8,-r*.8],[r,r*.85],[-r*.5,r]],i%3===0?C:i%3===1?D:E);g.restore()}break;
 case 1: // Ink on Water — translucent ink plumes with slow diffusion.
 for(let i=0;i<13;i++){let x=170+i*58,y=270+Math.sin(i*1.1)*100;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+90*Math.sin(t*.3+i),y-130,x-90*Math.cos(t*.25+i),y+180,x+35,y+210);g.lineWidth=12+i%4*9;g.strokeStyle=i%2?C+"99":D+"88";g.stroke()}break;
 case 2: // The Impressionist — dappled painterly strokes.
 for(let i=0;i<240;i++){let x=(i*149)%1030,y=(i*83)%600+wave(i*19,t,3);g.save();g.translate(x,y);g.rotate(-.4+(i%7)*.12);g.fillStyle=[C,D,E,"#f2ece0"][i%4];g.globalAlpha=.45+(i%5)*.1;g.fillRect(-13,-3,26+(i%4)*6,7);g.restore()}break;
 case 3: // Human Threads — weaving horizontal and vertical fibers.
 for(let i=0;i<37;i++){let x=80+i*26;line([[x,50],[x+wave(i*20,t,15),550]],i%3===0?C:i%3===1?D:E,2+i%3)}
 for(let i=0;i<24;i++){let y=70+i*20;g.beginPath();g.moveTo(30,y);for(let x=40;x<1030;x+=13)g.lineTo(x,y+6*Math.sin(x*.035+i*.7+t*.3));g.strokeStyle=i%2?D:C;g.lineWidth=2.3;g.stroke()}break;
 case 4: // Somewhere Else — floating landscape of layered distant hills.
 for(let i=0;i<7;i++){let y=240+i*55;g.beginPath();g.moveTo(0,600);g.lineTo(0,y);for(let x=0;x<=1030;x+=20)g.lineTo(x,y+35*Math.sin(x*.008+i*.7+t*.12));g.lineTo(1030,600);g.closePath();g.fillStyle=[C,D,E,"#685e9b","#c4bbd2","#f4ceaa","#a7a7ce"][i];g.fill()}break;
 case 5: // The Artist's Hand — expressive charcoal drawing.
 for(let i=0;i<13;i++){g.beginPath();for(let j=0;j<100;j++){let x=140+j*7.7,y=300+Math.sin(j*.12+i*.6)*85+Math.sin(j*.045+i)*105+wave(j*10,t,4);j?g.lineTo(x,y):g.moveTo(x,y)}g.lineWidth=.8+i%4;g.strokeStyle=i%5===0?D:C+"ad";g.stroke()}break;
 case 6: // Suspended Color — overlapped floating acrylic panes.
 for(let i=0;i<12;i++){g.save();g.translate(120+i*73,200+(i%3)*76+wave(i*40,t,8));g.rotate(-.15+(i%5)*.06);g.globalAlpha=.48;g.fillStyle=i%3===0?C:i%3===1?D:E;g.fillRect(-50,-125,92,245);g.strokeStyle="#ffffff80";g.lineWidth=2;g.strokeRect(-50,-125,92,245);g.restore()}break;
 case 7: // Balance — fine brass mobiles.
 for(let i=0;i<6;i++){let x=160+i*147,y=150+i%2*100;line([[x,y-100],[x+wave(i*20,t,5),y+50]],D,2);line([[x-57,y+50],[x+60,y+50]],C,3);disc(x-57,y+84,13+i%3*5,D);disc(x+60,y+90,11+i%3*6,E)}break;
 case 8: // Glass Garden — sculpted translucent botanical glass.
 for(let i=0;i<20;i++){let x=100+i*45,y=390+(i%4)*20;g.save();g.globalAlpha=.4;petal(x,y,75,-.4+Math.sin(t*.3+i)*.08,i%3===0?C:i%3===1?D:E);g.restore();line([[x,y+50],[x+wave(i*20,t,10),y-85]],"#d2ffff70",2)}break;
 case 9: // Sculpting Silence — low-relief, sculpted flowing plaster.
 for(let i=0;i<18;i++){g.beginPath();g.moveTo(0,i*35);for(let x=0;x<=1030;x+=15)g.lineTo(x,i*35+90*Math.sin(x*.003+i*.28+t*.09));g.strokeStyle=i%2?"#fff9efaa":C+"66";g.lineWidth=13;g.stroke()}break;
 case 10: // Made by Hand — tactile handcrafted ceramic forms.
 for(let i=0;i<32;i++){let x=95+(i%8)*125,y=95+Math.floor(i/8)*125+wave(i*31,t,4);g.save();g.translate(x,y);g.rotate(i*.38);g.fillStyle=i%3===0?C:i%3===1?D:E;g.beginPath();g.moveTo(-39,-29);g.bezierCurveTo(0,-52,50,-38,45,0);g.bezierCurveTo(34,43,-22,55,-45,15);g.closePath();g.fill();g.strokeStyle="#ffffff70";g.lineWidth=3;g.stroke();g.restore()}break;
 case 11: // The Color of Light — softly refracted prism beams.
 for(let i=0;i<15;i++){let x=i*86-80+wave(i*15,t,6);g.globalAlpha=.42;poly([[x,-40],[x+140,-40],[x+320,650],[x+155,650]],i%3===0?C:i%3===1?D:E);g.globalAlpha=1}break;
 case 12: // A Thousand Lives — miniature windows warming gradually.
 for(let i=0;i<26;i++){let x=30+i*40,height=120+(i*41)%260;g.fillStyle=i%4===0?C:"#233044";g.fillRect(x,600-height,33,height);for(let j=0;j<Math.floor(height/25);j++){g.fillStyle=(i+j)%4===0||Math.sin(t*.4+i+j)>.65?D:"#4f6072";g.fillRect(x+6,600-height+10+j*25,7,11);g.fillRect(x+19,600-height+10+j*25,7,11)}}break;
 case 13: // Possibility — dreamlike pastel arches and ascending stair.
 for(let i=0;i<9;i++){let x=100+i*91,y=420-i*26;g.fillStyle=i%2?D:E;g.fillRect(x,y,100,40);g.beginPath();g.arc(x+50,y,50,PI,0);g.fill();g.fillStyle=C;g.beginPath();g.arc(x+50,y,27,PI,0);g.fill()}break;
 case 14: // A Living Sketchbook — botanical illustration.
 for(let i=0;i<17;i++){let x=65+i*56;line([[x,560],[x+wave(i*23,t,12),180-(i%3)*35]],C,2);for(let j=0;j<5;j++){let y=440-j*54,dx=(j%2?1:-1)*24;ellipse(x+dx,y,27,11,j%3?D:E,dx>0?-.55:.55)}disc(x,170-(i%3)*35,10,D)}break;
 case 15: // The Passing Tide — woodblock-inspired rhythmic waves.
 for(let i=0;i<11;i++){let y=115+i*42;g.beginPath();for(let x=0;x<=1030;x+=9){let yy=y+25*Math.sin(x*.017+i*.44+t*.18);x?g.lineTo(x,yy):g.moveTo(x,yy)}g.lineWidth=4+i%3;g.strokeStyle=i%3===0?C:i%3===1?D:E;g.stroke()}break;
 case 16: // The Imagination — suspended paper balloons and string.
 for(let i=0;i<17;i++){let x=95+i*55,y=160+(i%4)*78+wave(i*44,t,7);ellipse(x,y,24+i%3*7,34+i%3*7,i%3===0?C:i%3===1?D:E);poly([[x-9,y+35],[x+9,y+35],[x+4,y+43],[x-4,y+43]],"#f5e7d2");line([[x,y+43],[x+wave(i*17,t,8),y+135]],"#514655",2)}break;
 case 17: // What We Grow — nurturing hands and emerging garden.
 for(let i=0;i<13;i++){let x=90+i*67;line([[x,560],[x+wave(i*23,t,6),170+(i%3)*32]],C,4);for(let j=0;j<4;j++){let y=420-j*66;petal(x-6,y,22,-.9,D);petal(x+4,y,22,.9,E)}disc(x,160+(i%3)*32,8,D)}g.fillStyle="#cf987d";g.beginPath();g.ellipse(520,575,430,85,0,PI,TAU);g.fill();break;
 }
}
function paint(now){
 const dt=Math.min(48,now-last||16);last=now;
 if(!paused && visible && inView && !reduce.matches)elapsed+=dt;
 if(films.length){const current=films[sceneIndex];const t=elapsed/1000;drawArt(current.scene,t,current.palette);if(elapsed<300 && sceneIndex!==0){g.globalAlpha=1-Math.min(1,elapsed/300);drawArt(films[sceneIndex-1].scene,2.5,films[sceneIndex-1].palette);g.globalAlpha=1;}host.dataset.galleryScene=current.id;
 if(!paused && visible && inView && !reduce.matches && elapsed>=current.seconds*1000){elapsed=0;sceneIndex=(sceneIndex+1)%films.length;}}
 raf=requestAnimationFrame(paint);
}
function buttonState(){button.textContent=paused?"Play":"Pause";button.setAttribute("aria-label",paused?"Play The Art of Change":"Pause The Art of Change");button.setAttribute("aria-pressed",String(paused))}
button.addEventListener("click",()=>{paused=!paused;buttonState()});
document.addEventListener("visibilitychange",()=>{visible=!document.hidden;last=performance.now()});
if("IntersectionObserver" in window)new IntersectionObserver(es=>{inView=es.some(x=>x.isIntersecting);last=performance.now()},{threshold:.08}).observe(host);
const defaultScenes=[
["paper-poetry","Paper Poetry",0,["#f2dfc8","#d2483f","#e9a24b","#386b64"]],
["ink-on-water","Ink on Water",1,["#e9e4d7","#191b2d","#566e83","#b39d84"]],
["the-impressionist","The Impressionist",2,["#e1e6cb","#648c77","#c57559","#f2c973"]],
["human-threads","Human Threads",3,["#1b2331","#cf8f74","#efc69c","#6f99a9"]],
["somewhere-else","Somewhere Else",4,["#aaa3c4","#675c9e","#f2caa1","#e9e6d1"]],
["artists-hand","The Artist's Hand",5,["#e7ded0","#34312e","#a2553a","#a69b84"]],
["suspended-color","Suspended Color",6,["#111d32","#eb8e9f","#69c3bf","#d8bc74"]],
["balance","Balance",7,["#191c24","#ccb590","#f4ddaa","#6e818e"]],
["glass-garden","Glass Garden",8,["#19263c","#74c7bf","#ecb0c5","#bcb1e7"]],
["sculpting-silence","Sculpting Silence",9,["#ddd7c9","#c0b5a1","#fff4df","#8d8176"]],
["made-by-hand","Made by Hand",10,["#29223b","#e49a66","#a7a0d4","#83bea6"]],
["color-of-light","The Color of Light",11,["#1b1830","#6ae0cc","#f6a0b9","#f5d9a3"]],
["a-thousand-lives","A Thousand Lives",12,["#151f30","#e9a65c","#efdfb7","#617991"]],
["possibility","Possibility",13,["#d8cbda","#998cb9","#f4dec4","#faf1e7"]],
["living-sketchbook","A Living Sketchbook",14,["#e8e1cb","#47684d","#a66052","#d2ad66"]],
["passing-tide","The Passing Tide",15,["#e4e6df","#28566a","#7caeb6","#bdd2c6"]],
["the-imagination","The Imagination",16,["#e3cbb7","#ae8ac7","#e2a16d","#7893ad"]],
["what-we-grow","What We Grow",17,["#1e2930","#a1be84","#edbe79","#db8d80"]]
].map(([id,title,scene,palette])=>({id,title,scene,palette,seconds:2.5}));
function start(rows){if(host.dataset.artChangeReady==='yes')return;films=rows;host.classList.add("cg-gallery-ready","is-ready");host.dataset.artChangeReady="yes";host.dataset.leafGallery="art-of-change-v1";host.dataset.galleryCount=String(rows.length);last=performance.now();buttonState();if(reduce.matches){paused=true;buttonState();}drawArt(0,0,films[0].palette);requestAnimationFrame(paint)}
fetch("/assets/leaf-gallery/manifest.json?v=art-of-change-v1",{cache:"no-store"})
.then(res=>res.ok?res.json():Promise.reject(Error("manifest not available")))
.then(data=>start(Array.isArray(data.films)&&data.films.length===18?data.films:defaultScenes))
.catch(()=>start(defaultScenes));
reduce.addEventListener?.("change",()=>{if(reduce.matches){paused=true;buttonState()}});
})();