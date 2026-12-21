import json
from pathlib import Path
features={}
def add(id,zone,parent,scale,feature,finish,check,rep='mesh + relief + roughness'):
 features[id]=dict(zone=zone,parent=parent,measure=scale,construction=feature,material=finish,representation=rep,test=check)
add('shell','house','site','9 × 5.6 × 2.78 m','160 mm perimeter, 120 mm partitions and cut openings','plaster','clear route from entry to both sleeping and wash areas')
add('roof','house','shell','10 m eave','standing seams behind dark knife edge, shaded timber lining','iron','shadow breaks over both bays')
add('floor','house','shell','50.4 m² gross slab','continuous datum at top stair','oak','directional grain and perimeter trim')
add('windows','house','shell','2.91 m lounge opening','deep reveal, slim dark metal rails and inset panes','glass','layered planting reflected against visible living space','mesh + optical')
add('fins','house','shell','2.2 m bedroom light','continuous vertical spacing across sill and head','cedar','fin edges cast occlusion')
add('screen','house','roof','three columns','perforated masonry between deck and roof','travertine','see sky or shadows through circular voids')
add('portal','house','shell','1.4 m rough opening','paired lit returns and pivoting wood leaf','oak','door clears approach and reveals interior','mesh + hinge')
add('deck','house','shell','1.93 m depth','deck boards, stone treads, cane conversation pair','cedar','stairs meet path on centre')
add('kitchen','rooms','shell','5.18 m run','fitted joinery, working top and backsplash','tile','inspect counter and task strip')
add('living','rooms','floor','2.16 m seating','lounging and dining groups offset west of entry','boucle','clear east bypass and fabric relief')
add('bedroom','rooms','floor','2.14 × 1.62 m','folded quilt, pillows at east wall and paired bedside units','linen','no suspended bed, foot clearance','sculpted mesh + relief')
add('bath','rooms','shell','1.21 m vanity','grouted wet bay, screen, vanity and taps','tile','verify sightline past screen and metal fittings')
add('terrain','garden','site','18.2 × 19.2 m','gravel court bounded by privacy wall','gravel','coherent edge at grade')
add('path','garden','terrain','2.36 m stair interface','paving aligned to entry','travertine','legible continuous approach')
add('planting','garden','terrain','human to canopy','boulders, branching and herbaceous clusters framing walk','bark','clear centre, varied foliage silhouettes','mesh + instances + vertex colour')
json.dump(dict(version=2,units='m',axes='Y up, south +Z',space='linear sRGB',authority='@@SurfaceInk;Activate',assemblies=features,sun=[-6,6,5,0xffe1b9,3.25],practicals=[[-1.76,1.81,-.68,2.3,4],[-1.25,1.32,-2.13,.29,1.83],[3.9,1.34,-.10,.85,2.3],[3.9,1.34,2.22,.85,2.3],[2.15,2.35,-1.53,2.6,3.5],[-1,1.68,3.66,.36,1.7],[.88,1.68,3.66,.36,1.7]]),open('contract.json','w'),indent=2)
