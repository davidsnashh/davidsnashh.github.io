{
const rows=$$('.rw');
rows.forEach(r=>r.addEventListener('toggle',()=>{if(r.open) rows.forEach(o=>{if(o!==r) o.open=false})}));

// project files orbit the statue: in front on the near half, behind on the far half
const stage=$('#stage'), orbs=$$('.orb');
let ang=.6, last=performance.now(), held=false;
function place(){
 const rx=Math.min(stage.clientWidth*.4,232), ry=rx*.26, tilt=-.16, ct=Math.cos(tilt), sn=Math.sin(tilt);
 orbs.forEach((o,i)=>{
  const a=ang+i*2*Math.PI/orbs.length, x=Math.cos(a)*rx, z=Math.sin(a), y=z*ry;
  const s=.8+.2*(z+1)/2;
  o.style.transform=`translate(-50%,-50%) translate(${(x*ct-y*sn).toFixed(1)}px,${(x*sn+y*ct).toFixed(1)}px) scale(${s.toFixed(3)})`;
  o.style.zIndex=z>0?3:1;
  o.style.opacity=z>0?1:(.5+.35*(z+1)).toFixed(2);
 });
}
function turn(now){
 const dt=Math.min(50,now-last);
 last=now;
 if(!held) ang+=dt*.00028;
 place();
 requestAnimationFrame(turn);
}
place();
if(!calm) requestAnimationFrame(turn);
addEventListener('resize',place);
stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') held=true});
stage.addEventListener('pointerleave',()=>{held=false});
orbs.forEach(o=>o.addEventListener('click',()=>{
 const row=$(`[data-row="${o.dataset.p}"]`);
 row.open=true;
 row.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'});
}));
}
