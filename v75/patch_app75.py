"""Turns the live version 74 app file into version 75: clear waiting status. Every edit must match exactly."""


def build(s):
    def rep(a, b, n=1):
        nonlocal s
        assert s.count(a) == n, (a[:70], s.count(a))
        s = s.replace(a, b)

    # Users list: the full waiting status, in bold, under the name
    rep('function row74(M){', 'function wait75(M){return M.status!=="pending"?"":ready69(M)?"ממתין לאישור מנהל":M.legacy||M.incomplete?"ממתין להשלמת פרטים":"ממתין לאימות מייל"}\nfunction row74(M){')
    rep('end=owner?"מנהל":kind==="other"?', 'wait=owner?"":wait75(M),end=wait?"":owner?"מנהל":kind==="other"?')
    rep('נותרו "+count73(left)+", ":"")+end;', 'נותרו "+count73(left)+", ":"")+(wait||end);')
    rep('''"</b><small>"+Bt(M.city||M.email||"")+'</small></span>''',
        '''"</b><small>"+Bt(M.city||M.email||"")+"</small>"+(wait?'<strong class="wait75'+(ready69(M)?" ready75":"")+'">'+wait+"</strong>":"")+'</span>''')
    # Waiting users get their own filter and come first
    rep('over:M=>kind74(M)==="over",other:M=>kind74(M)==="other"}', 'over:M=>kind74(M)==="over",wait:M=>M.status==="pending",other:M=>kind74(M)==="other"&&M.status!=="pending"}')
    rep('["over","הסתיימו"],["other","אחר"]]', '["over","הסתיימו"],["wait","ממתינים"],["other","אחר"]]')
    rep('id!=="other"||n||f74==="other"', '!["wait","other"].includes(id)||n||f74===id')
    rep('found=[...people.filter(IN74[f74])', 'found=[...people.filter(IN74[f74]).sort((x,y)=>(y.status==="pending")-(x.status==="pending"))')
    # The same wording on the request cards
    rep('partial?"ממתין להשלמת פרטים":"ממתין לאימות"', 'partial?"ממתין להשלמת פרטים":"ממתין לאימות מייל"')
    return s
