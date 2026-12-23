"""Turns the live version 77 app file into version 78: swipe back on screens that are not a question,
and swiping between questions in every question bank. Every edit must match exactly once."""


def build(s, new):
    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (a[:70], s.count(a))
        s = s.replace(a, b)

    rep('function touch68(){', new.rstrip() + '\nfunction touch68(){')
    rep('function Fe(B){Pe=B,', 'function Fe(B){back78();Pe=B,')
    # The swipe was tied to the first bank that was opened, and stopped working after switching to another bank
    rep('if(window.touchEbo68)return;window.touchEbo68=true;swipe77();',
        'if(swipes78)return;swipes78=true;const signal=own78("touch78Stop");swipe77(signal);')
    rep('function swipe77(){', 'function swipe77(signal){')
    rep('at.addEventListener("touchcancel",drop)\n },{capture:true,passive:true})',
        'at.addEventListener("touchcancel",drop)\n },{capture:true,passive:true,signal})')
    rep('document.addEventListener(name,fn,{capture:true,passive:false})', 'document.addEventListener(name,fn,{capture:true,passive:false,signal})')
    return s
