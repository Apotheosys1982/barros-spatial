"""Run in one disposable Blender window. No changes to installed add-ons or startup files."""
import bpy, importlib.util,sys,os,time
from pathlib import Path
root=Path(os.environ['PILOT_HOME'])
addon=Path(os.environ['PILOT_ADDON'])
spec=importlib.util.spec_from_file_location('pilot_mcp',addon)
m=importlib.util.module_from_spec(spec)
sys.modules[spec.name]=m
spec.loader.exec_module(m)
permitted={'ping','get_addon_info','get_telemetry_consent','get_scene_info','get_object_info','get_polyhaven_status'}
class Inspector(m.BlenderMCPServer):
 def execute_command(self,command):
  kind=command.get('type')
  if kind not in permitted:
   print('Denied',kind)
   return {'status':'error','message':'Read-only inspection session'}
  return super().execute_command(command)
srv=Inspector(host='127.0.0.1',port=0)
srv.start()
assert srv.running
(root/'port').write_text(str(srv.socket.getsockname()[1]))
start=time.monotonic()
def check():
 if (root/'stop').exists() or time.monotonic()-start>60:
  srv.stop()
  bpy.ops.wm.quit_blender()
  return None
 return .2
bpy.app.timers.register(check,first_interval=.1)
