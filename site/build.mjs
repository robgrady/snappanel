import {hardwarePage} from './hardware-build.mjs'
import {execFileSync} from 'node:child_process'
import {publishPanels,fitCatalog} from './printed-build.mjs'
import {deskHost} from './desk-build.mjs'
import {commonInputs} from './wiring.mjs'
import {readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync} from 'node:fs'
import {buildSync} from 'esbuild'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const dir = '../prototypes/R3.7/'
const read = p => readFileSync(p, 'utf8')
const src = f => read(dir + 'Source/' + f)
const out = (p, v) => writeFileSync('dist/' + p, v)
const insert = (original, from, to) => {
  assert.ok(original.includes(from), 'Expected template token ' + from)
  return original.replace(from, () => to)
}
rmSync('dist', {force:true, recursive:true})
mkdirSync('dist')
const url = 'https://robgrady.github.io/snappanel/'
const file = read(dir + 'SnapPanel-R37-Cockpit.html')
const inventory = file.match(/id=inventory>(.*?)<\/script>/s)?.[1]
const stations = JSON.parse(src('stations.json'))
const lift = '../prototypes/R3.8/'
const direct='../prototypes/R3.9/'
// Apply the workshop convention to public descriptions without rounding the CAD.
for(const path of [direct+'Parts.csv',lift+'Parts.csv','lift.html','lift.js']){
 const prose=read(path)
 assert.doesNotMatch(prose,/\d\s+(?:thick|deep|long|wide|high|wall|above|below|clear)\b/i,path+' needs an explicit length unit')
 assert.doesNotMatch(prose,/\d+\.\d{2,}\s*mm\b/i,path+' should use workshop precision')
 assert.doesNotMatch(prose,/Ø\d+(?:\.\d+)?\s+(?:holes?|pin|bolt|bore)\b/i,path+' needs a diameter unit')
}
const models = JSON.parse(inventory).concat(JSON.parse(read(lift+'Source/lift.json')),JSON.parse(read(direct+'Source/direct.json')))
for(const fit of ['Big','Standard','SimFab']){
 const installed=models.filter(([m])=>m.fit===fit).map(([m])=>m)
 assert.equal(installed.filter(m=>m.name==='Post').length,6)
 assert.equal(installed.filter(m=>m.name==='Transfer_bolt').length,24)
}
assert.ok(models.length > 300 && stations.length === 34)
assert.deepEqual(stations, JSON.parse(file.match(/id=stations>(.*?)<\/script>/s)[1]))
const head = `<meta name="description" content="Explore Rob and Brian’s modular home simulator in 3D. Try the consoles, inspect the panel wiring and share design feedback.">
<meta name="theme-color" content="#112e33">
<meta name="referrer" content="no-referrer">
<meta property="og:title" content="SnapPanel R3.7 · Integrated cockpit">
<meta property="og:description" content="Try the folding consoles and review the modular flight deck with Rob and Brian.">
<meta property="og:image" content="${url}overview.png">
<link rel="icon" href="./icon.svg">
<link rel="stylesheet" href="./review.css">
<script src="./review.js" defer></script>`
import {menu} from './aircraft/fleet.mjs'
const header = insert(read('header.html'),'@@AIRCRAFT@@',menu)
let main = src('viewer.html').replace(/<header>.*?<\/header>/s, () => header)
main = insert(main,'Front-Panel/index.html','./front/')
main = insert(main, '</head>',head+'\n</head>')
main = insert(main,'<button id=whole>Fit cockpit</button>', '<button id=whole>Fit cockpit</button><button id=share>Copy view link</button>')
main = insert(main,'<div hidden id=error>WebGL 2 is unavailable here. Open the included review PDF for views of the assembly and the station map for the wiring.</div>',`
 <div id="poster"><img alt="Integrated twin-row cockpit" src="./overview.png">
 <p id="loadNote" role="status">Loading the 3D cockpit…</p></div>
 <div hidden id="error">3D requires WebGL 2. Try the <a href="./stations.html">interactive station map</a> or <a href="./guide.pdf">read the integrated cockpit guide</a>.</div>
 <noscript><style>#loadNote,.nav button,.tool,aside,.give{display:none!important}</style><p>Enable JavaScript for the interactive cockpit.</p></noscript>`)
main = insert(main,'@@STATIONS@@',JSON.stringify(stations).replaceAll('<','\\u003c'))
main = insert(main,'@@LICENSE@@',src('Three-license.txt'))

