const $=s=>document.querySelector(s),track=$('.track'),world=$('.world'),stage=$('.stage'),gate=$('.gate'),
planes=[...document.querySelectorAll('.p')],hero=$('.hero'),hl=$('.hl'),bar=$('.bar i'),
rooms=[...document.querySelectorAll('.rooms button')];
const MAX=7700,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let tgt=0,cur=0,vel=0,mx=0,my=0,cx=0,cy=0,seg=-1,lastOn=-1;
const span=()=>Math.max(1,track.offsetHeight-innerHeight);
const read=()=>{tgt=cl(scrollY/span())*MAX};
addEventListener('scroll',read,{passive:true});addEventListener('resize',read);
const tilt=(x,y)=>{mx=x/innerWidth-.5;my=y/innerHeight-.5};
addEventListener('pointermove',e=>tilt(e.clientX,e.clientY),{passive:true});
addEventListener('touchmove',e=>tilt(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
rooms.forEach(b=>b.onclick=()=>scrollTo({top:b.dataset.c/MAX*span(),behavior:rm?'auto':'smooth'}));
const nav=$('.rooms');
nav.addEventListener('click',e=>{if(!nav.classList.contains('open')&&!matchMedia('(hover:hover)').matches){e.stopImmediatePropagation();e.preventDefault();nav.classList.add('open')}},true);
addEventListener('pointerdown',e=>{if(!nav.contains(e.target))nav.classList.remove('open')});
function show(p,z,end){
  const o=+(cl((z+1900)/700)*(end?1:cl((350-z)/500))).toFixed(2);
  if(p._o===o)return;p._o=o;p.style.opacity=o;p.style.visibility=o<.01?'hidden':'visible';
}
function frame(){
  if(rm){cur=tgt}else{ /* elastic spring: slight overshoot gives the stretchy feel */
    vel+=(tgt-cur)*.014;vel*=.86;cur+=vel;
  }
  cx+=(mx-cx)*.06;cy+=(my-cy)*.06;
  const warp=cl(Math.abs(vel)/45)*(rm?0:1);
  stage.style.perspective=(1000-warp*320)+'px';
  world.style.transform=`rotateX(${-cy*3}deg) rotateY(${cx*5}deg) translateZ(${cur}px)`;
  const s=Math.floor(cur/600)*600;
  if(s!==seg){seg=s;world.style.setProperty('--s',(-s)+'px')}
  const g=+ease(cl((cur-150)/700)).toFixed(3);
  if(gate._g!==g){gate._g=g;gate.style.setProperty('--o',g)}
  show(gate,cur-900,false);
  planes.forEach(p=>show(p,cur-p.dataset.d,p.hasAttribute('data-end')));
  hero.style.opacity=cl(1-cur/420).toFixed(2);
  hl.style.opacity=cl((cur-300)/300).toFixed(2);
  bar.style.transform=`scaleY(${cl(cur/MAX)})`;
  let on=0;rooms.forEach((b,i)=>{if(+b.dataset.c<=cur+200)on=i});
  if(on!==lastOn){lastOn=on;rooms.forEach((b,i)=>b.classList.toggle('on',i===on))}
  requestAnimationFrame(frame);
}
read();cur=tgt;frame();

/* modal + enquiry -> WhatsApp */
const enq=$('#enq'),OWNER='917906490335';
document.querySelectorAll('[data-open="enq"]').forEach(b=>b.onclick=()=>{enq.classList.add('on');$('#n').focus()});
$('#ec').onclick=()=>enq.classList.remove('on');
enq.addEventListener('click',e=>{if(e.target===enq)enq.classList.remove('on')});
addEventListener('keydown',e=>{if(e.key==='Escape'){enq.classList.remove('on');chat.classList.remove('on')}});
$('#f').onsubmit=e=>{
  e.preventDefault();
  const v=id=>$('#'+id).value.trim();
  const t=['Hello Point Interior,',`I am ${v('n')} and I would like to discuss: ${v('sv')}.`,
    v('ar')?`Property and area: ${v('ar')}.`:'',v('ms')?`Details: ${v('ms')}`:'',
    `Please call me on ${v('ph')}.`,'(Sent from the Point Interior website)'].filter(Boolean).join('\n');
  window.open(`https://wa.me/${OWNER}?text=${encodeURIComponent(t)}`,'_blank','noopener');
  enq.classList.remove('on');e.target.reset();
};

/* assistant */
const chat=$('#chat'),log=$('#log'),ci=$('#ci');let samp=null,busy=false;const hist=[];
try{window.claude&&claude.use('sample').then(s=>{samp=s}).catch(()=>{})}catch(_){}
$('#askb').onclick=()=>{chat.classList.toggle('on');ci.focus()};
$('#cx').onclick=()=>chat.classList.remove('on');
const SYS='You are the website assistant for Point Interior, an interior business in Pimpri Chinchwad 411057, Pune. Services: furniture and sliding wardrobes, modular kitchens, POP and false ceilings, paint, electrical work. Contact: +91 79064 90335 (call or WhatsApp), Instagram @point_interior_14. Never invent prices, timelines, offers or past projects. For quotes or visits, tell the visitor to use the Enquire button or call. Reply in the visitor\'s language (English, Hindi or Marathi) in under 60 words.';
function add(c,t){const d=document.createElement('div');d.className='m '+c;d.textContent=t;log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
async function send(){
  const q=ci.value.trim();if(!q||busy)return;ci.value='';add('u',q);hist.push('Visitor: '+q);
  const b=add('a','...');busy=true;
  try{
    if(!samp)throw 0;
    const r=await samp(SYS+'\n\nConversation:\n'+hist.slice(-8).join('\n')+'\nAssistant:',{cache:false,onText:({text})=>{b.textContent=text;log.scrollTop=log.scrollHeight}});
    b.textContent=r.text;hist.push('Assistant: '+r.text);
  }catch(_){b.textContent='I cannot answer here right now. Please call or WhatsApp +91 79064 90335, or use the Enquire button.'}
  busy=false;
}
$('#cs').onclick=send;ci.addEventListener('keydown',e=>{if(e.key==='Enter')send()});
