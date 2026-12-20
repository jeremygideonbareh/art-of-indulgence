const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const catalogItems=new Map(catalog.flatMap(s=>s.items.map(i=>[i.id,i])));
const get=id=>catalogItems.get('IT_'+id);
const coffee=get(1324209601),dessert=get(1266579924);
const nameOf=i=>i.name.replace(/\s*[\[(].*$/,'').replace('Basque - ','');
const money=i=>'₹'+i.priceINR;
const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>';
const mix=(a,b,t)=>a+(b-a)*t;
function step(p,a,b){
 const x=Math.min(1,Math.max(0,(p-a)/(b-a)));return x*x*(3-2*x);
}
const curtain=$('.curtain'),motion=$('#motion'),header=$('header'),viewport=$('.viewport');
let still=root.classList.contains('still'),intro,context,smooth,beat=0,flavour=0,portrait;
const scene={w:0,h:0,progress:0,enter:1,sweet:0,still};
window.aoiState=()=>scene;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});
const drive=t=>smooth?.raf(t*1000);
function go(y){
 if(smooth)smooth.scrollTo(y,{immediate:true});
 else scrollTo(0,y);
 ScrollTrigger.update();
}
function startIntro(short=false){
 intro?.progress(1);
 if(still)return;
 const ring=$('.mark circle');
 intro=gsap.timeline({onComplete:()=>gsap.set(curtain,{autoAlpha:0})})
  .set(curtain,{autoAlpha:1,clipPath:'circle(76vmax at 50% 50%)'})
  .fromTo(ring,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.38,ease:'power2.inOut'},0)
  .fromTo('.mark use',{scale:.05,transformOrigin:'50% 95%'},{scale:1,duration:.36,stagger:.07,ease:'back.out(1.6)'},.08)
  .fromTo('.mark i',{y:12,opacity:0},{y:0,opacity:1,duration:.27},.21)
  .to('.mark',{scale:.6,opacity:0,duration:.34,clearProps:'transform,opacity'},.48)
  .to(curtain,{clipPath:'circle(0vmax at 50% 50%)',duration:.58,ease:'power3.inOut'},.45)
  .fromTo(scene,{enter:0},{enter:1,duration:.95,ease:'power3.out',onUpdate:paint},.57)
  .fromTo('.kicker,h1',{y:48,opacity:0},{y:0,opacity:1,stagger:.07,duration:.7,ease:'power3.out'},.61);
 if(short)intro.timeScale(1.7);
}
for(const ev of ['wheel','touchstart','keydown','pointerdown'])addEventListener(ev,()=>{
 if(intro?.isActive())intro.progress(1);
},{passive:true,capture:true});
for(const item of [coffee,dessert]){
 const a=document.createElement('a');
 a.href='menu.html?item='+item.id;
 a.textContent=nameOf(item);
 const price=document.createElement('span');
 price.innerHTML=money(item)+arrow;
 a.append(price);$('#picks').append(a);
}
const choices=$$('[data-show]');
function selectDish(dish){
 const sweet=dish==='dessert',item=sweet?dessert:coffee;
 if(root.dataset.dish===dish)return;
 root.dataset.dish=dish;
 choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.show===dish));
 $('h1').textContent=sweet?'Dessert':'Coffee';
 $('.caption span').textContent=nameOf(item);
 $('.caption').href='menu.html?item='+item.id;
 gsap.to(scene,{sweet:+sweet,duration:still?0:.69,ease:'power2.inOut',overwrite:'auto',onUpdate:paint});
 if(!still)gsap.fromTo('h1',{y:20,opacity:.2},{y:0,opacity:1,duration:.5,overwrite:true});
}
choices.forEach(b=>b.onclick=()=>selectDish(b.dataset.show));

