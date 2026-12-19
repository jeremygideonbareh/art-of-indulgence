const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
let still=root.classList.contains('still');
const all=new Map(catalog.flatMap(s=>s.items.map(i=>[i.id,i])));
const groups=[
 ['Coffee',['11711105']],['Desserts',['1936385','11720563','11712682','6107611','1888907']],
 ['Breakfast',['11707109']],['Small plates',['2108213','10533253','11711072']],
 ['Mains',['11706887']],['Drinks',['1888912','11713894']],['Gift boxes',['11296797']]
];
const headings={'1936385':'Brownies & cookies','6107611':'Kunafa & mini cookies','11296797':'Gift boxes','1888907':'Ice cream','10533253':'Fries & rings','11711072':'Loaded fries & sides','11720563':'House baked','11712682':'Signature desserts'};
const money=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});
const title=i=>i.name.replace(/\s*[\[(].*$/,'').replace(/\bAoi\b/,'AOI').replace(/\bNyc\b/,'NYC');
const sizeOf=i=>i.name.match(/[\[(](.*?)[\])]/)?.[1]?.trim().replace(/Ml/g,'ml').replace(/Grams/g,'g')||'';
const tag=i=>[({egg:'Egg',veg:'Veg',nonveg:'Non-veg'})[i.diet],sizeOf(i),i.groups?'Customisable':''].filter(Boolean).join(' · ');
const tidy=s=>s.replace('can??',"can’t").replace(/\s*\?{2,}.*$/,'');
function el(type,cls='',text=''){
 const node=document.createElement(type);
 if(cls)node.className=cls;
 node.textContent=text;
 return node;
}
function button(cls,label,action){
 const b=el('button',cls,label);b.type='button';b.onclick=action;return b;
}
function photo(i){
 const image=new Image();image.alt='';image.loading='lazy';image.src=i.photo;return image;
}
const basket=$('#basket'),details=$('#details'),dish=$('#dish'),search=$('#query');
const storage='aoi-cart-v1';
let cart=[];
const groupsOf=i=>i.groups||[];
const selected=line=>line.picks.flatMap((ids,g)=>ids.map(j=>groupsOf(all.get(line.id))[g].choices[j]));
const unit=line=>all.get(line.id).priceINR+selected(line).reduce((n,option)=>n+option.price,0);
const price=line=>unit(line)*line.qty;
const subtotal=()=>cart.reduce((sum,line)=>sum+price(line),0);
function valid(line){
 if(!line||!all.has(line.id)||!Number.isSafeInteger(line.qty)||line.qty<1||line.qty>99||!Array.isArray(line.picks))return false;
 const opts=groupsOf(all.get(line.id));
 return line.picks.length===opts.length&&line.picks.every((ids,n)=>Array.isArray(ids)&&ids.length<=opts[n].max&&(!opts[n].required||ids.length===1)&&new Set(ids).size===ids.length&&ids.every(id=>Number.isInteger(id)&&opts[n].choices[id]));
}
function restore(){
 try{const saved=JSON.parse(localStorage.getItem(storage)||'[]');cart=Array.isArray(saved)?saved.filter(valid):[]}catch{}
}
function sync(save=true){
 if(save)try{localStorage.setItem(storage,JSON.stringify(cart))}catch{}
 const count=cart.reduce((sum,l)=>sum+l.qty,0);
 $('#count').textContent=count;
 $('#cartSum').textContent=count?money(subtotal()):'';
 for(const b of $$('.quick')){
  const n=cart.reduce((sum,l)=>sum+(l.id===b.dataset.id?l.qty:0),0);
  b.textContent=n?n+' in cart':'Add +';
  b.classList.toggle('filled',n>0);
  b.setAttribute('aria-label',(n?'Review '+n+' in cart, ':'Add ')+all.get(b.dataset.id).name);
 }
 if(basket.open)renderCart();
}
function announce(text){$('.sr').textContent=text}
function show(panel){
 if(!panel.open)panel.showModal();
 if(!still)gsap.fromTo(panel,{xPercent:100},{xPercent:0,duration:.48,ease:'power4.out',overwrite:true});
}
for(const dlg of [dish,basket]){
 dlg.querySelector('.close').onclick=()=>dlg.close();
 dlg.addEventListener('click',e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dlg.close()});
}
function step(value,min,change){
 const wrap=el('div','step'),number=el('b','',value);
 const down=button('','−',()=>set(value-1)),up=button('','+',()=>set(value+1));
 down.setAttribute('aria-label','Decrease quantity');up.setAttribute('aria-label','Increase quantity');
 function set(n){value=n;number.textContent=n;down.disabled=n<=min;up.disabled=n>=99;change(n)}
 down.disabled=value<=min;up.disabled=value>=99;
 wrap.append(down,number,up);
 return wrap;
}
function saveLine(line,index=-1){
 if(!valid(line))return;
 const next=cart.filter((_,i)=>i!==index);
 const match=next.find(l=>l.id===line.id&&JSON.stringify(l.picks)===JSON.stringify(line.picks));
 if(match)match.qty=Math.min(99,match.qty+line.qty);else next.push(line);
 cart=next;sync();
 announce(title(all.get(line.id))+' in cart');
 if(!still)gsap.fromTo('.bag',{scale:1.16},{scale:1,duration:.45,ease:'back.out',overwrite:true});
}
function configure(item,index=-1){
 const line=index<0?{id:item.id,qty:1,picks:groupsOf(item).map(g=>g.required?[0]:[])}:structuredClone(cart[index]);
 details.replaceChildren();
 if(item.photo){const img=photo(item);img.loading='eager';details.append(img)}
 const content=el('div','inside'),heading=el('h2','',title(item));
 heading.id='dishTitle';content.append(heading,el('p','tag',tag(item)+' · '+money(item.priceINR)));
 if(item.description)content.append(el('p','',tidy(item.description)));
 const add=$('#add');
 function update(){add.textContent=(index<0?'Add · ':'Update · ')+money(price(line))}
 groupsOf(item).forEach((group,g)=>{
  const field=el('fieldset');field.append(el('legend','',group.name+(group.max>1?' · up to '+group.max:'')));
  group.choices.forEach((opt,j)=>{
   const label=el('label'),input=el('input');
   input.type=group.required?'radio':'checkbox';input.name='group-'+g;input.checked=line.picks[g].includes(j);
   input.onchange=()=>{
    let ids=line.picks[g];
    if(input.checked&&group.max===1)ids=[];
    if(input.checked&&ids.length===group.max){input.checked=false;return}
    line.picks[g]=input.checked?[...ids,j].sort((a,b)=>a-b):ids.filter(k=>k!==j);
    field.querySelectorAll('input').forEach((ctrl,k)=>{ctrl.checked=line.picks[g].includes(k);ctrl.disabled=group.max>1&&!ctrl.checked&&line.picks[g].length===group.max});
    update();
   };
   label.append(input,document.createTextNode(opt.label),el('span','',opt.price?'+'+money(opt.price):''));
   field.append(label);
  });
  content.append(field);
 });
 details.append(content);details.scrollTop=0;
 $('#quantity').replaceChildren(step(line.qty,1,n=>{line.qty=n;update()}));
 update();add.onclick=()=>{dish.close();saveLine(line,index)};
 show(dish);
}
function renderCart(){
 const lines=$('#lines');lines.replaceChildren();$('.checkout').hidden=!cart.length;
 $('#copy').textContent='Copy order list';
 if(!cart.length){lines.append(el('p','','Your cart is empty.'),button('full','Browse menu →',()=>basket.close()));return}
 cart.forEach((line,index)=>{
  const row=el('div','line'),text=el('div'),item=all.get(line.id);
  text.append(el('h3','',title(item)));
  const extra=[sizeOf(item),...selected(line).map(o=>o.label)].filter(Boolean).join(', ');
  if(extra)text.append(el('p','',extra));
  row.append(text,el('b','',money(price(line))),step(line.qty,0,n=>{
    const plus=n>line.qty;
    if(n)line.qty=n;else cart.splice(index,1);
    sync();
    const controls=$$('#lines .step')[Math.min(index,cart.length-1)];
    if(!controls)$('#lines button').focus();
    else (controls.querySelector(plus?'button:last-child:enabled':'button:first-child')||controls.firstChild).focus({preventScroll:true});
   }),button('edit','Edit',()=>configure(item,index)));
  lines.append(row);
 });
 $('.total b').textContent=money(subtotal());
}
function openCart(){renderCart();show(basket)}
$('.bag').onclick=openCart;
$('#copy').onclick=async()=>{
 const text=['Art of Indulgence · Kambipura',...cart.map(l=>l.qty+' × '+[all.get(l.id).name,...selected(l).map(o=>o.label)].join(' · ')+' — '+money(price(l))),'Café subtotal '+money(subtotal())].join('\n');
 try{await navigator.clipboard.writeText(text);$('#copy').textContent='Copied'}
 catch{let t=el('textarea');t.value=text;t.readOnly=true;$('#copy').after(t);t.select();t.onblur=()=>t.remove()}
};
window.addEventListener('storage',e=>{if(e.key===storage){dish.close();restore();sync(false)}});
let category='All',observer;
const results=$('.results'),rail=$('.railMenu');
function card(item){
 const row=el('article'),open=button('look','',()=>configure(item)),info=el('span','info');
 if(item.photo){const frame=el('span','pic');frame.append(photo(item));open.append(frame)}
 info.append(el('strong','',title(item)),el('span','tag',tag(item)));open.append(info);
 const quick=button('quick','Add +',()=>{
  if(cart.some(l=>l.id===item.id))return openCart();
  if(item.groups)return configure(item);
  saveLine({id:item.id,qty:1,picks:[]});
  if(!still){
   const box=quick.getBoundingClientRect(),dest=$('.bag').getBoundingClientRect();
   const dot=el('div','parcel','+');document.body.append(dot);
   gsap.fromTo(dot,{x:box.left+box.width/2,y:box.top},{x:dest.left+dest.width/2,y:dest.top+16,rotation:270,scale:.4,duration:.64,ease:'power2.inOut',onComplete:()=>dot.remove()});
  }
 });
 quick.dataset.id=item.id;
 row.append(open,el('span','cost',money(item.priceINR)),quick);
 return row;
}
function draw(){
 observer?.disconnect();results.replaceChildren();
 const query=search.value.trim().toLowerCase().replace(/\bnon[ -]?veg(?:etarian)?\b/g,'nonveg');
 const exact=[...all.values()].some(i=>title(i).toLowerCase()===query);
 const dietary=query.match(/(?:^|\s)(nonveg|veg(?:etarian)?)(?=\s|$)/);
 const diet= dietary ? (dietary[1]==='nonveg'?'nonveg':'veg') : (query==='egg'?'egg':null);
 const q=(dietary?query.replace(dietary[0],' '):query).trim().split(/\s+/);
 for(const [label,ids] of groups){
  if(category!=='All'&&category!==label)continue;
  for(const id of ids){
   const section=catalog.find(s=>s.id===id),heading=headings[id]||section.name;
   const hits=section.items.filter(i=>exact?title(i).toLowerCase()===query:(!diet||i.diet===diet)&&q.every(word=>[i.name,tag(i),heading,section.name,label].join(' ').toLowerCase().includes(word)));
   if(!hits.length)continue;
   const block=el('section','collection'),h=el('h2','',heading);
   h.append(el('small','',String(hits.length).padStart(2,'0')));block.append(h);
   if((label==='Breakfast'||label==='Mains')&&!query){
    const pic=new Image();
    pic.alt='';pic.className='menuPlate';pic.src='assets/plate-'+(label==='Breakfast'?1:0)+'.svg';
    h.append(pic);
   }
   for(const images of [true,false]){
    const items=hits.filter(i=>!!i.photo===images);if(!items.length)continue;
    const grid=el('div','grid'+(images?'':' rows'));items.forEach(i=>grid.append(card(i)));block.append(grid);
   }
   results.append(block);
  }
 }
 $('.empty').hidden=!!results.childElementCount;
 sync(false);
 for(const btn of $$('.railMenu button'))btn.setAttribute('aria-pressed',btn.textContent===category);
 if(!still){
  observer=new IntersectionObserver(entries=>{
   let k=0;
   for(const entry of entries)if(entry.isIntersecting){
    const node=entry.target;observer.unobserve(node);
    gsap.fromTo(node,{y:node.matches('h2')?28:40,opacity:0},{y:0,opacity:1,delay:Math.min(k++*.045,.18),duration:.63,ease:'power3.out',clearProps:'transform,opacity'});
    const pic=node.querySelector('img');if(pic?.classList.contains('menuPlate'))gsap.fromTo(pic,{rotation:-65},{rotation:0,duration:.88,ease:'power3.out'});else if(pic)gsap.fromTo(pic,{scale:1.16},{scale:1,duration:1.05,ease:'power3.out',clearProps:'transform'});
   }
  },{rootMargin:'0px 0px 32px'});
  $$('.collection h2,article').forEach(n=>observer.observe(n));
 }
 ScrollTrigger.refresh();
}
function change(name){
 category=name;search.value='';
 const pinned=scrollY>$('.mast').offsetHeight-$('header').offsetHeight-1;
 draw();
 if(pinned)scrollTo(0,$('.mast').offsetHeight-$('header').offsetHeight);
 const btn=$('.railMenu [aria-pressed=true]');
 rail.scrollTo({left:btn.offsetLeft-rail.offsetLeft-rail.clientWidth/2+btn.clientWidth/2,behavior:still?'instant':'smooth'});
}
for(const label of ['All',...groups.map(g=>g[0])])rail.append(button('',label,()=>change(label)));
$('#reset').onclick=()=>change('All');
search.oninput=()=>{category='All';rail.scrollLeft=0;draw();scrollTo(0,$('.mast').offsetHeight-$('header').offsetHeight)};
let animations;
function motion(){
 animations?.revert();
 $('#motion').setAttribute('aria-pressed',!still);
 if(still)return;
 animations=gsap.context(()=>{
  gsap.timeline({scrollTrigger:{trigger:'.mast',start:'top top',end:'bottom top',scrub:.28},defaults:{ease:'none'}})
  .to('.mast h1',{xPercent:-14,yPercent:43,scale:.69,rotation:-8},0)
  .to('#arrangement',{rotation:32,scale:1.32,yPercent:23},0);
  gsap.to('.cake',{rotation:14,yPercent:4,duration:3,repeat:-1,yoyo:true,ease:'sine.inOut'});
  gsap.to('.cup',{rotation:-10,yPercent:-5,duration:2.3,repeat:-1,yoyo:true,ease:'sine.inOut'});
 });
}
gsap.registerPlugin(ScrollTrigger);
restore();draw();motion();
$('#motion').onclick=()=>{
 still=!still;root.classList.toggle('still',still);
 try{localStorage.setItem('aoi-motion',still?'off':'on')}catch{}
 motion();draw();
};
const linkItem=all.get(new URLSearchParams(location.search).get('item'));
if(linkItem)configure(linkItem);
else if(!still){
 const intro=gsap.timeline();
 intro.set('.intro',{autoAlpha:1}).from('.intro svg',{scale:.64,rotation:-8,duration:.39,ease:'back.out(1.5)'})
  .to('.intro',{clipPath:'circle(0% at 50% 50%)',duration:.49,ease:'power3.inOut'},.22)
  .set('.intro',{autoAlpha:0})
  .from('.mast>div',{y:80,opacity:0,stagger:.08,duration:.8,ease:'power4.out'},.34);
 for(const type of ['keydown','pointerdown','wheel'])addEventListener(type,()=>intro.progress(1),{once:true,passive:true});
}
