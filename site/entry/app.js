import * as T from 'three'
import {assembly} from '../gauges/assembly.js'
import {makePanel} from '../front-lab/panel.js'
import {makePath} from './walk.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id)
const q=new URLSearchParams(location.search)
const choice=(key,choices)=>choices.includes(q.get(key))?q.get(key):choices[0]
let rig=choice('rig',['mts','sf']),side=choice('side',['R','L','both']),view=choice('view',['entry','frame','rig','side','top','joint','pilot','front'])
const front=choice('front',['original','ph','std','des'])
let base=choice('base',['E2','E1'])
let u=Math.min(1,Math.max(0,Number(q.get('p'))||0)),dir=1,playing=false,last=0
$('big').checked=q.get('desk')==='big'
$('info').onclick=()=>$('notes').showModal()
const data=JSON.parse($('model').textContent)
const V=(...a)=>new T.Vector3(...a)
const stage=$('stage'),canvas=$('scene')
if(!canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false})){
  $('fault').hidden=false
  $('phase').textContent='3D unavailable'
  throw new Error('WebGL 2 required')
}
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
    if(front!=='original'&&d.g==='front'&&d.t)continue
    const key=d.r+(d.ed||d.lower?'~'+(d.ed||'all')+'~'+(d.lower?'base':'body'):'')+'|'+(d.g==='hot'||d.g==='lift'?d.g+d.s:'fixed')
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
if(front!=='original'){
  const fascia=front==='des'?assembly(data.front,true):makePanel(data.front,front,true)
  fascia.root.rotation.x=Math.PI/2
  fascia.root.position.set(0,716,350)
  parent('all|fixed').add(fascia.root)
  fascia.ready.then(()=>{draw();document.body.dataset.front=front})
  $('chooseFront').value=front
}
$('chooseFront').onchange=()=>{
  const url=new URL(location.href)
  url.searchParams.set('front',$('chooseFront').value)
  url.searchParams.set('view','front')
  location.href=url
}
function active(s){return side==='both'||s===side}
const paths=['L','R'].map(s=>makePath(scene,data.shoe,s))
const groundZ=()=>data.floor[rig][base]
const baseView=()=>view==='frame'
function chooseHost(){
  for(const [k,g] of parts){
    const [host,ed,level]=k.split('|')[0].split('~')
    g.visible=(host==='all'||host===rig||(rig==='mts'&&host===($('big').checked?'large':'small')))
      && (!ed||ed==='all'||ed===base) && (!baseView()||level==='base')
  }
  const z=groundZ()
  grid.position.set(0,480,z+1)
  ao.position.set(0,rig==='mts'?495:260,z+2)
  ao.scale.set(1,rig==='mts'?1:.64,1)
  ground.position.z=z
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
let lift=0,turn=0
function pose(){
  const opening=Math.min(1,u/.65)
  lift=smooth(opening/.56)*90
  turn=smooth((opening-.62)/.38)*90
  const walk=smooth((u-.70)/.30)
  for(const path of paths)path.update(active(path.s),walk,groundZ(),rig,base==='E1')
  for(const [k,g] of parts){
    if(k.endsWith('fixed'))continue
    const rising=k.includes('lift'),s=k.slice(-1),sign=s==='R'?1:-1
    const axis=V(...(rising?data.hinge:data.yaw))
    axis.x*=sign
    const a=active(s)?Math.PI/180:0
    g.rotation.set(rising?a*lift:0,0,rising?0:-sign*a*turn)
    g.position.copy(axis).sub(axis.clone().applyQuaternion(g.quaternion))
    g.updateMatrixWorld()
  }
}

// The marks below are projections for comparing hardware, never a body model.
const guides=[]
function guide(s){
  const sign=s==='R'?1:-1
  const strip=new T.Group(),low=new T.Group()
  const area=(parent,a,b,z,col,opacity)=>{
    const mat=new T.MeshBasicMaterial({color:col,transparent:true,opacity,side:T.DoubleSide,depthWrite:false})
    const m=new T.Mesh(new T.PlaneGeometry(424,b-a),mat)
    m.position.set(462*sign,(a+b)/2,z);parent.add(m)
    const corners=[V(sign*250,a,z),V(sign*674,a,z),V(sign*674,b,z),V(sign*250,b,z)]
    const line=new T.LineLoop(new T.BufferGeometry().setFromPoints(corners),new T.LineBasicMaterial({color:col}))
    parent.add(line)
  }
  area(strip,115,493,-235,0x008879,.17)
  area(low,432.5,493,-291,0xda7828,.47)
  const arrow=(a,b,z,x,col,root)=>{
    const pts=[V(x,a,z),V(x,b,z)]
    for(const [y,k] of [[a,1],[b,-1]]){
      for(const offset of [-15,15])pts.push(V(x,y,z),V(x,y+k*26,z+offset))
      pts.push(V(x,y,z-26),V(x,y,z+26))
    }
    const lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:col}))
    root.add(lines)
  }
  arrow(115,493,-84,sign*663,0x036961,strip)
  arrow(115,432.5,-284,sign*663,0xb76213,low)
  const path=new T.Group()
  for(const raise of [true,false]){
    const points=[]
    for(let i=0;i<=90;i++){
      const angle=i*Math.PI/180
      points.push(raise?V(sign*590,data.hinge[1]+760*Math.cos(angle),44+760*Math.sin(angle)):
        V(sign*(368+272*Math.sin(angle)),40+272*Math.cos(angle),123))
    }
    const line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineDashedMaterial({
      color:raise?0x078782:0xc27b16,dashSize:15,gapSize:10,transparent:true,opacity:.88
    }))
    line.computeLineDistances()
    path.add(line)
  }
  scene.add(strip,low,path)
  guides.push({s,strip,low,path})
}
guide('L');guide('R')
const overlay=$('overlay')
const ns='http://www.w3.org/2000/svg'
const svg=document.createElementNS(ns,'svg')
svg.setAttribute('width','100%');svg.setAttribute('height','100%')
overlay.appendChild(svg)
const labels=Array.from({length:5},()=>{
  const node=document.createElement('span')
  node.className='badge'
  const line=document.createElementNS(ns,'path'),pin=document.createElementNS(ns,'circle')
  line.setAttribute('fill','none');line.setAttribute('stroke-width','1.6')
  pin.setAttribute('r','4');pin.setAttribute('stroke','#fff');pin.setAttribute('stroke-width','1.6')
  svg.append(line,pin);overlay.append(node)
  return {node,line,pin}
})
function anchors(){
  const w=stage.clientWidth,h=stage.clientHeight
  const tiny=w<570
  const used=[]
  for(const {node,line,pin} of labels){node.hidden=true;line.style.display=pin.style.display='none'}
  if(!$('labels').checked)return
  function label(name,p,dx,dy,col){
    const point=p.clone().project(camera)
    const x=(point.x+1)*w/2,y=(1-point.y)*h/2
    if(Math.abs(point.x)>1||Math.abs(point.y)>1||Math.abs(point.z)>1)return
    const {node,line,pin}=labels[used.length]
    node.textContent=name
    node.style.setProperty('--c',col)
    node.hidden=false
    const hw=node.offsetWidth/2+7
    const xx=T.MathUtils.clamp(x+dx*(tiny?.55:1),hw,w-hw)
    let yy=T.MathUtils.clamp(y+dy*(tiny?.75:1),80,h-74)
    const collides=pos=>used.some(([a,b,c])=>Math.abs(a-xx)<hw+c&&Math.abs(b-pos)<32)
    if(collides(yy))yy=[yy-36,yy+36,yy-72,yy+72,yy-108,yy+108].find(p=>p>73&&p<h-66&&!collides(p))||yy
    node.style.left=xx+'px';node.style.top=yy+'px'
    used.push([xx,yy,hw])
    line.style.display=pin.style.display=''
    line.setAttribute('d','M'+x+' '+y+' L'+xx+' '+yy)
    line.setAttribute('stroke',col)
    pin.setAttribute('cx',x);pin.setAttribute('cy',y);pin.setAttribute('fill',col)
  }
  const teal='#087974',amber='#b76810',navy='#486373'
  const s=side==='L'?'L':'R',sign=s==='R'?1:-1
  const point=(g,x,y,z)=>parts.get('all|'+g+s).localToWorld(V(sign*x,y,z))
  const flip=view==='top'?-sign:sign
  const hot=point('hot',411,184,121),beam=point('lift',586,108,40)
  if(view==='front'){
    if(front==='des')label('PH-X2B · ALT + VVI',V(-203,705,418),-80,-75,teal)
    if(front!=='original')label(front!=='std'?'RW-01 · PH-X4':'RW-01 · F3',V(front!=='std'?161:93,front!=='std'?711:697,front!=='std'?303:181),87,88,teal)
    return
  }
  if(view==='entry'||view==='frame'){
    const z=groundZ(),old=base==='E1',frame=baseView()
    const marker=paths.find(p=>p.s===s).center()
    if(frame){
      if(old){
        label(rig==='mts'?'Side profile':'Side tube + tee',V(sign*(rig==='mts'?278:440),300,rig==='mts'?-490:-300),-154*sign,-90,'#aa422c')
      }else{
        label(rig==='mts'?'Inboard profiles':'Inboard tubes',V(sign*(rig==='mts'?110:130),242,rig==='mts'?-485:-468),-148*sign,-78,'#16658a')
      }
      if(!tiny)label(old?'Forward support':'Front crossmember',V(sign*485,old?520:650,z+54),116*sign,-57,navy)
    }else if(u<.39){
      label('Deck + beam',beam,-136*sign,-73,teal)
    }else if(u<.69){
      label(s==='L'?'Throttle tray':'Stick tray',hot,129*sign,-80,amber)
    }else{
      label('Parked HOTAS',hot,-125*sign,-95,amber)
    }
    if(u<.995)label('Shoe gauge',V(marker,300,z+62),116*sign,-61,navy)
    else label(old?'Blocked here':'At seat edge',V(marker,300,z+64),109*sign,-86,old?'#ad4b2c':teal)
    if(!frame&&!tiny&&u>=.67)label(old?'Old threshold':'360 mm test lane',V(sign*(old?(rig==='mts'?317:456):661),old?370:480,z+(old?75:4)),138*sign,-56,old?'#ad4b2c':teal)
    return
  }
  if(view==='joint'){
    label('Rear axle',V(sign*627,-214,44),-130*sign,80,teal)
    label('Upper swivel',V(sign*399,40,-68),140*sign,84,amber)
    label('Moving beam',point('lift',586,-81,47),-128*sign,-100,teal)
  }else{
    if(side==='both'&&view==='top'){
      label('Throttle',parts.get('all|hotL').localToWorld(V(-370,160,174)),-110,76,amber)
      label('Stick',hot,108,76,amber)
    }else{
      label(tiny?'Deck + beam':'Console + support beam',beam,-143*flip,-98,teal)
      label(s==='L'?'Throttle tray':'Stick tray',hot,view==='top'?118*sign:120*flip,u<.4?-124:84,amber)
    }
    if(u>=.65&&view!=='pilot'){
      label('≈ 380 mm',V(sign*663,304,-84),85*flip,-73,teal)
      if(base==='E1'&&rig==='sf'&&view!=='top')label('≈ 320 mm low',V(sign*663,275,-284),132*flip,24,amber)
    }else if(!tiny&&view!=='pilot'){
      label('Fixed front saddle',V(sign*605,520,5),130*flip,55,navy)
    }
  }
}
let frozen=false
function draw(){
  if(frozen)return
  pose()
  for(const {s,strip,low,path} of guides){
    strip.visible=active(s)&&$('labels').checked&&u>=.65&&!['entry','frame','pilot','joint'].includes(view)
    low.visible=strip.visible&&rig==='sf'&&base==='E1'
    if(strip.visible)strip.children[0].visible=strip.children[1].visible=base==='E1'
    path.visible=active(s)&&$('labels').checked&&u<.65&&!['entry','frame','joint','pilot'].includes(view)
    path.children[0].visible=u<.364
    path.children[1].visible=u>=.364
  }
  renderer.render(scene,camera)
  anchors()
}
function framing(w,h){
  const sign=side==='L'?-1:1
  const mts=rig==='mts'
  const a=w/h
  // Direction from target, vertical field, and minimum width / height in mm.
  const before=!mts&&base==='E1'
  const targetX=side==='both'?0:sign*118
  const config={
    front:[[0,725,313],[0,-1,.23],76,1400,805],
    entry:[[targetX,310,before?155:32],[sign,.32,.39],28,mts?2320:2010,before?1880:2200],
    frame:[[side==='both'?0:sign*133,mts?493:321,groundZ()+82],[sign*.92,.20,1.08],26,side==='both'?2350:1920,side==='both'?2000:1810],
    rig:[[0,mts?390:260,mts?-42:before?127:-24],[1.18*sign,-.73,.67],31,mts?2340:2010,mts?2160:before?1700:2050],
    side:[[0,290,before?207:94],[sign,-.04,.17],16,2190,before?1600:1860],
    top:[[0,mts?470:260,55],[0,-.001,1],17,2110,mts?2150:1700],
    joint:[[sign*479,-60,18],[sign,-.12,-.20],27,860,700],
    pilot:[[sign*363,292,109],[-sign*340,-324,406],73,910,790]
  }[view]
  const [target,direction,fov,bw,bh]=config
  const distance=Math.max(bw/a,bh)/(2*Math.tan(fov*Math.PI/360))*(h<520?1.12:1)
  camera.aspect=a;camera.fov=view==='front'?2*Math.atan(Math.max(805,1350/a)/1390)*180/Math.PI:fov;camera.updateProjectionMatrix()
  orbit.maxDistance=Math.max(8400,distance*1.5)
  orbit.target.set(...target)
  camera.position.copy(orbit.target).addScaledVector(V(...direction).normalize(),view==='pilot'?610:view==='front'?690:distance)
  orbit.update()
}
function resize(){
  frozen=true
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65))
  renderer.setSize(stage.clientWidth,stage.clientHeight,false)
  framing(stage.clientWidth,stage.clientHeight)
  frozen=false
  draw()
}
function textUpdate(){
  const s=side==='R'?'Right':side==='L'?'Left':'Both sides'
  const name=rig==='sf'?'SimFab':'MONSTERTECH MTS'
  const old=base==='E1'
  $('phase').textContent=u>=1?(old?'Gauge stopped by the rail':'Gauge reaches the seat'):
    u>.7?(dir>0?'Floor test · moving in':'Floor test · moving out'):
    baseView()?'Lower frame only':u===0?'Flight position':u<.364?(dir>0?'Lift console + beam':'Lower console + beam'):
    u<.403?'Console upright':u<.65?(dir>0?'Swing HOTAS out':'Return HOTAS'):'Ready for floor test'
  $('subline').textContent=name+'   ·   '+s+'   ·   '+base
  $('alpha').textContent=Math.round(lift)+'°'
  $('beta').textContent=Math.round(turn)+'°'
  $('scrub').value=Math.round(u*1000)
  $('play').textContent=playing?'Ⅱ   Pause':(u>=1||dir===-1&&u>0?(baseView()?'◀   Reset gauge':'◀   Close for flight'):u===0?(baseView()?'▶   Test path':'▶   Open + test'):'▶   Continue')
}
function share(){
  if(location.protocol==='file:')return
  const args=new URLSearchParams({rig,side,view,base,front,p:String(+u.toFixed(3))})
  if($('big').checked)args.set('desk','big')
  history.replaceState(null,'','?'+args)
}
function configure(){
  const mts=rig==='mts'
  const old=base==='E1'
  $('feedback').href='https://robgrady.github.io/snappanel/roadmap/#test=SP-08&part=Floor%20entry%20'+base+'%20'+side+'&stage=Rig&rig='+(mts?'mts':'simfab')
  $('deskRow').hidden=!mts
  $('mount').textContent=old?(mts?'E1 · original side profiles and lower HOTAS bracket.':'E1 · side tube and transverse fittings across the approach.'):(mts?'Two full-length profiles under the seat. The lower HOTAS bracket moves aft.':'Twin tubes run beneath the seat. The front and rear supports span the ends.')
  $('result').textContent=old?'Bar in the way':'No bar across the lane'
  $('measure').classList.toggle('blocked',old)
  $('low').textContent=old?(mts?'The gauge meets the long base profile.':'The front fitting catches the toe before it reaches the side tube.'):'360 mm front to back, checked from the floor to 1,600 mm high. The shoe gauge is 300 × 120 × 110 mm.'
  $('device').textContent=side==='R'?'Stick tray':side==='L'?'Throttle tray':'HOTAS trays'
  for(const [attr,value] of Object.entries({rig,side,view,base})){
    for(const b of document.querySelectorAll('[data-'+attr+']'))b.setAttribute('aria-pressed',b.dataset[attr]===value)
  }
  chooseHost()
  resize()
  textUpdate()
  share()
}
let id
function stop(){
  playing=false;cancelAnimationFrame(id)
}
function frame(now){
  if(!playing)return
  u=T.MathUtils.clamp(u+(now-last)*dir/8200,0,1)
  if(baseView()&&u<.7)u=dir===1?.7:0
  last=now
  if(u===0&&dir===-1||u===1&&dir===1){stop();share()}
  draw();textUpdate()
  if(playing)id=requestAnimationFrame(frame)
}
$('play').onclick=()=>{
  if(playing){stop();share()}
  else{
    if(u===1)dir=-1
    if(u===0)dir=1
    playing=true;last=performance.now();id=requestAnimationFrame(frame)
  }
  textUpdate()
}
function seek(n){
  stop();dir=1;u=n/1000
  draw();textUpdate();share()
}
$('scrub').oninput=e=>seek(+e.target.value)
for(const b of document.querySelectorAll('[data-stop]'))b.onclick=()=>seek(+b.dataset.stop)
for(const b of document.querySelectorAll('[data-base]'))b.onclick=()=>{base=b.dataset.base;configure()}
for(const b of document.querySelectorAll('[data-rig]'))b.onclick=()=>{rig=b.dataset.rig;configure()}
for(const b of document.querySelectorAll('[data-side]'))b.onclick=()=>{side=b.dataset.side;configure()}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;configure()}
$('big').onchange=configure
$('labels').onchange=draw
orbit.addEventListener('change',draw)
orbit.addEventListener('start',()=>{
  for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed','false')
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();textUpdate();share()}})
new ResizeObserver(resize).observe(stage)
configure()
if(q.get('capture')==='1'&&location.protocol==='file:'){
  window.e1Frame=(host,s,v,p,w,h,opts={})=>{
    frozen=true;rig=host;side=s;view=v;u=p;base=opts.base||'E2'
    $('labels').checked=opts.guides!==false
    chooseHost()
    renderer.setPixelRatio(1)
    renderer.setSize(w,h,false)
    framing(w,h)
    if(opts.position){
      camera.position.set(...opts.position);orbit.target.set(...opts.target)
      camera.fov=opts.fov;camera.updateProjectionMatrix();orbit.update()
    }
    frozen=false;draw()
    const world=(group,xyz)=>{
      const a=V(...xyz)
      if(group)parts.get('all|'+group).localToWorld(a)
      a.project(camera)
      return [(a.x+1)*w/2,(1-a.y)*h/2]
    }
    return {canvas,lift,turn,world,ground:groundZ(),shoe:Math.abs(paths[0].center())}
  }
}