// The first gallery plate occupies exactly the final position of the pairing.
const menu=[
 [1266579924,'Brownies','whole','#4c2119'],
 [1324224613,'Toast','toast','#304732','assets/plate-1.svg'],
 [1283944392,'Kunafa','pistachio','#4c4024'],
 [1314025734,'Cookies','tub','#642831',null,'Korean Mini Cookies'],
 [1324197484,'Platter','platter','#273e36','assets/plate-2.svg']
];
const tray=$('.tray'),gallery=$('#oven'),plates=$('.plates'),orbit=$('.orbit');
const dishes=menu.map(([id,title,style,tone,src,label],i)=>{
 const item=get(id),pic=new Image(),plate=document.createElement('button'),dot=document.createElement('button');
 pic.src=src||item.photo;pic.alt='';
 plate.className=style;plate.append(pic);
 label=label||nameOf(item);
 plate.onclick=()=>i===flavour?location.assign($('#flavourLink').href):serve(i);
 dot.setAttribute('aria-label','Show '+label);dot.onclick=()=>serve(i);
 plates.append(plate);$('.steps').append(dot);
 return {item,plate,dot,tone,title,label};
});
const count=dishes.length;
function serve(n,animate=true){
 n=(n+count)%count;
 const dir=(n-flavour+count)%count>count/2?-1:1;
 flavour=n;
 const {title,item,tone,label}=dishes[n];
 tray.style.setProperty('--tone',tone);
 $('.tray h2').textContent=title;
 $('#flavourLink').href='menu.html?item='+item.id;
 $('#flavour').textContent=label;$('#price').innerHTML=money(item)+arrow;
 if(animate&&!still)gsap.fromTo('.tray h2,#flavourLink',{yPercent:15,opacity:.25},{yPercent:0,opacity:1,stagger:.035,duration:.44,overwrite:true});
 dishes.forEach(({plate,dot,label},i)=>{
  const side=(i-n+count+2)%count-2;
  const hidden=Math.abs(side)>1||portrait&&side!==0;
  const to={x:side*scene.w*(portrait?.92:.354),rotation:side*24,scale:side?.51:1,opacity:hidden?0:side?.78:1};
  plate.style.zIndex=side?'0':'1';
  plate.inert=hidden;plate.setAttribute('aria-label',(side?'Show ':'Order ')+label);
  dot.setAttribute('aria-pressed',!side);
  gsap.killTweensOf(plate);
  if(!animate||still)gsap.set(plate,to);
  else{
   if(side===dir)gsap.set(plate,{x:side*scene.w*.65,opacity:0});
   gsap.to(plate,{...to,duration:.61,ease:'power3.inOut'});
  }
 });
}
$('#prev').onclick=()=>serve(flavour-1);$('#next').onclick=()=>serve(flavour+1);

