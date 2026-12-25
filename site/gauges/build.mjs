import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs'
import {buildSync} from 'esbuild'
import {frontData} from '../front-lab/build.mjs'
const base='../prototypes/R3.7/',root=base+'Front-Panel/PH-X2/'
const text=p=>readFileSync(p,'utf8')
export const gaugeData=()=>({
  cad:JSON.parse(text(root+'carrier.json')),raw:JSON.parse(text(root+'gauge-meshes.json')),
  card:readFileSync(root+'lower-inserts.svg').toString('base64')
})
export const licenses=()=>['OpenPhantom','fflate'].map(s=>s+'\n'+text(root+s+'-LICENSE.txt')).join('\n')
export function gauges(){
  const dir='dist/front/gauges/'
  mkdirSync(dir,{recursive:true})
  const data=frontData()
  data.des=gaugeData()
  const js=buildSync({entryPoints:['gauges/app.js'],bundle:true,minify:true,target:'es2020',write:false}).outputFiles[0].text
  const html=text('gauges/index.html').replace('@@LICENSE@@',()=>text(base+'Source/Three-license.txt')+'\n'+licenses())
    .replace('@@DATA@@',()=>JSON.stringify(data)).replace('@@APP@@',()=>js.replaceAll('</script','<\\/script'))
  writeFileSync(dir+'index.html',html)
  for(const f of ['PH-X2B-Fit.zip','PH-X2B-Guide.pdf'])if(existsSync(root+f))copyFileSync(root+f,dir+f)
}
