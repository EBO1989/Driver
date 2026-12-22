import re
"""Turns the version 71 app file into version 72. Every edit must match exactly."""
s = ''
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(a[:80],c); s=s.replace(a,b)

def build(source, new):
    global s
    s = source
    # expiry: explicit "until", otherwise the original 45 days
    rep('var ur=n=>(n.changed||n.created)?.toMillis?.()+3888e6;','var since72=n=>(n.changed||n.created)?.toMillis?.()||0,ur=n=>n.until?.toMillis?.()??((n.changed||n.created)?.toMillis?.()+3888e6);')
    rep('end:Date.parse((S.changed||S.created)?.timestampValue)+45*864e5','end:S.until?.timestampValue?Date.parse(S.until.timestampValue):Date.parse((S.changed||S.created)?.timestampValue)+45*864e5')
    rep('M.renewal?.toMillis()>ur(M)-45*864e5','M.renewal?.toMillis()>since72(M)')
    rep('k.disabled=S>=d-45*864e5','k.disabled=S>=from72')
    rep('g=w(),S=0,k=document.createElement("button")','g=w(),S=0,from72=1/0,k=document.createElement("button")')
    rep('d=ur(ue.data()),V()','d=ur(ue.data()),from72=since72(ue.data()),V()')
    # buttons
    btn=re.compile(r'M\.status==="approved"&&\(ur\(M\)<=Date\.now\(\)\|\|us\(\)\.includes\(M\)\)\?btn\("approved","[^"]*","blue"\)')
    hits=list(btn.finditer(s)); assert len(hits)==2
    sheet,card=hits
    s=s[:card.start()]+'M.status==="approved"&&(ur(M)<=Date.now()||us().includes(M))?Dt("term72:"+M.id,"חידוש מנוי","blue")'+s[card.end():]
    s=s[:sheet.start()]+'M.status==="approved"?Dt("term72:"+M.id,ur(M)<=Date.now()||us().includes(M)?"חידוש מנוי":"עדכון תוקף המנוי","blue")'+s[sheet.end():]
    rep('[M.phone,M.city,Fa(M.created)].filter(Boolean).join(" \\xB7 ")' if '[M.phone,M.city,Fa(M.created)].filter(Boolean).join(" \\xB7 ")' in s else '[M.phone,M.city,Fa(M.created)].filter(Boolean).join(" · ")','[M.phone,M.city,Fa(M.created),M.status==="approved"&&!owner?Ol(ur(M)):""].filter(Boolean).join(" · ")')
    rep(' primary.hidden=!primary.innerHTML;',' if(!owner)primary.innerHTML+=whats72(M);\n primary.hidden=!primary.innerHTML;')
    # WhatsApp on every card
    a="<span aria-hidden=\"true\" class=\"profileArrow69\">‹</span></button></div></article>'"
    rep(a,"<span aria-hidden=\"true\" class=\"profileArrow69\">‹</span></button></div>'+(owner?\"\":whats72(M))+'</article>'")
    # arrows: keep the glyph from being mirrored in right-to-left text
    rep('class="profileArrow69">‹','class="profileArrow69" dir="ltr">‹')
    rep('arrow.className="rowArrow69";','arrow.className="rowArrow69";arrow.dir="ltr";')
    m=re.search(r'\nfunction fr\(M\)\{\n',s); assert m
    s=s[:m.start()+1]+new+s[m.start()+1:]
    # default card above the members list
    m=[x for x in re.finditer(r"function bn\(\)\{let M=V\.filter",s)]; assert len(m)==1
    k=s.index("return'<div class=\"tools44\">'",m[0].start()); assert k-m[0].start()<400
    s=s[:k]+"return default72()+'<div class=\"tools44\">'"+s[k+len("return'<div class=\"tools44\">'"):]
    # handler
    rep('if(ne==="member"){let Ie=V.find(','if(ne==="term72"||ne==="member"&&xe==="approved"){const who72=V.find(z=>z.id===Be);if(who72)term72(who72);return}if(ne==="default72"){editDefault72();return}if(ne==="member"){let Ie=V.find(')
    return s
