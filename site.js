const root=document.documentElement, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const data=root.dataset, curtain=$('.curtain'), motion=$('#motion');

let intro,reveal,context,swap,still=root.classList.contains('still'),scrollAmount=0;
const focusScene=$('#c'), header=$('header'),selection=$('.selection'),photo=$('.tabletop'), stage=$('.stage');
const catalogItems=new Map(catalog.flatMap(s=>s.items.map(i=>[i.id,i])));
const get=id=>catalogItems.get('IT_'+id);
const coffee=get(1324209601),dessert=get(1266579924);
const dishes=[coffee,get(1324215899),dessert,get(1283944392)];
const nameOf=i=>i.name.replace(/\s*[\[(].*$/,'').replace('Basque - ','');
const money=i=>'₹'+i.priceINR;
const active=()=>data.dish==='coffee'?coffee:dessert;
const letters=$$('.mark use'), ring=$('.mark circle'), sub=$('.mark i');
function endIntro(){
  intro?.kill();reveal?.progress(1);gsap.set(curtain,{autoAlpha:0});
}
function startIntro(short=false){
  endIntro();if(still)return;
  const art=focusScene.querySelector('.arrival'),lines=focusScene.querySelectorAll('.kicker,h1 > span,.poster h1');
  const r=ring.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  const cover=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),size=r.width*8/42;

  const mask={radius:0};
  function open(){curtain.style.maskImage='radial-gradient(circle at '+x+'px '+y+'px,transparent '+mask.radius+'px,black '+(mask.radius+1)+'px)'}
  curtain.style.maskImage='none';
  intro=gsap.timeline({onComplete:()=>gsap.set(curtain,{autoAlpha:0})});
  intro.set(curtain,{autoAlpha:1}).fromTo(ring,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.52,ease:'power2.inOut'},0)
    .fromTo(letters,{scale:.05,transformOrigin:'50% 95%',opacity:0},{opacity:1,scale:1,duration:.45,stagger:.095,ease:'back.out(1.6)'},.16)
    .fromTo(sub,{y:12,opacity:0},{y:0,opacity:1,duration:.36},.36)
    .to(mask,{radius:size,duration:.15,onUpdate:open},.67)
    .to(mask,{radius:cover+2,duration:.67,ease:'power3.inOut',onUpdate:open},.82);
  reveal=gsap.timeline().fromTo(art,{scale:.63,rotation:-30,opacity:.5},{scale:1,rotation:0,opacity:1,duration:1.13,ease:'power3.out'},.94)
    .fromTo(lines,{y:43,opacity:0},{y:0,opacity:1,duration:.8,stagger:.065,ease:'power3.out'},1.02);
  if(short){intro.timeScale(2.9);reveal.timeScale(2.35)}
}

