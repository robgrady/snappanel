// Run from site with Node ES modules. Pipe to an HTML file, print at 100% with CSS page size.
import {readFileSync} from 'node:fs'
import {face} from '../screen/art.js'
const s=JSON.parse(readFileSync('frame/spec.json'))
let html='<!doctype html><html><head><meta charset="utf-8"><title>SnapPanel F27-A · Face cards</title><style>@page{size:A4;margin:0}body{margin:0;font:10pt Arial;color:#233c47;print-color-adjust:exact;-webkit-print-color-adjust:exact}article{height:294mm;display:flex;flex-direction:column;align-items:center;justify-content:center;break-after:page}article:last-child{break-after:auto}h1{font-size:14pt}p{margin:3mm 0}</style></head><body>'
for(const [id,x,y,type]of s.bays){
 const small=id==='L2'||id==='R2',[w,h,t,a,b]=s.plates[small?'P4':'P3']
 let targets=''
 for(const i of [-1,1])for(const j of [-1,1])targets+='<circle cx="'+i*a/2+'" cy="'+j*b/2+'" r="2.25" fill="white" stroke="#222" stroke-width=".25"/>'
 html+='<article><h1>SnapPanel &nbsp; / &nbsp; F27-A &nbsp; / &nbsp; '+id+' &nbsp; · &nbsp; '+(small?'P4':'P3')+' &nbsp; · &nbsp; '+w+' × '+h+' mm</h1>'+
 '<p>Paper label for a dummy face · Print at actual size · Match the four white bolt centers</p>'+
 '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="'+[-w/2,-h/2,w,h].join(' ')+'">'+face({type,w,h,edge:x>0?'right':'left',i:0})+targets+'</svg>'+
 '<svg width="120mm" height="12mm" viewBox="0 0 120 12"><path d="M10 6h100m-100 -3v6m100 -6v6" fill="none" stroke="black" stroke-width=".35"/></svg><p>100 mm check · Illustrative graphics only · No switch drilling locations</p></article>'
}
console.log(html+'</body></html>')
