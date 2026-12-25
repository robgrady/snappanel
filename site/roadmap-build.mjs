import {features,phases} from './roadmap-data.mjs'
import {stages} from './reports.mjs'
import {readFileSync,writeFileSync,copyFileSync,mkdirSync,existsSync} from 'node:fs'
import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const root='https://robgrady.github.io/snappanel/'
const seen=new Set()
let doc=`# SnapPanel design roadmap

[Open the roadmap](${root}roadmap/) · [See build reports](${root}roadmap/#reports) · [Report a test](${root}roadmap/#test) · [How to review results](FEEDBACK.md)

Proposed priorities for the integrated R3.7 cockpit, interface draft 0.2 and Hardware B. The phases express order and dependencies. There are no promised dates or assigned individuals. Each discipline identifies the reviewer we need. A design status describes the starting evidence. Only a versioned test can establish a physical result.

The first milestone is a removable panel that fits, connects, transfers between compatible bays and generates the expected input. Collect successful attempts alongside failures. Pause affected tests on any safety concern.

`
for(const [i,[phase,title,goal]] of phases.entries()){
 doc+='## '+phase+' · '+title+'\n\n'+goal+'\n\n'
 for(const f of features.filter(d=>d.phase===i)){
  assert(/^SP-\d{2}$/.test(f.id)&&!seen.has(f.id)&&f.needs.every(v=>seen.has(v)))
  assert(f.test&&f.pass&&f.path&&Object.hasOwn(stages,f.stage))
  seen.add(f.id)
  doc+='### '+f.id+' · '+f.title+'\n\n'+f.goal+'\n\n'
  doc+='**'+f.role+'** · '+f.status+' · '+(f.needs.length?'Follows '+f.needs.join(', '):'Can start independently')+'\n\n'
  doc+='- **Trial** — '+f.test+'\n- **Pass condition** — '+f.pass+'\n- [Reference]('+root+f.path+') · [Report a result]('+root+'roadmap/#test='+f.id+')\n\n'
 }
}
assert.equal(seen.size,features.length)
doc+='---\n\nUpdate the source in [site/roadmap-data.mjs](site/roadmap-data.mjs). From site, run `node roadmap-build.mjs --write` to refresh this document. Keep IDs stable across phases.\n'
if(process.argv.includes('--write'))writeFileSync('../ROADMAP.md',doc)
export function roadmap(){
 assert.equal(readFileSync('../ROADMAP.md','utf8'),doc,'Refresh ROADMAP.md with node roadmap-build.mjs --write')
 const dir='dist/roadmap'
 mkdirSync(dir,{recursive:true})
 for(const f of features){
  const path=f.path.split(/[?#]/)[0]
  assert(existsSync('dist/'+path+(path.endsWith('/')||path===''?'index.html':'')),f.path)
 }
 copyFileSync('media/roadmap-bay.png',dir+'/bay.png')
 copyFileSync('media/SnapPanel-Test-Card.pdf',dir+'/test-card.pdf')
 copyFileSync('roadmap.css',dir+'/roadmap.css')
 copyFileSync('roadmap.html',dir+'/index.html')
 buildSync({entryPoints:['roadmap.js'],bundle:true,target:'es2020',minify:true,outfile:dir+'/roadmap.js'})
}
