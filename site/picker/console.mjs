// Planner row positions are fit studies. The picker has no authority to transfer a fit check.
const families={f4e:'F-4E',f4n:'F-4N',f14b:'F-14B',f14bu:'F-14B(U)',f16c:'F-16C',f100d:'F-100D',a10cii:'A-10C II'}
const rigs={desk:'Desk',mts:'MTS',simfab:'SimFab',diy:'DIY'}
const catalog=new Map()
const add=(air,entry)=>catalog.set(air+'/'+entry.id,entry)

// Compact kits use numbered bays. Preserve the distinction between Modules and Pilot kits.
function compact(air,prefix,bays,first=false){
 const group=first?'modules-':'pilot-'
 function register(n,station){
  if(station==='-')return
  const code=prefix+'-'+String(n).padStart(2,'0'),key=(first?'first-':'')+code
  const r=station.slice(0,2),rows=r==='LI'?8:r==='RI'?10:12
  add(air,{id:group+code,code,key,station,r,rows,s:(+station[2]-1)*rows})
 }
 bays.split(' ').forEach((bay,i)=>register(i+1,bay))
 if(!first)['LI1','LI2','RI1','RI2'].forEach((bay,i)=>register(i+81,bay))
}
compact('f4e','PH','RO1 RO2 - LO2 RO4 LO3 LO1 LO4 LO5 LO6 RO3 RO5 RO6 LO5 LO4 LO1 RO5 RO3 RO6 RO4 LO6 LO5 RO4')
compact('f14bu','BU','LO1 LO2 LO3 LO4 RO4 LO5 LO6 RO1 RO2 RO3 RO5 RO6 LO1 LO5 LO6 RO2 RO1 RO6 LO5 RO3')
compact('f100d','HU','LO1 RO1 RO2 LO2 RO3 LO3 LO4 LO5 LO6 RO4 RO5 RO6 RO3 RO5 RO6 LO5')
compact('a10cii','HG','LO4 RO5 RO6 LO3 RO3 LO1 LO2 LO5 LO6 RO1 RO2 RO4 LO5 LO6 LO5 LO1 RO3 LO4 LO6 LO2 RO2 RO2 RO6 RO4 RO3 RO4 LO3 LO5')
compact('f4e','PH','RO1 RO2 - LO2 RO4 LO3',true)
compact('f4n','PH','- - LO3',true)
compact('f14b','TC','LO1 LO2 LO3 LO4 RO4',true)
compact('f16c','VP','LO1 LO2 LO3 LO4 RO4',true)

// Shared with the planner's native starters. Keep gaps when only a subset is chosen.
export const studyRails={
 f4e:{
  LO:{'PH-anti':6,'PH-oxygen':11,'PH-outboard':7,'PH-fuel':12,'PH-vor':8,'PH-afcs':8,'PH-ics':7,'PH-ale':13},
  LI:{'PH-inboard':11},
  RO:{'PH-tacan':7,'PH-comm':16,'PH-utility':14,'PH-iff':16,'PH-climate':7,'PH-lighting':9},
  RI:{'PH-compass':9,'PH-exterior':8}
 },
 f14bu:{
  LO:{ramp:20,engine:5,uhf:14,tacan:9,ics:6,volume:6},LI:{dfcs:11},
  RO:{compass:7,ara:5,lights:21,ecs:12,test:8,env:6},RI:{gen:6}
 }
}
for(const [air,layout] of Object.entries(studyRails)){
 for(const [r,rail] of Object.entries(layout)){
  let s=0
  for(const [key,rows] of Object.entries(rail)){
   add(air,{id:key,code:air==='f4e'?key:'T1-'+key,key,r,s,rows})
   s+=rows
  }
 }
}

function placement(air,id,side,placed){
 const p=catalog.get(air+'/'+id)
 if(!p||!['L','R'].includes(side))return {reason:'no matching rail position'}
 // Inner rails differ in pitch count. Never move a panel into a different-sized bay.
 if(p.r[1]==='I'&&p.r[0]!==side)return {reason:'inner bay size differs'}
 const r=side+p.r[1]
 const conflict=placed.find(q=>q.r===r&&p.s<q.s+q.rows&&q.s<p.s+p.rows)
 if(conflict)return {reason:'overlaps '+conflict.code+' on '+r+' at rows '+(Math.max(p.s,conflict.s)+1)+'–'+Math.min(p.s+p.rows,conflict.s+conflict.rows)}
 return {...p,r}
}

export function consolePlan({air,seat,side,rig,items=[]}){
 const href='../planner/'
 const manual='The planner opens your saved layout or its demo. No items transfer.'
 if(seat!=='Pilot')return {href,note:'The planner covers pilot consoles only. Keep rear stations in the picker. '+manual}
 if(!Object.hasOwn(families,air)||!Object.hasOwn(rigs,rig)||!['L','R','both'].includes(side))
  return {href,note:'No matching console layout. '+manual}
 const placed=[],omitted=[]
 for(const item of items){
  const p=placement(air,item.id,item.side,placed)
  const reason=item.hold?'on hold':item.side==='F'||!['Left console','Right console'].includes(item.area)?'separate from side rails':
   side!=='both'&&item.side!==side?'other side':p.reason||
   (item.code!==p.code||(item.station||undefined)!==p.station?'station differs':'')
  if(reason)omitted.push((item.code||item.id)+' ('+reason+')')
  else placed.push(p)
 }
 const skipped=omitted.length?' Kept in the picker for separate placement or review — '+omitted.slice(0,4).join(', ')+(omitted.length>4?' and '+(omitted.length-4)+' more':'')+'.':''
 if(!placed.length)return {href,note:manual+skipped}
 const parts=placed.map(p=>p.r[0]+'~'+p.id)
 const study=placed.some(p=>!p.station)?' Replica positions use study footprints only.':''
 const hold=placed.some(p=>p.station?.startsWith('LI'))?' Hold the 06 tray in paired eight-row bays.':''
 const count=placed.length===items.length?placed.length+' selection'+(placed.length===1?'':'s'):placed.length+' of '+items.length+' selections'
 const note='Review '+count+' on the pilot rails before loading. Rig mounts and fit checks stay separate.'+study+hold+skipped
 return {href:href+'#plan='+['1',air,rig,side,...parts].join('.'),note}
}

// Decode only known placements. Do not accept arbitrary plan names, measurements or markup.
export function readConsolePlan(tag,find){
 if(typeof tag!=='string'||tag.length>1024||!tag.startsWith('plan='))return
 const [v,air,rig,side,...parts]=tag.slice(5).split('.')
 if(v!=='1'||!Object.hasOwn(families,air)||!Object.hasOwn(rigs,rig)||!['L','R','both'].includes(side)||!parts.length||parts.length>32)return
 const placed=[]
 for(const part of parts){
  const [where,id,...extra]=part.split('~')
  if(extra.length||!id||side!=='both'&&where!==side)return
  const p=placement(air,id,where,placed),model=find[p.key]
  if(p.reason||!model||model.family!==families[air]||model.rows!==p.rows||model.station!==p.station)return
  placed.push(p)
 }
 const items=placed.map(({key,r,s},i)=>({key,r,s,id:'p'+i}))
 const hold=placed.some(p=>p.station?.startsWith('LI'))?' Hold the 06 tray in paired eight-row bays.':''
 return {name:families[air]+' pilot · '+rigs[rig],items,fit:{},checks:[],
  notes:'Rail study only. Check the rig, control sweep and exit before building.'+hold}
}
