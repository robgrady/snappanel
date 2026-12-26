import * as T from 'three'
import {instance,record} from './shared.js'

// Rail lengths are the available rows on the R3.7 host. Exchange sets
// occupy the same space as the corresponding normal set, never both.
const pilot=[
 ['L',368,16,['vor','afcs']],
 ['L',550,72,['fuel','inboard','outboard','anti','ics'],['ale','oxygen'],['slats','canopy','erect']],
 ['R',368,20,['comm']],
 ['R',550,72,['utility','tacan','iff','compass'],['climate','lighting','exterior'],['formation','intensity','flood']]
]
const rear=[
 ['L',368,16,['L1','L4']],
 ['L',550,72,['L3','L5','L6','L7'],['L2'],['L8']],
 ['R',368,20,['R1','R2']],
 ['R',550,72,['R3','R4','R5','R8'],['R6'],['R7']]
]
export function fittings(wso,ready){
 const all=new Map(),swaps=[],sets=[]
 function add(parent,key,x,y,z){
  if(all.has(key))throw Error('Duplicate installation '+key)
  const {root}=instance(key,ready,true)
  parent.add(root);root.position.set(x,y,z)
  all.set(key,root)
  return root
 }
 function sides(parent,box){
  for(const [sign,X,limit,fixed,main,exchange]of wso?rear:pilot){
   const lift=parent('all|lift'+sign)
   const x=sign==='L'?-X:X
   const panel=(where,name,y)=>{
    const key=(wso?'WS-':'PH-')+name,p=record(key)
    const mesh=add(where,key,x,y-p.h/2,124)
    mesh.userData.side=sign
   }
   const size=k=>record((wso?'WS-':'PH-')+k).h
   const slots=k=>Math.round((size(k)+.5)/9.525)
   let count=0
   const y=()=>541-count*9.525
   for(const name of fixed){
    panel(lift,name,y())
    if(wso&&name==='R4')panel(lift,'keyer',y())
    count+=slots(name)
   }
   if(main){
    const here=count
    for(const [i,names]of [main,exchange].entries()){
     count=here
     const group=new T.Group()
     group.name=i?'Exchange panels':'Standard panels'
     lift.add(group)
     sets.push([group,!!i])
     for(const name of names){
      panel(group,name,y())
      count+=slots(name)
     }
     if(count>limit)throw Error('Rail overflow '+sign+' '+count)
    }
   }
   if(count>limit)throw Error('Rail overflow '+sign+' '+count)
   // Side bars and the shield stay clear of switch bodies.
   for(const a of [-1,1])box(lift,x+a*70,541-limit*9.525/2,105,5,limit*9.525,25,0x3c4444)
   box(lift,x,541-limit*9.525/2,80,138,limit*9.525,2,0x22292b)
  }
  if(wso){
   for(const name of ['R4','R5','keyer'])swaps.push([all.get('WS-'+name),name==='keyer'])
   // These are electrical bench breakouts. Do not put them in place of the donor controls.
   const shelf=new T.Group()
   shelf.name='WSO donor interface bench'
   parent('all|fixed').add(shelf)
   shelf.visible=false
   box(shelf,0,0,-37,490,148,5,0x424c4d)
   shelf.position.set(948,270,164)
   shelf.rotation.x=.62
   for(const [j,name] of ['grip','ahc','throt'].entries()){
    const m=add(shelf,'WS-'+name,(j-1)*158,0,0)
    m.userData.bench=true
   }
  }
 }
 function select(dmas){
  for(const [obj,late]of swaps)obj.visible=late===dmas
 }
 function exchange(active){
  for(const [obj,alt]of sets)obj.visible=alt===active
 }
 function prepare(key,dmas){
  const obj=all.get(key)
  if(!obj)return
  if(wso)all.get('WS-grip').parent.visible=!!obj.userData.bench
  const set=sets.find(([g])=>g===obj.parent)
  if(set)return {late:variantFor(key,dmas),exchange:set[1]}
  return {late:variantFor(key,dmas)}
 }
 function variantFor(key,dmas){
  const v=record(key).variant
  return v==='DMAS'||(v!=='DSCG'&&dmas)
 }
 return {all,add,sides,select,exchange,prepare}
}
