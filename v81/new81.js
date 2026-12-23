/* "איך מחושב המדד?" as points: four parts that add up to 100. The calculation itself (wc) is unchanged. */
function points81(values,limits,total){
 const got=values.map(v=>Math.floor(v+1e-9)),order=values.map((v,i)=>i).sort((a,b)=>values[b]-got[b]-values[a]+got[a]);
 let left=total-got.reduce((a,b)=>a+b,0);
 for(const i of order)if(left>0&&got[i]<limits[i]){got[i]++;left--}
 return got}
function Vr(B){
 const last=B.count+" המבחנים האחרונים",{fixed,total}=B.missed;
 const texts=[
  ["ציוני המבחנים",B.count===1?`הציון שלך במבחן הוא ${+B.average.toFixed(1)}.`:`הציון הממוצע שלך ב-${last} הוא ${+B.average.toFixed(1)}.`,"תרגול חוזר לא משנה את הציון הזה."],
  ["מבחנים שעברת",B.count===1?(B.passed?"עברת את המבחן האחרון.":"לא עברת את המבחן האחרון."):`עברת ${B.passed} מתוך ${last}.`],
  ["שאלות שענית עליהן נכון",`${B.mastery} מתוך ${V.length} שאלות.`,"שאלה נספרת אם בפעם האחרונה ענית עליה נכון, והיא לא ברשימת החיזוק."],
  ["טעויות שתיקנת",`במבחנים טעית או דילגת על ${total===1?"שאלה אחת":total+" שאלות"}.`,fixed?`על ${fixed} מתוך ${total} כבר ענית נכון אחר כך.`:"עוד לא תיקנת טעויות."]];
 // Without mistakes to correct, wc shares that part among the others, so the limits still add up to 100
 const used=B.parts.map((p,i)=>({name:texts[i][0],text:texts[i].slice(1).join(" "),weight:p[1],part:p[2]})).filter(p=>p.part!==null);
 const all=used.reduce((a,p)=>a+p.weight,0),share=used.map(p=>100*p.weight/all),limits=points81(share,share.map(Math.ceil),100);
 const got=points81(share.map((v,i)=>v*used[i].part/100),limits,B.raw),room=limits.map((v,i)=>v-got[i]),most=room.indexOf(Math.max(...room));
 return`<details class="readyDetails">
    <summary>איך מחושב המדד? ${dt("down")}</summary>
    <div class="readyText ready81">
      <p>המדד הוא ציון מ-0 עד 100. צוברים בו נקודות ב${used.length===4?"ארבעה":"שלושה"} חלקים, ומחברים אותן.</p>
      ${used.map((p,i)=>`<div class="part81"><div><b>${p.name}</b><span><strong>${got[i]}</strong> מתוך ${limits[i]} נקודות</span></div><i aria-hidden="true"><i style="width:${100*got[i]/limits[i]}%"></i></i><p>${p.text}</p></div>`).join("")}
      <div class="sum81"><b>ביחד: <bdi dir="ltr">${got.join(" + ")}</bdi></b><strong>${B.raw}</strong></div>
      ${B.raw>B.value?`<p>עד שתשלים 5 מבחנים, המדד לא עולה מעל ${B.value}. לכן מוצג עכשיו ${B.value}.</p>`:B.count<5?"<p>אחרי 5 מבחנים המדד יהיה מדויק יותר.</p>":""}
      ${total?"":"<p>אין לך כרגע טעויות לתקן, ולכן החלק של תיקון הטעויות לא נספר.</p>"}
      ${room[most]>0?`<p>הכי הרבה נקודות אפשר עוד להוסיף ב"${used[most].name}": עד ${room[most]}.</p>`:""}
      <p class="note81">המדד מראה איך הולך לך באפליקציה. הוא לא הסיכוי שלך לעבור את המבחן הרשמי.</p>
    </div>
  </details>`}
