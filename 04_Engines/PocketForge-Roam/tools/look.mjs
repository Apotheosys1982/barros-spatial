if (!process.argv[1].endsWith(".refresh.mjs") && process.env.PF_NEW_ART_REVISION!=="yes") throw Error("Locked evidence. Run node tools/refresh-studies.mjs for a fresh set.")
import {open,save} from './browser.mjs'
let {p,b}=await open()
save('study/hero.jpg',await p.evaluate(()=>{lab.hide();return lab.shot()}));console.log(await p.evaluate(()=>lab.a.stats));await b.close()
