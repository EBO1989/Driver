let busy73=false;
function ini73(name){const p=String(name||"").trim().split(/\s+/).filter(Boolean).map(w=>Array.from(w)[0]);return p.length?p[0]+(p.length>1?p[p.length-1]:""):"?"}
function count73(d){return d===1?"יום אחד":d<=10?d+" ימים":d+" יום"}
function sub73(){
 const title=a.querySelector(".cap b"),hour=new Date().getHours();
 if(title)title.dataset.hi=(hour>=5&&hour<12?"בוקר טוב":hour<17&&hour>=12?"צהריים טובים":hour<21&&hour>=17?"ערב טוב":"לילה טוב")+", אפי";
 const waiting=readyList69().length+verifyList69().length,date=new Date().toLocaleDateString("he-IL",{day:"numeric",month:"long"});
 if(l==="requests")return waiting===0?"אין בקשות שמחכות לך":waiting===1?"אדם אחד מחכה לך":waiting+" אנשים מחכים לך";
 if(l==="members"){const total=V.filter(M=>M.id!==e.uid).length;return total===1?"משתמש אחד רשום":total+" משתמשים רשומים"}
 return date
}
function whats72(M,round=false){
 const phone=phone72(M.phone);if(!phone||["blocked","deleting"].includes(M.status))return"";
 const first=String(M.name||"").trim().split(/\s+/)[0],end=ur(M),date=()=>new Intl.DateTimeFormat("he-IL",{timeZone:"Asia/Jerusalem",dateStyle:"short"}).format(end);
 let text="היי"+(first?" "+first:"")+", כאן אפי מ״נהיגה נכונה״. ";
 if(M.status==="pending")text+=ready69(M)?"קיבלתי את בקשת ההרשמה שלך.":M.legacy||M.incomplete?"ההרשמה שלך עוד לא הושלמה. כדי להמשיך צריך להיכנס לאתר ולהשלים את הפרטים: https://driver-ebo.web.app/":"ההרשמה שלך התקבלה, אבל המייל עוד לא אומת. כדי להשלים צריך להיכנס לאתר ולאמת את המייל: https://driver-ebo.web.app/ אם ההודעה לא הגיעה, כדאי לבדוק גם בתיקיית הספאם.";
 else if(M.status==="approved"&&end<=Date.now())text+="המנוי שלך הסתיים ב־"+date()+". רוצה לחדש?";
 else if(M.status==="approved"&&end-Date.now()<=3*DAY72)text+="המנוי שלך מסתיים ב־"+date()+". רוצה לחדש?";
 const icon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"/><path d="M8.5 10.5h7M8.5 14h4.5"/></svg>';
 return '<a class="'+(round?"waRound73":"waWide73")+'" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+phone+"?text="+encodeURIComponent(text)+'" aria-label="שליחת הודעת וואטסאפ אל '+Bt(M.name)+'">'+icon+(round?"":"<span>הודעה בוואטסאפ</span>")+"</a>"
}
// One tap: opens access for the default number of days. Only for a verified, waiting user.
function quick73(M){
 if(busy73)return;
 if(M.status!=="pending"||!ready69(M)){term72(M);return}
 busy73=true;const end=Date.now()+days72()*DAY72;Ae("מאשרים גישה…");
 Ar(n,async tx=>{
  const ref=Ne(n,"members",M.id),row=(await tx.get(ref)).data();
  if(!row||row.status!=="pending"||row.email!==M.email)throw Error("פרטי המשתמש השתנו. יש לרענן ולנסות שוב.");
  tx.update(ref,{status:"approved",changed:ht(),until:new Date(end)})
 }).then(()=>Ae("הגישה של "+M.name+" אושרה · "+Ol(end)),error=>Ae(error.code?"האישור לא נשמר. בדקו את החיבור ונסו שוב.":error.message)).finally(()=>{busy73=false})
}
function fr(M){
 const btn=(status,label,color)=>Dt("member:"+M.id+":"+status,label,color);
 const pending=M.status==="pending",ready=ready69(M),owner=M.id===e.uid,partial=M.legacy||M.incomplete,ending=M.status==="approved"&&(ur(M)<=Date.now()||us().includes(M)),
 status=owner?"מנהל":pending?ready?"ממתין לאישור מנהל":partial?"ממתין להשלמת פרטים":"ממתין לאימות":M.status==="approved"?Ol(ur(M)):Ib[M.status],
 primary=owner||partial||M.status==="blocked"||M.status==="deleting"?"":pending&&ready?Dt("quick73:"+M.id,"אישור ל־"+count73(days72()),"blue"):pending?Dt("again:"+M.id,"שליחה חוזרת של האימות","blue"):ending?Dt("term72:"+M.id,"חידוש מנוי","blue"):M.status!=="approved"?btn("approved","הפעלת גישה","blue"):"",
 days=owner||partial?"":pending&&ready?Dt("term72:"+M.id,"שינוי מספר הימים"):M.status==="approved"&&!ending?Dt("term72:"+M.id,"עדכון תוקף"):"",
 pill='<span class="pill73'+(ready||M.status==="approved"?" good73":pending?" wait73":"")+'">'+Bt(status)+"</span>";
 return '<article class="person50 person73"><div class="top73"><span class="ini73" aria-hidden="true">'+Bt(partial?"?":ini73(M.name))+'</span><div class="who73"><b>'+Bt(M.name)+"</b><small>"+[M.city,Fa(M.created)].filter(Boolean).map(Bt).join(" · ")+"</small>"+pill+"</div>"+(owner?"":whats72(M,true))+"</div>"+(primary?'<div class="main73">'+primary+"</div>":"")+'<div class="links73">'+(days||"<span></span>")+'<button data-act="sheet69:'+Bt(M.id)+'" aria-label="פרטי משתמש עבור '+Bt(M.name)+'">פרטי משתמש<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button></div></article>'
}
