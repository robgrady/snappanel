import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
const $=id=>document.getElementById(id)
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
$('model').textContent=new TextDecoder().decode(unzlibSync(Uint8Array.from(atob($('model').textContent),c=>c.charCodeAt(0))))
const data=JSON.parse($('model').textContent)
import {station} from "../phantom/station.js"
const V=(...a)=>new T.Vector3(...a),stage=$("stage"),canvas=$("scene")
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,4,15000)
camera.up.set(0,0,1)
const orbit=new OrbitControls(camera,renderer.domElement)
orbit.minDistance=130
orbit.maxDistance=6200
orbit.zoomToCursor=true
const hemi=new T.HemisphereLight(0xf5fcff,0xd8e2e0,1.95)
hemi.position.set(0,0,1)
scene.add(hemi)
const key=new T.DirectionalLight(0xfff8eb,2.03)
key.position.set(1450,-950,2600)
key.target.position.set(0,-350,0)
scene.add(key,key.target)
key.castShadow=true
Object.assign(key.shadow.camera,{left:-2400,right:2400,top:2200,bottom:-2200,near:50,far:6000})
key.shadow.mapSize.set(1536,1536)
key.shadow.bias=-0.00018
key.shadow.normalBias=1.6
const rim=new T.DirectionalLight(0xdaf4ff,1.45)
rim.position.set(-650,1000,620)
scene.add(rim)
const ground=new T.Mesh(new T.PlaneGeometry(6800,6800),new T.ShadowMaterial({opacity:0.145}))
ground.receiveShadow=true
scene.add(ground)
const grid=new T.GridHelper(4600,46,0x708e97,0x809ba4)
grid.rotation.x=Math.PI/2
grid.material.transparent=true
grid.material.opacity=.128
grid.material.depthWrite=false
scene.add(grid)
const query=new URLSearchParams(location.search)
const frames=['pilot','wso'].map((seat,i)=>{
 const root=new T.Group();scene.add(root);root.name=seat
 const nodes={}
 const items=data.items.filter(p=>p.n!=='Spine_end'||(i?p.b[2]<0:p.b[2]>0))
 const unit=station(root,{...data,items,deck:i?data.wso:data.deck},Boolean(i),k=>nodes[k]??=document.createElement(['variant','cluster'].includes(k)?'select':'div'))
 if(i)for(const [k,g] of Object.entries(unit.rear.moving)){
  unit.parts.get('all|'+k).add(g)
 }
 return {...unit,root,seat}
})
document.title="PH-03 · Phantom tandem | SnapPanel"
const dock={}
for(const [rig,model] of Object.entries(data.docks)){
 const g=new T.Group();dock[rig]=g;scene.add(g)
 for(const {name,role,v,t} of model.items){
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setIndex(t);geom.computeVertexNormals()
  const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:({link:0xf7a231,tab:0xd37720,pin:0x9fafb5,shoe:0x394852,nut:0x243136})[role],metalness:.27,roughness:.5}))
  m.name=name;m.userData.role=role;m.receiveShadow=m.castShadow=true;g.add(m)
 }
}
let rig=query.get('rig')==='sf'?'sf':'mts',view='both',lift=0,detached=0,goal=0,opening=0,busy=false
const views=['p05','bench','both','top','side','pilot','wso','join','detail']
$('variant').value=query.get('variant')==='dmas'?'dmas':'dscg'
function state(){
 const pitch=data.docks[rig].pitch,d=pitch+detached*420
 const isM=rig==='mts',cut=view==='join',iso=view==='detail',floor=data.floor[rig].E2
 ground.position.z=floor;grid.position.z=floor+1
 ground.visible=grid.visible=!iso
 frames.forEach(({seat,root,parts,deck,configure,extension,select},i)=>{
  root.position.y=i?-d:0
  root.visible=!iso;configure(rig,true);select($('variant').value==='dmas')
  if(cut){
   deck.visible=extension.visible=false
   for(const [k,g] of parts)g.visible=g.visible&&k.includes('~base|')
  }else deck.visible=true
  for(const [k,g] of parts){
   if(k.endsWith('fixed'))continue
   const up=k.includes('lift'),s=k.slice(-1),sign=s==='R'?1:-1
   const axis=V(...(up?data.hinge:data.yaw));axis.x*=sign
   const f=($('crew').value==='both'||$('crew').value===seat)&&$('door').value===s?lift:0
   const a=Math.PI/2*Math.min(1,Math.max(0,up?f/.56:(f-.62)/.38))
   g.rotation.set(up?a:0,0,up?0:-sign*a)
   g.position.copy(axis).sub(axis.clone().applyQuaternion(g.quaternion))
  }
 })
 for(const [id,g] of Object.entries(dock)){
  g.visible=rig===id
  for(const m of g.children){
   const r=m.userData.role
   const up=Math.min(1,detached*2)
   m.position.y=isM&&r==='pin'?up*(m.name.startsWith('pilot')?-65:65):0
   m.position.z=up*(isM?(iso?0:92):({tab:100,link:100,shoe:-72,nut:154,pin:-165})[r])
   m.visible=iso||detached<.5
  }
 }
 const target=isM?-305:-400
 return {d,pitch,target,isM,cut,iso}
}
function draw(){renderer.render(scene,camera)}
function cameraView(v){
 view=views.includes(v)?v:'both'
 const {d,pitch,target,isM,iso}=state()
 const mid=((isM?1324:838)-d-251)/2,length=d+(isM?1575:1089)
 const table={
  p05:[[-141,60,340],[-143,621,279],405,348],bench:[[0,0-d,438],[0,610-d,404],1160,820],
  both:[[3400,mid-2520,2060],[0,mid,-98],length+950,3040],
  side:[[4250,mid,330],[0,mid,105],length+380,1750],
  top:[[0,mid-1,4350],[0,mid,0],2240,length+620],
  pilot:[[0,-90,709],[0,630,470],1280,1100],
  wso:[[0,-d-90,709],[0,610-d,432],1420,1240],
  join:[[1130,target-440,410],[0,target,-506],1840,1360],
  detail:[[965,target-460,126],[0,target,-500],1360,940]
 }
 const [eye,aim,w,h]=table[view]
 camera.position.set(...eye);orbit.target.set(...aim)
 camera.fov=2*Math.atan(Math.max(h,w/camera.aspect)/2/camera.position.distanceTo(orbit.target))*180/Math.PI
 camera.updateProjectionMatrix();orbit.update()
 for(const k of [...views,'mts','sf'])$(k).classList.toggle('on',k===rig||k===view)
 $('lift').disabled=['join','detail'].includes(view)
 $('cap').innerHTML='<small>PH–03 &nbsp; / &nbsp; '+(isM?'MTS':'SIMFAB')+' &nbsp; / &nbsp; '+$('variant').value.toUpperCase()+'</small><br>'+(iso?(isM?'Twin end plates':'Split tube saddles'):(detached?'Separated for review':pitch.toLocaleString('en-US')+' mm seat pitch'))
 $('note').textContent=({
  p05:'P05 · One-piece carrier and no-solder controls. Check stick clearance below the relocated pressure panel.',bench:'Rear R3 models · L8 and R7 are optional exchanges. Switch DSCG / DMAS to compare panel 03 and the keyer.',
  both:'Pilot forward · WSO aft. Drag to orbit and scroll to zoom. Choose Coupling to reveal the gold links.',
  side:'Model length '+length.toLocaleString('en-US')+' mm · both frames stand independently. Verify your own pedal and display clearances.',
  top:'Both side lanes remain outside the couplers. Check each entry sweep on the physical rigs.',
  pilot:'Pilot layout 03 · P05 left of the flight instruments. Component study. Unverified on hardware.',
  wso:'Rear seat · Check the monitor or pilot seat ahead of the WSO tower. Scope visibility depends on seated height.',
  join:isM?'Two 434 mm links with 78 mm square end plates replace the facing trim caps. Upper hardware hidden.':'Two 596 mm links join the proposed 50 mm cross tubes. Check floor access before assembly.',
  detail:(isM?'MTS · 8 mm thick end plates with four 9 mm holes per tab.':'SimFab · Lower shoe and upper jaw around each cross tube.')+' Select Separate for an exploded view.'
 })[view]
 $('solo').href='https://robgrady.github.io/snappanel/front/phantom/?seat='+(['pilot','p05'].includes(view)?'pilot':'wso')+'&rig='+rig+'&variant='+$('variant').value
 draw()
}
function animate(){
 if(busy)return
 busy=true
 let then=performance.now()
 function tick(now){
  const dt=Math.min(.15,(now-then)/1000);then=now
  function step(x,end){return x+Math.sign(end-x)*Math.min(Math.abs(x-end),dt*.8)}
  detached=step(detached,goal);lift=step(lift,opening)
  state();draw()
  if(detached!==goal||lift!==opening)requestAnimationFrame(tick)
  else{busy=false;cameraView(view)}
 }
 requestAnimationFrame(tick)
}
$('split').onchange=()=>{goal=+$('split').checked;animate()}
$('lift').onclick=()=>{opening=1-opening;$('lift').textContent=opening?'Close decks':'Open for entry';animate()}
for(const k of ['crew','door','variant'])$(k).onchange=()=>cameraView(view)
for(const k of views)$(k).onclick=()=>cameraView(k)
for(const k of ['mts','sf'])$(k).onclick=()=>{rig=k;cameraView(view)}
$('info').onclick=()=>$('notes').showModal()
function size(){
 camera.aspect=stage.clientWidth/stage.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.setSize(stage.clientWidth,stage.clientHeight,false);cameraView(view)
}
window.addEventListener('resize',size);orbit.addEventListener('change',draw)
size();cameraView(query.get('view'))
import {inspection} from '../phantom/r3/inspect.js'
inspection({canvas,camera,orbit,scene,stations:frames,render:draw,rig:()=>rig,
 reset:unit=>cameraView(unit.seat),restore:()=>cameraView(view),
 selectVariant:late=>{$('variant').value=late?'dmas':'dscg';state()}})
Promise.all(frames.flatMap(f=>f.promises)).then(()=>{draw();document.body.dataset.ready='yes'})
