'use strict';
const Winter=(()=>{
  const get=s=>document.querySelector(s);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const forest=get('#wood'),grove=get('#grove'),canvas=get('#flakes'),ctx=canvas.getContext('2d');
  let frame,last=0,particles=[],w,h,dx=0,dy=0,tx=0,ty=0,drift=0;
  const random=(min,max)=>min+(max-min)*Math.random();
  function fit(){
    const scale=Math.min(devicePixelRatio||1,2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    particles=Array.from({length:Math.max(66,Math.min(235,w*h/5700))},()=>{
      const z=.15+.85*Math.random()**2;
      return {z,x:random(0,w),y:random(0,h),speed:random(20,55)*z+6,r:.35+z*z*2.3,phase:random(0,7),alpha:random(.32,.92)};
    });
    paint(performance.now());
  }
  function paint(now){
    const dt=reduced.matches?0:Math.min((now-last)/1000,.05);
    last=now;
    ctx.clearRect(0,0,w,h);
    for(const p of particles){
      p.phase+=dt*(.32+p.z*.7);
      p.y+=p.speed*dt;
      p.x+=dt*(Math.sin(p.phase)*18-7+drift*125*p.z);
      if(p.y>h+9){p.y=-8;p.x=random(0,w)}
      if(p.x<-10)p.x+=w+20;
      if(p.x>w+10)p.x-=w+20;
      ctx.globalAlpha=p.alpha*(.8+.2*Math.cos(p.phase*1.7));
      ctx.fillStyle='#fff';
      if(p.z>.85){
        const grad=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*2.8);
        grad.addColorStop(0,'#ffffffee');grad.addColorStop(.4,'#ebf4ff70');grad.addColorStop(1,'#ecfaff00');
        ctx.fillStyle=grad;
      }
      ctx.beginPath();ctx.arc(p.x,p.y,p.z>.85?p.r*2.8:p.r,0,Math.PI*2);ctx.fill();
    }
    drift*=Math.exp(-dt*4.4);
    dx+=(tx-dx)*dt*3;dy+=(ty-dy)*dt*3;
    forest.style.translate=dx.toFixed(1)+'px '+dy.toFixed(1)+'px';
    grove.style.translate=(-dx*.43).toFixed(1)+'px '+(-dy*.43).toFixed(1)+'px';
  }
  function run(now){
    if(now-last>=15)paint(now);
    if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(run)
  }
  function resume(){
    cancelAnimationFrame(frame);tx=ty=dx=dy=drift=0;fit();
    if(!document.hidden&&!reduced.matches&&!get('#world').classList.contains('inHome'))frame=requestAnimationFrame(run);
  }
  window.addEventListener('resize',fit);
  window.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||e.buttons||reduced.matches||document.querySelector('dialog[open]'))return;
    tx=(.5-e.clientX/w)*Math.min(12,w*.023);
    ty=(.5-e.clientY/h)*Math.min(14,h*.036);
  });
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
  resume();
  return{reduced,advance(velocity){drift=velocity},resume,pause(){cancelAnimationFrame(frame)}};
})();
