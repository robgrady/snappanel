import * as T from 'three'
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js'
import {unzipSync} from 'three/examples/jsm/libs/fflate.module.js'
const palette={black:0x242a30,steel:0x82949c,gray:0x414d54,ivory:0xfff2c3,red:0xcc4c36,screen:0x091f1d,gold:0xf4ba46,mint:0x40cd91}
async function get(f,zip=false){
 const r=await fetch(f)
 if(!r.ok)throw Error(f+' '+r.status)
 return zip?unzipSync(new Uint8Array(await r.arrayBuffer())):r.json()
}
let common
export async function filesFor(id,base='../bench/'){
 const s=base+'stl/'
 common??=Promise.all([get(s+'fleet.json'),get(s+'fleet.zip',true)]).catch(e=>{common=null;throw e})
 const [[index,shared],files]=await Promise.all([common,get(s+id+'.zip',true)])
 for(const [n,hash]of Object.entries(index[id]))files[n]=shared[hash]
 return files
}
export async function assembled(id,base='../bench/',mode='face'){
 return assembly(...await Promise.all([get(base+id+'.json'),filesFor(id,base)]),mode)
}
export function assembly(m,files,mode='face'){
 const root=new T.Group(),pieces=[],controls=m.sheets.Controls?.slice(1)||[],parts=[]
 const board=mode==='service',loom=mode==='loom'
 const names=new Map(controls.map(([ref,label])=>[ref,label]))
 for(const [name,x,y,z,rot,order,key,top,ref,service]of m.poses){
  if(service!==board)continue
  const g=new STLLoader().parse(files[name+'.stl'].slice().buffer)
  const base=new T.Color(name.startsWith('Index-')?0x505963:palette[key]),ink=new T.Color(key==='screen'?0x73f7aa:0xfff5d2)
  const a=g.attributes.position,c=new Float32Array(a.count*3)
  for(let i=0;i<a.count;i+=3){
   const paint=top!==''&&Math.min(a.getZ(i),a.getZ(i+1),a.getZ(i+2))>top+.18
   for(let j=0;j<3;j++)(paint?ink:base).toArray(c,(i+j)*3)
  }
  g.setAttribute('color',new T.BufferAttribute(c,3))
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.06}))
  mesh.name=name;mesh.userData={ref,piece:name,rest:z,order}
  mesh.position.set(x,y,z);mesh.rotation.z=rot*Math.PI/180
  root.add(mesh);parts.push(mesh);pieces.push({code:name,role:ref+' '+(names.get(ref)||'')})
 }
 let diagram
 function showWires(show){
  if(show&&!diagram){diagram=new T.Group();root.add(diagram);wiring(diagram,m,controls)}
  if(diagram)diagram.visible=show
 }
 if(loom)showWires(true)
 function spread(value){for(const a of parts)a.position.z=a.userData.rest+a.userData.order*value*17}
 function isolate(ref){for(const a of parts)a.visible=!ref||a.userData.ref===ref;highlight(ref)}
 function highlight(ref){
  root.traverse(a=>{
   if(!a.isMesh)return
   const focused=a.userData.ref===ref
   if(a.userData.route){a.visible=!ref||focused}
   else if(a.material.emissive)a.material.emissive.set(focused?0x12665b:0)
  })
 }
 const p={key:m.id,w:m.width,h:m.height,note:m.note,pieces,fix:m.sheets.Mount?.slice(1).map(([,x,y])=>[x+m.width/2,m.height/2-y])||[]}
 return {root,spread,isolate,p,highlight,showWires,state:{},update(){}}
}
// Service diagram pulled away from the installed plane. Paths show electrical continuity, not wire lengths.
function wiring(root,m,controls){
 const labels=new Set()
 const nets=m.sheets.Wiring.slice(1).filter(a=>a[2]!=='OPEN')
 const count=Math.max(...nets.map(r=>+r[0]))
 function box(x,y,z,w,h,d,color,ref){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
  o.position.set(x,y,z);o.userData.ref=ref;root.add(o)
 }
 const X=b=>(b-(count+1)/2)*142,Y=-m.height/2-39
 for(let b=1;b<=count;b++)box(X(b),Y,-47,88,22,1.6,0x25635f,'PCB'+b)
 const vec=a=>new T.Vector3(...a)
 for(const [ref,,,x,y]of controls)if(nets.some(r=>r[1]===ref))box(x,y,-7,10,10,14,0x636970,ref)
 for(const [b,ref,term,pad,,conn]of nets){
  const c=controls.find(row=>row[0]===ref),j=/\.([XYZ])([1-8])$/.exec(pad)
  if(!c||!j)continue
  const bank='XYZ'.indexOf(j[1]),pin=+j[2],x=X(b)-34+25.25*bank+(pin-1)*2.5
  const tail=X(b)+(bank-1)*45+(pin-4.5)*4.7
  const ret=/return|com|gnd|common|^C$| C$/i.test(term),lead=c[3]+(ret?-2.1:2.1)
  const color=ret?0xfff6dd:[0xfab651,0x63e5c3,0x80abff][bank]
  const code=conn.split(' · ')[0]
  if(!labels.has(code)){
   labels.add(code)
   const x0=X(b)+(bank-1)*45
   box(x0,Y-25,-47,39,11,6,0x8b9495,ref)
   const tab=document.createElement('canvas');tab.width=260;tab.height=80
   const ctx=tab.getContext('2d');ctx.font='bold 56px sans-serif';ctx.fillStyle='#f6f1dc';ctx.textAlign='center';ctx.fillText(code,130,60)
   const map=new T.CanvasTexture(tab);map.colorSpace=T.SRGBColorSpace
   const sprite=new T.Sprite(new T.SpriteMaterial({map}));sprite.position.set(x0,Y-38,-50);sprite.scale.set(38,12,1);root.add(sprite)
  }
  box(tail,Y-25,-50,3.9,8,3,0x9a9e95,ref)
  const path=[[lead,c[4],-14],[lead,c[4],-22-bank*4],[x,Y+15,-39],[x,Y+3.5,-48.5],[x,Y-3.5,-48.5],[tail,Y-21,-51.7]]
  for(let i=1;i<path.length;i++){
   const geo=new T.TubeGeometry(new T.LineCurve3(vec(path[i-1]),vec(path[i])),1,.98,7,false)
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color}))
   mesh.userData={ref,route:true};mesh.name=ref+' '+term+' → '+conn;root.add(mesh)
  }
 }
}
