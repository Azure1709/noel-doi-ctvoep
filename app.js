'use strict';
// Trang công khai chỉ hiển thị cảnh rừng. Google kiểm tra quyền trước khi cho đọc thiệp.
(()=>{
 const scene=document.querySelector('#world'), hint=document.querySelector('#hint');
 const count=6;let current=0,last=0,drag,block=0,acc=0,dir=0;
 Walk.setCount(count);
 function go(index){
   current=Math.max(0,index>count?0:index);
   scene.classList.add('travel');
   Walk.to(current,()=>{scene.classList.remove('travel')});
   hint.querySelector('span').textContent=current===count?'Trở về đầu đường':current?'Dạo bước tiếp':'Cuộn hoặc vuốt lên để dạo bước';
 }
 hint.addEventListener('click',()=>go(current+1));
 scene.addEventListener('wheel',event=>{
   if(event.ctrlKey||Math.abs(event.deltaY)<1)return;
   event.preventDefault();
   const now=performance.now(), sign=Math.sign(event.deltaY);
   if(now-last>140||dir!==sign){acc=0;block=0}
   dir=sign;last=now;
   if(now<block)return;
   acc+=event.deltaY*(event.deltaMode?30:1);
   if(Math.abs(acc)<35)return;
   block=now+840;acc=0;go(current+sign);
 },{passive:false});
 scene.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('header,footer'))return;
   drag={id:e.pointerId,y:e.clientY,start:Walk.at(current)};
   scene.setPointerCapture(e.pointerId)
 });
 scene.addEventListener('pointermove',e=>{
   if(e.pointerId!==drag?.id)return;
   const dy=drag.y-e.clientY;
   if(Math.abs(dy)>5)Walk.scrub(drag.start+Math.min(.95,Math.max(-.95,dy/innerHeight*1.65)));
 });
 scene.addEventListener('pointerup',e=>{
   if(e.pointerId!==drag?.id)return;
   const dy=drag.y-e.clientY;drag=null;
   go(current+(Math.abs(dy)<6?1:Math.abs(dy)>30?Math.sign(dy):0));
 });
 scene.addEventListener('pointercancel',()=>{if(drag){drag=null;go(current)}});
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
   if(e.key==='Home')go(0);
   else if(['ArrowRight','ArrowDown','PageDown'].includes(e.key))go(current+1);
   else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key))go(current-1)
 });
})();
