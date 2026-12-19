(()=>{
 const root=document.documentElement;
 const $=selector=>document.querySelector(selector);
 const still=()=>root.classList.contains('still');
 const film=$('.film'),about=$('.about');
 if(film){
  const [prev,next]=document.querySelectorAll('.filmControls button');
  function sync(){
   prev.disabled=film.scrollLeft<2;
   next.disabled=film.scrollLeft+film.clientWidth>=film.scrollWidth-2;
  }
  function turn(dir){
   const step=film.children[1].offsetLeft-film.children[0].offsetLeft;
   film.scrollBy({left:dir*step,behavior:still()?'instant':'smooth'});
  }
  prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
  film.addEventListener('scroll',sync,{passive:true});
  film.addEventListener('keydown',e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
  });
  new ResizeObserver(sync).observe(film);sync();
 }
 if(!film)$('#home').onclick=()=>scrollTo({top:0,behavior:still()?'instant':'smooth'});
 gsap.registerPlugin(ScrollTrigger);
 let scene;
 function setup(){
  scene?.revert();
  if(still())return;
  scene=gsap.context(()=>{
   const scrub=(trigger,start='top bottom',end='center 62%')=>({trigger,start,end,scrub:.35,invalidateOnRefresh:true});
   if(film){
    gsap.timeline({scrollTrigger:scrub('#visit','top bottom','top 8%'),defaults:{ease:'power1.out'}})
      .from('.diaryHead h2',{xPercent:-24,rotation:-6},0)
      .from('.diaryHead p',{y:68,opacity:0},.04)
      .from('.reelFrame',{xPercent:24,yPercent:25,rotation:10,scale:1.15,duration:.85},.02)
      .from('.shot img',{yPercent:-12,scale:1.3,stagger:.035},.1);
   }
   if(about){
    gsap.to('.coverPhotos',{yPercent:-22,rotation:7,ease:'none',scrollTrigger:scrub('.cover','top top','bottom top')});
    document.querySelectorAll('.chapter').forEach(section=>{
     const tl=gsap.timeline({scrollTrigger:scrub(section,'top 96%','top 12%')});
     tl.from(section.querySelectorAll('.prose>*'),{y:70,stagger:.1,opacity:.15},0)
       .from(section.querySelectorAll('.photo'),{rotation:i=>i?24:-23,yPercent:33,xPercent:i=>i?25:-12,scale:.77,stagger:.12},0);
     gsap.fromTo(section.querySelectorAll('.crop img'),{scale:section.matches(".coffeeStory")?1.48:1.11},{scale:section.matches(".coffeeStory")?1.28:1,ease:'none',scrollTrigger:scrub(section,'top bottom','bottom top')});
    });
   }
   gsap.timeline({scrollTrigger:scrub('.house','top bottom','clamp(center 61%)')})
    .from('.invitation>*',{y:80,opacity:.25,stagger:.065},0)
    .from('.mapPanel',{y:64,scale:.91},0);
   gsap.timeline({scrollTrigger:scrub('.facadeRow','clamp(top bottom)','clamp(center 80%)')})
    .from('.facade',{y:58,scale:.8,transformOrigin:'50% 100%'},0)
    .from('.cafeTable',{x:-98,opacity:0},.16);
   gsap.from('.houseLinks>*',{y:40,opacity:.1,stagger:.08,scrollTrigger:scrub('.houseLinks','clamp(top bottom)','clamp(bottom 96%)')});
  });
 }
 if(about){
  const toggle=$('#motion');
  toggle.setAttribute('aria-pressed',!still());
  toggle.onclick=()=>{
   root.classList.toggle('still');
   toggle.setAttribute('aria-pressed',!still());
   try{localStorage.setItem('aoi-motion',still()?'off':'on')}catch{}
  };
  if(!still()){
   const intro=gsap.timeline();
   intro.set('.storyIntro',{autoAlpha:1})
    .from('.storyIntro svg',{scale:.63,rotation:-8,duration:.36,ease:'back.out(1.6)'})
    .to('.storyIntro',{clipPath:'circle(0% at 50% 50%)',duration:.51,ease:'power3.inOut'},.24)
    .set('.storyIntro',{autoAlpha:0})
    .from('.coverText>*',{y:56,opacity:0,stagger:.07,ease:'power3.out',duration:.7},.38)
    .from('.coverPhotos .photo',{rotation:-21,yPercent:60,stagger:.13,opacity:0,ease:'power3.out',duration:.85},.38);
   for(const event of ['pointerdown','keydown','wheel'])addEventListener(event,()=>intro.progress(1),{once:true,passive:true});
  }
 }
 let off=still();
 new MutationObserver(()=>{
  if(still()!==off){off=still();setup();ScrollTrigger.refresh()}
 }).observe(root,{attributes:true,attributeFilter:['class']});
 setup();
})();
