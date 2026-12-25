import {readFileSync,writeFileSync} from 'node:fs'
import {buildSync} from 'esbuild'
export function hardwarePage(folder){
 const read=p=>readFileSync(p,'utf8')
 const script=buildSync({entryPoints:['hardware.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
 const model=read(folder+'/model.json')
 const html=read('hardware.html').replace('@@MODEL@@',()=>model).replace('@@APP@@',()=>script)
 writeFileSync(folder+'/index.html',html)
 return JSON.parse(model)
}
