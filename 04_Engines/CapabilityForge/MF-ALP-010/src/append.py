from pathlib import Path as P
import json,sys
for arg in sys.argv[1:] or ['points']:
 p=P('src/'+arg+'.json')
 a=json.loads(p.read_text());a.update(json.load(sys.stdin))
 p.write_text('{\n'+',\n'.join('"'+k+'":'+json.dumps(v,separators=(',',':')) for k,v in a.items())+'\n}\n')