// Keep the original cockpit free of the experimental lift assemblies.
// Explicit links from those reviews still open their original geometry and poses.
import {deflateSync} from 'node:zlib'
function bundle(view, scene){
 const raw=view.match(/id=inventory>(.*?)<\/script>/s)[1]
 view=view.replace(raw,()=>deflateSync(raw,{level:9}).toString('base64'))
 scene=`import {unzlibSync as inflateInventory} from 'three/examples/jsm/libs/fflate.module.js'
 {const node=document.getElementById('inventory')
 node.textContent=new TextDecoder().decode(inflateInventory(Uint8Array.from(atob(node.textContent),ch=>ch.charCodeAt(0))))}
 `+scene
 const code = buildSync({
  stdin:{contents:scene.replaceAll('../Front-Panel/',dir+'Front-Panel/').replace('./gear_hits.json',dir+'Source/gear_hits.json').replace('./aircraft.js',dir+'Source/aircraft.js').replace('./placements.js',dir+'Source/placements.js')+'\n;\n'+read('scene-link.js'),resolveDir:process.cwd()},
  bundle:true,minify:true,write:false,target:'es2020'
 }).outputFiles[0].text
 view = insert(view,'@@CODE@@',code)
 view = insert(view,"document.getElementById('error').hidden=false;", "document.body.classList.add('fallback');document.getElementById('error').hidden=false;")
 assert(!view.includes('@@') && view.includes('id="feedback"'))
 return view
}
const profileText=read(dir+'Interface/profile.json')
const profile=JSON.parse(profileText)
copyFileSync(dir+'Interface/Panel-Interface.pdf','dist/interface.pdf')
const hardwareFile=dir+'Hardware/SnapPanel-Hardware-B.zip'
execFileSync(process.env.PYTHON||'python3',['-m','zipfile','-e',hardwareFile,'dist/hardware'])
copyFileSync(hardwareFile,'dist/hardware/SnapPanel-Hardware-B.zip')
copyFileSync(dir+'Hardware/SP8-A.zip','dist/hardware/SP8-A.zip')
import {unzipSync as readTray} from 'three/examples/jsm/libs/fflate.module.js'
const pairKit=readTray(readFileSync('dist/hardware/SP8-A.zip'))
out('hardware/SP8-A.pdf',pairKit['SP8-A.pdf'])
out('hardware/SP8-Q.stl',pairKit['Print/SP8-Q.stl'])
const {defs,meshes:facePrints,pilots}=publishPanels(dir,read,insert)
execFileSync(process.env.PYTHON||'python3',['-B','../prototypes/R3.7/PCB/release.py','dist'],{stdio:'inherit'})
// Side exports must use the same occupied and OPEN terminals as the solder board.
const routing=new Map(JSON.parse(read('dist/pcb/allocations.json')).filter(p=>!p.front).map(p=>[p.key,p]))
for(const [collection,panels] of [['modules',defs],['pilot',Object.values(pilots).flatMap(k=>k.data.filter(p=>p.rows))]]){
 for(const p of panels){
  const record=routing.get(collection+'-'+p.code)
  assert.deepEqual(record.ports,p.ports)
  p.terminals=record.circuits.filter(t=>t.pin).map(t=>[t.port,Number(t.pin),t.ref,t.label,t.role])
  assert.equal(p.terminals.length,p.ports.reduce((n,k)=>n+(k==='A6'?6:8),0))
  assert.equal(p.terminals.filter(t=>t[4]!=='OPEN').length,record.wired)
 }
}
const library=read('library.html').replace('@@PANELS@@',()=>JSON.stringify(defs)).replace('@@STATS@@',()=>read(dir+'Modules/slices.json'))
out('modules/index.html',library)
const rules='const printedDefs='+JSON.stringify(defs)+';\n'+read('printed.js')+'\nconst pilotKits='+JSON.stringify(pilots)+';\n'+read('pilot-layouts.js')+'\nconst panelProfile='+profileText+';\n'+read(dir+'Interface/io.js')+'\n'+read(dir+'Interface/rules.js')+'\n'
const {meshes:desktop,...deskSpec}=JSON.parse(read(dir+'Desk/geometry.json'))
const items=commonInputs(JSON.parse(inventory).filter(([m])=>m.role!=='desktop'),stations,profile).concat(desktop)
for(const side of ['Left','Right','Pair'])copyFileSync(dir+'Desk/Desk-'+side+'.step','dist/desk-'+side.toLowerCase()+'.step')
const hardwareModel=hardwarePage('dist/hardware',items)
const activeStations=stations.map(b=>b.start?{...b,detail:b.detail.replace(/^Phoenix IMC \/ MC/,'WAGO 231')}:b)
let cockpit=insert(main,'@@DATA@@',JSON.stringify(items))
cockpit=insert(cockpit,JSON.stringify(stations),JSON.stringify(activeStations))
cockpit=insert(cockpit,'<div id=wagoPanel hidden>',`<div id=wagoPanel hidden><p><a href="./interface.html">Common panel interface · draft 0.2 ↗</a> · <a href="./hardware/">Inspect the three-pair tray ↗</a> · <a href="./hardware/#short">LI1 / LI2 tray correction ↗</a></p>`)
cockpit=insert(cockpit,'<div id=arranger hidden>','<div id=arranger hidden><p><a href="./interface.html">Panel sizes and connectors ↗</a></p>')
cockpit=insert(cockpit,'<head>',`<head><script>
function routeStudy(){
 if(['direct','retrofit'].includes(new URLSearchParams(location.hash.slice(1)).get('view'))){
   location.replace('./studies.html'+location.search+location.hash)
 }
}
if(location.protocol!=='file:'){routeStudy();addEventListener('hashchange',routeStudy)}
</script>`)
cockpit=insert(cockpit,'<h3>Entry position</h3>',`<h3>Entry position</h3>
<p><a href="./entry/">Open floor in 3D · Compare chassis and test the approach ↗</a> <a href="./entry3/">E3 · Lift with trays ↗</a></p>
<div class="line" id="motion"><button id="wholeRight">Play right entry</button><button id="checkMts">Check MTS fit</button></div>`)
cockpit=insert(cockpit,'<p id="gearStatus"',`<div class="line"><button id="rightFit">Right HOTAS detail</button><button id="assembled">Overview</button></div>
<p id="gearStatus"`)
cockpit=insert(cockpit,'<b>635</b>','<b>635 mm</b>')
cockpit=insert(cockpit,'<b>345</b>','<b>345 mm</b>')
cockpit=insert(cockpit,'<b>540</b>','<b>540 mm</b>')
cockpit=insert(cockpit,'<p id=planLog',read('ports-plan.html')+'<p id=planLog')
cockpit=insert(cockpit,'<p id=details></p>','<p id=details></p><p id=ioNote></p>')
cockpit=insert(cockpit,'<p id=bayNote>',`<p><a href="./interface.html?example=four#ports">Four MFDs · cable example ↗</a></p><p id=bayNote>`)
let connected=rules+src('scene.js')
connected=insert(connected,'function profile(){',read('ports-plan.js')+'\nfunction profile(){')
connected=insert(connected,'const active=miniName(k)','renderIO(k);const active=miniName(k)')
connected=insert(connected,'selection=k;',`$('#ioNote').innerHTML=ioNote(d);selection=k;`)
connected=insert(connected,'code:plan.code(),layout,grip,rig','code:plan.code(),io:writeIO(),layout,grip,rig')
connected=insert(connected,'aircraft=choice(a.aircraft);','readIO(a.io);aircraft=choice(a.aircraft);')
connected=insert(connected,'new URLSearchParams({rig,aircraft,grip,panel:layout,plan:', 'new URLSearchParams({rig,aircraft,io:writeIO(),grip,panel:layout,plan:')

