// Positions in metres. North is -Z. Step numbers are stable checkpoint IDs.
export const plan=[
 ['Scan the service seam',6,-15,'Follow the blue conduit behind NORTH'],
 ['Recover the west cell',-8,-12.8,'Look beside the cold rack'],
 ['Recover the east cell',8,-2.5,'The specimen case has a spare'],
 ['Restore climate control',6,-15,'Seat both cells at the service seam'],
 ['Ride the freight lift',7.7,-28,'Step onto the striped floor'],
 ['Open the storm shutters',6,-35,'Follow the amber rail'],
 ['Start the west turbine',-14,-67,'Cross the gantry to the west shore'],
 ['Prime the east intake',15,-87,'Cross the lake • blue caches are optional'],
 ['Open the power hall',0,-112,'The two circuits are live'],
 ['Route the cooling loop',0,-129,'Read the yellow bus diagram • time the vents'],
 ['Route the cooling loop',-9,-123,'Second bus • avoid lit red vents'],
 ['Route the cooling loop',9,-139,'Final bus • watch the floor'],
 ['Unlock the glacier vault',0,-151,'Bring both grids online'],
 ['Vent the west lock',-10,-163,'Clear the marked ground before it flashes'],
 ['Interrupt the iris',0,-173,'Amber core exposed • keep moving'],
 ['Vent the east lock',10,-174,'Watch for faster pulses'],
 ['Interrupt the iris',0,-173,'Break the second resonance'],
 ['Vent the north lock',0,-185,'Final lock • circle the Custodian'],
 ['Interrupt the iris',0,-173,'Break the last resonance'],
 ['Return the signal',0,-156,'The valley is listening']
].map(([label,x,z,hint],id)=>({label,x,z,hint,id}))
export const caches=[[-21,-80],[19,-59],[-14,-101]].map(([x,z],i)=>({x,z,id:20+i,label:'Recover field log '+(i+1)}))
export const chapter=s=>s<4?'Research wing':s<6?'Hidden passage':s<9?'Beyond the ridge':s<13?'Power facility':'Glacial reactor'
export const sockets=[9,10,11],exposed=[14,16,18]
export const names=['M9','CELL A','CELL B','M9','LIFT','EXIT','W01','E02','GRID','II','I','III','VAULT','W','', 'E','','N','','TX']
export const doors=[[6,-15.88,4,4],[6,-35,6,6],[0,-112,9,5],[0,-151,8,5]]
export const gateOpen=[4,6,9,13]
export const waves={
 6:[[-10,-72],[-4,-67]],7:[[8,-85],[16,-92],[5,-92]],
 9:[[-7,-125],[5,-128]],11:[[-4,-143],[6,-144],[0,-146]]
}
export function resumePoint(step){
 return step<4?[3,0,-12]:step===4?[6,0,-19]:step===5?[6,0,-28]:step===6?[6,0,-40]:step===7?[-12,0,-70]:step===8?[13,0,-90]:step===9?[0,0,-115]:step===10?[0,0,-126]:step===11?[-7,0,-123]:step===12?[8,0,-141]:step===13?[0,0,-154]:step===19?[4,0,-165]:[-8,0,-165]
}
