import {workshop} from './scene.js'
const canvas=document.querySelector('canvas')
let scene
window.prepare=data=>{
 scene=workshop(canvas,data.kit,data,p=>canvas.dataset.point=p?[p.x,p.y].join(','):'')
}
window.draw=s=>{
 const t=s.out ? .88 : s.overview ? .18 : s.spread ? 1 : s.pin ? .68 : s.delta.some(Boolean) ? .48 : 1
 scene.show(s,t)
}
