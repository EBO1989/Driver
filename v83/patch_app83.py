"""Turns the live version 82 app file into version 83: replaces the screen fit of version 82 with the new one."""
from pathlib import Path


def build(s, new):
    old = (Path(__file__).resolve().parent.parent / 'v82/new82.js').read_text()
    assert s.count(old) == 1, s.count(old)
    return s.replace(old, new)
