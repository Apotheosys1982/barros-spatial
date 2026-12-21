import {moduleFor} from './game.js'
import world from '../data/world.json'
import cover from '../art/refined.png'
window.game=moduleFor(document.body.appendChild(document.createElement('main')),world,{cover}).Initialize()
game.Activate()