connected=insert(connected,'makePlan(data,catalog)','makePlan(data,catalog,panelFit)')
connected=connected.replaceAll('The bay keeps its input numbers and plug.','The panel keeps its plug. The bay supplies the input numbers.')
connected=insert(connected,"'One board on each side'","'Side connectors and expansion inputs'")
connected=insert(connected,'Gray WAGO plugs sit in teal trays on the right. Green Phoenix plugs stay on the left. Amber lines mark harness routes.', 'Both sides use WAGO 231. Multi-port side panels use SP12-Tray. Amber paths show the inboard loom. Route each drop outside the tray and allow slack at the hinge.')
connected=insert(connected,'RI1 and RI2 use WAGO 231 pairs. The two left stations retain Phoenix plugs.','All four switch bays use the same WAGO pair. Check the crosswise trays on the left.')

connected=insert(connected,'Check plugs and bindings on both sides.','Keep both panel plugs and update the software bindings.')
const startPreview=connected.indexOf("+(d.board==='R'?'WAGO 231':'Phoenix')")
const endPreview=connected.indexOf(" if(!plan.stock[k]&&k==='D01')",startPreview)
assert(startPreview>0&&endPreview>startPreview)
connected=connected.slice(0,startPreview)+`+(plan.stock[k]?panelProfile.electrical.family:'Reservation')+'.'
 const warn=[previewTransfer(plan,k,dest)]
 if(!same&&(!plan.stock[k]||plan.stock[k].rows!==d.rows||src&&plan.stock[plan.occupant(dest)]?.rows!==info(src).rows))$('#assign').textContent='Preview layout'
`+connected.slice(endPreview)
connected=insert(connected,"'Connector','Fit review'","'Connector','Fit review','Module ID','Panel rows','Size check','Panel plug','Harness plug','Primary connector terminals','Draft','Planned ports','Additional panel and rig connectors','Additional pin order or cable','Design limits'")
const rowStart=connected.indexOf('rows.push([b.id,b.title,b.rows')
const rowEnd=connected.indexOf('\n',rowStart)
assert(rowStart>0)
connected=connected.slice(0,rowStart)+'rows.push(exportPanel(b))'+connected.slice(rowEnd)
connected=insert(connected,"if(!Object.hasOwn(hosts,rig))rig='simfab'","if(!Object.hasOwn(hosts,rig))rig='mts'")
connected=insert(connected,"if(k==='all'&&gearParts.monitor!==undefined)return [-39,28,2510,[0,495,28],'MTS • Equipment comparison','Combined layout','Use My MTS to check the factory equipment and proposed adapter conflicts.']","")
connected=insert(connected,"[-39,31,2320,[0,456,-49],'March 2025 • MTS','Two independent consoles','Choose Mounts to inspect the base, three lower brackets per side and the separate instrument bridge.']","[34,40,2250,[0,426,-56],'March 2025 • MTS','Integrated twin-row cockpit','The right stick, armrest and both panel rows share one frame. The front instruments stay fixed. My MTS overlays the factory HOTAS mounts, desk and monitor for a separate fit check.']")
connected=insert(connected,"[50,18,2430,[0,438,10]","[58,23,2370,[0,390,26]")
connected=insert(connected,"'Two independent consoles'","'Integrated twin-row cockpit'")
connected=insert(connected,"'Clear the entry path'","'One moving assembly'")
// Viewing the equipment study must not leave a second set of control mounts on the main model.
connected=insert(connected,"&&['equipment','all','top','pilot','door'].includes(mode)","&&mode==='equipment'")
connected=insert(connected,"const combined=rig==='mts'&&Object.keys(gearParts).length>0&&['all','top','door','pilot'].includes(mode)","const combined=mode==='equipment'&&layer==='cockpit'")
connected=insert(connected,"'MTS comparison • Known adapter conflicts. Open My MTS for details.'","'Fit overlay only. Orange shows clashes between the factory equipment and proposed supports. Check clearances before building.'")
connected=insert(connected,"'MTS comparison • Full motion and device clearances unverified.'","'Static overlay only. Device clearance and motion need a physical check.'")
connected=insert(connected,"mode=key;let a=preset(mode)","stopMotion();mode=key;prepareControls();let a=preset(mode)")
connected=insert(connected,"sampleKit='11u10'","sampleKit='11u11'")
connected=insert(connected,"470 × 250 mm.","470 mm × 250 mm.")
connected=insert(connected,"724 × 424 mm","724 mm × 424 mm")
connected=insert(connected,"const views={",read('integrated.js')+'\nconst views={')
connected=insert(connected,"function draw(){","function draw(){updateMotionButton()")
cockpit=insert(cockpit,'<p id="gearLog"','<p><a href="./MTS-Fit-Overlay.png" target="_blank" rel="noopener">Annotated right mount ↗</a></p><p id="gearLog"')
connected=insert(connected,"$('#gearSeat').setAttribute", "$('#rightFit').disabled=!$('#hotR').checked; $('#gearSeat').setAttribute")
connected=insert(connected,"all('[data-layer]').forEach(b=>b.onclick=()=>{layer=b.dataset.layer;equipmentRefresh()})","all('[data-layer]').forEach(b=>b.onclick=()=>{layer=b.dataset.layer;equipmentRefresh();reset()})")
;[connected,cockpit]=deskHost(connected,cockpit,deskSpec,read,insert)
;[connected,cockpit]=fitCatalog(connected,cockpit,facePrints,read,insert)
const trayParts=hardwareModel.filter(([g])=>['bed','D8-A','D8-B','A6'].includes(g))
const fitWings=Object.fromEntries(hardwareModel.filter(([g,n])=>g==='samples'&&/^SP(8|10|12)-Wing$/.test(n)).map(([,n,,v,f])=>[n,[v,f]]))
connected=insert(connected,'const printMaterials=', 'const fitWings='+JSON.stringify(fitWings)+';\nconst trayParts='+JSON.stringify(trayParts)+';\nconst printMaterials=')
// D1 stays in the integrated cockpit. Archived lift studies retain their own faces.
cockpit=insert(cockpit,'<div id="equipment" hidden>',read('vdi/cockpit.html')+'<div id="equipment" hidden>')
connected=insert(connected,'const builtDash=',read('vdi/cockpit.js')+'\n'+read('b2/cockpit.js')+'\nconst builtDash=')
connected=insert(connected,'function refreshPlan(){','function refreshPlan(){b2revision++;')
connected=insert(connected,'if(k===b.id)continue','if(b2side(b,k)||k===b.id)continue')
connected=insert(connected,'function addDash(key){','function addDash(key){b2dash(key);')
connected=insert(connected,'function mesh(shape,m,n){',`if(b2ids.has(b2face(p.code))){b2mount(b2face(p.code),x,y,z,dd,true);continue}
   function mesh(shape,m,n){`)
