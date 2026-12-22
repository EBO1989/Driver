"""Turns the live version 75 app file into version 76: tidy questions screen. Every edit must match exactly once."""


def build(s, new):
    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (a[:70], s.count(a))
        s = s.replace(a, b)

    rep('let Bs=M=>', new.rstrip() + '\nlet Bs=M=>')
    rep('questions:Et,stats:', 'questions:quest76,stats:')
    rep(' return date\n}', ' if(l==="questions")return sn(u)+" פעילות";\n return date\n}')
    return s