// The hero and arch use the same photograph so that the tabletop can appear
// around the cup without a dissolve between two different camera positions.
let progress=0,geometry,lastPick,altTween;
function preview(item){
 if(item===lastPick)return;
 lastPick=item;
 const alt=$('.alternate');
 altTween?.kill();
 for(const [n,b] of $$('#picks a').entries())b.classList.toggle('chosen',dishes[n]===item);
 if(item===active()){
  alt.replaceChildren();return;
 }
 const image=new Image();image.src=item.photo;image.alt='';
 alt.replaceChildren(image);
 if(!still)altTween=gsap.fromTo(image,{clipPath:'inset(100% 0 0)',scale:1.12},{clipPath:'inset(0% 0 0)',scale:1,duration:.56,ease:'power3.out'});
}
for(const item of dishes){
 const b=document.createElement('a'),cost=document.createElement('span');
 b.textContent=nameOf(item);cost.textContent=money(item)+' ↗';b.append(cost);
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(item)});
 b.href='menu.html?item='+item.id;b.onfocus=()=>preview(item);
 $('#picks').append(b);
}
function label(){
 const item=active();
 $('h1').textContent=item===coffee?'Coffee':'Dessert';
 $('.caption span').textContent=nameOf(item);
 $('.original').src=item.photo;
 lastPick=null;preview(item);
 $$('[data-show]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.show===data.dish));
}
function selectDish(dish){
 if(data.dish===dish||(!still&&progress>.16))return;
 endIntro();swap?.progress(1);
 const dir=dish==='coffee'?1:-1;
 const incoming=$(dir===1?'.cold':'.sweet'),outgoing=$(dir===1?'.sweet':'.cold');
 data.dish=dish;label();measure();paint(progress);
 if(still)return;
 // Keep the centering and tilt on the wrappers, animate only the cutouts.
 const outImage=outgoing.firstElementChild,inImage=incoming.firstElementChild;
 swap=gsap.timeline({onComplete:()=>{
  gsap.set([outgoing,incoming],{clearProps:'display,zIndex'});
  gsap.set([outImage,inImage],{clearProps:'opacity,transform'});
 }})
 .set(outgoing,{display:'grid',zIndex:1}).set(incoming,{zIndex:2})
 .to(outImage,{xPercent:-dir*23,rotation:-dir*25,scale:.62,opacity:0,duration:.43,ease:'power2.in'},0)
 .fromTo(inImage,{opacity:0,scale:.58,xPercent:dir*22,rotation:dir*32},
 {xPercent:0,scale:1,rotation:0,opacity:1,duration:.68,ease:'power3.out'},.2)
 .fromTo('.caption span',{opacity:0,y:12},{opacity:1,y:0,duration:.45},.19)
 .fromTo('h1',{opacity:0,y:24},{opacity:1,y:0,duration:.6,ease:'power3.out'},0);
}
function measure(){
 const viewport=$('.viewport').getBoundingClientRect(),rect=$('.target').getBoundingClientRect();
 const w=viewport.width,h=viewport.height;
 const width=active()===coffee?$('.cold').offsetWidth:$('.sweet').offsetWidth;
 const aspect=active()===coffee?858/600:713/600;
 geometry={w,h,width,aspect,x:rect.x,y:rect.y-viewport.y,tw:rect.width,th:rect.height,
 sx:stage.offsetLeft,sy:stage.offsetTop,angle:active()===coffee?10:9};
}
const mix=(a,b,t)=>a+(b-a)*t;
function step(p,a,b){const x=Math.min(1,Math.max(0,(p-a)/(b-a)));return x*x*(3-2*x)}
const poster=$('.poster'),controls=$('.controls'),tasting=$('.tasting'),lift=$('.lift');
function lean(x=0,y=0){
 stage.style.setProperty('--lean-x',x+'px');
 stage.style.setProperty('--lean-y',y+'px');
}
addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&!still&&progress<.01)
  lean((e.clientX/innerWidth-.5)*22,(e.clientY/innerHeight-.5)*16);
},{passive:true});
root.addEventListener('pointerleave',()=>lean());
function paint(p){
 if(progress<.01&&p>=.01)lean();
 progress=p;
 const {w,h,width,aspect,x,y,tw,th,sx,sy,angle}=geometry;
 const enter=step(p,0,.43),iris=step(p,.14,.405),arch=still?1:step(p,.45,.78);
 const release=step(p,.78,.89),exit=step(p,.02,.28);
 scrollAmount=still?1:Math.min(1,p*2.6);
 if(p>.17&&swap?.isActive())swap.progress(1);
 if(p<.75&&lastPick!==active())preview(active());
 const fullW=Math.max(w,Math.min(h*aspect,w*2.13));
 const size=mix(width,fullW,enter),cx=mix(sx,w/2,enter),cy=mix(sy,h/2,enter);
 const angleNow=angle*(1-enter);
 stage.style.transform=still?'':`translate3d(${cx-sx}px,${cy-sy}px,0) rotate(${angleNow-angle}deg) scale(${size/width})`;
 stage.style.visibility=(still||iris<.995)?'visible':'hidden';
 stage.style.pointerEvents=p>.16&&!still?'none':'auto';
 poster.style.transform=`translateY(${-42*exit}%) scale(${1-exit*.16})`;
 poster.style.opacity=1-exit;
 controls.style.opacity=1-step(p,0,.16);
 controls.inert=!still&&p>.12;
 selection.style.opacity=still?1:arch;
 selection.inert=!still&&(p<.86||$('#oven').getBoundingClientRect().top< -h*.08);
 tasting.style.transform=`translate3d(0,${still?0:50*(1-release)}px,0)`;
 tasting.style.opacity=still?1:release;
 const pw=mix(size,tw,arch),ph=mix(size/aspect,th,arch);
 const left=mix(cx-size/2,x,arch),top=mix(cy-size/aspect/2,y,arch);
 Object.assign(photo.style,{visibility:still||iris>0?'visible':'hidden',
 width:pw+'px',height:ph+'px',transform:`translate3d(${left}px,${top}px,0) rotate(${angleNow*(1-arch)}deg)`,
 clipPath:iris<1&&!still?`circle(${iris*75}% at 50% 50%)`:'none',
 borderRadius:`${arch*50}% ${arch*50}% 0 0 / ${arch*42}% ${arch*42}% 0 0`});
}
function headerTone(){
 const oven=$('#oven').getBoundingClientRect(),threshold=header.offsetHeight+header.offsetTop;
 const dark=(still?oven.top<threshold:oven.top<-geometry.h*.61)&&oven.bottom>threshold;
 const overPhoto=!still&&geometry.w/geometry.h>1.1&&active()===coffee&&progress>.34&&progress<.58;
 header.classList.toggle('over',overPhoto||dark);
 header.classList.toggle('solid',!overPhoto&&!dark&&scrollY>innerHeight*.18);
}

