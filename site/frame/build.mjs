import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {buildSync} from 'esbuild'
import './check.mjs'
import {deflateSync} from 'node:zlib'
export function buildFrame(dir='dist/frame',inventory){
 const read=f=>readFileSync(f,'utf8')
 const files='../prototypes/R3.7/'
 const inv=inventory||read(files+'SnapPanel-R37-Cockpit.html').match(/id=inventory>(.*?)<\/script>/s)[1]
 const subset=JSON.parse(inv).filter(([m])=>m.role==='host'||(m.role==='mts'&&m.name.startsWith('MTS_'))||(m.role==='equipment'&&['monitor','hotR','hotL','deskFrame','slider','small'].includes(m.option)))
 const data=deflateSync(JSON.stringify(subset)).toString('base64')
 const app=buildSync({entryPoints:['frame/app.js'],bundle:true,write:false,minify:true,target:'es2021'}).outputFiles[0].text
 const page=read('frame/index.html').replace('@@CSS@@',()=>read('screen/style.css')+read('frame/frame.css')).replace('@@APP@@',()=>app.replaceAll('</script','<\\/script')).replace('@@STOCK@@',()=>data).replace('@@LICENSE@@',()=>read(files+'Source/Three-license.txt'))
 mkdirSync(dir,{recursive:true})
 writeFileSync(dir+'/index.html',page)
 if(dir==='dist/frame')for(const f of ['F27-Kit.zip','F27-Guide.pdf','F27-BOM.csv'])copyFileSync('frame/'+f,dir+'/'+f)
}
