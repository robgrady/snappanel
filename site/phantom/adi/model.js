import * as T from 'three'
import {shape as printed} from '../../b1/live.js'
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import parts from '../../../prototypes/R3.7/Front-Panel/PH-03/ADI/parts.json'
const rad=Math.PI/180
function polar(sign){
 const cv=document.createElement('canvas');cv.width=cv.height=2048
 const c=cv.getContext('2d');c.translate(1024,1024);c.scale(11,11)
 const ink=sign>0?'#151516':'#ecebdd',paper=sign>0?'#dedcca':'#252929'
 c.fillStyle=paper;c.fillRect(-94,-94,188,188)
 c.strokeStyle=ink;c.fillStyle=ink
 function line(x,y,X,Y,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.stroke()}
 function label(s,x,y,size){
  c.save();c.translate(x,y);c.rotate(sign>0?-Math.PI/2:Math.PI/2);c.scale(.88,1)
  c.fillStyle=ink;c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(s,0,0);c.restore()
 }
 for(let i=0;i<12;i++){
  c.save();c.rotate(-i*Math.PI/6)
  const cardinal=i%3===0
  const symbol=cardinal?'NESW'[i/3]:String(i*3)
  if(cardinal){line(0,0,9,0,2.7);label(symbol,14,0,7.8)}
  for(let j=cardinal?2:3;j<=9;j++){
   const x=j*10,b=j%3===0?4.8:2
   if(j>3||cardinal&&j>=2)line(j===2?18:x-10,0,x,0,.85)
   line(x,-b,x,b,j%3===0?1.15:.9)
  }
  if(!cardinal)label(symbol,43,4.7,5.5)
  if(sign>0)label(symbol,82,0,6.2)
  for(let z=1;z<3;z++){
   c.save();c.rotate(-z*Math.PI/18)
   line(86,0,90,0,.5)
   if(sign>0)label(String(i*3+z),86,0,2.8)
   c.restore()
  }
  c.restore()
 }
 c.beginPath();c.arc(0,0,4,0,7);c.fill()
 c.fillStyle=paper;c.beginPath();c.arc(0,0,1.9,0,7);c.fill()
 c.fillStyle=ink;c.beginPath();c.arc(0,0,1.3,0,7);c.fill()
 c.beginPath();c.arc(0,0,89.7,0,7);c.lineWidth=1.6;c.stroke()
 const m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m
}
function globe(sign){
 const geo=printed(sign>0?'FP-04-06-Globe-N-marked':'FP-04-07-Globe-S-marked').rotateX(-sign*Math.PI/2)
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2))
 const {position:v,uv}=geo.attributes
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i),h=Math.sqrt(x*x+z*z)
  const r=Math.atan2(h,Math.abs(y))/rad*11/2048/(h||1)
  uv.setXY(i,.5+x*r,.5-z*r*sign)
 }
 return new T.Mesh(geo,new T.MeshStandardMaterial({map:polar(sign),roughness:.62}))
}
export function instrument(){
 const root=new T.Group(),layers=[],trim=[],flags=[]
 const group=(p,n,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);g.name=n;p.add(g);return g}
 const layer=(n,f,route='common')=>{const g=group(root,n);layers.push({g,f,route});return g}
 const palette={}
 for(const [k,color,metalness=.15,roughness=.67] of [
  ['flange',0x25262a,.45,.57],['tunnel',0x16181b,.32],['shade',0x111317,.1],['steel',0x6c7172,.65,.39],['ivory',0xe4e4da,.08,.42],['rubber',0x090a0c],['adapter',0x465054],['gold',0xffcd48,.17],['white',0xfffae6,.12],['red',0xc24120],['orange',0xffa12c],['dark',0x07080b]]){
  palette[k]=new T.MeshStandardMaterial({color,metalness,roughness})
 }
 palette.glass=new T.MeshPhysicalMaterial({color:0x9fbad0,transparent:true,opacity:.054,depthWrite:false,roughness:.22,metalness:.1})
 function put(p,n,geo,x,y,z,m){
  const a=new T.Mesh(geo,typeof m==='string'?palette[m]:m)
  a.position.set(x,y,z);a.name=n;p.add(a);return a
 }
 function box(p,n,x,y,z,w,h,d,m){return put(p,n,new T.BoxGeometry(w,h,d),x,y,z,m)}
 function cylinder(p,n,x,y,z,r,d,m){return put(p,n,new T.CylinderGeometry(r,r,d,64).rotateX(Math.PI/2),x,y,z,m)}
 function sphere(p,n,x,y,z,r,m){return put(p,n,new T.SphereGeometry(r,32,20),x,y,z,m)}
 function segment(p,n,a,b,r,m){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A)
  const node=cylinder(p,n,...A.lerp(B,.5).toArray(),r,v.length(),m)
  node.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v.normalize());return node
 }
 function poly(p,n,pts,z,m,t=.32){
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  return put(p,n,new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false}),0,0,z,m)
 }
 palette.white.emissive.setHex(0x706c5b);palette.gold.emissive.setHex(0x71510b)
 palette.orange.emissive.setHex(0x904512);palette.red.emissive.setHex(0x461509)
 const wheel=layer('Trim • fluted grip',4)
 const grip=group(wheel,'Trim axis',45,-44,0)
 for(const part of parts){
  let {name,kind,layer:f,route,v}=part
  if(kind==='video')continue
  const parent=kind==='ivory'||name.startsWith('10-')?grip:layer(name,f,route)
  let geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setIndex(part.f);geom=toCreasedNormals(geom,.58)
  if(parent===grip)geom.translate(-45,44,0)
  const a=put(parent,name,geom,0,0,0,kind)
  if(kind==='flange'){
   const tex=document.createElement('canvas');tex.width=tex.height=1024
   const ctx=tex.getContext('2d');let seed=2451
   const rand=()=>((seed=seed*16807%2147483647)/2147483647)
   ctx.fillStyle='#353639';ctx.fillRect(0,0,1024,1024)
   for(let k=0;k<145000;k++){
    ctx.fillStyle=rand()>.5?'#201f2477':'#59575445'
    ctx.fillRect(rand()*1024,rand()*1024,rand()*2,rand()*2)
   }
   for(let i=0;i<780;i++){
    ctx.fillStyle='#d8cbb67a';ctx.save();ctx.rotate(0);const side=i%4,x=rand()*1024,y=rand()**4*10
    ctx.fillRect(...[[x,y],[y,x],[1024-y,x],[x,1024-y]][side],rand()*3,rand()*4);ctx.restore()
   }
   const texmap=new T.CanvasTexture(tex);texmap.colorSpace=T.SRGBColorSpace
   const pos=geom.attributes.position,uv=[]
   for(let i=0;i<pos.count;i++)uv.push(.5+pos.getX(i)/127,.5+pos.getY(i)/127)
   geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   a.material=new T.MeshStandardMaterial({color:0xffffff,map:texmap,metalness:.32,roughness:.61})
  }
 }
 const body=layer('Case • external envelope',-5,'case')
 function can(z,t,w,h,r,m){
  const shape=new T.Shape(),x=w/2,y=h/2
  shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y)
  if(z>-182){
   const hole=new T.Path();hole.absarc(0,3,56.2,0,Math.PI*2,true);shape.holes.push(hole)
  }
  return put(body,'Rounded housing',new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:true,bevelSize:.5,curveSegments:60,bevelThickness:.45,bevelSegments:3}),0,0,z,m)
 }
 can(-181,145,119,118,29,'flange');can(-36,29,121,120,25,'tunnel')
 for(const z of [-14,-22,-30,-37,-157,-176])can(z,2,122,121,25,'flange')
 can(-200,18,119,118,24,'tunnel')
 for(const i of [-1,1]){
  box(body,'Longitudinal seam',i*58,0,-109,5,5,181,'tunnel')
  cylinder(body,'Connector seat',i*31,-27,-201,17,7,'steel')
  cylinder(body,'Connector',i*31,-27,-208,14,13,'tunnel')
  for(let j=0;j<12;j++)cylinder(body,'Contact',i*31+9*Math.cos(j*Math.PI/6),-27+9*Math.sin(j*Math.PI/6),-215,.8,2,'gold')
 }
 for(const z of [-55,-143]){
  for(const i of [-1,1])cylinder(body,'Rear screw',i*42,40,z,2,2,'steel')
 }
 const tag=document.createElement('canvas');tag.width=640;tag.height=340
 const tc=tag.getContext('2d');tc.fillStyle='#b7b4a0';tc.fillRect(0,0,640,340);tc.fillStyle='#353432';tc.font='bold 33px monospace'
 ;['INDICATOR   ATTITUDE','ARU-11/A    •    FP-04','MODEL   4060P','SNAPPANEL    R1','SIMULATOR ONLY'].forEach((v,i)=>tc.fillText(v,38,60+56*i))
 const tm=new T.CanvasTexture(tag);tm.colorSpace=T.SRGBColorSpace
 const plaque=put(body,'Simulator identity',new T.PlaneGeometry(64,34),-2,59.8,-92,new T.MeshStandardMaterial({map:tm}))
 plaque.rotation.x=-Math.PI/2
 const behind=layer('Globe • polar shells',-3,'mechanical')
 const roll=group(behind,'Roll',0,3,-59),pitch=group(roll,'Pitch'),az=group(pitch,'Heading')
 for(const {g} of layers)if(/^(17-|18-)/.test(g.name)){
  g.userData.fixture=true
 }
 for(const sign of [1,-1]){const half=globe(sign);half.name=sign>0?'Light hemisphere':'Dark hemisphere';az.add(half)}
 const shadow=layer('Recess shading',-1.98,'mechanical')
 const fade=document.createElement('canvas');fade.width=fade.height=512
 const pen=fade.getContext('2d'),gr=pen.createRadialGradient(251,249,50,256,256,256)
 for(const [j,v] of [[0,0],[.5,.025],[.73,.09],[.88,.26],[.96,.5],[1,.85]])gr.addColorStop(j,'rgba(0,0,0,'+v+')')
 pen.fillStyle=gr;pen.fillRect(0,0,512,512)
 put(shadow,'Recess penumbra',new T.CircleGeometry(36.6,128),0,3,-16.35,new T.MeshBasicMaterial({map:new T.CanvasTexture(fade),depthWrite:false,transparent:true}))
 const marks=layer('Bank graduations',-2,'mechanical')
 put(marks,'Outer lining',new T.RingGeometry(45.65,46.5,160),0,3,-20.1,'shade')
 const index=group(marks,'Bank index',0,3,-19.65)
 for(const angle of [-90,-60,-45,-30,-20,-10,10,20,30,45,60,90]){
  const n=group(index,'Bank '+angle);n.rotation.z=angle*rad
  const major=angle%30===0
  box(n,'Graduation',0,-(major?41:40),0,major?1.15:.55,major?6:3.7,.2,'white')
 }
 poly(index,'Zero triangle',[[-2,-44],[2,-44],[0,-38]],0,'white')
 const bezel=layer('Turned bezel',0)
 for(const [r,z,t] of [[52,-7.45,.41],[50,-9.22,.42],[46.5,-12.7,.48]])put(bezel,'Machined step',new T.TorusGeometry(r,t,12,180,2*Math.PI-.68).rotateZ(-Math.PI/2+.34),0,3,z,'tunnel')
 const pointer=layer('Roll reference',-1.85,'mechanical')
 const ref=group(pointer,'Pointer pivot',0,3,-17)
 for(const i of [-1,1])poly(ref,'Roll pointer',[[i*30,0],[i*35,1.6],[i*35,-1.6]],0,'white')
 const upper=group(pointer,'Heading index',0,3,-16.9)
 poly(upper,'Top reference',[[-1.6,33],[1.6,33],[0,37]],0,'white')
 const cues=layer('Steering and datum',-.85,'mechanical')
 const symbol=group(cues,'Miniature aircraft',0,3,-11)
 const line=[[-37,-1],[-22,-1],[-19,0],[-9,0],[-5,-3.7],[-1,0],[1,0],[5,-3.7],[9,0],[19,0],[23,-1],[37,-1]]
 for(let i=1;i<line.length;i++){
  for(const [z,r,m] of [[0,.85,'dark'],[.5,.52,i<=2||i>=10?'shade':'white']]){
   segment(symbol,'Wings',[...line[i-1],z],[...line[i],z],r,m)
   sphere(symbol,'Elbow',...line[i],z,r,m)
  }
 }
 const hbar=group(cues,'Pitch command',0,3,-12.7),vbar=group(cues,'Bank command',0,3,-14.3)
 box(hbar,'Pitch bar',0,0,0,49,.93,.55,'gold');box(vbar,'Bank bar',0,0,0,.94,47,.55,'gold')
 for(const [p,seq] of [[hbar,[[24.5,0],[29,3.5],[36,3.5]]],[vbar,[[0,23.5],[-3.5,27.5],[-3.5,36]]]]){
  for(let i=1;i<seq.length;i++)segment(p,'Pivot arm',[...seq[i-1],0],[...seq[i],0],.43,'dark')
 }
 const flag=layer('Warning shutters',-.5,'mechanical')
 const off=group(flag,'ATT OFF',-34,-19,-10)
 off.rotation.z=.42
 poly(off,'Amber vane',[[-3,8],[2,8],[2,-7],[0,-9],[-3,-5]],0,'orange')
 const cv=document.createElement('canvas');cv.width=96;cv.height=324
 const ctx=cv.getContext('2d');ctx.fillStyle='#201a16';ctx.font='bold 96px Arial';ctx.textAlign='center'
 ;[...'OFF'].forEach((s,i)=>ctx.fillText(s,48,86+102*i))
 put(off,'OFF',new T.PlaneGeometry(4.2,13),-.48,.2,.4,new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true}))
 const top=group(flag,'Upper shutter',-1,40,-10)
 top.rotation.z=-.19;box(top,'Flag',0,0,0,9,4,.6,'red');cylinder(top,'Hinge',-4,4,0,1.3,1,'steel')
 const left=group(flag,'Displacement flag',-39,3,-10);left.rotation.z=-.18;box(left,'Flag',0,0,0,4,9,.6,'red')
 const gs=group(flag,'Vertical displacement',-42,3,-8.6)
 poly(gs,'Pointer',[[-1,0],[.5,1],[3,1],[3,-1],[.5,-1]],0,'white')
 const ticks=layer('Displacement scale',0)
 for(let j=-2;j<=2;j++)cylinder(ticks,'Deviation dot',-45,3+j*10,-9,.52,.5,'white')
 const slip=layer('Turn and slip',-.65)
 const bead=sphere(slip,'Slip ball',0,-46.8,-17,2.35,'ivory')
 for(const j of [-1,1]){
  box(slip,'Center',j*3,-46.8,-14,.45,5,.3,'white')
  box(slip,'Slip stripe',j*12.4,-47.9,-14,5.4,2,.3,'white')
 }
 const turn=group(slip,'Turn',0,-50.9,-7.45)
 poly(turn,'Turn index',[[-2.6,1.4],[2.6,1.4],[2.6,-.3],[1.4,-2.4],[-1.4,-2.4],[-2.6,-.3]],0,'white')
 const outer=layer('Lip details',.3)
 for(const j of [-1,1]){
  for(const y of [-56,56]){
   const ring=put(outer,'Counterbore wear',new T.TorusGeometry(4.92,.13,8,60),j*56,y,.015,'steel')
   put(outer,'Mount shoulder',new T.RingGeometry(2.62,4.85,64),j*56,y,-3.18,'steel')
  }
 }
 for(const i of [-1,1])box(outer,'Turn mark',i*1.8,-48.7,-7.3,2.3,.8,.25,'white')
 const plate=layer('Trim hardware',3)
 for(const [x,y] of [[38,-51],[52,-37]]){
  cylinder(plate,'Fastener',x,y,2.55,1.65,1.1,'steel')
  for(const a of [.4,1.97])box(plate,'Recess',x,y,3.16,2.2,.5,.1,'rubber').rotation.z=a
 }
 cylinder(plate,'Witness',35.5,-35.75,.22,1.85,.4,'white')
 const glassLight=layer('Glass highlight',1)
 const shine=document.createElement('canvas');shine.width=shine.height=512
 const paint=shine.getContext('2d'),wash=paint.createLinearGradient(100,32,186,465)
 wash.addColorStop(0,'rgba(123,176,216,.12)');wash.addColorStop(.28,'rgba(214,234,245,.035)');wash.addColorStop(.42,'rgba(220,238,248,0)');wash.addColorStop(1,'rgba(223,236,247,.02)')
 paint.fillStyle=wash;paint.fillRect(0,0,512,512)
 put(glassLight,'Coating',new T.CircleGeometry(51.75,128),0,3,-6.98,new T.MeshBasicMaterial({map:new T.CanvasTexture(shine),transparent:true,depthWrite:false}))
 const lcd=layer('Video image',-2.5,'screen')
 const vid=cylinder(lcd,'Active circle',0,3,-18.7,45.8,1,'shade')
 function update(state){
  const {photo,bank,tilt,heading,spread,route,caseOn,mount}=state
  for(const {g,f,route:r} of layers){
   g.visible=r==='common'||r===route||(r==='case'&&caseOn)||(r==='mount'&&mount)
   g.position.z=f*spread*28
  }
  for(const {g} of layers)if(g.userData.fixture)g.visible=route==='mechanical'&&spread>0&&!photo&&!bank&&!tilt
  roll.rotation.z=(photo?86:bank)*rad
  pitch.rotation.x=(photo?66:tilt)*rad
  az.rotation.y=(photo?-69:heading-90)*rad
  ref.rotation.z=(photo?-5:bank)*rad
  grip.rotation.z=photo?.32:0
  upper.visible=!photo;flag.visible=photo&&route==='mechanical'
  hbar.position.y=photo?4.4:3+state.director
  vbar.position.x=photo?1.6:state.command
  bead.position.x=state.slip;turn.position.x=state.turn
  return vid
 }
 return {root,update,vid,layers}
}


export function installedADI(){
 const m=instrument()
 const state={route:'mechanical',bank:0,tilt:0,heading:0,director:0,command:0,slip:0,turn:0,spread:0,mount:true}
 m.update(state)
 for(const {g} of m.layers)if(!g.visible)m.root.remove(g)
 return {...m,spread:v=>m.update({...state,spread:v})}
}
