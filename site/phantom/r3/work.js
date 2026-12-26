// Visual instruments in millimetres. Use the kit STEP files for fabrication.
import * as T from 'three'
import {group,box,cyl,put,hoop,legend,bulb,ridges,link,black,steel,brass,brown,ink,transparent} from '../r2/primitives.js'
const basalt=0x141819,coal=0x202427,edge=0x484f50,nickel=0x9d9d8e,ivory=0xeadfbb,rust=0xbc3623
const tau=Math.PI*2
const axis=(degrees,r)=>[Math.sin(degrees*Math.PI/180)*r,Math.cos(degrees*Math.PI/180)*r]
import {shape as printed} from '../../b1/live.js'
function bezel(g,profile,mat,name){
 const geo=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),88)
 geo.rotateX(Math.PI/2)
 return put(g,geo,new T.MeshStandardMaterial({color:mat,side:T.DoubleSide,roughness:.52,metalness:.28}),0,0,0,name)
}
function fastener(g,x,y,z,r=2.4,col=edge){
 const p=group(g,'Captive screw',x,y,z)
 cyl(p,0,0,0,r+.37,.42,0x0c1011,'Seat',20)
 cyl(p,0,0,.51,r,.68,col,'Crown',20)
 box(p,0,0,.89,r*1.61,.51,.11,0x0e1112,'Drive').rotation.z=(x+y)*.053
}
function surround(g,w,h,r,z,lip,d,col,name){
 const path=(s,W,H,R)=>{
  const x=W/2,y=H/2,a=Math.min(y*.98,x*.98,R)
  s.moveTo(x-a,y);s.lineTo(-x+a,y);s.quadraticCurveTo(-x,y,-x,y-a)
  s.lineTo(-x,-y+a);s.quadraticCurveTo(-x,-y,-x+a,-y)
  s.lineTo(x-a,-y);s.quadraticCurveTo(x,-y,x,-y+a);s.lineTo(x,y-a);s.quadraticCurveTo(x,y,x-a,y)
 }
 const shape=new T.Shape(),bore=new T.Path()
 path(shape,w,h,r);path(bore,w-2*lip,h-2*lip,Math.max(.5,r-lip));shape.holes.push(bore)
 return put(g,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:5}),col,0,0,z,name)
}
function lens(g,r,z){
 const geom=new T.SphereGeometry(r*2.8,56,10,0,tau,0,Math.asin(1/2.8))
 geom.rotateX(Math.PI/2)
 put(g,geom,new T.MeshPhongMaterial({color:0x8dabc1,transparent:true,opacity:.053,depthWrite:false,shininess:110,specular:0x8b908f}),0,0,z-2.8*r,'Crowned glass')
 const glint=new T.MeshBasicMaterial({color:0xacc4ce,transparent:true,opacity:.28,depthWrite:false})
 put(g,new T.RingGeometry(.949*r,.965*r,46,1,.58,.94),glint,0,0,z-r*.15,'Edge reflection')
}
function drive(g,r,k){
 const radius=Math.min(18,r*.57)
 cyl(g,0,0,-26,radius,4,0x4e5758,'Movement flange',48)
 cyl(g,0,0,-33,radius*.84,11,0x3b4241,'Movement envelope',40)
 for(const z of [-28,-37])hoop(g,0,0,z,radius*.84,.48,steel,'Retaining band')
 cyl(g,0,0,-39,radius*.59,1.4,black,'Insulator')
 for(const [angle,x] of [[45,1],[225,-1]]){
  const [u,v]=axis(angle,radius*.92)
  cyl(g,u,v,-28,1.1,1.2,nickel,'Flange screw')
 }
 for(let i=0;i<6;i++){
  const [u,v]=axis(i*60,radius*.33)
  cyl(g,u,v,-41,.62,3.1,brass,'Connector study',10)
 }
 const label=group(g,'Rear identification',0,-r*.77,-25)
 label.rotation.y=Math.PI
 box(label,0,0,0,Math.min(25,r),6,1,basalt,'Identification strip')
 legend(label,k,0,0,.54,Math.min(21,r*.92),4.1,'#bfc4b7')
}
function drum(g,r,x,y,chars,w,h){
 const k=r/100,s=group(g,'Counter '+chars,x*k,-y*k,-7.27)
 const W=w*chars.length*k,H=h*1.48*k
 box(s,0,0,0,W+3*k,H+3*k,.11,0x080b0c,'Drum aperture')
 ;[...chars].forEach((digit,i)=>{
  const u=(i-(chars.length-1)/2)*w*k
  box(s,u,0,.08,w*k-.24,H,.07,0x272928,'Number wheel')
  legend(s,digit,u,0,.17,w*k*.81,H*.92,'#eee9d6')
 })
 for(const sign of [-1,1])box(s,0,sign*(H/2+.18),.12,W+.6,.34,.1,edge,'Recess lip')
}
function relief(part,t,r,id,motion){
 const p=part('Mechanical indications',-1.72)
 if(t==='ALT'){
  drum(p,r,-46,-2,'01',17,18);drum(p,r,-16,-2,'0',13,23);drum(p,r,41,26,'2992',9,10)
 }else if(t==='HSI'){
  drum(p,r,-29,72,'090',7.8,10);drum(p,r,29,72,'229',7.8,10)
  const flags=part('Heading bug and course bar',-1.13)
  const bar=group(flags,'Deviation bar',0,0,-6)
  box(bar,0,0,0,.88,r*.38,.36,ivory,'CDI')
  motion(id,v=>bar.position.x=r*(.02+v*.11))
  for(const s of [-1,1])box(flags,0,r*.355*s,-6.2,1.15,r*.28,.5,ivory,'Course arrow stem').rotation.z=.085
  const aircraft=part('Miniature aircraft',-.88)
  for(const [x,y,w,h]of [[0,2,1.6,36],[0,2,32,1.8],[0,-12,14,2]])box(aircraft,x*r/100,y*r/100,-5,w*r/100,h*r/100,.36,ivory,'Lubber and datum')
 }else if(t==='FUEL')drum(p,r,0,17,'0590',18,20)
 else if(t==='BDHI')drum(p,r,31,0,'000',8,10)
 else if(t==='ILS'){
  drum(p,r,0,-74,'230',10,13)
  const lamp=part('Marker test lens',1.92)
  const v=r*.81
  for(const [z,R,h,col]of [[1,9.3,2,black],[3,8,3,steel],[5,6.9,2,black]])cyl(lamp,v,v,z,R,h,col,'Marker bezel')
  bulb(lamp,v,v,5.8,5.25,0x742d1a,'Marker lamp').scale.z=.46
  hoop(lamp,v,v,6,5.3,.64,nickel,'Lens retainer')
  legend(lamp,'MARKER',v,v-12,1.05,18,3.4)
 }else if(t==='TURN'){
  const tube=part('Inclinometer',-.87)
  const k=r/100,ball=bulb(tube,0,-39*k,-5,8*k,0xcac9b8,'Slip ball')
  for(const s of [-1,1])box(tube,13*s*k,-39*k,-3,1,28*k,.36,steel,'Slip index')
  motion(id,v=>ball.position.x=k*(5+v*24))
 }else if(t==='STBY'){
  const sphere=part('Attitude drum',-1.47)
  // The attitude scale rotates independently of the fixed datum and glass.
  const cage=group(sphere,'Bank gimbal',0,0,-6.6),roll=group(cage,'Pitch gimbal')
  const R=r*.71
  for(const s of [1,-1]){
   const geo=new T.SphereGeometry(R,56,24,0,tau,s===1?0:Math.PI/2,Math.PI/2)
   const sky=put(roll,geo,s===1?0x9fa7ac:0x24282a,0,0,0,s===1?'Upper hemisphere':'Lower hemisphere')
  }
  for(let j=-6;j<=6;j++){
   const y=R*j*.123,z=R*Math.sqrt(1-(y/R)**2)
   const w=j===0?1.92:j%2?.31:.77
   const l=box(roll,0,y,z+.4,R*w,j===0?1:.39,.25,j>0?0x1a2224:ink,'Pitch graduation')
   if(Math.abs(j)===4)legend(roll,'3     0',0,y+Math.sign(y)*2.3,z+.55,R*.84,3,j>0?'#1d2425':'#fffde7')
  }
  cage.scale.z=.08
  motion(id,v=>{cage.rotation.z=v*.55;roll.rotation.x=v*.37})
  const plane=part('Cage reference',-.82)
  for(const s of [-1,1]){
   box(plane,r*.42*s,0,-3.5,r*.62,1.8,.52,black,'Horizon bar')
   box(plane,r*.42*s,0,-3.18,r*.62,.8,.34,ivory,'Wing reference')
   box(plane,r*.057*s,-.044*r,-3.16,r*.15,.91,.31,ivory,'V datum').rotation.z=s*.64
  }
 }
}
export function gauge(part,p,q,id,motion){
 const r=q.hole[0]*.5,t=q.s==='ATT'?'STBY':q.s,crt=t==='DSCG'||t==='RWR'
 const ring=part('Turned bezel and retaining ring',1.21)
 const lip=p.key.startsWith('WS-')?5:4
 const R=r+Math.min(3,(q.w-2*r)/2-.18)
 bezel(ring,[[r-.46,lip-.1],[r-.27,lip+1.04],[r+.33,lip+1.71],[R-.67,lip+1.78],[R,lip+.88],[R,lip-.12],[r-.46,lip-.1]],0x252729,'Stepped front bezel')
 hoop(ring,0,0,lip+1.41,r+.45,.34,0x526064,'Inner retaining wire')
 hoop(ring,0,0,lip+.74,R-.16,.3,black,'Outer seam')
 const glass=part('Curved optical cover',.38)
 lens(glass,r-.46,lip+.36)
 // Fine lock screws and the clock setting rim are distinct from the carrier screws.
 if(q.w>56){
  for(const a of [45,135,225,315]){
   const [x,y]=axis(a,r+1.45)
   fastener(ring,x,y,lip+1.77,.88,0x434949)
  }
 }
 if(['RPM','EGT','FLOW','NOZZLE','OIL','HYD','BOOST','AIR','TRIM','G','CABIN','PSI','OXY','AOA','VVI'].includes(t)){
  const clamp=part('Bezel clamps',1.73)
  for(const a of [0,180]){
   const [x,y]=axis(a,r+1.45)
   const clip=new T.Mesh(printed('Bezel-clip'),new T.MeshStandardMaterial({color:basalt,roughness:.64}))
   clip.name='Bezel-clip';clip.position.set(x,y,lip+1.76);clamp.add(clip)
  }
 }
 if(t==='RADAR'){
  const frame=part('Warning and test indicator',1.74)
  const X=r*.72,Y=-r*.76
  cyl(frame,X,Y,8,5.2,5,black,'Test housing')
  cyl(frame,X,Y,11,3.85,2,0xb65418,'Low altitude light')
  hoop(frame,X,Y,11.8,4,.5,nickel,'Crimp ring')
 }
 if(crt){
  const shade=part('CRT glare shroud',1.88)
  const h=t==='RWR'?11:15
  bezel(shade,[[r+.5,lip+1],[r-.9,lip+3],[r-.58,h],[r+.16,h+1.9],[r+1.4,h+1.8],[r+1.88,h],[r+1.86,lip+1],[r+.5,lip+1]],0x121719,'Rubber boot')
  hoop(shade,0,0,h+1.54,r+.65,.81,0x303331,'Rolled hood edge')
  const grid=part('Phosphor and filter',-.61)
  for(let i=0;i<46;i++){
   const y=(i-22.5)*r/24
   box(grid,0,y,-5.3,2*Math.sqrt(r*r-y*y)*.99,.07,.03,0x152623,'Raster')
  }
  if(t==='RWR')for(let i=0;i<12;i++){
   const [x,y]=axis(i*30,r*.89)
   box(grid,x,y,-5,.61,r*.062,.24,0x719682,'Bearing index').rotation.z=-i*Math.PI/6
  }
 }else relief(part,t,r,id,motion)
 drive(part('Rear movement and connector study',-4),r,p.key)
}

