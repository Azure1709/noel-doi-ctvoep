'use strict';
(()=>{
const $=s=>document.querySelector(s), preview=$('#preview');
let cards=[],index=-1,shown=null,toastId,swipe;
const send=$('#send'),write=$('#writeLink');
const endpoint='https://script.google.com/macros/s/AKfycbyEpX6EVJZP8e2KucuybXQ_oijjfSs_SOkXFgUGk3KHDBgjesLwYLqpcG9sjbJ8BEQe/exec';
$('#formLink').href=write.href;
write.onclick=e=>{e.preventDefault();send.showModal()};
$('#formLink').onclick=()=>send.close();
send.querySelector('.close').onclick=()=>send.close();
send.onclick=e=>{if(e.target===send)send.close()};
let queued=false, inCabin=false;
let loading=true, failed=false;
const coverSrc='cottage.jpg';
// Public copies of the two photos uploaded outside the form folder.
// The feed's photo key stays with the image when a row is renamed or reordered.
const localPhotos=new Map([
  ["q9NUAF9BZu38JAnBQNF4_B29cX3UFr-lfhjuUpMNUBk","card-01.webp"],
  ["wXFw81jwZ6XfKsai0OYBAMNr99nXZr9y0Crl5LJcCIE","card-11.webp"]
]);
const num=n=>String(n).padStart(2,'0');
const dialogOpen=()=>preview.open||send.open;
function toast(s,hold=3000){
  clearTimeout(toastId);const t=$('#status');
  t.textContent=s;t.hidden=!s;if(s)toastId=setTimeout(()=>t.hidden=true,hold);
}
function photo(img,item){
  const button=img.closest('.photo');
  img.referrerPolicy='no-referrer';
  const revision=String((Number(img.dataset.rev)||0)+1);
  img.dataset.rev=revision;
  delete img.dataset.retry;
  const paint=src=>{
    if(img.dataset.rev!==revision)return;
    img.alt=item.file?'Ảnh trong thiệp của '+item.from:'Rừng thông phủ tuyết';
    img.src=src;
    button.disabled=false;delete button.dataset.state;
    if(preview.open&&shown?.contains(img))$('#preview img').src=src;
  };
  const error=()=>{
    if(!img.isConnected||img.dataset.rev!==revision)return;
    img.onerror=null;img.src=coverSrc;img.dataset.retry='1';
    img.alt='Bìa minh họa ngôi nhà tuyết. Ảnh của người gửi chưa tải được.';button.setAttribute('aria-label','Thử tải lại ảnh');
    button.disabled=false;button.dataset.state='Ảnh chưa tải được · Chạm để thử lại';
    thumbs.delete(item.file);fullSize.delete(item.file);
  };
  button.setAttribute('aria-label','Xem ảnh lớn');
  img.onerror=error;
  if(!item.file){paint(coverSrc);img.alt='Bìa minh họa ngôi nhà tuyết';return}
  const cached=localPhotos.get(item.file)||(!fullSize.has(item.file)&&thumbs.get(item.file));
  if(cached)paint(cached);
  else{
    img.alt='Đang tải ảnh';img.src=coverSrc;
    button.dataset.state='Đang tải ảnh…';button.disabled=true;
    picture(item.file).then(src=>{if(img.isConnected)paint(src)}).catch(error);
  }
}

function openPhoto(img){
  const large=$('#preview img');large.alt=img.alt;large.src=img.src;
  preview.showModal();
}
// Flow into one column per page without splitting the text or losing line breaks.
function paginate(message,pager){
  const [prev,label,next]=pager.children;
  pager.hidden=false;
  message.classList.add('paged');
  const width=parseFloat(getComputedStyle(message).width);
  const total=Math.round(message.scrollWidth/width);
  if(!Number.isFinite(total)||total<2){
    // Keep native scrolling available if the browser cannot fragment the text.
    pager.hidden=true;
    message.classList.remove('paged');
    return;
  }
  let page=0;
  function turn(n){
    page=Math.max(0,Math.min(n,total-1));
    pager.dataset.page=page;
    message.scrollLeft=page*width;
    label.textContent=(page+1)+' / '+total;
    prev.disabled=page===0;
    next.disabled=page===total-1;
  }
  prev.onclick=()=>turn(page-1);
  next.onclick=()=>turn(page+1);
  pager.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    turn(page+(e.key==='ArrowRight'?1:-1));
  };
  turn(Number(pager.dataset.page)||0);
}
function updateSizes(){
  if(!shown)return;
  const m=shown.querySelector('.message'),pager=shown.querySelector('.letterPages');
  const overflows=()=>m.scrollHeight>m.clientHeight+1;
  shown.classList.remove('expanded','compact');
  pager.hidden=true;
  m.classList.remove('paged','more');
  m.scrollTop=m.scrollLeft=0;
  if(overflows()){
    const header=$('header'),top=header.offsetTop+header.offsetHeight+16;
    const bottom=inCabin?world.clientHeight-22:$('footer').offsetTop-16;
    shown.style.setProperty('--reading-height',(bottom-top)+'px');
    shown.style.setProperty('--reading-center',(top+bottom)/2+'px');
    shown.classList.add('expanded');
    if(overflows())shown.classList.add('compact');
    if(overflows())paginate(m,pager);
  }
  const scrollable=pager.hidden&&overflows();
  m.tabIndex=scrollable?0:-1;
  m.classList.toggle('more',scrollable);
  m.onscroll=scrollable?()=>m.classList.toggle('more',m.scrollTop+m.clientHeight+3<m.scrollHeight):null;
}
window.addEventListener('resize',updateSizes);
document.fonts?.addEventListener('loadingdone',updateSizes);
function show(n){
  const reduced=Winter.reduced.matches;

  const next=(n%cards.length+cards.length)%cards.length;
  index=next;
  const item=cards[index];
  const fragment=$('#letter').content.cloneNode(true);
  const wrap=fragment.querySelector('.letterWrap'),letter=wrap.querySelector('.letter');
  const image=letter.querySelector('.photo img'),message=letter.querySelector('.message');
  const signature=letter.querySelector('.signed'),title=letter.querySelector('h1');
  title.textContent='Gửi '+item.to+',';
  message.textContent=item.text;
  signature.querySelector('span').textContent=item.from;
  signature.classList.toggle('hand',/^[\x20-\x7e\u00c0-\u00ff]+$/.test(item.from));
  if(item.to.length>16||item.from.length>17){
    if(item.to.length>16)title.style.fontSize='1.15rem';
    if(item.from.length>17)signature.style.fontSize='1.05rem';
    if(item.to.length>30||item.from.length>32){
      title.textContent='Gửi '+(item.to.length>30?'bạn':item.to)+',';
      message.textContent=(item.to.length>30?'Gửi '+item.to+',\n\n':'')+item.text+(item.from.length>32?'\n\nTừ '+item.from:'');
      if(item.from.length>32)signature.querySelector('span').textContent='Thân gửi';
    }
  }
  letter.setAttribute('aria-label','Thiệp của '+item.from);
  // The placeholder and the actual photo can have different orientations.
  image.onload=()=>{
    if(shown!==wrap)return;
    const {naturalWidth:w,naturalHeight:h}=image;
    wrap.classList.toggle('portrait',h>w);
    wrap.classList.toggle('square',w===h);
    wrap.style.setProperty('--photo-ratio',w+' / '+h);
    updateSizes();
  };
  photo(image,item);
  letter.querySelector('.photo').onclick=()=>image.dataset.retry?photo(image,item):openPhoto(image);
  const dismiss=letter.querySelector('.stow');
  if(inCabin){dismiss.title='Đóng thiệp';dismiss.setAttribute('aria-label','Đóng thiệp')}
  dismiss.onclick=closeLetter;
  wrap.classList.toggle('left',index%2===1);
  $('#cards').replaceChildren(fragment);shown=wrap;
  controls();
  updateSizes();
  if(!reduced){
    letter.animate([
      {transform:'translateY(31%) scale(.44) rotate(-8deg)',opacity:0},
      {opacity:1,offset:.37},
      {transform:'translateY(-1.8%) scale(1.05) rotate(var(--tilt))',offset:.62},
      {transform:'translateY(.4%) scale(.985) rotate(var(--tilt))',offset:.83},
      {transform:'translateY(0) scale(1) rotate(var(--tilt))'}
    ],{duration:490,easing:'cubic-bezier(.25,.65,.29,1)',fill:'backwards'});
  }
  if(inCabin)dismiss.focus({preventScroll:true});
  prepare(index);
}
let destination=0,busy=false;
const world=$('#world');
const house=createHouse({
  read:id=>{const i=cards.findIndex(c=>c.id===id);if(i>=0&&inCabin&&!shown)show(i)},
  close:closeLetter,isReading:()=>!!shown||dialogOpen(),
  home:()=>leave(0),back:()=>leave(cards.length),
  getPhoto:key=>localPhotos.get(key)||thumbs.get(key),advanceBatch:loadTreePhotos,notify:toast
});
function closeLetter(){
  hide();controls();
  if(inCabin)$('#living').focus({preventScroll:true});
}
function enter(){
  if(!cards.length||busy||inCabin)return;
  inCabin=true;swipe=null;dragged=false;index=-1;
  hide();controls();toast('');Winter.pause();
  if(!Winter.reduced.matches) {
    const path=$('#grove');
    const move=path.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.34)'}],{duration:860,easing:'ease-in-out'});
    move.onfinish=()=>move.cancel();
  }
  house.enter(cards);
}
function leave(n){
  if(!inCabin)return;
  inCabin=false;hide();house.exit();Winter.resume();
  visit(n,true);lastWheel=performance.now();fired=true;
  if(!n)$('#begin').focus({preventScroll:true})
}
$('#jumpLast').onclick=()=>{if(cards.length&&!inCabin&&!busy)visit(cards.length)};
$('#cards').onclick=e=>{if(inCabin&&e.target===$('#cards'))closeLetter()};
function controls(){
  const intro=!destination,waiting=!cards.length;
  $('#jumpLast').hidden=inCabin||!intro||waiting||busy;
  world.classList.toggle('reading',inCabin&&!!shown);
  $('#writeLink').hidden=inCabin;
  $('footer').hidden=inCabin;
  if(inCabin){
    $('#announce').textContent=shown&&cards[index]?'Thiệp của '+cards[index].from:'Ngôi nhà cuối đường. '+cards.length+' thiệp trên cây thông.';
    return;
  }
  if(shown&&cards[index]){
    const item=cards[index],text='Thiệp '+(index+1)+' trên '+cards.length+', từ '+item.from+' gửi '+item.to;
    if($('#announce').textContent!==text)$('#announce').textContent=text;
  }
  $('#begin').hidden=!intro&&!!shown;
  $('#begin').disabled=loading&&queued;
  $('#begin span').textContent=intro?'Bắt đầu dạo bước':'Mở lại thiệp';
  $('nav').hidden=intro||!shown;
  $('#current').textContent=num(destination);$('#total').textContent=num(cards.length);
  $('#next').setAttribute('aria-label',destination===cards.length?'Bước vào ngôi nhà':'Cây tiếp theo');
  $('#next').title=destination===cards.length?'Bước vào ngôi nhà':'Cây tiếp theo';
  $('#dedication').textContent=waiting&&loading?'Giáng Sinh cùng đội CTV OEP':waiting&&failed?'Chưa đọc được thiệp. Trang sẽ tự thử lại.':waiting?'Đội CTV OEP · Chờ thiệp đầu tiên':cards.length+' lời chúc gửi '+(cards.every(c=>c.to===cards[0].to)?cards[0].to:'bạn');
  const phone=matchMedia('(pointer:coarse), (max-width:650px)').matches;
  $('#hint').hidden=waiting&&!loading;
  $('#hint span').textContent=!intro&&destination===cards.length?(phone?'Vuốt lên để vào nhà':'Cuộn tiếp để vào nhà'):phone?'Vuốt lên để đi tiếp':'Cuộn chuột hoặc vuốt lên để đi tiếp';
  if(!busy&&destination>0&&destination!==cards.length&&!shown)$('#hint span').textContent=phone?'Vuốt để đi tiếp':'Cuộn để đi tiếp';
  $('#home').hidden=intro;
  world.classList.toggle('onPath',!intro);
  if(waiting){
    $('#begin span').textContent=loading?(queued?'Đang mở thiệp…':'Bắt đầu dạo bước'):failed?'Thử lại':'Gửi tấm thiệp đầu tiên';
  }
}
function queueFirst(){
  if(loading&&!cards.length){queued=true;controls();return true}
  return false;
}
function hide(){
  const old=shown;shown=null;
  if(!old)return;
  old.inert=true;
  if(Winter.reduced.matches){old.remove();return}
  const a=old.animate([{opacity:1},{opacity:0,translate:'0 7%',scale:.87}],{duration:175,easing:'ease-out',fill:'forwards'});
  a.onfinish=()=>old.remove()
}
function visit(n,instant=false){
  if(inCabin)return;
  $('#jumpLast').hidden=true;
  n=Math.max(0,Math.min(cards.length,n));
  const reopening=n===destination&&!shown&&!busy;
  destination=n;lastMove=performance.now();busy=true;swipe=null;hide();
  world.classList.add('travel');
  world.classList.toggle('onPath',n!==0);
  world.classList.toggle('oddStop',n%2===1);
  $('#home').hidden=!n;
  $('#begin').hidden=true;$('nav').hidden=n===0;
  $('#current').textContent=num(n);
  const arrive=()=>{
    world.classList.remove('travel');busy=false;
    index=destination-1;
    if(destination&&cards[index])show(index);
    else{controls();$('#announce').textContent='Đầu đường, '+cards.length+' tấm thiệp'}
  };
  Walk.to(n,arrive,instant||reopening&&!dragged);
  dragged=false;
}
let dragged=false,lastMove=-Infinity;
function go(direction,manual=false){
  if(inCabin||dialogOpen()||(direction>0&&queueFirst())||!cards.length)return;
  if(busy&&!manual&&performance.now()-lastMove<350)return;
  const target=destination+direction;
  if(target<0)return;
  if(target>cards.length){
    if(!busy&&(manual||performance.now()-lastMove>1080))enter();
    return;
  }
  visit(target);
}
$('#previous').onclick=()=>go(-1,true);
$('#next').onclick=()=>go(1,true);
$('#home').onclick=()=>inCabin?leave(0):visit(0);
$('#begin').onclick=()=>{
  if(queueFirst())return;
  if(!cards.length){if(failed){queued=true;refresh()}else write.click();return}
  visit(destination||1);
};
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||dialogOpen()||e.altKey||e.metaKey||e.ctrlKey)return;
  if(inCabin){house.keys(e);return}
  if(e.key==='End'&&cards.length){e.preventDefault();visit(cards.length);return}
  if(e.key==='Escape'&&shown){hide();controls();return}
  if(e.target.closest('.message')&&['ArrowUp','ArrowDown','PageDown','PageUp',' '].includes(e.key))return;
  if(e.key==='Home'){e.preventDefault();visit(0);return}
  if(['ArrowRight','ArrowDown','PageDown','ArrowLeft','ArrowUp','PageUp'].includes(e.key)){
    e.preventDefault();go(['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1,!e.repeat)
  }
});
let amount=0,lastWheel=0,fired=false,previousSign=0;
world.addEventListener('wheel',e=>{
  if(inCabin||dialogOpen()||e.ctrlKey||e.metaKey)return;
  const m=e.target.closest('.message');
  if(m&&Math.abs(e.deltaY)>=Math.abs(e.deltaX)&&m.scrollHeight>m.clientHeight+2&&
    ((e.deltaY>0&&m.scrollTop+m.clientHeight+2<m.scrollHeight)||(e.deltaY<0&&m.scrollTop>1)))return;
  e.preventDefault();
  const t=performance.now();
  const change=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?300:1);
  if(!change)return;
  if(t-lastWheel>138||Math.sign(change)!==previousSign){amount=0;fired=false}
  lastWheel=t;previousSign=Math.sign(change);
  amount+=change;
  const deliberate=Math.abs(change)>=40&&t-lastMove>520;
  if(Math.abs(amount)>=23&&(!fired||deliberate)){go(Math.sign(amount));amount=0;fired=true}
},{passive:false});
let suppress=0;
world.addEventListener('pointerdown',e=>{
  if(inCabin||!e.isPrimary||e.button!==0||dialogOpen()||busy||e.target.closest('header,footer,.stow,.letterPages,a')||(!cards.length&&!loading))return;
  const m=e.target.closest('.message');
  if(e.pointerType==='mouse'&&!e.target.closest('button'))world.setPointerCapture?.(e.pointerId);
  swipe={x:e.clientX,y:e.clientY,id:e.pointerId,reading:m&&m.scrollHeight>m.clientHeight+2};
});
function delta(e){
  const dx=swipe.x-e.clientX,dy=swipe.y-e.clientY;
  return Math.abs(dx)>Math.abs(dy)?dx:swipe.reading?0:dy;
}
world.addEventListener('pointermove',e=>{
  if(!swipe||swipe.id!==e.pointerId||!cards.length||Winter.reduced.matches)return;
  const d=delta(e),k=destination+Math.sign(d);
  const a=Walk.at(destination);
  if(Math.abs(d)<10||k<0||k>cards.length){if(dragged)Walk.scrub(a);return}
  if(!dragged){
    world.setPointerCapture?.(e.pointerId);hide();dragged=true;world.classList.add('travel');
  }
  const progress=Math.min(.985,(Math.abs(d)-10)/Math.min(420,innerHeight*.46));
  Walk.scrub(a+(Walk.at(k)-a)*progress);
});
world.addEventListener('pointercancel',()=>{if(dragged)visit(destination);swipe=null});
world.addEventListener('pointerup',e=>{
  if(!swipe||swipe.id!==e.pointerId)return;
  const d=delta(e);swipe=null;
  if(Math.abs(d)>=35){
    suppress=performance.now()+120;
    if(destination===0&&d<0)visit(0);
    else go(Math.sign(d),true);
  }else if(dragged)visit(destination)
});
world.addEventListener('click',e=>{
  if(inCabin)return;
  if(performance.now()<suppress&&!e.target.closest('header,footer')){e.preventDefault();e.stopPropagation();return}
  if(busy||e.target.closest('a,button,footer,header,.letter'))return;
  if(!cards.length){queueFirst();return}
  const hit=[...document.querySelectorAll('.fir[data-stop]')].find(node=>{
    const b=node.getBoundingClientRect();
    return e.clientY>b.top&&e.clientY<b.bottom&&Math.abs(e.clientX-(b.left+b.width/2))<b.width*(.13+.37*(e.clientY-b.top)/b.height);
  });
  if(hit)visit(Number(hit.dataset.stop));
},true);
world.addEventListener('dragstart',e=>e.preventDefault());


