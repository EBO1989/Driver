"""Turns the live version 79 app file into version 80: "my exams" on the home screen opens the list of all exams
from the title, the numbers and the gauge, so the separate "to all exams" text is gone.
Every edit must match exactly once."""


def build(s):
    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (a[:70], s.count(a))
        s = s.replace(a, b)

    # The arrow stays as a hint, the words "to all exams" beside it go away
    rep(r'<span>\u05DC\u05DB\u05DC \u05D4\u05DE\u05D1\u05D7\u05E0\u05D9\u05DD <i>\u2190</i></span>',
        r'<span aria-hidden="true"><i>\u2190</i></span>')
    # The numbers and the gauge look like part of the same button but did nothing when tapped
    rep('function Oi(){', 'function Oi(){let dial80=Ae.querySelector(".recentExams .dialArea");'
        'dial80&&(dial80.onclick=()=>Lt("showHistory").click());')
    return s
