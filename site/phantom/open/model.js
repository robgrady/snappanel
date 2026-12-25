import * as T from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'

export function openPart(p,ready){
 const root=new T.Group(),layers=[]
 const groups=new Map()
 function layer(name){
  if(!groups.has(name)){
   const g=new T.Group();g.name=name;root.add(g);groups.set(name,g);layers.push({g})
  }
  return groups.get(name)
 }
 function add(geo,mat,name,category,distance,z=0,dx=0){
  const mesh=new T.Mesh(geo,mat)
  mesh.name=name;mesh.position.z=z;mesh.userData={distance,z,dx}
  layer(category).add(mesh)
  return mesh
 }
 if(p.board){
  for(const [i,url] of p.board.entries()){
   let load,fail
   ready.push(new Promise((ok,no)=>{load=ok;fail=no}))
   const map=new T.TextureLoader().load(url,load,undefined,fail)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
   const sign=i?-1:1
   const g=add(new T.PlaneGeometry(p.w,p.h),new T.MeshBasicMaterial({map,side:T.DoubleSide}),i?'Bottom artwork':'Top artwork',i?'Bottom':'Top',sign*p.w*.38,sign*.05)
   if(i)g.rotation.y=Math.PI
  }
 }else for(const [index,[name,color,n,encoded]] of p.rows.entries()){
  const bytes=unzlibSync(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)))
  const points=Float32Array.from(new Int32Array(bytes.buffer,bytes.byteOffset,n*3),v=>v/100)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(points,3))
  geo.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer,bytes.byteOffset+n*12,(bytes.length-n*12)/4),1))
  geo.computeBoundingBox()
  const bounds=geo.boundingBox,mid=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
  const alt=p.key==='OP-ALT',gauge=alt||p.key==='OP-VVI'
  const parked=alt&&(/Spur Gear|AI_Joint|AI_Counter_join/.test(name))
  let category,offset=0,travel,x=0,tint=0x353b3e
  if(gauge){
   category=parked?'Loose pieces · placement unknown':/chassis|end_cap|shell|base/i.test(name)?'Case and bezel':/deck|lever|join|joint/i.test(name)?'Internal mechanism':/pointer|knob|flag/i.test(name)?'Pointers and controls':'Face and optics'
   if(/text|pointer/i.test(name))tint=0xecebd9
   else if(category==='Internal mechanism')tint=0x648582
   else if(/shell|^Chassis$/.test(name))tint=alt?0x92633a:0x3a7073
   else if(/knob/i.test(name))tint=0x696b69
   else if(/gear/i.test(name))tint=0xd7ae63
   else tint=0x20252a
   if(name==='Face_text')offset=-5.12
   if(name==='AI_FACE_TEXT')offset=.15
   if(name==='AI_Text')offset=.08
   if(/pointer/i.test(name))offset=-2.25
   travel=mid.z*1.25+(/text/i.test(name)?20:/pointer/i.test(name)?36:/knob/i.test(name)?46:0)
   if(/shell|^Chassis$/.test(name))x=-104
   if(parked){
    const j=['AI_Counter_join','AI_Joint','Spur Gear (12 teeth)','Spur Gear (24 teeth)'].indexOf(name)
    geo.translate(68-mid.x,36-j*24-mid.y,-25-mid.z)
    travel=-50
   }
  }else{
   category=size.x>120&&size.y>55?'Panel structure':mid.z>2?'Front hardware':size.x>75&&size.z<3?'Board and sheet':'Behind panel'
   if(color)tint=new T.Color(...color)
   else tint=category==='Board and sheet'?0x2d6652:category==='Panel structure'?0x262e32:category==='Front hardware'?0x3a4042:0x818882
   travel=mid.z*2.5
  }
  const flat=geo.toNonIndexed();flat.computeVertexNormals();geo.dispose()
  const mat=new T.MeshStandardMaterial({color:tint,roughness:.68,side:T.DoubleSide})
  add(flat,mat,name,category,travel,offset,x)
 }
 root.name=p.name
 return {root,layers,spread:v=>{for(const {g} of layers)for(const m of g.children){
  m.position.z=m.userData.z+m.userData.distance*v
  m.position.x=m.userData.dx*v
 }}}
}
