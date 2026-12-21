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

    th=send('thread/start',{'ephemeral':True,'approvalPolicy':'never','sandbox':'read-only','cwd':str(Path.cwd())},100)['thread']['id']
    reads={}
    for i,name in enumerate(['tripo_list_model_assets','tripo_list_model_tasks']):
        r=send('mcpServer/tool/call',{'server':'tripo','threadId':th,'tool':name,'arguments':{'page_size':2}},101+i)
        print(name,list(r),r.get('isError'))
        if r.get('isError'):raise RuntimeError('Read failed')
        data=r.get('structuredContent') or json.loads(r['content'][0]['text'])
        print(list(data.keys()) if isinstance(data,dict) else type(data))
        reads[name]={'page_size':2,'responseKeys':list(data) if isinstance(data,dict) else [],'success':True}
    Path('proof/reads.json').write_text(json.dumps(reads,indent=2)+'\n')
finally:
    signal.alarm(0);p.stdin.close()
    try:p.wait(timeout=2)
    except subprocess.TimeoutExpired:p.terminate()
