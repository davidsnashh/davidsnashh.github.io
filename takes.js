{
const heat=$('#heat'), pic=$('#soc-i'), items=$$('#tks li');
function setHeat(){
 const h=+heat.value;
 pic.style.transform=`scale(${1+(h-1)*.08})`;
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
