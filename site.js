const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// resume overlay
const cv=$('#resume');
$$('[data-resume]').forEach(b=>b.addEventListener('click',()=>cv.showModal()));
cv.addEventListener('click',e=>{if(e.target===cv||e.target.closest('[data-close]')) cv.close()});

// the address is joined here so it isn't in the html for scrapers
const em=$('#em'), addr=em.dataset.u+'@'+em.dataset.h;
em.href='mailto:'+addr;
em.textContent=addr;
