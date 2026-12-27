import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js'
import {ports,front} from './guide.mjs'
const v=a=>new T.Vector3(...a)
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
const metal=0xa4b3bd,night=0x21384a,accent=0xff8523
export function workshop(canvas,kit,data,onPoint){
 const hg=kit.code==='HG-02',scene=new T.Scene(),cam=new T.OrthographicCamera(-100,100,100,-100,.1,1700)
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const orb=new OrbitControls(cam,canvas)
 orb.enablePan=false;orb.minZoom=.36;orb.maxZoom=5
 cam.up.set(0,0,1)
 scene.add(new T.HemisphereLight(0xffffff,0xd4dade,1.62))
 for(const [x,y,z,n] of [[-140,-140,240,2.05],[180,40,60,.88],[0,50,-150,1.18]]){
  const light=new T.DirectionalLight(0xfffcf6,n);light.position.set(x,y,z);scene.add(light)
 }
 const parts={},make=k=>{
  if(!parts[k]){parts[k]=new T.Group();scene.add(parts[k])}
  return parts[k]
 }
 function put(key,geo,clr,edge=false){
  const mat=new T.MeshStandardMaterial({color:clr,flatShading:true,roughness:.62,metalness:.14})
  const m=new T.Mesh(geo,mat)
  m.userData.clr=clr
  if(edge)m.add(new T.LineSegments(new T.EdgesGeometry(geo,39),new T.LineBasicMaterial({color:0x102934,transparent:true,opacity:.28})))
  make(key).add(m);return m
 }
 function box(key,pos,size,col){
  put(key,new T.BoxGeometry(...size),col).position.set(...pos)
 }
 function cyl(k,x,y,z,r,h,c,n=32,r2=r){
  const geo=new T.CylinderGeometry(r,r2,h,n)
  geo.rotateX(Math.PI/2)
  put(k,geo,c,true).position.set(x,y,z+h/2)
 }
 function line(k,a,b,r,c){
  const vec=v(b).sub(v(a)),geo=new T.CylinderGeometry(r,r,vec.length(),12)
  const mesh=put(k,geo,c)
  mesh.quaternion.setFromUnitVectors(v([0,1,0]),vec.clone().normalize())
  mesh.position.copy(v(a)).addScaledVector(vec,.5)
 }
 function stl(key,file,z){
  const geo=new STLLoader().parse(bytes(file))
  geo.translate(0,0,z)
  const m=put(key,geo,key==='face'?0x293e49:0x15837b,true)
  if(key==='face'){
   const p=geo.getAttribute('position'),colors=[]
   for(let i=0;i<p.count;i+=3){
    const ink=Math.max(...[0,1,2].map(j=>p.getZ(i+j)))>121.05
    const c=new T.Color(ink?0xf2f6e8:0x243540)
    for(let n=0;n<3;n++)colors.push(c.r,c.g,c.b)
   }
   m.material.vertexColors=true;m.userData.clr=0xffffff
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  }
 }
 stl('face',data.face,118)
 if(!hg)stl('tray',data.single,66)
 for(const [k,n,c,pos,tri] of data.model){
  let key=({bars:'bars',wing:n==='Wing1'?'wingR':'wingL',stud:({'Head-1s1':'t0','Head1s-1':'t1','Head1s1':'t2','Head-1s-1':'t3'})[n],route:'trunk',samples:'gauge'})[k]
  if(k==='bed'&&hg)key=n==='Carrier'?'tray':({Mount10:'m0',Mount11:'m3',Mount12:'m2',Mount13:'m1'})[n]
  if(ports[kit.code][k]&&/^(Panel_|Loom_)/.test(n))key=k+(n.startsWith('Panel')?'plug':'host')
  if(!key)continue
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(pos)),x=>x/100),3))
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(tri)),1))
  if(!hg&&k==='D8-A')geo.translate(44,18,0)
  const clr=key==='tray'?0x14847a:parseInt(c,16)
  put(key,geo,clr,true)
  if(key==='t0')put('probe',geo.clone().translate(68.135-9,-42.8625-3,-115),clr,true)
 }
 // R3.7 carrier section. Preserve stud centers, with the 12 rows centered on this bay.
 for(const side of [-1,1]){
  const x=67.8435*side,profile=new T.Shape()
  profile.moveTo(x-3.5685,-57.15);profile.lineTo(x+3.5685,-57.15)
  profile.lineTo(x+3.5685,57.15);profile.lineTo(x-3.5685,57.15);profile.closePath()
  for(let i=0;i<12;i++){
   const hole=new T.Path()
   hole.absarc(68.135*side,(i-5.5)*9.525,3.075,0,2*Math.PI,true)
   profile.holes.push(hole)
  }
  const rail=new T.ExtrudeGeometry(profile,{depth:4.318,bevelEnabled:false,curveSegments:18})
  rail.translate(0,0,110.682)
  put('rails',rail,metal,true)
  box('rails',[side*73.206,0,105],[3.588,114.3,18],0x657888)
 }
 function screw(k,x,y,z){
  cyl(k,x,y,z-6,1.44,6,metal)
  cyl(k,x,y,z,2.85,1.5,0x85959a)
  for(let i=0;i<2;i++)box(k,[x,y,z+1.51],i?[.6,3.6,.12]:[3.6,.6,.12],night)
 }
 screw('coupon',27,-3,3)
 for(const [i,[sx,sy]] of [[-1,1],[1,-1],[1,1],[-1,-1]].entries()){
  screw('s'+i,sx*57,sy*42.8625,121)
  if(!hg){
   const id='m'+i,x=sx*26,y=sy*16
   for(const j of [-1,1]){
    box(id,[x,y+j*7,66],[2.5,1,7],night)
    box(id,[x,y,66+j*3.5],[2.5,15,1],night)
   }
  }
 }
 for(const {ref:k,type:t,x,y,bore,rear,diameter} of kit.controls){
  cyl(k,x,y,118-rear,t==='B'?8:8.4,rear,0x465768,12)
  cyl(k,x,y,118,bore/2-.15,6,metal)
  cyl(k+'cap',x,y,121,diameter*.49,1.1,metal,6)
  if('EP'.includes(t)){
   const grip=new STLLoader().parse(bytes(data.knob))
   grip.rotateY(Math.PI).translate(x,y,136.2)
   put(k+'cap',grip,0x192c39,true)
   box(k+'cap',[x,y+5,135.92],[1.1,6,.5],0xf0f4e3)
  }else if(t==='B')cyl(k+'cap',x,y,123,5.7,4.6,0xeb7435)
  else{
   cyl(k+'cap',x,y,123,2.3,13,0xb3c0c7,18,1.55)
   cyl(k+'cap',x,y,136,2.2,3,0x4a6472)
  }
 }
 for(const [k,{x,y,d,pins}] of Object.entries(ports[kit.code])){
  const n=pins.length
  pins.forEach((name,i)=>{
   if(!name)return
   const a=(i-(n-1)/2)*5*d
   const col= k==='A6'?[0xde4943,0x35b880,0x213342][i]:i%2?0xf9efd4:k==='D8-A'?0xd39126:0x4679d9
   for(const j of [1,-1]){
    const end=hg?55:39
    line(j>0?k+(i+1):k+'out',[x+a,y+j*d*22.4,75],[x+a*(hg?(j>0?.62:.93):.53),j*d*end,75],.89,col)
   }
  })
  for(const [tag,b,cy,h] of (hg?[['band',n===8?24.2:19.4,-7,83.9],['panel',n===8?17:13,36,76.5],['rig',n===8?20:15,-48,76.5]]:[['panel',13,32,76.5],['rig',13,-32,76.5]])){
   const key=k+tag,yy=d*cy
   for(const open of [true,false]){
    const id=key+(open?'open':''),lo=65.5,hi=open?88:h
    box(id,[x,yy,lo],[b*2+1,2.5,1],night)
    if(!open)box(id,[x,yy,hi],[b*2+1,2.5,1],night)
    for(const s of [-1,1])box(id,[x+s*b,yy,(lo+hi)/2],[1,2.5,hi-lo],night)
   }
  }
 }
 let step,progress=0,width=1,height=1,target,whole=false,ghost=false,frame,span=190
 function draw(){
  renderer.render(scene,cam)
  if(!step?.at)return onPoint(null)
  const p=v(step.at).project(cam)
  onPoint({x:(1+p.x)*width/2,y:(1-p.y)*height/2})
 }
 function fit(){
  const a=width/height,h=span/2*Math.max(height<400?1.31:1.03,1/a)
  Object.assign(cam,{left:-h*a,right:h*a,bottom:-h,top:h})
  cam.updateProjectionMatrix()
 }
 function size(){
  width=canvas.clientWidth||1;height=canvas.clientHeight||1
  renderer.setSize(width,height,false);fit();draw()
 }
 const observer=new ResizeObserver(size)
 observer.observe(canvas);orb.addEventListener('change',draw)
 function apply(t){
  progress=t
  for(const k of step.hot){
   const f=step.out?t:1-t
   const p=parts[k]
   p.position.copy(v(step.delta)).multiplyScalar(f)
   if(step.slide){
    // Clear the ribs first. The A6 and the movable trunk have left this lane.
    p.position.x=step.delta[0]*Math.min(1,Math.max(0,(f-.2)/.3))
    p.position.z=4*Math.min(1,f/.2)+(step.delta[2]-4)*Math.max(0,(f-.5)/.5)
   }
   if(step.spread)p.position.x=k==='wingL'?-14:14
  }
  draw()
 }
 function pose(f=1){
  const c=v(target.center),goal=v(target.dir).normalize()
  const origin=target.wholeCenter
  orb.target.copy(origin).lerp(c,f)
  const dir=v(target.wholeDir).normalize().lerp(goal,f).normalize()
  cam.position.copy(orb.target).addScaledVector(dir,450)
  span=target.wholeSpan+(target.span-target.wholeSpan)*f
  cam.zoom=1;orb.update();fit();draw()
 }
 function zoom(animate=false,showAll=false){
  cancelAnimationFrame(frame);whole=showAll
  const isGauge=step.show.includes('gauge'),isPanel=step.show.some(k=>k==='face'||k==='wingR')
  target={...step,wholeSpan:isGauge?135:step.overview?244:204,
   wholeCenter:v(isGauge?[0,0,2]:isPanel?[0,0,step.show.includes('bars')?105:118]:[0,0,78]),
   wholeDir:step.dir[2]<0?[.2,-1,-.65]:aboveDir()}
  function aboveDir(){return step.overview?front:[.19,-.59,1]}
  if(!animate)return pose(showAll?0:1)
  const start=performance.now()
  const run=now=>{
   const t=Math.min(1,Math.max(0,(now-start)/950))
   pose(t*t*(3-2*t))
   if(t<1)frame=requestAnimationFrame(run)
  }
  run(start)
 }
 function show(s,t=0,anim=false,through=false){
  step=s;ghost=through
  for(const k of [...s.show,...s.hot])if(!parts[k])throw Error('Missing geometry '+k)
  for(const [k,g] of Object.entries(parts)){
   g.position.set(0,0,0)
   g.visible=step.show.includes(k)
   if(!g.visible)continue
   const hot=step.hot.includes(k),tint=hot&&!step.overview&&!step.spread&&step.hot.length<9&&k!=='face'
   g.traverse(m=>{
    if(!m.isMesh)return
    const mat=m.material
    mat.color.set(tint?accent:m.userData.clr)
    mat.emissive.set(tint?0x492000:0)
    mat.transparent=ghost&&!hot&&step.hot.length>0;mat.opacity=mat.transparent?.15:1
    mat.depthWrite=!mat.transparent
    if(m.children[0])m.children[0].visible=!mat.transparent
   })
  }
  apply(t);zoom(anim)
 }
 function cancel(){cancelAnimationFrame(frame)}
 orb.addEventListener('start',cancel)
 size()
 return {show,apply,zoom,cancel,draw,size,
  nudge(f){cancel();cam.zoom=T.MathUtils.clamp(cam.zoom*f,.36,5);cam.updateProjectionMatrix();draw()},
  destroy(){cancel();observer.disconnect();orb.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose()}}
}
