import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {rearArt} from '../../../../../site/tandem/rear-art.mjs'
import {scale} from '../../../../../site/phantom/scales.mjs'
const dir=process.env.W+'/Artwork/'
mkdirSync(dir,{recursive:true})
for(const p of JSON.parse(readFileSync(process.env.W+'/data.json'))){
 let model=rearArt(p)
 for(const [i,c] of p.controls.entries()){
  if(c.t!=='dial')continue
  const d=c.hole[0],pic=scale({dial:c.s==='ATT'?'STBY':c.s,w:d+12,name:c.n,key:p.key})
  writeFileSync(dir+p.key+'-C'+String(i+1).padStart(2,'0')+'.svg',pic)
  model=model.replace('</svg>',()=>pic.replace('<svg ','<svg x="'+(c.x-d/2)+'" y="'+(c.y-d/2)+'" ')+'</svg>')
 }
 writeFileSync(dir+p.key+'-view.svg',model)
 writeFileSync(dir+p.key+'.svg',rearArt(p,'print'))
}
