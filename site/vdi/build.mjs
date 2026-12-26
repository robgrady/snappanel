import {buildSync} from 'esbuild'
import {readFileSync,mkdirSync,writeFileSync,copyFileSync} from 'node:fs'
export function vdi(){
 const read=p=>readFileSync(p,'utf8')
 const js=buildSync({entryPoints:['vdi/study.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
 const src='../prototypes/R3.7/',dst='dist/vdi/'
 mkdirSync(dst,{recursive:true})
 writeFileSync(dst+'index.html',read('vdi/index.html').replace('@@JS@@',()=>js.replaceAll('</script','<\\/script'))
 .replace('@@LIC@@',()=>read(src+'Source/Three-license.txt')+'\n'+read(src+'Front-Panel/PH-X2/fflate-LICENSE.txt')))
 writeFileSync(dst+'D1.bin',Buffer.from(JSON.parse(read('vdi/mesh.json')),'base64'))
 for(const name of ['VDI-D1-BOM.xlsx','Materials.csv','VDI-D1.zip','Guide.pdf','Parts.csv','Connections.csv','Template.pdf'])copyFileSync('vdi/'+name,dst+name)
}
