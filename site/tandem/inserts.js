import * as T from 'three'
// Show W1 inserts at their fabrication coordinates. Keep the surrounding PH-02 frame.
export function inserts(data,unit){
 const swaps=[]
 const group=(root,k)=>{
  const g=new T.Group();g.name=k;root.add(g);return g
 }
 const {liftL,liftR}=unit.rear.moving
 liftL.clear();liftR.clear()
 for(const p of unit.packs)p.children.slice(10).forEach(c=>p.remove(c))
 const add=(root,k,x,y)=>{
  const g=group(root,k)
  unit.plate(g,k,x,y)
  if(['WS-03C','WS-03D','WS-R4','WS-R5','WS-keyer'].includes(k))swaps.push([g,k==='WS-keyer'||k==='WS-03D'])
  return g
 }
 for(const [i,k,x,y] of data.layout){
  const [,left,top]=data.wso[i]
  add(unit.packs[i],k,left+x,top-y)
 }
 const outerL=['L2','L3','L5','L6','L7'],outerR=['R3','R4','R5','R6','R8']
 const build=(deck,x,items,max)=>{
  let y=541,used=0
  for(const name of items){
   const id='WS-'+name,face=data.faces[id]
   const g=add(deck,id,x-73,y)
   g.position.z=121
   if(name==='R4')add(deck,'WS-keyer',x-73,y).position.z=121
   used+=face.rows;y-=face.rows*9.525
  }
  if(used>max)throw Error('Rail capacity')
 }
 build(liftL,-550,outerL,72);build(liftL,-368,['L1','L4'],16)
 build(liftR,550,outerR,72);build(liftR,368,['R1','R2'],20)
 return v=>{for(const [g,isLate] of swaps)g.visible=isLate===v}
}
