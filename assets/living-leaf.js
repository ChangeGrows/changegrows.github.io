const el=document.querySelector('[data-living-leaf]');
if(el){
 const themes=['nature','glass','pixel','tech','cosmic','liquid','botanical','paper','characters','golden'];
 const stage=el.querySelector('.cg-leaf-scene');
 for(const t of themes){const layer=document.createElement('span');layer.className='cg-leaf-layer cg-'+t;layer.setAttribute('aria-hidden','true');stage.appendChild(layer);}
 const frames=[...stage.children];let index=0;
 frames[0].classList.add('is-active');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let cycle;
 function tick(){frames[index].classList.remove('is-active');index=(index+1)%frames.length;frames[index].classList.add('is-active');}
 function start(){clearInterval(cycle);if(!reduced.matches)cycle=setInterval(tick,6500);}
 start();reduced.addEventListener?.('change',start);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInterval(cycle);else start()});
}
