// Use the same projection and clip plane as the hard-switch profile.
import {planar as original} from './optics.js'
export {boxProjection} from './optics.js'
export function planar(o,config,s){return original(o,{...config,smooth:true},s)}