connected=insert(connected,' const chosen=pilotFronts[layout]',` if(d.starter)return layout===d.starter
 const pre=layout==='f16'?'f16c':layout==='fa18'?'fa18c':''
 if(pre&&!d.dash&&['display','front'].includes(d.role)&&b2loaded.has(pre+'-bay-'+d.tag))return d.name==='Display_base'||d.name==='Front_module'
 const chosen=pilotFronts[layout]`)
connected=connected.replace('Static instrument cards.','Printed fit models and instrument cards.')

connected=insert(connected,'function extraVisible(d){',`function extraVisible(d){
 if(layout==='f14classic'&&d.tag==='X3')return d.variant==='f14'||d.name==='Display_base';`)
connected=insert(connected,"+d.detail\n}\nfunction locate()", "+d.detail\n showVDIStation()\n}\nfunction locate()")
connected=insert(connected,'let hit=ray.intersectObjects(items.filter',`if(pickPart(ray)){drag=null;return}
 let hit=ray.intersectObjects(items.filter`)
connected=insert(connected,'function preset(k){',`function preset(k){
 if(deckID()&&rig!=='desk'&&k==='front')return [0,0,1370,[0,725,414],...views.front.slice(4)]
 if(deckID()&&rig!=='desk'&&k==='pilot')return [0,-20,...views.pilot.slice(2)]`)
