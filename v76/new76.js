// Questions screen: full-width rows, equal gaps, edit and trash as icons on each card.
const icon76=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>',
PLUS76="M12 5v14M5 12h14",UP76="M12 15V4M8 8l4-4 4 4M5 15v4h14v-4",BIN76="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13",PEN76="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3",BACK76="M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3";
function act76(act,label,path,color,only){return '<button class="'+(color||"")+(only?" sq76":"")+'" data-act="'+act+'"'+(only?' aria-label="'+label+'" title="'+label+'"':"")+">"+icon76(path)+(only?"":label)+"</button>"}
function quest76(){
 const M=t[u],trash=!!d,found=M.q.map((r,i)=>({r,id:i+1})).filter(({r,id})=>trash===M.removed.includes(id)&&(!q||M.ids[id-1]===Number(q))&&(!p||String(id)===p||match59(r.join(" "),p)));
 return '<div class="bank76" role="group" aria-label="מאגר שאלות">'+Object.entries(QB).map(([id,name])=>'<button data-act="bank:'+id+'" aria-pressed="'+(u===id)+'">'+Bt(name)+"</button>").join("")+'</div><div class="search76">'+dr("חיפוש לפי מספר או תוכן")+'<select id="topic44" aria-label="נושא">'+Ma("","כל הנושאים",q)+M.names.map((name,i)=>Ma(String(i),name,q)).join("")+'</select></div><div class="acts76">'+act76("add","שאלה חדשה",PLUS76,"blue")+act76("import59","ייבוא",UP76)+(trash?act76("removed","לשאלות",BACK76):act76("removed","סל מחזור",BIN76))+"</div>"+
 (trash?'<h3 class="trash76">סל מחזור</h3>':"")+
 (found.length?found.slice(0,E).map(({r,id})=>'<article class="q76"><div class="qtop76"><small>'+id+" · "+Bt(M.names[M.ids[id-1]])+(M.images[id]?" · תמונה":"")+'</small><div class="qacts76">'+(trash?Dt("restore:"+id,"שחזור"):act76("edit:"+id,"עריכת שאלה "+id,PEN76,"",true)+act76("remove:"+id,"העברת שאלה "+id+" לסל",BIN76,"red",true))+"</div></div><p>"+Bt(r[0])+"</p></article>").join("")+Bs(found.length):ic(trash?"סל המחזור ריק":"לא נמצאו שאלות"))
}
