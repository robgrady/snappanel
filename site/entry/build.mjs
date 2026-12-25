import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {gaugeData,licenses} from '../gauges/build.mjs'
import {frontData} from '../front-lab/build.mjs'
import {buildSync} from 'esbuild'

// Keep the offline page and the published page byte-identical.
export function entry(){
  const read=p=>readFileSync(p,'utf8')
  const base='../prototypes/R3.7/'
  const inventory=JSON.parse(read(base+'SnapPanel-R37-Cockpit.html').match(/id=inventory>(.*?)<\/script>/s)[1])
  const data=JSON.parse(execFileSync(process.env.PYTHON||'python3',['-B','entry/floor.py'],{encoding:'utf8'}))
  data.front=frontData()
  data.front.des=gaugeData()
  data.mesh={}
  for(const {b} of data.items) if(Number.isInteger(b)){
    const [d,v,t]=inventory[b]
    data.mesh[b]=[d.scale||32,v,t]
  }
  const js=buildSync({entryPoints:['entry/app.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
  const page=read('entry/view.html').replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+licenses())
    .replace('@@DATA@@',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
    .replace('@@APP@@',()=>js.replaceAll('</script','<\\/script'))
  mkdirSync('dist/entry',{recursive:true})
  writeFileSync('dist/entry/index.html',page)
  copyFileSync('media/Entry-E2.mp4','dist/entry/floor.mp4')
  copyFileSync('media/Entry-E1.mp4','dist/entry/motion.mp4')
}
