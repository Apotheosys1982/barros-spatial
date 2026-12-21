p='index.html'
s=open(p).read().replace('<title>', '''<meta name="theme-color" content="#071328"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="WHITEOUT"><title>''')
s=s[:s.index('#aim,#target{')]+'''#aim{top:50%;width:4px;height:4px;border-radius:50%;background:white;pointer-events:none;z-index:5}
#target{display:none}
'''+s[s.index('#marker{font-size'):]
s=s[:s.index('#touch{display:none}')]+s[s.index('@media(max-width:700px)'):]
s=s[:s.index('#focus{')]+'''html,body,#playfield{margin:0;width:100%;height:100%;overscroll-behavior:none;overflow:hidden;-webkit-touch-callout:none}
#playfield{position:fixed;inset:0;background:#071328}
#playfield:fullscreen{width:100%;height:100%}
#rotate{display:none}
#install{color:#aff7ff;font:500 14px/1.4 -apple-system,Arial;max-width:380px;background:#06132eef;padding:12px;border-left:3px solid #89eef9}
.mobile #game>*:not(#aim){display:none}
.mobile #menu{padding:0 max(6vw,env(safe-area-inset-left)) 0 max(6vw,env(safe-area-inset-left))}
.mobile #foot,.mobile #story,.mobile #tag{display:none}
.mobile #intro{margin-top:16px}
.mobile #title{font-size:min(12vw,18vh);margin:0 0 8px}
.mobile #help,.mobile #install{position:absolute;right:max(5vw,env(safe-area-inset-right));max-width:34%;top:15%;padding:12px;font:500 clamp(11px,3.35vh,15px)/1.4 -apple-system,Arial;background:#04162ff2}
.mobile #intro:has(#install:not([hidden])) #help{display:none}
.mobile #more{margin:6px 0}
.mobile header{top:4vh;left:max(6vw,env(safe-area-inset-left));right:max(6vw,env(safe-area-inset-right))}
.mobile #intro .row{gap:6px}
.mobile #more button,.mobile #more select{font-size:10px;padding:0 9px}
.mobile #play{height:39px}
.mobile #instructions{display:block;margin-bottom:12px;font-size:13px;color:#daf7ff;line-height:1.55}
#instructions{display:none}
.mobile #playfield:has(#install:not([hidden])) #controls{visibility:hidden}
@media(max-height:340px){.mobile #title{font-size:36px}.mobile #instructions{font-size:11px}.mobile header{top:2vh}.mobile #intro{margin-top:30px}.mobile #intro .row{margin:5px 0}}
@media(orientation:portrait){
 .mobile #rotate{position:fixed;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;gap:22px;background:linear-gradient(#01152999,#021326ef);backdrop-filter:blur(12px);z-index:6}
 .mobile #rotate svg{width:70px;stroke:#8ceefd;stroke-width:2}
 .mobile #menu,.mobile #game{visibility:hidden}
}
</style></head><body><main id="playfield">
<div id="rotate"><svg viewBox="0 0 80 70"><rect x="9" y="21" width="62" height="34" rx="6"/><path d="M16 33v10M59 16q-8-14-28-10l5-4m-5 4 6 5"/></svg><small>WHITEOUT</small><strong>Turn your phone sideways to play</strong></div>
''' +s[s.index('<div id="frame"'):]
s=s[:s.index('<div id="touch">')]+'''</div>
'''+s[s.index('<section id="menu"'):]
s=s.replace('<div class="row"><button id="play"', '''<div id="instructions">Left · Drag to move &nbsp; / &nbsp; Tap for grenade<br>Right · Drag to look &nbsp; / &nbsp; Tap to fire</div><div id="install" hidden></div>
<div class="row"><button id="play"''').replace('On touch, move with the pad, drag to look and use Link at a switch.', 'G launches an ion grenade.')
s+='</main>\n'
open(p,'w').write(s)
