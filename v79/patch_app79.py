"""Turns the live version 78 app file into version 79: the progress line above the header shows only when saving failed.
Every edit must match exactly once."""


def build(s):
    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (a[:70], s.count(a))
        s = s.replace(a, b)

    # It used to stay on screen for good, also when everything was saved, and pushed every question down
    rep('a=()=>{i.hidden=!1,i.textContent=', 'a=()=>{i.hidden=!Object.values(s).some(p=>p.error),i.textContent=')
    return s
