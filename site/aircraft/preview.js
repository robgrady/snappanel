import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {STLLoader} from 'three/addons/loaders/STLLoader.js'
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {instance} from '../phantom/r3/shared.js'
import {placeP05} from '../phantom/p05-model.js'
import {openPart} from '../phantom/open/model.js'
import {instrument} from '../flight/model.js'
import {loadVDI} from '../vdi/model.js'
import {panelModel} from '../replica/view.js'

const V=(...v)=>new T.Vector3(...v)
let assemblies,upstream,geometry
async function file(url){
 const response=await fetch(url)
 if(!response.ok)throw Error('Unable to read '+url)
 return response
}
function bank(url){
 return new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.onload=resolve
   script.onerror=()=>{assemblies=null;reject(Error('Assembly data unavailable'))}
   script.src='../front/'+url
   document.head.append(script)
 })
}
// The OpenPhantom review embeds its pinned meshes and PCB artwork as inert JSON.
async function source(){
 const html=await (await file('../front/openphantom/')).text()
 const doc=new DOMParser().parseFromString(html,'text/html')
 return JSON.parse(doc.getElementById('data').textContent)
}
async function weapons(){
 const bytes=await (await file('p05.bin')).arrayBuffer()
 return JSON.parse(new TextDecoder().decode(gunzipSync(new Uint8Array(bytes))))
}
function cylinder(p,shape,color,point){
 const m=new T.Mesh(shape,new T.MeshStandardMaterial({color}))
 m.position.copy(point)
 p.add(m)
 return m
}
import {assembled} from '../b2/model.js'
async function make(p,ready,models){
 if(p.b2)return assembled(p.b2)
 if(p.flight)return instrument(p.id,'../flight/')
 if(p.r4){
   await (assemblies??=bank(models))
   return instance(p.id,ready)
 }
 if(p.replica?.key==='vdi')return loadVDI('../vdi/D1.bin')
 if(p.replica)return panelModel(p.replica,ready,false,true)
 if(p.op){
   const data=await (upstream??=source().catch(e=>{upstream=null;throw e}))
   return openPart(data.find(x=>x.key===p.id),ready)
 }
 const root=new T.Group()
 if(p.id==='P05'){
   const data=await (geometry??=weapons().catch(e=>{geometry=null;throw e}))
   placeP05(data,root,{
     disc:(g,x,y,z,r,d,c)=>cylinder(g,new T.CylinderGeometry(r,r,d,48).rotateX(Math.PI/2),c,V(x,y,z)),
     bar:(g,start,end,r,c)=>{
       const a=V(...start),b=V(...end)
       const bar=cylinder(g,new T.CylinderGeometry(r,r,a.distanceTo(b),24),c,a.clone().lerp(b,.5))
       bar.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
     }
   })
 }else{
   // Preview the exact face STL, including the raised legends.
   const g=await new STLLoader().loadAsync(p.stl)
   g.computeBoundingBox()
   const pos=g.attributes.position,colors=new Float32Array(pos.count*3)
   const dark=new T.Color(0x303a40),type=new T.Color(0xf8f1d9)
   for(let i=0;i<pos.count;i++)(pos.getZ(i)>g.boundingBox.max.z-.18?type:dark).toArray(colors,i*3)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   root.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true})))
 }
 return {root}
}
function dispose(root){
 root?.traverse(m=>{
   m.geometry?.dispose()
   if(m.material)for(const mat of [m.material].flat()){
     mat.map?.dispose()
     mat.dispose()
   }
 })
}

export function viewer(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10000)
 const orbit=new OrbitControls(camera,canvas)
 orbit.enablePan=false
 orbit.minZoom=.55
 orbit.maxZoom=6
 scene.add(new T.HemisphereLight(0xffffff,0xd8efff,1.48))
 for(const [x,y,z,k] of [[-110,175,210,2.15],[160,80,-220,2],[160,-130,40,1]]){
   const l=new T.DirectionalLight(0xfffbef,k)
   l.position.set(x,y,z)
   scene.add(l)
 }
 let model,revision=0,mode
 const draw=()=>renderer.render(scene,camera)
 orbit.addEventListener('change',draw)
 function pose(name){
   if(!model)return
   mode=name
   model.spread?.(name==='explode'?.85:0)
   const box=new T.Box3().setFromObject(model.root,true)
   const center=box.getCenter(V()),size=box.getSize(V())
   const dir={front:[0,0,1],rear:[0,0,-1],angle:[.42,.26,1],explode:[1,.5,.63]}[mode]
   camera.position.copy(center).addScaledVector(V(...dir).normalize(),2500)
   orbit.target.copy(center)
   camera.zoom=1
   camera.lookAt(center)
   camera.updateMatrixWorld()
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   // Project the extents into each view so the long consoles and deep stacks both fit.
   const bounds=box.applyMatrix4(camera.matrixWorldInverse).getSize(V())
   const s=Math.max(bounds.x*h/w,bounds.y,size.length()*.08,1)*.56
   Object.assign(camera,{left:-s*w/h,right:s*w/h,top:s,bottom:-s})
   camera.updateProjectionMatrix()
   orbit.update()
   draw()
 }
 new ResizeObserver(()=>pose(mode)).observe(canvas)
 function clear(){
   revision++
   if(model){scene.remove(model.root);dispose(model.root);model=null}
   delete canvas.dataset.id
 }
 async function show(p,models){
   clear()
   const current=revision,ready=[]
   const next=await make(p,ready,models)
   try{await Promise.all(ready)}catch(e){dispose(next.root);throw e}
   if(revision!==current){dispose(next.root);return}
   model=next
   scene.add(model.root)
   pose('front')
   canvas.dataset.id=p.id
   return !!model.spread
 }
 return {pose,clear,show}
}
