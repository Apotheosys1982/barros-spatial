"""Community server entry point, restricted to Python network connections on the test loopback port."""
import sys, os
def guard(name,args):
 if name=='socket.getaddrinfo' and args[0]!='127.0.0.1':
  raise PermissionError('Only local inspection')
 if name=='socket.connect' and args[1]!=('127.0.0.1',int(os.environ['BLENDER_PORT'])):
  raise PermissionError('Only local inspection')
sys.addaudithook(guard)
from blender_mcp.server import mcp
mcp.run()