connected=insert(connected,'function reset(){','function reset(){focused="";')
connected=insert(connected,'function draw(){','function draw(){syncVDI();')
connected=insert(connected,'renderer.render(scene,activeCam)','showVDIState();renderer.domElement.dataset.b2=new Set(items.filter(o=>o.visible&&o.userData.b2).map(o=>o.userData.b2)).size;renderer.render(scene,activeCam)')
connected=insert(connected,'function locate(){',`function locate(){
 if(selection==='X3'&&d1Active()){zoomPart(modulePick.value);return}`)
cockpit=insert(cockpit,'<p id="gearInfo">','<p><a href="./screen/" id="screenPlan">Plan around a monitor ↗</a></p><p id="gearInfo">')
connected=insert(connected,"function draw(){","function draw(){syncSurround();")
connected=insert(connected,"if(d.role==='equipment')return rig==='mts'","if(monitorPlan&&d.role==='equipment'&&d.option==='screen')return false\n if(d.role==='equipment')return rig==='mts'")
connected=insert(connected,"' Screen is a 724 mm × 424 mm example.'","monitorDescription()")
connected=insert(connected,"if(gearCode)u.searchParams.set('gear',gearCode)","if(window.screenPlanCode)u.searchParams.set('surround',window.screenPlanCode)\n   if(gearCode)u.searchParams.set('gear',gearCode)")
connected=read('screen/cockpit.js')+'\n'+connected
out('index.html',bundle(cockpit,connected))
for(const f of ['MTS-Integrated-Entry.mp4','MTS-Integrated.png','MTS-Fit-Overlay.png'])copyFileSync('media/'+f,'dist/'+f)


main = insert(main,'@@DATA@@',JSON.stringify(models))
main = insert(main,'<button data-v=all>', '<button data-v=direct>Direct mount</button><button data-v=all>')
main = insert(main,'<div id="equipment" hidden>',read('lift.html')+'<div id="equipment" hidden><button id="try38">Try direct mounts with my equipment →</button>')
main = insert(main,'<button data-v=all>Overview</button>','<button data-v=all>R3.7 overview</button>')
main = insert(main,'<p id="gearInfo"></p>','<p id="gearInfo"></p><p>For an unknown desk, Direct mount reserves the full Big Desk footprint.</p>')
main = insert(main,'SnapPanel fit comparison','R3.7 legacy support comparison')
main = insert(main,'</style>',read('lift.css')+'</style>')
main = insert(main,'Interactive twin-row cockpit with independent console rotation','Interactive cockpit with independent console rotation')
main = insert(main,'SnapPanel R3.7 · Integrated','SnapPanel R3.9 · Integrated')
// Mount the R3.8 viewer on the existing station, rig and sharing controls.
let scene = src('scene.js')
scene = insert(scene,'const views={',read('lift.js')+`
const views={
 direct:[...views38.compact,'R3.9   /   Direct mount','Six posts on the rig','The rig supports each lift and the fixed front bridge. Your HOTAS mounts stay in place.'],
 retrofit:[...views38.rig,'R3.8   /   Fit study','Independent lift consoles','Keep the HOTAS on the rig. Each eight-panel row lifts on its own rear pivot. The instrument bridge stands clear of the desk.'],`)
