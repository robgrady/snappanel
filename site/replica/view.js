import {instrument} from '../flight/model.js'
import archive from '../vdi/mesh.json'
import {makeVDI} from '../vdi/model.js'
import {instance} from '../phantom/r3/shared.js'
import {placeDial,readout} from '../phantom/details.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {svg} from './draw.mjs'
export function mountModel(p,root,back){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene()
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));root.append(renderer.domElement)
 const c=new T.OrthographicCamera(-100,100,100,-100,1,2000)
 const ctrl=new OrbitControls(c,renderer.domElement);ctrl.minZoom=.6;ctrl.maxZoom=7
 c.position.set(back?230:-155,back?155:95,back?-600:630);ctrl.update()
 const draw=()=>renderer.render(scene,c)
 ctrl.addEventListener('change',draw)
 function resize(){
  const w=root.clientWidth,h=root.clientHeight,r=w/h,s=Math.max((p.h+17)*1.22,(p.w+21)*1.22/r)/2
  Object.assign(c,{left:-r*s,right:r*s,top:s,bottom:-s});c.updateProjectionMatrix();renderer.setSize(w,h);draw()
 }
 let obs=new ResizeObserver(resize);obs.observe(root)
 const useF4=p.key.startsWith('PH-')&&p.rows&&globalThis.SnapPanelF4?.some(t=>t.key===p.key)
 const ready=[]
 if(p.air==='BU'&&p.key!=='vdi'&&location.protocol!=='file:'){
   let alive=true,live=null
   scene.add(new T.HemisphereLight(0xffffff,0xc4d0d7,1.85))
   const lamp=new T.DirectionalLight(0xfff9ee,2.2);lamp.position.set(-3,5,back?-4:4);scene.add(lamp)
   instrument(p.key,'../flight/').then(m=>{
    if(!alive)return
    live=m.root;scene.add(live)
    root.dataset.model=p.key;root.dataset.build=p.key==='hsd'?'H1':'T1';resize()
   }).catch(()=>{if(alive)root.textContent='Open the instrument link below for the model.'})
   resize()
   return ()=>{alive=false;obs.disconnect();ctrl.dispose();live?.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});renderer.dispose();renderer.forceContextLoss()}
 }
 const {root:obj,materials}=useF4?instance(p.key,ready):p.key==='vdi'?makeVDI(archive):panelModel(p)
 scene.add(obj)
 scene.add(new T.HemisphereLight(0xffffff,0xccddff,1.3))
 for(const [x,y,z,b] of [[-110,175,210,2.15],[160,80,-220,2],[160,-130,40,1.1]]){
  let l=new T.DirectionalLight(0xfffbef,b);l.position.set(x,y,z);scene.add(l)
 }
 if(useF4||p.key==='vdi'){
  let alive=true
  root.dataset.model=obj.name;root.dataset.build=useF4?'R3':'D1'
  resize();Promise.all(ready).then(()=>{if(alive)draw()})
  return ()=>{alive=false;obs.disconnect();ctrl.dispose();obj.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});renderer.dispose();renderer.forceContextLoss()}
 }
 const texUrl=URL.createObjectURL(new Blob([svg(p,'skin').replace(/width="[\d.]+mm" height="[\d.]+mm"/,'width="'+Math.round(p.w*10)+'" height="'+Math.round(p.h*10)+'"')],{type:'image/svg+xml'}))
 let done=false
 const tex=new T.TextureLoader().load(texUrl,t=>{
  if(done)return
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;materials.map=t;materials.needsUpdate=true;draw()
 })
 resize()
 return ()=>{done=true;URL.revokeObjectURL(texUrl);obs.disconnect();tex.dispose();ctrl.dispose();obj.traverse(o=>{o.geometry?.dispose();if(o.material)for(let m of [o.material].flat())m.dispose()});renderer.dispose();renderer.forceContextLoss()}
}

