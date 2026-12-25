import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync,existsSync} from 'node:fs'
import {buildSync} from 'esbuild'
import {execFileSync} from 'node:child_process'
const base='../prototypes/R3.7/',src=base+'Front-Panel/RWR/'
const html=p=>read(p,'utf8')
const dir='dist/front/lab/'
export function frontData(){
 const faces={}
 const pilot=base+'Pilot/SnapPanel-F-4E-Pilot.zip'
 for(const key of ['X1','X2','X3','X4','X5','F1','F2','F3','F4']){
   const folder=key==='X4'?'Inserts':'Images'
   faces[key]=execFileSync('unzip',['-p',pilot,folder+'/PH-'+key+'.svg']).toString('base64')
 }
 const parts={X4:execFileSync('unzip',['-p',pilot,'Front/PH-X4.stl']).toString('base64')}
 for(const key of ['RW-01-Bezel','RW-01-Back','C03-F3','RW-01-Coupon'])parts[key]=read(src+'parts/'+key+'.stl').toString('base64')
 return {faces,parts}
}
export function lab(){
 const js=buildSync({entryPoints:['front-lab/app.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
 const page=html('front-lab/index.html').replace('@@LICENSE@@',()=>html(base+'Source/Three-license.txt'))
   .replace('@@PARTS@@',()=>JSON.stringify(frontData())).replace('@@APP@@',()=>js.replaceAll('</script','<\\/script'))
 mkdirSync(dir,{recursive:true})
 write(dir+'index.html',page)
 for(const f of ['RW-01-Kit.zip','RW-01-Guide.pdf','RW-01-Targets.pdf'])if(existsSync(src+f))copyFileSync(src+f,dir+f)
}
