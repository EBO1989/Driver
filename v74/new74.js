// Users screen: one line for each user, with a thin ring for the days that are left.
let f74="";
const STATE74={pending:"ממתין",blocked:"חסום",frozen:"מוקפא",rejected:"נדחה",deleting:"במחיקה"};
function left74(M){ // calendar days in Israel, so the number always agrees with the end date
 const end=ur(M);if(!Number.isFinite(end))return NaN;
 return end<=Date.now()?-1:Math.round((Date.parse(day72(end))-Date.parse(day72(Date.now())))/DAY72)
}
function date74(ms,year){return Number.isFinite(ms)&&ms>0?new Intl.DateTimeFormat("he-IL",{timeZone:"Asia/Jerusalem",day:"numeric",month:"numeric",...(year?{year:"numeric"}:{})}).format(ms):"—"}
function kind74(M){
 if(M.status!=="approved")return"other";
 const left=left74(M);if(!Number.isFinite(left))return"ok";
 return left<0?"over":us().includes(M)||ur(M)<=Date.now()+3*DAY72?"soon":"ok"
}
const IN74={"":()=>true,ok:M=>["ok","soon"].includes(kind74(M)),soon:M=>kind74(M)==="soon",over:M=>kind74(M)==="over",other:M=>kind74(M)==="other"};
function ring74(M,text,big){
 const from=since72(M),end=ur(M),part=kind74(M)==="other"||!(end>from)?0:Math.min(1,Math.max(0,(end-Date.now())/(end-from))),w=big?1.6:2.5;
 return '<span class="ring74"><svg aria-hidden="true" viewBox="0 0 46 46" fill="none"><circle class="track74" cx="23" cy="23" r="21" stroke-width="'+w+'"/>'+(part>0?'<circle class="arc74" cx="23" cy="23" r="21" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+(part*131.95).toFixed(1)+' 132" transform="rotate(-90 23 23)"/>':"")+"</svg>"+text+"</span>"
}
function row74(M){
 const owner=M.id===e.uid,kind=owner?"other":kind74(M),left=left74(M),known=kind!=="other"&&Number.isFinite(left),
 num=known?String(Math.max(0,left)):ini73(M.name),
 end=owner?"מנהל":kind==="other"?STATE74[M.status]||"":us().includes(M)?"בקשת חידוש":left<0?"הסתיים":left===0?"מסתיים היום":"עד "+date74(ur(M),left>300),
 say=M.name+", "+(known&&left>0?"נותרו "+count73(left)+", ":"")+end;
 return '<div class="row74 '+kind+'74"><button class="open74" data-act="open74:'+Bt(M.id)+'" aria-label="'+Bt(say)+'">'+ring74(owner?{...M,status:"owner"}:M,'<b'+(num.length>3?' class="long74"':"")+">"+Bt(num)+"</b>")+'<span class="who74"><b>'+Bt(M.name||"ללא שם")+"</b><small>"+Bt(M.city||M.email||"")+'</small></span><span class="end74">'+Bt(end)+"</span></button>"+(owner?"":whats72(M,true))+"</div>"
}
function list74(){
 const text=p.trim().toLowerCase(),people=V.filter(M=>M.id!==e.uid),owner=V.filter(M=>M.id===e.uid),
 chips=[["","הכל"],["ok","פעילים"],["soon","לחידוש"],["over","הסתיימו"],["other","אחר"]].map(([id,label])=>[id,label,people.filter(IN74[id]).length]).filter(([id,,n])=>id!=="other"||n||f74==="other"),
 found=[...people.filter(IN74[f74]),...(f74?[]:owner)].filter(M=>[M.name,M.email,M.city,M.phone].join(" ").toLowerCase().includes(text));
 return '<div class="find74">'+dr("שם, מייל, טלפון או עיר")+'</div><div class="chips74" role="group" aria-label="סינון לפי מצב">'+chips.map(([id,label,n])=>'<button data-act="f74:'+id+'" aria-pressed="'+(f74===id)+'">'+label+" <span>"+n+"</span></button>").join("")+"</div>"+
 (found.length?'<div class="list74">'+found.slice(0,E).map(row74).join("")+"</div>"+Bs(found.length):ic("אין משתמשים מתאימים"))+
 '<button class="default74" data-act="default72"><span>תוקף למשתמש חדש</span><b>'+count73(days72())+"</b></button>"
}
function open74(M){
 if(M.id===e.uid||M.status!=="approved"){showProfile69(M);return}
 let box=$e("user74");
 if(!box){
  box=document.createElement("dialog");box.id="user74";box.setAttribute("aria-labelledby","name74");a.append(box);
  // Runs first, so the window is closed before the next screen opens.
  box.addEventListener("click",ev=>{if(ev.target===box||ev.target.closest("[data-act],[data-close74],a"))box.close()},true)
 }
 const left=left74(M),known=Number.isFinite(left);
 box.className=kind74(M)+"74";
 box.innerHTML='<div class="in74"><div class="head74"><div><h2 id="name74">'+Bt(M.name||"ללא שם")+"</h2><small>"+[M.city,M.phone].filter(Boolean).map(z=>"<bdi>"+Bt(z)+"</bdi>").join(" · ")+'</small></div><button type="button" data-close74 aria-label="סגירה"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
 ring74(M,'<span class="mid74"><b>'+(known?Math.max(0,left):"—")+"</b><small>"+(!known?"":left<0?"המנוי הסתיים":left===0?"מסתיים היום":left===1?"יום נותר":"ימים נותרו")+"</small></span>",true)+
 (us().includes(M)?'<p class="ask74">התקבלה בקשת חידוש</p>':"")+
 '<div class="dates74"><div><small>התחלה</small>'+date74(since72(M),true)+"</div><div><small>סיום</small>"+date74(ur(M),true)+'</div></div><div class="acts74">'+Dt("term72:"+M.id,left<0||us().includes(M)?"חידוש מנוי":"עדכון תוקף","blue")+whats72(M)+"</div>"+Dt("sheet69:"+M.id,"כל הפרטים והפעולות","all74")+"</div>";
 box.showModal()
}
