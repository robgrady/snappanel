import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {buildSync} from 'esbuild'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
export function carrier(dest='dist/pcb/carrier',preview=false){
 const src='../prototypes/R3.7/PCB/Carrier/'
 const read=path=>readFileSync(path,'utf8')
 const sets=Object.fromEntries(['VP-04','HG-02'].map(code=>[code,JSON.parse(read(src+'parts/'+code+'.json'))]))
 const js=buildSync({entryPoints:['carrier/app.js'],bundle:true,minify:true,target:'es2020',write:false}).outputFiles[0].text
 const html=read('carrier/index.html').replace('@@MODELS@@',()=>JSON.stringify(sets).replaceAll('<','\\u003c')).replace('@@APP@@',()=>js)
 mkdirSync(dest,{recursive:true})
 writeFileSync(dest+'/index.html',html)
 if(!preview)execFileSync(process.env.PYTHON||'python3',['-B',src+'pack.py',resolve(dest)],{stdio:'inherit'})
}
