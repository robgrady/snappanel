import {waltham} from '../r3/clock.js'
import {gauge,scope,combiner,indexer,command,windowFrame,panelDetail,caseDetail,knobTop} from '../r3/work.js'
import * as T from 'three'
import {box,group,cyl,put,hoop,transparent,black,dark,brass,ink,brown,steel,ridges,bulb,legend,solid} from './primitives.js'
import {placeDial,readout} from '../details.js'
import {shape as printed} from '../../b1/live.js'
import revisions from '../../b1/overlay.json'
import {installedADI} from '../adi/model.js'
import {circuit} from './loom.js'
import rail from './PAD.json'

const red=0xbf3725, ivory=0xe9dbb3, rad=Math.PI/180
const windowTypes=['counter','window','screen']
const toggleTypes=['paddle','bat','guard']
const rotaryTypes=['dual','selector','knob']
const cadCap=/^Fit-(Button|knob|Outer|Inner|handle|keycap|Pull-stem|GearWheel|HookGrip|Crank)$/
const frontTrim=/^Fit-(Lip|bezel|hood|encoder-spacer)/
const glass=/^(Lens|Clear)/
const round=v=>Math.round(v*10)/10
function screw(g,x,y,z,r=3){
 cyl(g,x,y,z,r,1.4,0x595e5a,'Slotted head')
 cyl(g,x,y,z+.72,r*.8,.15,steel,'Crown')
 const slot=box(g,x,y,z+.85,r*1.6,.64,.16,black,'Slot')
 slot.rotation.z=(x+y)*.13
}
function bracket(p,r,i){
 if(r[6]==='Rear')return [-p.w/2-13,0,'dark']
 if(p.key==='FP-04')return [45,-44,'selector']
 const q=p.controls[p.key==='WS-01A'||(p.key==='WS-09'&&!i)||p.key==='PH-vor'?1:0]
 const x=q.x-p.w/2,y=p.h/2-q.y,t=r[3]==='Push NO'?'dark':'selector'
 if(p.key==='PH-vor')return [x,y,'cam']
 const a=q.hole[0]/2
 const right=(p.key==='WS-09'?i===2:i===1)!==['ATT','STBY'].includes(q.s)
 return [x+(right?1:-1)*.75*a,y+(q.s==='CLOCK'&&(p.key==='WS-09'?i===2:i===1)?1:-1)*.81*a,t]
}
function hardware(g,t,r,leads,x,y,terminals,base){
 const rotary=rotaryTypes.includes(t),pot=r[3]==='10 kΩ pot',limit=r[3]==='Two limits',cam=t==='cam'||limit||t==='brake'
 const w=rotary?13:cam?12:t==='lamp'?8:8.8,d=cam?7:pot?9:t==='dual'?17:rotary?12:11
 if(!cam){
  cyl(g,0,0,base+1.5,3,5,brass,'Threaded bush')
  if(pot)cyl(g,0,0,base-d/2,7.2,d,steel,'Resistive track housing')
  else{
   box(g,0,0,base-d/2,w,rotary?12:9.6,d,rotary?0x6b757a:brown,r[3]+' body')
   for(const a of [-1,1])box(g,a*(w/2),0,base-d/2,.55,2,d+.4,steel,'Retention tab')
  }
  if(t==='dual')box(g,0,0,base-8,13.4,12.3,1.5,steel,'Encoder partition')
  cyl(g,0,0,base-.38,w*.47,.8,steel,'Top cover')
  box(g,0,0,base-d-.44,w,rotary?11:9,1.1,pot?brown:black,'Insulating base')
 }else{
  for(const v of limit?[-13,13]:[0]){
   box(g,0,v,base-d/2,13,6,d,black,'Limit switch')
   cyl(g,-4,v,base+.2,1.1,.5,steel,'Pin')
   box(g,2,v+2,base+1,10,1,.4,steel,'Contact arm').rotation.y=-.15
  }
 }
 leads.forEach((row,i)=>{
  const n=limit?2:Math.min(leads.length,3)
  const u=(i%n-(n-1)/2)*(rotary?3.8:2.8),v=limit?(i<2?13:-13):(Math.floor(i/n)-(Math.ceil(leads.length/n)-1)/2)*3.6,z=base-d
  const lug=group(g,row[2]+' → '+row[4],u,v,z)
  lug.userData.run=row
  box(lug,0,0,-2.5,1.5,.6,4.6,brass,'Solder lug')
  hoop(lug,0,0,-5,.66,.31,brass,'Eyelet').rotation.x=Math.PI/2
  bulb(lug,0,0,-5,.73,steel,'Joint')
  terminals.set(row,[x+u,y+v,z-5])
 })
}
export function build(p,ready,schematic=true){
 const root=new T.Group(),layers=[],terms=new Map(),motions=[],lights=[],adi=p.key==='FP-04'?installedADI():null
 root.name=p.key;root.userData.module=p.key
 const clock=p.key==='FP-30'||p.key==='WS-09'
 const half=p.w/2,top=p.h/2,side=p.key.startsWith('PH-'),ws=p.key.startsWith('WS-')
 const motion=(id,f,unit)=>motions.push({id,f,unit})
 const timer=clock?waltham(p,ready,layer,motion):null
 function layer(name,f,id='',x=0,y=0,stage=2){
  const g=group(root,name,x,y)
  g.userData.ref=id
  layers.push({g,f,id,stage})
  return g
 }
 if(adi){
  root.add(adi.root)
  for(const {g,f} of adi.layers)if(g.parent===adi.root){
   const id=/trim|^10-|^11-/i.test(g.name)?'B01':'C01'
   g.userData.ref=id;layers.push({g,f,id,stage:1,adi:true})
  }
 }
 function light(g,x,y,z,w,h,col,tag){
  const m=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.56})
  const e=box(g,x,y,z,w,h,1,m,tag)
  lights.push(m);return e
 }
 for(const [j,row] of p.cad.entries()){
  const [name,,,ref]=row,id=ref==='Face'?'':ref
  const q=id?p.controls[+id.slice(1)-1]:null
  const cap=cadCap.test(name),trim=frontTrim.test(name),pane=glass.test(name),swing=/^Fit-(GearWheel|HookGrip|Lever)$/.test(name)
  let f=!j?0:trim?1.05:pane?-.55:cap?2.2:/^Fit-(Barrel|Cell|Baffle|Pull-guide)/.test(name)?-2.15:/^Fit-(Back|Drive|Scope|Pivot)/.test(name)?-3.4:/^Fit-(Shell|Case)/.test(name)?-4.4:-1.8
  if(swing)f=name==='Fit-Lever'?.76:1.8
  if(name==='Fit-Inner')f=3.1
  if(name==='Fit-Pull-stem')f=1.1
  const g=layer(name,f,id,0,0,cap?2:1)
  g.userData.cad=j
  if(clock&&id==='C01'||p.key==='WS-command'&&/Fit-(Pull|handle)/.test(name))g.userData.trial=true
  const col=!j?0x272c2f:pane?transparent:/GearWheel|HookGrip|handle/.test(name)?red:/Lever|Crank/.test(name)?steel:cap?0x171b1d:trim?0x15191b:/Shell|Case|Barrel|Cell/.test(name)?0x41494b:0x303739
  const x=q?q.x-half:0,y=q?top-q.y:0,z=swing?-22:0
  const pivot=group(g,name+' datum',x,y,z)
  put(pivot,solid(row),col,side?-half:-x,side?top:-y,side?-3:-z,name)
  if(swing)motion(id,v=>pivot.rotation.x=v*rad*20)
  if(/Fit-(Pull-stem|handle)/.test(name))motion(id,v=>pivot.position.z=Math.max(0,v)*7)
  if(/Fit-(Button|keycap)/.test(name))motion(id,v=>pivot.position.z=-Math.max(0,v)*1.7)
  if(/^Fit-(knob|Outer|Inner)$/.test(name)){
   const [r,a,b]=name==='Fit-Outer'?[11.5,3,12]:name==='Fit-Inner'?[7,12,24]:[8.5,3,18]
   ridges(pivot,r,(a+b)/2,b-a-.7,Math.floor(3.7*r))
   box(pivot,0,r*.63,b+.12,1.5,r*.65,.3,ink,'Witness mark')
   knobTop(pivot,q,p,r,b+.55)
   motion(id,v=>pivot.rotation.z=-(q.a||0)*rad+(name==='Fit-Outer'?-1:1)*v*1.3)
  }
 }
 caseDetail(layer,p)
 if(!adi){
  const plate=layer('Legends',0,'',0,0,1)
  for(const [type,X,Y,s,f,w,col,a] of p.art||[]){
   if(type==='l'){
    for(let j=0;j+3<X.length;j+=2){
    const [u,v,m,n]=X.slice(j,j+4)
    box(plate,(u+m)/2-half,top-(v+n)/2,.08,Math.hypot(u-m,v-n),s||.5,.05,new T.Color(Y),'Rule').rotation.z=Math.atan2(v-n,m-u)
    }
   }else if(type==='t'&&s)legend(plate,s,X-half,top-Y,.12,Math.max(1,Math.min(w||200,s.length*f*.79+1.5)),f*1.45,col,-a*rad)
  }
  for(const [x,y,u] of p.mounts||[]){
   const g=layer('Rail pad',-2,'',0,0,1),left=u<73
   put(g,solid(rail[0]),0x606365,left?-half-1.5:half+1.5,top-y+(left?-6.5:6.5),-6,'rail-pad').rotation.z=left?0:Math.PI
   const m=layer('Rail hardware',1.2,'',0,0,1)
   screw(m,x-half,top-y,1)
   cyl(m,u-half,top-y,1,4.4,2,0x4c5253,'Stud envelope')
   screw(m,u-half,top-y,2.6,3.8)
  }
  for(const [x,y] of p.bolts||[]){
   const g=layer('Face fasteners',1.4,'',x-half,top-y,1)
   screw(g,0,0,.8)
   cyl(g,0,0,-3,1.5,6,steel,'M3 shank start')
  }
 }
 for(const [i,r] of p.refs.entries()){
  const id=r[0],q=p.controls[i],leads=p.pads.filter(a=>a[1]===id)
  let [x,y,t]=q?[q.x-half,top-q.y,q.t]:bracket(p,r,i-p.controls.length)
  const watch=clock&&['C01',p.key==='FP-30'?'B01':'B03','B02'].includes(id)
  if(watch&&!q){
   const side=r[3]==='Push NO'?1:-1
   x=(p.key==='FP-30'?0:-38)+side*21.2
   y=(p.key==='FP-30'?0:1)+side*21.2
  }
  const fitted=name=>p.cad.some(a=>a[3]===id&&a[0]===name)
  const service=r[6]==='Rear',bezel=r[6]==='Bezel'
  const part=(what,f,stage=2)=>layer(id+' · '+what,f,id,x,y,stage)
  if(leads.length){
   const back=part(r[3]+' · terminals',-2.55,3)
   hardware(back,t,r,leads,x,y,terms,service?-18:watch?-36:bezel?-25:t==='gear'||t==='handle'?-29:t==='brake'?-21:-4)
  }
  if(watch&&leads.length){
   const shaft=part('Simulator linkage',-1.77,3)
   cyl(shaft,0,0,-15.1,1.22,35.7,brass,'Control extension')
   cyl(shaft,0,0,-29.7,2.34,5.8,steel,'Coupler')
  }
  if(adi||watch)continue
  if(service){
   const g=part('Rear IDENT · diagram',-1.35,3)
   box(g,0,0,-16.5,15,24,3,dark,'Service bracket example')
   cyl(g,0,2,-13,4.5,5,steel,'Shoulder')
   cyl(g,0,2,-9,3,3,red,'Test')
   legend(g,'ID',0,-6,-14.9,9,4)
   continue
  }
  if(t==='cam')continue
  if(t==='dial'){
   gauge(part,p,q,id,motion)
   const radius=q.hole[0]/2
   const d={key:p.key,dial:q.s==='ATT'?'STBY':q.s,w:radius*2+12,name:q.n,side:i,movingMach:q.s==='KNOTS'}
   const dial=part('Dial plate',-1.9),arms=new T.Group()
   placeDial(dial,d,ready,radius,arms)
   for(const a of revisions.mods[p.key]?.add||[]){
    if(!a.pos||a.ref!==id||!['Bank-datum','Heading-bug','Compass-index','Arbor-cap','Threshold-hand','Thousands-hand','Course-arrow'].includes(a.file))continue
    const [X,Y,Z,A]=a.pos
    const train=part(a.file,a.stage*.48)
    const o=new T.Mesh(printed(a.file),new T.MeshStandardMaterial({color:({gold:0xeeb649,light:ink,steel})[a.color]}))
    o.name=a.file;o.position.set(X-x,Y-y,Z);o.rotation.z=A*rad;train.add(o)
   }
   let index=0
   for(let [j,o] of [...arms.children].entries()){
    const ring=o.name==='Mach ring'
    const unit=part(ring?'Mach ring':'H'+(++index)+' · '+o.name,-1.56+j*.25)
    if(!ring)unit.userData.pointer=p.key+'-'+id+'-H'+index
    if(!ring&&p.key==='WS-01B'&&id==='C02'&&index===1){
     const hand=new T.Mesh(printed('WS-01B-Airspeed'),new T.MeshStandardMaterial({color:ink}))
     hand.position.z=-2.9;hand.rotation.z=o.rotation.z;hand.name=o.name;o=hand
    }
    unit.add(o)
    const a=o.rotation.z
    motion(id,v=>o.rotation.z=a+v*(j%2?-.26:.63),unit)
   }
   if(side){
    hoop(part('Bezel',1),0,0,1,radius+1,1.6,black,'Bezel')
    cyl(part('Lens',-.5),0,0,-4,radius,1,transparent,'Glass')
    cyl(dial,0,0,-11,radius+1,6,black,'Movement study')
   }
   continue
  }
  if(windowTypes.includes(t)){
   const [w,h]=q.hole,g=part('Mask and window',-.68)
   if(p.key==='FP-62'){
    combiner(part)
   }else{
    if(t==='screen')scope(part,motion,id)
    else windowFrame(part,q,p)
    const d=part('Indication',-1.56)
    box(g,0,0,-3.8,w,h,1,transparent,'Filter')
    box(d,0,0,-9,w+2,h+2,2,black,'Rear mask')
    if(t==='screen'){
     box(d,0,0,-7.9,w,h,.2,0x092321,'DSCG raster study')
     for(let j=-4;j<=4;j++){
      box(d,0,j*h/10,-7.7,w,.23,.1,0x4e9062,'Range line')
      box(d,j*w/10,0,-7.7,.23,h,.1,0x4e9062,'Azimuth line')
     }
     for(const j of [1,2,3,4])hoop(d,0,-h*.26,-7.45,j*8,.28,0x60a57d,'Range ring')
     const cursor=group(d,'Example cursor',18,12,-7)
     for(const v of [-1,1])box(cursor,v*3,0,0,.86,8,.6,0x9fffa9,'Cursor gate')
     motion(id,v=>cursor.position.x=18+v*29)
    }else readout(d,p,q,0,0,-7.6,ready)
   }
   continue
  }
  if(fitted('Fit-keycap')){
   const cap=part('Key legend',2.2)
   const txt=legend(cap,q.n,0,0,12.15,10.5,6.8)
   motion(id,v=>txt.position.z=12.15-Math.max(0,v)*1.7)
   continue
  }
  if(q&&!['FP-55','FP-63','WS-index'].includes(p.key))panelDetail(part,p,q,t,id,motion)
  if(t==='gear'||t==='handle')continue
  if(t==='brake'){
   if(p.key==='WS-command'){command(part,id,motion);continue}
   if(!fitted('Fit-handle')){
    const g=part('Pull',2)
    box(g,0,0,12,q.w,10,7,red,'T grip')
    cyl(g,0,0,0,3,20,steel,'Pull stem')
    legend(g,q.n,0,0,15.6,q.w-3,4.6)
    motion(id,v=>g.children.forEach((o,k)=>o.position.z=[12,0,15.6][k]+Math.max(v,0)*7))
   }
   continue
  }

  if(t==='lamp'&&['FP-55','FP-63','WS-index'].includes(p.key)){indexer(part,q,lights);continue}
  if(t==='lamp'||t==='light'){
   const g=part('Light guide',-.85),cap=part('Lens',1.7)
   const [w,h]=q.hole,s=q.s||q.n
   const col=/fire|warn|red|fail|hot|low|unsafe/i.test(s)?0xb02216:/green|^on$|ready|normal|safe|down/i.test(s)?0x21884b:0xc37919
   if(t==='light'){
    cyl(g,0,0,-3,w*.46,9,0xe7dbbe,'Light pipe')
    hoop(cap,0,0,1,w*.55,.8,steel,'Retainer')
    const e=bulb(cap,0,0,1,w*.48,col,'Test light')
    e.material.emissive.set(col);lights.push(e.material)
   }else{
    const key=fitted('Fit-keycap'),z=key?12:2
    if(!key)box(cap,0,0,.94,w+2.8,h+2.8,1.9,black,'Window rim')
    box(g,0,0,-5,w-.45,h-.45,6,ivory,'Diffuser')
    const lens=group(cap,'Legend insert')
    light(lens,0,0,z+.54,w,h,col,'Filter')
    const lines=s.split('|')
    lines.forEach((line,j)=>legend(lens,line,0,((lines.length-1)/2-j)*h/lines.length,z+1.15,w-.5,Math.min(5.7,h/lines.length*1.12),'#fff5cf'))
    if(key)motion(id,v=>lens.position.z=-Math.max(0,v)*1.7)
   }
   continue
  }
  const b=part('Bush and nut',.69)
  const r0=bezel?3.6:t==='dark'?4.1:4.7
  cyl(b,0,0,.38,r0+.45,.76,steel,'Washer',48)
  cyl(b,0,0,1.65,r0,1.87,bezel?black:steel,'Retaining nut',6)
  cyl(b,0,0,2.68,r0*.62,.82,brass,'Thread')
  const cap=part('Actuator',2.2)
  if(toggleTypes.includes(t)){
   const pivot=group(cap,'Hinge',0,0,3.6)
   for(let j=0;j<3;j++)hoop(b,0,0,3.2+j*.68,2.6-j*.4,.52,black,'Boot')
   bulb(pivot,0,0,.55,2.06,steel,'Ball pivot')
   cyl(pivot,0,0,6.7,1.28,12,steel,'Stem')
   if(t==='paddle')box(pivot,0,0,12.5,7,3.2,7,ivory,'Paddle')
   else{
    cyl(pivot,0,0,13.1,1.9,5,steel,'Bat')
    bulb(pivot,0,0,15.5,1.9,steel,'End')
   }
   motion(id,v=>pivot.rotation.x=(r[3]==='2 positions'?(v>0?1:-1):v)*.44)
   if(t==='guard'){
    const frame=part('Guard',3.28),u=q.h/2-1.45
    const cover=group(frame,'Hinge',0,u,22.8)
    for(const a of revisions.mods[p.key].add.filter(m=>m.ref===id&&m.pos)){
     const [X,Y,Z,,rx=0]=a.pos,child=rx?cover:frame
     const o=new T.Mesh(printed(a.file),new T.MeshStandardMaterial({color:red}))
     o.name=a.file;o.position.set(X-x,Y-y-(rx?u:0),Z-(rx?22.8:0));o.rotation.x=rx*rad;child.add(o)
    }
    cyl(cover,0,0,0,.75,q.w+2.5,steel,'Hinge pin').rotation.y=Math.PI/2
    motion(id,v=>cover.rotation.x=-Math.max(0,v)*1.68)
   }
  }else if(rotaryTypes.includes(t)){
   cyl(b,0,0,5.8,2.48,7.4,steel,'Shaft')
   if(!fitted('Fit-knob')&&!fitted('Fit-Outer')){
    for(let j=0;j<(t==='dual'?2:1);j++){
     const size=bezel?5.1:Math.min(8.25,(q.w-1)/2),r=j?size*.68:size,h=bezel||t==='dual'?7:11.7
     const k=group(j?part('Inner knob',3.1):cap,'Grip',0,0,(bezel?5:3.25)+h*(.5+j))
     cyl(k,0,0,0,r,h,black,'Knob',48)
     ridges(k,r,0,h-.86,Math.round(3.7*r))
     cyl(k,0,0,h*.5,r*.88,.6,dark,'Cap',48)
     hoop(k,0,0,h*.5,r*.9,.34,black,'Rim')
     box(k,0,r*.62,h*.5+.39,r*.2,r*.73,.26,ink,'Index')
     cyl(k,r,0,-h*.22,1,.45,steel,'Set screw').rotation.y=Math.PI/2
     if(!bezel)knobTop(k,q,p,r,h*.5+.5)
     if(p.dial==='HSI')legend(k,i===1?'HDG':'CRS',0,-.9,h*.5+.5,7.8,3.4)
     motion(id,v=>k.rotation.z=-(q?.a||0)*rad+(j?-1:1)*v*1.48)
    }
   }
  }else if(!fitted('Fit-Button')){
   const push=group(cap,'Press',0,0,5.25)
   cyl(push,0,0,0,r0*.8,5.5,t==='redcap'?red:black,'Plunger')
   hoop(push,0,0,2.64,r0*.71,.22,t==='redcap'?0xee4c22:dark,'Edge')
   motion(id,v=>push.position.z=5.25-Math.max(v,0)*1.73)
  }
 }
 layers.forEach(({g},i)=>g.userData.layer=i)
 const marker=new T.Box3Helper(new T.Box3(),0x19a88d)
 marker.material.depthTest=false;marker.material.transparent=true;marker.material.opacity=.85;marker.renderOrder=20;if(schematic)root.add(marker)
 const loom=schematic?circuit(p,terms):{g:new T.Group(),focus(){}}
 if(schematic)root.add(loom.g)
 function update({spread,ref,line,wiring,test,isolated,cad,stage,lit,layer:pick}){
  const amount=wiring?0:spread
  if(adi)adi.update({route:'mechanical',mount:true,bank:25*test,tilt:10*test,heading:35*test,command:test*3,director:test*4,slip:test*6,turn:test*5,spread:amount})
  for(const l of layers){
   if(!l.adi)l.g.position.z=amount*l.f*Math.max(14,Math.min(34,p.w*.19))
   l.g.visible=(!l.adi||l.g.visible)&&(!isolated||(pick>=0?l===layers[pick]:cad>=0?l.g.userData.cad===cad:l.id===ref))&&l.stage<=stage&&(!wiring||!/^Fit-(Case|Shell)/.test(l.g.name))
   if(l.g.userData.trial)l.g.visible&&=cad===l.g.userData.cad
   if(l.g.name.includes('Rear IDENT')||l.id&&p.refs.some(r=>r[0]===l.id&&r[6]==='Rear'))l.g.visible&&=wiring||amount>0||ref===l.id
  }
  for(const {id,f,unit} of motions)f((!ref||id===ref)&&(!unit||pick<0||unit===layers[pick].g)?test:0)
  marker.visible=false
  if(!wiring&&!isolated&&stage===3&&(pick>=0||ref||cad>=0)){
   marker.box.makeEmpty()
   for(const l of layers){
    if(l.g.visible&&(pick>=0?l===layers[pick]:cad>=0?l.g.userData.cad===cad:l.id===ref))marker.box.expandByObject(l.g,true)
   }
   if(!marker.box.isEmpty()){marker.box.expandByScalar(1);marker.visible=true}
  }
  for(const m of lights){m.emissiveIntensity=lit?.39:0;m.color.setScalar(lit?.86:.07).multiply(m.emissive)}
  loom.g.visible=wiring;loom.focus(ref,line)
 }
 return {root,layers,loom,update,timer}
}
