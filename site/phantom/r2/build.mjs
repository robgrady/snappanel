import {deflateSync} from 'node:zlib'
import {buildSync} from 'esbuild'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
export function workshop(modules){
 const src='phantom/r2/',out='dist/front/assembly/',base='../prototypes/R3.7/'
 const read=p=>readFileSync(p,'utf8')
 const data=JSON.parse(read(src+'assemblies.json'))
 const inv=JSON.parse(read(src+'inventory.json'))
 if(data.length!==modules.length||data.length!==inv.assemblies)throw Error('R2 inventory mismatch')
 let paths=0
 for(const p of data){
  const ref=modules.find(d=>d.key===p.key)
  if(!ref||p.controls.length!==ref.controls.length||p.w!==ref.w||p.h!==ref.h)throw Error('Rebuild '+p.key)
  p.upstream=ref.upstream;paths+=p.pads.length
 }
 if(paths!==inv.paths)throw Error('R2 input schedule mismatch')
 const js=buildSync({entryPoints:[src+'app.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
 mkdirSync(out,{recursive:true})
 writeFileSync(out+'index.html',read(src+'index.html')
  .replace('@@DATA@@',()=>deflateSync(JSON.stringify(data),{level:9}).toString('base64'))
  .replace('@@JS@@',()=>js.replaceAll('</script','<\\/script'))
  .replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt')))
}
