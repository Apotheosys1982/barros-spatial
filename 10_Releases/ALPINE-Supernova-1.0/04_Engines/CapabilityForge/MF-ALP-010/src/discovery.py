from session import *
import time
for i in range(9):
 data=send('mcpServerStatus/list',{'threadId':th,'limit':100},next(seq))['data']
 srv=next((x for x in data if x['name']=='tripo'),None)
 if srv and 'tripo_multiview_to_model' in srv['tools']:
  ts=srv['tools']
  print(len(ts),srv['authStatus'],[n for n in ts if any(k in n for k in ['account','balance','credit','estimate'])])
  Path('local/catalog.json').write_text(json.dumps(ts))
  a=ts['tripo_multiview_to_model'];print(a['inputSchema']['properties']['model_version'])
  print(a['description'][:550])
  break
 time.sleep(2)
else:print('Unavailable')
