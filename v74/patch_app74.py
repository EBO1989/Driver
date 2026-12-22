"""Turns the live version 73 app file into version 74. Every edit must match exactly once."""


def build(s, new):
    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (a[:70], s.count(a))
        s = s.replace(a, b)

    rep('let Bs=M=>', new.rstrip() + '\nlet Bs=M=>')
    rep('members:bn,reports:', 'members:list74,reports:')
    rep('queue69="ready",p="",d=""', 'queue69="ready",f74="",p="",d=""')
    rep('if(ne==="quick73"){', 'if(ne==="f74"){f74=Be;E=25;Dn();c.querySelector(\'[data-act="f74:\'+Be+\'"]\')?.focus({preventScroll:true});return}'
        'if(ne==="open74"){const who74=V.find(z=>z.id===Be);if(who74)open74(who74);return}if(ne==="quick73"){')
    return s
