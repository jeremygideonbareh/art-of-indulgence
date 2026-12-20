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
   if(about)gsap.context(()=>tellStory(scrub));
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
 function tellStory(scrub){
  const main=$('.memoir'),book=$('.book');
  const chapters=[...main.querySelectorAll('.chapter')];
  const next=$('.pageTurn');
  let current=-1;
  main.classList.add('playing');
  function active(i){
   if(current===i)return;
   const previous=current;
   current=i;
   chapters.forEach((chapter,n)=>chapter.inert=n!==i);
   if(previous>=0){
    const rows=chapters[i].querySelectorAll('.prose > *');
    rows.forEach((el,n)=>el.animate([
     {translate:'0 '+(i>previous?12:-12)+'px',opacity:.45},{translate:'0 0',opacity:1}
    ],{duration:320,delay:n*28,fill:'backwards',easing:'cubic-bezier(.2,.65,.32,1)'}));
   }
   next.classList.toggle('pale',i>=2);
   next.setAttribute('aria-label',i===3?'Visit the café':'Next chapter');
   $('header').classList.toggle('over',i>=2);
  }
  active(0);
  next.onclick=()=>{
   const y=main.offsetTop+book.offsetHeight*(current+1);
   window.scrollTo({top:y,behavior:'smooth'});
  };
  const story=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
   ...scrub(main,'top top',()=>'+='+3*book.offsetHeight),scrub:.14
  },onUpdate(){active(Math.min(3,Math.floor(this.time()+.5)))}});
  // Each chapter has a pause at either end of its unit of scroll.
  story.to(book,{backgroundColor:'#f7bc84',duration:.74},.12)
   .to(book,{backgroundColor:'#64232d',duration:.4,ease:'power2.inOut'},1.28)
   .to(book,{backgroundColor:'#183b31',duration:.64},2.18);
  chapters.forEach((section,i)=>{
   const copy=section.querySelector('.prose');
   const prints=section.querySelectorAll('.memory');
   const drift={xPercent:n=>(n||prints.length===1)?-16:16,yPercent:12,rotation:n=>n?-6:6,scale:.72,opacity:0};
   if(i)story.fromTo(prints,drift,{xPercent:0,yPercent:0,rotation:(_,el)=>parseFloat(getComputedStyle(el).getPropertyValue('--lean')),scale:1,opacity:1,stagger:.04,duration:.25,ease:'power2.out'},i-.5);
   if(i<3)story.to(prints,{...drift,stagger:.04,duration:.25,ease:'power2.in'},i+.21);
   if(i)story.from(copy,{yPercent:2,duration:.24,ease:'power2.out'},i-.5);
   if(i<3)story.to(copy,{yPercent:-2,duration:.24,ease:'power2.in'},i+.26);
  });
  // The first two drawings line up, so the room is visible through the opening.
  story.from('.roomArt',{opacity:0,duration:.06},.01)
   .to('.leftDoor',{scaleX:0,skewY:9,svgOrigin:'96 260',duration:.62,ease:'power2.inOut'},.09)
   .to('.rightDoor',{scaleX:0,skewY:-9,svgOrigin:'544 260',duration:.62,ease:'power2.inOut'},.09)
   .to('.leftPot',{x:-140,rotation:-18,opacity:0,duration:.39},.22)
   .to('.rightPot',{x:140,rotation:18,opacity:0,duration:.39},.22)
   .to('.doorArt',{scale:1.24,opacity:0,duration:.37},.47)
   .from('.shelf',{y:65,rotation:-9,svgOrigin:'320 310',duration:.43,ease:'power2.out'},.38)
   .from('.counter',{y:240,duration:.45,ease:'power2.out'},.3)
   .from('.bulb',{y:-260,stagger:.05,duration:.44,ease:'back.out(1.45)'},.38)
   .from('.warmth',{opacity:0,duration:.15},.79)
   .to('.roomArt',{scale:.86,opacity:0,duration:.36},1.38)
   .from('.blessingArt',{clipPath:'circle(0% at 50% 29%)',duration:.57,ease:'power1.inOut'},1.16)
   .from('.garland',{y:-190,duration:.55,ease:'power2.out'},1.23)
   .from('.diya',{y:58,duration:.45,ease:'power2.out'},1.43)
   .from('.flower',{scale:0,transformOrigin:'center',stagger:.021,duration:.21,ease:'back.out(1.6)'},1.52)
   .from('.sunray',{rotation:-54,scale:.4,transformOrigin:'center',duration:.57},1.42)
   .to('.sunray',{rotation:42,transformOrigin:'center',duration:.63},2)
   .to('.blessingArt',{opacity:0,scale:.85,duration:.4},2.32)
   .from('.coffeeArt',{clipPath:'circle(0% at 50% 52%)',duration:.53,ease:'power1.inOut'},2.17)
   .from('.wheel',{rotation:-56,transformOrigin:'center',duration:.83},2.17)
   .from('.tumbler',{y:118,rotation:-12,svgOrigin:'320 530',duration:.54,ease:'power2.out'},2.27)
   .from('.roast',{scale:0,rotation:126,transformOrigin:'center',stagger:.035,duration:.3,ease:'back.out(1.6)'},2.52)
   .from('.vapour',{opacity:0,duration:.2},2.76);
  gsap.to(next,{autoAlpha:0,scrollTrigger:scrub('.house','top bottom','top 88%')});
  gsap.to('.coffeeArt',{yPercent:-12,rotation:5,scrollTrigger:scrub('.house','top bottom','top 15%')});
  return ()=>{
   main.classList.remove('playing');
   chapters.forEach(c=>c.inert=false);
   next.onclick=null;
  };
 }
 if(about){
  const toggle=$('#motion'),head=$('header');
  const main=$('.memoir');
  const sections=[...main.querySelectorAll('.chapter')];
  let lastScroll=scrollY;
  function updateHead(){
   const footer=$('.house').getBoundingClientRect().top<innerHeight-10;
   head.classList.toggle('atFooter',footer);
   head.classList.toggle('tucked',!still()&&footer&&scrollY>lastScroll);
   lastScroll=scrollY;
   if(still())head.classList.toggle('over',$('.puja').getBoundingClientRect().top<65);
  }
  addEventListener('scroll',updateHead,{passive:true});
  updateHead();
  toggle.setAttribute('aria-pressed',!still());
  toggle.onclick=()=>{
   head.classList.remove('tucked');
   const atFooter=$('.house').getBoundingClientRect().top<innerHeight*.65;
   const offset=$('.house').getBoundingClientRect().top;
   const chapter=still()?sections.findIndex(c=>c.getBoundingClientRect().bottom>innerHeight*.5):sections.findIndex(c=>!c.inert);
   root.classList.toggle('still');
   toggle.setAttribute('aria-pressed',!still());
   try{localStorage.setItem('aoi-motion',still()?'off':'on')}catch{}
   queueMicrotask(()=>{
    const i=Math.max(0,chapter);
    const y=atFooter?$('.house').offsetTop-offset:still()?sections[i].offsetTop:i*$('.book').offsetHeight;
    scrollTo(0,y);
    ScrollTrigger.update();
    updateHead();
   });
  };
  if(!still()){
   const intro=gsap.timeline();
   intro.set('.storyIntro',{autoAlpha:1})
    .from('.storyIntro svg',{scale:.63,rotation:-8,duration:.36,ease:'back.out(1.6)'})
    .to('.storyIntro',{clipPath:'circle(0% at 50% 50%)',duration:.51,ease:'power3.inOut'},.24)
    .set('.storyIntro',{autoAlpha:0})
    .from('.cover .prose>*',{y:44,opacity:0,stagger:.065,ease:'power3.out',duration:.63},.36)
    .from('.doorFrame,.leftDoor,.rightDoor',{y:108,opacity:0,duration:.6,ease:'power3.out'},.36)
    .from('.leftPot,.rightPot',{y:54,opacity:0,duration:.46,ease:'back.out(1.6)'},.56)
    .from('.cover .memory',{yPercent:18,scale:.73,opacity:0,duration:.46,ease:'back.out(1.4)',stagger:.08},.64);
   for(const event of ['pointerdown','keydown','touchstart','wheel'])addEventListener(event,()=>intro.progress(1),{once:true,passive:true});
  }
 }
 let off=still();
 new MutationObserver(()=>{
  if(still()!==off){off=still();setup();ScrollTrigger.refresh()}
 }).observe(root,{attributes:true,attributeFilter:['class']});
 setup();
})();
