import * as T from 'three'
import {scale} from './scales.mjs'
import {group,box,cyl,hoop,mark,panel,rotary,bore,slab,put,transparent,steel,graphite,rubber,ink} from './components.js'
function hood(g){
 const positions=[]
 const corners=[[1,1],[-1,1],[-1,-1],[1,-1]]
 function point(i,front,inset){
  const [x,y]=corners[i%4]
  return [x*((front?82.5:79)-inset),y*((front?70.5:66.5)-inset)+(front?28:0),front?39:0]
 }
 function quad(a,b,c,d){positions.push(...a,...b,...c,...a,...c,...d)}
 for(let i=0;i<4;i++){
  for(const t of [0,4])quad(point(i,0,t),point(i+1,0,t),point(i+1,1,t),point(i,1,t))
  for(const f of [0,1])quad(point(i,f,0),point(i+1,f,0),point(i+1,f,4),point(i,f,4))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.computeVertexNormals()
 put(g,geo,new T.MeshStandardMaterial({color:0x171c20,side:T.DoubleSide}),0,0,0,'Flared hood')
}
function rim(g,x,y,z,w,h,t,e,n){
 const s=new T.Shape()
 s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath()
 bore(s,0,0,[w-e*2,h-e*2]);slab(g,s,z,t,rubber,n).position.set(x,y,z)
}
function annulus(g,z,d,h,e,n){
 const s=new T.Shape()
 s.absarc(0,0,d/2,0,Math.PI*2,false);bore(s,0,0,[d-2*e])
 slab(g,s,z,h,graphite,n)
}
function artwork(g,q,p,ready){
 const d=q.hole[0]
 const src=scale({dial:q.s==='ATT'?'STBY':q.s,w:d+12,name:q.n,key:p.key}).replace(/width="[^"]+mm" height="[^"]+mm"/,'width="640" height="640"')
 let resolve,reject
 ready.push(new Promise((ok,no)=>{resolve=ok;reject=no}))
 const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src),resolve,undefined,reject)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 put(g,new T.CircleGeometry(d/2,80),new T.MeshBasicMaterial({map}),0,0,-7,q.n)
}
export function rearPart(p,ready,detail=false){
 const root=group(new T.Group(),p.key+' '+p.name),layers=[]
 const layer=(name,travel)=>{const g=group(root,name);layers.push({g,travel});return g}
 const support=layer('Backs',-3),shell=layer('Shell',-2),cells=layer('Cells',-1.25),art=layer('Indications',-.8),lens=layer('Lenses',-.42),face=layer('Face',0),caps=layer('Controls',1),top=layer('Hood and trim',2)
 const rail=p.mounts.length>0,w=p.w-(rail?48:5),h=p.h-5,d=p.depth
 panel(face,{...p,bolts:p.mounts},true,-3,3,graphite)
 if(detail){
  for(const i of [-1,1])box(shell,i*(w/2-1),0,-3-d/2,2,h,d,graphite,'Case edge')
  box(shell,0,1-h/2,-3-d/2,w-4,2,d,graphite,'Base')
  box(shell,0,h/2-1,-3-(d-11)/2,w-4,2,d-11,graphite,'Cable exit')
  for(const i of [-1,1])box(shell,i*(w+14)/4,h/2-1,-3-d+5.5,(w-22)/2,2,11,graphite,'Cable exit')
 }
 for(const [xx,yy,u] of p.mounts){
  const y=p.h/2-yy,x=xx-p.w/2
  cyl(caps,x,y,1.1,3,2.2,steel,'M3')
  cyl(caps,u-p.w/2,y,1,5.4,3,rubber,'Rail stud')
  box(top,u-p.w/2,y,2.7,7,.8,.5,steel,'Slot')
  if(detail)box(cells,(xx+u-p.w)/2,y,-5,21,13,4,steel,'Rail pad')
 }
 for(const [kind,x,y,s,f,width] of p.art)if(kind==='t')mark(face,x-p.w/2,p.h/2-y,.12,Math.min(width||s.length*3,p.w-3),f*1.35,s)
 for(const [i,q] of p.controls.entries()){
  const x=q.x-p.w/2,y=p.h/2-q.y,t=q.t,[a,b]=q.hole
  const local=g=>group(g,'C'+String(i+1).padStart(2,'0')+' '+q.n,x,y,0)
  const g=local(caps)
  if(t==='dial'){
   annulus(g,0,a+7,5,3.5,'Bezel');hoop(g,0,0,5,a/2+1,.6,steel,'Lip')
   artwork(local(art),q,p,ready)
   cyl(lens,x,y,-3.7,a/2+1,1,transparent,'Clear disc',72)
   if(detail){
    const body=local(cells)
    annulus(body,-20,a+5,15.6,2.5,'Barrel');annulus(body,-4.4,a+5,1.4,1.2,'Lens seat')
    if(!['RWR','TURN','ILS','ATT'].includes(q.s)){
     const s=new T.Shape();s.absarc(0,0,a/2+2.5,0,Math.PI*2,false)
     for(const u of [-10,0,10])bore(s,u,0,[u?3:7])
     slab(local(support),s,-23,3,steel,'Trial shaft plate')
    }
   }
  }else if(t==='screen'){
   hood(local(top));rim(cells,x,y,-21,a+2,b+2,18,1.3,'Image mask')
   box(art,x,y,-8,a,b,1,0x102822,'Scope')
   for(let j=-3;j<=3;j++){
    box(art,x,y+j*15,-7,135,.5,.5,0x538b68,'Grid')
    box(art,x+j*18,y,-7,.5,112,.5,0x538b68,'Grid')
   }
   for(const s of [-1,1]){
    box(art,x+s*12,y+6,-6,1,22,1,0x9bea8b,'Strobe')
    if(detail){
     box(support,x+s*80,y,-23,16,128,4,steel,'Side')
     box(support,x,y+s*54,-27,174,12,4,steel,'Cross rail')
    }
   }
  }else if(t==='lamp'||t==='counter'){
   if(detail)rim(cells,x,y,-12,a+2,b+2,9,1.3,'Light baffle')
   box(g,0,0,.4,a+2,b+2,.8,rubber,'Rim')
   const text=t==='lamp'?q.n:q.s
   mark(g,0,0,1,a,b,text,/FIRE|WARN|CAUT|OUT|HOT/.test(text)?'#ff7955':t==='lamp'?'#ffca77':'#eee8d2','#121918')
  }else if(t==='brake'){
   box(cells,x,y,-10.5,29,13,15,steel,'Slide guide')
   cyl(g,0,0,2.5,2.5,37,steel,'Stem')
   box(g,0,0,14.5,42,13,13,0x9d3529,'Pull handle')
   mark(g,0,0,21.2,39,6,q.n,'#fff3ce','#9d3529')
  }else{
   if(t==='bat'){
    cyl(g,0,0,2,5.7,4,steel,'Nut',6);cyl(g,0,-3,11,2,16,steel,'Bat').rotation.x=.4
    cyl(g,0,-6,19,2.5,4,ink,'Tip')
   }else if(t==='dark'){
    if(p.key==='WS-keyer'){box(g,0,0,8,13,13,8,0x41494d,'Key');mark(g,0,0,12.2,12,7,q.n)}
    else{cyl(g,0,0,2,6,4,steel,'Collar');cyl(g,0,0,8,5,8,rubber,'Button')}
   }else if(p.key==='WS-07D'){
    cyl(g,0,0,4,3,8,steel,'Shaft');box(g,14,0,8,40,12,6,steel,'Crank');cyl(g,28,0,21,4,20,rubber,'Grip')
   }else rotary(g,0,0,t)
   if(detail){
    cyl(cells,x,y,-11,6,16,0x485255,'Device envelope')
    for(const j of [-1,1])box(cells,x+3*j,y,-21,1,2,4,0xcdab64,'Terminal')
   }
  }
 }
 return {root,layers,spread:v=>{for(const {g,travel} of layers)g.position.z=travel*v*Math.max(15,p.w*.18)}}
}
