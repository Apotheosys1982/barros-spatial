import os,sys,asyncio,json,subprocess,shutil,time,hashlib,tempfile,socket
from pathlib import Path
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
from importlib.metadata import distribution,version
root=Path(__file__).resolve().parent
source=root/'../../PerceptualForge/ALPINE/control/Supernova.blend'
blender=root/'../BlenderForge/local/Blender.app/Contents/MacOS/Blender'
addon=distribution('mcp-for-blender').locate_file('blender_mcp/bundled/addon.py')
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
async def inspect(env):
 opts=StdioServerParameters(command=sys.executable,args=[str(root/'server.py')],env=env)
 async with stdio_client(opts) as pipes:
  async with ClientSession(*pipes) as s:
   response=await s.initialize()
   tools=await s.list_tools()
   assert 'get_scene_info' in {t.name for t in tools.tools}
   r=await s.call_tool('get_scene_info',{})
   if r.isError:raise RuntimeError(r.content[0].text)
   raw=r.content[0].text
   scene=json.JSONDecoder().raw_decode(raw[raw.index('{'):])[0]
   async def obj(name):
    value=await s.read_resource('blender://object/'+name)
    return json.loads(value.contents[0].text)
   rider=await obj('Supernova')
   rig=await obj('MotionTargets')
   assert rider==await obj('Supernova')
   assert rig['type']=='ARMATURE' and rider['type']=='MESH'
   stats=json.loads((source.parents[1]/'proof/mesh.json').read_text())
   assert rider['mesh']['vertices']==stats['sourceVertices'] and rider['mesh']['polygons']==stats['polygons']
   assert set(rider['materials'])==set(stats['materials'])
   return dict(server=response.serverInfo.name,protocol=response.protocolVersion,scene=scene,rider=rider,rig=rig,repeat=True)
def main():
 original=sha(source)
 stamp=time.monotonic()
 with tempfile.TemporaryDirectory(dir=root/'local') as folder:
  base=Path(folder)
  file=base/'Sandbox.blend'
  shutil.copyfile(source,file)
  env={k:os.environ[k] for k in ['PATH','LANG','TMPDIR'] if k in os.environ}
  env.update(TMPDIR=folder,HOME=folder,PILOT_HOME=folder,PILOT_ADDON=str(addon),BLENDER_USER_CONFIG=folder+'/config',BLENDER_USER_SCRIPTS=folder+'/scripts',BLENDER_USER_DATAFILES=folder+'/data',BLENDER_HOST='127.0.0.1')
  with (root/'local/session.log').open('w') as log:
   b=subprocess.Popen([str(blender),'--factory-startup','--disable-autoexec','--offline-mode','--threads','2',str(file),'--python-exit-code','1','--python',str(root/'bridge.py')],env=env,stdout=log,stderr=log)
   try:
    while not (base/'port').exists():
     if time.monotonic()-stamp>28 or b.poll() is not None: raise RuntimeError('Blender start failed')
     time.sleep(.2)
    env['BLENDER_PORT']=(base/'port').read_text()
    data=asyncio.run(asyncio.wait_for(inspect(env),25))
   finally:
    (base/'stop').touch()
    try:b.wait(timeout=10)
    except subprocess.TimeoutExpired:
     b.terminate();b.wait(timeout=10)
   assert b.returncode==0 and sha(file)==sha(source)==original
   with socket.socket() as check:
    assert check.connect_ex(('127.0.0.1',int(env['BLENDER_PORT'])))!=0
   data.update(sha256=original,unchanged=True,listenerClosed=True,seconds=time.monotonic()-stamp,package=version('mcp-for-blender'),addon=sha(addon))
   print(json.dumps(data,indent=2))
if __name__=='__main__':main()
