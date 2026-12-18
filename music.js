'use strict';
(()=>{
  const soundtrack=document.getElementById('soundtrack');
  const switcher=document.getElementById('music');
  let userPaused=false,unlocked=false;
  soundtrack.volume=.48;
  function reflect(playing){
    switcher.setAttribute('aria-pressed',String(playing));
    switcher.setAttribute('aria-label',playing?'Tắt nhạc':'Bật nhạc');
    switcher.title=playing?'Tắt nhạc':'Bật nhạc';
  }
  async function start(){
    if(userPaused||!soundtrack.paused)return;
    try{await soundtrack.play()}
    catch{if(soundtrack.paused)reflect(false)}
  }
  const firstTouch=event=>{
    if(userPaused||unlocked||event.target.closest?.('#music,dialog')||event.isPrimary===false)return;
    if(event.type==='keydown'&&['Control','Alt','Meta','Shift','Tab','Escape'].includes(event.key))return;
    start();
  };
  const interactions=['click','pointerdown','pointerup','touchend','keydown','wheel'];
  const events={capture:true,passive:true};
  for(const type of interactions)document.addEventListener(type,firstTouch,events);
  soundtrack.addEventListener('playing',()=>{
    if(userPaused){soundtrack.pause();return}
    reflect(true);unlocked=true;
    for(const type of interactions)document.removeEventListener(type,firstTouch,events);
  });
  soundtrack.addEventListener('pause',()=>reflect(false));
  soundtrack.addEventListener('error',()=>{
    reflect(false);switcher.title='Chưa tải được nhạc. Chạm để thử lại.';
  });
  switcher.addEventListener('click',()=>{
    if(soundtrack.paused){
      userPaused=false;
      if(soundtrack.error)soundtrack.load();
      start();
    }else{
      userPaused=true;
      soundtrack.autoplay=false;
      soundtrack.pause();reflect(false);
    }
  });
  start();
})();
