import * as T from 'three'
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const v=(...a)=>new T.Vector3(...a)
const loader=new STLLoader()
const mat=(color,metalness=.28)=>new T.MeshStandardMaterial({color,roughness:.6,metalness})
const steel=mat(0x889697,.6),dark=mat(0x1a2429),rim=mat(0x192120),ink=mat(0x111716),face=mat(0x374446),teal=mat(0x24685e),paper=mat(0xe5ebdb),silver=mat(0xb9c2bb)
export function parent(g,x=0,y=0,z=0){
 const p=new T.Group()
 g.add(p);p.position.set(x,y,z);return p
}
function mesh(g,geom,m,x,y,z){
 const obj=new T.Mesh(geom,m)
 obj.castShadow=obj.receiveShadow=true
 obj.position.set(x,y,z);g.add(obj)
 return obj
}
export function box(g,x,y,z,w,h,d,m,r=0){
 return mesh(g,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function disk(g,x,y,z,r,h,m,n=64){
 const o=mesh(g,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
 o.rotation.x=Math.PI/2
 return o
}
function screw(g,x,y,z,r=2.5){
 disk(g,x,y,z,r,1.8,steel,36)
 box(g,x,y,z+.906,r*1.51,.55,.025,ink).rotation.z=Math.PI/4
}
function ring(g,x,y,z,inner,outer,m){
 return mesh(g,new T.RingGeometry(inner,outer,128),m,x,y,z)
}
function bitmap(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 const material=new T.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.35})
 return {material,ctx:canvas.getContext('2d'),texture}
}
function rect(g,w,h,x,y,z,m){
 const obj=mesh(g,new T.PlaneGeometry(w,h),m,x,y,z);obj.castShadow=false
 return obj
}
function label(g,text,x,y,z,w,h){
 const {ctx,material,texture}=bitmap(640,104)
 ctx.fillStyle='#eff1e3';ctx.font='bold 76px Menlo, monospace';ctx.textAlign='center'
 ctx.fillText(text,320,79,612);texture.needsUpdate=true
 return rect(g,w,h,x,y,z,material)
}
function plot(g){
 const p=bitmap(720,720)
 const target=mesh(g,new T.CircleGeometry(27.5,128),p.material,0,0,.11)
 target.castShadow=false
 return function pattern(mode,level=1,angle=0){
   const c=p.ctx
   c.setTransform(1,0,0,1,0,0)
   const sh=c.createRadialGradient(310,290,0,360,360,355)
   sh.addColorStop(0,mode==='off'?'#142421':'#103c31')
   sh.addColorStop(1,'#061414')
   c.fillStyle=sh;c.fillRect(0,0,720,720)
   c.translate(360,360)
   c.globalAlpha=level
   if(mode!=='off'){
    c.lineWidth=4;c.strokeStyle='#77f9ab';c.fillStyle='#a5ffcb'
    c.shadowBlur=7;c.shadowColor='#55ff77'
    for(const r of [100,207,300]){
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
    }
    for(let i=0;i<36;i++){
      c.fillRect(-2,-302,4,i%9===0?44:i%3===0?22:11);c.rotate(Math.PI/18)
    }
    c.font='bold 36px Menlo,monospace';c.textAlign='center';c.textBaseline='middle'
    c.beginPath();c.moveTo(-23,13);c.lineTo(0,-19);c.lineTo(23,13);c.stroke()
    if(mode==='align'){
     for(let i=0;i<4;i++){c.fillRect(-1,-260,2,208);c.rotate(Math.PI*.5)}
     c.fillText('UP',0,-236);c.fillText('TEST',0,62)
    }else{
     c.fillText('T',-112,-106);c.fillText('2',-218,109)
     const a=angle+.9,x=172*Math.sin(a),y=-172*Math.cos(a)
     c.save();c.translate(x,y);c.rotate(.785);c.strokeRect(-32,-32,64,64);c.restore()
     c.fillText('1',x,y)
    }
   }
   c.globalAlpha=1;c.shadowBlur=0;p.texture.needsUpdate=true
 }
}
function mfd(g,idx){
 box(g,0,0,5,184,194,12,ink,4)
 const {ctx:c,material,texture}=bitmap(500,500)
 c.fillStyle='#0b2727';c.fillRect(0,0,500,500)
 c.lineWidth=3;c.strokeStyle='#48b4a1';c.fillStyle='#a9edbd'
 c.font='24px Menlo, monospace';c.fillText('DISPLAY  '+idx,22,42)
 c.translate(250,260)
 for(let i=1;i<=3;i++){c.beginPath();c.arc(0,0,63*i,0,Math.PI*2);c.stroke()}
 for(let i=-2;i<=2;i++)c.fillRect(-81,52*i,162,3)
 texture.needsUpdate=true;rect(g,145,145,0,0,11.5,material)
 for(const k of [-1,1])for(let i=-2;i<=2;i++){
  box(g,k*83,i*29,12,11,14,6,steel,1);box(g,i*29,k*85,12,14,11,6,steel,1)
 }
}
// The cockpit uses the same datum and reference bays as Front-Panel/bridge.py.
// Local X right, Y up, Z toward the pilot, origin at the X3 fascia plane.
export function makePanel(data,layout='ph',inCockpit=false,raised=false){
 const ph=layout==='ph',root=new T.Group(),body=parent(root),bay=parent(root)
 const parts=data.parts,read=k=>loader.parse(Uint8Array.from(atob(parts[k]),c=>c.charCodeAt(0)).buffer)
 const tasks=[]
 const center=ph?v(161,-47,0):v(93,-169,14)
 const host=parent(bay,...(ph?[203,0,0]:[93,-160,14]))
 const tray=parent(bay,...center.toArray())
 const envelope=parent(root)
 if(!inCockpit){
   if(!raised)box(body,0,-23,-84,1214,76,56,dark,2)
   box(body,0,-154,-51,754,68,34,dark,2)
   for(const s of [-1,1]){
    box(body,s*337,-107.5,-73,35,93,10,steel)
    box(body,s*337,-147,-69,35,41,8,dark)
    box(body,s*548,-18,-50,85,98,17,ink,5)
    disk(body,s*548,-18,-39,39,7,face)
    for(let k=0;k<12;k++)box(body,s*548,-18,-35,2,76,2,dark).rotation.z=k*Math.PI/12
    disk(body,s*548,-18,-32,15,4,dark)
   }
 }
 function fascia(g,key,w,h,inlay=false){
   const pic=new Image()
   const {ctx,texture,material}=bitmap(w*6,h*6)
   rect(g,w,h,0,0,inlay?-3.1:.48,material)
   if(inlay){
     const sheet=new T.Shape()
     sheet.moveTo(-95,-98);sheet.lineTo(95,-98);sheet.lineTo(95,98);sheet.lineTo(-95,98);sheet.closePath()
     const hole=new T.Path()
     hole.absarc(-42,-47,36.5,0,2*Math.PI,false);sheet.holes.push(hole)
     const reverse=new T.MeshStandardMaterial({color:0xb8b8a8,side:T.BackSide})
     mesh(g,new T.ShapeGeometry(sheet,64),reverse,0,0,-3.25)
   }
   tasks.push(new Promise((ok,bad)=>{
    pic.onerror=()=>bad(Error('Missing panel '+key))
    pic.onload=()=>{
      ctx.drawImage(pic,0,0,w*6,h*6)
      if(inlay){
        ctx.globalCompositeOperation='destination-out'
        ctx.beginPath();ctx.arc((w/2-42)*6,(h/2+47)*6,36.5*6,0,Math.PI*2);ctx.fill()
      }
      texture.needsUpdate=true;ok()
    }
    pic.src='data:image/svg+xml;base64,'+data.faces[key]
   }))
 }
 for(let i=1;i<=5;i++){
   if(ph&&(i===4||(raised&&i===2)))continue
   const g=parent(body,(i-3)*203)
   box(g,0,0,-28,194,204,56,face,5)
   if(ph)fascia(g,'X'+i,194,204)
   else if(i!==3)mfd(g,i)
   else{
    box(g,0,56,4,156,37,9,ink,3);label(g,'UFC   124.80',0,56,9,112,16)
    for(let j=0;j<4;j++)for(let k=-2;k<=2;k++)box(g,k*30,16-j*27,4,23,20,10,dark,2)
   }
 }
 for(let i=1;i<=4;i++){
   if(!ph&&i===3)continue
   const g=parent(body,(i-2.5)*186,-160,14)
   box(g,0,0,-24,181,102,48,face,4)
   if(ph)fascia(g,'F'+i,181,102)
   else{
    label(g,['','GEAR','JETTISON','','HOOK'][i],0,31,.3,94,9)
    disk(g,0,-9,6,18,12,i===2?mat(0x9b4734):dark)
    for(const k of [-1,1])for(const s of [-1,1])screw(g,68.135*k,33.3375*s,1,4)
   }
 }
 const geometry=read(ph?'X4':'C03-F3')
 const colors=new Float32Array(geometry.attributes.position.count*3)
 const mainColor=new T.Color(0x334245),letter=new T.Color(0xeae9d2)
 for(let i=0;i<geometry.attributes.position.count;i++){
   const col=geometry.attributes.position.getZ(i)>3.01?letter:mainColor;col.toArray(colors,i*3)
 }
 geometry.setAttribute('color',new T.BufferAttribute(colors,3))
 mesh(host,geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.72}),0,0,-3)
 if(ph)fascia(host,'X4',194,204,true)
 else label(host,'RADAR WARNING',0,37,.1,87,7.8)
 for(const k of [-1,1])for(const s of [-1,1])screw(host,(ph?87:68.135)*k,(ph?92:33.3375)*s,1,ph?3.2:4)
 // Schematic backer rails near the corner fasteners, leaving the center service opening clear.
 const rails=parent(body,...host.position.toArray())
 for(const side of [-1,1])box(rails,side*(ph?87:68.135),0,ph?-29.5:-25.5,13,ph?200:98,ph?53:45,teal,1)
 const bezel=parent(tray),back=parent(tray),card=parent(tray),screws=parent(tray),nuts=parent(tray)
 const ringGeometry=read('RW-01-Bezel')
 mesh(bezel,ringGeometry,rim,0,0,3.8).rotation.x=Math.PI
 mesh(back,read('RW-01-Back'),dark,0,0,-6.2)
 disk(card,0,0,-.02,27.5,.2,paper)
 const pattern=plot(card);pattern('sample')
 for(let i=0;i<4;i++){
    const x=30*Math.cos(Math.PI*(.25+.5*i)),y=30*Math.sin(Math.PI*(.25+.5*i))
    screw(screws,x,y,4.7)
    disk(screws,x,y,-3.2,1.25,14,steel)
    disk(nuts,x,y,-7.2,2.9,2,silver,6)
 }
 // The OpenPhantom comparison uses bounding boxes from measured external STL files.
 // No third-party mesh or source code is shipped here.
 const red=mat(0xc45735),amber=mat(0xcd873a)
 if(!inCockpit&&ph){
   const frame=parent(envelope,-203,0,0)
   box(frame,0,-23,-84,313,76,56,dark)
   const tab=new T.MeshBasicMaterial({color:0x6c9aae,transparent:true,opacity:.27,depthWrite:false})
   box(frame,0,0,-1.5,194,204,3,tab)
   for(const [y,w,h,d] of [[46,83.5,82.55,126],[-40,60.33,57,89.9]]){
     ring(frame,43,y,.4,32.6,33.6,teal)
     box(frame,43,y,-4.76,w,w,9.52,amber,2)
     box(frame,43,y,-(d+9.52)/2,h,h,d-9.52,red,4)
     disk(frame,43,y,1,w*.42,2,ink);label(frame,y>0?'ALT':'VVI',43,y,2.2,w*.66,8)
   }
   for(const dir of [-1,1])box(frame,dir*96,0,1,2,204,3,teal)
 }
 envelope.visible=false
 function spread(mm){
    bezel.position.z=mm*.56;screws.position.z=mm*.97
    card.position.z=-3.255-mm*.55;back.position.z=-mm*.87;nuts.position.z=-mm*1.13
 }
 spread(0)
 return {root,center,body,bay,host,tray,envelope,pattern,spread,ready:Promise.all(tasks)}
}
