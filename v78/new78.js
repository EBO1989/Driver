// Swipe from right to left to go back, on every screen that is not a question.
// It presses the way back that the screen already has, so the result is always the same as the button.
let swipes78=false,backs78=false;
// Every question bank starts its own copy of the quiz. The finger always belongs to the newest copy.
function own78(name){window[name]?.abort();window[name]=new AbortController;return window[name].signal}
function back78(){
 if(backs78)return;backs78=true;
 const signal=own78("back78Stop");
 let g=null,busy=false;
 const root=document.documentElement,
 calm=()=>document.body.classList.contains("reduce50")||matchMedia("(prefers-reduced-motion:reduce)").matches,
 open=()=>Pe!=="home"&&Pe!=="quiz"&&!document.querySelector("dialog[open]"),
 way=()=>document.getElementById("retryBack")||(z?.fromHistory&&document.getElementById("toHistory"))||Un;
 function clean(){Ae.style.transform=Ae.style.transition=Ae.style.opacity="";root.classList.remove("back78")}
 function drop(){const p=g;g=null;if(p?.locked)clean()}
 function draw(x,w){Ae.style.transform="translate3d("+x+"px,0,0)";Ae.style.opacity=1-.45*Math.min(1,Math.abs(x)/w)}
 function slide(ms,ease,x,w,then){
  Ae.style.transition="transform "+ms+"ms "+ease+",opacity "+ms+"ms "+ease;draw(x,w);setTimeout(then,ms)
 }
 function finish(p){
  const w=root.clientWidth,go=p.screen===Pe&&open()&&p.v<.25&&(p.x<-w*.26||p.x<-24&&p.v<-.35);
  if(calm()){clean();if(go)way().click();return}
  busy=true;
  const end=()=>{busy=false;clean()};
  if(!go)return slide(260,"cubic-bezier(.2,.9,.3,1)",0,w,end);
  slide(Math.max(130,Math.min(220,(w+p.x)/Math.max(-p.v,1.6))),"ease-out",-w,w,()=>{
   Ae.style.transition="none";
   if(p.screen===Pe&&open())way().click();
   Ae.style.transform="translate3d("+w*.22+"px,0,0)";Ae.style.opacity=0;
   Ae.getBoundingClientRect();
   slide(230,"cubic-bezier(.2,.8,.3,1)",0,w,end)
  })
 }
 function move(e){
  const p=g;if(!p)return;
  if(e.touches.length>1||p.screen!==Pe)return drop();
  const t=e.touches[0],x=t.clientX-p.x0,y=t.clientY-p.y0;
  if(!p.locked){
   if(Math.hypot(x,y)<10)return;
   if(x>0||-x<Math.abs(y)*1.3||!e.cancelable){g=null;return}
   p.locked=true;p.x0-=10;root.classList.add("back78")
  }
  e.preventDefault();
  const nx=Math.min(0,t.clientX-p.x0),dt=Math.max(1,e.timeStamp-p.at);
  p.v=p.v*.4+(nx-p.x)/dt*.6;p.at=e.timeStamp;p.x=nx;
  draw(nx,root.clientWidth)
 }
 function end(e){
  const p=g;if(!p)return;g=null;
  if(!p.locked)return;
  if(e.cancelable)e.preventDefault();
  if(e.timeStamp-p.at>90)p.v=0;
  finish(p)
 }
 document.addEventListener("touchstart",e=>{
  if(e.touches.length>1)return drop();
  if(busy||!open()||e.target.closest?.("input,textarea,select,header"))return;
  const t=e.touches[0];
  g={screen:Pe,x0:t.clientX,y0:t.clientY,x:0,v:0,at:e.timeStamp,locked:false}
 },{capture:true,passive:true,signal});
 document.addEventListener("touchmove",move,{capture:true,passive:false,signal});
 document.addEventListener("touchend",end,{capture:true,passive:false,signal});
 document.addEventListener("touchcancel",drop,{capture:true,passive:true,signal})
}
