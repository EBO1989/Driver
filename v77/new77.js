// Card swipe, like a deck: the card follows the finger, tilts and flies off, and the next question waits underneath.
let keep77=false;
function under77(i){
 const B=z,m=B.items[i],y=q[m.id-1];
 if(m.ans===null)m.ord=Ie(y);
 const box=document.createElement("div");
 if(B.type==="exam"){
  const n=B.items.length,left=B.items.filter(f=>f.ans===null).length,after=B.items.findIndex((f,C)=>C>i&&f.ans===null);
  box.innerHTML=examCard77({i},m,y,n,left,after>=0?after:B.items.findIndex(f=>f.ans===null))
 }else{
  const done=B.items.filter(f=>f.ans!==null).length,view=Object.create(B,{i:{value:i}});
  box.innerHTML=Si(view,m,y,m.ans!==null,m.ans===0,done,0,[])
 }
 const card=box.querySelector(".driveCard");
 card.classList.add("under77");card.inert=true;card.setAttribute("aria-hidden","true");
 return card
}
function swipe77(){
 let g=null,flying=false;
 const calm=()=>document.body.classList.contains("reduce50")||matchMedia("(prefers-reduced-motion:reduce)").matches,
 live=p=>z===p.screen&&z.i===p.i&&p.card.isConnected,
 open=()=>Pe==="quiz"&&z&&document.getElementById("prev")&&!document.querySelector("dialog[open]:not(#win67)");
 function clean(p){
  p.under?.remove();p.under=null;Ae.classList.remove("swiping77");
  p.card.style.transform=p.card.style.transition=""
 }
 function drop(){const p=g;g=null;if(p?.locked)clean(p)}
 // 1 is the next question (finger to the right, as the page reads right to left), -1 is the previous one.
 function show(p,dir){
  if(p.dir===dir)return;
  p.dir=dir;p.under?.remove();p.under=null;
  const btn=document.getElementById(dir>0?"next":"prev");
  p.can=!!btn&&!btn.disabled;
  if(!p.can)return;
  const card=p.under=under77(p.i+dir),r=p.box;
  card.style.top=r.top+window.scrollY+"px";card.style.left=r.left+"px";card.style.width=r.width+"px";
  Ae.append(card)
 }
 function draw(p){
  const w=p.box.width,x=p.can?p.x:Math.sign(p.x)*w*.16*(1-Math.exp(-Math.abs(p.x)/(w*.4)));
  p.card.style.transform="translate3d("+x+"px,"+(p.can?p.y*.25:0)+"px,0) rotate("+x/w*(p.can?9:4)+"deg)";
  if(p.under)p.under.style.transform="scale("+(.93+.07*Math.min(1,Math.abs(x)/(w*.6)))+")"
 }
 function finish(p){
  if(!live(p))return clean(p);
  const w=p.box.width,far=Math.abs(p.x),speed=p.v*p.dir,go=p.can&&speed>-.25&&(far>w*.26||far>24&&speed>.35);
  if(go)window.cancelEbo68?.();
  flying=true;
  const ms=calm()?0:go?Math.max(170,Math.min(300,w/Math.max(speed,1.2))):320;
  p.card.style.transition="transform "+ms+"ms "+(go?"cubic-bezier(.3,.6,.5,1)":"cubic-bezier(.2,1.25,.4,1)");
  if(p.under)p.under.style.transition="transform "+ms+"ms ease-out";
  if(go){
   p.card.style.transform="translate3d("+p.dir*(document.documentElement.clientWidth+80)+"px,"+(p.y*.25+24)+"px,0) rotate("+p.dir*16+"deg)";
   p.under.style.transform="scale(1)"
  }else{
   p.card.style.transform="translate3d(0,0,0)";
   if(p.under)p.under.style.transform="scale(.93)"
  }
  setTimeout(()=>{
   flying=false;
   const ok=live(p);clean(p);
   if(!go||!ok)return;
   keep77=true;try{$s(p.dir)}finally{keep77=false}
   document.querySelectorAll("#qcard .opt.ok,#qcard .opt.ok .m").forEach(el=>el.style.animation="none")
  },ms)
 }
 function move(e){
  const p=g;if(!p)return;
  if(e.touches.length>1||!live(p))return drop();
  const t=e.touches[0],x=t.clientX-p.x0,y=t.clientY-p.y0;
  if(!p.locked){
   if(Math.hypot(x,y)<8)return;
   if(Math.abs(x)<Math.abs(y)*1.1||!e.cancelable){g=null;return}
   p.locked=true;p.x0+=Math.sign(x)*8;p.y0=t.clientY;
   document.getElementById("win67")?.close();
   p.box=p.card.getBoundingClientRect();Ae.classList.add("swiping77")
  }
  e.preventDefault();
  const nx=t.clientX-p.x0,dt=Math.max(1,e.timeStamp-p.at);
  p.v=p.v*.4+(nx-p.x)/dt*.6;p.at=e.timeStamp;p.x=nx;p.y=t.clientY-p.y0;
  if(nx)show(p,nx>0?1:-1);
  draw(p)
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
  const card=document.getElementById("qcard"),at=e.target;
  if(flying||!open()||!card||!at.closest?.("#qcard,#win67")||at.closest("input,textarea,select"))return;
  const t=e.touches[0];
  g={screen:z,i:z.i,card,x0:t.clientX,y0:t.clientY,x:0,y:0,v:0,at:e.timeStamp,locked:false,dir:0};
  // On the touched element itself: the streak window may leave the page while the finger is still down.
  if(at.swipe77)return;at.swipe77=true;
  at.addEventListener("touchmove",move,{passive:false});
  at.addEventListener("touchend",end,{passive:false});
  at.addEventListener("touchcancel",drop)
 },{capture:true,passive:true})
}
