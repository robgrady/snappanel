import {scale} from '../../../../site/phantom/scales.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {svg} from '../../../../site/replica/draw.mjs'
const dir=process.env.W
mkdirSync(dir+'/Artwork',{recursive:true})
for(const p of JSON.parse(readFileSync(dir+'/data.json'))){
 if(p.dial)writeFileSync(dir+'/Artwork/'+p.key+'-dial.svg',scale(p))
 for(const [suffix,mode] of [['-view','model'],['','print']])writeFileSync(dir+'/Artwork/'+p.key+suffix+'.svg',svg(p.dial&&suffix?{...p,controls:[]}:p,mode).replace('</svg>',(p.dial&&suffix?scale(p).replace('<svg ','<svg x="6" y="6" '):'')+p.bolts.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.75" fill="white"/>').join('')+'</svg>'))
}
