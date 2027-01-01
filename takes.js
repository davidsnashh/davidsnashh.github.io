{
const heat=$('#heat'), pic=$('#soc-i'), items=$$('#tks li');
function setHeat(){
 const h=+heat.value;
 const t=(h-1)/9;
 pic.style.filter=`grayscale(${1-t}) saturate(${1+t*.35}) brightness(${1+t*.15})`;
 items.forEach((li,k)=>{
  const n=k+1, lock=n>h;
  li.classList.toggle('lock',lock);
  li.firstElementChild.setAttribute('aria-hidden',lock);
  li.lastElementChild.textContent=lock?`turn it up to ${n}`:`${n}/10`;
 });
}
heat.addEventListener('input',setHeat);
setHeat();
}
