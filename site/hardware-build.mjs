import {readFileSync,writeFileSync} from 'node:fs'
import {buildSync} from 'esbuild'
export function hardwarePage(folder,items){
 const read=p=>readFileSync(p,'utf8')
 const script=buildSync({entryPoints:['hardware.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
 const model=read(folder+'/model.json')
 // Recenter the same two installed models for the inspection view.
 const pair=items.filter(([m])=>m.role==='wire'&&['LI1','LI2'].includes(m.tag)&&m.name!=='Home_run').map(([m,v,f])=>{
   const pts=Buffer.from(v,'base64'),factor=m.scale||32
   for(let i=0;i<pts.length;i+=2){
     const x=pts.readInt16LE(i)/factor+[344,-572.7,0][i/2%3]
     pts.writeInt16LE(Math.round(x*100),i)
   }
   const key=m.name==='Carrier'?'short':m.name==='Supports'?'supports8':'plug8'
   return [key,m.name,key==='short'?'168578':key==='supports8'?'244853':m.color,pts.toString('base64'),f]
 })
 const html=read('hardware.html').replace('@@MODEL@@',()=>JSON.stringify(JSON.parse(model).concat(pair))).replace('@@APP@@',()=>script)
 writeFileSync(folder+'/index.html',html)
 return JSON.parse(model)
}
