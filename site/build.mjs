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
const models = JSON.parse(inventory)
assert.ok(models.length > 300 && stations.length === 34)
assert.deepEqual(stations, JSON.parse(file.match(/id=stations>(.*?)<\/script>/s)[1]))
const head = `<meta name="description" content="Explore Rob and Brian’s modular home simulator in 3D. Try the consoles, inspect the panel wiring and share design feedback.">
<meta name="theme-color" content="#112e33">
<meta name="referrer" content="no-referrer">
<meta property="og:title" content="SnapPanel R3.7 · Interactive cockpit">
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
 <div id="poster"><img alt="SnapPanel cockpit with two rows of panels on each side" src="./overview.png">
 <p id="loadNote" role="status">Loading the 3D cockpit…</p></div>
 <div hidden id="error">3D requires WebGL 2. Try the <a href="./stations.html">interactive station map</a> or <a href="./guide.pdf">view the guide</a>.</div>
 <noscript><style>#loadNote,.nav button,.tool,aside,.give{display:none!important}</style><p>Enable JavaScript for the interactive cockpit.</p></noscript>`)
main = insert(main,'@@DATA@@',inventory)
main = insert(main,'@@STATIONS@@',JSON.stringify(stations).replaceAll('<','\\u003c'))
main = insert(main,'@@LICENSE@@',src('Three-license.txt'))
const code = buildSync({
  stdin:{contents:src('scene.js').replaceAll('../Front-Panel/',dir+'Front-Panel/').replace('./gear_hits.json',dir+'Source/gear_hits.json').replace('./aircraft.js',dir+'Source/aircraft.js').replace('./placements.js',dir+'Source/placements.js')+'\n;\n'+read('scene-link.js'),resolveDir:process.cwd()},
  bundle:true,minify:true,write:false,target:'es2020'
}).outputFiles[0].text
main = insert(main,'@@CODE@@',code)
main = insert(main,"document.getElementById('error').hidden=false;", "document.body.classList.add('fallback');document.getElementById('error').hidden=false;")
assert(!main.includes('@@') && main.includes('id="feedback"'))
out('index.html',main)
copyFileSync(dir+'MTS-Fit.pdf','dist/MTS-Fit.pdf')
out('MTS-Fit.html',read(dir+'MTS-Fit.html').replaceAll('SnapPanel-R37-Cockpit.html','./').replaceAll('SnapPanel-R37-Parts.html','./parts.html'))
let map = read(dir+'SnapPanel-R37-Station-Map.html')
map = insert(map,'</style>', '</style>'+head)
map = map.replace(/<header>.*?<\/header>/s, () => header.replace('href="./stations.html">Station map', 'href="./">3D cockpit'))
map = insert(map,'</script></html>', read('map-link.js')+'\n</script></html>')
assert(map.includes('id="feedback"') && map.includes('>3D cockpit</a>'))
out('stations.html',map)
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
out('front/index.html',front.replace('</head>','<link rel="icon" href="../icon.svg"></head>').replace(/modules\/([a-z0-9-]+)\/index.html/g,'$1/'))
for(const file of ['modules.csv','reference-index.csv','glass.png','hybrid.png','steam.png'])copyFileSync(dir+'Front-Panel/'+file,'dist/front/'+file)
const parts=read(dir+'SnapPanel-R37-Parts.html').replaceAll('SnapPanel-R37-Cockpit.html','./').replaceAll('SnapPanel-R37-Guide.pdf','./guide.pdf').replaceAll('SnapPanel-R37-BOM.xlsx','./bom.xlsx').replaceAll('Print/06_WAGO_tray.3mf','./tray.3mf')
out('parts.html',parts.replace('</head>','<link rel="icon" href="./icon.svg"></head>'))
copyFileSync(dir+'Print/06_WAGO_tray.3mf','dist/tray.3mf')
for (const id of ['simfab','mts','desktop']) assert(models.some(([m])=>m.role===id))
assert.equal(models.filter(([m])=>m.name==='Panel_231_608').length,8)
assert.equal(models.filter(([m])=>m.name==='Loom_231_108').length,8)
console.log('Packed',models.length,'geometry groups and',stations.length,'stations')
