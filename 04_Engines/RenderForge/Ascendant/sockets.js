import * as T from 'three'
import {finishInk} from './surface.js'
// The turning rings line up with the 8 facets of each cast stem. Embedded below the lowest perimeter hit.
export function sockets(scene){
 const stone=finishInk('concrete',0xb5a596,9,6),band=finishInk('copper',0x807475,16,.25),rim=finishInk('bronze',0xd4b288,18,.12)
 for(let s of [-1,1]){
 for(let [y,h,top,base,m] of [[-10.68,11,2.041,2.94,stone],[-5.27,.22,2.055,2.055,band],[-5.13,.058,2.051,2.051,rim],[-4.98,.24,1.71,2.04,stone]]){
 const o=new T.Mesh(new T.CylinderGeometry(top,base,h,8),m)
 o.position.set(s*6,y,12);o.rotation.y=Math.PI/8;o.name='Pier socket';o.receiveShadow=o.castShadow=true;o.userData.noBake=true;scene.add(o)
 }
 }
}
