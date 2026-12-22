"""Turns the live version 76 app file into version 77: card swipe between questions. Every edit must match exactly once."""


def build(s, new):
    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (a[:70], s.count(a))
        s = s.replace(a, b)

    # The exam card becomes a function, so the waiting card is drawn by the same code
    start, end = '<div class="driveCard qcard still" id="qcard"><article>', '</article></div>\n<div class="examFoot">'
    assert s.count(start) == 1 and s.count(end) == 1
    i = s.index(start)
    j = s.index(end, i) + len('</article></div>')
    exam = 'function examCard77(B,m,y,I,de,ae){return `' + s[i:j] + '`}\n'
    s = s[:i] + '${examCard77(B,m,y,I,de,ae)}' + s[j:]
    rep('function touch68(){', exam + new.rstrip() + '\nfunction touch68(){')
    rep('window.touchEbo68=true;', 'window.touchEbo68=true;swipe77();')
    # The old finger swipe stays for a mouse only
    rep('if(p.canSwipe&&', "if(e.pointerType==='mouse'&&p.canSwipe&&")
    # Keep the answer order that was already seen on the waiting card
    rep('B&&B.ans===null&&!z.done&&(B.ord=', 'B&&B.ans===null&&!z.done&&!keep77&&(B.ord=')
    return s
