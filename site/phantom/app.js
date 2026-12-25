import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id)
const data=JSON.parse($('model').textContent)
import {rearStation} from './wso.js'
const wso=new URLSearchParams(location.search).get('seat')==='wso'
$('seat').value=wso?'wso':'pilot'
$('seat').onchange=()=>{
 const url=new URL(location.href)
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
  const col=new T.Color("#"+d.c).lerp(new T.Color(0x192027),d.g==="seat"?.15:.63)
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
function monitor(c,w,h){
  const gradient=c.createLinearGradient(0,0,0,h)
  gradient.addColorStop(0,'#163648');gradient.addColorStop(.19,'#bed8df');gradient.addColorStop(.21,'#375565');gradient.addColorStop(1,'#102a36')
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
  for(let i=0;i<4;i++){
    c.fillStyle=['#638795','#446b7c','#335564','#233f50'][i]
    c.beginPath();c.moveTo(0,h)
    for(let x=0;x<=w;x+=4)c.lineTo(x,h*.20+34*i+20*Math.sin(x/60+i)+14*Math.sin(x/39+i*1.7)+6*Math.cos(x/12)+2*Math.cos(x/3))
    c.lineTo(w,h);c.fill()
  }
}
const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.74,metalness:.15})
function buildGeometry(){
  let mfd=0
  const batches=new Map()
  for(const d of data.items){
    if(d.g==='front'&&d.t)continue
    if(wso&&((d.g==='lift'&&d.t&&!['Wing','M3','Stud','Face'].includes(d.n))||(d.t==='RI3'&&(/^(Grip|Boot)/.test(d.n)))))continue
    const screenPart=['Display','Glass','VESA','VESA_lip'].includes(d.n)
    const key=(screenPart?'screen':d.r)+(d.ed||d.lower?'~'+(d.ed||'all')+'~'+(d.lower?'base':'body'):'')+'|'+(d.g==='hot'||d.g==='lift'?d.g+d.s:'fixed')
    if(!batches.has(key))batches.set(key,[])
    const g=shape(d)
    batches.get(key).push(g)
    if(['Glass','MFD_glass','UFC_glass','Radio_readout','Face'].includes(d.n)){
      g.computeBoundingBox()
      const {x,y,z}=g.boundingBox.getCenter(V())
      if(d.n==='Glass')decal(key,texture(1024,576,monitor),705,401,x,944,z)
      if(d.n==='Radio_readout')decal(key,texture(256,96,c=>{c.font='600 59px monospace';c.fillStyle='#9ae7bb';c.fillText(['124.80','256.10','112.30'][+d.t[2]-1],22,68)}),58,23,x,y,124.3,true)
      if(!wso&&d.n==='Face')decal(key,texture(256,54,c=>{c.font='600 36px monospace';c.textAlign='center';c.fillStyle='#ecf1de';c.fillText(d.t,128,40)}),92,19,x,g.boundingBox.max.y-11,121.4,true)
    }
  }
  for(const [name,list] of batches){
    const obj=new T.Mesh(mergeGeometries(list),material)
    obj.castShadow=obj.receiveShadow=true
    parent(name).add(obj)
    for(const g of list)g.dispose()
  }
}
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
buildGeometry()
import {selector,course} from './dmas.js'
const standardNav=new T.Group(),modifiedNav=new T.Group(),coursePlate=new T.Group()
let dmas=new URLSearchParams(location.search).get('variant')==='dmas'
const deck=new T.Group()
deck.rotation.x=Math.PI/2
deck.position.set(0,630,432)
scene.add(deck)
const rubber=0x171b1d,steel=0x505858,black=0x0c1013,gun=0x303738,metal=0xa9a89e
function put(p,g,c,x,y,z){
 const m=new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.63,metalness:.18}))
 m.position.set(x,y,z);p.add(m);m.castShadow=!m.material.transparent;m.receiveShadow=true;return m
}
const box=(p,x,y,z,w,h,d,c,r=0)=>put(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)
const disc=(p,x,y,z,r,d,c)=>put(p,new T.CylinderGeometry(r,r,d,48).rotateX(Math.PI/2),c,x,y,z)
const ring=(p,x,y,z,r,d,c)=>put(p,new T.TorusGeometry(r,d,10,64),c,x,y,z)
function bar(p,a,b,r,c){
 const v=V(...a),u=V(...b),m=v.clone().lerp(u,.5)
 put(p,new T.CylinderGeometry(r,r,v.distanceTo(u),24),c,...m.toArray()).quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize())
}
const flat=(p,x,y,z,w,h,map)=>put(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.3,side:T.DoubleSide}),x,y,z)
function bolt(p,x,y,z){
 disc(p,x,y,z,4,2,black);disc(p,x,y,z+1,3,1,metal)
 box(p,x,y,z+1.6,5,.8,.3,black).rotation.z=Math.sin(x+y)
}
const promises=[]
function plate(p,id,x,y,crop=0){
 const f=data.faces[id],{w,controls}=f,h=f.h-crop,cx=x+w/2,cy=y-h/2
 const map=new T.TextureLoader().load('data:image/svg+xml;base64,'+f.img)
 promises.push(map.image?map.image.decode():new Promise((resolve,reject)=>{
   const check=()=>map.image?resolve():requestAnimationFrame(check);check()
 }))
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.repeat.y=h/f.h
 box(p,cx,cy,3,w,h,6,gun,2)
 flat(p,cx,cy,6.2,w,h,map)
 for(const c of controls){
  if(c.y<crop)continue
  const a=x+c.x,b=y-c.y+crop,r=c.w/2
  if(c.t==='dial'){
   ring(p,a,b,8,r*.94,2.1,black);ring(p,a,b,10,r*.89,.7,steel)
   const t=new T.MeshPhongMaterial({color:0xbedde6,transparent:true,opacity:.055,shininess:80})
   disc(p,a,b,9,r*.87,1,t)
  }else if(c.t==='screen'){
   for(const k of [-1,1]){
    box(p,a+k*(r+2),b,13,6,c.h+8,16,black,2)
    box(p,a,b+k*(c.h/2+2),13,c.w+8,6,16,black,2)
   }
   box(p,a,b+c.h/2+3,25,c.w+15,9,42,rubber,3)
   flat(p,a,b,7,c.w-6,c.h-6,texture(512,512,scope))
  }else if(['selector','dual','dark','redcap','light','bat'].includes(c.t)){
   const bat=c.t==='bat',light=c.t==='light'
   disc(p,a,b,8,r,3,bat?metal:black)
   if(light){disc(p,a,b,11,r*.8,4,new T.MeshBasicMaterial({color:({green:0x78edbb,red:0xe55f36,amber:0xffc258})[c.s]}));continue}
   if(bat){bar(p,[a,b,9],[a,b+7,26],2,metal);disc(p,a,b+7,26,3,4,steel);continue}
   disc(p,a,b,15,r*.9,14,c.t==='redcap'?0xba321f:black)
   if(c.t!=='redcap'){
    disc(p,a,b,22,r*.78,3,gun)
    box(p,a,b+r*.48,24,1.6,r*.72,1,0xf7f4db)
    for(let i=0;i<12;i++)disc(p,a+r*.86*Math.sin(i*Math.PI/6),b+r*.86*Math.cos(i*Math.PI/6),16,.8,10,gun)
   }
  }else if(['gear','handle'].includes(c.t)){
   bar(p,[a,b,8],[a,b-14,54],6,steel)
   if(c.t==='gear'){disc(p,a,b-14,55,18,14,metal);ring(p,a,b-14,61,14,5,black)}
   else box(p,a,b-14,54,48,16,19,0xebad36,5)
  }
 }
}
function scope(c,w,h){
 const g=c.createRadialGradient(255,254,8,254,254,315)
 g.addColorStop(0,'#1b543c');g.addColorStop(1,'#03120f')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.strokeStyle='#64df93';c.fillStyle='#a2ffb8';c.lineWidth=2;c.shadowColor='#51f491';c.shadowBlur=7
 c.beginPath();c.moveTo(68,56);c.lineTo(68,456);c.lineTo(444,456);c.lineTo(444,56)
 for(let i=0;i<21;i++){c.moveTo(68,56+i*20);c.lineTo(i%5?74:88,56+i*20);c.moveTo(444,56+i*20);c.lineTo(i%5?438:424,56+i*20)}
 c.moveTo(128,252);c.lineTo(228,252);c.lineTo(256,274);c.lineTo(284,252);c.lineTo(384,252);c.stroke()
 c.font='18px monospace';c.fillText('40',26,62);c.fillText('20',26,262)
 for(let i=0;i<60;i++)c.fillRect(92+Math.sin(i*141)*30+147+117*Math.cos(i*23),358+42*Math.sin(i*13)+18*Math.cos(i),12,1)
}
if(!wso){
// Return the skin at each end, and close the pedestal sides.
for(const [x,t,h,d,z] of [[-512,153,447,69,-42],[542,153,447,69,-42],[-276,-270,195,66,45],[285,-270,178,66,45]]){
 box(deck,x,t-h/2,z,7,h,d,gun,3)
}
for(const x of [-106,104])box(deck,x,-364,46,9,201,48,gun,3)
for(const x of [-198,195])box(deck,x,-271,60,170,10,16,steel)
box(deck,0,-260,60,196,10,16,steel)
}
const packs=data.deck.map(([name,l,t,w,h,z,plates],i)=>{
 const p=new T.Group();deck.add(p);p.position.z=z
 const x=l+w/2,y=t-h/2
 box(p,x,y,-3,w,h,6,0x424b4f,3)
 box(p,x,y,-26,w-26,h-26,40,rubber,5)
 box(p,x,y,-47,55,18,9,0x637573,2)
 for(let j=-3;j<=3;j++)box(p,x+j*7,y,-52,5,10,3,0xd57829)
 for(const args of plates){
  if(args[0]==='nav'){p.add(standardNav,modifiedNav);plate(standardNav,...args)}
  else plate(p,...args)
 }
 if(i===3&&!wso)p.add(coursePlate)
 if(i===0||i===2||i===3||i===5){
  for(let j=1;j<=5;j++)bolt(p,l+5,t-h*j/6,1)
  for(let j=1;j<=5;j++)bolt(p,l+w-5,t-h*j/6,1)
 }
 for(const a of [l+5,l+w-5])for(const b of [t-5,t-h+5])bolt(p,a,b,1)
 for(const b of [t-5,t-h+5])box(deck,x,b,z-13,w,10,14,gun)
 for(const a of [l+5,l+w-5])box(deck,a,y,z-13,10,h-20,14,gun)
 $('cluster').add(new Option(String(i+1).padStart(2,'0')+'  '+name,i))
 return p
})
let rear
if(wso)rear=rearStation({T,deck,packs,box,bar,disc,ring,flat,texture,bolt,dial,scope,black,gun,steel,rubber,metal,$})
// Use the same navigation envelope on both fits. Retain pilot display hardware.
box(modifiedNav,-198,-307.5,3,148,69,6,gun,2)
flat(modifiedNav,-198,-307.5,6.2,148,69,texture(1184,552,selector))
for(const x of [-267,-129])for(const y of [-278,-337])bolt(modifiedNav,x,y,8)
function dial(p,x,y,a){
 disc(p,x,y,9,13,5,black);disc(p,x,y,15,10,10,gun)
 const k=new T.Group();p.add(k);k.position.set(x,y,21);k.rotation.z=a
 box(k,0,0,0,6,25,6,rubber,2);box(k,0,8,3,1.6,8,.5,0xf1eddc)
}
dial(modifiedNav,-239,-309,-.26);dial(modifiedNav,-160,-309,.63)
box(coursePlate,-144,-235,3,70,98,6,gun,2)
flat(coursePlate,-144,-235,6.2,70,98,texture(560,784,course))
for(const x of [-162,-126]){
 disc(coursePlate,x,-230,9,6,5,metal)
 bar(coursePlate,[x,-230,10],[x,-230,28],2,steel)
 disc(coursePlate,x,-230,28,3,5,metal)
}
dial(coursePlate,-144,-265,.34)
for(const x of [-174,-114])for(const y of [-190,-280])bolt(coursePlate,x,y,8)
function variant(){
 $('variant').value=dmas?'dmas':'dscg'
 if(wso){rear.change(dmas);return}
 standardNav.visible=!dmas;modifiedNav.visible=coursePlate.visible=dmas
 $('cluster').options[3].text=dmas?'04  Landing, trim and course':'04  Landing and trim'
 $('cluster').options[6].text=dmas?'07  DMAS navigation and source':'07  Navigation and source'
}
variant()
$('variant').onchange=()=>{dmas=$('variant').value==='dmas';variant();update();draw()}
// Split collars close around the 56 mm deep forebeam. Four returns carry the perimeter.
for(const x of [-511,-105,105,493]){
 for(const z of [-137,-203])box(deck,x,-105,z,28,88,10,steel,2)
 for(const y of [-62,-148])box(deck,x,y,-170,28,10,56,steel)
 box(deck,x,-107,-76,16,16,112,gun)
}
box(deck,15,-107,-27,1062,14,14,gun)
const head=new T.Group()
if(!wso){
for(const x of [-108,108]){
 box(deck,x,-271,24,10,10,88,steel)
 box(deck,x,-190,-26,10,176,12,gun)
 box(deck,x,-266,62,20,18,12,steel)
}
for(const s of [-1,1]){
 const end=s<0?522:552
 box(deck,s*(end+101)/2,165,-39,end-101,22,188,rubber,9)
 box(deck,s*(end+101)/2,162,56,end-101,23,23,black,10)
 box(deck,s*end,126,-39,17,94,181,rubber,7)
 box(deck,s*end,122,54,18,101,24,black,8)
 box(deck,s*(end-5),49,-22,13,145,102,rubber,6)
 for(let j=0;j<4;j++)bolt(deck,s*(end-6),76-j*27,31)
 box(deck,s*106,174,-37,10,42,176,rubber,7)
 for(let j=0;j<10;j++)box(deck,s*(166+j*13),176,-64,7,1,48,black)
 box(deck,s*200,152,18,124,5,36,black,2)
}
box(deck,0,189,-42,201,20,175,rubber,8)
for(const s of [-1,1])box(deck,s*84,199,-21,16,8,68,steel,3)
deck.add(head)
box(head,0,213,-26,168,22,120,gun,8)
box(head,0,224,-26,136,6,91,black,3)
const lens=disc(head,0,228,-26,37,3,0x285554);lens.rotation.x=Math.PI/2
const optic=new T.Group();head.add(optic);optic.position.set(0,227,17);optic.rotation.x=-.35
const glass=new T.MeshPhongMaterial({color:0x6fc3be,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false})
box(optic,0,54,0,141,110,5,glass,2)
for(const s of [-1,1]){
 box(optic,71*s,53,0,6,109,11,gun,2)
 bar(head,[s*74,217,-76],[s*74,293,-9],6,black)
 disc(head,s*72,291,-5,8,9,steel)
 bolt(head,s*72,291,0)
}
flat(optic,0,52,4,87,87,texture(512,512,c=>{
 c.translate(256,256);c.strokeStyle='#ffbd5b';c.shadowBlur=12;c.shadowColor='#ff5b04';c.lineWidth=5
 c.beginPath();c.arc(0,0,126,0,Math.PI*2);c.stroke()
 for(let i=0;i<12;i++){c.fillStyle='#ffd977';c.fillRect(-3,133,6,i%3?17:44);c.rotate(Math.PI/6)}
 c.fillRect(-5,-5,10,10)
}))
// Independent bow. Keep the index lights near the optical axis.
const bow=new T.Group();deck.add(bow);bow.position.z=-86
for(const s of [-1,1]){
 bar(bow,[s*414,176,0],[s*247,390,0],14,gun)
 bar(bow,[s*247,390,0],[s*100,423,0],14,gun)
 bar(bow,[s*414,176,14],[s*247,390,14],5,black)
 box(bow,s*247,390,0,31,32,33,gun,8)
 box(bow,s*213,398,18,44,22,20,black,4)
 box(bow,s*213,398,29,37,14,3,0x66532a)
 box(deck,s*130,209,15,24,68,28,black,4)
 for(let j=0;j<3;j++)disc(deck,s*130,224-21*j,30,6,4,new T.MeshBasicMaterial({color:[0x4ac996,0xffb938,0x9f3d2c][j]}))
}
box(bow,0,400,0,213,80,28,gun,7)
const strip=new T.Group();bow.add(strip);strip.position.z=15
plate(strip,'bow',-105.5,440)
const index=new T.Group();bow.add(index);index.position.set(-189,-40,0)
box(bow,-189,303,-8,175,94,16,gun,6)
bar(bow,[-189,344,-8],[-189,403,-8],10,gun)
plate(index,'index',-88,393)
}
let raised=new URLSearchParams(location.search).get('screen')!=='stock'
const extension=new T.Group();scene.add(extension)
for(const s of [-1,1]){
 box(extension,s*91,1051,535,22,18,221,gun,3)
 box(extension,s*78,1026,595,12,58,20,steel,3)
 box(extension,s*71,1003,595,6,12,20,steel)
 for(const z of [444,509,555,621])disc(extension,s*91,1038,z,6,10,metal).rotation.x=Math.PI/2
}
$('raise').onclick=()=>{raised=!raised;host('mts')}
let rig=new URLSearchParams(location.search).get('rig')==='sf'?'sf':'mts',view='pilot'
$('eye').oninput=()=>{
 const eye=Number($('eye').value)
 $('height').textContent=eye+' mm'
 cams.pilot[0][2]=eye;cams.sight[0][2]=eye
 pose(view==='sight'?'sight':'pilot')
}
const cams={
 nav:[[-188,202,264],[-188,590,174],415,324],
 pilot:[[0,-90,709],[0,630,470],1280,1100],
 sight:[[0,-90,709],[0,630,673],660,395],
 wide:[[1290,-1230,1160],[0,435,165],2180,1860],
 rear:[[-1370,1690,690],[0,707,160],1850,1570],
 service:[[872,-568,732],[0,600,380],1500,1040]
}
if(wso)Object.assign(cams,rear.cams)
function draw(){renderer.render(scene,camera)}
function host(v){
 rig=v
 $('raise').hidden=v==='sf';$('raise').classList.toggle('on',raised)
 extension.visible=raised&&v==='mts'
 for(const [k,g] of parts){
  const [h,e]=k.split('|')[0].split('~')
  if(h==='screen'){g.position.z=raised?115:0;g.visible=v==='mts';continue}
  g.visible=(h==='all'||h===rig||(rig==='mts'&&h==='small'))&&(!e||e==='all'||e==='E2')
 }
 grid.position.z=ground.position.z=ao.position.z=data.floor[rig].E2
 for(const id of ['mts','sf'])$(id).classList.toggle('on',id===v)
 update();draw()
}
function update(){
 if(wso){rear.update(view,rig,dmas);return}
 const screenZ=cams.pilot[0][2]+(432+227+52*Math.cos(.35)-4*Math.sin(.35)-cams.pilot[0][2])*1034/(720-17+52*Math.sin(.35)-4*Math.cos(.35))
 const gap=Math.round(673+(raised?115:0)-screenZ)
 $('reading').textContent=rig==='mts'&&['sight','pilot'].includes(view)?'Reticle centre '+Math.abs(gap)+' mm '+(gap>=0?'below':'above')+' screen top':''
 $('adjust').hidden=!['sight','pilot'].includes(view)
 $('caption').innerHTML='<small>F-4E &nbsp; / &nbsp; '+(rig==='sf'?'SIMFAB':'MTS • MAR 2025')+' &nbsp; / &nbsp; '+$(view).textContent.toUpperCase()+'</small><br>'+(dmas?'DMAS':'DSCG')+' &nbsp; · &nbsp; Fit study 01'
 $('note').textContent=({nav:dmas?'DMAS · Course panel above, CMPTR NAV and APR below. Placement is provisional. Switch to DSCG to compare.':'DSCG · Original navigation selector. Choose DMAS to compare the modified selector and course panel.',pilot:'Drag to orbit · Scroll to zoom. '+(rig==='sf'?'SimFab posts carry the shared beam. No screen assumed.':(raised?'Proposed 115 mm monitor rise · Select Screen +115 mm to see the original position.':'Original crossbar height · The sight is above the display at this eye point.')),sight:(rig==='mts'?(raised?'Proposed riser · Check VESA support and real eye height.':'Original position · Reticle is above the screen. Try Screen +115 mm.'):'SimFab · No display assumed. Static reticle at the proposed eye point.'),wide:'E2 entry frame study · Check knee clearance and HOTAS travel before building.',rear:rig==='mts'?'Outboard uprights carry the beam independently of the desk and monitor tower.':'Two inboard posts support the same continuous beam from the SimFab rails.',service:'Choose a cluster and pull toward the seat. The lower pod or sight head moves clear first. Refit all to reset.'})[view]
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
 const i=+$('cluster').value,id=token,t=performance.now(),lower=!wso&&(i===3||i===5),first=lower||(!wso&&i===1)
 if(wso&&i===6)rear.stick.visible=false
 function frame(now){
  if(id!==token)return
  const u=Math.min(1,(now-t)/650)
  if(lower)for(const p of packs.slice(6)){p.position.z=88+u*145;p.visible=u<1}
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
$('info').onclick=()=>$('notes').showModal()
orbit.addEventListener('change',draw);window.addEventListener('resize',resize)
resize();host(rig);pose(new URLSearchParams(location.search).get('view'))
Promise.all(promises).then(()=>{draw();document.body.dataset.ready='yes'})
