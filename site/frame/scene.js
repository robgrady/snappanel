import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {face,monitor,svg} from '../screen/art.js'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import spec from './spec.json'
const decode=(s,Type)=>new Type(Uint8Array.from(atob(s),v=>v.charCodeAt(0)).buffer)
const stock=JSON.parse(new TextDecoder().decode(unzlibSync(decode(document.querySelector('#stock').textContent,Uint8Array))))
const steel=0x435967,slot=0x142733,al=0x95abb5,amber=0xe99b39,black=0x202e37,teal=0x237e79
export function scene(host,choose){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const canvas=renderer.domElement
 host.append(canvas)
 const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,12000)
 const orbit=new OrbitControls(cam,canvas)
 orbit.minZoom=.38;orbit.maxZoom=6;orbit.screenSpacePanning=true
 const sun=new T.DirectionalLight(0xfff4e4,2.1),rim=new T.DirectionalLight(0xdcf7ff,1.76)
 sun.position.set(4,6,5);rim.position.set(-4,3,-4)
 world.add(new T.HemisphereLight(0xf9ffff,0xc2cbd8,1.75),sun,rim)
 let state,g,view,root,scale=800,owned,hit,seq=0
 const ray=new T.Raycaster()
 let down
 canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY])
 canvas.addEventListener('pointerup',e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
  const b=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height),cam)
  const sel=ray.intersectObjects(hit)[0]
  if(sel)choose(sel.object.userData.bay)
 })
 const paint=()=>{if(root)renderer.render(world,cam)}
 orbit.addEventListener('change',paint)
 function resize(){
  if(!host.clientWidth)return
  const w=host.clientWidth,h=host.clientHeight,a=w/h,v=Math.max(scale.h/2,scale.w/2/a)
  renderer.setSize(w,h,false)
  Object.assign(cam,{top:v,bottom:-v,left:-v*a,right:v*a})
  cam.updateProjectionMatrix();paint()
 }
 new ResizeObserver(resize).observe(host)
 const attach=(geom,c,x,y,z)=>{
  if(!owned.has(c))owned.set(c,new T.MeshStandardMaterial({color:c,roughness:.64,metalness:.25}))
  const m=new T.Mesh(geom,owned.get(c));m.position.set(x,y,z);root.add(m);return m
 }
 const box=(x,y,z,w,h,d,c,r=0)=>attach(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)
 function rod(x,y,z,r,h,c,axis='z',n=24){
  const m=attach(new T.CylinderGeometry(r,r,h,n),c,x,y,z)
  if(axis==='z')m.rotation.x=Math.PI/2
  if(axis==='x')m.rotation.z=Math.PI/2
  return m
 }
 function beam(x,y,z,w,h,d,ax,col=steel){
  box(x,y,z,w,h,d,col,1.2)
  const thick=Math.min(w,h,d),q=Math.min(8,thick*.24)
  for(const sign of [-1,1]){
   if(ax!=='z')box(x,y,z+sign*d/2,ax==='x'?w:q,ax==='y'?h:q,.6,slot)
   if(ax!=='x')box(x+sign*w/2,y,z,.6,ax==='y'?h:q,ax==='z'?d:q,slot)
   if(ax!=='y')box(x,y+sign*h/2,z,ax==='x'?w:q,.6,ax==='z'?d:q,slot)
  }
 }
 function gusset(x,y,z,s,t,p,along=false){
  const l=p*.86
  const shape=new T.Shape()
  shape.moveTo(0,0);shape.lineTo(s*l,0);shape.lineTo(0,t*l);shape.closePath()
  const m=attach(new T.ExtrudeGeometry(shape,{depth:p*.66,bevelEnabled:false}),al,x,y,z)
  if(along){m.rotation.y=-Math.PI/2;m.position.x+=p*.33}
  else m.position.z-=p*.33
 }
 function skin(x,y,z,w,h,art){
  const c=document.createElement('canvas'),res=Math.min(4,1700/Math.max(w,h))
  c.width=Math.round(res*w);c.height=Math.round(res*h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.4}))
  m.position.set(x,y,z);root.add(m)
  const img=new Image(),id=seq
  img.onload=()=>{if(id!==seq)return;c.getContext('2d').drawImage(img,0,0,c.width,c.height);map.needsUpdate=true;paint()}
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(w,h,art))
  return m
 }
 function context(){
  const sf=state.host==='sf'
  if(state.host==='desk'){
   const H=-380,d=state.desk
   box(0,H-d/2,197,1450,d,750,0x99694c,5)
   for(const s of [-1,1])for(const z of [-70,460])box(630*s,H-d-325,z,55,650,55,steel,5)
   // The display has its own stand. Keep the upright behind the lower H1.
   for(const [id,x,y,z,w,h,t] of g.stand)box(x,y,z,w,h,t,id==='Foot'||id==='Back'?black:steel,1)
   box(0,H+11,347,412,22,146,black,5)
   for(let i=0;i<5;i++)for(let j=0;j<15;j++)box(-185+j*26,H+24,292+i*25,22,7,21,steel,2)
   return
  }
  for(const [m,aa,bb]of stock){
   if(sf?m.role!=='host':m.role==='host'&&m.side!=='C')continue
   for(const sign of m.side==='H'?[-1,1]:[1]){
    const v=Float32Array.from(decode(aa,Int16Array),x=>x/(m.scale||32))
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setIndex(new T.BufferAttribute(decode(bb,Uint16Array),1))
    if(m.side==='H')geo.translate(344,0,0)
    geo.computeVertexNormals()
    const o=attach(geo,parseInt(m.color,16),0,sf?-375:-470.5,sf?767:947)
    o.rotation.x=-Math.PI/2;o.scale.x=sign
   }
  }
  if(sf){
   box(0,-733,-315,570,18,640,black,5)
   box(0,-290,-256,68,870,60,steel,5)
   box(0,0,-(232+state.d)/2,62,55,220-state.d,steel)
   box(0,0,-state.d-3,140,140,6,black)
  }
 }
 function mounts(){
  const sf=state.host==='sf',desk=state.host==='desk'
  const [offset,h,L]=spec.hosts[state.host]
  for(const s of [-1,1]){
   const x=s*offset
   if(L)beam(x,L/2-h+(desk?8:0),-113,40,L,40,'y',0x456774)
   if(desk){
    const d=state.desk
    box(x,-376,-132,92,8,120,amber,3)
    box(x,-396-d/2,-187,86,32+d,10,steel,3)
    box(x,-417-d,-148,86,10,84,amber,2)
    rod(x,-401-d,-132,8,22,al,'y');rod(x,-428-d,-132,8,12,al,'y')
    rod(x,-385-d,-132,23,10,black,'y')
    rod(x,-441-d,-132,27,14,black,'y')
    for(const t of [-1,1]){box(x+t*24,-342,-113,8,60,52,amber);for(const j of [0,25])rod(x+t*30,-356+j,-113,6,5,al,'x',6)}
   }
   if(sf){
    beam(x,-647,227,40,40,840,'z')
    for(const j of [-1,1])gusset(x,-627,-113+j*20,j,1,40,true)
    for(const y of [180,350]){
     const z=767-y
     box(s*460,-671,z,140,8,100,amber,2)
     box(s*440,-711,z,80,8,100,amber,2)
     for(const u of [-24,24])for(const v of [-30,30]){
      rod(s*(440+u),-692,z+v,3,60,al,'y')
      rod(s*(440+u),-664,z+v,6,6,black,'y',6)
      rod(s*(440+u),-719,z+v,6,8,al,'y',6)
     }
     for(const v of [-28,28])rod(x,-678,z+v,7,6,black,'y',6)
    }
   }
   const corner=x-20*s
   for(const j of [-214,214]){
    box(corner-s*25,j-30,-95.5,50,100,5,amber)
    box(corner-s*2.5,j-30,-120.5,5,100,45,amber)
    rod(corner-s*25,j,-101,7,6,black,'z',6)
    for(const y of [-30,-66])rod(corner-s*8,j+y,-113,7,6,black,'x',6)
   }
  }
 }
 function frame(){
  const {p,sign}=g,z=-93+p/2
  for(const r of g.rails)beam(r.x,r.y,z,r.w,r.h,p,r.w>r.h?'x':'y')
  for(const t of [-1,1]){
   for(const j of [-1,1]){
    for(const [a,b]of [[340,1],[550,-1]])gusset((a+b*p/2)*t,j*(214-p/2),z,b*t,-j,p)
    gusset((340-p/2)*t,sign*(319+j*(105-p/2)),z,-t,-j*sign,p)
   }
  }
 }
 function badge(o,b){o.userData.bay=b.id;hit.push(o);return o}
 function plate(x,y,z,w,h,d,c,holes,cut){
  const rr=6,a=new T.Shape()
  a.moveTo(-w/2+rr,-h/2);a.lineTo(w/2-rr,-h/2);a.absarc(w/2-rr,-h/2+rr,rr,-Math.PI/2,0,false)
  a.lineTo(w/2,h/2-rr);a.absarc(w/2-rr,h/2-rr,rr,0,Math.PI/2,false)
  a.lineTo(-w/2+rr,h/2);a.absarc(-w/2+rr,h/2-rr,rr,Math.PI/2,Math.PI,false)
  a.lineTo(-w/2,-h/2+rr);a.absarc(-w/2+rr,-h/2+rr,rr,Math.PI,Math.PI*1.5,false)
  for(const [u,v,r]of holes){const path=new T.Path();path.absarc(u,v,r/2,0,Math.PI*2,true);a.holes.push(path)}
  if(cut?.[0]&&cut[1]){
   const [W,H]=cut.map(n=>n/2),q=new T.Path()
   q.moveTo(-W,-H);q.lineTo(-W,H);q.lineTo(W,H);q.lineTo(W,-H);q.closePath();a.holes.push(q)
  }
  return attach(new T.ExtrudeGeometry(a,{depth:d,bevelEnabled:false,curveSegments:12}),c,x,y,z)
 }
 function assembly(b,explode,bare){
  if(b.empty)return
  const {x,y,w,h,a,proof,small}=b,z=g.front+explode
  const invalid=!!b.issues.length
  const cut=proof?[100,small?32:68]:invalid?null:[a.cw,a.ch]
  const carrier=plate(x,y,z,w,h,4,invalid?0xb06949:teal,[...b.through,...(invalid?[]:b.holes)],cut)
  badge(carrier,b)
  for(const [u,v] of b.through)rod(x+u,y+v,z+6,5,4,al,'z',6)
  if(bare)return
  if(proof){
   const W=small?181:194,H=small?102:204
   for(const [u,v]of b.holes)rod(x+u,y+v,z+10+explode*.48,6,12,amber)
   const q=z+16+explode*1.45
   badge(plate(x,y,q,W,H,3,black,b.holes),b)
   badge(skin(x,y,q+3.2,W,H,face({w:W,h:H,type:b.type,edge:x>0?'right':'left',i:0})),b)
   for(const [u,v]of b.holes)rod(x+u,y+v,q+5+explode*.55,4,3.5,al,'z',6)
  }else if(a.w&&a.h&&a.d){
   const d=b.depth,W=a.w,H=a.h
   const layered=['oem','shared','diy'].includes(a.route)&&a.stack>0
   const rear=layered?(a.key==='d1'?a.d:a.stack):0
   if(layered)badge(box(x,y,z+4+rear/2+explode*.5,W,H,rear,0x53747c,2),b)
   badge(box(x,y,z+4+(rear+d)/2+explode,W,H,d-rear,invalid?0xab6752:0x293c49,3),b)
   const glass=['diy','oem','shared','bezel'].includes(a.route)||a.key==='mgx'
   if(glass){
    badge(box(x,y,z+5+d+explode,W*.89,H*.77,2,0x162d39),b)
    const n=a.route==='bezel'?0:a.route==='shared'?a.count:1
    for(let j=0;j<n;j++){
     const span=Math.min((W*.85)/n,H*.74),u=x+(j-(n-1)/2)*W*.87/n
     badge(skin(u,y,z+6.5+d+explode,span,span,svg(span,span,'<svg x="'+(-span/2)+'" y="'+(-span/2)+'" width="'+span+'" height="'+span+'" viewBox="-97 -102 194 204">'+face({type:'mfd',w:194,h:204,edge:j?'right':'left'})+'</svg>').replace(/^<svg[^>]*>/,'').slice(0,-6)),b)
    }
   }else badge(skin(x,y,z+4.2+d+explode,W,H,face({w:W,h:H,type:'custom',name:a.name||'Panel'})),b)
  }
 }
 function update(s,geo,v,id,explode=0,reset=true){
  state=s;g=geo;view=v;seq++
  if(root){world.remove(root);root.traverse(m=>{m.geometry?.dispose();if(m.material?.map){m.material.map.dispose();m.material.dispose()}});owned.forEach(m=>m.dispose())}
  root=new T.Group();world.add(root);hit=[];owned=new Map()
  const local=['bay','rails','plates','pilot','rear'].includes(v)
  if(!local)context()
  else if(v==='rear'&&s.host==='desk')for(const [,x,y,z,w,h,t] of geo.stand)box(x,y,z,w,h,t,steel,1)
  if(!local||v==='rear')mounts()
  frame()
  if(!['rails','mount'].includes(v)){
   const {w,h,d}=s
   box(0,0,-d/2,w,h,d,0x131f28,4)
   skin(0,0,.2,w,h,monitor({w,h,a:{w:597.73,h:336.22}}))
   for(const b of g.panels)if(v!=='bay'||b.id===id)assembly(b,(b.id===id?explode:0),v==='plates')
  }
  canvas.dataset.host=s.host;canvas.dataset.view=v
  if(reset){
   const sf=s.host==='sf',desk=s.host==='desk',b=g.panels.find(b=>b.id===id)||g.panels[0]
   let dir=[.52,.33,1],origin=[0,g.sign*95,0]
   scale={w:1360,h:835}
   if(v==='host'){
    dir=desk?[.55,.34,1]:[-.72,.46,1]
    origin=desk?[0,-280,120]:[0,-284,sf?300:380]
    scale=desk?{w:1880,h:1810}:{w:1980,h:1920}
   }
   if(v==='pilot')dir=[0,0,1]
   if(v==='rear')dir=[-.49,.26,-1]
   if(v==='mount'){
    dir=sf?[.69,.65,.76]:desk?[.8,.43,-1]:[-.65,.4,-1]
    origin=sf?[470,-667,504]:desk?[300,-309,-107]:[281,164,-104]
    scale=sf?{w:590,h:435}:desk?{w:500,h:400}:{w:425,h:340}
   }
   if(v==='bay'){origin=[b.x,b.y,explode*.98];dir=[.84,.45,1];scale={w:Math.max(560,b.w+200),h:Math.max(465,b.w*.74)}}
   if(v==='rails'||v==='plates')dir=[.16,.19,1]
   orbit.target.set(...origin);cam.position.set(...dir).normalize().multiplyScalar(5200).add(orbit.target)
   cam.zoom=1;orbit.update()
  }
  resize()
 }
 return update
}
