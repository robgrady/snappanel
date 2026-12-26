import * as T from 'three'
import {pointers,diameter,face} from './waltham.mjs'
import {group,cyl,box,hoop,put,black,steel,ridges,legend} from '../r2/primitives.js'

const lacquer=0x16181a,ebony=0x0e1113,alloy=0x303337,gilt=0xb38844
const u=diameter/200,r=diameter/2
function turned(g,name,seq,c){
 const geo=new T.LatheGeometry(seq.map(([radius,z])=>new T.Vector2(radius,z)),112)
 geo.rotateX(Math.PI/2)
 return put(g,geo,new T.MeshStandardMaterial({color:c,metalness:.38,roughness:.46,side:T.DoubleSide}),0,0,0,name)
}
function dial(g,part,z,ready){
 const svg=face(part).replace(/width="[^"]+mm" height="[^"]+mm"/,'width="1024" height="1024"')
 let done,fail
 ready.push(new Promise((resolve,reject)=>{done=resolve;fail=reject}))
 const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),done,undefined,fail)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const chapter=part==='chapter'
 const geo=chapter?new T.RingGeometry(80*u,r,144):new T.CircleGeometry(r,144)
 put(g,geo,new T.MeshBasicMaterial({map,alphaTest:.04}),0,0,z,chapter?'Elapsed minute and second track':'Luminous hour numerals')
}
function screw(g,x,y,z,d){
 const node=group(g,'Mounting screw',x,y,z)
 cyl(node,0,0,.02,d+.45,.3,black,'Recess')
 cyl(node,0,0,.44,d,.83,alloy,'Oval head')
 for(const a of [0,1.57])box(node,0,0,.87,d*1.54,d*.24,.09,ebony,'Cross slot').rotation.z=a+.22
}
function hand(g,name,points,z,c,t){
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x*u,-y*u)))
 const mat=c?.startsWith?.('#')?new T.MeshBasicMaterial({color:c}):c
 put(g,new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false}),mat,0,0,z,name)
}
export function waltham(p,ready,layer,motion){
 const hands=[]
 const front=p.key==='FP-30',x=front?0:-38,y=front?0:1
 const part=(name,f,id='C01')=>layer(name,f,id,x,y)
 const fl=part('A-13A-1 · two-point flange',.36)
 const adapter=part('SnapPanel trial adapter',.14)
 const pad=new T.Shape()
 pad.absarc(0,0,36.8,0,2*Math.PI,false)
 for(const [x,y,r]of [[0,0,25.8],[-24.1,24.1,1.75],[24.1,-24.1,1.75],[-21.2,-21.2,2.25],[21.2,21.2,1.8]]){
  const hole=new T.Path();hole.absarc(x,y,r,0,2*Math.PI,true);pad.holes.push(hole)
 }
 put(adapter,new T.ExtrudeGeometry(pad,{depth:1,bevelEnabled:false,curveSegments:72}),0x303438,0,0,0,'Adapter face')
 const flange=new T.Shape()
 const a=30.15,b=24.8
 flange.moveTo(a,b);flange.quadraticCurveTo(a,a,b,a);flange.lineTo(-b,a);flange.quadraticCurveTo(-a,a,-a,b)
 flange.lineTo(-a,-b);flange.quadraticCurveTo(-a,-a,-b,-a);flange.lineTo(b,-a);flange.quadraticCurveTo(a,-a,a,-b);flange.closePath()
 for(const [x,y,r] of [[0,0,24.3],[-24.1,24.1,2.06],[24.1,-24.1,2.06],[-21.2,-21.2,2.1],[21.2,21.2,1.55]]){
  const hole=new T.Path();hole.absarc(x,y,r,0,2*Math.PI,true);flange.holes.push(hole)
 }
 put(fl,new T.ExtrudeGeometry(flange,{depth:1.65,bevelThickness:.27,bevelSize:.25,bevelSegments:3,curveSegments:48}),lacquer,0,0,1.17,'Rounded square flange')
 for(const s of [-1,1])screw(fl,s*24.1,-s*24.1,3,2.6)
 const body=part('Aluminum case study',-2.36)
 cyl(body,0,0,-16.9,25.4,35.6,0x292e30,'Two-inch case',96)
 for(const z of [-1.4,-30.6,-33.5])hoop(body,0,0,z,25.45,.46,0x505457,'Case seam')
 const back=part('Back cover and rate access',-3.32)
 cyl(back,0,0,-35.2,25.38,1.5,alloy,'Dust cap',96)
 for(let j=0;j<3;j++){
  const a=j*2*Math.PI/3
  cyl(back,22*Math.cos(a),22*Math.sin(a),-36.4,1.05,.87,steel,'Cover screw')
 }
 const plaque=group(back,'Reference plaque',0,0,-36.06)
 plaque.rotation.y=Math.PI
 box(plaque,0,0,0,28,15,.31,ebony,'Data plate')
 legend(plaque,'8 DAY CLOCK',0,4,.25,22,3.18)
 legend(plaque,'A-13A-1',0,0,.25,18,3.5)
 legend(plaque,'SIMULATOR STUDY',0,-4.45,.25,23,2.45)
 const d=part('Waltham · hour dial',-.99)
 cyl(d,0,0,1.37,r,.95,ebony,'Black dial',112);dial(d,'dial',1.91,ready)
 for(const sign of [-1,1])screw(d,sign*14.2,sign*11.4,1.98,.72)
 const chapter=part('Raised 60-division chapter ring',.52)
 turned(chapter,'Raised scale carrier',[[19.13,1.9],[19.13,3.12],[r,3.12],[r,1.9],[19.13,1.9]],ebony)
 dial(chapter,'chapter',3.16,ready)
 for(const [j,h]of pointers.entries()){
  const parent=part('H'+(j+1)+' · '+h.style,-.76+j*.32)
  parent.userData.clockHand=true
  const arm=group(parent,h.style,0,0,2.94+.38*j)
  hands.push(arm)
  hand(arm,'Blackened steel',h.outline,0,0x25292c,.19)
  hand(arm,'Light paint',h.tip,.195,h.c,.028)
  cyl(arm,0,0,.13,2.65-j*.43,.31,0x242525,'Arbor sleeve')
  hoop(arm,0,0,.286,2.43-j*.43,.063,0x52544d,'Collar')
  if(j===3){
   cyl(arm,0,0,.36,.81,.18,ebony,'Cap nut')
   cyl(arm,0,0,.49,.31,.19,steel,'Pin')
  }
  motion('C01',v=>arm.rotation.z=-(h.a+v*[5,60,3,180][j])*Math.PI/180,parent)
 }
 const ring=part('Polished bezel and seal',1.46)
 turned(ring,'Crystal seat',[[r-.2,2],[r-.2,5.35],[24.24,5.97],[24.54,6.51],[25.14,6.72],[26.3,6.41],[26.54,5.4],[27.25,4.94],[27.6,4],[27.58,3.01],[r-.2,2]],0x181b1e)
 hoop(ring,0,0,6.5,25.73,.19,0x585950,'Inner lip')
 hoop(ring,0,0,4.89,27.24,.18,0x45494d,'Bezel shoulder')
 const crystal=part('Clock crystal',1.04)
 cyl(crystal,0,0,5.29,23.84,.75,new T.MeshPhongMaterial({color:0xa9bcc2,transparent:true,opacity:.049,depthWrite:false,shininess:92}),'Mineral glass',128)
 put(crystal,new T.RingGeometry(23.21,23.37,96,1,.62,1.68),new T.MeshBasicMaterial({transparent:true,opacity:.23,color:0xc6d8dc}),0,0,5.71,'Edge highlight')
 const wind=front?'B01':'B02',button=front?'B02':'B03'
 const crown=group(part('Winding crown and pull stem',2.04,wind),'Wind / set',-21.2,-21.2,0)
 cyl(crown,0,0,3,3.95,5,lacquer,'Bushing')
 cyl(crown,0,0,6,2.05,3,gilt,'Stem')
 const knob=group(crown,'Brass finger wheel')
 cyl(knob,0,0,8.66,5.27,3.84,gilt,'Turned brass crown',60)
 ridges(knob,5.26,8.68,3.37,48,0xb99757)
 cyl(knob,0,0,10.74,4.64,.66,0x191b1d,'Black cap',48)
 hoop(knob,0,0,10.92,4.65,.26,gilt,'Crown rim')
 motion(wind,v=>{knob.position.z=1.1*Math.abs(v);knob.rotation.z=-v*2})
 const stem=group(part('Stopwatch pushpiece',1.89,button),'Timer',21.2,21.2,0)
 cyl(stem,0,0,4.05,3.35,3.3,black,'Return sleeve')
 cyl(stem,0,0,6.4,1.63,3.8,gilt,'Push rod')
 const press=group(stem,'Start · stop · reset')
 cyl(press,0,0,8.74,3.32,2.86,gilt,'Button',48)
 hoop(press,0,0,10,3.16,.22,0xc9aa75,'Wear rim')
 cyl(press,0,0,10.24,3.04,.28,0x84683e,'Cap',48)
 motion(button,v=>press.position.z=-Math.max(0,v)*1.56)
 return {hands,press}
}
