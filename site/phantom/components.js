import * as T from 'three'
import {placeDial,readout} from './details.js'
const ink=0xf4edd4,graphite=0x212528,rubber=0x111518,steel=0x889395,orange=0xdf632f
const mats=new Map()
function material(c){
 if(c?.isMaterial)return c
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.64,metalness:.18}))
 return mats.get(c)
}
const transparent=new T.MeshPhongMaterial({color:0xadcedd,opacity:.11,transparent:true,depthWrite:false,shininess:90})
function put(p,g,m,x,y,z,name){
 const o=new T.Mesh(g,material(m));o.name=name;o.position.set(x,y,z);p.add(o);return o
}
function group(p,name,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);g.name=name;return g}
function box(p,x,y,z,w,h,t,m,n){return put(p,new T.BoxGeometry(w,h,t),m,x,y,z,n)}
function cyl(p,x,y,z,r,h,m,n,segments=32){
 return put(p,new T.CylinderGeometry(r,r,h,segments).rotateX(Math.PI/2),m,x,y,z,n)
}
function hoop(p,x,y,z,r,t,m,n){return put(p,new T.TorusGeometry(r,t,8,72),m,x,y,z,n)}
function bore(path,x,y,b){
 const s=new T.Path()
 if(b.length===1)s.absarc(x,y,b[0]/2,0,Math.PI*2,true)
 else{const w=b[0]/2,h=b[1]/2;s.moveTo(x-w,y-h);s.lineTo(x-w,y+h);s.lineTo(x+w,y+h);s.lineTo(x+w,y-h);s.closePath()}
 path.holes.push(s)
}
function mark(p,x,y,z,w,h,str,fg='#efe9d6',bg='#202528'){
 const c=document.createElement('canvas');c.width=Math.round(w*9);c.height=Math.round(h*9)
 const ctx=c.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height)
 ctx.fillStyle=fg;ctx.font='bold '+Math.round(c.height*.77)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText(str,c.width/2,c.height*.54,c.width*.94)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6
 return put(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z,str)
}
function slab(p,s,z,t,m,n){
 return put(p,new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:36}),m,0,0,z,n)
}
function panel(p,d,face,z,t,color){
 const s=new T.Shape()
 for(const [i,[x,y]] of d.perimeter.entries())s[i?'lineTo':'moveTo'](x-d.w/2,d.h/2-y)
 s.closePath()
 for(const [x,y] of d.bolts)bore(s,x-d.w/2,d.h/2-y,[3.5])
 if(face)for(const q of d.controls)bore(s,q.x-d.w/2,d.h/2-q.y,q.hole)
 else bore(s,0,0,[d.w-8])
 return slab(p,s,z,t,color,face?'3 mm face':'18 mm barrel')
}
function rotary(p,x,y,t){
 const g=group(p,'Rotary grip',x,y,0)
 cyl(g,0,0,2,6,4,steel,'Bushing',6)
 if(t==='dual'){
  cyl(g,0,0,9,13,9,graphite,'Outer sleeve')
  box(g,0,10,14,2,5,1,ink,'Outer index')
 }
 const z=t==='dual'?20:13
 cyl(g,0,0,z,8.5,14,rubber,'Fluted grip')
 for(let j=0;j<12;j++){const a=j*Math.PI/6;cyl(g,8.25*Math.cos(a),8.25*Math.sin(a),z,.65,12,graphite,'Flute',6)}
 g.rotation.z=-.39
 box(g,0,0,z+8,5,15,3,graphite,'Pointer ridge');box(g,0,4,z+10,1.6,7,1,ink,'Index')
}
export function component(d,ready,detail=false){
 const root=new T.Group();root.name=d.key+' · '+d.name
 const layers=[]
 function layer(title,travel){const g=group(root,title);layers.push({g,travel});return g}
 const rear=layer('Rear supports',-2),body=layer('Housing',-1),face=layer('Face',0),glass=layer('Lens and legend',1),hardware=layer('Controls and bezel',2),pins=layer('Fasteners',3)
 panel(face,d,true,-3,3,graphite)
 const items=[]
 const pivot=['FP-31','FP-38'].includes(d.key),depth=pivot?36:24
 const stack=d.dial?(['RWR','DSCG'].includes(d.dial)?21:24):pivot?43:d.key==='FP-62'?3:27
 for(const [X,Y] of d.bolts){
  const x=X-d.w/2,y=d.h/2-Y
  cyl(pins,x,y,1.2,3,2.4,0x454b4d,'M3 head')
  box(pins,x,y,2.5,4.8,.75,.4,black,'Slot').rotation.z=x*.23
  if(detail){cyl(pins,x,y,-stack/2-2,1.48,stack+4,steel,'Trial shank');cyl(rear,x,y,-stack-1,3,2,steel,'Nut',6)}
 }
 if(d.dial){
  const r=(d.w-12)/2
  panel(body,d,false,-21,18,0x424b4d)
  const lip=new T.Shape();lip.absarc(0,0,r+4.5,0,Math.PI*2,false);bore(lip,0,0,[r*2])
  slab(hardware,lip,0,4,rubber,'Retaining lip')
  hoop(hardware,0,0,4,r+1.5,.7,0x62686a,'Inner highlight')
  cyl(glass,0,0,-3.6,r+1.4,1,transparent,'Clear insert',72)
  placeDial(body,d,ready,r,layer('Pointers and pivots',-.45))
  if(detail&&!['RWR','DSCG'].includes(d.dial)){
   const drive=new T.Shape()
   let b=d.w/2;drive.moveTo(-b,-b);drive.lineTo(b,-b);drive.lineTo(b,b);drive.lineTo(-b,b);drive.closePath()
   for(const [x,y] of d.bolts)bore(drive,x-b,b-y,[3.5])
   for(const i of [-1,0,1])bore(drive,i*10,0,[i?3:7])
   slab(rear,drive,-24,3,0x4b565c,'Shaft trial plate')
  }
  for(const [j,v] of d.shop.extra.entries()){
   const side=(j===0)!==(d.dial==='STBY')?-1:1,x=side*r*.75,y=d.dial==='CLOCK'&&j?r*.81:-r*.81
   const knob=group(hardware,v,x,y,4)
   const rad=Math.min(7,r*.17),push=['M','T'].includes(v[0])
   cyl(knob,0,0,1,rad+1,2,graphite,'Ferrule',48)
   cyl(knob,0,0,3,rad*.66,4,steel,'Shaft',24)
   cyl(knob,0,0,7,rad,6,rubber,'Grip',48)
   if(!push)for(let n=0;n<24;n++){
    const a=n*Math.PI/12
    cyl(knob,rad*Math.cos(a),rad*Math.sin(a),7,.34,6,graphite,'Knurl',6)
   }
   hoop(knob,0,0,10,rad*.9,.38,['CLOCK','G'].includes(d.dial)?0xb08530:graphite,'Cap rim')
   if(d.dial==='HSI')mark(knob,0,0,10.2,rad*1.65,3,j?'COURSE':'HDG')
   if(d.dial==='ALT'&&j)box(knob,0,0,10.6,2,rad*1.8,1,ink,'Standby index')
   if(d.dial==='RADAR'&&j)cyl(knob,0,0,10.4,rad*.75,1,0x9b5314,'Warning lens',36)
  }
 }else{
  if(detail&&d.key!=='FP-62'){
   const z=-3-depth/2
   for(const i of [-1,1]){
    box(body,i*(d.w/2-1),0,z,2,d.h,depth,graphite,'Side wall')
    box(body,0,i*(d.h/2-1),z,d.w-4,2,depth,graphite,'End wall')
   }
   for(const [x,y] of d.bolts){
    const boss=new T.Shape();boss.absarc(0,0,4.3,0,Math.PI*2,false);bore(boss,0,0,[3.5])
    slab(body,boss,-3-depth,depth,graphite,'Mounting land').position.setX(x-d.w/2).setY(d.h/2-y)
   }
   if(pivot)box(rear,0,0,-41,d.w,d.h,4,steel,'Pivot plate')
  }
  for(const [kind,X,Y,s,f,width] of d.art){
   if(kind==='t')mark(face,X-d.w/2,d.h/2-Y,.12,Math.min(width||s.length*2.8,d.w-4),f*1.4,s)
  }
  for(const [index,q] of d.controls.entries()){
   const x=q.x-d.w/2,y=d.h/2-q.y,t=q.t
   const code='C'+String(index+1).padStart(2,'0')
   const a=group(hardware,code+' '+q.n,x,y)
   if(t==='lamp'||t==='window'||t==='counter'){
    if(d.key==='FP-62'){box(glass,x,y,0,q.b[0],q.b[1],2,transparent,'Combiner sample');continue}
    const [w,h]=q.b
    box(body,x,y,-8,w+1,h+1,9,rubber,'Lens well')
    const color=/FIRE|CAUT|WARN|PULL|LOW|OVHT/.test(q.n)?'#ff805d':/READY|ON|SHOOT|HIGH|CTR/.test(q.n)?'#94e29a':'#ebba72'
    box(glass,x,y,.7,w+1,h+1,1.4,black,'Window gasket')
    if(t!=='lamp')readout(glass,d,q,x,y,1.5,ready)
    else mark(glass,x,y,1.5,w-.5,h-.5,({HIGH:'∨',ON:'○',LOW:'∧'}[q.n]||q.n),color,'#221d19')
    if(detail)cyl(body,x,y,-15,2.5,6,0xf9d78c,'Indicator envelope')
   }else if(t==='bat'){
    cyl(a,0,0,2,6,4,steel,'Nut',6);cyl(a,0,0,5,4,3,black,'Seal')
    cyl(a,0,-3,14,2,18,metal,'Toggle').rotation.x=.35;cyl(a,0,-6,23,2.6,5,metal,'Tip')
   }else if(t==='gear'||t==='handle'){
    box(body,x,y,-37,23,36,4,rubber,'Pivot base')
    for(const i of [-1,1])box(body,x+i*6,y,-21,5,36,28,steel,'Pivot cheek')
    const lever=group(a,'Travel sample',0,0,-21)
    lever.rotation.x=.4
    box(lever,0,0,28,6,12,80,steel,'Lever')
    cyl(lever,0,0,0,2.5,21,metal,'Pin').rotation.y=Math.PI/2
    const grip=group(lever,'Grip',10,0,61)
    grip.rotation.y=Math.PI/2
    cyl(lever,5,0,61,2.5,23,steel,'Grip pin').rotation.y=Math.PI/2
    if(t==='gear'){cyl(grip,0,0,0,21,13,0xa63422,'Gear wheel');hoop(grip,0,0,6,16,2,0xd24930,'Rim')}
    else box(grip,0,0,0,39,17,13,0xe79939,'Hook grip')
   }else if(t==='brake'){box(a,0,0,12,10,6,24,steel,'Slide');box(a,0,0,25,36,13,10,orange,'Pull bar')}
   else if(t==='dark'||t==='redcap'){
    cyl(a,0,0,3,7,6,rubber,'Ferrule');cyl(a,0,0,8,5.8,7,t==='redcap'?0xce4027:steel,'Push cap')
    if(t==='redcap')hoop(a,0,0,7,10,1.6,0xd5a552,'Guard')
   }else if(d.key==='FP-52'){
    cyl(a,0,0,9,4,17,steel,'Crank shaft');box(a,19.5,0,19,53,13,7,steel,'Crank arm');cyl(a,39,0,31,5,23,black,'Grip')
   }else rotary(a,0,0,t)
   if(!['gear','handle','lamp','counter','window'].includes(t)){
    cyl(body,x,y,-11,6.5,16,0x424e53,'Body envelope')
    if(detail)for(const j of [-1,1])box(body,x+j*3,y,-22,1,2,6,0xb69858,'Terminal envelope')
   }
   items.push(a)
  }
 }
 root.userData.id=d.key
 return {root,layers,spread:v=>{for(const {g,travel} of layers)g.position.z=travel*v*Math.max(13,d.w*.18)}}
}
const black=0x090b0d,metal=0xb4bab7

export {group,box,cyl,hoop,mark,panel,rotary,bore,slab,put,transparent,steel,graphite,rubber,ink}
