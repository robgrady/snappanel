import {workshop} from './scene.js'
let scene,target
const can=document.querySelector('canvas'),paper=document.createElement('canvas')
paper.width=600;paper.height=416
const c=paper.getContext('2d')
window.prepare=data=>{scene=workshop(can,data.kit,data,point=>target=point)}
window.capture=step=>{
 const t=step.out?.88:step.overview?.18:step.spread?1:step.pin?.68:step.delta.some(Boolean) ? .48 : 1
 scene.show(step,t)
 c.fillStyle='#e9f0f2';c.fillRect(0,0,600,416)
 c.drawImage(can,0,0,600,416)
 if(step.pin){
  c.font='bold 17px Arial';c.fillStyle='#152e33';c.fillRect(12,12,230,32)
  c.fillStyle='#fff';c.fillText('WIRE SIDE    /    PIN 1  →',25,34)
 }
 if(target){
  for(const [stroke,w] of [['#fff',9],['#bd4418',5]]){
   c.strokeStyle=stroke;c.lineWidth=w
   c.beginPath();c.arc(target.x,target.y,18,0,Math.PI*2);c.stroke()
  }
 }
 return paper.toDataURL('image/jpeg',.88).split(',')[1]
}