scene = insert(scene,'function reset(){',`function reset(){
 if(liftView(mode))return retroLook('rig')`)
scene = insert(scene,'mode=key;let a=preset(mode)',`mode=key;retrofitSelect(key)
 if(!pod&&!liftView(key)&&key!=='equipment')$('#rigHint').textContent='R3.7   /   '+$('#rigHint').textContent
 let a=preset(mode)`)
scene = insert(scene,'o.visible=visible(d);',`if(retro){o.visible=drawRetro(o,d,retro,sign,angle,t,cs,sn);continue}
    if(d.r38||d.r39){o.visible=false;continue}
    o.visible=visible(d);`)
scene = insert(scene,'shadow.visible=mode',`const retro=liftView(mode)?retrofitSetup(la,ra):null
 shadow.visible=!retro&&mode`)
scene = insert(scene,"$('#strap').textContent=target?info(target).title.toUpperCase()", "if(!retro)$('#strap').textContent=target?info(target).title.toUpperCase()")
scene = insert(scene,"if(mode==='pilot'){\n   pov.aspect", "if(mode==='pilot'||retro&&look38==='eye'){\n   pov.aspect")
scene = insert(scene,"$('#whole').onclick=()=>selectView('all')","$('#whole').onclick=()=>liftView(mode)?reset():selectView('all')")
scene = insert(scene,'Known adapter conflicts. Open My MTS for details.', 'R3.7 conflicts. Try Direct mount with this equipment.')

scene = insert(scene,"selectView(Object.hasOwn(views,entry)?entry:'all')","selectView(Object.hasOwn(views,entry)?entry:rig==='desk'?'all':'direct')")
main=insert(main,'<main>',`<main><div class="archive-note">Archived lift studies · <a href="./">Return to the integrated cockpit</a></div>`)
main=insert(main,'<span>R3.7</span>','<span>Archive</span>')
main=insert(main,'SnapPanel R3.9 · Integrated cockpit</title>','SnapPanel R3.9 · Archived mount studies</title>')
out('studies.html',bundle(main,scene))
copyFileSync(direct+'Fit-guide.pdf','dist/direct.pdf')
copyFileSync(direct+'Parts.csv','dist/direct.csv')
copyFileSync(direct+'SnapPanel-R39-STEP.zip','dist/direct-step.zip')
const bracket=direct+'Right-Bracket/'
copyFileSync('bracket.html','dist/bracket.html')
buildSync({entryPoints:['bracket.js'],bundle:true,minify:true,outfile:'dist/bracket.js',target:'es2020'})
mkdirSync('dist/bracket')
const printable=readdirSync(bracket+'STL/').filter(f=>f.endsWith('.stl'))
assert.equal(printable.length,8)
for(const file of printable)copyFileSync(bracket+'STL/'+file,'dist/bracket/'+file)
copyFileSync(bracket+'Right-Bracket.pdf','dist/right-bracket.pdf')
copyFileSync(bracket+'Print/AB-First-fit.3mf','dist/first-fit.3mf')
copyFileSync(bracket+'MTS-Right-Bracket.zip','dist/right-bracket.zip')

