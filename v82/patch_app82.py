"""Adds the full screen fit of the question to the live version 81 app file."""


def build(s, new):
    assert "fit82" not in s and s.count('class="driveHero"') == 1, s.count('class="driveHero"')
    return s.rstrip() + "\n;" + new
