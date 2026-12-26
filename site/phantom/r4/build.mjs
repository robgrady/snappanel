import {buildSync} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs'
import {createHash} from 'node:crypto'
export function printShop(modules){
 const src='phantom/r4/',out='dist/front/print/',base='../prototypes/R3.7/'
 const read=p=>readFileSync(p,'utf8')
 const db=JSON.parse(read(src+'catalog.json'))
 const hash={}
 for(const k of ['common',...modules.map(p=>p.key)]){
  if(k!=='common'&&!db.modules[k]?.parts.some(r=>r[4]==='Mount'))throw Error('Missing print kit '+k)
  hash[k]=createHash('sha256').update(readFileSync(src+'bank/'+k+'.zip')).digest('hex').slice(0,12)
 }
 const code=buildSync({entryPoints:[src+'viewer.js'],define:{BANK:JSON.stringify(hash)},bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
 mkdirSync(out,{recursive:true})
 cpSync(src+'bank',out+'bank',{recursive:true})
 writeFileSync(out+'index.html',read(src+'index.html')
  .replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt'))
  .replace('@@APP@@',()=>code.replaceAll('</script','<\\/script')))
}
