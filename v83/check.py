"""Local check page: the question card with the live site's styles, in several screen sizes."""
import re, sys
from pathlib import Path
here = Path(__file__).parent
styles = ''.join(re.findall(r'<style[^>]*>.*?</style>', Path(sys.argv[1]).read_text(), re.S))
out = Path(sys.argv[2]); out.mkdir(exist_ok=True)
page = (here / 'check.html').read_text().replace('@@', styles + '<style>' + (here / 'theme-v83.css').read_text() + '</style>')
(out / 'q.html').write_text(page + '<script>' + (here / 'new83.js').read_text() + '</script>')
sizes = ((393, 793, 'k=long&f=1'), (393, 793, 'k=long'), (393, 793, 'k=short&f=1'), (360, 640, 'k=long'), (393, 793, 'k=long&bad=1&f=1'))
(out / 'index.html').write_text('<body style="margin:0;background:#888;display:flex;gap:8px">' + ''.join(
    f'<iframe style="flex:none;border:0;width:{w}px;height:{h}px" src="q.html?{q}"></iframe>' for w, h, q in sizes))
