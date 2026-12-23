
/* Driver 82: the question and its answers fill exactly one screen; the buttons below them wait under the fold */
(()=>{
 const mix=(a,b,t)=>a+(b-a)*t,num=v=>parseFloat(v)||0;
 function inset(){
  const p=document.createElement("div");p.style.cssText="position:fixed;visibility:hidden;height:env(safe-area-inset-bottom)";
  document.body.append(p);const h=p.offsetHeight;p.remove();return h
 }
 function fit(c){
  const opts=c.querySelector(".opts"),text=c.querySelector(".qtext"),nav=c.querySelector("nav"),items=opts?[...opts.querySelectorAll(".opt")]:[];
  if(!text||!nav||!items.length)return;
  c.dataset.fit82="1";c.classList.add("fit82");
  const tools=c.querySelector(".driveTools"),report=c.querySelector(".driveHero #questionReport");
  if(tools&&report){report.lastChild.textContent="דיווח";report.setAttribute("aria-label","דיווח על שאלה");tools.append(report)}
  for(const [el,name] of c.set82||[])el.style.removeProperty(name);
  c.set82=[];
  const put=(el,name,v)=>{el.style.setProperty(name,v,"important");c.set82.push([el,name])};
  const q=getComputedStyle(text),o=getComputedStyle(items[0]),t0=items[0].querySelector(".t"),ot=getComputedStyle(t0||items[0]),n=getComputedStyle(nav);
  const qf=num(q.fontSize),of=num(ot.fontSize),b={ql:num(q.lineHeight)/qf||1.4,ol:num(ot.lineHeight)/of||1.4,qt:num(q.marginTop),qb:num(q.marginBottom),
   pad:num(o.paddingTop),min:num(o.minHeight),gap:num(getComputedStyle(opts).rowGap),nav:num(n.marginTop)};
  const pics=[...text.querySelectorAll("img")].map(p=>[p,p.offsetHeight]);
  const under=c.classList.contains("under77"),box=()=>c.getBoundingClientRect(),
   top=under?num(c.style.top):box().top+window.scrollY,sb=inset(),goal=window.innerHeight-top-sb-10,
   used=()=>(opts.getBoundingClientRect().bottom-box().top)*c.offsetHeight/box().height;
  // t=0 keeps the normal look. First the spacing gets tighter, and only then the letters get a little smaller.
  const apply=t=>{
   const a=Math.min(1,t*1.7),s=Math.max(0,(t-.45)/.55);
   put(text,"font-size",mix(qf,Math.min(qf,Math.max(16,qf*.78)),s)+"px");put(text,"line-height",mix(b.ql,Math.min(b.ql,1.26),a));
   put(text,"margin-top",mix(b.qt,Math.min(b.qt,7),a)+"px");put(text,"margin-bottom",mix(b.qb,Math.min(b.qb,8),a)+"px");
   put(opts,"row-gap",mix(b.gap,Math.min(b.gap,5),a)+"px");
   for(const [p,h] of pics)if(h)put(p,"max-height",Math.min(h,goal*mix(.4,.2,t))+"px");
   for(const i of items){
    const x=i.querySelector(".t")||i;
    put(x,"font-size",mix(of,Math.min(of,Math.max(14.5,of*.8)),s)+"px");put(x,"line-height",mix(b.ol,Math.min(b.ol,1.26),a));
    put(i,"padding-top",mix(b.pad,Math.min(b.pad,5),a)+"px");put(i,"padding-bottom",mix(b.pad,Math.min(b.pad,5),a)+"px");
    put(i,"min-height",mix(b.min,Math.min(b.min,42),a)+"px")
   }
  };
  apply(0);
  if(used()>goal){
   apply(1);
   if(used()<=goal){let lo=0,hi=1;for(let k=0;k<7;k++){const m=(lo+hi)/2;apply(m);if(used()>goal)lo=m;else hi=m}apply(hi)}
  }
  let left=goal-used();
  // After a mistake the explanation comes right under the answers, so nothing is stretched
  if(left<0||c.querySelector(".fb.bad"))return;
  const more=Math.min(48,left/items.length);
  for(const [i,h] of items.map(i=>[i,i.offsetHeight]))put(i,"min-height",h+more+"px");
  put(nav,"margin-top",Math.max(b.nav,sb+14)+Math.max(0,goal-used())+"px")
 }
 const run=()=>{for(const c of document.querySelectorAll(".driveCard:not([data-fit82])"))if(c.offsetWidth)try{fit(c)}catch(e){console.error(e)}};
 const again=()=>{for(const c of document.querySelectorAll(".driveCard[data-fit82]"))delete c.dataset.fit82;run()};
 new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true});
 let w=innerWidth,h=innerHeight,timer;
 addEventListener("resize",()=>{clearTimeout(timer);timer=setTimeout(()=>{
  if(innerWidth===w&&(innerHeight===h||scrollY>4))return;
  w=innerWidth;h=innerHeight;again()},120)});
 document.fonts?.ready.then(again);
 document.addEventListener("load",e=>{if(e.target.matches?.(".driveCard .qtext img"))again()},true);
 run()
})();