export function panelModel(p,ready=[],review=false,texture=review){
 const obj=new T.Group();obj.position.set(-p.w/2,p.h/2,0);
 function add(g,m,x,y,z,par=obj){
  const o=new T.Mesh(g,m);o.position.set(x,-y,z);par.add(o);return o
 }
 const mat=(color,metalness=.08,roughness=.58)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const black=mat(0x202529),chrome=mat(0xabb4ba,.52,.32),dark=mat(0x303639),cream=mat(0xe2dfcb),red=mat(0x9b3829),silver=mat(0x646f72,.4),white=mat(0xe8e6d6)
 const box=(x,y,z,w,h,d,m,par)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,par)
 function cyl(x,y,z,r,h,m,n=44,par){
  return add(new T.CylinderGeometry(r,r,h,n).rotateX(Math.PI/2),m,x,y,z,par)
 }
 const shape=new T.Shape(p.perimeter.map(([x,y])=>new T.Vector2(x,-y)))
 function hole(x,y,b){
  let a=new T.Path()
  if(b.length===1)a.absarc(x,-y,b[0]/2,0,Math.PI*2,false)
  else{let [w,h]=b;a.moveTo(x-w/2,-y-h/2);a.lineTo(x+w/2,-y-h/2);a.lineTo(x+w/2,-y+h/2);a.lineTo(x-w/2,-y+h/2);a.closePath()}
  shape.holes.push(a)
 }
 const layers=[]
 function layer(name,travel){
  const g=new T.Group();g.name=name;obj.add(g);layers.push({g,travel});return g
 }
 const pads=layer('Rail pads',-1),face=layer('Face',0),controls=layer('Controls',1),hands=layer('Pointers',1.45),fasteners=layer('Fasteners',2)
 for(let [x,y,u] of p.mounts){
  hole(x,y,[3.5]);const left=u<73
  let pad=new T.Shape()
  const px=left?-1.5:125
  pad.moveTo(px,-y-6.5);pad.lineTo(px+22.5,-y-6.5);pad.lineTo(px+22.5,-y+6.5);pad.lineTo(px,-y+6.5);pad.closePath()
  for(const [cx,r] of [[u,3.45],[x,1.25]]){let q=new T.Path;q.absarc(cx,-y,r,0,2*Math.PI);pad.holes.push(q)}
  add(new T.ExtrudeGeometry(pad,{depth:3,bevelEnabled:false}),mat(0x407a72),0,0,-3,pads)
  for(const [cx,r,z] of [[x,2.85,3],[u,4.8,0]]){
   cyl(cx,y,z+1.2,r,2.4,silver,44,fasteners)
   box(cx,y,z+2.45,r*1.6,.9,.17,black,fasteners).rotation.z=.55
  }
 }
 const materials=new T.MeshBasicMaterial({color:0xffffff})
 const sliders=['bat','bare','paddle','taxi']
 const knobs=['knob','selector','silver','star','dual']
 for(const [index,a] of p.controls.entries()){
  const start=obj.children.length
  const {t,x,y,w,h,b}=a;hole(x,y,a.hole)
  const r=w*.5
  if(p.key.startsWith('PH-')&&t==='dial'&&review){
   const body=new T.Group();obj.add(body);body.position.set(x,-y,15)
   const arms=new T.Group();hands.add(arms);arms.position.copy(body.position)
   placeDial(body,{key:p.key,name:a.n,dial:a.s,w:a.hole[0]+12},ready,a.hole[0]/2,arms)
   cyl(x,y,5,r,4,black)
   add(new T.TorusGeometry(r-1.7,1.6,14,80),dark,x,y,8)
  }else if(t==='counter'&&review){
   box(x,y,4.5,w,h,3,black);readout(obj,p,a,x,-y,6.1,ready)
  }else if(sliders.includes(t)){
   cyl(x,y,4.25,r+1,2.5,chrome,6);cyl(x,y,6,r*.85,2,black)
   let g=new T.Group;obj.add(g);g.position.set(x,-y,6);g.rotation.x=-.32*a.a
   cyl(0,0,6,1.85,13,chrome,24,g)
   if(['bare','bat'].includes(t)){
    let s=t==='bat'?3:2.1,m=t==='bat'?cream:chrome
    cyl(0,0,13,s,5,m,24,g);add(new T.SphereGeometry(s,24,16),m,0,0,15,g)
   }else box(t==='taxi'?5:0,0,13,t==='taxi'?16:6,5,7,cream,g)
  }else if(knobs.includes(t)){
   let g=new T.Group;obj.add(g);g.position.set(x,-y,3);g.rotation.z=-a.a*Math.PI/180
   const m=t==='silver'?chrome:t==='star'?cream:black
   cyl(0,0,1,r+.5,2,black,48,g);cyl(0,0,7,r-.7,12,m,48,g)
   for(let i=0;i<20;i++){
    let theta=i*Math.PI/10;cyl((r-.83)*Math.cos(theta),(r-.83)*Math.sin(theta),7,t==='star'?1.15:.59,11,m,8,g)
   }
   if(t==='dual'){cyl(0,0,16,r*.62,8,dark,36,g);box(0,-r*.84,20,2,r*1.73,2,chrome,g)}
   else if(t==='selector'){box(0,0,15,5,w-2,5,silver,g);box(0,2-r,17.6,2,3,.3,white,g)}
   else if(t!=='star')box(0,-r*.47,13.2,1.5,r*.82,.45,t==='silver'?black:cream,g)
  }else if(t==='guard'){
   box(x,y,5,w,h,4,black);box(x,y,11,w-2,h-4,12,red).rotation.x=.15
   cyl(x,y-h*.4,12,2.5,w,chrome).rotation.y=1.57
  }else if(['key','push','dark','redcap','digit','light'].includes(t)){
   if(t==='key')box(x,y,5,w,h,4,cream)
   if(t==='digit'){
    box(x,y,4,w,h,2,black)
    cyl(x,y,6,r-1.3,7,chrome,24).rotation.x=-.12
   }else{
    const cap=t==='push'?cream:t==='light'?mat(({green:0x73b26b,amber:0xd4a055,red:0xaf4230})[a.s]):t==='redcap'?red:t==='key'?chrome:black
    cyl(x,y,5,r,4,silver);cyl(x,y,8,r-.95,4,cap)
   }
  }else{
   const z=['handle','gear'].includes(t)?8:t==='dial'?9:6
   const top=t==='dial'?new T.CircleGeometry(r,64):new T.PlaneGeometry(w,h)
   const aUV=top.attributes.uv,pos=top.attributes.position
   for(let i=0;i<aUV.count;i++)aUV.setXY(i,(x+pos.getX(i))/p.w,1-(y-pos.getY(i))/p.h)
   if(t==='wheel'){
    // A shallow, cylindrical exposed sector carries the numbers across the wheel.
    const sector=new T.PlaneGeometry(w-2,h-2,24,1)
    const pos=sector.attributes.position,uv=sector.attributes.uv
    for(let i=0;i<pos.count;i++){
     const u=pos.getX(i),v=pos.getY(i)
     pos.setZ(i,3.6*Math.cos(Math.PI*u/(w-2)))
     uv.setXY(i,(x+u)/p.w,1-(y-v)/p.h)
    }
    add(sector,materials,x,y,z+.08)
    for(let side of [-1,1])box(x,y+side*(h/2-.9),z+1.6,w-2,1,3.4,dark)
    }else if(t!=='gear'&&t!=='handle')add(top,materials,x,y,z+.05)
   if(t==='dial')cyl(x,y,z/2,r,z,black)
   else box(x,y,z/2,w,h,z,black)
   if(t==='gear'||t==='handle'){
    const pos=y+(t==='gear'?1:-1)*h*.29
    box(x,y,8.3,9,h-5,1,dark)
    box(x,pos,21,8,8,30,chrome);cyl(x,pos,39,7,22,cream).rotation.y=1.57
   }
  }
  const part=new T.Group()
  part.name='C'+String(index+1).padStart(2,'0')+' '+a.n
  for(const child of obj.children.slice(start))part.add(child)
  controls.add(part)
 }
 const geom=new T.ExtrudeGeometry(shape,{depth:3,bevelEnabled:false})
 for(let i=0;i<geom.attributes.uv.count;i++){let a=geom.attributes.position;geom.attributes.uv.setXY(i,a.getX(i)/p.w,1+a.getY(i)/p.h)}
 const backmat=mat(0x394448)
 geom.clearGroups()
 const n=geom.attributes.position.count
 for(let i=0;i<n;i+=3){
  const normal=geom.attributes.normal
  const k=normal.getZ(i)>.99?0:1,last=geom.groups.at(-1)
  if(last?.materialIndex===k)last.count+=3
  else geom.addGroup(i,3,k)
 }
 add(geom,[materials,backmat],0,0,0,face)

 if(texture){
  const src=svg(p,'skin').replace(/width="[\d.]+mm" height="[\d.]+mm"/,'width="'+Math.round(p.w*7)+'" height="'+Math.round(p.h*7)+'"')
  ready.push(new Promise((ok,no)=>new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src),t=>{t.colorSpace=T.SRGBColorSpace;materials.map=t;materials.needsUpdate=true;ok()},undefined,no)))
 }
 return {root:obj,materials,layers,spread:v=>{for(const {g,travel} of layers)g.position.z=v*travel*36}}
}
