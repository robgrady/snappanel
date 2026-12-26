// Full pilot kits and front alternatives. Preserve previously shared plan IDs.
const pilotFronts={}
for(const [k,group] of Object.entries(pilotKits)){
 const layout='kit'+k,labels='LI1 LI2 LO1 LO2 LO3 LO4 LO5 LO6 RI1 RI2 RO1 RO2 RO3 RO4 RO5 RO6'.split(' ')
 const side=group.data.filter(p=>p.rows)
 const fronts=group.data.filter(p=>!p.rows)
 const code=labels.map(b=>side.find(p=>p.active&&p.station===b).id).join('.')
 const name=group.name+' · compact pilot'
 printSets[layout]={name,prefix:k,grip:'center',layout,code,note:'16 fitted side controls and a fixed instrument bridge. G1 requires a separate support. Select Front panel for alternate layouts.'}
 for(const p of side)printCatalog[p.id]={...p,printable:true,title:p.family+' '+p.kind,name:p.code,legend:p.code,group:p.family+' · printable',icon:'switch',interface:p.note}
 for(const swap of [null,...fronts.filter(p=>!p.active)]){
  const id=layout+(swap?.code.slice(3)||'')
  const map=Object.fromEntries(fronts.filter(p=>p.active).map(p=>[p.station,p]))
  if(swap)map[swap.station]=swap
  pilotFronts[id]={name:swap?group.name+' · '+swap.kind:name,code:k,map}
 }
}
// Keep the original combined X3 drawing available to owners of the compact kit.
pilotFronts.kitBUcompact={...pilotFronts.kitBU,name:'F-14B(U) · compact BU-X3'}
pilotFronts.kitBU.name='F-14B(U) · VDIG-R D1'
printSets.kitBU.name='F-14B(U) · VDIG-R D1'
function pilotDesc(p){
 return {title:p.kind,name:p.code,detail:p.code+' · '+p.width+' mm × '+p.height+' mm · '+p.digital+' input contacts. '+(p.note||'Static instrument mockup. Verify support and clearances.'),pilotPart:p.code,pilotPorts:p.ports,pilotCount:p.digital}
}
const printImage=p=>p.pilot?'./pilot/'+p.pilot+'/Images/'+p.code+'.svg':'./modules/Images/'+p.code+'.svg'
const printPage=p=>(p.pilot?'./pilot/#':'./modules/#')+p.code