copyFileSync(lift+'Fit-guide.pdf','dist/lift.pdf')
copyFileSync(lift+'Parts.csv','dist/lift.csv')
copyFileSync(lift+'SnapPanel-R38-STEP.zip','dist/lift-step.zip')
copyFileSync(dir+'MTS-Fit.pdf','dist/MTS-Fit.pdf')
out('MTS-Fit.html',read(dir+'MTS-Fit.html').replaceAll('SnapPanel-R37-Cockpit.html','./').replaceAll('SnapPanel-R37-Parts.html','./parts.html'))
let map = read(dir+'SnapPanel-R37-Station-Map.html')
map = insert(map,'</style>', '</style>'+head)
map = map.replace(/<header>.*?<\/header>/s, () => header.replace('href="./stations.html">Station map', 'href="./">3D cockpit'))
map = insert(map,'</script></html>', read('map-link.js')+'\n</script></html>')
assert(map.includes('id="feedback"') && map.includes('>3D cockpit</a>'))
const planStart=map.indexOf('const D=['),planEnd=map.indexOf('// Order matches the physical side bay IDs',planStart)
const helpers=map.indexOf('const $=s=>',planStart),oldPlan=map.indexOf('function makePlan(',helpers)
assert(planStart>0&&planEnd>oldPlan&&oldPlan>helpers&&helpers>planStart)
map=map.slice(0,planStart)+'const D='+JSON.stringify(activeStations)+';\n'+map.slice(helpers,oldPlan).split('// A bay owns')[0]+rules+src('placements.js').replace('export function makePlan','function makePlan').replace('review=legacyFit','review=panelFit')+'\n'+map.slice(planEnd)
map=insert(map,"(d.board==='R'?'231-608 + 231-108/037-000':'1857948 + 1803633')","(panelProfile.electrical.panel+' + '+panelProfile.electrical.harness)")
map=insert(map,"if(a&&mode!='frame'){","if(a&&mode!='frame'&&d.status!=='Reservation'){")
map=insert(map,'<aside id=insight>','<aside id=insight><p><a href="./interface.html">Common panel interface ↗</a></p>')
map=insert(map,"$('#info').innerHTML=s\n","$('#info').innerHTML=s+'<p>'+ioNote(d)+'</p>'\n")
map=insert(map,"const mapPlan=makePlan(D,{...aircraftControls,","const mapPlan=makePlan(D,{...printCatalog,...aircraftControls,")
map=insert(map,"const mapQuery=new URLSearchParams","Object.assign(starters,printSets);const mapQuery=new URLSearchParams")
map=insert(map,` return group(x,y,'<g class="pick `,` if(!io&&d.pilotPart)t='<rect class="tile" x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" fill="#122426"/><image href="./pilot/'+d.pilotPart.slice(0,2)+'/Images/'+d.pilotPart+'.svg" x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'"/>'
 if(!io&&printCatalog[d.unit]&&d.status==='Matching size'){
 const card=printCatalog[d.unit],height=card.height||113.7
 t='<rect class="tile" x="-74.5" y="'+(-height/2)+'" width="149" height="'+height+'" fill="#122426"/><image href="'+printImage(card)+'" x="-74.5" y="'+(-height/2)+'" width="149" height="'+height+'"/>'
 }
 return group(x,y,'<g class="pick `)
map=insert(map,"let mode='deck',id='RI1'", "for(const [key,p] of Object.entries(pilotFronts[mapLayout]?.map||{}))if(key!=='G1')Object.assign(find(key),pilotDesc(p));\nlet mode='deck',id='RI1'")
map=insert(map,"$('#info').innerHTML=s+'<p>'+ioNote(d)+'</p>'",`$('#info').innerHTML=d.pilotPart?'<h2>'+d.title+'</h2><p>'+d.detail+'</p><p>'+(d.pilotPorts.join(' + ')||'Static instrument card')+'</p><a href="./pilot/#'+d.pilotPart+'">View kit and wiring ↗</a>':s+'<p>'+ioNote(d)+'</p>'`)
map=insert(map," if(io){\n  t+=tx(0,h>150?", " if(io){\n  if(d.pilotPart)sub=d.pilotCount?d.pilotCount+' INPUTS':'STATIC';\n  t+=tx(0,h>150?")
out('stations.html',map)
out('panel-profile.json',profileText)
let sheet=insert(read('interface.html'),'@@PROFILE@@',profileText)
for(const [token,file] of Object.entries({PORT_STYLES:'ports.css',PORTS:'ports.html',PORT_JS:'ports.js',DESK_FIT:'fit.html'}))sheet=insert(sheet,'@@'+token+'@@',read(file))
out('interface.html',sheet)
for(const shot of ['desk-clamp.jpg','desk-pilot.jpg'])copyFileSync('media/'+shot,'dist/'+shot)

