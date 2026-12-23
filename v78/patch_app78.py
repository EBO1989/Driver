"""Turns the live version 77 app file into version 78: swipe back on screens that are not a question. Every edit must match exactly once."""


def build(s, new):
    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (a[:70], s.count(a))
        s = s.replace(a, b)

    rep('function touch68(){', new.rstrip() + '\nfunction touch68(){')
    rep('function Fe(B){Pe=B,', 'function Fe(B){back78();Pe=B,')
    return s