const desserts=[dessert,get(1283944392),get(1314025734)];
const headings=['Brownies','Kunafa','Cookies'];
const plates=desserts.map((item,i)=>{
 const plate=document.createElement('button'),img=new Image();
 plate.type='button';
 plate.setAttribute('aria-label','Show '+nameOf(item));
 plate.onclick=()=>{if(i===flavour)location.assign($('#flavourLink').href);else serve((i-flavour+4)%3-1)};
 img.src=item.photo;img.alt=nameOf(item);
 plate.className=['whole','pistachio','tub'][i];
 plate.append(img);$('.plates').append(plate);return plate;
});
let flavour=0;
function serve(delta=0){
 flavour=(flavour+delta+3)%3;
 const item=desserts[flavour];
 $('.tray').dataset.index=flavour;
 const heading=$('.tray h2');
 heading.textContent=headings[flavour];
 $('#flavourLink').href='menu.html?item='+item.id;
 if(delta&&!still){
  gsap.fromTo(heading,{yPercent:30,rotation:delta*5,clipPath:'inset(0 0 98% 0)'},{yPercent:0,rotation:0,clipPath:'inset(0 0 0% 0)',duration:.65,ease:'power3.out',overwrite:true});
 }
 $('#flavour').textContent=flavour===2?'Korean Mini Cookies':nameOf(item);$('#price').textContent=money(item);
 const portrait=innerWidth<innerHeight*.9;
 plates.forEach((plate,i)=>{
  const side=(i-flavour+4)%3-1;
  const x=side*innerWidth*(portrait ? .69 : .437);
  const to={x,yPercent:side?5:0,rotation:side*22-6,scale:side ? .67 : .92,opacity:side ? .75 : 1};
  const wrapped=delta&&side===delta;
  gsap.killTweensOf(plate);
  plate.style.zIndex=side?'0':'1';
  plate.setAttribute('aria-pressed',side===0);
  plate.setAttribute('aria-label',(side?'Show ':'Order ')+nameOf(desserts[i]));
  if(!delta||still)gsap.set(plate,to);
  else{
   if(wrapped)gsap.set(plate,{x:x*1.6,rotation:side*70,opacity:0});
   gsap.to(plate,{...to,duration:.77,ease:'power3.inOut'});
  }
 });
 if(delta&&!still)gsap.fromTo('#flavourLink',{opacity:0,y:10},{opacity:1,y:0,duration:.45,overwrite:true});
}
$('#prev').onclick=()=>serve(-1);$('#next').onclick=()=>serve(1);
function swipe(el,callback){
 let start=null;
 el.onpointerdown=e=>{
  if(e.isPrimary&&e.button===0)start={id:e.pointerId,x:e.clientX,y:e.clientY};
 };
 el.onpointermove=e=>{
  if(start?.id!==e.pointerId||!(e.buttons&1))return;
  // Preserve the plate as the click target until the gesture is a drag.
  if(Math.abs(e.clientX-start.x)>10&&!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);
 };
 el.onpointerup=e=>{
  if(start?.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
  if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3)callback(dx<0?1:-1);
 };
 el.onpointercancel=()=>start=null;
}
swipe(stage,()=>selectDish(data.dish==='coffee'?'dessert':'coffee'));
swipe($('.plates'),serve);
$$('[data-show]').forEach(b=>b.onclick=()=>selectDish(b.dataset.show));
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape')endIntro();
 if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
 const r=$('.tray').getBoundingClientRect();
 if(r.top<innerHeight*.5&&r.bottom>innerHeight*.5)serve(e.key==='ArrowRight'?1:-1);
 else if(scrollY<innerHeight*.23)selectDish(data.dish==='coffee'?'dessert':'coffee');
});
for(const name of ['wheel','touchstart','pointerdown','keydown'])addEventListener(name,()=>{if(intro?.isActive())endIntro()},{passive:true,capture:true});
window.aoiState=()=>({still,scrollAmount,dish:data.dish,paused:document.hidden});
function setup(){
 lean();
 context?.revert();motion.setAttribute('aria-pressed',!still);motion.title=still?'Enable motion':'Turn motion off';
 measure();serve();paint(0);
 context=gsap.context(()=>{

 $('#oven').inert=!still;
 if(still)return;
 const drive={value:0};
 gsap.timeline({scrollTrigger:{trigger:'#kitchen',start:'top bottom',end:'top 6%',scrub:.32}})
  .from('.dinner',{rotation:-86,xPercent:52,scale:.72,duration:1},0)
  .from('.linen',{xPercent:84,rotation:22,duration:1},0)
  .from('.courseIntro,.courseList',{xPercent:-20,stagger:.1,duration:.77},0);
 gsap.to('.dinner',{yPercent:-7,ease:'none',scrollTrigger:{trigger:'#kitchen',start:'top top',end:'bottom top',scrub:.35}});
 gsap.to(drive,{value:1,ease:'none',onUpdate:()=>{paint(drive.value);headerTone()},scrollTrigger:{
  trigger:'#reel',start:'top top',end:()=>'+='+2*$('.viewport').offsetHeight,scrub:.22,invalidateOnRefresh:true,onRefresh:()=>{measure();paint(drive.value)}
 }});
 gsap.to(lift,{y:6,duration:3.1,repeat:-1,yoyo:true,ease:'sine.inOut',scrollTrigger:{trigger:'#reel',start:'top top',end:'15% top',toggleActions:'play pause resume pause'}});
 const tray=$('.tray'),oven=$('#oven');
 let lastBeat=0;
 const timeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
  trigger:oven,start:'top top',end:'bottom bottom',scrub:.32,
  onUpdate:self=>{
    const beat=self.progress>.76?2:self.progress>.5?1:0;
    if(beat!==lastBeat){lastBeat=beat;if(flavour!==beat)serve((beat-flavour+4)%3-1)}
    oven.inert=self.progress<.26;
    selection.inert=self.progress>.025||progress<.86;
  }
 }});
 timeline.fromTo(tray,{clipPath:'circle(0% at 72% 53%)'},{clipPath:'circle(120% at 50% 50%)',duration:.25},.055)
 .fromTo('.tasting>*',{y:0,opacity:1},{y:-25,opacity:0,duration:.055},0)
 .fromTo('.tabletop',{opacity:1},{opacity:0,duration:.065},0)
 .fromTo('.plates',{scale:2.65,rotation:-67,yPercent:20},{scale:1,rotation:4,yPercent:0,duration:.32},0)
 .fromTo('.tray h2',{scale:.58},{scale:1,duration:.2},.1)
 .fromTo('.serving',{opacity:0,y:56},{opacity:1,y:0,duration:.08},.21)
 .to('.plates',{rotation:-6,scale:1.06,duration:.20},.32)
 .to('.plates',{rotation:6,scale:.97,duration:.22},.52)
 .to('.plates',{rotation:-4,scale:1.05,duration:.26},.74)
 .to('.orbit',{rotation:260,scale:1.17,duration:1},0);
 gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#kitchen',start:'top bottom',end:'top top',scrub:.25}})
  .fromTo('.tray',{borderRadius:'0 0 0% 0%'},{borderRadius:'0 0 48% 48%',duration:1},0)
  .fromTo('.plates img',{rotation:0},{rotation:69,yPercent:28,duration:.84},0);
 });
 ScrollTrigger.refresh();headerTone();
}
function home(){window.scrollTo(0,0);startIntro()}
$('.brand').onclick=$('#home').onclick=home;
motion.onclick=()=>{
 endIntro();swap?.progress(1);
 flip?.progress(1);
 const anchors=[$('#visit'),$('#kitchen'),$('#oven'),selection];
 const anchor=anchors.find(el=>el.getBoundingClientRect().top<innerHeight*.42&&(el!==selection||still||progress>.57));
 let offset=anchor?.getBoundingClientRect().top||0;
 if(anchor===$('#oven'))offset=still?-innerHeight*(1.2+flavour*.75):0;
 still=!still;root.classList.toggle('still',still);
 try{localStorage.setItem('aoi-motion',still?'off':'on')}catch{}
 setup();
 if(anchor===selection)scrollTo(0,still?selection.offsetTop:2*$('.viewport').offsetHeight);
 else if(anchor)scrollBy(0,anchor.getBoundingClientRect().top-offset);
 else scrollTo(0,0);
 ScrollTrigger.update();headerTone();
};
addEventListener('scroll',headerTone,{passive:true});
addEventListener('resize',()=>{measure();paint(progress);serve();headerTone()});
history.scrollRestoration='manual';
gsap.registerPlugin(ScrollTrigger);



