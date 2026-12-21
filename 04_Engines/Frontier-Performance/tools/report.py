from pathlib import Path
import json,statistics as st,math,hashlib,collections
E=Path('evidence')
def read(n):return json.loads((E/(n+'.json')).read_text())
def q(a,f):return sorted(a)[max(0,math.ceil(len(a)*f)-1)]
def avg(a):return sum(a)/len(a)
def fmt(a):return f'{a:.2f}'
def stats(a):
 return [len(a),fmt(1000/avg(a)),fmt(st.median(a)),fmt(q(a,.95)),fmt(q(a,.99)),fmt(max(a)),sum(t>25 for t in a),sum(t>=50 for t in a)]
def row(*v):return '| '+' | '.join(map(str,v))+' |'
def table(cols):
 return [row(*cols),row(*(['---']+['---:']*(len(cols)-1)))]
frame=['Path','Intervals','FPS','p50 ms','p95','p99','Max','>25 ms','≥50 ms']
labels=['WorldForge','Frontier-Recreation','Frontier-Performance']
def cycle():
 s=read('sustained')
 fs=s['frames']
 text=['## Endurance run','',f"Offline Chrome {s['version']} on the 8 GiB Apple A18 Pro at 1280 × 800, balanced profile. The automated run accumulated {sum(t for k,t in fs)/1000:.1f} seconds of animation intervals. Browser timing includes traversal, menu changes, stalls and recording. No intervals were cut. Rates are callbacks per second, not confirmed panel presentation. Nearest-rank tail percentiles and median are in milliseconds. A 25 ms threshold identifies intervals longer than 1.5 nominal frames at 60 Hz.",'']+table(frame)
 for k in ['All',*dict.fromkeys(k for k,t in fs)]:
  a=[t for n,t in fs if k=='All' or n==k]
  text.append(row(k,*stats(a)))
 ms=s['memory']
 mm=[t for k,t in fs]
 text+=['','### Time course','']+table(['Minute','FPS','p99 ms','Longest ms','Peak RSS MiB','Peak JS MiB','Geometry range','Thermal codes'])
 off=0;minutes=collections.defaultdict(list)
 for t in mm:minutes[int(off//60000)].append(t);off+=t
 for i,a in minutes.items():
  m=[r for r in ms if r['ms']//60000==i]
  hot=[r['level'] for r in s['health'] if r['ms']//60000==i]
  z=[r['stats']['geometries'] for r in m]
  text.append(row(i+1,stats(a)[1],stats(a)[4],stats(a)[5],round(max(r['rss'] for r in m)/1024) if m else '—',round(max(r['heap'] for r in m)/1048576) if m else '—',f'{min(z)}–{max(z)}' if z else '—',','.join(sorted(set(hot)))))
 text+=['',f"Recording used Chrome screencast JPEGs and an 8 FPS wall-clock sample for the silent MP4. The engine ran independently. {s['video']['raw']:,} source frames were received. The longest observed gap between captures was {s['video']['gaps']} ms. This is evidence of the route, not a 60 FPS video. The menu precedes the timing window. Stage names cover scripted input windows including approaches and exits, not a claim of continuous contact. The room prompt can switch to exit near a light. Editor operation is checked in a separate run.",'',
 f"Peak sampled Chrome process RSS sum was {max(r['rss'] for r in ms)/1024:.1f} MiB. The JS heap sample peak was {max(r['heap'] for r in ms)/1048576:.1f} MiB. RSS includes shared pages and may double count. Heap size includes garbage before collection. Neither is total unified memory nor an allocation trace. Per-checkpoint values, OS pressure and swap readings are in sustained.json. The thermal column is the macOS process thermal state sampled at checkpoints. Code 0 means nominal. No sensor temperatures inferred.",'',
 f"Run checks found {len(s['errors'])} script or page errors, {len(s['external'])} HTTP requests and {sum(m['context']!='ready' for m in ms)} sampled non-ready WebGL states. Capture status, stage marks, activities, scores and resource states are retained in sustained.json."]
 return text
def paired():
 m=read('matched')
 text=['## Paired timing controls','',f"Chrome {m['version']}. All three builds ran from local files, at 1280 × 800 offline in fresh pages. Same browser launch flags and same machine. This timing control brackets capture with unrecorded intervals in the same page. The blank control contains one moving DOM square. The earlier cadence.json control used a completely empty page.",'']+table(['Page','Off FPS','Capture FPS','Off again FPS'])
 for d in m['modes']:text.append(row(d['name'],*[fmt(s['fps']) for s in d['samples']]))
 text+=['','The separate cadence.json diagnostic removed frame limiting and GPU synchronization for one throwaway Chrome process. Its throughput is not display refresh. The application loop issues one requestAnimationFrame per draw with a 100 ms simulation clamp, not an application 30 FPS sleep. Daylight and activity timers do not govern rendering. A visible-window control is in window-Frontier-Recreation.json. The host reported a maximum of 60 Hz and Low Power Mode enabled in host.txt. No system policy was changed.','',
 '### Matched route','',
 'Each release occupied each run position once. The route steps through overview, pool, kitchen, rooftop and park in daylight. The camera targets, CSS viewport and pixel buffers are checked separately from autonomous motion. The browser starts a screencast for each trial. Input and screenshot time is excluded. JS spans the game animation callback including renderer submission. EXT_disjoint_timer_query_webgl2 measures the bracketed GPU elapsed interval where available. These overlapping times cannot be added. Cold start is fresh-page navigation through scene readiness, with no disk cache flush. Each table entry pools measured intervals within the indicated route.','']+table(['Build','Pass','Start ms','FPS','p50 ms','p95','p99','>25 ms','JS p50','GPU p50','GPU N','Draw mean','Triangles mean'])
 seen={};combined={}
 def pair(rows):
  samples=[r for t in rows for r in t['raw']];dt=[r['t']-l['t'] for t in rows for l,r in zip(t['raw'],t['raw'][1:])]
  gpu=[r['gpu'] for r in samples if r.get('gpu',0)>0]
  return [*stats(dt)[1:5],stats(dt)[6],fmt(st.median(r['js'] for r in samples)),fmt(st.median(gpu)) if gpu else '—',len(gpu),round(st.mean(r['calls'] for r in samples)),round(st.mean(r['triangles'] for r in samples))]
 for name in labels:
  trials=[d for d in m['runs'] if d['name']==name]
  assert len(trials)==3
  allrows=[]
  for t in trials:
   for a in t['route']:
    k=a['view'];x=a['stats']
    assert x['buffer']==[1280,800] and x['profile']=='balanced' and a['visible']=='visible'
    signature=[round(v,4) for v in x['camera']+x['target']]
    assert seen.setdefault(k,signature)==signature,(k,signature,seen[k])
   allrows+=t['route']
   text.append(row(name,t['round']+1,round(t['openMs']),*pair(t['route'])))
  combined[name]=pair(allrows)
  text.append(row('**'+name+'**','all',round(st.median(t['openMs'] for t in trials)),*combined[name]))
 text+=['','#### Comparison by view','']+table(['View','Release','FPS','p50 ms','p95','p99','>25 ms','JS p50','GPU p50','GPU N','Draw mean','Triangles mean'])
 for k in seen:
  for name in labels:
   text.append(row(k,name,*pair([r for a in m['runs'] if a['name']==name for r in a['route'] if r['view']==k])))
 for view in ['editor','bird']:
  for name in labels[1:]:
   group=[r for a in m['runs'] if a['name']==name for r in a.get('special',[]) if r['view']==view]
   if group:text.append(row(view,name,*pair(group)))
 text+=['','Editor and bird use fresh Play sessions on the two expanded builds only. They are excluded from the pooled five-view daylight route. Party aim follows live actors and can differ.','',f"Matched route errors {len(m['errors'])}. HTTP requests {len(m['external'])}. Each visibility and camera check passed. The scene is animated, so actor positions and exact triangle counts may differ.",'']
 print('route',combined)
 return text
def probe():
 text=['## Subsystem isolation','',
 'Diagnostic-only source injection in tools/probe.mjs, separate from the shipping build. Extra controls run for 35 callbacks each, in a live world. JS figures include timer cost. Timing windows overlap. Director contains decision and pose, decisions contain route work, and cabin contains court. Very short operations may round to zero. These are samples, not additive savings. Deck stress injects additional permitted riders. A visible scene node is counted by scene traversal before frustum rejection. A shadow pass is counted per eligible shadow light on a requested update. Draw and triangle counts come from Three.js. Bodies refer to active deck riders and three logical court balls, not a separate rigid-body solver.','']+table(['Scene','Build','CPU','Render JS','GPU','Wild','Player/nav','Deck','Director','Decide','Route','Pose','Ball/kitten','Party','Habitat','Pool','Interact'])
 for tag in ['before','after']:
  blocks=read(tag+'-probe')
  for scene in dict.fromkeys(r['name'] for r in blocks):
   data=[s for r in blocks if r['name']==scene and not r['off'] for s in r['samples']]
   text.append(row(scene,tag,*[fmt(st.mean(s.get(k,0) for s in data)) if k!='gpu' else fmt(st.mean(s[k] for s in data if k in s)) for k in 'cpu render gpu wild navigation deck director decision path pose sports party habitat pool interact'.split()]))
 text+=['','### Temporary isolation switches','',
 'Each row reports the residual measured work with the named switch applied. “force” requests every shadow refresh. “shadow” suppresses refresh. “lights” hides visible lights. “render” skips scene submission. “cabins” skips cabin behaviors including sports simulation. “habitat” skips the editor and active layout update. “director” skips the companion controller. “wild” skips the wildlife update. Temporary switches are absent from dist. Trial order, scene changes, warmup and real GPU scheduling can reverse short differences. Use the matched route for whole-release comparisons.','']+table(['Scene','Build','Switch','CPU ms','GPU ms','Calls','Triangles','Nodes','Lights','Passes','Riders','Geometries','Textures','Programs'])
 for tag in ['before','after']:
  for r in read(tag+'-probe'):
   samples=r['samples'];gpu=[s['gpu'] for s in samples if 'gpu' in s]
   text.append(row(r['name'],tag,r['off'] or 'normal',fmt(st.mean(s['cpu'] for s in samples)),fmt(st.mean(gpu)) if gpu else '—',round(st.mean(s.get('calls',0) for s in samples)),round(st.mean(s.get('tri',0) for s in samples)),r['n'],r['lights'],r['passes'],r['riders'],r['memory']['geometries'],r['memory']['textures'],r['programs']))
  events=read(tag+'-gc')
  for t in ['MinorGC','MajorGC']:
   vals=[dur/1e3 for name,ts,dur,tid in events if name==t]
   text.append(row(t,tag,'events '+str(len(vals)),'max ms '+fmt(max(vals,default=0)),*['—']*9))
 text+=['','GC durations are Chromium trace slices across the diagnostic session. Nested scavenger and compactor events are retained in raw files but excluded here. They are not attributed to any particular long frame. The heap samples cannot count every allocation.','']
 return text
def rooms():
 d=read('resources');assert d['passed']
 t=['## Residency and transitions','',
 'Two full circuits in an isolated browser. Each sample starts after positioning near the entrance. Entry time includes the fade, keyboard dispatch and readiness polling. Heap collection is explicitly requested only for this retention test after exiting and evicting the warm room. Detailed timing and serialized layouts are in resources.json.','']+table(['Room','First ms','Repeat ms','Second exit JS MiB','Second exit geometries','Textures','Leases','Reuses'])
 for i in range(12):
  a,b=d['visits'][i],d['visits'][12+i];after=b['after']
  t.append(row(json.loads(a['inside']['state'])['room'],a['transition'],b['transition'],fmt(after['heap']/1048576),after['geometries'],after['textures'],after['res']['references'],after['res']['reused']))
 t+=['',f"The controlled orange visitor advanced {d['asleep']['orange']['n']-d['hidden']['orange']['n']} logical steps between hidden samples, returned to tier {d['revisit']['inside']['orange']['tier']} on entry, and retained its position and remaining activity. The live placement exercise ended with {d['clearance']:.5f} m of residual correction. The resource cache is bounded by entry count subject to active references. Two circuits cannot prove the absence of longer-term growth.",'']
 m=read('mobile')
 t+=['## Touch emulation','',
 'No physical phone or portrait trial was run. Landscape touch emulation at 844 × 390 used two touch points and cancellation, Outings, furniture selection, placement and undo, and splash timing with a repeatable hoop target. See mobile.json and continuity.json.', '']+table(frame)
 for z in m['stages']:t.append(row(z['name'],*stats(z['dt'])))
 t+=['',f"Party results were {m['party']['hits']} of {m['party']['launches']}. Touch run finished flag {m.get('finished',False)}. Page errors {len(m['errors'])}. External requests {len(m['external'])}."]
 return t
def extra():
 t=['## Browser pacing checks','', 'Independent short controls before and after the main comparisons. The windowed checks used Chrome in the foreground with no screencast. The first headless control used a completely empty page. A diagnostic browser launched with both --disable-frame-rate-limit and --disable-gpu-vsync is included only to assess potential work throughput. Results vary with system state and do not isolate a particular OS policy.', '']+table(['Run','Page','Visible','Focus','FPS'])
 for f in ['cadence','window-Frontier-Recreation','window-Frontier-Performance']:
  for r in read(f):t.append(row(f if not r.get('flags') else 'uncapped diagnostic',r['name'],r['visible'],r.get('focus','—'),fmt(r['fps'])))
 t+=['','### First light change','',
 'In tools/dusk.mjs only, the comparison variant keeps the same local light slots visible even when intensity is zero. The first two columns after startup count WebGL program links and the longest interval in 26 callbacks after switching from daylight to blue hour. The final two columns repeat that change after a switch back. Start includes navigation and scene readiness. Chrome can reuse driver caches across fresh launches.','']+table(['Variant','Start ms','Links','Max ms','Repeat links','Repeat max'])
 for a in read('dusk'):
  b,c=a['stats'][1::2]
  t.append(row(a['f'],a['ms'],b['newLinks'],fmt(b['peak']),c['newLinks'],fmt(c['peak'])))
 t+=['','Separate daylight comparison on the five presets in fresh browsers, same order as the link test, no capture. The variant is a diagnostic generated from source by tools/dusk.mjs.','']+table(['Variant','Start ms','Samples','JS p50 ms','GPU p50 ms'])
 for a in read('light-trade'):
  q=sum(a['views'].values(),[])
  t.append(row(a['f'],a['startMs'],len(q),fmt(st.median(r['js'] for r in q)),fmt(st.median(r['gpu'] for r in q if r.get('gpu')))))
 t+=['','### Outdoor follow-up','',
 'Two builds in forward and reverse order per capture condition. Each view has 1.5 s of warmup and 2.4 s measured on a fresh page per run. Same preset checks as the main route. Read per-pass variability alongside aggregate timing.','']+table(['Capture','Build','View','FPS','p99 ms','JS p50','GPU p50','GPU p95'])
 o=read('outdoors');assert len(o['runs'])==8 and not o['external'] and not o['errors']
 seen={}
 for a in o['runs']:
  assert o['hashes'][a['name']]==read('matched')['hashes'][a['name']]
  for v in a['route']:
   k=v['view'];x=v['stats'];assert x['buffer']==[1280,800] and x['profile']=='balanced' and v['visible']=='visible'
   sig=[round(z,4) for z in x['camera']+x['target']]
   assert seen.setdefault(k,sig)==sig
   q=v['raw'];gpu=sorted(r['gpu'] for r in q if r.get('gpu'))
   dt=stats([r['t']-l['t'] for l,r in zip(q,q[1:])])
   t.append(row(a['capture'],a['name'],k,dt[1],dt[4],fmt(st.median(r['js'] for r in q)),fmt(st.median(gpu)),fmt(gpu[math.ceil(.95*len(gpu))-1])))
 t+=['','### Isolated batching switch','',
 'The diagnostic-only bundle switches between submitting the same villa pieces individually and in groups inside a single page. Four windows per setting and view in alternating forward and reverse order. Each window measures 850 ms after a 260 ms pause. This cannot eliminate GPU clock changes.','']+table(['View','Batch','Callbacks','Calls mean','JS p50','GPU p50','GPU p95'])
 rows=read('batching')
 for v in ['overview','pool']:
  calls=[]
  for enabled in [False,True]:
   a=[q for d in rows if d['view']==v and d['enabled']==enabled for q in d['raw']]
   times=[q['gpu'] for q in a if q.get('gpu')]
   calls.append(round(st.mean(q['calls'] for q in a)))
   t.append(row(v,enabled,len(a),calls[-1],fmt(st.median(q['js'] for q in a)),fmt(st.median(times)),fmt(sorted(times)[math.ceil(.95*len(times))-1])))
  assert calls[1]<calls[0]
 return t
if __name__=='__main__':
 parts=['# FG-PERF-002 • Measurement tables','',*cycle(),'',*paired(),*probe(),*rooms(),'',*extra()]
 Path('MEASUREMENTS.md').write_text('\n'.join(parts)+'\n')
