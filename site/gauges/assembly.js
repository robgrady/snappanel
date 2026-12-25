import * as T from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import {makePanel,parent,box} from '../front-lab/panel.js'

// X2 coordinates. Local X right, Y up, Z aft toward pilot. The beam stays in world space.
const mat=(c,m=.24,r=.54)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,side:T.DoubleSide})
const metal=mat(0xa2aca7,.56),black=mat(0x191e21),plate=mat(0x36464b),paint=mat(0x11191d)
const shadow=mat(0x10171a),rim=mat(0x232a2e),ink=new T.MeshBasicMaterial({color:0xecead2,side:T.DoubleSide})
const steel=mat(0x536771,.43),stud=mat(0x69767a,.53),gold=mat(0xde9955,.42),dark=mat(0x0a1012)
function mesh(g,b,m,x=0,y=0,z=0){
 const o=new T.Mesh(b,m)
 o.position.set(x,y,z)
 o.castShadow=o.receiveShadow=true;g.add(o);return o
}
function geo(v,i){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setIndex(Array.isArray(i)?i:new T.BufferAttribute(i,1))
 const flat=g.toNonIndexed()
 flat.computeVertexNormals()
 g.dispose()
 return flat
}
function part(row){
 const [n,s]=row
 const bytes=unzlibSync(Uint8Array.from(atob(s),c=>c.charCodeAt(0)))
 const xyz=Float32Array.from(new Int16Array(bytes.buffer,bytes.byteOffset,3*n),x=>x/128)
 // Byte offset of the face data may not align to four bytes.
 return geo(xyz,new Uint32Array(bytes.slice(n*6).buffer))
}
function cyl(g,x,y,z,r,h,m,n=44){
 const o=mesh(g,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
 o.rotation.x=Math.PI/2;return o
}
function screw(g,x,y,z,r,h,m=stud,back=false){
 const d=back?-1:1
 cyl(g,x,y,z+d*h/2,r,h,m,36)
 cyl(g,x,y,z+d*(h+.02),r*.49,.06,dark,6)
}
function label(g,s,x,y,z,w,h){
 const c=document.createElement('canvas');c.width=720;c.height=112
 const a=c.getContext('2d');a.fillStyle='#f3f1dc';a.font='bold 80px Menlo,monospace';a.textAlign='center'
 a.fillText(s,360,84,680)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),x,y,z)
}
function inserts(g,s){
 for(const x of [-43,43]){
   box(g,x,-32,-6.15,72,72,.3,dark)
   mesh(g,new T.RingGeometry(33.1,35,100),rim,x,-32,.1)
   mesh(g,new T.RingGeometry(35.3,35.7,100),stud,x,-32,.09)
 }
 box(g,0,-86,-6.15,82,16,.3,shadow)
 const t=new T.Texture(),pic=new Image()
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 const sheet=mesh(g,new T.PlaneGeometry(194,216),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3}),0,6,-5.96)
 sheet.castShadow=false
 return new Promise((ok,bad)=>{
    pic.onload=()=>{const c=document.createElement('canvas');c.width=1164;c.height=1296
      c.getContext('2d').drawImage(pic,0,0,1164,1296);t.image=c;t.needsUpdate=true;ok()}
    pic.onerror=bad;pic.src='data:image/svg+xml;base64,'+s
 })
}
export function assembly(data,rig=false){
 const panel=makePanel(data,'ph',rig,true)
 const root=panel.root
 const station=parent(root,-203)
 const {cad,raw,card}=data.des
 const bar=parent(station)
 if(!rig)mesh(bar,geo(...cad.beam),mat(0x304a57,.36))
 const support=parent(station),lift=parent(station),cover=parent(lift)
 const jmat=mat(0x3a7477,.45),capMat=mat(0x517b82,.37)
 const f=mesh(cover,geo(...cad.face),plate)
 const bags=parent(lift)
 for(const x of [-88,88]){
   mesh(support,geo(...cad.jaw),jmat,x)
   mesh(support,geo(...cad.cap),capMat,x)
   for(const y of [-71,25]){
    screw(support,x,y,-120,5,6,metal,true)
    cyl(support,x,y,-84,3,56,metal)
   }
   for(const y of [-2,-48]){
    screw(bags,x,y,0,4,3,metal)
    cyl(bags,x,y,-10,2,20,stud)
   }
 }
 const paper=inserts(cover,card)
 label(cover,'FLIGHT INSTRUMENTS',0,13,.15,77,6.6)
 label(cover,'VERTICAL SPEED',-44,27,.15,52,5.6)
 label(cover,'IAS / MACH',-43,-73,.15,37,5.5)
 label(cover,'STBY ATT',43,-73,.15,32,5.5)
 const alt=parent(lift,38,68,9.525),vvi=parent(lift,-44,68,9.525)
 const shells=[]
 for(const [k,b] of Object.entries(raw)){
   const isAlt=k.startsWith('AI_')
   const holder=isAlt?alt:vvi
   const key=k.toLowerCase()
   const body=['AI_SHELL','AI_BASE','Chassis','End_cap'].includes(k)
   let m=key.includes('chassis')?rim:(key.includes('text')||key.includes('pointer'))?ink:key.includes('knob')?black:paint
   if(body)m=mat(isAlt?0x997044:0x167974,.32)
   let dz=0
   if(k==='Face_text')dz=-5.12
   if(k==='AI_FACE_TEXT')dz=.15
   if(key.includes('pointer'))dz=-2.25
   if(k==='AI_Text')dz=.08
   const o=mesh(holder,part(b),m,0,0,dz)
   if(body)shells.push([o,m.color.clone()])
 }
 // Shallow graphic infills stand in for the omitted mechanisms.
 cyl(alt,0,0,-18,37,1,shadow)
 cyl(vvi,0,0,-15,25,1,shadow)
 for(const [g,p] of [[alt,37.275],[vvi,23.335]]){
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const x=sx*p,y=sy*p
    screw(g,x,y,0,2.8,2.6)
    cyl(g,x,y,-10,1.5,20,metal)
    cyl(g,x,y,-16.775,3.18,2.5,metal,6)
  }
  cyl(g,0,0,-1.05,2.6,.95,steel)
 }
 const old=parent(station)
 // Ghost of the existing 66 mm windows. No solid backing block is installed in either test.
 const sheet=new T.Shape()
 sheet.moveTo(-97,-102);sheet.lineTo(97,-102);sheet.lineTo(97,102);sheet.lineTo(-97,102);sheet.closePath()
 for(const x of [-43,43])for(const y of [-40,46]){
   const p=new T.Path();p.absarc(x,y,33,0,2*Math.PI,false);sheet.holes.push(p)
   mesh(old,new T.RingGeometry(32.8,33.3,96),steel,x,y,-.2)
 }
 mesh(old,new T.ShapeGeometry(sheet),new T.MeshBasicMaterial({color:0x507181,side:T.DoubleSide,transparent:true,opacity:.23,depthWrite:false}),0,0,-.5)
 const clash=parent(old)
 const red=new T.MeshBasicMaterial({color:0xd44b28,transparent:true,opacity:.72,depthTest:false,depthWrite:false})
 // Cross-sections are for highlighting only. The numerical check uses each measured mesh.
 for(const [x,y,w,h,z,d] of [[43,9.86,52,10.28,-84,56],[43,-36.25,46,49.5,-70.19,28.38]]){
   box(clash,x,y,z,w,h,d,red).renderOrder=5
 }
 function update({original=false,travel=0,full=false,cut=false}={}){
   panel.body.visible=panel.bay.visible=full
   cover.visible=bags.visible=support.visible=!original
   old.visible=original;clash.visible=original
   if(cut)support.visible=false
   alt.position.set(original?43:38,original?46:68,9.525)
   vvi.position.set(original?43:-44,original?-40:68,9.525)
   lift.position.z=original?0:travel;bags.position.z=travel>0?Math.min(69,24+travel*.32):0
   for(const [o,color] of shells){
     if(original)o.material.color.set(0xbc4b31)
     else if(rig||full)o.material.color.set(0x34434a)
     else o.material.color.copy(color)
   }
 }
 update({full:true})
 return {root,station,bar,support,lift,cover,bags,alt,vvi,clash,update,ready:Promise.all([paper,panel.ready])}
}