for(const name of ['review.css','review.js','icon.svg']) copyFileSync(name,'dist/'+name)
copyFileSync(dir+'SnapPanel-R37-Overview.png','dist/overview.png')
copyFileSync(dir+'SnapPanel-R37-Guide.pdf','dist/guide.pdf')
copyFileSync(dir+'SnapPanel-R37-BOM.xlsx','dist/bom.xlsx')
mkdirSync('dist/front')
const front=read(dir+'Front-Panel/index.html').replaceAll('../SnapPanel-R37-Cockpit.html','../').replaceAll('../SnapPanel-R37-Guide.pdf','../guide.pdf')
const modules=readdirSync(dir+'Front-Panel/modules',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)
for (const slug of modules){
 assert(/^[a-z0-9-]+$/.test(slug))
 const page=read(dir+'Front-Panel/modules/'+slug+'/index.html').replaceAll('../../index.html','../').replaceAll('../../../SnapPanel-R37-Cockpit.html','../../')
 mkdirSync('dist/front/'+slug)
 out('front/'+slug+'/index.html',page.replace('</head>','<link rel="icon" href="../../icon.svg"></head>'))
}
assert(modules.includes('mfd')&&modules.includes('rwr'))
out('front/index.html',insert(front,'<a href="reference-index.csv">','<a href="../screen/">Monitor planner</a><a href="../frame/">27″ frame</a><a href="reference-index.csv">').replace('</head>','<link rel="icon" href="../icon.svg"></head>').replace(/modules\/([a-z0-9-]+)\/index.html/g,'$1/'))
for(const file of ['modules.csv','reference-index.csv','glass.png','hybrid.png','steam.png'])copyFileSync(dir+'Front-Panel/'+file,'dist/front/'+file)
const parts=read(dir+'SnapPanel-R37-Parts.html').replaceAll('SnapPanel-R37-Cockpit.html','./').replaceAll('SnapPanel-R37-Guide.pdf','./guide.pdf').replaceAll('SnapPanel-R37-BOM.xlsx','./bom.xlsx').replaceAll('Print/06_WAGO_tray.3mf','./tray.3mf')
out('parts.html',parts.replace('<main>',`<main><p><b>R3.7 prototype BOM.</b> The sheet and guide document the original mixed wiring. For the new common plug on both sides, use the <a href="./interface.html">draft interface and connector counts</a>.</p>`).replace('</head>','<link rel="icon" href="./icon.svg"></head>'))
copyFileSync(dir+'Print/06_WAGO_tray.3mf','dist/tray.3mf')
for (const id of ['simfab','mts','desktop']) assert(models.some(([m])=>m.role===id))
assert.equal(models.filter(([m])=>m.name==='Panel_231_608').length,8)
assert.equal(models.filter(([m])=>m.name==='Loom_231_108').length,8)
console.log('Packed',models.length,'geometry groups and',stations.length,'stations')

import {lab} from './front-lab/build.mjs'
lab()
import {planner} from './replica/build.mjs'
planner()
execFileSync(process.env.PYTHON||'python3',['-B','../prototypes/R3.7/Pilot/Replica/Workshop/publish.py','dist/workshop'],{stdio:'inherit'})
import {gauges} from './gauges/build.mjs'
gauges()
import {buildEntry3} from './entry3/build.mjs'
import {buildHog} from './hog/package.mjs'
buildEntry3()
buildHog()
import {entry} from './entry/build.mjs'
entry()
import {phantom} from './phantom/build.mjs'
phantom()
import {roadmap} from './roadmap-build.mjs'
import {bench} from './bench/build.mjs'
import {carrier} from './carrier/build.mjs'
carrier()
roadmap()
bench()
import {vdi} from './vdi/build.mjs'
vdi()
import {publishFlight} from './flight/build.mjs'
publishFlight()
import {publishB1} from './b1/build.mjs'
publishB1()
import {publishB2} from './b2/build.mjs'
publishB2()
import {publishAircraft} from './aircraft/build.mjs'
import {buildPicker} from './picker/build.mjs'
const reviewRoot='dist/quality'
mkdirSync(reviewRoot,{recursive:true})
const embed=data=>JSON.stringify(data).replaceAll('<','\\u003c')
out('quality/index.html',read('quality.html')
 .replace('@@ITEMS@@',()=>embed(JSON.parse(read('dist/bench/list.json')).map(({id,name,seat,air,count,plates})=>({id,name,seat,air,count,plates}))))
 .replace('@@LIMITS@@',()=>embed(JSON.parse(read('../quality/assembly-limits.json'))))
 .replace('@@HOLDS@@',()=>embed(JSON.parse(read('../quality/holds.json')))))
buildPicker(publishAircraft())

import {buildScreen} from './screen/build.mjs'
buildScreen()
import {buildFrame} from './frame/build.mjs'
buildFrame('dist/frame',inventory)
execFileSync(process.env.PYTHON||'python3',['-B','frame/audit.py','dist/frame/F27-Kit.zip'],{stdio:'inherit'})
execFileSync(process.execPath,['tests/terminal-map.mjs'],{stdio:'inherit'})
// Create the two public audit tables, then check the complete site including the new links.
execFileSync(process.env.PYTHON||'python3',['-B','../tools/review.py','--reports',reviewRoot,'--site','dist'],{stdio:'inherit'})
