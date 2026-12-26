import * as THREE from 'three'
import {instrument,roster} from './model.js'
// Nominal fit layout. The physical uprights and outboard rail extensions are
// study geometry. Keep them separate from the compact kit drilling files.
const pilot={
 vdi:[0,429.5],'b-vdi':[0,422.5],hsd:[0,264.5],acm:[0,562],'b-acm':[0,551],
 hud:[0,696],'b-hud':[0,688],left:[-224,461],right:[237,461],
 eig:[-187,231],utility:[-316,227],quantity:[171,233],clock:[283,233],
 pressure:[0,139],fuel:[-439,501],gear:[-457,322],launch:[-411,190],
 pdcp:[467,483],'b-displays':[467,489],hook:[454,321],lead:[436,225]
}
const rio={'rio-ddd':[0,530],'rio-ptid':[0,338],'rio-tid':[0,342],'rio-hcu':[0,111],
 'rio-ptidaux':[0,181],'rio-chaff':[-194,222],'rio-flight':[-229,452],'rio-arm':[-424,419],
 'rio-right':[240,450],'rio-b-right':[240,450],'rio-ecmd':[439,432],'rio-b-ecmd':[439,432],
 'rio-bu-caution':[203,264],'rio-caution':[203,264]}
export function placement(variant,station){
 const parts=roster.filter(m=>m.use.includes(variant)&&m.station===station)
 const occupied={L:[644,644],R:[644,644]}
 const seated=parts.map(p=>{
  const side=['L','R'].includes(p.region)
  if(!side){
   const [x,z]=(station==='RIO'?rio:pilot)[p.key]
   return {p,x,z,y:712,side}
  }
  const slots=occupied[p.region]
  const index=slots.findIndex(y=>y-p.h>4)
  if(index<0)throw Error('Insufficient room for '+p.key)
  const y=slots[index]-p.h/2
  slots[index]-=p.h+4
  return {p,x:(p.region==='L'?-1:1)*(550+index*184),y,z:124,side:p.region}
 })
 for(const a of seated)for(const b of seated){
   if(a===b||a.side!==b.side)continue
   const du=Math.abs(a.x-b.x)-(a.p.w+b.p.w)/2
   const dv=Math.abs(a.side?a.y-b.y:a.z-b.z)-(a.p.h+b.p.h)/2
   if(du<0&&dv<0)throw Error('Layout overlap '+a.p.key+' '+b.p.key)
 }
 return seated
}
export async function makeDeck(variant,station,base){
 const root=new THREE.Group(),modules=new Map(),sides={L:new THREE.Group(),R:new THREE.Group()},front=new THREE.Group()
 root.add(front,...Object.values(sides))
 const group=placement(variant,station)
 const models=await Promise.all(group.map(({p})=>instrument(p.key,base,3.4)))
 const coat=new THREE.MeshStandardMaterial({color:0x27343b,roughness:.74})
 function beam(g,x,y,z,w,d,h){
   const shell=new THREE.Mesh(new THREE.BoxGeometry(w,d,h),coat)
   shell.position.set(x,y,z);g.add(shell)
 }
 for(const [i,a] of group.entries()){
   const {p,x,y,z,side}=a,model=models[i]
   const holder=new THREE.Group()
   holder.position.set(x,y,z);holder.userData.instrument=p.key
   if(!side)holder.rotation.x=Math.PI/2
   holder.add(model.root)
   ;(side?sides[side]:front).add(holder)
   modules.set(p.key,{...a,holder,model})
   if(!side){
     // Use open brackets at the edges in lieu of a solid wall across the I/O.
     const points=p.key==='vdi'?[[6,6],[200,6],[6,151],[200,151]]:p.key==='hsd'?[[22,6],[167,6],[22,160],[167,160]]:model.p.fix
     for(const [u,v] of points){
      const sx=x+u-p.w/2,sz=z-v+p.h/2
      const start=p.key==='vdi'||p.key==='hsd'?716:746
      beam(front,sx,(start+770)/2,sz,6.5,770-start,6.5)
      beam(front,sx,777,(sz+330)/2,9,14,Math.abs(sz-330)+12)
     }
   }
 }
 // A perimeter shroud visually unifies the instrument banks. Recess
 // the open-backed fascia behind the carriers, clear of the moving caps.
 const points=station==='Pilot'?
   [[-552,191],[-552,576],[-524,598],[-316,598],[-280,562],[-203,562],[-168,598],[-125,598],[-115,615],[-115,769],[-94,792],[94,792],[115,769],[115,615],[125,598],[168,598],[207,562],[323,562],[370,598],[542,598],[577,565],[577,208],[509,176],[389,176],[351,125],[100,125],[80,92],[-80,92],[-100,117],[-384,117],[-414,143],[-493,143]]:
   [[-528,320],[-528,491],[-492,525],[-346,525],[-326,570],[-145,570],[-128,603],[128,603],[145,570],[338,570],[357,535],[495,535],[543,503],[543,315],[350,315],[311,173],[144,173],[97,59],[-97,59],[-144,173],[-289,173],[-352,307]]
 const shield=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,z)))
 // Leave apertures behind the actual connector envelopes. These are for
 // presentation only and do not replace any mounting or hole drawings.
 for(const {x,z,p,side,model}of modules.values()){
   if(side)continue
   const shape=model.p?.shape||[[0,0],[p.w,0],[p.w,p.h],[0,p.h]]
   const inset=shape.map(([u,v])=>new THREE.Vector2(x+(u-p.w/2)*.82,z+(p.h/2-v)*.82))
   shield.holes.push(new THREE.Path(inset))
 }
 const backing=new THREE.Mesh(new THREE.ExtrudeGeometry(shield,{depth:5,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:0x202932,roughness:.8,side:THREE.DoubleSide}))
 backing.rotation.x=Math.PI/2;backing.position.y=770;front.add(backing)
 beam(front,0,793,330,station==='Pilot'?1140:1060,20,26)
 for(const [side,g]of Object.entries(sides)){
   const sign=side==='L'?-1:1
   for(const x of [550,734])for(const dir of [-1,1])beam(g,sign*(x+dir*76),325,115,13,648,12)
   for(const y of [8,322,642]){
    beam(g,sign*647,y,69,350,14,18)
    for(const xx of [474,626,658,810])beam(g,sign*xx,y,92,12,12,34)
   }
   for(const x of [550,734]){
     const row=group.filter(a=>a.side===side&&a.x===sign*x)
     if(!row.length)continue
     const end=Math.min(...row.map(a=>a.y-a.p.h/2))
     if(end>18)beam(g,sign*x,end/2,117,148,end-8,6)
     for(const a of row){
       for(const [u,v] of modules.get(a.p.key).model.p.fix){
        const sx=x*sign+u-a.p.w/2,sy=a.y+a.p.h/2-v
        const rail=x*sign+(u>a.p.w/2?76:-76)
        beam(g,(sx+rail)/2,sy,88,Math.abs(sx-rail)+6,7,4)
        beam(g,rail,sy,98,6,7,23)
       }
     }
   }
 }
 function show(mode,focus,left,right){
   const both=mode!=='front'
   front.visible=both||!focus?.side
   for(const [key,g]of Object.entries(sides)){
    g.visible=both?g.userData.enabled:focus?.side===key
    g.rotation.x=both?(key==='L'?left:right)*Math.PI/180:0
   }
 }
 return {root,modules,sides,show,station,variant}
}
