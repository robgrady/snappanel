// E3 uses the R3.7 packed mesh format and the E2 cockpit materials and decals.
import * as T from 'three'
import {makePath} from '../entry/walk.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id)
const q=new URLSearchParams(location.search)
const choice=(key,choices)=>choices.includes(q.get(key))?q.get(key):choices[0]

let rig=choice('rig',['mts','sf']),side=choice('side',['R','L','both'])
let view=choice('view',['entry','frame','side','top','pivot','trays'])
$('openTrays').checked=q.has('open')?q.get('open')==='1':view==='trays'
$('print').onclick=()=>window.print()
let u=view==='trays'?0:Math.min(1,Math.max(0,Number(q.get('p'))||0)),dir=1,playing=false,last=0
$('big').checked=q.get('desk')==='big'
$('info').onclick=()=>$('notes').showModal()
const data=JSON.parse($('model').textContent)
const V=(...a)=>new T.Vector3(...a)
const stage=$('stage'),canvas=$('scene')
function hostNotes(){
  $('deskRow').hidden=rig!=='mts'
  $('host').textContent=rig==='mts'?'March 2025 study. Desk shifted 160 mm forward. Revised lower HOTAS brackets.':
    'Replacement tube cradle with raised seat supports. Confirm pedal and seat heights.'
  $('feedback').href='https://robgrady.github.io/snappanel/roadmap/#test=SP-08&build=E3&part=E3%20'+side+'&stage=Rig&rig='+(rig==='mts'?'mts':'simfab')
  for(const [attr,value] of Object.entries({rig,side,view})){
    for(const b of document.querySelectorAll('[data-'+attr+']'))b.setAttribute('aria-pressed',b.dataset[attr]===value)
  }
}
if(!canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false})){
  hostNotes()
  $('fault').hidden=false
  $('phase').textContent='3D unavailable'
  $('play').disabled=true
  $('scrub').disabled=true
  for(const b of document.querySelectorAll('main button,main input'))b.disabled=true
}
else launch()
function launch(){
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
function texture(w,h,paint){
  const cv=document.createElement('canvas')
  cv.width=w;cv.height=h
  const ctx=cv.getContext('2d')
  paint(ctx,w,h)
  const t=new T.CanvasTexture(cv)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
}
const ao=new T.Mesh(new T.PlaneGeometry(2220,2870),new T.MeshBasicMaterial({
  map:texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,4,64,64,64)
    g.addColorStop(0,'#12283466');g.addColorStop(.63,'#12283424');g.addColorStop(1,'#12283400')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  }),transparent:true,depthWrite:false
}))
scene.add(ao)
const parts=new Map()
function parent(key){
  if(!parts.has(key)){
    const group=new T.Group()
    group.name=key;parts.set(key,group);scene.add(group)
  }
  return parts.get(key)
}
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
function shape(d){
  const b=d.b
  let g
  if(Number.isInteger(b)){
    const [k,v,t]=data.mesh[b]
    g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bin(v)),x=>x/k),3))
    const indices=new Uint16Array(bin(t))
    g.translate(...d.d)
    if(d.inset){
      const pos=g.attributes.position
      for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)-Math.sign(pos.getX(i))*d.inset)
    }
    if(d.reverseY||d.n.startsWith('SF_')&&d.s==='L'){
      if(d.reverseY){g.scale(1,-1,1);g.translate(0,d.reverseY,0)}
      else g.scale(-1,1,1)
      for(let i=0;i<indices.length;i+=3){
        const x=indices[i];indices[i]=indices[i+1];indices[i+1]=x
      }
    }
    g.setIndex(new T.BufferAttribute(indices,1))
  }else{
    const [ax,x,y,z,w,h,l]=b
    if(ax==='box')g=new T.BoxGeometry(w,h,l)
    else{
      g=new T.CylinderGeometry(w,w,h,40)
      if(ax==='x')g.rotateZ(Math.PI/2)
      else if(ax==='z')g.rotateX(Math.PI/2)
    }
    g.translate(x,y,z)
    g.deleteAttribute('normal')
    g.deleteAttribute('uv')
  }
  const colors={Main_beam:'009595',Pivot_hub:'009595',Side_rail:'046968',Box_spine:'156569',Tray_stiffener:'eb9127',
    Tray_end:'e59935',Swing_root:'ec9a34',Stick_bezel:'c28131',Flush_trim:'c28131',Device_standoff:'b5762c',
    MT_Device_plate:'d78b3a',MT_Plate_arm:'cc822a',SimFab_carrier:'cc822a',Control_top:'975e2b',Yaw_base:'b07d3c'}
  const col=new T.Color('#'+(colors[d.n]||d.c))
  const c=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<c.length;i+=3)col.toArray(c,i)
  g.setAttribute('color',new T.BufferAttribute(c,3))
  return g
}
function decal(key,tex,w,h,x,y,z,horizontal=false){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}))
  if(!horizontal)mesh.rotation.x=Math.PI/2
  mesh.position.set(x,y,z)
  parent(key).add(mesh)
}
function screen(c,w,h,k){
  c.fillStyle='#08262b';c.fillRect(0,0,w,h)
  c.strokeStyle='#4fa69c';c.fillStyle='#8ce9c3';c.lineWidth=2.8
  c.font='600 21px monospace';c.textAlign='center'
  c.fillText(['NAV  1','HORIZON','SCOPE','SYSTEM'][k],128,26)
  c.translate(128,139)
  if(k===3){
    for(let i=0;i<5;i++){
      c.strokeRect(-92,i*32-82,184,14)
      c.fillRect(-92,i*32-82,95+61*Math.sin(i),14)
    }
    return
  }
  for(let r of [34,66,98]){
    c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke()
  }
  for(let i=0;i<36;i++){
    c.fillRect(-1,-99,2,i%3===0?12:5);c.rotate(Math.PI/18)
  }
  c.beginPath()
  if(k===2){
    c.moveTo(-84,-53);c.lineTo(0,14);c.lineTo(84,-53)
    for(const [x,y] of [[-36,-12],[18,-47],[49,-59],[14,18]])c.fillRect(x,y,8,7)
  }else if(k===1){
    c.rotate(-.21)
    for(let i=-2;i<=2;i++)c.fillRect(i?-28:-89,i*22,i?56:178,3)
  }else{
    c.moveTo(-55,79);c.lineTo(34,20);c.lineTo(-15,-18);c.lineTo(39,-67)
  }
  c.stroke()
}
function monitor(c,w,h){
  const gradient=c.createLinearGradient(0,0,0,h)
  gradient.addColorStop(0,'#163648');gradient.addColorStop(.51,'#78a5b4');gradient.addColorStop(.52,'#375565');gradient.addColorStop(1,'#102a36')
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
  for(let i=0;i<4;i++){
    c.fillStyle=['#638795','#446b7c','#335564','#233f50'][i]
    c.beginPath();c.moveTo(0,h)
    for(let x=0;x<=w;x+=4)c.lineTo(x,h*.51+34*i+20*Math.sin(x/60+i)+14*Math.sin(x/39+i*1.7)+6*Math.cos(x/12)+2*Math.cos(x/3))
    c.lineTo(w,h);c.fill()
  }
  c.fillStyle='#b5f7db';c.strokeStyle='#b5f7db';c.lineWidth=3;c.font='22px monospace'
  c.translate(w/2,h/2)
  for(let i=-3;i<=3;i++)for(let s of [-1,1])c.fillRect(28*s,i*45,s*(i?60:159),2)
  for(let i=-4;i<=4;i++){c.fillRect(i*40,-208,2,13);if(i%2===0)c.fillText(240+i*5,i*40-17,-218)}
  c.beginPath();c.arc(0,0,12,0,2*Math.PI);c.stroke();c.fillRect(-2,-29,4,17)
}
const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.74,metalness:.15})
function buildGeometry(){
  let mfd=0
  const batches=new Map()
  for(const d of data.items){

    const layer=d.lower?'base':d.layer||'body'
    const key=d.r+'|'+layer+'|'+(d.g==='hot'||d.g==='lift'?d.g+d.s:'fixed')
    if(!batches.has(key))batches.set(key,[])
    const g=shape(d)
    batches.get(key).push(g)
    if(['Glass','MFD_glass','UFC_glass','Radio_readout','Face'].includes(d.n)){
      g.computeBoundingBox()
      const {x,y,z}=g.boundingBox.getCenter(V())
      if(d.n==='Glass')decal(key,texture(1024,576,monitor),705,401,x,944,z)
      if(d.n==='MFD_glass')decal(key,texture(256,256,(...a)=>screen(...a,mfd++)),147,147,x,709,z)
      if(d.n==='UFC_glass')decal(key,texture(512,128,c=>{c.font='52px monospace';c.fillStyle='#92ffd9';c.fillText('  124.80   03',24,76)}),155,39,x,709,z)
      if(d.n==='Radio_readout')decal(key,texture(256,96,c=>{c.font='600 59px monospace';c.fillStyle='#9ae7bb';c.fillText(['124.80','256.10','112.30'][+d.t[2]-1],22,68)}),58,23,x,y,124.3,true)
      if(d.n==='Face')decal(key,texture(256,54,c=>{c.font='600 36px monospace';c.textAlign='center';c.fillStyle='#ecf1de';c.fillText(d.t,128,40)}),92,19,x,g.boundingBox.max.y-11,121.4,true)
    }
  }
  for(const [name,list] of batches){
    const obj=new T.Mesh(mergeGeometries(list),material)
    obj.castShadow=obj.receiveShadow=true
    parent(name).add(obj)
    for(const g of list)g.dispose()
  }
}
buildGeometry()
const paths=['L','R'].map(s=>makePath(scene,data.shoe,s))
const active=s=>side==='both'||s===side
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const groundZ=()=>data.floor[rig].E2
function visibility(){
  for(const [key,group] of parts){
    const [host,layer]=key.split('|')
    const compatible=host==='all'||host===rig||(rig==='mts'&&host===($('big').checked?'large':'small'))
    group.visible=compatible && (view!=='frame'||layer==='base') &&
      (layer!=='surface'||!$('openTrays').checked)
  }
  const z=groundZ()
  grid.position.set(0,480,z+1)
  ao.position.set(0,rig==='mts'?495:260,z+2)
  ao.scale.set(1,rig==='mts'?1:.64,1)
  ground.position.z=z
}
// Parked tray and saddle planes. The glyphs show the projection only in Side view.
const marks=['L','R'].map(side=>{
  const x=side==='L'?-665:665
  const pts=[V(x,115,-137),V(x,493,-137)]
  for(const [y,k] of [[115,1],[493,-1]]){
    pts.push(V(x,y,-163),V(x,y,-55))
    for(const z of [-13,13])pts.push(V(x,y,-137),V(x,y+23*k,-137+z))
  }
  const obj=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x064754}))
  const tag=new T.Sprite(new T.SpriteMaterial({map:texture(384,96,c=>{
    c.fillStyle='#064754';c.fillRect(0,0,384,96)
    c.fillStyle='white';c.font='bold 60px system-ui';c.textAlign='center'
    c.fillText('378 mm',192,68)
  })}))
  tag.scale.set(193,48,1)
  tag.position.set(x,304,-137)
  obj.add(tag)
  scene.add(obj)
  return {side,obj}
})
let frozen=true
function draw(){
  if(frozen)return
  const lift=smooth(u/.364)*90
  const turn=smooth((u-.403)/.247)*90
  for(const [key,group] of parts){
    if(key.endsWith('fixed'))continue
    const rising=key.includes('lift'),s=key.slice(-1),sign=s==='R'?1:-1
    const axis=V(...(rising?data.hinge:data.yaw))
    axis.x*=sign
    const a=active(s)?Math.PI/180:0
    group.rotation.set(rising?a*lift:0,0,rising?0:-sign*a*turn)
    group.position.copy(axis).sub(axis.clone().applyQuaternion(group.quaternion))
  }
  for(const path of paths)path.update(active(path.s),smooth((u-.7)/.3),groundZ(),rig,false)
  for(const m of marks)m.obj.visible=view==='side'&&m.side===(side==='L'?'L':'R')&&u>=.65
  renderer.render(scene,camera)
  const phase=u===0?'Flight position':u<.364?'Console and beam':u<.403?'Console upright':
    u<.65?'Level HOTAS swing':u<=.7?'Parked · 378 mm span':u<1?'Floor gauge':'Gauge at seat edge'
  const label=rig==='sf'?'SimFab':'MTS'
  if($('phase').textContent!==phase)$('phase').textContent=phase
  $('detail').textContent=label+' · '+(side==='both'?'Both':side==='R'?'Right':'Left')+
    ' · Lift '+Math.round(lift)+'° · Swing '+Math.round(turn)+'°'
  $('scrub').value=Math.round(u*1000)
  $('play').textContent=playing?'Ⅱ  Pause':u>=1||dir===-1&&u>0?'◀  Close':u===0?'▶  Open + test':'▶  Continue'
}

