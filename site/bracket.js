import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js'
const $=k=>document.getElementById(k)
const steps=[
 ['Set the rear edge','Look at the right lower rail from outside the cockpit. Align the gold gauge with the rear edge of bare aluminum, excluding the end cap. Place the green plate immediately forward of the gauge.'],
 ['Check all four holes','Remove the gauge. The two rows should each center over a slot with 2 mm of rail visible above and below. Check access behind every hole. The exploded heads and washers show the proposed attachment. Try the plate by hand first.'],
 ['Join the elbow','Tape the smooth faces of D1 and D2 together. D1 TOP faces up. Put tube C against the long straight end. Align the edges and tape around the seam.'],
 ['Add the upright','Place the bottom of E level with D2 at the short rear end. Its pockets face the rig. Center F on the smooth outside face of E, both tops flush. Tape along the edges.'],
 ['Check the space','Have a helper support the entire assembly, then seat C in the recess on A. Leave the cable runs, HOTAS, desk and monitor in place. Check for contact, record the tightest gap and remove the mockup.']
]
let idx=0,wide=true,span,parts={},frame,hardware,renderer,camera,scene,controls
function resize(){
 if(!renderer||!span)return
 const w=$('viewport').clientWidth,h=$('viewport').clientHeight
 renderer.setSize(w,h,false)
 const size=Math.max(span[1],span[0]*h/w)/2
 Object.assign(camera,{left:-size*w/h,right:size*w/h,top:size,bottom:-size})
 camera.updateProjectionMatrix()
 draw()
}
function draw(){renderer.render(scene,camera)}
function init(){
 scene=new T.Scene()
 renderer=new T.WebGLRenderer({canvas:$('model'),antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(2.5,devicePixelRatio))
 camera=new T.OrthographicCamera(-1,1,1,-1,.1,5000)
 camera.up.set(0,0,1)
 controls=new OrbitControls(camera,renderer.domElement)
 controls.minZoom=.55;controls.maxZoom=5
 controls.addEventListener('change',draw)
 const sky=new T.HemisphereLight(0xffffff,0xc1d2e6,1.50)
 sky.position.set(0,0,1);scene.add(sky)
 for(const [x,y,z,i] of [[2,-1,3,2.05],[-1,2,2,.72]]){
   const key=new T.DirectionalLight(0xfffbef,i)
   key.position.set(x,y,z);scene.add(key)
 }
 frame=new T.Group();hardware=new T.Group()
 scene.add(frame,hardware)
 function solid(g,c,p=scene,edge=true){
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness:.09,roughness:.75}))
   p.add(m)
   if(edge)m.add(new T.LineSegments(new T.EdgesGeometry(g,35),new T.LineBasicMaterial({color:0x092e35,transparent:true,opacity:.45})))
   return m
 }
 const box=(x,y,z,w,h,d,c)=>solid(new T.BoxGeometry(w,h,d),c,frame).position.set(x,y,z)
 // Shortened 80 mm square profile. Slot mouths only, no claim about internal geometry.
 const black=0x23313e,grey=0x475761
 box(-42.5,50,-2.5,75,300,75,black)
 for(const [a,b] of [[-32,16],[0,32],[32,16]]){
   box(-2.5,50,a,5,300,b,grey)
   box(-40+a,50,37.5,b,300,5,grey)
 }
 box(-40,-102,0,80,4,80,0x141e27)
 for(const y of [-56,56])for(const z of [-20,20]){
   for(const [x,r,l,n,col] of [[42,8,2,48,0x9bacb5],[47,7,8,6,0xf1ac42],[32,4,18,32,0xa5b7bf]]){
     const m=solid(new T.CylinderGeometry(r,r,l,n),col,hardware)
     m.rotation.z=Math.PI/2;m.position.set(x,y,z)
   }
   const guide=new T.BufferGeometry().setFromPoints([new T.Vector3(10,y,z),new T.Vector3(23,y,z)])
   hardware.add(new T.Line(guide,new T.LineBasicMaterial({color:0x90600f})))
 }
 const loader=new STLLoader()
 const defs={A:['A-Rail-plate',0x0d9982],B:['B-Setback',0xffb340],W:['C-Wide',0xf2a53c],S:['C-Standard',0xf2a53c],D1:['D1-Top',0x378bb1],D2:['D2-Base',0x325775],E:['E-Upright',0x0b8d80],F:['F-Flange',0xf2a53c]}
 return Promise.all(Object.entries(defs).map(async([k,[file,c]])=>{
   const g=await loader.loadAsync('./bracket/'+file+'.stl')
   parts[k]=solid(g,c)
   if(['A','B','D1','D2','E','F'].includes(k)){
     const p=g.attributes.position, colors=[]
     const h={A:[9.4,7.8],B:[4.4],D1:[1.8],D2:[1.8],E:[1.8],F:[7.4]}[k]
     for(let i=0;i<p.count;i++){
       const dark=h.some(z=>Math.abs(z-p.getZ(i))<.01)
       const m=dark?.12:1
       colors.push(m,m,m)
     }
     g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     parts[k].material.vertexColors=true
   }
   parts[k].visible=false
 })).then(()=>{window.addEventListener('resize',resize);show(0);$('viewport').dataset.ready='yes'})
}
function show(n){
 idx=n
 const q=wide?271.5:186.5
 $('title').textContent=steps[n][0]
 $('body').textContent=steps[n][1]
 $('dim').textContent=['22 mm setback  ·  Rear at left','112 mm × 40 mm hole centers  ·  Ø9 mm','Print one C tube  ·  '+(wide?'126.6 mm':'41.6 mm')+' long','E is 193.5 mm tall  ·  F is 8 mm thick',(q+38)+' mm outboard  ·  Upright center 82 mm aft of rail'][n]
 $('previous').disabled=!n
 $('next').textContent=n===4?'Start again':'Next step →'
 document.querySelectorAll('[data-step]').forEach((e,i)=>e.setAttribute('aria-pressed',String(n===i)))
 if(!parts.A||!$('viewport').dataset.ready&&Object.keys(parts).length!==8)return
 for(const m of Object.values(parts)){m.visible=false;m.rotation.set(0,0,0)}
 frame.visible=n<2||n===4;hardware.visible=n===1
 const v=(k,x,y,z,face=false)=>{
   const m=parts[k];m.visible=true;m.position.set(x,y,z)
   if(face)m.rotateOnAxis(new T.Vector3(1,1,1).normalize(),2*Math.PI/3)
   return m
 }
 if(frame.visible)v('A',0,0,0,true)
 if(!n)v('B',0,-89,0,true)
 const a=n===2?44:0,b=n===3?55:0
 if(n>=2){
   v(wide?'W':'S',8.4-a,0,0,true)
   v('D1',q-53.25,-61,a)
   v('D2',q-53.25,-61,-a).rotation.x=Math.PI
   if(n>=3){
     v('E',q+30,-182-b,66.75).rotation.y=-Math.PI/2
     v('F',q+30+b*1.4,-182-b,91.5,true)
   }
 }
 const [pos,target,s]=[
 [[1,-.18,.25],[-20,6,0],[345,145]],
 [[1,.55,.48],[-10,0,0],[324,208]],
 [[.53,-1,.71],[q/2-4,-64,0],[470,365]],
 [[1,.8,.75],[q/2,-116,52],[615,495]],
 [[1,-.69,.86],[104,-29,40],[560,502]]
 ][n]
 span=s;controls.target.set(...target)
 camera.position.copy(controls.target).add(new T.Vector3(...pos).multiplyScalar(900))
 camera.zoom=1;controls.update()
 if(n>=2){
   camera.updateMatrixWorld()
   scene.updateMatrixWorld()
   const bbox=new T.Box3(),pt=new T.Vector3()
   scene.traverseVisible(obj=>{
     if(!obj.isMesh)return
     const verts=obj.geometry.attributes.position
     for(let i=0;i<verts.count;i++)bbox.expandByPoint(pt.fromBufferAttribute(verts,i).applyMatrix4(obj.matrixWorld).applyMatrix4(camera.matrixWorldInverse))
   })
   const center=bbox.getCenter(pt).applyMatrix4(camera.matrixWorld).sub(controls.target)
   controls.target.add(center);camera.position.add(center)
   const ext=bbox.getSize(new T.Vector3())
   span=[ext.x*1.15,ext.y*1.35]
   controls.update()
 }
 resize()
}
document.querySelectorAll('[data-step]').forEach((e,i)=>e.onclick=()=>show(i))
$('previous').onclick=()=>show(Math.max(idx-1,0))
$('next').onclick=()=>show((idx+1)%5)
$('reset').onclick=()=>show(idx)
$('desk').onchange=()=>{wide=$('desk').value==='wide';show(idx)}
if(new URLSearchParams(location.search).get('desk')==='standard'){wide=false;$('desk').value='standard'}
show(0)
function fallback(){ $('failed').hidden=false;$('model').hidden=true }
try{init().catch(fallback)}catch{fallback()}
