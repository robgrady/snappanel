import {readFileSync,writeFileSync} from 'node:fs'
import {dialStudy} from '../instruments.mjs'
const hands=[]
for(const p of JSON.parse(readFileSync(new URL('assemblies.json',import.meta.url)))){
 p.controls.forEach((q,i)=>{
  if(q.t!=='dial'||p.key==='FP-04')return
  const ref='C'+String(i+1).padStart(2,'0')
  const dial=q.s==='ATT'?'STBY':q.s
  const aperture=dial==='CLOCK'?47.625:q.hole[0]
  const {hands:parts}=dialStudy({key:p.key,dial,name:q.n,w:aperture+12,side:i},true)
  parts.forEach((h,j)=>hands.push({key:p.key,ref,id:p.key+'-'+ref+'-H'+(j+1),dial,aperture,...h}))
 })
}
writeFileSync('hands.json',JSON.stringify(hands,null,2)+'\n')
