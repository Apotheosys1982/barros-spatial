export const journey='post crown upstairs brass down stamp1 home west wheel wheel stamp2 ford orchard library book out bell2 bell0 bell1 pond stamp3 rest arch south east lens'.split(' ')
export const done={post:'letter',brass:'key',wheel:'turn',stamp1:'stamp1',stamp2:'stamp2',stamp3:'stamp3',lens:'finished',bell1:'bloom'}
export async function travel(p,id,pause=0){
 let dest=await p.evaluate(id=>{
  const o=game.current.byId.get(id)
  if(!o||!game.go(id))throw Error('no path '+id+' '+JSON.stringify(game.state.player))
  return o.need&&!game.state.flags[o.need]?null:o.to||null
 },id)
 await p.waitForFunction(dest=>dest?game.state.map===dest:game.paused,dest,{timeout:8000})
 if(pause)await p.waitForTimeout(pause)
 if(!dest)await p.locator('.panel .primary').click()
 if(id==='lens'){if(pause)await p.waitForTimeout(3200);await p.locator('.panel .primary').click()}
 if(done[id]&&!await p.evaluate(k=>game.state.flags[k],done[id]))throw Error('missing '+id)
}
