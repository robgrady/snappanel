import {buildSync} from 'esbuild'
import {readFileSync,writeFileSync,cpSync} from 'node:fs'
export function publishFlight(){
 const dir='dist/flight/'
 cpSync('flight/data',dir,{recursive:true})
 const read=f=>readFileSync(f,'utf8')
 const base='../prototypes/R3.7/'
 writeFileSync(dir+'index.html',read('flight/index.html').replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt')))
 buildSync({entryPoints:['flight/app.js'],bundle:true,minify:true,format:'esm',target:'es2020',outfile:dir+'app.js'})
}