preview.querySelector('.close').onclick=()=>preview.close();
preview.addEventListener('click',e=>{if(e.target===preview)preview.close()});
preview.addEventListener('close',()=>$('#preview img').removeAttribute('src'));
// The public feed never accepts a Drive ID, a spreadsheet range or a write request.
const token=/^[\w-]{43}$/;
const safeImage=src=>typeof src==='string'&&/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(src);
const thumbs=new Map(),fullSize=new Map(),batches=new Map();
let inFlight=false,failures=0;
async function request(params){
  const url=new URL(endpoint);
  url.search=new URLSearchParams(params);
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),60000);
  try{
    const res=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
    if(!res.ok)throw Error('Không tải được dữ liệu');
    const body=await res.json();
    if(body.error)throw Error('Nội dung chưa sẵn sàng');
    return body;
  }finally{clearTimeout(timeout)}
}
function storeThumbs(previews,list){
  if(!previews)return;
  for(const {file} of list){
    if(file&&safeImage(previews[file])){
      if(thumbs.size>=30)thumbs.delete(thumbs.keys().next().value);
      thumbs.set(file,previews[file]);
    }
  }
  if(inCabin)house.setPhotos();
}
function picture(file){
  if(localPhotos.has(file))return Promise.resolve(localPhotos.get(file));
  if(fullSize.has(file))return fullSize.get(file);
  if(thumbs.has(file))return Promise.resolve(thumbs.get(file));
  const p=request({view:'photo',id:file}).then(({image})=>{
    if(!safeImage(image))throw Error('Ảnh không hợp lệ');
    // Retain only a small thumbnail after a full-size photo is evicted.
    const tiny=new Image();
    tiny.onload=()=>{
      if(thumbs.has(file)||!cards.some(c=>c.file===file))return;
      try {
        const c=document.createElement('canvas'),s=Math.min(1,960/Math.max(tiny.width,tiny.height));
        c.width=Math.max(1,Math.round(tiny.width*s));c.height=Math.max(1,Math.round(tiny.height*s));
        c.getContext('2d').drawImage(tiny,0,0,c.width,c.height);
        storeThumbs({[file]:c.toDataURL('image/jpeg',.87)},[{file}])
      }catch{}
    };
    tiny.src=image;
    return image;
  }).catch(e=>{fullSize.delete(file);throw e});
  if(fullSize.size>=6)fullSize.delete(fullSize.keys().next().value);
  fullSize.set(file,p);
  return p;
}
function prepare(i,onlyBatch=false){
  // Load six small images per group and prefetch a nearby missing picture.
  const start=2+Math.floor(i/6)*6;
  const group=cards.slice(start,start+6);
  const key=start+'|'+group.map(c=>c.file).join('|');
  const needsPhoto=c=>c.file&&!localPhotos.has(c.file)&&!thumbs.has(c.file);
  if(group.some(needsPhoto)&&!batches.has(key)){
    if(batches.size>8)batches.delete(batches.keys().next().value);
    const pending=request({view:'thumbs',start}).then(({previews})=>{
      storeThumbs(previews,cards.slice(start,start+6));
      const active=cards[index];
      const img=shown?.querySelector('.photo img');
      if(img&&active?.file&&thumbs.has(active.file)&&img.closest('.photo').dataset.state){
        photo(img,active);
      }
      // Start the next missing images early, with at most two new requests here.
      if(!inCabin){
        const missing=group.filter(c=>needsPhoto(c)&&cards.some(x=>x.file===c.file));
        for(const item of missing.slice(0,2))picture(item.file).catch(()=>{});
      }
    }).catch(()=>batches.delete(key));
    batches.set(key,pending);
  }
  const ahead=cards[i+1]?.file;
  if(!onlyBatch&&ahead&&!localPhotos.has(ahead)&&!thumbs.has(ahead))picture(ahead).catch(()=>{});
  return batches.get(key);
}

