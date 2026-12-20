(()=>{
 const root=document.documentElement;
 const $=selector=>document.querySelector(selector);
 const still=()=>root.classList.contains('still');
 const about=$('.about');
 gsap.registerPlugin(ScrollTrigger);
 let scene;
 function setup(){
  scene?.revert();
  if(still())return;
  scene=gsap.context(()=>{
   const scrub=(trigger,start='top bottom',end='center 62%')=>({trigger,start,end,scrub:.35,invalidateOnRefresh:true});
   if($('#visit')){
    // Keep the kitchen and storefront on the same scroll clock.
    const arrive=gsap.timeline({scrollTrigger:scrub('#visit','top bottom','top top'),defaults:{ease:'power2.out'}});
    arrive.from('.diaryHead span',{xPercent:-48,rotation:-12},0)
      .from('.diaryHead i',{xPercent:42,rotation:11},0)
      .from('.diaryHead a',{y:36,opacity:0},.07)
      .from('.storefront',{yPercent:32,scale:.76,transformOrigin:'50% 91%'},.12)
      .from('.palms',{yPercent:38},.06)
      .from('.awning,.shade',{scaleY:.07,transformOrigin:'50% 0%',ease:'back.out(1.35)'},.32)
      .from('.cafeTable',{x:-112,opacity:0},.33);
    const dusk=gsap.timeline({scrollTrigger:{...scrub('#visit','top top','bottom bottom'),scrub:.16},defaults:{ease:'none',duration:1}});
    dusk.from('.sun',{y:()=>-$('.dusk').offsetHeight*.36,xPercent:14},0)
      .to('.sun',{opacity:0,duration:.24},.49)
      .from('.sunset',{backgroundColor:'rgba(255,139,85,0)',duration:.3},0)
      .from('.night',{opacity:0,duration:.72,ease:'power1.inOut'},.1)
      .from('.moon',{opacity:0,duration:.16},.31)
      .from('.moon',{y:()=>innerHeight*.56,rotation:-64,duration:.72,ease:'power2.out'},.28)
      .from('.clouds',{xPercent:9,opacity:.86},0)
      .from('.stars',{opacity:0,duration:.49},.42)
      .from('.diaryHead',{color:'#35160f',duration:.465,ease:t=>t<1?0:1},0)
      .from('.skyline',{yPercent:20,color:'#cc7f54'},0)
      .from('.grove',{scale:1.13,transformOrigin:'50% 100%'},0)
      .from('.palms',{scale:1.12,transformOrigin:'50% 100%'},0)
      .to('.pavement',{backgroundColor:'#855241',borderTopColor:'#c98c6c'},0)
      .from('.eveningShade',{opacity:0,duration:.48},.26)
      .from('.lamplight,.lightPool',{opacity:0,duration:.18},.53)
      .from('.litRoom',{opacity:0,stagger:{amount:.24,from:'center'},duration:.14},.53)
      .from('.auto',{x:()=>innerWidth,ease:'power1.out',duration:.84},.16);
    gsap.fromTo('.auto',{xPercent:0},{xPercent:()=>-110-100*parseFloat(getComputedStyle($('.auto')).left)/$('.auto').getBoundingClientRect().width,ease:'power1.in',scrollTrigger:scrub('.house','top bottom','top 55%')});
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
   gsap.timeline({scrollTrigger:scrub('.house','top bottom','clamp(center 58%)')})
    .from('.invitation h2',{y:76,rotation:-4,transformOrigin:'0 100%'},0)
    .from('.invitation h2 i',{xPercent:-16,opacity:.2},.08)
    .from('.address',{y:40,opacity:.2},.12)
    .from('.mapPanel',{y:87,scale:.89,transformOrigin:'50% 100%'},.06)
    .from('.valance',{scaleY:.1,ease:'back.out(1.3)'},.18);
   gsap.timeline({scrollTrigger:scrub('.visitLinks','clamp(top bottom)','clamp(bottom 86%)')})
    .from('.visitLinks a',{y:32,opacity:.25,stagger:.06},0)
    .from('.signoff span',{scaleX:0},.1)
    .from('.signoff svg',{rotation:-12,scale:.4,ease:'back.out(2)'},.28);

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