const specials=[
 [1324145040,1324145038,1324145039,1324145042],
 [1324224613,1324185943,1324188686,1324224612],
 [1324197484,1324195154,1324145436,1324196165]
];
const courses=$$('.courses button'),artwork=$$('.dinner img');
let course=0,flip;
function setCourse(n,animate=true){
 flip?.progress(1);
 const old=course;
 course=(n+courses.length)%courses.length;
 const plate=artwork[course],list=$('.courseList'),heading=$('#courseTitle');
 $('#kitchen').dataset.course=course;
 heading.textContent=courses[course].textContent;
 courses.forEach((b,i)=>b.setAttribute('aria-pressed',i===course));
 list.replaceChildren(...specials[course].map(id=>{
  const item=get(id),a=document.createElement('a'),price=document.createElement('span');
  a.href='menu.html?item='+item.id;
  a.textContent=nameOf(item);price.textContent=money(item)+' ↗';a.append(price);return a;
 }));
 plate.hidden=false;
 if(!animate||still||old===course){artwork.forEach((p,i)=>p.hidden=i!==course);return}
 const dir=(old+1)%3===course?1:-1;
 flip=gsap.timeline({onComplete:()=>{artwork[old].hidden=true;gsap.set(artwork,{clearProps:'transform,opacity'})}});
 flip.to(artwork[old],{xPercent:-16*dir,rotation:-55*dir,scale:.76,opacity:0,duration:.33,ease:'power2.in'},0)
  .fromTo(plate,{rotation:100*dir,xPercent:53*dir,scale:.71,opacity:0},{rotation:0,xPercent:0,opacity:1,scale:1,duration:.78,ease:'power3.out'},.16)
  .fromTo(heading,{clipPath:'inset(100% 0 0)',y:25},{clipPath:'inset(0% 0 0)',y:0,duration:.48,ease:'power3.out'},.04)
  .from(list.children,{opacity:0,y:13,stagger:.045,duration:.36},.12);
}
courses.forEach((b,i)=>b.onclick=()=>{if(i!==course)setCourse(i)});
$('.courses').onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();e.stopPropagation();setCourse(course+(e.key==='ArrowRight'?1:-1));courses[course].focus();
};
swipe($('.dinner'),delta=>setCourse(course+delta));
setCourse(0,false);

label();setup();startIntro();