// Some Form photos have no Drive thumbnail. Fetch only the missing pictures
// on the current tree and stop scheduling work if the visitor leaves it.
let treeRevision=0;
async function loadTreePhotos(start,end){
  const revision=++treeRevision;
  const current=()=>inCabin&&revision===treeRevision;
  const list=cards.slice(start,end);
  const requests=[];
  for(let i=Math.max(2,start-4);i<end;i+=6)requests.push(prepare(i-2,true));
  await Promise.all(requests);
  const pending=list.filter(c=>c.file&&!localPhotos.has(c.file)&&!thumbs.has(c.file));
  async function next(){
    while(current()&&pending.length){
      const {file}=pending.shift();
      try{await picture(file)}catch{/* Opening the card retries the photo. */}
    }
  }
  await Promise.all([next(),next()]);
}

const comparable=a=>JSON.stringify(a);
function apply(incoming,initial){
  const old=cards,oldIndex=inCabin?index:destination-1;
  const preserve=!initial;
  const anchor=old[oldIndex];
  const added=preserve?Math.max(0,incoming.length-old.length):0;
  const changed=comparable(incoming)!==comparable(old);

  if(changed&&preview.open) {
    const active=incoming.find(c=>c.id===anchor?.id);
    if(!preserve||!active||comparable(active)!==comparable(anchor)){preview.close();$('#preview img').removeAttribute('src')}
  }
  if(changed&&preserve){
    const files=new Set(incoming.map(c=>c.file));
    for(const cache of [thumbs,fullSize])for(const k of cache.keys())if(!files.has(k))cache.delete(k);
  }
  cards=incoming;

  if(inCabin){
    if(changed){
      Walk.setCount(cards.length);
      if(!cards.length){leave(0);return}
      destination=cards.length;
      house.sync(cards);
      if(shown){
        const at=cards.findIndex(c=>c.id===anchor?.id);
        if(at<0){index=-1;closeLetter()}
        else if(comparable(cards[at])!==comparable(anchor))show(at);
        else index=at;
      }
      if(added)toast('Đã treo thêm '+added+' thiệp mới lên cây.');
    }
    return
  }
  if(!changed&&preserve&&!busy&&cards.length===0)controls();
  if(changed||!preserve){
    Walk.setCount(cards.length);
    prepare(Math.max(0,destination-1));
    if(!preserve){visit(queued&&cards.length?1:0,!queued);queued=false}
    else if(destination){
      const keep=anchor?.id?cards.findIndex(c=>c.id===anchor.id):oldIndex;
      const safe=Math.max(0,Math.min(cards.length,keep<0?oldIndex+1:keep+1));
      if(destination!==safe||comparable(anchor)!==comparable(cards[safe-1]))visit(safe,true);
      else if(!busy)controls()
    }else controls();

  }

  if(added)toast('Vừa có thêm '+added+' cây thông mới!',4000);
}
let first=true,timer;
async function refresh(){
  if(inFlight)return;
  clearTimeout(timer);inFlight=true;
  if(first){loading=true;failed=false;controls()}
  try{
    const result=await request({view:'cards',...(first?{preview:'1'}:{})});
    if(!Array.isArray(result?.cards))throw Error('invalid');
    failed=loading=false;failures=0;
    const incoming=result.cards.filter(c=>c&&token.test(c.id)&&typeof c.from==='string'&&typeof c.text==='string').map(c=>({
      id:c.id,from:c.from,text:c.text,to:'đội CTV OEP',file:token.test(c.file)?c.file:''
    }));
    storeThumbs(result.previews,incoming);
    apply(incoming,first);
    if(first&&incoming.length){
      const preload=()=>house.warm().catch(()=>{});
      if(window.requestIdleCallback)requestIdleCallback(preload,{timeout:2400});else setTimeout(preload,640);
    }
    first=false;
  }catch{
    loading=false;failed=true;queued=false;failures++;
    if(first)controls();
    else if(failures===2)toast('Tạm mất kết nối. Trang vẫn giữ thiệp đã tải và sẽ thử lại.');
  }finally{
    inFlight=false;
    if(!document.hidden)timer=setTimeout(refresh,30000)
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else refresh()});
controls();refresh();
})();
