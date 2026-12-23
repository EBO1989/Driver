"""Turns the live version 80 app file into version 81: "how is the score calculated" on the home card
is written as points out of 100. Replaces the function that draws it; both ends must match exactly once."""


def build(s, new):
    start, end = 'function Vr(B){', 'function Ic(){'
    assert s.count(start) == 1 and s.count(end) == 1, (s.count(start), s.count(end))
    a, b = s.index(start), s.index(end)
    old = s[a:b]
    assert a < b and old.count('readyDetails') == 1 and old.endswith('</details>`}'), old[-40:]
    return s[:a] + new.rstrip() + s[b:]
