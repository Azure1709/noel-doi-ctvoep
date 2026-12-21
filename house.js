'use strict';
function shuffleNumbers(){
  const deck=Array.from({length:30},(_,i)=>i+1);
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
}
// Bursts are expressed in stage coordinates, so they scale with the canvas.
function celebrate(g,w,h,event,seconds,reduce){
  const numbered=event.n!==null,short=Math.min(w,h),r=short*(w<h?.365:.304);
  const x0=w*event.x,y0=h*event.y, x=w/2, y=h*.47;
  const clamp=n=>Math.max(0,Math.min(1,n)),tau=Math.PI*2;
  let phase=clamp((seconds-.035)/.525),blend=1-Math.pow(1-phase,3);
  function wash(X,Y,R,c){
    let col=g.createRadialGradient(X,Y,0,X,Y,R);
    col.addColorStop(0,c);col.addColorStop(1,'transparent');g.fillStyle=col;
    g.fillRect(X-R,Y-R,2*R,2*R);
  }
  g.save();
  if(numbered){
    const veil=clamp(seconds*4)*clamp((3.45-seconds)/.56);
    g.fillStyle='rgba(26,6,9,'+(.48*veil)+')';g.fillRect(0,0,w,h);
    g.globalAlpha=veil;wash(x,y,r*1.35,'#380d13f5');
  }
  g.globalAlpha=1;
  if(!reduce){
    g.globalCompositeOperation='lighter';
    const hues=['#ffe592','#ff9337','#fff0b4','#fffbd8','#ffbf4a','#fc5033'];
    function fountain(cx,cy,time,size,freq,count,cool){
      if(time<0||time>1.9)return;
      const v=time/1.9;
      if(time<.26){
        g.globalAlpha=.88*(1-time/.26);
        wash(cx,cy,(.13+time)*r,'#ffffae');
      }
      g.lineCap='round';
      for(let i=0;i<count;i++){
        const a=i*2.39996+freq,s=.55+.45*Math.sin(i*17.94+freq)**2;
        const power=size*s,drag=t=>power*(1-Math.exp(-2.2*t));
        let tail=Math.max(0,time-(.082+.16*(1-v))*(.36+s));
        const fx=tt=>cx+drag(tt)*Math.cos(a),fy=tt=>cy+drag(tt)*Math.sin(a)+size*.23*tt*tt;
        let X=fx(time),Y=fy(time),c=hues[(i+cool)%hues.length];
        const alpha=(1-v)**1.7*(.68+.32*Math.sin(i+time*17));
        g.globalAlpha=.96*alpha;
        g.beginPath();g.moveTo(fx(tail),fy(tail));g.lineTo(X,Y);
        g.strokeStyle=c;g.lineWidth=Math.max(1,r*.008)*s;g.stroke();
        g.globalAlpha=alpha;g.fillStyle='#ffffdd';g.beginPath();
        g.arc(X,Y,Math.max(1,r*.011)*s,0,tau);g.fill();
        if(i%4===0)wash(X,Y,r*.048*s,c);
      }
    }
    fountain(x0,y0,seconds,r*.72,event.seed,68,5);
    if(numbered){
      if(seconds<.55){
        const ax=x0+(x-x0)*blend,ay=y0+(y-y0)*blend-.18*r*Math.sin(Math.PI*blend);
        g.globalAlpha=1;wash(ax,ay,r*.16,'#ffcb42');wash(ax,ay,r*.07,'#fffde3');
      }
      fountain(x,y,seconds-.3,r*1.55,event.seed*.38,135,1);
      fountain(x-.8*r,y-.48*r,seconds-.71,r*.68,3.7,54,2);
      fountain(x+.83*r,y-.26*r,seconds-.96,r*.73,1.2,63,4);
      fountain(x+.16*r,y+.46*r,seconds-1.34,r*.62,1.9,44,0);
    }
    g.globalCompositeOperation='source-over';
  }else{
    // A fixed starburst fades out for visitors who prefer reduced motion.
    g.save();
    g.globalAlpha=clamp(1-seconds/1.6);
    wash(x0,y0,r*.45,'#ffbb5188');
    g.lineCap='round';g.lineWidth=2;
    for(let i=0;i<24;i++){
      const a=tau*i/24+event.seed,d=r*(i%2?.25:.38);
      const dx=Math.cos(a)*d,dy=Math.sin(a)*d;
      g.strokeStyle=i%2?'#ff9152':'#fff5ae';g.beginPath();
      g.moveTo(x0+dx*.32,y0+dy*.32);g.lineTo(x0+dx,y0+dy);g.stroke();
    }
    g.restore();
  }
  if(numbered&&seconds>.16){
    let u=clamp((seconds-.16)/.56);
    g.globalAlpha=clamp(u*3)*clamp((3.4-seconds)/.55);
    let k=reduce?1:1-Math.cos(u*5.5)*Math.exp(-u*4.2);
    g.translate(x,y);g.scale(k,k);
    g.lineWidth=Math.max(1.5,r*.01);
    g.strokeStyle='#ffdf90c9';
    for(let i of [0,1]){
      g.beginPath();g.arc(0,0,r*(.591+i*.03),-1.57,-1.57+tau*(reduce?1:clamp(u*1.2)));g.stroke()
    }
    const coin=g.createRadialGradient(0,-.26*r,0,0,0,.58*r);
    coin.addColorStop(0,'#9e2419');coin.addColorStop(.73,'#771815');coin.addColorStop(1,'#48100e');
    g.fillStyle=coin;g.beginPath();g.arc(0,0,r*.581,0,tau);g.fill();
    const light=g.createLinearGradient(0,-.3*r,0,.3*r);
    light.addColorStop(0,'#fff7dc');light.addColorStop(.5,'#ffecac');light.addColorStop(1,'#f9b550');
    g.fillStyle=light;g.font='bold '+r*.72+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';
    g.shadowColor='#ef740986';g.shadowBlur=.08*r;
    g.fillText(String(event.n),0,r*.04);
    g.shadowBlur=0;
    for(const side of [-1,1]){
      for(let j=-1;j<2;j++){
        g.fillStyle='#ffe09e';g.beginPath();g.arc(j*r*.095,side*r*.408,r*(j?.009:.016),0,tau);g.fill();
      }
    }
  }
  g.restore();
}
function createHouse({read,close,isReading,home,back,getPhoto,advanceBatch,notify}){
  const $=id=>document.getElementById(id),view=$('living'),g=view.getContext('2d',{alpha:false}),world=$('world');
  const motion=Winter.reduced;
  let live=false,scene,building=null,af=0,clock=0,last=0,spin=0,drag=null,points=[],hold=motion.matches;
  let velocity=0,quality=1,slow=0,burst=null,born=0,touched=false;
  let group=0,list=[],deck=shuffleNumbers(),resetTime=0;
  const maxSlots=24,paused=()=>hold||drag||isReading()||burst?.n!=null;
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const load=src=>new Promise((yes,no)=>{const image=new Image();image.onload=()=>yes(image);image.onerror=no;image.src=src});
  function warm(){
    return building??=Promise.all([load('cottage.jpg'),load('hearth.jpg')]).then(([a,b])=>{
      scene=winterScene(canvas,a,b);
    }).catch(e=>{building=null;throw e});
  }
  function resize(){
    if(!live)return;
    const w=view.clientWidth||innerWidth,h=view.clientHeight||innerHeight;
    const d=Math.min(devicePixelRatio||1,2,Math.sqrt(1520000/(w*h)))*quality;
    view.width=Math.round(w*d);view.height=Math.round(h*d);
    points=[];last=0
  }
  window.addEventListener('resize',resize);
  function deckControls(){
    const done=scene.used.size===30;
    $('deal').hidden=!done||!!burst;
    $('roomTip').textContent=done?'Bạn đã tìm đủ 30 số!':'Chạm thiệp để đọc · Chạm quả cầu để thử vận may';
    $('drawn').textContent=scene.used.size?scene.used.size+' / 30':'';
    $('drawn').hidden=!scene.used.size||done;
  }
  function setPhotos(){
    if(!live||!scene)return;
    for(let n of scene.notes){
      const file=n.data?.file;
      if(file)scene.bindPhoto(file,getPhoto(file))
    }
  }
  function sync(data){
    list=data;
    if(!scene||!live)return;
    points=[];drag=null;velocity=0;
    group=Math.min(group,Math.max(0,Math.ceil(data.length/maxSlots)-1));
    const start=group*maxSlots,end=Math.min(data.length,start+maxSlots);
    scene.bind(data.slice(start,end));setPhotos();
    $('groups').hidden=data.length<=maxSlots;
    $('groupTitle').textContent='Thiệp '+(start+1)+'–'+end+' / '+data.length;
    if(!data.length)return;
    advanceBatch(start,end);
  }
  function buttonState(){
    $('pauseSpin').title=hold?'Xoay cây tiếp':'Tạm dừng xoay cây';
    $('pauseSpin').setAttribute('aria-label',$('pauseSpin').title);
    $('pauseSpin').setAttribute('aria-pressed',String(hold));
  }
  function toggle(){hold=!hold;velocity=0;buttonState()}
  $('pauseSpin').onclick=toggle;
  $('returnPath').onclick=back;
  $('deal').onclick=()=>{
    if(!live||burst||scene.used.size<30)return;
    deck=shuffleNumbers();scene.redeal();points=[];drag=null;
    $('announce').textContent='Lượt mới. Đã trộn lại 30 số.';
    deckControls();resetTime=clock;touched=false;view.focus({preventScroll:true});
  };
  $('moreNotes').onclick=()=>{group=(group+1)%Math.ceil(list.length/maxSlots);sync(list)};
  $('lessNotes').onclick=()=>{group=(group-1+Math.ceil(list.length/maxSlots))%Math.ceil(list.length/maxSlots);sync(list)};
  function step(now){
    if(!live||!scene||document.hidden)return;
    if(last&&now-last<(isReading()?100:hold&&!drag&&!burst?48:15)){
      af=requestAnimationFrame(step);return
    }
    const dt=last?Math.max(0,Math.min(.28,(now-last)*.001)):0;last=now;
    clock+=dt;
    const ready=clock>=5.25;
    if(!paused()&&ready){
      velocity*=Math.exp(-5*dt);
      spin+=(Math.PI*2/58+velocity)*Math.min(.11,dt)
    }
    if(ready!==world.classList.contains('arrived'))world.classList.toggle('arrived',ready);
    $('roomTip').classList.toggle('lit',clock>Math.max(5.72,resetTime)&&clock<Math.max(14.25,resetTime+6)&&!touched&&!isReading());
    points=scene.render(g,view.width,view.height,clock,spin);
    if(burst){
      const elapsed=(now-born)/1000;
      if(elapsed>(burst.n===null?1.9:3.46)){
        burst=null;deckControls()
      }else celebrate(g,view.width,view.height,burst,elapsed,motion.matches);
    }
    if(!paused()&&dt>.057&&quality>.72&&++slow>14){
      quality*=.86;resize();slow=0;
    }
    af=requestAnimationFrame(step)
  }
  async function enter(data){
    live=true;group=0;clock=motion.matches?8:0;resetTime=0;spin=0;velocity=0;last=0;points=[];
    hold=motion.matches;touched=false;burst=drag=null;
    buttonState();world.classList.add('inHome');
    $('lodge').hidden=false;resize();
    try{await warm()}catch(e){if(live){back();notify('Chưa mở được ngôi nhà. Bạn thử lại nhé.')};return}
    if(!live)return;
    sync(list.length&&list!==data?list:data);deckControls();
    view.focus({preventScroll:true});
    step(performance.now());
  }
  function exit(){
    live=false;points=[];drag=burst=null;list=[];cancelAnimationFrame(af);
    world.classList.remove('inHome','arrived','reading');$('lodge').hidden=true;
    $('roomTip').classList.remove('lit');
    view.className='';
  }
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(af);last=0;
    if(live&&!document.hidden)af=requestAnimationFrame(step)
  });
  function target(e){
    const b=view.getBoundingClientRect(),x=(e.clientX-b.left)*view.width/b.width,y=(e.clientY-b.top)*view.height/b.height;
    const unit=view.width/b.width;
    let best=1,found;
    for(let i=points.length-1;i>=0;i--){
      const h=points[i],letter=h.kind==='letter',pad=(letter?17:14)*unit;
      let dx=(x-h.x)/Math.max(pad,h.w*(letter?.61:.65)),dy=(y-h.y)/Math.max(pad,h.h*(letter?.61:.65));
      let d=dx*dx+dy*dy;
      if(d<best){best=d;found=h}
    }return found
  }
  function activate(h){
    if(!h||!live||!scene||isReading())return;
    velocity=0;touched=true;
    if(h.kind==='letter'){
      burst=null;deckControls();read(h.id);return
    }
    if(burst?.n!=null||scene.popped.has(h.orb))return;
    scene.popped.add(h.orb);
    const key=h.key,n=key==null?null:deck[key];
    if(n!==null){
      if(scene.used.has(key))return;
      scene.used.add(key);
      $('announce').textContent='Số may mắn '+n+'. Đã mở '+scene.used.size+' trên 30 số.';
    }else $('announce').textContent='Pháo hoa!';
    burst={n,x:h.x/view.width,y:h.y/view.height,seed:Math.random()*10};born=performance.now();deckControls();
  }
  function skip(){clock=8;last=0}
  view.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!scene||!live||isReading())return;
    if(clock<5.25){skip();return}
    if(burst?.n!=null)return;
    view.setPointerCapture(e.pointerId);velocity=0;drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,t:e.timeStamp,x:e.clientX,angle:spin,tap:target(e)}
  });
  view.addEventListener('pointermove',e=>{
    if(!drag){if(e.pointerType==='mouse')view.classList.toggle('aim',!!target(e));return}
    if(e.pointerId!==drag.id)return;
    if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6)drag.moved=true;
    if(drag.moved){
      const k=3.75/Math.min(view.clientWidth,view.clientHeight*.68);
      spin=drag.angle+(e.clientX-drag.sx)*k;
      velocity=.6*velocity+.4*(e.clientX-drag.x)*k/Math.max(.01,(e.timeStamp-drag.t)/1000);
      drag.t=e.timeStamp;drag.x=e.clientX;touched=true;view.className='dragging'
    }
  });
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    const d=drag;drag=null;view.className='';
    if(e.type==='pointerup'&&!d.moved)activate(d.tap||target(e));
    if(hold||e.timeStamp-d.t>100)velocity=0;
    velocity=Math.max(-2.7,Math.min(2.7,velocity))
  }
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=release;
  view.addEventListener('wheel',e=>{
    if(!live||isReading()||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    if(clock<6||burst?.n!=null)return;
    const dy=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(hold)spin+=dy*.002;else velocity=Math.max(-2.7,Math.min(2.7,velocity+dy*.01))
  },{passive:false});
  function keys(e){
    if(e.key==='Escape'){e.preventDefault();isReading()?close():back();return}
    if(e.key==='Home'){e.preventDefault();home();return}
    if(isReading()||e.target.closest('button,a')||e.repeat&&['Enter',' '].includes(e.key))return;
    if(!['ArrowLeft','ArrowRight','Enter',' ','g','G'].includes(e.key))return;
    e.preventDefault();
    if(clock<5.25){skip();return}
    if(e.key===' ')toggle();
    else if(e.key.startsWith('Arrow'))spin+=e.key==='ArrowLeft'?-.21:.21;
    else {
      const options=points.filter(p=>e.key==='Enter'?p.kind==='letter':p.kind==='orb');
      const choice=options.sort((a,b)=>Math.abs(a.x-view.width/2)-Math.abs(b.x-view.width/2))[0];
      if(choice)activate(choice);
      else if(e.key==='Enter'){
        const card=scene.notes.find(x=>x.data);
        if(card){spin=-card.a;read(card.data.id)}
      }
    }
  }
  return {enter,exit,warm,keys,sync,setPhotos};
}
