"""Codex MCP session for approved Tripo Studio operations. Never log grants or download links."""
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
signal.signal(signal.SIGALRM,timeout);signal.alarm(150)
send('initialize',{'clientInfo':{'name':'meshforge_inventory','title':'MeshForge inventory','version':'0.4.0'},'capabilities':{'experimentalApi':True}},1)
send('initialized',{})

th=send('thread/start',{'ephemeral':True,'approvalPolicy':'never','sandbox':'read-only','cwd':str(Path.cwd())},100)['thread']['id']

def close():
    signal.alarm(0)
    p.stdin.close()
    try:p.wait(timeout=2)
    except subprocess.TimeoutExpired:p.terminate()
import atexit,itertools
atexit.register(close)
seq=itertools.count(1000)
def call(name,**kw):
    r=send('mcpServer/tool/call',{'server':'tripo','threadId':th,'tool':'tripo_'+name,'arguments':kw},next(seq))
    if r.get('isError'):
        s=str(r.get('content',''))
        print(re.sub(r'https?://[^ ]+','<redacted>',s)[:420])
        raise SystemExit('Tripo returned an error')
    return r.get('structuredContent') or json.loads(r['content'][0]['text'])
