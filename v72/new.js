const DAY72=864e5,MAX72=3650;
function days72(){const d=Number(Ge.days72);return Number.isInteger(d)&&d>=1&&d<=MAX72?d:30}
function day72(ms){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Jerusalem",year:"numeric",month:"2-digit",day:"2-digit"}).format(ms)}
// End of the chosen day in Israel, in summer and winter time.
function endOf72(value){
 const [y,m,d]=value.split("-").map(Number);if(!y||!m||!d)return NaN;
 for(const offset of [2,3]){const t=Date.UTC(y,m-1,d,23-offset,59);if(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jerusalem",hour:"2-digit",minute:"2-digit"}).format(t)==="23:59")return t}
 return NaN
}
function whole72(value){const n=Number(value);if(!/^\d{1,4}$/.test(String(value).trim())||n<1||n>MAX72)throw Error("יש לכתוב מספר ימים בין 1 ל־"+MAX72);return n}
function phone72(value){const d=String(value||"").replace(/\D/g,"").replace(/^972/,"0");return /^0[57]\d{8}$/.test(d)?"972"+d.slice(1):""}
function whats72(M){
 const phone=phone72(M.phone);if(!phone||["blocked","deleting"].includes(M.status))return"";
 const first=String(M.name||"").trim().split(/\s+/)[0],end=ur(M),date=()=>new Intl.DateTimeFormat("he-IL",{timeZone:"Asia/Jerusalem",dateStyle:"short"}).format(end);
 let text="היי"+(first?" "+first:"")+", כאן אפי מ״נהיגה נכונה״. ";
 if(M.status==="pending")text+=ready69(M)?"קיבלתי את בקשת ההרשמה שלך.":M.legacy||M.incomplete?"ההרשמה שלך עוד לא הושלמה. כדי להמשיך צריך להיכנס לאתר ולהשלים את הפרטים: https://driver-ebo.web.app/":"ההרשמה שלך התקבלה, אבל המייל עוד לא אומת. צריך ללחוץ על הקישור שנשלח אליך במייל. אם הוא לא הגיע, כדאי לבדוק גם בתיקיית הספאם.";
 else if(M.status==="approved"&&end<=Date.now())text+="המנוי שלך הסתיים ב־"+date()+". רוצה לחדש?";
 else if(M.status==="approved"&&end-Date.now()<=3*DAY72)text+="המנוי שלך מסתיים ב־"+date()+". רוצה לחדש?";
 return '<a class="whats72" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+phone+"?text="+encodeURIComponent(text)+'" aria-label="שליחת הודעת וואטסאפ אל '+Bt(M.name)+'" style="display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:44px;margin-top:10px;padding:10px 14px;border-radius:12px;border:1px solid #d9d4ff;background:#f1efff;color:#5146c4;font-weight:700;text-decoration:none">הודעה בוואטסאפ</a>'
}
function default72(){return '<article class="split44"><div><b>תוקף למשתמש חדש</b><small style="display:block">ברירת מחדל: '+days72()+' ימים</small></div>'+Dt("default72","שינוי")+"</article>"}
function editDefault72(){
 i("תוקף למשתמש חדש",'<label>מספר ימים<input id="base72" type="number" inputmode="numeric" min="1" max="'+MAX72+'" required value="'+days72()+'"></label><small>המספר יופיע בכל אישור חדש, ותמיד אפשר לשנות אותו לפני השמירה. מנויים קיימים לא ישתנו.</small>',"שמירה",async()=>{
  const d=whole72($e("base72").value);await Mn(Ne(n,"control","alerts"),{days72:d},{merge:!0});Ae("ברירת המחדל עודכנה ל־"+d+" ימים")
 })
}
function term72(M){
 if(!M||M.id===e.uid)return;
 const active=M.status==="approved",unverified=M.status==="pending"&&!R(M),now=()=>Date.now();
 const chips=[...new Set([7,30,45,90,days72()])].sort((x,y)=>x-y).map(d=>'<button type="button" data-days72="'+d+'">'+d+"</button>").join("");
 i(active?"עדכון תוקף המנוי":"אישור גישה",
  "<p><b>"+Bt(M.name)+"</b>"+(active?"<br>"+Bt(Ol(ur(M))):"")+"</p>"+
  (unverified?'<p role="note"><b>שימו לב:</b> המייל '+Bt(M.email)+" עדיין לא אומת. השמירה תיתן גישה ללא אימות.</p>":"")+
  '<label>כמה ימים, החל מהיום?<input id="days72" type="number" inputmode="numeric" min="1" max="'+MAX72+'" value="'+(active?"":days72())+'"></label><div class="tools44" id="chips72">'+chips+'</div><label>או תאריך סיום<input id="date72" type="date" min="'+day72(now())+'" max="'+day72(now()+MAX72*DAY72)+'"></label><p id="preview72" aria-live="polite"></p>',
  active?"שמירת התוקף":"אישור גישה",async()=>{
   const end=chosen();
   try{await Ar(n,async tx=>{
    const ref=Ne(n,"members",M.id),row=(await tx.get(ref)).data();
    if(!row||row.status!==M.status||row.email!==M.email)throw Error("פרטי המשתמש השתנו. יש לסגור ולפתוח מחדש.");
    if(unverified)tx.set(Ne(n,"manual",M.id),{email:M.email,at:ht()});
    tx.update(ref,{status:"approved",changed:ht(),until:new Date(end)})
   })}catch(error){if(error.code==="permission-denied")throw Error("השרת דחה את השינוי. ודאו שכללי ההרשאות עודכנו לגרסה 72.");throw error}
   Ae((active?"התוקף עודכן · ":"הגישה אושרה · ")+Ol(end));
  });
 const days=$e("days72"),date=$e("date72"),preview=$e("preview72");
 function chosen(){
  if(date.value){const end=endOf72(date.value);if(!(end>now()))throw Error("יש לבחור תאריך עתידי");return end}
  return now()+whole72(days.value)*DAY72
 }
 const show=()=>{try{preview.textContent=date.value||days.value?"המנוי יסתיים ב־"+new Intl.DateTimeFormat("he-IL",{timeZone:"Asia/Jerusalem",dateStyle:"full",timeStyle:"short"}).format(chosen()):""}catch(error){preview.textContent=error.message}};
 days.oninput=()=>{date.value="";show()};date.onchange=date.oninput=()=>{if(date.value)days.value="";show()};
 $e("chips72").onclick=ev=>{const b=ev.target.closest("[data-days72]");if(b){date.value="";days.value=b.dataset.days72;show()}};
 show()
}
