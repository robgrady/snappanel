import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {rearArt as svg} from '../../../../../site/tandem/rear-art.mjs'
const dir=process.env.W
mkdirSync(dir+'/Artwork',{recursive:true})
for(const p of JSON.parse(readFileSync(dir+'/data.json'))){
 for(const [suffix,mode] of [['-view','model'],['','print']])writeFileSync(dir+'/Artwork/'+p.key+suffix+'.svg',svg(p,mode))
}
