import {writeFileSync,readFileSync,cpSync,copyFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
function pack(file){
 const f=readFileSync(file),n=f.readUInt32LE(80)
 assert.equal(f.length,84+n*50)
 const index=new Map(),v=[],skin=[],letters=[]
 for(let k=0;k<n;k++){
   const tri=[],zz=[]
   for(let i=0;i<3;i++){
     const pt=[0,1,2].map(j=>Math.round(f.readFloatLE(96+k*50+i*12+j*4)*1000))
     zz.push(pt[2])
     // 122 mm needs more than 16 bits at micron resolution. Keep 0.01 mm.
     const key=pt.join(',')
     if(!index.has(key)){index.set(key,index.size);v.push(...pt.map(x=>Math.round(x/10)))}
     tri.push(index.get(key))
   }
   ;(Math.max(...zz)>3000?letters:skin).push(...tri)
 }
 assert(index.size<65536&&letters.length>0)
 const enc=a=>Buffer.from(a.buffer).toString('base64')
 return [enc(Int16Array.from(v)),enc(Uint16Array.from([...skin,...letters])),skin.length]
}
export function publishPanels(dir,read,insert){
 const base=dir+'Modules/',dest='dist/modules/'
 const defs=JSON.parse(read(base+'panels.json'))
 assert.equal(defs.length,16)
 const meshes=Object.fromEntries(defs.map(p=>[p.id,pack(base+'Print/'+p.code+'.stl')]))
 mkdirSync(dest)
 for(const folder of ['Print','Images','STEP'])cpSync(base+folder,dest+folder,{recursive:true})
 for(const f of ['panels.json','slices.json','checks.json','Slices.csv','Wiring.csv','Parts.csv','Sets.csv','Plates.csv','Workshop.pdf','SnapPanel-Modules.zip'])
   copyFileSync(base+f,dest+f)
 execFileSync(process.env.PYTHON||'python3',[base+'package.py',dest,'--site'])
 const folder='dist/pilot/'
 execFileSync(process.env.PYTHON||'python3',[dir+'Pilot/release.py','site',folder])
 const pilots=JSON.parse(read(folder+'library.json'))
 copyFileSync('pilot.html',folder+'index.html')
 mkdirSync(folder+'meshes')
 for(const [id,kit] of Object.entries(pilots)){
  assert.equal(kit.data.filter(p=>p.active).length,26)
  for(const p of kit.data){
    if(p.rows&&!meshes[p.id])writeFileSync(folder+'meshes/'+p.id+'.json',JSON.stringify(pack(folder+id+'/Print/'+p.code+'.stl')))
    if(!p.rows){delete p.windows;p.controls=p.controls.map(({x,y,type,diameter})=>({x,y,type,diameter}))}
  }
 }
 return {defs,meshes,pilots}
}
export function fitCatalog(script,view,meshes,read,insert){
 const edit=(a,b)=>script=insert(script,a,b)
 view=insert(view,'<p id=preview>', '<div hidden id="printPreview" style="margin:12px 0;font-size:14px;line-height:1.5"></div><p id=preview>')
 view=insert(view,'<div id=arranger hidden>','<div id=arranger hidden><a href="./pilot/">Pilot workshop ↗</a> · <a href="./modules/">First collection ↗</a> · <a href="./hardware/">Hardware ↗</a>')
 edit('const catalog={...options,...aircraftControls}',"Object.assign(starters,printSets);for(const [id,s] of Object.entries(printSets))document.querySelector('#aircraft').add(new Option(s.name,id));const catalog={...options,...aircraftControls,...printCatalog}")
 edit('const plan=makePlan','const printMeshes='+JSON.stringify(meshes)+';\n'+read('printed-scene.js')+'\nconst plan=makePlan')
 edit("g.label=name+' · reserve space'","g.label=name.endsWith('printable')?name:name+' · reserve space'")
 edit("new Option(key+' · '+d.name,key)","new Option(d.printable?d.code+' · '+d.kind:key+' · '+d.name,key)")
 edit("unit.value='LO4';sidePick.value='R'\n applyProfile","const print=printSets[key];unit.value=print?print.prefix+'01':'LO4';sidePick.value=print?printCatalog[unit.value].station[0]:'R';if(print)bayList(printCatalog[unit.value].station)\n applyProfile")
 edit("$('#lightsRight').hidden=rig==='desk'","$('#lightsRight').hidden=rig==='desk'||!!printSets[aircraft]")
 edit("if(from)sidePick.value=from[0]==='L'?'R':'L';bayList(from?sidePick.value+from.slice(1):null)","if(from)sidePick.value=from[0]==='L'?'R':'L';else if(printCatalog[k])sidePick.value=printCatalog[k].station[0];bayList(from?sidePick.value+from.slice(1):printCatalog[k]?.station)")
 edit("renderIO(k);","renderIO(k);previewPrint(k);")
 edit("plan.stock[k]?'Install here'","(plan.stock[k]||printCatalog[k])?'Install here'")
 edit("plan.stock[k]?panelProfile.electrical.family","(plan.stock[k]||printCatalog[k])?panelProfile.electrical.family")
 edit("if(!same&&(!plan.stock[k]||plan.stock[k].rows!==d.rows||src&&plan.stock[plan.occupant(dest)]?.rows!==info(src).rows))","if(!same&&(plan.available[k].rows!==d.rows||src&&plan.available[plan.occupant(dest)]?.rows!==info(src).rows))")
 edit("if(!plan.stock[k]&&!same)","if(!plan.stock[k]&&!printCatalog[k]&&!same)")
 edit("d.rows===plan.stock[unit.value]?.rows","d.rows===plan.available[unit.value]?.rows")
 edit("if(b.status==='Matching size')clone(","if(printCatalog[k]&&b.status==='Matching size'){fitPrinted(printCatalog[k],x,y,dd);continue}\n   if(b.status==='Matching size')clone(")
 edit("'Design limits'","'Design limits','Fitted control wiring','Proposed controller patch','Side tray'")
 edit('items=items.filter(o=>!o.userData.temporary);fitted=[]','items=items.filter(o=>!o.userData.temporary);fitted=[];resetTrays()')
 edit('function extraVisible(d){',read('pilot-scene.js')+'\nfunction extraVisible(d){if(!dashVisible(d))return false;')
 edit(" inspect(selection)\n}\nlet shadow=", " addDash(layout);inspect(selection)\n}\nlet shadow=")

 edit("if(d.role==='display'&&/^X[1-5]$/.test(d.tag)&&d.name!=='Display_base'", "if(!d.dash&&d.role==='display'&&/^X[1-5]$/.test(d.tag)&&d.name!=='Display_base'")
 edit("$('#ioNote').innerHTML=ioNote(d)", "$('#ioNote').innerHTML=d.pilotPart?'<a href=./pilot/#'+d.pilotPart+'>Print files and pin map ↗</a>':ioNote(d)")
 edit(" refreshPlan();bayList(hash.get('bay')||'RO4',valid?",` const first=pilotKits[starter.prefix]&&pilotFronts[starter.layout]&&!selectedUnit?printCatalog[starter.prefix+'01']:null
 if(first){unit.value=first.id;sidePick.value=first.station[0]}
 refreshPlan();bayList(hash.get('bay')||first?.station||'RO4',valid?`)
 edit("d.start?d.board+' • D'","d.pilotPart?d.pilotPart:d.start?d.board+' • D'")
 return [script,view]
}
