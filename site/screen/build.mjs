import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {buildSync} from 'esbuild'
import './check.mjs'
export function buildScreen(dir='dist/screen'){
 const read=file=>readFileSync(file,'utf8')
 const app=buildSync({entryPoints:['screen/app.js'],bundle:true,minify:true,write:false,target:'es2021'}).outputFiles[0].text
 const page=read('screen/index.html')
  .replace('@@CSS@@',()=>read('screen/style.css'))
  .replace('@@LICENSE@@',()=>read('../prototypes/R3.7/Source/Three-license.txt'))
  .replace('@@APP@@',()=>app.replaceAll('</script','<\\/script'))
 mkdirSync(dir,{recursive:true})
 writeFileSync(dir+'/index.html',page)
}
