"""Read official Codex MCP server inventory. No model tasks or uploads."""
import json,subprocess,sys,os,signal,re
from pathlib import Path
p=subprocess.Popen(['codex','app-server','--listen','stdio://'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
def send(method,params,id=None):
    packet={'jsonrpc':'2.0','method':method,'params':params}
    if id is not None:packet['id']=id
    p.stdin.write(json.dumps(packet)+'\n');p.stdin.flush()
    if id is None:return
    for line in p.stdout:
        msg=json.loads(line)
        if msg.get('id')!=id:continue
        if 'error' in msg:raise RuntimeError(msg['error'].get('code'))
        return msg['result']
    raise RuntimeError('connection closed')
def timeout(*_):raise TimeoutError()
signal.signal(signal.SIGALRM,timeout);signal.alarm(65)
try:
    send('initialize',{'clientInfo':{'name':'meshforge_inventory','title':'MeshForge inventory','version':'0.4.0'},'capabilities':{'experimentalApi':True}},1)
    send('initialized',{})
    cursor=None
    for i in range(10):
        res=send('mcpServerStatus/list',{'detail':'toolsAndAuthOnly','cursor':cursor,'limit':100},2+i)
        item=next((x for x in res['data'] if x['name']=='tripo'),None)
        if item:
            tools=item['tools']
            print('Tripo Studio',item['authStatus'],len(tools),'tools')
            out={'server':'tripo','authStatus':item['authStatus'],'tools':list(tools)}
            if tools:
                for k,t in tools.items():
                    if re.search('credit|balance|account|version|smart_low_poly|image_to_model|multiview_to_model|billing|price|estimate',k):
                        print(k)
                Path('local/catalog.json').write_text(json.dumps(tools,indent=2))
            Path('proof/inventory.json').write_text(json.dumps(out,indent=2)+'\n')
            break
        cursor=res.get('nextCursor')
        if not cursor:raise SystemExit('No tripo server in current inventory')
finally:
    signal.alarm(0);p.stdin.close()
    try:p.wait(timeout=2)
    except subprocess.TimeoutExpired:p.terminate()
