import {fittings} from './r3/fit.js'
import {slab,bore} from './components.js'
import {pilot} from './pilot.js'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {rearStation} from './wso.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const V=(...a)=>new T.Vector3(...a)
export function texture(w,h,paint){
  const cv=document.createElement('canvas')
  cv.width=w;cv.height=h
  const ctx=cv.getContext('2d')
  paint(ctx,w,h)
  const t=new T.CanvasTexture(cv)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
}

export function station(scene,data,wso,$){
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
    if(d.g==='lift'&&d.t||wso&&d.t==='RI3'&&/^(Grip|Boot)/.test(d.n))continue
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
buildGeometry()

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
const fit=fittings(wso,promises)
fit.sides(parent,box)
const packs=data.deck.map(([name,l,t,w,h,z,plates],i)=>{
 const p=new T.Group();deck.add(p);p.position.z=z
 if(!wso)return p
 const x=l+w/2,y=t-h/2
 const frame=new T.Shape()
 frame.moveTo(l,t);frame.lineTo(l+w,t);frame.lineTo(l+w,t-h);frame.lineTo(l,t-h);frame.closePath()
 for(const [j,id,u,v] of data.rearKit.layout){
  if(i!==j||id==='WS-03D')continue
  const a=data.rearKit.panels.find(o=>o.key===id)
  bore(frame,l+u+a.w/2,t-v-a.h/2,[a.w-4,a.h-4])
 }
 slab(p,frame,-6,6,0x424b4f,'6 mm cassette')
 box(p,x,y,-56,w-26,h-26,6,rubber,2)
 box(p,x,y,-63,55,18,9,0x637573,2)
 for(let j=-3;j<=3;j++)box(p,x+j*7,y,-68,5,10,3,0xd57829)
 for(const b of [t-5,t-h+5])box(deck,x,b,z-13,w,10,14,gun)
 for(const a of [l+5,l+w-5])box(deck,a,y,z-13,10,h-20,14,gun)
 $('cluster').add(new Option(String(i+1).padStart(2,'0')+'  '+name,i))
 return p
})
let rear
if(wso)rear=rearStation({fit,T,data,promises,deck,packs,box,bar,disc,ring,flat,texture,bolt,black,gun,steel,rubber,metal,$})
const late=wso?null:pilot({fit,T,deck,packs,box,bar,disc,ring,flat,texture,bolt,black,gun,steel,rubber,metal,$,data,promises})
function variant(){
 fit.select(dmas)
 $('variant').value=dmas?'dmas':'dscg'
 if(wso){rear.change(dmas);return}
 late.visible=dmas;late.early.visible=!dmas
 $('cluster').options[6].text=dmas?'07  DMAS navigation and course':'07  Navigation selector'
}
variant()
// Split collars close around the 56 mm deep forebeam. Four returns carry the perimeter.
for(const x of [-511,-105,105,493]){
 for(const z of [-137,-203])box(deck,x,-105,z,28,88,10,steel,2)
 for(const y of [-62,-148])box(deck,x,y,-170,28,10,56,steel)
 box(deck,x,-107,-76,16,16,112,gun)
}
box(deck,15,-107,-27,1062,14,14,gun)
const head=new T.Group()
if(!wso){
const shelf=new T.Group();deck.add(shelf);shelf.position.y=54
box(shelf,0,189,-42,201,20,175,rubber,8)
for(const s of [-1,1])box(shelf,s*84,199,-21,16,8,68,steel,3)
shelf.add(head)
box(head,0,213,-26,168,22,120,gun,8)
box(head,0,224,-26,136,6,91,black,3)
const lens=disc(head,0,228,-26,37,3,0x285554);lens.rotation.x=Math.PI/2
const optic=new T.Group();head.add(optic);optic.position.set(0,227,17);optic.rotation.x=-.35
fit.add(optic,'FP-62',0,54,0)
for(const s of [-1,1]){
 box(optic,71*s,53,0,6,109,11,gun,2)
 bar(head,[s*74,217,-76],[s*74,293,-9],6,black)
 disc(head,s*72,291,-5,8,9,steel)
 bolt(head,s*72,291,0)
}
}
const extension=new T.Group();scene.add(extension)
for(const s of [-1,1]){
 box(extension,s*91,1051,535,22,18,221,gun,3)
 box(extension,s*78,1026,595,12,58,20,steel,3)
 box(extension,s*71,1003,595,6,12,20,steel)
 for(const z of [444,509,555,621])disc(extension,s*91,1038,z,6,10,metal).rotation.x=Math.PI/2
}

 function configure(rig,raised){
 extension.visible=raised&&rig==='mts'
 for(const [k,g] of parts){
  const [h,e]=k.split('|')[0].split('~')
  if(h==='screen'){g.position.z=raised?115:0;g.visible=rig==='mts';continue}
  g.visible=(h==='all'||h===rig||(rig==='mts'&&h==='small'))&&(!e||e==='all'||e==='E2')
 }

 }
 fit.exchange(false)
 return {fit,parts,deck,packs,rear,head,extension,promises,configure,select(v){dmas=v;variant()}}
}