function resize(){
  frozen=true
  const w=stage.clientWidth,h=stage.clientHeight
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65))
  renderer.setSize(w,h,false)
  const s=side==='L'?-1:1, mts=rig==='mts', both=side==='both'
  // Presets in CAD coordinates. Trays and pivot focus the selected side, right if both.
  const [target,direction,fov,bw,bh]={
    entry:[[both?0:s*65,mts?390:235,35],[s*1.16,-.79,.78],29,mts?2310:2060,mts?2250:2020],
    side:[[0,300,70],[s,.09,.14],18,2110,1850],
    top:[[0,mts?435:225,55],[0,-.001,1],17,2020,mts?2190:1850],
    pivot:[[s*508,-114,10],[s,-.24,-.27],27,715,560],
    trays:[[s*469,208,66],[s*.12,-.58,1],24,630,980],
    frame:[[0,mts?494:279,groundZ()+85],[s*.98,.16,1.26],26,mts?2290:2010,1700]
  }[view]
  camera.aspect=w/h
  camera.fov=fov
  camera.updateProjectionMatrix()
  const distance=Math.max(bw/camera.aspect,bh)/(2*Math.tan(fov*Math.PI/360))*(h<520?1.1:1)
  orbit.maxDistance=Math.max(8100,distance*1.6)
  orbit.target.set(...target)
  camera.position.copy(orbit.target).addScaledVector(V(...direction).normalize(),distance)
  orbit.update()
  frozen=false
  draw()
}
function share(){
  if(location.protocol==='file:')return
  const args=new URLSearchParams({rig,side,view,p:String(+u.toFixed(3)),open:$('openTrays').checked?'1':'0'})
  if($('big').checked)args.set('desk','big')
  history.replaceState(null,'','?'+args)
}
function configure(){
  hostNotes()
  $('openTrays').disabled=view==='frame'
  visibility()
  resize()
  share()
}
let id
function stop(){playing=false;cancelAnimationFrame(id)}
function frame(now){
  if(!playing)return
  u=T.MathUtils.clamp(u+(now-last)*dir/7800,0,1)
  last=now
  if(u===0&&dir===-1||u===1&&dir===1){stop();share()}
  draw()
  if(playing)id=requestAnimationFrame(frame)
}
function follow(){
  if(view==='trays'){view='entry';configure()}
}
$('play').onclick=()=>{
  if(playing){stop();share()}
  else{
    follow()
    if(u===1)dir=-1
    if(u===0)dir=1
    playing=true;last=performance.now();id=requestAnimationFrame(frame)
  }
  draw()
}
function seek(n){
  stop();dir=1;u=n/1000
  if(n>0)follow()
  draw();share()
}
$('scrub').oninput=e=>seek(+e.target.value)
for(const b of document.querySelectorAll('[data-stop]'))b.onclick=()=>seek(+b.dataset.stop)
for(const b of document.querySelectorAll('[data-rig]'))b.onclick=()=>{rig=b.dataset.rig;configure()}
for(const b of document.querySelectorAll('[data-side]'))b.onclick=()=>{side=b.dataset.side;configure()}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
  view=b.dataset.view
  if(view==='trays'){stop();dir=1;u=0;$('openTrays').checked=true}
  configure()
}
$('big').onchange=configure
$('openTrays').onchange=()=>{visibility();draw();share()}
orbit.addEventListener('change',draw)
orbit.addEventListener('start',()=>{
  for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed','false')
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();draw();share()}})
new ResizeObserver(resize).observe(stage)
configure()
}
