"""Narrow Codex MCP entry point. Launch the pinned community integration on demand in an isolated Blender instance."""
import os,sys,asyncio,json,threading
from pathlib import Path
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root.parent/'Reconstruction'))
import qualify as lab
from mcp.server.fastmcp import FastMCP
from typing import Literal
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
gate=threading.Lock()
mcp=FastMCP('MeshForge • Blender MCP')
async def inspect(env):
 opts=StdioServerParameters(command=sys.executable,args=[str(lab.root/'server.py')],env=env)
 async with stdio_client(opts) as pipes:
  async with ClientSession(*pipes) as session:
   init=await session.initialize()
   reply=await session.call_tool('get_scene_info',{})
   if reply.isError: raise RuntimeError(reply.content[0].text[:200])
   body=reply.content[0].text
   scene=json.JSONDecoder().raw_decode(body[body.index('{'):])[0]
   async def get():
    result=await session.read_resource('blender://object/Supernova')
    return json.loads(result.contents[0].text)
   rider=await get()
   assert rider==await get()
   rigged=lab.source.parent.name=='control'
   stats=json.loads(((root/'proof/inspection.json') if rigged else lab.source.with_name('import.json')).read_text())
   rig=None
   if rigged:
    reply=await session.read_resource('blender://object/MotionTargets')
    rig=json.loads(reply.contents[0].text)
    assert rig['type']=='ARMATURE'
   assert rider['mesh']['vertices']==stats['vertices'] and rider['mesh']['polygons']==stats['polygons']
   assert rider['materials']==stats['materials']
   return dict(server=init.serverInfo.name,protocol=init.protocolVersion,scene=scene,rider=rider,repeat=True,importCheck=stats,rig=rig)
@mcp.tool()
def inspect_supernova(candidate:Literal['rear','front','paired','rigged','baseline']='rear')->dict:
 """Open a disposable local Blender window for one Supernova study, inspect live scene, materials and mesh via Blender MCP, then close it. No rendering, uploads, file edits or arbitrary Python."""
 import subprocess
 with gate:
  cmd=[sys.executable,str(Path(__file__).resolve()),'--inspect',candidate]
  child=subprocess.run(cmd,stdout=subprocess.PIPE,timeout=80,check=True)
  return json.loads(child.stdout)
def run(candidate):
 if candidate in ('rear','front','paired','rigged','baseline'):
  import contextlib,io
  orig=(lab.source,lab.inspect)
  buf=io.StringIO()
  try:
   if candidate!='baseline':
    lab.source=(root/'trial/control' if candidate=='rigged' else root/'results'/candidate)/'Supernova.blend'
    if not lab.source.is_file(): raise FileNotFoundError('Candidate not staged')
    lab.inspect=inspect
   with contextlib.redirect_stdout(buf):lab.main()
   return json.loads(buf.getvalue())
  finally:lab.source,lab.inspect=orig
if __name__=='__main__':
 if len(sys.argv)==3 and sys.argv[1]=='--inspect':print(json.dumps(run(sys.argv[2])))
 else:mcp.run()
