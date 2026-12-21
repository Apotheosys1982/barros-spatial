if (!process.argv[1].endsWith(".refresh.mjs") && process.env.PF_NEW_ART_REVISION!=="yes") throw Error("Locked evidence. Run node tools/refresh-studies.mjs for a fresh set.")
import {open,save} from './browser.mjs'
let {p,b}=await open()
save('study/west.jpg',await p.evaluate(()=>{
 lab.hide();let {a}=lab,m=a.map
 m.objects.find(o=>o.asset==='oak').asset='mill';m.objects.find(o=>o.asset==='glasshouse').asset='dome'
 a.load(m,{light:'night',zoom:.91})
 return lab.shot({},[0,1.26,-1.6])
}));await b.close()