const hero=$('#c'),poster=$('.poster'),controls=$('.controls'),pair=$('#pair'),cloth=$('.cloth'),words=$('.pairText');
const cup=$('.stage'),cake=$('.brownie'),heading=$('.tray h2'),serving=$('.serving'),steps=$('.steps');
let plateWidth,stageWidth;
function measure(){
 scene.w=viewport.clientWidth;scene.h=hero.clientHeight;
 portrait=matchMedia('(max-aspect-ratio:9/10),(max-width:700px) and (orientation:portrait)').matches;
 stageWidth=cup.offsetWidth;plateWidth=dishes[0].plate.offsetWidth;
 serve(flavour,false);
}
function place(el,x,y,size,angle){
 el.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg) scale('+size/stageWidth+')';
}
function paint(){
 const {progress:p,w,h,sweet,enter}=scene;
 const a=step(p,0,1),b=step(p,1.18,2.15),exit=step(p,0,.49);
 const sweep=Math.sin(Math.PI*a),small=portrait&&h<=690;
 const heroY=portrait?.535:.595,heroSize=portrait?Math.min(w*.88,h*.435):Math.min(w*.47,h*.565);
 const pairSize=portrait?Math.min(w*.65,h*(small?.32:.36)):Math.min(w*.41,h*.62);
 const cakeSize=portrait?Math.min(w*.55,h*.31):Math.min(w*.32,h*.51);
 const x=w*mix(.5+sweet*.72,portrait?.32:.65,a)+w*b*.55;
 const y=h*(mix(heroY,portrait?.502:h<580?.503:.452,a)-sweep*(portrait?.012:.044)-b*.37);
 const size=mix(heroSize*(1-.45*sweet),pairSize,a)*(1+.22*sweep)*(1-.65*b)*(.6+enter*.4);
 const angle=mix(9,portrait?-9:-7,a)-sweep*10+23*b+sweet*17*(1-a);
 Object.assign(scene,{x,y,size,angle,turn:a});
 if(!scene.w)return;
 place(cup,x,y,size,angle-9);
 cup.style.left=cake.style.left='0px';cup.style.top=cake.style.top='0px';
 const cx=w*mix(mix(.5+(1-sweet)*.82,portrait?.67:.805,a),.5,b);
 const cy=h*mix(mix(heroY,portrait?.558:.665,a),portrait?.53:.56,b);
 const width=mix(mix(heroSize*(portrait?.92:1),cakeSize,a),plateWidth,b);
 place(cake,cx,cy,width,10*(1-b)+68*(1-a)*(1-sweet)-b*(1-b)*100);
 cake.style.opacity=still?sweet:p>=2.15?0:Math.max(sweet,step(p,.05,.42))*(1-step(p,2.07,2.15));
 poster.style.transform='translateY('+-exit*55+'%) scale('+(1-.16*exit)+')';
 poster.style.opacity=1-exit;controls.style.opacity=1-step(p,0,.28);
 hero.inert=p>.18;
 pair.inert=!still&&(p<.61||p>1.49);
 pair.style.visibility=still||p>.02&&p<2.15?'visible':'hidden';
 pair.style.setProperty('--unfold',still?'100%':step(p,.02,.84)*100+'%');
 const show=still?1:step(p,.38,.78);
 words.style.opacity=show*(1-step(p,1.22,1.62));
 words.style.transform=portrait?'none':'translateX('+((show-1)*24-b*45)+'%)';
 cloth.style.transform='translateX('+((1-show)*75+b*30)+'%) rotate('+((1-show)*22-b*27)+'deg)';
 const open=still?1:step(p,1.25,2.08);
 gallery.style.visibility=open?'visible':'hidden';gallery.inert=!still&&p<2.15;
 gallery.style.clipPath=open===1?'none':'circle('+open*100+'% at '+cx+'px '+cy+'px)';
 const arrive=still?1:step(p,1.63,1.97);
 heading.style.translate='0 '+((1-arrive)*-28)+'%';
 serving.style.opacity=steps.style.opacity=arrive;
 orbit.style.transform='rotate('+(p*69)+'deg)';
 plates.style.opacity=still?1:step(p,2.05,2.16);

 if(!still){
  const nextBeat=Math.min(count-1,Math.max(0,Math.floor((p-2.18)/.615+.5)));
  if(nextBeat!==beat||p<2.14&&flavour!==0){
   beat=nextBeat;serve(beat,p>2.14);
  }
 }
}
function headerTone(){
 const k=$('#kitchen').getBoundingClientRect().top,visit=$('#visit').getBoundingClientRect().top;
 const galleryDark=still?gallery.getBoundingClientRect().top<60:scene.progress>1.64;
 const dark=galleryDark&&k>60||visit<(still?60:-scene.h*.395);
 header.classList.toggle('over',dark);
 header.classList.toggle('solid',!dark&&scrollY>scene.h*.93&&k<scene.h);
}
let lastY=0;
addEventListener('scroll',()=>{
 if(Math.abs(scrollY-lastY)>6){
  header.classList.toggle('hide',!still&&scrollY>lastY&&scrollY>scene.h*1.9);
  lastY=scrollY;
 }
 headerTone();
},{passive:true});
function setup(){
 context?.revert();smooth?.destroy();smooth=null;gsap.ticker.remove(drive);
 scene.still=still;scene.progress=0;
 motion.setAttribute('aria-pressed',!still);motion.title=still?'Enable motion':'Turn motion off';
 measure();paint();
 if(still)header.classList.remove('hide');
 if(!still){
  smooth=new Lenis({lerp:.14,syncTouch:false,anchors:false});
  smooth.on('scroll',ScrollTrigger.update);gsap.ticker.add(drive);
  context=gsap.context(()=>{
   gsap.to(scene,{progress:5.1,ease:'none',onUpdate:()=>{paint();headerTone()},scrollTrigger:{
    trigger:'#reel',start:'top top',end:'bottom bottom',scrub:true,onRefresh:()=>{measure();paint()}
   }});
   kitchenMotion();
  });
 }
 ScrollTrigger.refresh();headerTone();
}
function jump(e){
 e.preventDefault();
 const pairLink=e.currentTarget.hash==='#pair';
 const y=pairLink?scene.h*1.05:$('#kitchen').getBoundingClientRect().top+scrollY;
 if(!still)startIntro(true);
 go(y);
}
$$('a[href="#kitchen"],.down').forEach(el=>el.onclick=jump);
function home(){go(0);startIntro(true)}
$('.brand').onclick=home;
motion.onclick=()=>{
 intro?.progress(1);flip?.progress(1);gsap.killTweensOf(spin);gsap.killTweensOf(scene,'sweet');scene.sweet=+(root.dataset.dish==='dessert');
 const anchor=[$('.house'),$('#visit'),$('#kitchen')].find(el=>el.getBoundingClientRect().top<innerHeight*.65);
 const top=anchor?.getBoundingClientRect().top;
 const offset=anchor?.id==='visit'&&!still?Math.max(0,top):top;
 const current=still?Math.round(scrollY/scene.h):scene.progress>1.68?2:scene.progress>.55?1:0;
 const selected=flavour;
 still=!still;root.classList.toggle('still',still);
 try{localStorage.setItem('aoi-motion',still?'off':'on')}catch{}
 setup();
 if(anchor)go(scrollY+anchor.getBoundingClientRect().top-offset);
 else go(scene.h*(still?current:current===2?2.2+selected*.615:current));
 serve(selected,false);headerTone();
};
addEventListener('resize',()=>{measure();paint();headerTone()});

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
const specials=[
 [1324145040,1324145038,1324145039,1324145042],
 [1324224613,1324185943,1324188686,1324224612],
 [1324197484,1324195154,1324145436,1324196165]
];
const courses=$$('.courses button'),artwork=$$('.dinner > *');
let course=0,flip;
function setCourse(n,animate=true){
 flip?.progress(1);
 const old=course;
 course=(n+courses.length)%courses.length;
 const plate=artwork[course],list=$('.courseList'),heading=$('#courseTitle');
 $('#kitchen').dataset.course=course;gallery.style.backgroundColor=['#efd7ba','#eee0b0','#d2dcc4'][course];
 heading.textContent=courses[course].textContent;
 courses.forEach((b,i)=>b.setAttribute('aria-pressed',i===course));
 list.replaceChildren(...specials[course].map(id=>{
  const item=get(id),a=document.createElement('a'),price=document.createElement('span');
  a.href='menu.html?item='+item.id;
  a.textContent=nameOf(item);price.innerHTML=money(item)+arrow;a.append(price);return a;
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

setCourse(0,false);


swipe(hero,()=>selectDish(scene.sweet?'coffee':'dessert'));
swipe(plates,delta=>serve(flavour+delta));
swipe($('.dinner'),delta=>setCourse(course+delta));
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||!['ArrowRight','ArrowLeft'].includes(e.key))return;
 const dir=e.key==='ArrowRight'?1:-1;
 if(!gallery.inert&&gallery.getBoundingClientRect().top<innerHeight*.5&&gallery.getBoundingClientRect().bottom>innerHeight*.5){
  e.preventDefault();serve(flavour+dir);
 }else if(scrollY<innerHeight*.2)selectDish(scene.sweet?'coffee':'dessert');
});
const spin={angle:0};
function twirl(){
 if(still)return;
 gsap.to(spin,{angle:spin.angle+360,duration:1.25,ease:'power3.inOut',overwrite:true,onUpdate:()=>{
  $('.pasta').style.rotate=spin.angle+'deg';
  $('.noodles').style.rotate=spin.angle*2+'deg';
  $('.basil').style.rotate=spin.angle+'deg';
 }});
}
$('.pasta').onclick=twirl;
function kitchenMotion(){
 const kitchen=$('#kitchen');
 const scrub=(start,end)=>({trigger:kitchen,start,end,scrub:.2,invalidateOnRefresh:true});
 gsap.timeline({scrollTrigger:scrub('top bottom','top 5%'),defaults:{ease:'power2.out'}})
  .from('.linen',{xPercent:53,rotation:18},0)
  .from('.courseIntro',{xPercent:-18,y:40},0)
  .from('.courseList',{y:60},.08)
  .from('.dinner',{xPercent:40,scale:.74},0)
  .fromTo('.tray',{borderBottomLeftRadius:'0% 0%',borderBottomRightRadius:'0% 0%'},{borderBottomLeftRadius:'50% 9%',borderBottomRightRadius:'50% 9%',ease:'none'},0);
 gsap.timeline({scrollTrigger:scrub('top bottom','bottom top'),defaults:{ease:'none'}})
  .fromTo('.dinner',{rotation:-122},{rotation:128},0)
  .fromTo('.noodles',{rotation:-60},{rotation:81},0)
  .fromTo('.basil',{rotation:-84,scale:.85},{rotation:114,scale:1.16},0)
  .fromTo('.linen',{yPercent:12},{yPercent:-12},0);
 gsap.fromTo('.linen',{xPercent:0},{xPercent:()=>matchMedia('(max-aspect-ratio:9/10),(max-width:700px)').matches?0:140,ease:'power2.inOut',scrollTrigger:scrub('bottom bottom','bottom 35%')});
}
setup();
startIntro();
addEventListener('pagehide',e=>{
 if(e.persisted)return;
 context?.revert();smooth?.destroy();gsap.ticker.remove(drive);
});