'use strict';
// Billboard forest and a snow path projected through one forward-facing camera.
// The camera travels in world units. A stop is always one focal distance from a decorated tree.
const Walk=(()=>{
  const root=document.querySelector('#grove'),bg=document.querySelector('#wood');
  const surface=document.querySelector('#path'),ctx=surface.getContext('2d'),intro=document.querySelector('#intro');
  const trees=new Map(),pi=Math.PI;
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const hash=i=>{let v=Math.sin(i*93.19+13.41)*73649.789;return v-Math.floor(v)};
  let width,height,short,tall,scale,count=6,travel=0,raf=0,cardHeight,velocity=0,lastFrame=0,dragging=false,dragTarget=0,transition=0;
  const step=1.25,first=.68,at=n=>n>0?first+(n-1)*step:0;
  const bulbs=[
    [[50,6.6],[49,15],[55,19],[42,26],[60,25],[33,34],[46,40],[55,39],[67,36],[73,43],[54,50],[37,49],[19,56],[28,67],[42,68],[56,68],[74,64],[83,58],[92,76],[68,80],[44,81],[19,79]],
    [[50,6],[47,14],[45,23],[38,25],[57,29],[62,32],[52,35],[43,37],[34,40],[39,43],[52,45],[64,47],[73,48],[42,56],[29,58],[22,62],[42,69],[58,67],[77,63],[84,60],[61,78],[29,84]]
  ];
  const sprites=['assets/fir-0.webp','assets/fir-1.webp','assets/fir-bare.webp','assets/fir-wild.webp','assets/post.webp'];
  const cache=sprites.map(url=>{const i=new Image();i.src=url;return i});
  function element(type,key,index){
    const el=document.createElement('div');el.className='object '+(type<2?'fir':type===4?'lamp':'untamed');
    const img=cache[type].cloneNode();img.alt='';img.draggable=false;el.append(img);
    if(type<2){
      el.dataset.stop=index;
      bulbs[type].forEach(([x,y],j)=>{
        const node=document.createElement('i');node.className='halo';
        node.style.cssText='left:'+x+'%;top:'+y+'%;--d:'+(j===0?26:8+hash(j)*6)+'%;--time:'+(1+hash(j+16))+'s;--delay:-'+hash(index+j)*4+'s';
        el.append(node);
      });
    }
    root.append(el);trees.set(key,el);return el;
  }
  function glow(x,y,rx,ry,color,mid='transparent'){
    if(rx<=0||ry<=0)return;
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const grad=ctx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,color);if(mid!=='transparent')grad.addColorStop(.45,mid);grad.addColorStop(1,'transparent');
    ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function trail(project,cam,road,base,horizon){
    ctx.clearRect(0,0,width,height);
    // Draw both raised edges of the path in perspective, with soft blue shadows.
    const screenPoint=(d,k)=>project(cam+d,k*road*(1+.025*Math.sin((cam+d)*12)+.025*Math.cos((cam+d)*7)));
    const bottom=Math.max(.14,base/(height-horizon+height*.15));
    function ribbon(l,r,shade){
      ctx.beginPath();
      for(let side=0;side<2;side++){
        for(let j=0;j<=62;j++){
          const t=(side?62-j:j)/62;
          const d=bottom*Math.pow(11/bottom,t);
          const p=screenPoint(d,side?r:l);
          ctx.lineTo(p.x,p.y);
        }
      }
      ctx.closePath();ctx.fillStyle=shade;ctx.fill()
    }
    const snow=ctx.createLinearGradient(0,horizon,0,height);
    snow.addColorStop(0,'#ffe6ce00');snow.addColorStop(.2,'#d9e4ff31');snow.addColorStop(1,'#abcbfa42');
    ribbon(-1,1,snow);
    for(const a of [-1,1]){
      ribbon(a*.98,a*1.08,'#122f641c');
      ribbon(a*1.08,a*1.17,'#e4efff20');
    }
    // Little heel and toe marks are fixed to the snow, not to the camera.
    const gap=.108;
    for(let i=Math.floor((cam+3.9)/gap);i>=Math.ceil((cam+bottom)/gap);i--){
      const z=i*gap,d=z-cam;
      const side=i%2===0?1:-1;
      const p=project(z,road*(.125*Math.sin(z*3.8)+.072*side));
      const r=Math.min(width*.0074,height*.0098)/d;
      if(p.y>height+16||r<.67)continue;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(side*.19);ctx.scale(1,.87/d);
      ctx.globalAlpha=.6*clamp((3.4-d)/2);
      for(const sign of [-1,1]){
        ctx.beginPath();ctx.ellipse(0,r*.71*sign,r*(sign===1?.55:.73),r*(sign===1?.53:.79),0,0,pi*2);
        ctx.fillStyle='#102d5fad';ctx.fill();ctx.lineWidth=.63;ctx.strokeStyle='#e0f3ffc9';ctx.stroke();
      }
      ctx.restore();
    }
  }
  function render(){
    const t=travel,phase=t<first?t/first:1+(t-first)/step;
    // Pan between the two sides in one continuous arc. Keep the horizon level
    // while passing the middle of the road instead of zooming out at every stop.
    const leaving=smooth(phase);
    const walk=Math.sin(pi*phase)**2;
    const focus=leaving*(1-walk*(tall?.155:.22));
    const turn=phase<1?leaving:Math.cos((phase-1)*pi);
    const phoneY=(height-cardHeight-(Math.max(15,height*.018)+86));
    const targetFoot=tall?Math.min(phoneY+height*.06,height*.55):height*.867;
    const size=tall?clamp(phoneY+height*.06-(height<740?58:63),height*.3,height*.48):Math.min(height*(short?.7:.758),width*.565);
    const unit=mix(tall?Math.min(height*.46,width*.96):Math.min(height*.86,width*.56),size,focus);
    const low=mix(height*(tall?.49:.57),targetFoot-unit*.445,focus);
    const base=unit*.445;
    const horizon=low+walk*Math.sin(phase*pi*2)*height*.0011;
    const laneWidth=width*(tall?.445:width<height?.385:.438);
    const aim=turn*(tall?.443:Math.min(.242,.438-Math.min(.22,.37*height/width)))*width;
    const yaw=aim*(tall?.46:.58);
    const sway=walk*width*.0015*Math.sin(phase*pi*2);
    const center=width*.5+yaw+sway;
    const curve=z=>Math.sin(z*1.07-.6)*width*.049;
    const shift=curve(t)-aim+yaw;
    const project=(z,side=0)=>{
      const d=z-t;
      return {d,x:center+(curve(z)-shift+side)/d,y:horizon+base/d};
    };
    const road=laneWidth*(tall?.48:.42);
    trail(project,t,road,base,horizon);
    // The mountain range is much farther away than the foreground forest.
    const cabin=project(t+9);
    bg.style.transform='translate3d('+(cabin.x-width*.5)+'px,'+(horizon+base/9-height*(tall?.669:.682))+'px,0) scale('+(1+.003*walk)+')';
    if(phase<1||intro.style.opacity!=='0'){
      intro.style.opacity=1-smooth(phase*2.15);intro.style.transform='translateY('+(-14*clamp(phase*2))+'px)';
      intro.setAttribute('aria-hidden',phase>.25?'true':'false');
    }
    const seen=new Set();
    function draw(key,type,z,x,s,flip=1,idx=0,lit=1){
      const p=project(z,x);
      const near=type===4?.71:type>=2?.47:.34;
      if(p.d<near||p.d>9)return;
      const h=unit*s/p.d, w=h*[.75,.75,.541,.547,.37][type];
      if(p.x+w*.5<-8||p.x-w*.5>width+8||p.y-h>height+20)return;
      const el=trees.get(key)||element(type,key,idx);
      seen.add(key);
      const fade=smooth((9-p.d)/3.6)*smooth((p.d-near)/(type===4?.39:.24));
      // Keep each billboard's layout and stacking order fixed during travel.
      // Only a transform and opacity change per frame, even on high-DPI phones.
      if(!el.baseHeight){
        el.baseHeight=type===4?188:type<2?Math.min(780,height*.85):320;
        el.style.width=el.baseHeight*[.75,.75,.541,.547,.37][type]+'px';
        el.style.height=el.baseHeight+'px';
        el.style.zIndex=Math.round(1000000-z*100);
      }
      const opacity=fade*lit*(type===2||type===3?.92:1);
      if(el.lastOpacity!==opacity){el.style.opacity=opacity;el.lastOpacity=opacity}
      const ratio=h/el.baseHeight;
      el.style.transform='translate3d('+(p.x-flip*w*.5).toFixed(2)+'px,'+(p.y-h).toFixed(2)+'px,0) scale('+(flip*ratio)+','+ratio+')';
      if(type<2&&el.far!==(p.d>1.42)){el.far=p.d>1.42;el.classList.toggle('far',el.far)}
      const q=type===4;
      if(p.y<height+h*.14){
        ctx.globalAlpha=fade*lit*clamp(2.8/p.d);
        glow(p.x,p.y-h*.015,w*(q?.45:.56),h*.058,'#020f2eb5','#03193862');
        if(q)glow(p.x,p.y,h*.86,h*.18,'#ffb865ca','#ffad6759');
        else if(type<2)glow(p.x,p.y-h*.01,w*.89,h*.13,'#ffb35272','#ffbe6d46');
        ctx.globalAlpha=1;
      }
    }
    const k0=Math.max(-1,Math.floor(t/step)-2);
    for(let k=k0;k<=k0+9;k++){
      for(const side of [-1,1]){
        const ri=31*k+side*3;
        const z=first+1+k*step;
        const dz=hash(ri)*.23;
        // Forest edges, with irregular heights and spacing.
        draw('far'+ri,2+(k&1),z+.23+dz,side*laneWidth*(1.73+hash(ri+7)*.7),1.35+hash(ri+5)*.9,side);
        draw('bare'+ri,2+(hash(ri)>.63?1:0),z+.5+dz,side*laneWidth*(1.23+hash(ri+3)*.35),.99+hash(ri+8)*.61,-side);
        if(k<0)continue;
        const activeSide=k%2===0?-1:1;
        if(side===activeSide&&k<count){
          draw('card'+k,k%2,z,side*laneWidth,1,k%4<2?1:-1,k+1);
        }else{
          draw('fir'+ri,2+(hash(ri+7)>.65?1:0),z+.14+dz,side*laneWidth*(1+hash(ri+2)*.2),.83+hash(ri+13)*.34,side);
        }
        const lp=z-.49;
        if(k%2===0||k===1)draw('lamp'+ri,4,lp,side*laneWidth*.63,.47,side);
      }
    }
    for(const [k,node] of trees)if(!seen.has(k)){node.remove();trees.delete(k)}
  }
  function measure(){
    width=surface.clientWidth;height=surface.clientHeight;scale=Math.min(1.6,devicePixelRatio||1);
    surface.width=Math.round(width*scale);surface.height=Math.round(height*scale);ctx.setTransform(scale,0,0,scale,0,0);
    short=height<520;tall=matchMedia('(max-aspect-ratio: 4/5), (max-width:650px) and (orientation:portrait)').matches;
    const probe=document.createElement('div');probe.className='letterWrap';probe.style.visibility='hidden';document.querySelector('#cards').append(probe);cardHeight=probe.offsetHeight;probe.remove();
    render();
  }
  function moveTo(position,now){
    const dt=clamp(now-lastFrame,6,60);
    const speed=(position-travel)/dt;
    velocity=mix(velocity,speed,1-Math.exp(-dt/30));
    lastFrame=now;travel=position;
    Winter.advance(clamp(-velocity*75,-.16,.16));
    render();
  }
  // Pointer events can come in faster than the display can paint.
  function follow(now){
    if(!dragging)return;
    const delta=dragTarget-travel;
    const dt=clamp(now-lastFrame,0,50);
    if(Math.abs(delta)<.0002){velocity=0;raf=0;return}
    moveTo(travel+delta*(1-Math.exp(-dt/32)),now);
    raf=requestAnimationFrame(follow);
  }
  function scrub(pos){
    dragTarget=clamp(pos,0,at(count));
    if(!dragging){
      cancelAnimationFrame(raf);raf=0;transition++;dragging=true;
      lastFrame=performance.now()-12;
    }
    if(!raf)raf=requestAnimationFrame(follow);
  }
  function to(n,done,instant=false){
    const serial=++transition;
    cancelAnimationFrame(raf);raf=0;
    const released=dragging;dragging=false;
    const start=performance.now(),origin=travel,target=at(n),delta=target-origin;
    const distance=Math.abs(delta);
    const finish=()=>{
      raf=0;velocity=0;travel=target;render();done?.();
    };
    if(instant||Winter.reduced.matches||distance<.002){finish();return}
    // A return from the far end should never sprint backwards through every tree.
    if((n===0&&distance>step*1.65)||distance>step*2.4){
      const veil=document.createElement('div');veil.className='veil';root.parentElement.append(veil);
      const dissolve=veil.animate([{opacity:0},{opacity:1,offset:.44},{opacity:1,offset:.53},{opacity:0}],{duration:630,easing:'ease-in-out'});
      const reset=now=>{
        if(serial!==transition){veil.remove();return}
        if(now-start<284){raf=requestAnimationFrame(reset);return}
        finish();
      };
      dissolve.onfinish=()=>veil.remove();
      raf=requestAnimationFrame(reset);return;
    }
    const fraction=clamp(distance/step);
    const carry=lastFrame&&start-lastFrame<90?velocity:0;
    const duration=(released?165:235)+(released?570:820)*Math.sqrt(fraction)+Math.max(0,distance-step)*240;
    // Hermite easing carries forward existing motion and reaches zero speed
    // exactly at the new tree. Bound its tangent to avoid crossing the target.
    const tangent=clamp(carry*duration/delta,0,2.65);
    const animate=now=>{
      if(serial!==transition)return;
      const p=clamp((now-start)/duration);
      if(p>=1||Winter.reduced.matches){finish();return}
      const eased=smooth(p)+tangent*p*(1-p)*(1-p);
      moveTo(origin+delta*eased,now);
      raf=requestAnimationFrame(animate);
    };
    lastFrame=start;raf=requestAnimationFrame(animate);
  }
  window.addEventListener('resize',measure);measure();
  return{to,at,setCount(n){count=n;render()},scrub};
})();
