import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {face,monitor,svg} from './art.js'
import {rail} from './geometry.mjs'

// Local +Z points towards the pilot. The R3.7 scene rotates this group around X.
export function surroundModel(g,s,onload){
 const group=new T.Group()
 let disposed=false
 const materials=new Map()
 function add(x,y,z,w,h,d,color,r=0){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.63,metalness:.21}))
  const geom=r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)
  const o=new T.Mesh(geom,materials.get(color));o.position.set(x,-y,z);group.add(o);return o
 }
 function skin(p,art){
  const canvas=document.createElement('canvas'),scale=Math.min(5,2000/Math.max(p.w,p.h))
  canvas.width=Math.ceil(p.w*scale);canvas.height=Math.ceil(p.h*scale)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.4})
  const o=new T.Mesh(new T.PlaneGeometry(p.w,p.h),mat)
  o.position.set(p.x,-p.y,.18);o.userData.ref=p.ref;group.add(o)
  const img=new Image()
  img.onload=()=>{
   if(disposed)return
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
   tex.needsUpdate=true;onload()
  }
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(p.w,p.h,art))
 }
 for(const p of g.rails){
  add(p.x,p.y,-g.rear-rail/2,p.w,p.h,rail,0x7e969e,1)
  for(const z of [-g.rear-rail,-g.rear])
   add(p.x,p.y,z,p.w>p.h?p.w:5,p.h>p.w?p.h:5,.6,0x233842)
 }
 add(0,0,-s.depth/2,g.w,g.h,s.depth,0x141e26,4)
 skin({x:0,y:0,w:g.w,h:g.h},monitor(g))
 for(const p of g.pieces){
  const {x,y,w,h,d}=p
  add(x,y,-d/2,w,h,d,0x2c3a43,3).userData.ref=p.ref
  skin(p,face(p))
  if(p.type==='mfd')for(let j=-2;j<=2;j++)for(const sign of [-1,1]){
    add(x+j*29,y+sign*86,2.5,16,10,5,0x68767e,1.8).userData.ref=p.ref
    add(x+sign*85,y+j*29,2.5,10,16,5,0x68767e,1.8).userData.ref=p.ref
  }
  if(['flight','alt','speed','rwr'].includes(p.type))for(const cy of (p.type==='rwr'?[9]:[-49,49])){
    const r=p.type==='rwr'?32:43
    const rim=new T.Mesh(new T.TorusGeometry(r-1.7,2.5,10,72),new T.MeshStandardMaterial({color:0x151d22}))
    rim.position.set(x,-y-cy,2.2);rim.userData.ref=p.ref;group.add(rim)
  }
  if(['gear','hook'].includes(p.type)){
    add(x,y+9,15,9,9,30,0x8e989b,1)
    add(x,y+9,32,36,22,20,p.type==='gear'?0xe2dac6:0x20232a,6)
  }
  if(p.type==='guard')for(const i of [-23,23])add(x+i,y+9,8,5,50,16,0xffaf44,2)
  // The offset is reserved for individual standoffs, not a common drill pattern.
  if(g.rear>d+.1)for(const t of [-1,1]){
   const vertical=p.edge==='left'||p.edge==='right'
   const dx=vertical?(p.edge==='left'?1:-1)*(w/2-rail/2):t*(w/2-10)
   const dy=vertical?t*(h/2-10):(p.edge==='top'?1:-1)*(h/2-rail/2)
   add(x+dx,y+dy,-(g.rear+d)/2,8,8,g.rear-d,0x96a5ad)
  }
 }
 group.userData.dispose=()=>{
  disposed=true;group.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 }
 return group
}
