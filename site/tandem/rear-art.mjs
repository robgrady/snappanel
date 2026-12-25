import {svg} from '../replica/draw.mjs'
export function rearArt(p,mode='model'){
 let base=svg(p,mode)
 if(mode==='print')return base
 for(const d of p.controls){
  if(!['ILS','TURN'].includes(d.s))continue
  const dots=Array.from({length:9},(_,i)=>'<circle cx="'+(i-4)*10+'" cy="0" r="1.25"/><circle cx="0" cy="'+(i-4)*10+'" r="1.25"/>').join('')
  const marks=d.s==='ILS'?dots+'<path d="M-6 -29V38 M-46 4H47" stroke="#eebe64" stroke-width="2"/><text y="-39" font-size="7">27</text><text y="-51" font-size="5">COURSE</text>':'<text x="-43" y="-9" font-size="11">L</text><text x="43" y="-9" font-size="11">R</text><path d="M-39 18Q0 34 39 18M0 -39V0" stroke="#efefdb" fill="none" stroke-width="3"/><circle cy="25" r="6"/>'
  base=base.replace('</svg>','<g fill="#efeeda" text-anchor="middle" font-family="Arial" transform="translate('+d.x+' '+d.y+') scale('+d.w/149+')"><circle r="65" fill="#141b20"/>'+marks+'</g></svg>')
 }
 return base
}
