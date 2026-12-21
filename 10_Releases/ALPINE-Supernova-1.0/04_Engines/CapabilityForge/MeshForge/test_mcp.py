import asyncio,sys,json
from pathlib import Path
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 params=StdioServerParameters(command=sys.executable,args=[str(Path('inspector.py').resolve())])
 async with stdio_client(params) as pipes:
  async with ClientSession(*pipes) as s:
   await s.initialize()
   assert [x.name for x in (await s.list_tools()).tools]==['inspect_supernova']
   for target in sys.argv[1:]:
    res=await s.call_tool('inspect_supernova',{'candidate':target})
    assert not res.isError,res.content[0].text
    data=json.loads(res.content[0].text)
    assert data['listenerClosed'] and data['unchanged']
    Path('proof/mcp-'+target+'.json').write_text(json.dumps(data,indent=2))
    print(target,data['rider']['mesh'])
asyncio.run(main())
