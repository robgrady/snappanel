import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
const $=id=>document.getElementById(id)
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
$('model').textContent=new TextDecoder().decode(unzlibSync(Uint8Array.from(atob($('model').textContent),c=>c.charCodeAt(0))))
const data=JSON.parse($('model').textContent)
const params=new URLSearchParams(location.search)
const wso=params.get('part')?params.get('part').startsWith('WS-'):params.get('seat')==='wso'
if(wso)$('bench').onclick=()=>location.href='https://robgrady.github.io/snappanel/front/wso/'
$('seat').value=wso?'wso':'pilot'
$('seat').onchange=()=>{
 const url=new URL(location.href);url.searchParams.delete('part')
 for(const [k,v] of Object.entries({seat:$('seat').value,rig,variant:$('variant').value,screen:raised?'raised':'stock',view:'pilot'}))url.searchParams.set(k,v)
 location.href=url
}
if(wso)data.deck=data.wso
const V=(...a)=>new T.Vector3(...a)
const stage=$('stage'),canvas=$('scene')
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
key.position.set(900,-550,1800)
key.target.position.set(0,350,0)
scene.add(key,key.target)
key.castShadow=true
Object.assign(key.shadow.camera,{left:-1280,right:1280,top:1320,bottom:-1320,near:300,far:4000})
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
const ao=new T.Mesh(new T.PlaneGeometry(2220,2870),new T.MeshBasicMaterial({
  map:texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,4,64,64,64)
    g.addColorStop(0,'#12283466');g.addColorStop(.63,'#12283424');g.addColorStop(1,'#12283400')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  }),transparent:true,depthWrite:false
}))
scene.add(ao)
import {texture,station} from './station.js'
const assembly=station(scene,data,wso,$)
const {parts,deck,packs,rear,head,extension,promises}=assembly
$('variant').onchange=()=>{assembly.select($('variant').value==='dmas');update();draw()}
let raised=new URLSearchParams(location.search).get('screen')!=='stock'
$('raise').onclick=()=>{raised=!raised;host('mts')}
let rig=new URLSearchParams(location.search).get('rig')==='sf'?'sf':'mts',view='pilot'
$('eye').oninput=()=>{
 const eye=Number($('eye').value)
 $('height').textContent=eye+' mm'
 cams.pilot[0][2]=eye;cams.sight[0][2]=eye
 pose(view==='sight'?'sight':'pilot')
}
const cams={
 panel:wso?[[0,65,472],[0,630,400],1130,842]:[[0,72,420],[0,630,397],1050,702],
 nav:[[143,170,296],[144,630,209],394,296],
 pilot:[[0,-90,709],[0,630,470],1280,1100],
 sight:[[0,-90,709],[0,630,727],660,395],
 wide:[[1290,-1230,1160],[0,435,165],2180,1860],
 rear:[[-1370,1690,690],[0,707,160],1850,1570],
 service:[[872,-568,732],[0,600,380],1500,1040]
}
if(wso)Object.assign(cams,rear.cams)
else{
 $('left').hidden=$('right').hidden=false
 Object.assign(cams,{left:[[-410,-230,950],[-463,196,123],600,861],right:[[410,-230,950],[463,196,123],600,861]})
}
function draw(){renderer.render(scene,camera)}
function host(v){
 rig=v
 $('raise').hidden=v==='sf';$('raise').classList.toggle('on',raised)
 assembly.configure(rig,raised)
 grid.position.z=ground.position.z=ao.position.z=data.floor[rig].E2
 for(const id of ['mts','sf'])$(id).classList.toggle('on',id===v)
 update();draw()
}
function update(){
 const dmas=$("variant").value==="dmas"
 if(wso){rear.update(view,rig,dmas);return}
 const screenZ=cams.pilot[0][2]+(432+54+227+52*Math.cos(.35)-4*Math.sin(.35)-cams.pilot[0][2])*1034/(720-17+52*Math.sin(.35)-4*Math.cos(.35))
 const gap=Math.round(673+(raised?115:0)-screenZ)
 $('reading').textContent=rig==='mts'&&['sight','pilot'].includes(view)?'Reticle centre '+Math.abs(gap)+' mm '+(gap>=0?'below':'above')+' screen top':''
 $('adjust').hidden=!['sight','pilot'].includes(view)
 $('caption').innerHTML='<small>F-4E &nbsp; / &nbsp; '+(rig==='sf'?'SIMFAB':'MTS • MAR 2025')+' &nbsp; / &nbsp; '+$(view).textContent.toUpperCase()+'</small><br>'+(dmas?'DMAS':'DSCG')+' &nbsp; · &nbsp; Pilot · R3'
 $('note').textContent=({panel:'Choose an instrument with a click or the component list. Drag to orbit. The kit link opens its individual layers.',left:'Pilot left console · Select Exchange to compare wall modules. Check reach at the throttle.',right:'Pilot right console · Select Exchange to compare the lighting controls.',nav:dmas?'DMAS · Course window and CMPTR NAV / APR selector. Placement is provisional. Switch to DSCG to compare.':'DSCG · Original navigation selector. Choose DMAS to compare the modified selector and course panel.',pilot:'Drag to orbit · Scroll to zoom. '+(rig==='sf'?'SimFab posts carry the shared beam. No screen assumed.':(raised?'Proposed 115 mm monitor rise · Select Screen +115 mm to see the original position.':'Original crossbar height · The sight is above the display at this eye point.')),sight:(rig==='mts'?(raised?'Proposed riser · Check VESA support and real eye height.':'Original position · Reticle is above the screen. Try Screen +115 mm.'):'SimFab · No display assumed. Static reticle at the proposed eye point.'),wide:'E2 entry frame study · Check knee clearance and HOTAS travel before building.',rear:rig==='mts'?'Outboard uprights carry the beam independently of the desk and monitor tower.':'Two inboard posts support the same continuous beam from the SimFab rails.',service:'Choose a cluster and pull toward the seat. Remove the projecting pedestal first where needed. Refit all to reset.'})[view]
}
function pose(v){
 view=cams[v]?v:'pilot'
 const [eye,aim,w,h]=cams[view]
 camera.position.set(...eye);orbit.target.set(...aim)
 camera.fov=2*Math.atan(Math.max(h,w/camera.aspect)/2/camera.position.distanceTo(orbit.target))*180/Math.PI
 camera.updateProjectionMatrix();orbit.update()
 for(const id in cams)$(id).classList.toggle('on',id===view)
 update();draw()
}
function resize(){
 camera.aspect=stage.clientWidth/stage.clientHeight
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(stage.clientWidth,stage.clientHeight,false)
 pose(view)
}
let token=0
function reset(){
 token++;if(wso)rear.stick.visible=true;packs.forEach((p,i)=>{p.visible=true;p.position.z=data.deck[i][5]});head.visible=true;head.position.set(0,0,0);draw()
}
function pull(){
 reset();pose('service')
 const i=+$('cluster').value,id=token,t=performance.now(),first=!wso&&i===1
 if(wso&&i===6)rear.stick.visible=false
 function frame(now){
  if(id!==token)return
  const u=Math.min(1,(now-t)/650)
  if(!wso&&i===1){head.position.y=u*21;head.position.z=u*165;head.visible=u<1}
  const v=Math.max(0,Math.min(1,(now-t-(first?660:0))/880))
  packs[i].position.z=data.deck[i][5]+165*v*v*(3-2*v)
  draw();if(v<1)requestAnimationFrame(frame)
  else $('note').textContent=(wso&&i===6?'Centre stick removed · ':'')+data.deck[i][0]+' · 165 mm illustrative travel. Support the cluster and unplug before removal. Drag to inspect the back.'
 }
 requestAnimationFrame(frame)
}
for(const id in cams)$(id).onclick=()=>{reset();pose(id)}
for(const id of ['mts','sf'])$(id).onclick=()=>host(id)
$('cluster').onchange=pull;$('pull').onclick=pull;$('reset').onclick=()=>{reset();update()}
$('tandem').onclick=()=>{
 const url=new URL('https://robgrady.github.io/snappanel/tandem/')
 url.searchParams.set('rig',rig);url.searchParams.set('variant',$('variant').value)
 location.href=url
}
$('info').onclick=()=>$('notes').showModal()
orbit.addEventListener('change',draw);window.addEventListener('resize',resize)
resize();host(rig);pose(new URLSearchParams(location.search).get('view'))
import {inspection} from './r3/inspect.js'
inspection({canvas,camera,orbit,scene,stations:[assembly],render:draw,rig:()=>rig,
 reset:()=>{reset();pose('panel')},restore:()=>pose('panel'),
 selectVariant:late=>{assembly.select(late);update()}})
Promise.all(promises).then(()=>{draw();document.body.dataset.ready='yes'})
