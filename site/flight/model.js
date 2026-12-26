import * as T from 'three'
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js'
import revisions from '../b1/overlay.json'
import {unzlibSync,unzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {loadVDI} from '../vdi/model.js'
import {brush,legends,dial,scope,inset} from './paint.js'
import roster from './data/list.json'
import {assembled} from '../b2/model.js'
export {roster}
for(const a of roster)if(a.key.startsWith('rio-ptid')){
 a.id='B2-'+a.key;a.url='https://github.com/robgrady/snappanel/releases/download/build-b2/'+a.id+'.zip'
 if(a.key==='rio-ptidaux')Object.assign(a,{w:126,h:46})
}
let upgrades
function loadB1(base){
 return upgrades??=fetch(base+'../bench/parts.zip').then(async r=>{
  if(!r.ok)throw Error('B1 shapes '+r.status)
  return unzipSync(new Uint8Array(await r.arrayBuffer()))
 }).catch(e=>{upgrades=null;throw e})
}
function physical(files,a){
 return stock('printed/'+a.file,()=>{
  const g=new STLLoader().parse(files[a.file+'.stl'].slice().buffer)
  g.computeBoundingBox()
  g.translate(0,0,-g.boundingBox.min.z)
  if(a.ink){
   const p=g.attributes.position,c=[],high=g.boundingBox.max.z-.22
   const ink=new T.Color(0xfff7dc),dark=new T.Color(0x172025)
   for(let i=0;i<p.count;i+=3){
    const t=Math.min(p.getZ(i),p.getZ(i+1),p.getZ(i+2))>high?ink:dark
    for(let j=0;j<3;j++)c.push(t.r,t.g,t.b)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  }
  return g
 })
}
const color={mint:0x449c90,dark:0x232a30,light:0xe4e2d7,gold:0xe6b459,plate:0x303841,hood:0x242c33,ring:0x171e25,steel:0x747d87,black:0x0c1012,ivory:0xdedbcc,white:0xf4f3dc,silver:0xa9adb0,tray:0x3a4349,green:0x175c4b,brass:0x928775,graphite:0x272e35,cream:0xf3eed5,red:0xad201a,amber:0xe59835}
const cache=new Map(),geo=new Map()
export function readBin(path){
 if(!cache.has(path))cache.set(path,fetch(path).then(async r=>{
  if(!r.ok)throw Error('Could not load '+path+' ('+r.status+')')
  return JSON.parse(new TextDecoder().decode(unzlibSync(new Uint8Array(await r.arrayBuffer()))))
 }).catch(e=>{cache.delete(path);throw e}))
 return cache.get(path)
}
function stock(key,fn){
 if(!geo.has(key))geo.set(key,fn())
 return geo.get(key)
}
function profile(id,m){
 return stock(id,()=>{
  const [outer,...holes]=m.paths.map(path=>path.map(([x,y])=>new T.Vector2(x,-y)))
  const shape=new T.Shape(outer);shape.holes=holes.map(h=>new T.Path(h))
  return new T.ExtrudeGeometry(shape,{depth:m.d,bevelEnabled:false})
 })
}
function solid(id,[vs,is]){
 return stock(id,()=>{
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vs.flat(),3));g.setIndex(is)
   g=g.toNonIndexed();g.computeVertexNormals();return g
 })
}
export const hardwareBase='https://github.com/robgrady/snappanel/releases/download/flightdeck-h1/'
export function stationLink(p,variant,rig='mts'){
 const b=variant==='B',panel=p.station==='RIO'?(b?'kitBRio':'kitBURio'):b?'f14':'kitBU'
 return '../?rig='+rig+'&aircraft='+(b?'f14':'kitBU')+'#view=front&panel='+panel+'&detail='+p.key
}
export async function instrument(k,base='./',density=7){
 if(k==='rio-ptid'||k==='rio-ptidaux')return assembled(k,base+'../bench/')
 if(k==='vdi')return loadVDI(base+'../vdi/D1.bin')
 const [[records,solids],sheets,h1]=await Promise.all([readBin(base+'bank.bin'),readBin(base+'sheets.bin'),k==='hsd'?readBin(base+'H1.bin'):null])
 const p=records[k],root=new T.Group(),materials=new Map(),layers=new Map(),state={hdg:0,bright:86,crs:0,mode:'nav',fault:true}
 const wrap=new T.Group();wrap.position.set(-p.w/2,p.h/2,0);root.add(wrap)
 function layer(t){
  if(!layers.has(t)){const g=new T.Group();wrap.add(g);layers.set(t,g)}
  return layers.get(t)
 }
 function place(g,m,x,y,z,t,label,angle=0){
   if(!m.isMaterial){
     if(!materials.has(m))materials.set(m,new T.MeshStandardMaterial({color:color[m]??m,roughness:.57,metalness:['steel','brass','silver'].includes(m)?.36:.13}))
     m=materials.get(m)
   }
   const obj=new T.Mesh(g,m);obj.position.set(x,-y,z);obj.rotation.z=-angle*Math.PI/180;obj.name=label;obj.userData.piece=label;layer(t).add(obj);return obj
 }
 const box=(x,y,z,w,h,d,m,t,label,a=0)=>place(stock([w,h,d].join(),()=>new T.BoxGeometry(w,h,d)),m,x,y,z,t,label,a)
 const disc=(x,y,z,r,d,m,t,label)=>place(stock('d'+r+'x'+d,()=>new T.CylinderGeometry(r,r,d,32).rotateX(Math.PI/2)),m,x,y,z,t,label)
 function artwork(x,y,z,w,h,t,label,render,scale=density,round=false,back=false){
   const sheet=document.createElement('canvas')
   scale=Math.min(2048/Math.max(w,h),Math.max(scale,Math.min(10,80/Math.max(w,h))))
   sheet.width=Math.ceil(w*scale);sheet.height=Math.ceil(h*scale)
   const ctx=sheet.getContext('2d');ctx.scale(sheet.width/w,sheet.height/h)
   const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const a=place(round?new T.CircleGeometry(w/2,96):new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.FrontSide}),x,y,z,t,label)
   if(h1&&label==='Display gauge')a.userData.ref='C01'
   if(h1&&label==='14-BIT-wheel')a.userData.ref='C06'
   if(back)a.rotation.y=Math.PI
   const paint=()=>{ctx.clearRect(0,0,w,h);ctx.save();render(ctx,w,h);ctx.restore();tex.needsUpdate=true}
   paint();return paint
 }
 function screw(x,y,z,r,t){
   disc(x,y,z+.36,r,.72,'steel',t,'Fastener');disc(x,y,z+.81,r*.78,.25,'graphite',t,'Fastener')
   box(x,y,z+.98,r*1.32,.51,.12,'black',t,'Drive slot',(x*35+y*16)%170)
 }
 function spread(a){for(const [t,g] of layers)g.position.z=a*t}
 let update=()=>{}
 if(h1){
   const caps={}
   for(const [id,m,g,t,x,y,z] of h1.parts){
     const cap=caps[id]=place(solid(id,h1.meshes[id]),m,x,y,z,t,id)
     cap.userData.ref=({'02':'C01','03':'C01','06':'C03','07':'C02','08':'C04','11':'C05','12':'C05','13':'C06','14':'C06','15':'C01','16':'C01','Di':'C01'})[id.slice(0,2)]||([9,10].includes(parseInt(id))?({12:'C03',13:'C02',177:'C04'})[x]:'')
   }
   for(const [i,set]of h1.fix.entries())for(const [x,y]of set)screw(x,y,[0,9,2][i],[3.3,2.7,1.7][i],[12,35,29][i])
   for(const x of [13,176])artwork(x,55,2.1,14,15,20,x===13?'04-Heading-brightness':'05-Course-test',(c)=>{
    const {text,line}=brush(c)
    text(7,4.3,x===13?'HDG':'CRS',3.6,9.5);text(7,10.9,x===13?'BRT':'TEST',3.4,9.6)
    line([.5,3,3,7.5,11,7.5,13.5,3]);line([.5,12,3,7.5,11,7.5,13.5,12])
   },14)
   const screen=artwork(94.5,80.5,-3.93,116.6,130.6,-12,'Display gauge',(c,w,h)=>scope(c,'HSD',w,h,state),Math.max(density,6))
   const flag=artwork(174,95,4.48,8,8,28,'14-BIT-wheel',c=>{
    c.translate(4,4)
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,-.45);c.lineTo(-1.4,-3);c.lineTo(1.4,-3);c.fillStyle=state.fault?'#fffde9':'#292c30';c.fill();c.rotate(2*Math.PI/3)}
   },18,true)
   update=()=>{
    caps['06-HDG'].rotation.z=-state.hdg*Math.PI/180;caps['08-CRS'].rotation.z=-state.crs*Math.PI/180;caps['07-BRT'].rotation.z=-state.bright*.04
    caps['12-Test-plunger'].position.z=state.mode==='test'?-5:-4
    screen();flag()
   }
 }else{
   const plan=revisions.mods[k],files=await loadB1(base),replaced=new Set()
   for(const a of plan.add){
    if(!a.pos)continue
    const [x,y,z,rz,rx=0]=a.pos
    const mat=a.ink?new T.MeshStandardMaterial({vertexColors:true,roughness:.66}):a.color
    const o=place(physical(files,a),mat,x,y,z,a.stage*16,a.ref+'-'+a.file,rz)
    o.rotation.x=rx*Math.PI/180;o.userData.ref=a.ref
    if(a.ink||a.file.startsWith('Hinge-'))replaced.add(a.ref)
   }
   for(const a of p.pieces)if(!plan.omit.includes(a.code))place(profile(a.shape,solids[a.shape]),a.color,a.x,a.y,a.z,a.stage*16,a.code,a.angle)
   for(const [x,y] of p.fix)screw(x,y,0,2.95,19)
   if(p.art.length)artwork(p.w/2,p.h/2,.09,p.w,p.h,0,'Carrier legends',c=>legends(c,p))
   p.controls.forEach((a,i)=>{
    const {t,x,y,w,h,s,n,hole}=a,id='C'+String(i+1).padStart(2,'0')+' · '+n
    if(replaced.has(id.split(' ')[0]))return
    if(t==='dial'){
     const d=hole[0]-4.95
     artwork(x,y,.08,d,d,16,id,c=>dial(c,s,d),Math.max(6,density),true)
     if(!['TID','ATT','RWR','TOTAL'].includes(s))disc(x,y,4.35,1.95,1,'steel',65,id)
    }else if(hole.length===2){
     const lever=['gear','handle','brake','rocker','stripe','wheel','digit','trim'].includes(t)
     const [u,v]=hole.map(m=>m-(lever?1.9:1.05))
     artwork(x,y,lever?9.39:-.91,u,v,lever?32:-16,id,(c,w,h)=>inset(c,a,w,h),Math.max(density,4))
    }else if(['knob','silver','selector','dual','star','trim'].includes(t)){
     const len=Math.min(w*.37,7),a0=a.a*Math.PI/180
     box(x+len*.5*Math.sin(a0),y-len*.5*Math.cos(a0),t==='dual'?18.06:14.08,1,len*.87,.16,t==='silver'?'black':'white',48,id,a.a)
    }else if(['key','push','light','redcap','lamp','dark','command'].includes(t)&&s){
     artwork(x,y,8.1,w-1,h-1,32,id,(c,w,h)=>{
       const rows=s.split('|'),l=h/rows.length
       rows.forEach((s,i)=>brush(c).text(w/2,(i+.5)*l,s,Math.min(4.6,l*.6),w*.86))
     },13)
    }else if(t==='guard'){
     for(let j=-1;j<=1;j++)box(x+j*w*.19,y,23.1,.7,h*.7,.2,0x801510,64,id)
    }
   })
 }
 const pcb=h1?[94.5,80.5]:p.trial.boards?p.pcb:null
 if(pcb){
    const [bx,by]=pcb,t=h1?-94:-64,z=h1?-27.65:-44.65
    if(!h1)box(bx,by,z+.83,88,20,1.6,'green',t,'SP24-A · trial envelope')
    for(const m of [-40,40])disc(bx+m,by,z-.6,2.75,1.3,'steel',t,'SP24-A screw')
    for(let j=0;j<3;j++)for(let i=0;i<8;i++)for(const d of [-3.5,3.5]){
     const x=bx-34+25.25*j+2.5*i
     disc(x,by+d,z-.06,.89,.18,0xe1ae52,t,'SP24-A pad');disc(x,by+d,z-.22,.52,.22,0xa7b1b1,t,'Solder joint')
    }
    artwork(bx,by,z-.22,72,3,t,'Board legend',c=>brush(c).text(36,1.5,'Z1–8       SP24-A       Y1–8         X1–8',2.45,70),10,false,true)
    const pins=(sheets[k].Wiring||[]).slice(1).filter(r=>+r[0]===1&&/^C\d+/.test(r[1])&&/^J1\.[XYZ]/.test(r[4]))
    // This is an illustrative loom. Multi-board routes beyond the first
    // board are remote. Use the wiring list for actual terminals.
    const sockets=[...new Set(pins.map(r=>r[6].split(' · ')[0]))].filter(v=>v&&v!=='—')
    for(const [i,s]of sockets.entries()){
      const x=bx+(i-(sockets.length-1)/2)*43
      box(x,by+18,z-8,41,14,12,0x74827d,t,s)
      for(let m=0;m<8;m++){
       box(x+(m-3.5)*5,by+16,z-14.2,3.6,5,1,0xc5692f,t,s)
       box(x+(m-3.5)*5,by+21,z-14.3,3.8,3,1,0x253133,t,s)
      }
      artwork(x,by+11.8,z-14.3,28,4,t,s,c=>brush(c).text(14,2,s,3.4,25,'#101819'),10,false,true)
    }
    function wire(v,col,id){
      const g=new T.CatmullRomCurve3(v.map(([x,y,z])=>new T.Vector3(x,-y,z)))
      place(new T.TubeGeometry(g,16,.53,6),col,0,0,0,t,id)
    }
    for(const r of pins){
      const a=p.controls[Number(r[1].slice(1))-1]
      if(!a)continue
      const col=({White:0xf9edd8,Blue:0x3d87c1,Black:0x111819,Yellow:0xf9bd45,Red:0xcc3430})[r[3]]||0xb5bdb8
      const i=+r[4].slice(-1)-1,x=bx-34+25.25*'XYZ'.indexOf(r[4][3])+i*2.5
      const dx=i%4*1.4-1.4
      wire([[x,by-3.5,z],[x,by-11,z-7],[a.x+dx,a.y,z-6],[a.x+dx,a.y,-7]],col,r[1]+' · '+r[4])
      const [s,b]=r[6].split(' · '),j=sockets.indexOf(s)
      if(j>=0&&+b)wire([[x,by+3.5,z],[x,by+6,z-5],[bx+(j-(sockets.length-1)/2)*43+(b-4.5)*5,by+13,z-9]],col,r[6])
    }
 }
 function isolate(ref){
   wrap.traverse(o=>{
     if(!o.isMesh)return
     const id=o.userData.ref||o.name.match(/^C[0-9]+/)?.[0]
     o.visible=!ref||id===ref&&!o.geometry.isTubeGeometry&&o.geometry.type!=='TubeGeometry'
   })
 }
 return {root,spread,state,update,p,isolate}
}
