from pathlib import Path as P
p=P('flow.js');s=p.read_text().replace('  arm.place(f.x', '''  // The original resting layer already includes the support hand. Switch
  // on the downward beat instead of dissolving two full arms over one another.
  if(secondary>handoff){
   const returning=secondary>=.697
   rest.visible=returning
   back.visible=!returning
   rest.material.uniforms.weight.value=1
   back.material.uniforms.weight.value=1
   if(returning){
    const drift=1-S(secondary,.697,.752)
    rest.matrix.elements[8]-=K*.052*drift
    rest.matrix.elements[9]+=K*.123*drift
    rest.matrixWorldNeedsUpdate=true
   }
  }
  arm.place(f.x''')
p.write_text(s)
p=P('motion.mjs');s=p.read_text().replace('return {i,overlay:', '''const [idle,,,active]=r.hand.getObjectByName('Wrist').children
   return {i,idle:idle.visible,active:active.visible,overlay:''').replace(' const frames=a=>',''' assert(trace.slice(last+1,resting.i+1).every(q=>q.idle!==q.active))
 assert(resting.idle)
 const frames=a=>''')
p.write_text(s)
