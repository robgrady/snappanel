import * as T from 'three'
import {solid,group,put,cyl,box,labelBoard,brass,black,steel,link,hoop} from './primitives.js'
import board from './PCB.json'
const color={White:0xeee8d5,Blue:0x339ddd,Black:0x17191d,Violet:0x9677cb,Orange:0xf38d35,Gray:0x9ba3a3}
const padX=code=>({X:10,Y:35.25,Z:60.5}[code[0]]-44+(Number(code[1])-1)*2.5)
const brassRing=(parent,x,y,z)=>put(parent,new T.RingGeometry(.55,1,24),new T.MeshBasicMaterial({color:brass}),x,y,z,'Through-hole land')
export function circuit(p,terminals){
 const g=new T.Group(),runs=[],points=[],boards=p.pads.reduce((n,r)=>Math.max(n,Number(r[0])),0)
 const start=p.w/2+76,spacing=68
 const yBoard=i=>((boards+1)/2-i)*spacing+11
 const z=14
 for(let copy=1;copy<=boards;copy++){
  const s=group(g,'SP24-A · copy '+copy,start,yBoard(copy),z)
  s.userData.copy=copy
  put(s,solid(board[0]),0x105040,0,0,-1.6,'88 × 22 mm passive board')
  for(const x of [-40,40]){
   hoop(s,x,0,.07,2.6,.54,steel,'Insulating washer')
   cyl(s,x,0,-7,3,10.8,0xeee4c8,'Insulated spacer',6)
  }
  labelBoard(s,'#'+copy,-40,7,.12,6,3)
  for(const bank of ['X','Y','Z']){
   const center=padX(bank+'1')+8.75
   for(const sign of [1,-1])labelBoard(s,(sign===1?'J1  ':'J2  ')+bank,center,sign*8,.1,12,2.4)
   for(let j=1;j<9;j++){
    const addr=bank+j,x=padX(addr)
    const pin=p.pads.find(r=>+r[0]===copy&&r[4]==='J1.'+addr)
    const node=group(s,'Copy '+copy+' · '+addr+(pin?' · '+pin[2]:' · OPEN'),x,0,0)
    if(pin){node.userData.ref=pin[1];node.userData.run=pin}
    box(node,0,0,.01,.5,5.5,.02,0x2d775e,'Isolated path')
    for(const y of [3.5,-3.5]){
     brassRing(node,0,y,.04)
     if(j===1)for(const a of [-1,1]){
      box(node,a*.9,y,.06,.2,2,.04,brass,'First pad')
      box(node,0,y+a*.9,.06,2,.2,.04,brass,'First pad')
     }
     if(pin)cyl(node,0,y,.29,.78,.52,steel,'Solder joint')
    }
    labelBoard(node,addr,0,0,.09,2,1.65)
   }
  }
  for(const [i,bank] of ['X','Y','Z'].entries()){
   const items=p.pads.filter(r=>+r[0]===copy&&r[4][3]===bank)
   if(!items.length)continue
   const port=items[0][6].split(' · ')[0],count=port.startsWith('A6')?6:8
   const x=(i-1)*43
   const plug=group(s,port+' · terminal map',x,-37,0)
   box(plug,0,0,-2.25,count*5+1,15,6,0x969e9a,port+' · diagram')
   box(plug,0,-5,1.4,count*5+1,4,1.3,0x204943,'Coding label')
   labelBoard(plug,port,0,-5,2.15,19,3.3)
   for(let j=1;j<=count;j++){
    const u=(j-(count+1)/2)*5
    const r=items.find(a=>a[6]===port+' · '+j)
    const point=group(plug,port+' / '+j,u,0,0)
    box(point,0,2.9,1.02,3.6,4,.7,black,'Clamp mouth')
    cyl(point,0,3,1.45,1.22,.28,r?brass:0x3b4245,'Contact')
    labelBoard(point,String(j),0,-1.2,1.52,3.5,2.9).material.color.set(0x23302c)
    if(!r)continue
    point.userData.ref=r[1];point.userData.run=r
    const path=group(g,r[1]+' '+r[2]+' / '+r[4]+' / '+r[6])
    path.userData.ref=r[1];path.userData.run=r
    const a=padX(r[4].slice(3))+start,b=yBoard(copy),target=start+x+u
    const from=terminals.get(r)
    if(!from)throw Error('Missing terminal '+p.key+' '+r[1]+' '+r[2])
    const c=color[r[3]],k=Number(r[4][4])
    link(path,[from,[from[0],from[1],from[2]-8],[p.w/2+9,from[1],-41-k*1.2],[p.w/2+18,b+18,7],[a,b+13,20+2*k],[a,b+3.5,z+.55]],.44,c,'Control lead')
    link(path,[[a,b-3.5,z+.55],[a,b-11,z+6],[target,b-23,z+6],[target,b-34,z+1.6]],.44,c,'Plug tail')
    runs.push({path,r,point});points.push(from)
   }
  }
 }
 if(p.pads.length!==runs.length)throw Error('Connector map mismatch '+p.key)
 function focus(ref,line){
  for(const {r,path} of runs)path.visible=line?line===r:!ref||r[1]===ref
 }
 return {g,focus,runs,boards}
}
