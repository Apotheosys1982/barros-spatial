from pathlib import Path
from hashlib import sha256
root=Path(__file__).resolve().parent
src=(root/'../../04_Engines/RenderForge/Photo/Arroyo-compact.html').read_bytes()
assert sha256(src).hexdigest()=='4bf40cf79ce623fcff5b538f28a06626c9d601795fd01b37ffd07b2537fece42'
style=b"""
/* Reserve the host badge's 64px strip without changing render resolution. */
footer,body[data-mode] footer{bottom:max(6vh,74px,env(safe-area-inset-bottom))}
body[data-mode] #shade{background:linear-gradient(#12120d61,transparent 14%,transparent 61%,#12120da6)}
@media(max-width:380px){#tourbar{gap:6px}#cover .row button{padding:0 11px}}
@media(pointer:coarse) and (max-width:760px) and (min-height:511px){body[data-mode=walk] #stick{bottom:max(27vh,212px)}}
@media(max-height:510px) and (pointer:coarse){body[data-mode=walk] #stick{bottom:74px}body[data-mode=walk] #hud section{display:none}body[data-mode=walk] #hud{justify-content:flex-end}}
@media(max-height:510px) and (max-width:760px){#hud #tourbar{gap:6px}#cover .row button{padding:0 11px}}
"""
assert src.count(b'</style>')>=1
html=src.replace(b'</style>',style+b'</style>',1)
out=root/'public/index.html'
out.write_bytes(html)
assert list(out.parent.iterdir())==[out]
(root/'SHA256SUMS').write_text(sha256(html).hexdigest()+'  public/index.html\n')