function stripes(g,x,y,z,w,h){
 box(g,x,y,z,w,h,1.2,0xe8b324,'Yellow grip panel')
 const h0=Math.min(h*.22,4.6)
 for(let j=-w/2+h0*1.25;j<w/2-h0*.9;j+=2.2*h0){
  const a=Math.min(h0*1.4,w*.14),r=Math.min(h0*1.12,w*.12)
  const shape=new T.Shape([new T.Vector2(j-a*.5,-h/2),new T.Vector2(j+a*.5,-h/2),new T.Vector2(j+a*.5+r,h/2),new T.Vector2(j-a*.5+r,h/2)])
  put(g,new T.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false}),black,x,y,z+.63,'Black diagonal')
 }
}
export function scope(part,motion,id){
 const front=part('DSCG eyecup',1.37)
 // Squircle opening flares from the rectangular display into the rounded hood.
 const n=88,v=[],f=[]
 for(const [x,y,z,p]of [[76,65,1,.6],[74,62,9,.72],[69,53,25,.91],[70,54,36,.97],[72,56,39,.96],[75,59,39,.93],[78,62,36,.86],[81,65,18,.7],[81,66,1,.5]]){
  for(let i=0;i<n;i++){
   const a=i*tau/n,curve=t=>Math.sign(t)*Math.abs(t)**p
   v.push(x*curve(Math.cos(a)),y*curve(Math.sin(a)),z)
  }
 }
 for(let ring=0;ring<8;ring++)for(let i=0;i<n;i++){
  const a=ring*n+i,b=ring*n+(i+1)%n
  f.push(a,b,b+n,a,b+n,a+n)
 }
 const form=new T.BufferGeometry();form.setAttribute('position',new T.Float32BufferAttribute(v,3));form.setIndex(f);form.computeVertexNormals()
 put(front,form,new T.MeshStandardMaterial({color:0x171a1d,side:T.DoubleSide,roughness:.69}),0,0,0,'Flared light seal')
 for(const x of [-86,86])for(const y of [-46,46])fastener(front,x,y,4,3,0x4e5355)
 const glass=part('Contrast filter',-.36)
 lens(glass,54,5)
 const phos=part('Range gates and sweep',-1.31)
 for(const s of [-1,1])for(let i=0;i<9;i++){
  box(phos,s*48,(i-4)*8,-6.5,i%2?2:4,.44,.22,0x78b680,'Range mark')
 }
 const line=group(phos,'Scope trace',0,-22,-6.9)
 box(line,0,23,0,.43,46,.25,0x5baf75,'Sweep')
 motion(id,v=>line.rotation.z=-.53+v*.68)
}
export function combiner(part){
 const pane=part('Combiner glass',1.33)
 const glass=new T.MeshPhongMaterial({color:0x649b9a,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide,shininess:100})
 box(pane,0,0,1,131,99,3,glass,'Combiner')
 for(const sign of [-1,1]){
  box(pane,sign*66,0,2.2,2,101,5,edge,'Edge clamp')
  box(pane,sign*64.3,0,2.55,1,98,1,0x84a7a5,'Ground edge')
  for(const y of [-41,41])fastener(pane,sign*69,y,1,2.1)
 }
 const pattern=part('Sight ring and reticle',1.66)
 const glow=new T.MeshBasicMaterial({color:0xffac41})
 hoop(pattern,0,-2,4,21.4,.36,glow,'Reticle')
 for(let i=0;i<12;i++){
  const [x,y]=axis(i*30,24)
  box(pattern,x,y-2,4,.85,i%3?2.9:7,.28,glow,'Sight graduation').rotation.z=-i*Math.PI/6
 }
 cyl(pattern,0,-2,4,.77,.21,glow,'Pipper')
}
export function indexer(part,q,lights){
 const ball=part('Angle indexer lamp',1.42)
 const r=Math.min(11.25,q.w*.385)
 const s=q.s,shade=s==='ON'?0xe7b33b:s==='HIGH'?0x4bcc79:0xe34a32
 cyl(ball,0,0,2,r,4,0x090e0c,'Lamp shroud',48)
 cyl(ball,0,0,4,r-1,1,0x152018,'Recessed lens',48)
 hoop(ball,0,0,4.5,r-1,.56,edge,'Lip')
 const m=new T.MeshStandardMaterial({color:shade,emissive:shade,emissiveIntensity:.62})
 lights.push(m)
 if(s==='ON')hoop(ball,0,0,4.66,r*.45,1.1,m,'On-speed circle')
 else for(const sign of [-1,1]){
  box(ball,sign*r*.26,0,4.77,r*.78,1.85,.42,m,'Chevron').rotation.z=sign*(s==='HIGH'?1:-1)*.76
 }
}
export function command(part,id,motion){
 const g=part('Command selector escutcheon',1.1)
 cyl(g,0,0,1,18,2,0x323639,'Face boss')
 for(const a of [-45,45,135,225]){
  const [x,y]=axis(a,14);fastener(g,x,y,2.1,1.75)
 }
 const grip=group(part('Striped command selector',2.8),'Selector',0,0,7)
 const pad=group(grip,'Caution stripe stock')
 pad.rotation.z=Math.PI/2;stripes(pad,0,0,0,73,13)
 for(const s of [-1,1]){
  box(grip,0,s*22,1.12,8,26,1.1,0x15191b,'Inscription')
  ;[...(s>0?'PILOT':'TURN')].forEach((a,j)=>legend(grip,a,0,s*22+9.3-j*4.8,1.8,3.6,5,'#f4c73d'))
 }
 cyl(grip,0,0,2.7,10,5,edge,'Selector boss')
 cyl(grip,0,0,5.4,7,1.3,black,'Recess')
 cyl(grip,0,0,6.1,4.2,.9,steel,'Socket',6)
 cyl(grip,0,0,6.64,2.6,.24,black,'Hex drive',6)
 motion(id,v=>grip.rotation.z=v>0?Math.PI/2*v:0)
}
export function windowFrame(part,q,p){
 const [w,h]=q.hole
 const frame=part('Window escutcheon',.66)
 surround(frame,w+4,h+4,2.25,.1,2,1.6,basalt,'Counter bezel')
 surround(frame,w+1.5,h+1.5,.84,1.7,.74,.46,edge,'Insert rim')
 if(w>=34)for(const s of [-1,1])fastener(frame,s*(w/2+1.15),0,1.8,.71,steel)
 if(p.key==='WS-03D'){
  box(frame,0,0,-4.1,w,h,.6,new T.MeshPhongMaterial({color:0x638974,opacity:.12,transparent:true,depthWrite:false}),'Green display filter')
 }
}
export function caseDetail(layer,p){
 if(p.key==='FP-04')return
 const body=layer('Perimeter and edge seals',0,'',0,0,1)
 const side=p.mounts?.length
 const rail=side?.72:.51
 surround(body,p.w-.22,p.h-.22,1.88,.02,rail,.26,0x4c5150,'Edge break')
 surround(body,p.w-.38,p.h-.38,1.51,-3.55,.65,.55,0x101419,'Gasket')
 if(!p.bolts?.length&&!side)for(const s of [-1,1])for(const t of [-1,1])fastener(body,s*(p.w/2-4.6),t*(p.h/2-4.6),.35,2.46)
 if(side){
  const lug=layer('Rail keeper and captive washers',-1.47,'',0,0,1)
  for(const [x,y,u] of p.mounts){
   const X=x-p.w/2,Y=p.h/2-y
   cyl(lug,X,Y,-7.2,3.2,2.4,steel,'Locknut',6)
   cyl(lug,X,Y,-8.7,1.5,1.3,black,'Thread end',16)
   hoop(body,u-p.w/2,Y,.42,4.63,.48,0x98978d,'Stud surround')
  }
 }
}
export function panelDetail(part,p,q,t,id,motion){
 const w=q.w,h=q.h
 if(t==='lamp'){
  const head=part('Annunciator frame',1.7),[a,b]=q.hole
  surround(head,a+3.3,b+3.3,1.63,.14,1.54,2.94,0x34383b,'Lamp divider')
  surround(head,a+1,b+1,1.1,3.08,.51,.42,black,'Gasket')
  if(['FP-40','FP-41','FP-42'].includes(p.key)){
   for(const sign of [-1,1])box(head,sign*(a/2+.9),0,3.25,.54,b-.2,.4,0x646663,'Locator tab')
  }
  if(q.n.includes('FIRE')){
   for(const sign of [-1,1])box(head,0,sign*(b/2+1.49),4,a+3,.86,5,0x3d3330,'Push shield')
  }
  if(q.n==='SHOOT')for(const s of [-1,1])box(head,0,s*(b/2+1.4),4,a+2,1.52,7,0x15191a,'Glare vane')
 }
 if(['selector','dual','knob'].includes(t)){
  const r=Math.min(8.25,(w-1)/2)
  const plate=part('Position scale',.18)
  const stepped=t!=='knob'
  const n=stepped?7:11
  const trim=Math.min(r+2.4,Math.min(q.x,p.w-q.x,q.y,p.h-q.y)-.4)
  if(trim>r+.2&&w>=14){
   for(let j=0;j<n;j++){
    const angle=-118+236*j/(n-1)
    const [a,b]=axis(angle,trim)
    box(plate,a,b,.135,stepped?.64:.39,j===0||j===n-1||j===Math.floor(n/2)?1.97:1.18,.13,0xcac7b4,'Index graduation').rotation.z=-angle*Math.PI/180
   }
  }
 }
 if(['bat','guard','paddle'].includes(t)){
  const reg=part('Switch lock and stops',.48)
  hoop(reg,0,0,.31,5.39,.4,edge,'Anti-rotation washer')
  for(const s of [-1,1])box(reg,0,5.34*s,.51,1.45,.96,.47,steel,'Keeper')
  if((p.key==='PH-inboard'&&/master/i.test(q.n))||q.n==='JETT'){
   for(const s of [-1,1])link(reg,[[6*s,-7,.57],[6*s,-6,8],[6*s,6,8],[6*s,7,.57]],.87,steel,'Finger guard')
  }
 }
 if(t==='gear'||t==='handle'){
  const wheel=part('Pivot and travel gate',.21)
  surround(wheel,18.5,62,3.5,.14,1.7,1.55,0x393d3b,'Gate flange')
  for(const s of [-1,1])for(const a of [-1,1])fastener(wheel,8.6*a,30*s,1.77,1.3)
  const cover=group(part('Handle hardware',1.8),'Lever pivot',0,0,-22)
  if(t==='gear'){
   const disk=group(cover,'Gear wheel',10,0,62)
   disk.rotation.y=Math.PI/2
   for(const s of [-1,1]){
    cyl(disk,0,0,6.8*s,14,.91,0xbb3327,'Flange')
    hoop(disk,0,0,7.3*s,13,.72,0x8a251f,'Ridge')
    cyl(disk,0,0,7.75*s,4.5,1.6,steel,'Hub',6)
   }
   for(let j=-4;j<=4;j+=4)hoop(disk,0,0,j,20.72,.5,0x8c2619,'Tread')
  }else{
   const bar=group(cover,'Hook end',0,0,65)
   for(const sign of [-1,1])box(bar,sign*9,0,-1,3.5,11,2.2,black,'Grip band')
  }
  motion(id,v=>cover.rotation.x=v*20*Math.PI/180)
 }
}
export function knobTop(parent,q,p,r,z){
 const wing=q.t==='selector'&&q.w>=16
 cyl(parent,0,0,z,r*.63,.55,0x272b2b,'Top insert')
 if(wing){
  box(parent,0,0,z+.8,r*.53,r*1.61,1.65,0x343839,'Selector fin')
  box(parent,0, r*.53,z+1.67,r*.19,r*.69,.19,ink,'Painted pointer')
 }else{
  cyl(parent,0,0,z+.46,r*.39,.4,0x121719,'Cap recess')
  box(parent,0,r*.59,z+.69,r*.18,r*.69,.28,ink,'Indicator line')
 }
 if(['PH-comm','WS-L7','PH-tacan','WS-L6','PH-iff'].includes(p.key)&&q.t==='selector'){
  hoop(parent,0,0,z-.42,r*.9,.39,0x8b887d,'Setting ring')
 }
}
