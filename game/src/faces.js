// The small portraits: who has which face, and the piece of the sheet it is on. Made by tools/blender/faces.py.
import SHEET from './faces.json'
import {NAMED} from './gfx/people.js'
import {WARDROBE} from './homes.js'
const POOL={f:['nisha','didi','aunt','lhamo','tara'],m:['rohan','porter','elder','youth','visitor','boatman','singh']}
export const figureOf=(id,suit)=>{const own=WARDROBE[id]?.[suit]?.[3]||NAMED[id];if(own&&SHEET.names.includes(own))return own;let h=0;for(const c of String(id))h=h*31+c.charCodeAt(0)>>>0;const p=POOL[h%3?'m':'f'];return p[h%p.length]}
export function faceStyle(id,suit){const i=SHEET.names.indexOf(figureOf(id,suit)),x=i%SHEET.cols,y=i/SHEET.cols|0;return 'background-image:url(faces.webp);background-size:'+SHEET.cols*100+'% '+SHEET.rows*100+'%;background-position:'+(x/(SHEET.cols-1)*100).toFixed(2)+'% '+(y/(SHEET.rows-1)*100).toFixed(2)+'%'}
export const face=(id,suit,cls='')=>'<i class="face '+cls+'" style="'+faceStyle(id,suit)+'"></i>'
