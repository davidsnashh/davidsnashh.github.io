{
const FIGHTS=3, LENGTH=60, BANK=5000;
// name, biggest bet, cut, seconds between updates. the big books move first
const BOOKS=[['Northgate',2000,.04,.8],['Pier Nine',1500,.044,1.5],['Halfmoon',1000,.048,6],['Lucky Ox',700,.053,8],['Old Mill',500,.058,10]];
const rowsEl=$('#g-rows'), slip=$('#g-slip'), stakeEl=$('#g-stake'), msg=$('#g-msg');
const go=$('#g-go'), place=$('#g-place'), skip=$('#g-skip');
const money=n=>(n<0?'−$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
const signed=n=>Math.round(n)>0?'+'+money(n):money(n);
const odds=a=>a>0?'+'+a:'-'+-a;
const dec=a=>a>0?1+a/100:1+100/-a;
const prob=x=>1/(1+Math.exp(-x));
const american=q=>{const a=q>=.5?-100*q/(1-q):100*(1-q)/q, v=Math.round(a/5)*5;return Math.abs(v)<=100?100:v};

let rnd=Math.random, live=false, fight=0, bank=BANK, locked=0, left=0, line=0, jump=0, books=[], bets=[], sel=null, busy=false;

// a new random seed every time you press start
function reseed(){
 let s=crypto.getRandomValues(new Uint32Array(1))[0];
 $('#g-seed').textContent='seed '+s.toString(16).padStart(8,'0')+'.';
 rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
}
const between=(a,b)=>a+(b-a)*rnd();
const bell=()=>between(-1,1)+between(-1,1);

rowsEl.innerHTML=BOOKS.map((b,i)=>`<tr><th scope="row">${b[0]}</th><td></td><td><button type="button" data-i="${i}" data-s="r"></button></td><td><button type="button" data-i="${i}" data-s="b"></button></td></tr>`).join('');
const cells=[...rowsEl.querySelectorAll('button')], limits=[...rowsEl.querySelectorAll('td:nth-child(2)')];

function quote(b){
 const p=Math.min(.9,Math.max(.1,prob(line)+bell()*.003));
 b.r=american(Math.min(.95,p+b.cut/2));
 b.b=american(Math.min(.95,1-p+b.cut/2));
}
function deal(){
 line=between(-.9,.9);
 jump=between(3,6);
 left=LENGTH;
 bets=[];sel=null;busy=false;
 books=BOOKS.map(([name,max,cut,lag])=>({name,max,cut:cut*between(.85,1.15),lag:lag*between(.8,1.2),next:rnd()*lag,r:0,b:0,used:{r:0,b:0}}));
 books.forEach(quote);
}
function step(dt){
 left-=dt;
 line+=bell()*.015*Math.sqrt(dt);
 jump-=dt;
 if(jump<=0){line+=(rnd()<.5?-1:1)*between(.14,.34);line=Math.max(-1.7,Math.min(1.7,line));jump=between(9,15)}
 books.forEach(b=>{b.next-=dt;if(b.next<=0){quote(b);b.next=b.lag*between(.8,1.2)}});
}
const spent=()=>bets.reduce((t,b)=>t+b.stake,0);
const pays=s=>bets.reduce((t,b)=>t+(b.side===s?b.stake*dec(b.odds):0),0);
const room=()=>sel?Math.max(0,Math.floor(Math.min(books[sel.i].max-books[sel.i].used[sel.s],bank-spent()))):0;
const stake=()=>Math.min(room(),parseInt(stakeEl.value.replace(/\D/g,''),10)||0);
// the stake that makes both results pay the same
function balance(){
 const other=sel.s==='r'?'b':'r', gap=pays(other)-pays(sel.s);
 return gap>0?Math.min(room(),Math.round(gap/dec(books[sel.i][sel.s]))):0;
}
function paint(){
 const best={r:Math.max(...books.map(b=>dec(b.r))),b:Math.max(...books.map(b=>dec(b.b)))};
 cells.forEach(c=>{
  const b=books[c.dataset.i], a=b[c.dataset.s], was=+c.dataset.a||a;
  if(live&&a!==was){c.classList.remove('up','down');void c.offsetWidth;c.classList.add(dec(a)>dec(was)?'up':'down')}
  c.dataset.a=a;
  c.textContent=odds(a);
  c.disabled=!live||busy;
  c.classList.toggle('best',dec(a)===best[c.dataset.s]);
  c.setAttribute('aria-pressed',!!sel&&sel.i==c.dataset.i&&sel.s===c.dataset.s);
  c.setAttribute('aria-label',`${b.name}, ${c.dataset.s==='r'?'red':'blue'} ${odds(a)}`);
 });
 limits.forEach((l,i)=>{l.textContent=money(books[i].max)});
 const s=sel?stake():0, cost=spent()+s;
 [['r','#g-r'],['b','#g-b']].forEach(([k,id])=>{
  const n=pays(k)+(s&&sel.s===k?s*dec(books[sel.i][k]):0)-cost, el=$(id);
  el.textContent=signed(n);
  el.className=Math.round(n)>0?'win':Math.round(n)<0?'lose':'';
 });
 $('#g-rd').textContent=`fight ${Math.min(fight+1,FIGHTS)} of ${FIGHTS}`;
 $('#g-clk').textContent=live?`closes in ${Math.max(0,Math.ceil(left))}s`:'';
 $('#g-bank').textContent=`${money(bank-(live?spent():0))} to bet`;
 slip.hidden=!sel;
 place.hidden=!live||!sel;
 place.disabled=busy||!s;
 if(sel){
  const b=books[sel.i];
  $('#g-sel').textContent=`${sel.s==='r'?'red':'blue'} ${odds(b[sel.s])} at ${b.name}. ${s?`${money(s)} pays ${money(s*dec(b[sel.s]))}.`:room()?'':'you are at the limit here.'}`;
 }
}
function pick(c){
 sel={i:+c.dataset.i,s:c.dataset.s};
 stakeEl.value=balance()||Math.min(500,room());
 msg.textContent=bets.length?'these totals include the bet on your slip.':'';
 paint();
}
function bet(){
 const b=books[sel.i], side=sel.s, seen=b[side], amount=stake(), n=fight;
 if(!amount) return;
 busy=true;
 msg.textContent='placing…';
 paint();
 setTimeout(()=>{
  if(!live||fight!==n) return;
  busy=false;
  const now=b[side];
  if(dec(now)<dec(seen)) msg.textContent=`${b.name} moved the line to ${odds(now)} before your bet went in. place it again if you still want it.`;
  else{
   bets.push({side,odds:now,stake:amount});
   b.used[side]+=amount;
   sel=null;
   const lo=Math.min(pays('r'),pays('b'))-spent();
   msg.textContent=`bet in: ${money(amount)} on ${side==='r'?'red':'blue'} at ${odds(now)}. `+(lo>0?`you’ve locked in at least ${money(lo)}.`:pays(side==='r'?'b':'r')?'you can still lose on one side.':`now find ${side==='r'?'blue':'red'} at a good enough price.`);
  }
  paint();
 },600);
}
function settle(){
 live=false;busy=false;sel=null;
 const red=rnd()<prob(line), cost=spent(), net=pays(red?'r':'b')-cost, safe=Math.max(0,Math.min(pays('r'),pays('b'))-cost);
 bank+=net;locked+=safe;
 const who=red?'red wins. ':'blue wins. ';
 let text=who+(!bets.length?'you had no bets on it.':Math.round(safe)>0?`you made ${money(net)}, and ${money(Math.min(safe,net))} of it was locked in before the fight.`:Math.max(pays('r'),pays('b'))<=cost?`you lost ${money(-net)}. you had both sides, but paid too much for the pair.`:`you ${net<0?'lost':'made'} ${money(Math.abs(net))}. nothing was locked in, so that one was a gamble.`);
 paint();
 const last=fight===FIGHTS-1;
 if(last) text+=` final bankroll: ${money(bank)}, ${signed(bank-BANK)}. locked in: ${money(locked)}.`;
 msg.textContent=text;
 go.textContent=last?'play again':'next fight';
 go.hidden=false;skip.hidden=true;
}
function start(){
 if(go.textContent!=='next fight'){reseed();fight=0;bank=BANK;locked=0}
 else fight++;
 deal();
 live=true;
 go.hidden=true;skip.hidden=false;
 msg.textContent='tap any price to bet it. bold is the best price on each side.';
 cells.forEach(c=>{c.dataset.a='';c.classList.remove('up','down')});
 paint();
}
cells.forEach(c=>c.addEventListener('click',()=>pick(c)));
stakeEl.addEventListener('input',paint);
stakeEl.addEventListener('blur',()=>{if(sel){stakeEl.value=stake()||'';paint()}});
$('#g-bal').addEventListener('click',()=>{const n=balance();if(n) stakeEl.value=n;else msg.textContent='nothing to balance yet. bet one side first.';paint()});
$('#g-max').addEventListener('click',()=>{stakeEl.value=room();paint()});
place.addEventListener('click',bet);
skip.addEventListener('click',settle);
go.addEventListener('click',start);
// runs four times a second, and waits while the page is out of view
setInterval(()=>{
 if(!live||document.hidden||!rowsEl.offsetParent) return;
 step(.25);
 left<=0?settle():paint();
},250);
reseed();
deal();
paint();
}
