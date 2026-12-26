// D1 VDI. Positions are measured from the pilot's top left. Millimetres.
// Original redraw of the F-14B(U) reference. No simulator artwork or textures.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
// Main cockpit and Aircraft share the binary bank. Standalone viewers
// pass the same compressed bytes inline so that file: exports still work.
let pending
export async function loadVDI(url){
 if(!stock){
   pending??=fetch(url).then(async res=>{
     if(!res.ok)throw Error('VDI mesh HTTP '+res.status)
     return new Uint8Array(await res.arrayBuffer())
   })
   try{return makeVDI(await pending)}finally{pending=null}
 }
 return makeVDI()
}
let stock
export const zones={carrier:'Mounting plate',visor:'Visor and sill',display:'VDI repeater',rotaries:'Dual rotaries',lights:'Caution lights',keys:'Split pushbuttons',board:'SP24-A and loom'}
const tones={plate:0x252d37,hood:0x2d3540,matte:0x1b2230,bank:0x343a47,ring:0x15191c,ivory:0xc9c6b8,graphite:0x353940,switch:0x1e232c,tray:0x414751,black:0x12151a,green:0x17634f,nickel:0x85817c}
const V=(x,y,z)=>new T.Vector3(x,-y,z)
const steel=0x888d90,black=0x151b21,dull=0x434b52
function outline(canvas,x,y,w,h,r){
 canvas.beginPath();canvas.roundRect(x,y,w,h,r);canvas.closePath()
}
function drawScope(c,s){
 c.save()
 c.scale(12,12)
 const fall=c.createRadialGradient(63,51,10,60,56,79)
 fall.addColorStop(0,'#1b1e21');fall.addColorStop(.63,'#121618');fall.addColorStop(1,'#040607')
 c.fillStyle=fall;c.fillRect(0,0,120,122)
 let n=37
 const rnd=()=>((n=n*16807%2147483647)-1)/2147483646
 for(let i=0;i<19000;i++){
   c.fillStyle=i%2?'#a4b3b809':'#00000012';c.fillRect(rnd()*120,rnd()*122,.1+rnd()*.38,.15+rnd()*.35)
 }
 const vignette=c.createLinearGradient(0,0,120,0)
 vignette.addColorStop(0,'#000000ee');vignette.addColorStop(.10,'#00000005')
 vignette.addColorStop(.91,'#00000004');vignette.addColorStop(1,'#000000bf')
 c.fillStyle=vignette;c.fillRect(0,0,120,122)
 if(s.mode!=='off'){
   c.save()
   c.globalAlpha=s.vdi
   const phosphor=s.contrast>.5?'#8aff98':'#69c57e'
   c.strokeStyle=phosphor;c.fillStyle=phosphor;c.lineWidth=.33
   c.shadowColor='#38ff4d';c.shadowBlur=4
   const line=(...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
   function label(t,x,y,size=3,align='center'){
     c.font='bold '+size+'px monospace';c.textAlign=align;c.fillText(t,x,y)
   }
   const ring=(x,y,v)=>{
     for(let i=-4;i<10;i++){
       const a=i*Math.PI/8
       c.beginPath();c.arc(x+6.5*Math.cos(a),y+6.5*Math.sin(a),i%4===0?.52:.32,0,Math.PI*2);c.fill()
     }
     label(v,x,y+1.2,3.7)
   }
   ring(25,67,'352');ring(94.5,67,'12540')
   label('422 G',25,57.5,2.7)
   label((29.82+s.baro*.2).toFixed(2),108,79,3.2)
   label('α  4.5',17,83,3.1,'left');label('M 0.68',17,86,3.1,'left');label('G  1.0',17,89,3.1,'left');label('  1.3',17,92,3.1,'left')
   line(3,38,55,38);line(65,38,117,38)
   for(let i=-3;i<=3;i++){
     let x=60+6*i;line(x,31,x,31+(i%2?1.2:2.25))
     if(!(i%2))label(22+i,x,36,3)
   }
   line(58.5,27.4,61.5,27.4,60,31,58.5,27.4)
   line(55.5,39.5,58.5,39.5,60,38,61.5,39.5,64.5,39.5)
   line(60,37,60,42);line(57,40.8,63,40.8)
   for(const [y,v] of [[15,5],[61,-5],[87,-10],[114,-15]]){
     for(const k of [-1,1]){
       if(v<0)c.setLineDash([3.7,1.15])
       line(60+k*5,y-Math.sign(-v)*1.9,60+k*5,y,60+k*16,y+(v<0?1:0));c.setLineDash([])
     }
     label(String(v),44,y-.7,3)
   }
   label('L',60,96,4.5)
   for(const [str,x,y] of [['BA 036/071',11,100],['RWS',43,97],['AUTO',43,100],['BDHI FLYTO',11,111],['WP 1  124.8',82,100],['212:05:14',82,103],['TTGO 16:41',82,106],['ETA 21:44',82,109]])label(str,x,y,2.85,'left')
   for(let i=1;i<=8;i++){
     const x=28+9*i
     label([1,8].includes(i)?i+'A':String(i),x,116.5,2.95)
     if([3,6].includes(i))c.strokeRect(x-3,113.1,6,4.7)
     if(i===1||i===8)label(i+'B',x,120,2.7)
   }
   c.restore()
 }
 const gleam=c.createLinearGradient(8,2,112,121)
 gleam.addColorStop(0,'#d7e0ef17');gleam.addColorStop(.33,'#8f9da904');gleam.addColorStop(.74,'#a4aecc10');gleam.addColorStop(1,'#24283105')
 c.fillStyle=gleam;c.fillRect(0,0,120,122)
 c.fillStyle='#0000001a';for(let i=0;i<122;i+=.28)c.fillRect(0,i,120,.08)
 c.restore()
}

export function makeVDI(archive){
 stock??=JSON.parse(new TextDecoder().decode(unzlibSync(typeof archive==='string'?Uint8Array.from(atob(archive),c=>c.charCodeAt(0)):archive)))
 const root=new T.Group(),layers=[],updates=[],parts=[],actions=[]
 root.name='VDIG-R · VDI D1'
 root.position.set(-103,78.5,0)
 const state={mode:'flight',hud:.76,vdi:.91,baro:.50,contrast:.81,keys:[0,0,0]}
 const material=(color,metalness=.12,roughness=.56)=>new T.MeshStandardMaterial({color,metalness,roughness})
 function layer(zone,travel){
   const g=new T.Group();g.userData.zone=zone;layers.push({g,travel});root.add(g);return g
 }
 function add(g,geo,m,x,y,z){
   const a=new T.Mesh(geo,typeof m==='number'?material(m):m)
   a.position.copy(V(x,y,z))
   if(!a.material.transparent){a.receiveShadow=true;a.castShadow=true}
   g.add(a);return a
 }
 const box=(g,x,y,z,w,h,d,m,r=0)=>add(g,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const cyl=(g,x,y,z,r,d,m,n=40)=>add(g,new T.CylinderGeometry(r,r,d,n).rotateX(Math.PI/2),m,x,y,z)
 function mark(m,name){
   m.userData.action=name;actions.push(m)
 }
 const geos=new Map()
 for(const [id,ink,zone,t,x,y,z] of stock.parts){
   const g=layer(zone,t)
   g.name=id
   if(!geos.has(id)){
     const [v,f]=stock.meshes[id],buf=new T.BufferGeometry()
     buf.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));buf.setIndex(f)
     const geo=buf.toNonIndexed()
     geo.computeVertexNormals()
     geos.set(id,geo)
     buf.dispose()
   }
   const a=add(g,geos.get(id),material(tones[ink],['hood','bank','plate'].includes(ink)?.38:.12),x,y,z)
   a.name=id
   parts.push(a)
   if(!['SP24-A','Display gauge'].includes(id)){
     const edges=new T.LineSegments(new T.EdgesGeometry(a.geometry,40),new T.LineBasicMaterial({transparent:true,color:0xbbc9cc,opacity:.14}))
     a.add(edges)
   }
   if(id.startsWith('07')||id.startsWith('08')){
     const idx=y<120?0:1,inner=id.startsWith('08')
     const k=(inner?['hud','vdi']:['baro','contrast'])[idx]
     mark(a,k)
     if(inner){
       box(a,0,-3.25,9.73,1.05,6.25,.67,0x20242b,.1)
       cyl(a,0,0,10.01,.86,.14,0x323330)
     }else box(a,0,-8,7.04,1,2,.12,0xc6bd9c)
     updates.push(()=>a.rotation.z=(.76-state[k])*3.65+(idx?-.22:.15))
   }
 }
 function graphic(g,x,y,z,w,h,paint,px=20,back=false){
   const c=document.createElement('canvas')
   c.width=Math.round(w*px);c.height=Math.round(h*px)
   const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c)
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
   const a=add(g,new T.PlaneGeometry(w,h),m,x,y,z)
   if(back)a.rotation.y=Math.PI
   const redraw=()=>{ctx.clearRect(0,0,c.width,c.height);paint(ctx,state,px);tex.needsUpdate=true}
   updates.push(redraw)
   return a
 }
 function text(g,x,y,z,w,h,str,color='#d9d7c9',back=false){
   return graphic(g,x,y,z,w,h,(c,s,k)=>{
     c.font='600 '+h*.91*k+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,w*k/2,h*k*.55,w*k*.99)
   },23,back)
 }
 function screw(g,x,y,z,r=1.85){
   const m=new T.Group();g.add(m);m.position.copy(V(x,y,z))
   const chrome=material(0x7c8084,.72,.38)
   cyl(m,0,0,.08,r*1.23,.26,black)
   cyl(m,0,0,.26,r*1.08,.25,dull)
   cyl(m,0,0,.54,r,.44,chrome)
   add(m,new T.TorusGeometry(.84*r,.14,6,32),0xadb0a6,0,0,.76)
   for(const theta of [0,Math.PI/2]){
     const b=box(m,0,0,.79,r*1.27,r*.28,.1,0x121619,.04)
     b.rotation.z=theta
   }
   m.rotation.z=((x*13+y*7)%100)*.033
 }
 const fast=[['carrier',7,0,2.39],['visor',58,9,2],['lights',43,5,1.62],['lights',43,5,1.62],['rotaries',28,3,1.6],['keys',30,5,1.55]]
 stock.fix.forEach((pts,i)=>{
   const [zone,t,z,r]=fast[i],g=layer(zone,t)
   for(const [x,y] of pts)screw(g,x,y,z,r)
 })
 const latch=layer('visor',75)
 for(const x of [86,120])screw(latch,x,145,13,1.7)
 const pin=cyl(latch,103,145,10.7,1.65,24,material(0x7b8282,.68,.35));pin.rotation.y=Math.PI/2
 for(const x of [94,112])cyl(latch,x,145,10.7,2.15,3,black).rotation.y=Math.PI/2
 const display=layer('display',-12)
 graphic(display,103,66,-3.94,120,122,drawScope,12)
 const dim=layer('rotaries',16)
 for(const [x,y,w,str] of [[29,101.5,10,'HUD'],[29,106.3,10,'BRT'],[22,116.8,24,'BARO SET'],[22,122.6,24,'VDI CONT'],[29,131,9,'VDI'],[29,135.8,9,'BRT']]){
    text(dim,x,y,3.08,w,3.7,str)
 }
 for(const y of [106,137]){
   for(let i=-3;i<=2;i++){
     const angle=i*.35
     const line=box(dim,15.5+10.6*Math.sin(angle),y-10.6*Math.cos(angle),3.08,.34,i===0?1.25:.74,.1,0xc6c1aa)
     line.rotation.z=-angle
   }
 }
 const indicators=layer('lights',28)
 function tile(g,x,y,z,w,h,str,tint,test,action){
   box(g,x,y,z-.75,w-.08,h-.08,1.42,0x17191f,.52)
   const screen=graphic(g,x,y,z,w,h,(c,s,k)=>{
     const lit=str&&s.mode!=='off'&&(s.mode==='test'||test(s))
     c.save();c.scale(k,k)
     const gradient=c.createLinearGradient(0,0,0,h)
     gradient.addColorStop(0,'#13141a');gradient.addColorStop(.32,lit?(tint==='amber'?'#4c2913':'#551421'):'#20232c')
     gradient.addColorStop(1,'#111419');c.fillStyle=gradient
     outline(c,.06,.06,w-.12,h-.12,h*.26);c.fill()
     c.fillStyle=lit?(tint==='amber'?'#ffb461':'#ff5e55'):'#57554e'
     if(lit){c.shadowColor=tint==='amber'?'#fe8d38':'#ff1503';c.shadowBlur=8}
     c.textAlign='center';c.textBaseline='middle'
     c.font='bold '+(h>5?2.38:2.45)+'px monospace';c.fillText(str,w*.5,h*.55,w-1.2)
     if(lit)c.fillText(str,w*.5,h*.55,w-1.2)
     c.restore()
   })
   if(action)mark(screen,action)
 }
 for(const [i,str] of ['ADJ A/C','LANDING CHK','ACL READY','A/P CPLR','CMD CONTROL','10 SECONDS','TILT','VOICE','','AUTO THRO','A/P REF'].entries())
   tile(indicators,19,49.5+(i-5)*6.25,4.62,20.4,4.55,str,'amber',()=>false)
 for(const [i,str] of ['WAVE OFF','WING SWEEP','REDUCE SPD','ALT LOW',''].entries())
   tile(indicators,187,29.5+(i-2)*6.3,4.62,20.4,4.55,str,'red',()=>false)
 for(const [i,pair] of [['COOL ON','COOL OFF'],['PREP ON','PREP OFF'],['MSL NORM','MSL BRST']].entries()){
   const g=layer('keys',57)
   const y=70+22*i
   for(const [j,str] of pair.entries())tile(g,187,y+(j-.5)*7.9,10.44,14.1,6.3,str,'red',s=>s.keys[i]===j,'key'+i)
   mark(parts.filter(m=>m.name.startsWith('11-'))[i],'key'+i)
 }

 // The rear shows the passive PCB and assigned W2 signal pairs. Housing and wires are schematic.
 const pcb=layer('board',-94)
 function wire(points,r,c){
   const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
   add(pcb,new T.TubeGeometry(curve,32,r,7,false),material(c,.06,.49),0,0,0)
 }
 for(const x of [63,143]){
   const g=new T.Group();g.position.copy(V(x,78,-27.6));pcb.add(g)
   g.rotation.y=Math.PI;screw(g,0,0,0,2.4)
 }
 text(pcb,103,78,-27.67,56,2.1,'SP24-A    /    PASSIVE    /    NO 12V','#d4e3c1',true)
 for(const [b,start] of [69,94.25,119.5].entries()){
   for(let i=0;i<8;i++){
     const x=start+2.5*i
     for(const y of [74.5,81.5]){
       cyl(pcb,x,y,-27.68,.94,.17,material(0xe6bd77,.62,.36))
       cyl(pcb,x,y,-27.81,.54,.14,0x151a1a)
       text(pcb,x,y+(y>78?2.34:-2.34),-27.75,2.35,1.35,'XYZ'[b]+(i+1),'#d9ecd7',true)
     }
     if(b===2||(b===0&&i%4===3)||(b===1&&i>=6))continue
     const color=i%2===1?0x222730:b===0&&i%4===2?0x378cd3:0xeee7d3
     const tail=[76,130][b]+(i-3.5)*5
     wire([[x,81.5,-28],[x,87,-33],[tail,105,-37-i*.22],[tail,120,-37]],.59,color)
     const target=b===0?[15.5,106+31*Math.floor(i/4)]:[187,70+22*Math.floor(i/2)]
     const edge=b===0?32:174
     const lug=target[0]+(i%4-1.5)*2.1
     box(pcb,lug,target[1],-8,1.2,1.8,4,0xc6a26f,.18)
     cyl(pcb,lug,target[1],-10,.8,1.8,steel)
     for(const y of [74.5,81.5]){
       const solder=new T.SphereGeometry(.89,12,10)
       add(pcb,solder,material(0xd8dddd,.54,.33),x,y,-28)
     }
     wire([[x,74.5,-28],[x,64,-34],[edge,61+i*1.9,-32],[edge,target[1]-10,-22],[lug,target[1],-10.4]],.53,color)
   }
   if(b<2){
     const x=[76,130][b]
     box(pcb,x,130,-37,41,18,13,0x949d9d,.85)
     box(pcb,x,141,-37,40,7,10,0x576166,.65)
     for(let i=0;i<8;i++){
       box(pcb,x+(i-3.5)*5,132,-43.5,3.8,5,1.5,0x2d373a,.2)
       box(pcb,x+(i-3.5)*5,125,-43.8,3.6,5,1.7,0xc47139,.2)
       box(pcb,x+(i-3.5)*5,144,-37,3.2,2.5,4,0x232526,.3)
     }
     text(pcb,x,137,-43.7,18,2.8,b?'D8-B':'D8-A','#162422',true)
   }
 }
 for(const x of [41,165])for(const y of [4.5,139])cyl(layer('display',-56),x,y,-18.1,2.5,2.1,steel,6)
 const update=()=>updates.forEach(fn=>fn())
 function spread(amount){
   for(const {g,travel} of layers)g.position.z=amount*travel
 }
 function focus(group){
   for(const {g} of layers)g.visible=!group||group===g.userData.zone
 }
 update()
 return {root,layers,spread,focus,actions,state,update,parts}
}
