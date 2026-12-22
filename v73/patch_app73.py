"""Turns the live version 72 app file into version 73. Every edit must match exactly once."""
import re


def build(s, new):
    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (a[:70], s.count(a))
        s = s.replace(a, b)

    def cut(start, end):
        nonlocal s
        assert s.count(start) == 1, (start, s.count(start))
        i = s.index(start)
        j = s.index(end, i)
        s = s[:i] + s[j:]

    cut('function whats72(', 'function default72(')
    cut('function fr(M){', 'let Bs=M=>')
    rep('let Bs=M=>', new.rstrip() + '\nlet Bs=M=>')
    rep('if(ne==="term72"||', 'if(ne==="quick73"){const who73=V.find(z=>z.id===Be);if(who73)quick73(who73);return}if(ne==="term72"||')
    rep('"ממתינים לאישור מנהל · "+ready.length', '"לאישור מנהל · "+ready.length')
    rep('"ממתינים לאימות · "+waiting.length', '"ממתין לאימות · "+waiting.length')
    rep('</h2><small>"+new Date().toLocaleDateString("he-IL",{day:"numeric",month:"long"})+"</small></div>"', '</h2><small>"+sub73()+"</small></div>"')
    return s
