/* Đêm về nhà | an illustrated, software-rendered Christmas diorama */
function winterScene(make, outside, room){
  const {sin,cos,sqrt,abs,floor,pow,PI,atan2,min,max}=Math, tau=2*PI;
  let seed=234709, rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const rand=(a,b)=>a+(b-a)*rnd(), pick=a=>a[floor(rnd()*a.length)], clamp=x=>min(1,max(0,x)),
    ease=t=>(t=clamp(t),t*t*(3-2*t)),step=(a,b,t)=>ease((t-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t,
    wrap=(t,n)=>t-n*floor(t/n);
  function tex(w,h,m,fn){let t=make(Math.round(w*m),Math.round(h*m)),g=t.getContext('2d');g.scale(m,m);fn(g);return t}
  function gradient(gr,stops){for(let i=0;i<stops.length;i++){let st=stops[i];Array.isArray(st)?gr.addColorStop(...st):gr.addColorStop(i/(stops.length-1),st)}return gr}
  const linear=(g,x,y,u,v,...s)=>gradient(g.createLinearGradient(x,y,u,v),s);
  const radial=(g,x,y,r,...s)=>gradient(g.createRadialGradient(x,y,0,x,y,r),s);
  function oval(g,x,y,w,h,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,rot,0,tau);g.fill()}
  function dot(g,x,y,r,c){oval(g,x,y,r,r,c)}
  function polygon(g,c,...pts){g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fillStyle=c;g.fill()}
  function line(g,c,w,...pts){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke()}
  function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function star(g,x,y,n,a,b,f,ang=-PI/2){
    let pts=[]; for(let i=0;i<n*2;i++){let t=ang+i*PI/n,r=i%2?b:a;pts.push(x+r*cos(t),y+r*sin(t))} polygon(g,f,...pts);
  }
  function stamp(g,s,x,y,w,h=w){g.drawImage(s,x-w/2,y-h/2,w,h)}
  function glowTex(colors){return tex(200,200,1,g=>rect(g,radial(g,100,100,100,...colors),0,0,200,200))}
  const glow=glowTex(['#fffdda',[.05,'#ffda73e6'],[.13,'#ffb437a6'],[.26,'#ff8d1e60'],[.53,'#ff781023'],'#ff660000']),
    redGlow=glowTex(['#ff813daa',[.28,'#ff371362'],'#ff211100']),
    fireLight=glowTex(['#ffbe61b0',[.3,'#ff87126b'],'#ff480000']),
    shade=glowTex(['#0b0504ff',[.5,'#100404e6'],[.75,'#1406018c'],'#180a0100']),
    mist=glowTex(['#fffdf6af',[.45,'#ffefdaa4'],'#fff2e600']),
    snowGlow=glowTex(['#fff',[.38,'#f9fefff2'],[.75,'#bce4ff77'],'#a4caff00']);
  const glint=tex(120,120,2,g=>{
    g.translate(60,60);for(let i=0;i<8;i++){g.rotate(PI/4);let l=i%2?58:27; polygon(g,linear(g,0,0,l,0,'#fffde4af','#ffce4600'),0,-1.35,l,0,0,1.35)}
    stamp(g,glow,0,0,54);dot(g,0,0,1.65,'#fff')
  });
  // Painted fir sprays. Each whorl in the crown is made of individual 3D boughs.
  function spray(k,l){
    const col=(a,red=0)=>'rgb('+[max(0,Math.round((a*.48+red)*l)),Math.round(a*l),Math.round((a*.45-red*.26)*l)].join(',')+')'
    return tex(150,110,1.5,g=>{
      g.lineCap='round';
      let needles=[];
      function twig(x,y,u,v,len,side,br){
        let theta=atan2(v-y,u-x), n=Math.hypot(x-u,y-v)*1.12;
        let base=rand(.83,1.2)*br,sky=rand(0,10);
        line(g,'#211a0e',1.5,x,y,u,v);line(g,'#b683434e',.68,x,y-.5,u,v-.5);
        for(let j=0;j<n;j++){
          let f=(j+rnd())/n, i=j%2?1:-1, a=theta+i*rand(.29,1.35)*(1-.58*f*f);
          let X=lerp(x,u,f),Y=lerp(y,v,f),L=rand(.73,1.24)*(1-.39*f*f)*len;
          let v1=rand(22,68)*base*(1+.27*f+(i==-1?.17:0));
          if(rnd()<.09)v1*=1.54;
          let red=(v1>76?rand(5,38):rand(-6,9))+sky;
          let X1=X+L*cos(a), Y1=Y+L*sin(a);
          needles.push([X,Y,X1,Y1,col(v1,red),rand(.65,1.48),v1]);
        }
      }
      let curv=rand(-7,4),jitter=rand(-3,3),branch=f=>[8+121*f,55+curv*sin(PI*f)+jitter*f];
      for(let j=0;j<12;j++){
        let f=.032+j*.065, side=j%2?1:-1, [x,y]=branch(f), L=(1-f*.44)*rand(35,49),theta=side*rand(.5,1.05);
        let X=x+cos(theta)*L, Y=y+sin(theta)*L;
        twig(x,y,X,Y,10,side,rand(.6,.93));
        if(j<8)twig(x+.33*(X-x),y+.33*(Y-y),X-9,Y+side*6,9,side,.85);
      }
      for(let j=0;j<4;j++)twig(...branch(j/4),...branch((j+1)/4),13,1,1);
      for(let [x,y,u,v,c,w,b] of needles)line(g,'#041307a3',w+1.4,x,y+1.2,u,v+1.2);
      for(let [x,y,u,v,c,w,b] of needles){
        line(g,c,w,x,y,u,v);
        if(b>82&&rnd()<.52)line(g,'#f5d9746e',.6,.35*x+.65*u,.35*y+.65*v,u,v)
      }
    })
  }
  let fronds=Array.from({length:18},(_,i)=>spray(i,[.54,.86,1.13,1.42,1.73,1.99][floor(i/3)]));
  const crown=[], trinkets=[], lights=[],notes=[],sixth=tau/6;
  const axis=425, lens=2220;
  function project(a,y,r){
    let z=r*cos(a),p=lens/(lens-z);
    return {x:p*r*sin(a),y:axis+(y-axis)*p,z,p}
  }
  const width=y=> max(4,(y-125)*.442+7+13*sin(PI*clamp((y-140)/610)));
  // A solid shadowed core prevents seeing through the trunk on the far side.
  const core=tex(540,660,1.4,g=>{
    g.translate(270,-108);
    for(let j=0;j<59;j++){
      let y=731-9.9*j, x=width(y)*.77;
      oval(g,0,y,x,x*.09+20,linear(g,-x,0,x,0,'#132113','#06130e','#0a160b','#08160c','#122317'));
    }
    for(let j=0;j<470;j++){
      let y=rand(180,725),x=rand(-.77,.77)*width(y),s=min((y-120)*.45,rand(20,71));
      g.save();g.translate(x,y);g.rotate(PI/2-.93*x/width(y)); stamp(g,pick(fronds.slice(0,5)),0,0,s,s*.79);g.restore();
    }
  });
  const randLump=(a,t)=>7*sin(a*5+.34*t)+5*cos(a*7+.54*t);
  for(let tier=0;tier<27;tier++){
    let y=732-tier*22.55,jitter=rand(-4,4), count=floor(6+width(y)*.161), offset=rand(0,tau);
    for(let i=0;i<count;i++){
      let a=offset+tau*(i+rand(-.22,.22))/count;
      let Y=y+jitter+rand(-9,9)+sin(5*a+2*tier)*4, r=width(y)*rand(.9,1.045)+min(1,(y-126)/90)*rand(-8,10);
      let len=min((y-94)*.67,rand(76,122)+r*.11);
      let down=rand(-.04,.49),d=rand(-.27,.27);
      // Each bough has an outward tip and two diverging branchlets.
      if(y<202)down-=.7*(202-y)/68;
      for(let h=0;h<3;h++){
        let main=h===2,l=len*(main?1:rand(.54,.87)), f=main?0:(h?1:-1)*rand(.28,.62);
        crown.push({a:a+f*min(1,.37*len/(r||1)),y:Y+(main?0:rand(-17,11)),r:max(1,r+12+14*sin(tier*1.7)+randLump(a,tier)-(main?0:rand(4,19))),dir:d+f,down:down+(main?0:rand(-.37,.32)),l,im:floor(rand(0,3)),light:clamp((main?.59:.39)+rand(-.28,.26)-.15*(tier%3===1)),main})
      }
    }
  }
  function pine(g,rot){
    g.drawImage(core,-270,108,540,660);
    // Layer back to front, the shadows from upper sprays sit above the sprays below.
    for(let b of crown){
      let a=b.a+rot,c=cos(a);
      if(c<-.54)continue;
      if(c<-.21)g.globalAlpha=step(-.54,-.21,c);
      let {x,y,p}=project(a,b.y,b.r);
      let sx=sin(a+b.dir), sy=b.down+(b.y-axis)*cos(a+b.dir)/lens;
      let small=b.y<184;
      let f=clamp(sqrt(sx*sx+sy*sy)), sign=sx>0?1:-1;
      let angle=atan2((sy+(small?-.08:.16))||.01,abs(sx)+.10), L=b.l*p*(.62+.49*f),H=b.l*p*(.58+.075*c);
      // Rotate the tapered needle texture around the branch's tip.
      let q=cos(angle),s=sin(angle);
      let k=min(5,max(0,floor(4.8*b.light+(.63-.77*sin(b.a))+.5*cos(b.a*3+b.y))));
      g.save();g.transform(sign*q,s,-sign*s,q,x,y);
      if(abs(sx)<.07)g.globalAlpha*=.36+.64*step(0,.07,abs(sx));g.drawImage(fronds[3*k+b.im],-L*.84,-H/2,L,H); g.restore();if(c<-.21)g.globalAlpha=1;
    }
  }


  const brass=(g,l,r)=>linear(g,l,0,r,0,'#542008','#db8e23','#fff1a4','#995115','#f7bd4f','#512008');
  function bow(g,x,y,s,red=true){
    g.save();g.translate(x,y);g.scale(s,s);
    const pal=red?['#4c050b','#b51117','#fe5434','#6c0711']:['#732c06','#d67e16','#ffdd79','#8c3f0a'];
    for(let i=0;i<2;i++){
      g.scale(-1,1);
      polygon(g,linear(g,4,2,18,16,...pal),2,1,6,-1,17,18,11,15,8,22);
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(16,-11,20,-16,22,-8);g.bezierCurveTo(28,17,16,7,2,3);
      g.closePath();g.fillStyle=linear(g,4,-12,1,8,pal[2],pal[1],pal[0],pal[1],pal[3]);g.fill();
      g.strokeStyle=pal[2];g.lineWidth=.6;g.stroke();
      oval(g,13,3,8.7,2,pal[0],.25);line(g,pal[1],1,3,1,15,-3)
    }
    oval(g,0,.5,4.8,5,linear(g,-5,0,5,0,...pal));g.restore();
  }
  function bauble(kind,detail){
    return tex(120,147,1.2,g=>{
      g.translate(60,87);
      let palette=[
        ['#ffab46','#e21a0c','#830309','#390509','#9c1005','#ff7e1b'],
        ['#fffca2','#ffb734','#cf6102','#843004','#fd9c0e','#ffe786'],
        ['#ff7a36','#ac0807','#4b030b','#27020c','#801310','#ff5736'],
        ['#fffdcf','#ffe3a1','#cc8e45','#815020','#e7ae54','#fff7b6'],
        ['#fff392','#eb8040','#c55413','#81280e','#dd5215','#ffbd42']
      ][kind];
      g.strokeStyle='#d4953b';g.lineWidth=2.6;g.beginPath();g.arc(0,-69,7,0,tau);g.stroke();
      rect(g,brass(g,-14,14),-14,-65,28,14);
      for(let i=-12;i<14;i+=5)line(g,'#471e01a8',1,i,-63,i,-53);
      rect(g,'#ffda89',-14,-64,28,1.7);
      dot(g,0,0,55,'#3b0d06');
      dot(g,0,0,54,radial(g,-13,-14,70,[0,palette[0]],[.28,palette[1]],[.61,palette[2]],[.77,palette[3]],[.89,palette[4]],palette[5]));
      g.save();g.beginPath();g.arc(0,0,53.6,0,tau);g.clip();
      // Reflected fire and window panes.
      oval(g,15,30,42,13,linear(g,0,16,0,50,'#23041000','#ffa949a8','#ffb23000'),-.26);
      oval(g,4,-32,40,15,linear(g,0,-51,0,-13,'#fff7e646','#ffe9b316','#471c031f'),.13);
      oval(g,0,-49,17,7,'#350a0a91',-.04);
      if(detail===1){
        for(let j of [-1,1]){g.strokeStyle='#fff3a1b5';g.lineWidth=2;g.beginPath();g.ellipse(0,-3+j*13,59,10,0,0,PI);g.stroke()}
        for(let x=-45;x<53;x+=16)star(g,x,7-x*x/500,5,5,2,'#fff3b6be');
      }else if(detail===2){
        g.save();g.translate(6,6);for(let j=0;j<6;j++){g.rotate(PI/3);line(g,'#ffe7abde',2,0,0,0,28);line(g,'#ffe7abde',2,-8,11,0,20,8,11);dot(g,0,28,2.3,'#fff3c6')}g.restore()
      }
      g.globalCompositeOperation='lighter';
      stamp(g,glow,-26,-28,82);
      oval(g,-26,-29,10,5.5,'#fff8c6ed',-.82);dot(g,-16,-19,2.4,'#fff4de');
      g.save();g.translate(30,-19);g.rotate(.61);
      for(let j=0;j<4;j++){rect(g,'#fff3c89b',j%2*8-8,floor(j/2)*10-8,6,8)}g.restore();
      for(let i=0;i<22;i++){
        let a=rand(-.35,3.55),r=rand(38,52);dot(g,r*cos(a),r*sin(a),rand(.3,1.9),'#fee18b70')
      }
      oval(g,-44,12,3.6,14,'#ffb23086',-.31);dot(g,34,26,5,'#ffa6237a');
      g.restore();
    });
  }
  const orbs=Array.from({length:15},(_,i)=>bauble(i%5,floor(i/5)));
  // Miniature greeting cards and envelopes, hand-illustrated on textured ivory paper.
  function holly(g,x,y,m=1){
    g.save();g.translate(x,y);g.scale(m,m);
    for(let i=0;i<5;i++){oval(g,9,0,10,3,i%2?'#355432':'#244835');g.rotate(-.61)}
    dot(g,-3,1,3,'#9c0d0f');dot(g,1,-3,3,'#d73016');dot(g,4,2,2.8,'#b81217');g.restore()
  }
  function miniature(g,type,w,h){
    rect(g,'#53220d',-1,1,w+2,h+1);
    rect(g,linear(g,0,0,w,h,'#ffdb91','#fff5d6','#ffeab0','#e9a35e'),0,0,w,h);
    if(type===0||type===4){
      if(type===4)rect(g,linear(g,0,0,w,h,'#670e13','#d42c1e','#9c0f0d'),0,0,w,h);
      let ink=type===0?'#9a682c':'#fdda88';
      line(g,ink,.8,0,h,w*.54,h*.34,w,h);
      polygon(g,'#5322135c',0,3,w*.5,h*.73,w,3);
      polygon(g,linear(g,0,0,0,h*.66,...(type===0?['#ffe5aa','#ffefbc','#ffda8f']:['#e53a1e','#a20b0c','#df2112'])),0,0,w,0,w*.5,h*.64);
      line(g,ink,.84,0,0,w*.5,h*.64,w,0);
      let x=w*.5,y=h*.57;
      dot(g,x,y+1,9,'#5e2115a1');
      dot(g,x,y,8.6,radial(g,x-2,y-2,12,...(type===0?['#e12d14','#970503','#520400']:['#ffed86','#d38019','#652303'])));
      star(g,x,y,5,5,2.3,type===0?'#ffc650':'#fff5c5');
      if(type===0)holly(g,6,h-5,.51);
      else {g.strokeStyle=ink;g.lineWidth=.8;g.strokeRect(3,3,w-6,h-6)}
    }else{
      g.save();g.beginPath();g.rect(4,4,w-8,h-14);g.clip();
      if(type===1){
        g.drawImage(outside,326,53,886,874,4,4,w-8,h-14)
      }else if(type===2){
        rect(g,'#f7e4bc',4,4,w-8,h-14);
        for(let i=0;i<3;i++){
          let Y=14+i*11,H=19+i*5,L=12+4*i;
          polygon(g,['#386147','#25493b','#123c32'][i],w/2,Y,w/2+L,Y+H,w/2-L,Y+H);
          for(let j=-1;j<=1;j++){dot(g,w/2+j*(7+i*1.4),Y+H-3-abs(j)*4,2,j?'#c81f0b':'#ffcb4f')}
        }
        star(g,w/2,14,5,6,2.8,'#ce6a09');
        for(let k=0;k<18;k++)dot(g,rand(5,w-5),rand(5,h-14),.78,'#db8d36');
      }else if(type===3){
        rect(g,linear(g,0,0,0,h,'#102546','#245a78','#e9cd97'),1,0,w,h);
        dot(g,w*.66,22,10,'#fff4cf');
        for(let k=0;k<52;k++)dot(g,rand(5,w-4),rand(5,h-17),rand(.3,.9),'#fff9d7');
        star(g,w*.28,19,5,4,1.5,'#ffda76');
        for(let k=0;k<8;k++){
          let x=rand(4,w-3),y=rand(28,57);
          for(let j=0;j<4;j++)polygon(g,'#0a3137',x,y+j*8,x-6-j,y+17+j*8,x+6+j,y+17+j*8);
        }
        oval(g,10,h-11,62,11,'#ffefd4',.12);
      }else{
        rect(g,'#a11b16',0,0,w,h);dot(g,w/2,36,21,'#f5ce8b');
        dot(g,w/2,36,19,'#f5efd3');dot(g,w/2,37,14,'#ba3121');
        for(let i=0;i<19;i++){let t=i*tau/19;oval(g,w/2+cos(t)*17,36+sin(t)*17,8,3,i%2?'#194c36':'#45613e',t+1)}
        bow(g,w/2,50,.55,false);star(g,w/2,35,5,10,4,'#ffe4ac')
      }
      g.restore();line(g,'#a7642b',.72,4,4,w-4,4,w-4,h-10,4,h-10,4,4);
      for(let j=0;j<16;j++)line(g,'#793b20',.6,w/2-14+j*1.6,h-5+rand(-1,1),w/2-12+j*1.6,h-6+rand(-1.5,1.5));
    }
    for(let i=0;i<230;i++)dot(g,rand(0,w),rand(0,h),rand(.1,.5),'#82401229');
  }
  const pictures=Array.from({length:6},(_,i)=>{
    const [w,h]=i%4===0?[81,55]:[60,75];
    return {w,h,img:tex(w+4,h+4,4,g=>{g.translate(2,1);miniature(g,i,w,h)})};
  });
  // Reserve regular gaps in the garlands; the data set can grow without moving the prizes.
  const shapes=[[269,3,.14],[398,5,-.52],[531,7,.42],[663,9,-.14]];
  const used=new Set(), popped=new Set(), pictureCache=new Map(), prizes=[];
  const order=[0,12,6,20,15,9,3,17,1,14,22,5,11,18,2,8,4,16,21,7,13,19,10,23];
  function bind(items) {
    for(const n of notes)n.data=null;
    items.forEach((item,i)=>{notes[order[i]].data=item});
    const current=new Set(items.map(it=>it.file));
    for(let k of pictureCache.keys())if(!current.has(k))pictureCache.delete(k);
  }
  function bindPhoto(key,src) {
    if(!key||!src||pictureCache.has(key)||!notes.some(n=>n.data?.file===key))return;
    const pic=new Image();
    pic.onload=()=>{
      if(!notes.some(n=>n.data?.file===key))return;
      const W=130,H=150, scale=Math.max(W/pic.width,H/pic.height);
      const img=tex(W,H,1,g=>{
        g.drawImage(pic,(W-pic.width*scale)*.5,(H-pic.height*scale)*.5,pic.width*scale,pic.height*scale)
      });
      pictureCache.set(key,img)
    };
    pic.onerror=()=>pictureCache.delete(key);
    pictureCache.set(key,null);pic.src=src;
  }
  const pattern=[1,3,5, 1,4,2,0,1, 0,3,1,4,2,1,4, 5,1,4,2,0,3,0,3,1];
  for(let [y,n,az] of shapes){
    for(let j=0;j<n;j++){
      let k=notes.length,t=y+(j%2?4:-4)+rand(-3,3),a=az+tau*j/n;
      let card={kind:2,y:t,a,r:width(t)+22,tilt:rand(.065,.235)*(j%2?-1:1),type:pattern[k],id:k,scale:rand(.88,1)*(y<300?.86:1),phase:rand(0,6)};
      notes.push(card);trinkets.push(card)
    }
  }
  function nearby(a,y,r,sz=0,onlyCards=false){
    for(let it of trinkets){
      let dx=abs(atan2(sin(it.a-a),cos(it.a-a)))*r;
      let dy=abs(it.y-y);
      if(it.kind===2){
        let h=pictures[it.type].h,w=pictures[it.type].w;
        if(dx<w*.54*it.scale+sz+5 && dy< h*.55*it.scale+sz+5)return true
      }else if(!onlyCards&&dx*dx+dy*dy<(sz+it.sz+8)**2)return true;
    }
    return false
  }
  // Large baubles sit along four strands of the garland.
  for(const [y,count,phase] of [[201,3,-.33],[334,6,.51],[464,9,.13],[594,12,.27]]){
    for(let j=0;j<count;j++){
      let a=phase+tau*(j+rand(-.1,.1))/count;
      let e={a,r:width(y)+12,y:y+rand(-6,6),sz:y<240?17:rand(20,23),kind:1,type:1,phase:rand(0,tau)};
      trinkets.push(e)
    }
  }
  // Spaced ornaments of different weights sit between the hanging letters.
  for(let i=0;i<4500 && trinkets.length<112;i++){
    let a=rand(-PI,PI),y=185+527*sqrt(rnd()),r=width(y)+rand(1,15);
    let sz=rand(12,19)*min(1,(y+40)/401)*(i<400?1:.69);
    if(nearby(a,y,r,sz+3))continue;
    trinkets.push({a,r,y,sz,kind:1,type:pick([0,0,2,2])+pick([0,0,0,0,5,10]),phase:rand(0,tau)})
  }
  for(let i=0;i<104;i++){
    let a=rand(0,tau), y=rand(161,731),r=width(y)+rand(-26,13);
    if(nearby(a,y,r,5))continue;
    trinkets.push({a,r,y,sz:rand(4.7,8),kind:1,type:pick([0,0,2,2]),phase:rand(0,tau)})
  }
  // Color and decoration stay fixed. Reassign hidden prizes only on a new round.
  const ornaments=trinkets.filter(e=>e.kind===1);
  ornaments.forEach((e,i)=>{
    e.orbId=i;
    e.type=5*Math.floor(e.type/5)+(i%2===0?1:i%4===1?0:2);
    e.star=e.sz>=16 && e.type<5 && e.phase<4.45;
  });
  function redeal(){
    used.clear();popped.clear();prizes.length=0;
    for(const e of ornaments)delete e.prize;
    for(const yellow of [true,false]){
      // The tiniest decorations remain fireworks, so the final numbers are reachable on phones.
      const pool=ornaments.filter(e=>(e.type%5===1)===yellow).sort((a,b)=>b.sz-a.sz).slice(0,30);
      for(let n=0;n<15;n++){
        const [orb]=pool.splice(Math.floor(Math.random()*pool.length),1);
        orb.prize=prizes.length;
        prizes.push(orb);
      }
    }
  }
  redeal();
  // A spiral of warm white lights, dipping softly between branches.
  let spiral=0;
  for(let s=0;s<tau*6.7;){
    let a=s-1.17,y=155+13.6*s+sin(a*4+1.3)*(6+s*.26),r=width(y)+7;
    lights.push({a,y,r,phase:rand(0,tau),sz:rand(1.7,3.3),j:rand(-3,3),bright:rnd(),on:!nearby(a,y,r,0,true)});
    s+=rand(14,21)/r;spiral++
  }
  for(let i=0;i<354;i++){
    let a=rand(0,tau),y=147+582*sqrt(rnd()),r=width(y)+rand(-29,18);
    lights.push({a,y,r,phase:rand(0,tau),sz:rand(.8,2.55),j:0,bright:rnd()*.93,on:!nearby(a,y,r,0,true)});
  }
  const knot=tex(60,54,2,g=>bow(g,30,20,1.25,false));
  const redKnot=tex(60,54,2,g=>bow(g,30,20,1.25,true));


  const topper=tex(160,160,2.5,g=>{
    g.translate(80,80);
    star(g,0,0,5,65,30,'#6a300a');star(g,0,0,5,63,29,'#fff794');
    for(let i=0;i<10;i++){
      let a=PI*i/5, b=a+PI/5, r=i%2?26:60, r2=i%2?60:26;
      let x=r*sin(a),y=-r*cos(a),u=r2*sin(b),v=-r2*cos(b);
      polygon(g,linear(g,0,0,(x+u)*.65,(y+v)*.65,...(i%2?['#fff8b9','#ffda50','#ff9622']:['#ffd143','#d56406','#ffaf04'])),0,0,x,y,u,v);
      line(g,'#fff08a',1.3,0,0,x,y);
    }
    star(g,0,0,5,35,11,'#ffef7a9c');star(g,0,0,5,20,7,'#fffcd5');
  });
  function top(g,t,rot){
    const y=103,h=.91+.08*sin(t*2);
    rect(g,brass(g,-4,4),-4,123,8,58);
    for(let i=-1;i<=1;i++){
      g.save();g.translate(0,184);g.rotate(-1.57+i*.34);
      stamp(g,fronds[12+i],22,0,57,24);g.restore()
    }
    g.globalCompositeOperation='lighter';g.globalAlpha=.5*h;stamp(g,fireLight,0,y,362);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    stamp(g,topper,0,y,153+6*cos(rot*2),157);
    g.globalCompositeOperation='lighter';g.globalAlpha=.71*h;
    stamp(g,glow,-2,y-4,221);
    stamp(g,glint,-19,y-15,110*(1+sin(t*1.5)*.36));g.globalAlpha=1;g.globalCompositeOperation='source-over';
  }
  function branchesLit(g,rot,t,hit){
    let last=null,bulbs=[];
    for(let j=0;j<lights.length;j++){
      let l=lights[j],a=l.a+rot,c=cos(a);
      if(c<-.19){last=null; continue}
      let {x,y,p}=project(a,l.y+l.j,l.r);
      if(last&&j<spiral&&c>=-.08){
        line(g,'#311907d9',1.85,...last,x,y); line(g,'#d79a3c94',.94,last[0],last[1]-.7,x,y-.7)
      }
      last=[x,y];
      if(l.on)bulbs.push([x,y,l.sz*p,l.bright,l.phase,step(-.15,.26,c)*(1-.42*pow(.5+.5*sin(t*1.63+l.phase),4))]);
    }
    let active=[];
    for(let item of trinkets){
      let a=item.a+rot,c=cos(a),card=item.kind===2;
      if(c<-.04 || (card && !item.data) || popped.has(item.orbId) || used.has(item.prize))continue;
      let {x,y,z,p}=project(a,item.y,item.r), sz=card?item.scale*p:item.sz*p;
      let f=step(card?-.04:-.04,card?.21:.22,c);
      active.push({item,x,y,z,sz,f,a,c,p});
      g.globalAlpha=f*.66;
      if(c>.04)stamp(g,shade,x+2,y+5,card?115*sz:sz*3.2,card?99*sz:sz*3);
    }
    g.globalCompositeOperation='lighter';
    for(let [x,y,r,b,ph,f] of bulbs){
      g.globalAlpha=f*(.41+.42*b);stamp(g,glow,x,y,(b*12+14)*r);
      g.globalAlpha=f;dot(g,x,y,r,'#ffe38f');
      if(b>.925)stamp(g,glint,x,y,35+42*pow(.5+.5*sin(t*2.4+ph),5));
    }
    for(let {item:e,x,y,sz,f} of active){
      if(e.kind===1){
        let b=e.type%5;g.globalAlpha=f*(b===1?.54+.24*sin(e.phase+t*1.7):.27+.13*sin(e.phase+t*1.3));stamp(g,b%2?fireLight:redGlow,x,y,sz*6.1)
      }
    }
    g.globalCompositeOperation='source-over';
    active.sort((u,v)=>u.z-v.z);
    let sparkle=[];
    for(let {item:e,x,y,z,sz,f,a,c,p} of active){
      let ph=e.phase;
      g.globalAlpha=f;
      if(e.kind===1){
        let h=sz*1.59;
        line(g,'#ffc758a6',1,x,y-sz*1.16,x-.18*sz*sin(a),y-h-3);
        let unit=sz/55;
        g.drawImage(orbs[e.type],x-sz*1.09,y-87*unit,120*unit,147*unit);
        let tw=pow(.5+.5*cos(1.48*t+ph),7);
        if(e.star){
          star(g,x,y+sz*.09,5,sz*.48,sz*.225,'#b45a02');
          star(g,x,y+sz*.06,5,sz*.43,sz*.19,'#fff9cb');
          tw=.36+.63*tw;
        }
        if(c>.12)hit.push({x,y,w:2*sz,h:2*sz,kind:'orb',key:e.prize,orb:e.orbId});
        sparkle.push([x,y,sz,tw,f,e.type%5])
      }else{
        let {img,w,h}=pictures[e.type],q=max(.11,pow(max(0,c),.66)),swing=e.tilt+.04*sin(1.74*t+ph)+.016*cos(2.8*t+ph);
        let dh=(h*.5+18)*sz,sx=x+sin(swing)*dh,sy=y-cos(swing)*dh;
        line(g,'#5b210cea',2.25,x,y,sx,sy);line(g,'#ffd579',1.14,x,y,sx,sy);
        g.save();g.translate(sx,sy);g.rotate(swing);
        g.scale(sz*q,sz);g.translate(0,h*.5+18);
        g.transform(1,-sin(a)*(y-axis)/lens,0,1,0,0);
        stamp(g,img,0,0,w+4,h+4);
        const snap=pictureCache.get(e.data.file);
        if(snap&&e.type!==0&&e.type!==4){
          g.drawImage(snap,4-w/2,4-h/2,w-8,h-14);
          rect(g,'#ffbc631d',4-w/2,4-h/2,w-8,h-14);
        }
        if(q<1)rect(g,'rgba(91,33,8,'+((1-q)*.38)+')',-w/2,-h/2,w,h);
        dot(g,0,-h/2+4,2.45,'#bb6f12');dot(g,0,-h/2+4,1.3,'#42230d');
        line(g,'#ffdf87',1.35,0,-h/2+4,0,-h/2-7);
        stamp(g,e.type===4||e.type===5?knot:redKnot,0,-h/2-1,27,24.3);
        g.restore();
        if(c>.08)hit.push({x,y,w:sz*q*w,h:sz*h,kind:'letter',id:e.data.id});
      }
    }
    g.globalCompositeOperation='lighter';
    for(let [x,y,r,b,f,k] of sparkle){
      g.globalAlpha=f*(.16+.23*b);stamp(g,k%2?glow:redGlow,x-r*.1,y-r*.22,4.25*r);
      if(b>.09){g.globalAlpha=f*b;stamp(g,glint,x-.47*r,y-.49*r,3.5*r)}
    }
    g.globalCompositeOperation='source-over';g.globalAlpha=1;
  }
  const base=tex(350,184,2,g=>{
    g.translate(175,64);
    rect(g,linear(g,-29,0,29,0,'#331a0d','#481f0b','#1c0905'),-29,-57,58,102);
    oval(g,0,71,115,29,'#311108');oval(g,0,71,110,26,'#b85a0b');oval(g,0,66,108,28,'#320e04');
    let red=linear(g,-105,0,105,0,'#310609','#931508','#6c0605','#43060a','#4f0806','#1e0808');
    polygon(g,red,-99,7,99,7,89,64,-89,64);oval(g,0,62,89,24,red);
    for(let j=0;j<3;j++){
      g.lineWidth=j===1?1.5:4;g.strokeStyle=brass(g,-100,100);
      g.beginPath();g.ellipse(0,57+j*6,91-j,20,0,0,PI);g.stroke()
    }
    for(let a=-1.4;a<1.5;a+=.36)star(g,91*sin(a),34+20*cos(a),5,6,2.5,'#d39230');
    oval(g,0,16,102,21,brass(g,-98,101));oval(g,0,11,102,21,'#321107');
    oval(g,0,6,102,20,brass(g,-100,100));oval(g,0,3,98,20,'#170c07')
  });
  const flakes=Array.from({length:650},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]),
    sparks=Array.from({length:125},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);
  function indoor(g,t,rot,hit,small){
    const pulse=.74+sin(t*8)*.06+sin(t*16)*.04+sin(t*4.7)*.12+.02*cos(t*27);
    g.drawImage(room,0,0,1536,1024);
    // Weather beyond the window panes, firelight on the wood, and curls of steam.
    g.save();
    g.beginPath();for(let x of [453,530,662,736,815,945,1024])for(let y of [158,253,356,455])g.rect(x,y,64,y===455?71:86);
    g.clip();
    for(let [x,y,z,s] of flakes.slice(0,256)){
      g.globalAlpha=.34+.4*s;
      stamp(g,snowGlow,460+642*x+8*sin(t*.68+z*23),151+wrap(401*y+t*(11+15*z),401),1.7+3.1*s)
    }g.restore();
    g.globalCompositeOperation='lighter';
    g.globalAlpha=.39*pulse;stamp(g,fireLight,169,573,657,649);stamp(g,glow,158,569,286+61*sin(t*8),334+102*cos(t*6));
    g.globalAlpha=pulse*.24;stamp(g,fireLight,177,793,300,599);
    for(let i=0;i<13;i++){
      let u=wrap(t*(.91+.42*flakes[i][4])+flakes[i][1],1);
      g.globalAlpha=sin(u*PI)*.47;stamp(g,glow,113+86*flakes[i][3]+sin(u*6+i)*9,588-u*(63+40*flakes[i][0]),31+21*u,65+91*u)
    }
    for(let [x,y,z,s] of sparks.slice(0,42)){
      let f=wrap(y+t*(.26+.45*z),1);
      g.globalAlpha=.95*(1-f);stamp(g,glow,83+160*x+12*sin(f*6+z*22),596-185*f,4+s*8,9+s*14);
    }
    for(let j=0;j<46;j++){
      let u=wrap(j/46+.32*t,1);
      g.globalAlpha=.042*sin(u*PI);stamp(g,mist,1444+sin(u*7-t*2)*13*u,530-87*u,10+20*u,18+27*u)
    }
    let sources=[[54,214],[287,274],[438,614],[1141,610],[1302,448],[1509,461],[1243,293],[166,40],[1283,78]];
    sources.forEach(([x,y],i)=>{g.globalAlpha=.28+.09*sin(t*3+i*5)+.014*sin(t*24+i);stamp(g,glow,x,y,i===4?235:139)});
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
    g.save();g.translate(768,793);g.scale(small,small);g.translate(0,-793);
    g.globalAlpha=.76;stamp(g,shade,0,783,908,201);g.globalAlpha=.93;stamp(g,shade,0,814,465,97);
    g.globalAlpha=1;g.drawImage(base,-175,674,350,184);
    g.globalAlpha=.45;stamp(g,shade,0,732,455,124);
    g.globalAlpha=1;
    pine(g,rot);
    branchesLit(g,rot,t,hit);
    top(g,t,rot);g.restore();
    for(let h of hit){h.x=768+h.x*small;h.y=793+(h.y-793)*small;h.w*=small;h.h*=small}
    g.globalCompositeOperation='lighter';
    for(let [x,y,z,s,b] of sparks){
      let u=wrap(y+t*(.009+.015*b),1),X=1536*x+14*sin(1.2*t+s*22),Y=901-814*u;
      let f=(.34+.23*cos(t*1.7+z*41))*sin(u*PI);
      g.globalAlpha=f;stamp(g,glow,X,Y,4+z*19);
      if(s>.9){g.globalAlpha=f*.45;stamp(g,glint,X,Y,31+z*47)}
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
  }

  const windowFrame=tex(1536,1024,1,g=>{
    g.drawImage(outside,0,0,1536,1024);
  });
  function door(g,left=678,right=866){
    g.beginPath();g.moveTo(left,719);g.lineTo(left,528);
    g.bezierCurveTo(left,482,718,447,771,447);
    g.bezierCurveTo(824,447,right,477,right,524);g.lineTo(right,719);g.closePath();
  }
  // Swing the arched door inwards on its right hinge, projecting each strip in 3D.
  function openDoor(g,alpha,dist){
    const cx=772,cy=561,xr=866,side=188,phi=alpha*PI*.69;
    const sample=q=>{
      let s=dist/(dist+sin(phi)*q);
      return [(xr-cos(phi)*q-cx)*s+cx,s]
    }
    let [x0,sz]=sample(side);
    if(x0>=xr)return;
    const upper=x=>524-78*sqrt(max(0,1-((x-cx)/94)**2));
    g.save();g.beginPath();g.moveTo(xr,719);
    for(let j=0;j<=side;j++){
      let [x,k]=sample(j);g.lineTo(x,cy+(upper(xr-j)-cy)*k)
    }
    g.lineTo(x0,cy+158*sz);g.closePath();g.clip();
    let strip=min(260,Math.ceil((xr-x0)*1.15));
    for(let j=0;j<strip;j++){
      let a=j*side/strip,b=(j+1)*side/strip,[x1,k]=sample(a),[x2,k2]=sample(b);
      g.drawImage(windowFrame,xr-b,444,b-a+.23,278,x2,cy-117*k2,x1-x2+.75,278*k2);
    }
    g.globalAlpha=.34*alpha;rect(g,'#270900',660,425,210,300);
    g.globalCompositeOperation='lighter';g.globalAlpha=.6*alpha;
    rect(g,linear(g,x0,0,xr,0,'#ff991e9a','#ff6b1200','#10000000'),x0,441,xr-x0,285);
    g.restore();
    let edge=7*sin(phi)*sz;
    rect(g,linear(g,x0-edge,0,x0,0,'#e29437','#692c10','#2e0e06'),x0-edge,cy-38*sz,edge,196*sz)
  }
  const over=glowTex(['#fffddd99',[.45,'#ffce8176'],'#ff952700']);
  function street(g,w,h,t,aspect){
    let u=clamp((t-.15)/5.6),
        yTarget=lerp(512,565,step(.08,3.85,t)), xTarget=lerp(768,772,step(.3,3,t)),
        walk=sin(PI*u), progress=1.06*u*u*(2.46-1.46*u),
        dist=max(.025,1-progress), scale=1/dist, entrance=step(3.45,5.19,t);
    let sx=max(w/1536,h/1024)*scale,
        offX=w/2-sx*(xTarget+sin(t*5.52)*2.77*walk*dist),
        offY=h/2-sx*(yTarget+sin(t*11.04)*1.62*walk*dist);
    if(entrance>=1)return;
    g.save();g.translate(offX,offY);g.scale(sx,sx);
    if(entrance>0){
      if(scale<9){g.save();
      door(g);g.rect(-2,-2,1541,1028);g.clip('evenodd');
      g.drawImage(windowFrame,0,0);g.restore()}
      g.save();door(g);g.clip();
      openDoor(g,entrance,870*dist);
      g.restore();
    }else g.drawImage(windowFrame,0,0);
    g.globalCompositeOperation='lighter';
    for(let [i,[x,y]] of [[632,511],[913,512],[465,748],[1082,750],[296,852],[1246,866],[778,217],[421,545],[1119,541]].entries()){
      g.globalAlpha=.23+sin(2.5*t+i)*.052+cos(12*t+i*3)*.023;stamp(g,glow,x,y,i<6?177:401);
    }
    if(entrance>0){
      g.globalAlpha=(sin(PI*entrance)*.54+step(4.24,4.88,t)*.25)*(1-step(4.46,5.18,t));
      stamp(g,over,704+51*entrance,565,215+entrance*113,394);
      g.globalAlpha=entrance*.51;stamp(g,glow,763,723,342,87);
    }
    g.restore();
    g.save();g.globalCompositeOperation='lighter';
    // The camera passes through three-dimensional fields of drifting flakes.
    let fade=1-step(3.83,4.94,t);
    for(let [x,y,z,s,b] of flakes){
      let depth=1.36-z*1.26-progress;
      if(depth<.066) continue;
      let p=max(w/1536,h/1024)/depth;
      let X=w/2+p*(2180*(x-.5)+15*sin(8*b+t)),Y=h/2+p*(wrap(y*1440+(26+36*s)*t,1440)-720+9*sin(t*.8+6*z));
      if(X<-45||X>w+45||Y<-45||Y>h+45)continue;
      g.globalAlpha=fade*step(.06,.4,depth)*(.33+.67*s);
      stamp(g,snowGlow,X,Y,(1.2+5*b)*p);
    }g.restore()
  }
  function render(g,w,h,t,angle,cinema=false){
    let aspect=w/h,hit=[],zoom=1,posX=0,posY=0;
    g.save();g.globalAlpha=1;g.globalCompositeOperation='source-over';rect(g,'#180b08',0,0,w,h);
    if(t>=3.45){
      const rot=angle??(t-5)*tau/(cinema?32:51);
      let through=step(3.45,7.9,t), portrait=clamp((.85-aspect)/.4);
      let s0=max(w/1536,h/1024), short=max(0,aspect-1.5);
      let small=min(1, w/(s0*689),h/(s0*900))*(.835+.165*through);
      let center=lerp(512,452,clamp(short*3));
      if(aspect>1.7)center=793-333*small;
      let push=cinema?step(10.3,16.8,t)*(1-step(20.8,29.8,t)):0;
      let s=s0*(1+.037*through+push*.68)*(1-.4*portrait*(1-through));
      if(portrait && s<h/1024)s=h/1024;
      let targetY=center+push*(32+56*step(15,22,t))-(1-through)*6;
      if(s<max(w/1536,h/1024))s=max(w/1536,h/1024);
      let yoff=clamp((h*.5-targetY*s)/(h-1024*s||-.0001))*(h-1024*s),
        xoff=w*.5-(768+push*38*sin((t-15)*.64))*s;
      g.save();g.translate(xoff,yoff);g.scale(s,s);
      indoor(g,t,rot,hit,small);
      g.restore();
      for(let q of hit){q.x=xoff+s*q.x;q.y=yoff+s*q.y;q.w*=s;q.h*=s}
    }
    if(t<5.33){street(g,w,h,t,aspect);hit.length=0}
    let shadeV=gradient(g.createRadialGradient(w/2,h*.46,.24*min(w,h),w/2,h*.48,.72*Math.hypot(w,h)),['#15060100',[.57,'#18060013'],'#0d0000bf']);
    rect(g,shadeV,0,0,w,h);
    g.restore();return hit
  }
  return {render,notes,bind,bindPhoto,used,prizes,ornaments,popped,redeal};
}
