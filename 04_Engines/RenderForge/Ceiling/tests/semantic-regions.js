// Deliberately sparse authored segmentation. Points are measured on 678 × 452
// previews of the three locked art sheets. Silhouette detail is measured anew
// from mesh-ID images, without inferring metric dimensions from art.
const slots=(zone,items)=>items.map(([id,assembly,material,views,polygon,feature,match='',tint=null,minimum=24])=>({
 id,zone,assembly,material,views:views.split(' '),polygon,feature,match,tint,minimum
}))
export default [
 ...slots('house',[
 ['knife-edge','roof','iron','street east',[27,28,665,28,661,39,26,39],'Fascia line reads across shaded lining'],
 ['lining','roof','cedar','porch east street',[31,41,662,41,647,56,47,56],'Warm slatted eaves return under dark fascia'],
 ['screen-lattice','screen','travertine','street detail',[35,64,92,64,91,221,35,221],'Ten pierced courses across three columns'],
 ['entry-reveal','portal','plaster','street east',[338,61,464,61,464,220,442,220,441,74,362,74,362,219,338,219],'Deep rendered portal around timber return'],
 ['entry-sconce','portal','bronze','street porch',[346,95,353,95,353,118,346,118],'Projecting bronze barrel beside return'],
 ['leaf','portal','oak','street east',[372,92,423,92,423,214,372,214],'Timber leaf within inset entrance'],
 ['front-lite','windows','glass','street east',[510,91,612,91,612,185,510,185],'Glazing on secondary front bay and main lounge opening'],
 ['gasket','windows','EPDM','street east porch',[508,86,617,86,617,190,613,190,613,90,508,90],'Dark compressed edge at glazed reveals','',null,6],
 ['vertical-fins','fins','cedar','street east',[467,60,503,60,503,220,467,220],'Upright slats at bedroom reveal'],
 ['terrace','deck','cedar','street porch',[112,226,469,226,466,235,111,235],'Timber planking continues from both bays'],
 ['steps','deck','travertine','street east',[340,246,489,246,500,262,318,262],'Two layered stone treads'],
 ['base-wall','shell','plaster','street east',[94,72,107,72,107,203,94,203],'Solid perimeter returns beside main window']
 ]),
 ...slots('rooms',[
 ['sofa','living','boucle','living',[22,392,39,390,39,406,168,406,168,391,201,391,201,431,23,431],'Tactile ivory seat with raised arms'],
 ['table','living','travertine','living',[127,184,148,177,197,181,206,195,185,204,151,205,127,198],'Pale round stone coffee table'],
 ['floorboards','floor','oak','living kitchen bedroom',[178,164,218,159,219,181,207,181,196,171],'Pale directional boards visible past rug'],
 ['timber-fronts','kitchen','oak','kitchen living',[53,248,215,248,215,279,53,279],'Upper cabinet doors with vertical grain'],
 ['splash','kitchen','tile','kitchen living',[56,282,214,282,214,307,56,307],'Green tile field between oak units'],
 ['refrigerator','kitchen','Satin steel','kitchen living',[15,264,51,264,51,345,15,345],'Metal appliance within timber carcass'],
 ['scatter-olive','living','linen','living',[55,128,81,118,96,150,71,161],'Olive woven scatter cushion adjacent to arm','',0x80804a],
 ['scatter-russet','living','linen','living',[18,144,46,129,71,173,27,180],'Russet linen on ivory upholstery','',0xc06840],
 ['bed-lamps','bedroom','Opal','bedroom',[246,63,262,63,262,78,246,78],'Opal globe at upholstered head','',null,8],
 ['luminaire','kitchen','Opal','living kitchen',[153,46,168,46,168,62,153,62],'Suspended opal pendant over kitchen zone','',null,8],
 ['green-tile','bath','tile','bath',[625,53,667,53,667,177,625,177],'Green field tile within shower','',0x909c6a],
 ['bath-bronze','bath','bronze','bath',[629,21,649,19,655,34,630,34],'Metal shower fittings adjacent to enclosure','',null,4],
 ['headboard','bedroom','oak','bedroom',[276,59,374,59,374,86,276,86],'Reeded oak backing behind pillows'],
 ['coverlet','bedroom','linen','bedroom',[261,136,395,136,411,164,243,164],'Terracotta quilt folds across foot of mattress','',0xc06840],
 ['bed-linen','bedroom','linen','bedroom',[241,172,417,172,418,200,238,200],'Ivory underlayer visible below coverlet','',0xffffff],
 ['vanity-mirror','bath','Vanity mirror','bath',[498,55,511,30,533,20,559,22,579,41,586,66,575,93,552,108,522,104,503,87],'Round mirror above basin'],
 ['shower','bath','glass','bath',[600,5,618,5,618,212,600,212],'Thin forward glazing separating shower'],
 ['vanity','bath','oak','bath',[482,162,608,162,608,199,482,199],'Reeded vanity front below stone deck'],
 ['basin','bath','travertine','bath',[480,146,608,146,608,157,480,157],'Sink deck above timber front']
 ]),
 ...slots('garden',[
 ['path-stones','path','travertine','garden street',[194,209,282,209,299,235,157,235],'Separated stone paving courses'],
 ['planter','path','plaster','garden street',[336,146,394,166,394,213,348,186],'Cast curved planter wall'],
 ['olive-crown','planting','Sun reed • cuticles','street garden',[16,10,170,10,156,43,108,66,20,72],'Silvery green shoots on gnarled boughs','Olea • shoots'],
 ['olive-limbs','planting','bark','street garden',[76,154,92,119,82,71,111,111,138,91,102,129,93,154],'Forking trunks beside path','Olea • forks'],
 ['agave','planting','Sun reed • cuticles','street garden',[320,113,339,115,343,79,361,108,380,82,373,129,335,126],'Blue folded blade rosettes','Agave'],
 ['grasses','planting','Sun reed • cuticles','street garden',[50,170,112,148,160,148,137,193,96,232],'Graded drifts of flower spikes','Stipa'],
 ['surround','terrain','cedar','garden',[656,16,672,16,672,142,656,142],'Vertical boundary boards','battens'],
 ['ridges','terrain','meadow','street garden',[226,31,301,8,365,25,349,38,246,37],'Distant scrub silhouette above fence','ridges']
 ])
]
