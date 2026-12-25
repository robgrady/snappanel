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
<meta property="og:title" content="SnapPanel R3.9 · Interactive cockpit">
<meta property="og:description" content="Try the folding consoles and review the modular flight deck with Rob and Brian.">
<meta property="og:image" content="${url}overview.png">
<link rel="icon" href="./icon.svg">
<link rel="stylesheet" href="./review.css">
<script src="./review.js" defer></script>`
const header = read('header.html')
let main = src('viewer.html').replace(/<header>.*?<\/header>/s, () => header)
main = insert(main,'Front-Panel/index.html','./front/')
main = insert(main, '</head>',head+'\n</head>')
main = insert(main,'<button id=whole>Fit cockpit</button>', '<button id=whole>Fit cockpit</button><button id=share>Copy view link</button>')
main = insert(main,'<div hidden id=error>WebGL 2 is unavailable here. Open the included review PDF for views of the assembly and the station map for the wiring.</div>',`
 <div id="poster"><img alt="SnapPanel cockpit with the right row raised" src="./overview.png">
 <p id="loadNote" role="status">Loading the 3D cockpit…</p></div>
 <div hidden id="error">3D requires WebGL 2. Try the <a href="./stations.html">interactive station map</a> or <a href="./direct.pdf">read the direct mount guide</a>.</div>
 <noscript><style>#loadNote,.nav button,.tool,aside,.give{display:none!important}</style><p>Enable JavaScript for the interactive cockpit.</p></noscript>`)
main = insert(main,'@@DATA@@',JSON.stringify(models))
main = insert(main,'<button data-v=all>', '<button data-v=direct>Direct mount</button><button data-v=all>')
main = insert(main,'<div id="equipment" hidden>',read('lift.html')+'<div id="equipment" hidden><button id="try38">Try direct mounts with my equipment →</button>')
main = insert(main,'<button data-v=all>Overview</button>','<button data-v=all>R3.7 overview</button>')
main = insert(main,'<p id="gearInfo"></p>','<p id="gearInfo"></p><p>For an unknown desk, Direct mount reserves the full Big Desk footprint.</p>')
main = insert(main,'SnapPanel fit comparison','R3.7 legacy support comparison')
main = insert(main,'</style>',read('lift.css')+'</style>')
main = insert(main,'Interactive twin-row cockpit with independent console rotation','Interactive cockpit with independent console rotation')
main = insert(main,'SnapPanel R3.7 · Integrated','SnapPanel R3.9 · Integrated')
main = insert(main,'@@STATIONS@@',JSON.stringify(stations).replaceAll('<','\\u003c'))
main = insert(main,'@@LICENSE@@',src('Three-license.txt'))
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
const code = buildSync({
  stdin:{contents:scene.replaceAll('../Front-Panel/',dir+'Front-Panel/').replace('./gear_hits.json',dir+'Source/gear_hits.json').replace('./aircraft.js',dir+'Source/aircraft.js').replace('./placements.js',dir+'Source/placements.js')+'\n;\n'+read('scene-link.js'),resolveDir:process.cwd()},
  bundle:true,minify:true,write:false,target:'es2020'
}).outputFiles[0].text
main = insert(main,'@@CODE@@',code)
main = insert(main,"document.getElementById('error').hidden=false;", "document.body.classList.add('fallback');document.getElementById('error').hidden=false;")
assert(!main.includes('@@') && main.includes('id="feedback"'))
out('index.html',main)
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
out('stations.html',map)
for(const name of ['review.css','review.js','icon.svg']) copyFileSync(name,'dist/'+name)
copyFileSync(direct+'Overview.png','dist/overview.png')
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
out('front/index.html',front.replace('</head>','<link rel="icon" href="../icon.svg"></head>').replace(/modules\/([a-z0-9-]+)\/index.html/g,'$1/'))
for(const file of ['modules.csv','reference-index.csv','glass.png','hybrid.png','steam.png'])copyFileSync(dir+'Front-Panel/'+file,'dist/front/'+file)
const parts=read(dir+'SnapPanel-R37-Parts.html').replaceAll('SnapPanel-R37-Cockpit.html','./').replaceAll('SnapPanel-R37-Guide.pdf','./guide.pdf').replaceAll('SnapPanel-R37-BOM.xlsx','./bom.xlsx').replaceAll('Print/06_WAGO_tray.3mf','./tray.3mf')
out('parts.html',parts.replace('</head>','<link rel="icon" href="./icon.svg"></head>'))
copyFileSync(dir+'Print/06_WAGO_tray.3mf','dist/tray.3mf')
for (const id of ['simfab','mts','desktop']) assert(models.some(([m])=>m.role===id))
assert.equal(models.filter(([m])=>m.name==='Panel_231_608').length,8)
assert.equal(models.filter(([m])=>m.name==='Loom_231_108').length,8)
console.log('Packed',models.length,'geometry groups and',stations.length,'stations')
