import {drawing} from './art.js'
import {dims} from './geometry.mjs'

// 15 mm margins include the header and ruler. Adjacent windows share 10 mm.
// The first and last cross centers therefore describe the exact translation.
export function tilePlan(g,paper){
 const short=paper==='a4'?210:215.9,long=paper==='a4'?297:279.4
 function grid(a,b,orientation){
  const w=a-30,h=b-30
  const nx=Math.max(1,Math.ceil((g.width+10)/(w-10)))
  const ny=Math.max(1,Math.ceil((g.height+10)/(h-10)))
  return {a,b,w,h,nx,ny,orientation}
 }
 const p=grid(short,long,'portrait'),l=grid(long,short,'landscape')
 return p.nx*p.ny<=l.nx*l.ny?p:l
}
export function tiles(g,s,paper){
 const {a,b,w,h,nx,ny,orientation}=tilePlan(g,paper)
 // Leave equal blank margins at the four edges of the assembled template.
 const startX=g.cx-((w-10)*nx+10)/2,startY=g.cy-((h-10)*ny+10)/2
 const drawingBody=drawing(g,s,{template:true,tiles:true})
 let pages=''
 const marks=[5,w-5].flatMap(x=>[5,h-5].map(y=>'<path d="M'+(x-4)+' '+y+'h8m-4 -4v8" stroke="#000" stroke-width=".4"/>')).join('')
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const x=startX+i*(w-10),y=startY+j*(h-10)
  const title='SnapPanel · '+s.diagonal+'″ · '+(g.measured?'Entered':'Est.')+' case '+dims(g.w,g.h)+' · Row '+(j+1)+'/'+ny+' · Column '+(i+1)+'/'+nx
  pages+='<svg class="tile" xmlns="http://www.w3.org/2000/svg" width="'+a+'mm" height="'+(b-.8)+'mm" viewBox="0 0 '+a+' '+(b-.8)+'">'+
   '<g transform="translate(15 15)" font-family="sans-serif" font-size="3.1"><text y="-4">'+title+'</text>'+
   '<svg width="'+w+'" height="'+h+'" viewBox="'+[x,y,w,h].join(' ')+'" overflow="hidden">'+drawingBody+'</svg>'+
   '<rect width="'+w+'" height="'+h+'" fill="none" stroke="#aaa" stroke-width=".18"/>'+marks+
   '<path d="M0 '+(h+4)+'h100m-100 -1.5v3m100 -3v3" stroke="#111" stroke-width=".3"/>'+
   '<text x="103" y="'+(h+5)+'">100 mm · 1:1 · Align crosses</text></g></svg>'
 }
 return {pages,orientation}
}
export function printTiles(g,s,paper){
 const {pages,orientation}=tiles(g,s,paper)
 const mount=document.getElementById('tiles'),style=document.getElementById('tileStyle')
 style.textContent='@page{size:'+paper+' '+orientation+';margin:0}@media print{body #sheet{display:none!important}#tiles{display:block}.tile{display:block;break-inside:avoid;break-after:page}.tile:last-child{break-after:auto}}'
 mount.innerHTML=pages
 window.addEventListener('afterprint',()=>{mount.replaceChildren();style.textContent=''},{once:true})
 window.print()
}
