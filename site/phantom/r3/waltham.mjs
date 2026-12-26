// Original A-13A-1 dial study. The 200-unit field is Waltham's 1 7/8 inch dial.
export const diameter=47.625
const paint='#eee8bd',fine='#d2ca96',base='#0d0f11'
const paths=[
 'M0 -8.6 C-6.5 -8.6 -6.6 8.6 0 8.6 C6.6 8.6 6.6 -8.6 0 -8.6Z',
 'M0 -8.4V8.4',
 'M-4.7 -5.8Q-3.6 -8.6 0 -8.6 C6 -8.6 5.7 -3.1 2.1 .45 L-4.8 8.2H5.2',
 'M-4.7 -8.15H4.5L-1.5 -.8 C6.5 -2 6.1 8.8 -.4 8.6Q-3.4 8.7 -5 6.8',
 'M3 8.5V-8.4L-6.1 3.5H5.6',
 'M4.7 -8.15H-3.6L-4.2 -1Q2 -4 4 .1 C7 6.6 -.3 11.2 -5.1 6.7',
 'M3.7 -8.5C-3.5 -8.2 -6.6 1.6 -4.1 6.2 C-1.7 10.5 5.7 9 4.9 2.9 C4.4 -1.8 -.9 -3.2 -4.3 .4',
 'M-5.5 -8.2H5.2L-3.25 8.3',
 'M0 -.55 C-6.3 -.6 -6.6 -8.6 0 -8.6 C6 -8.6 6.6 -.65 0 -.55 C-7 -.55 -7.1 8.6 0 8.6 C6.9 8.6 7 -.55 0 -.55Z',
 'M-3.3 8.6 C3.7 7.9 6.6 -2 4 -6.2 C1.8 -10.7 -5.1 -8.5 -5 -3.1 C-4.8 2.2 .8 2.8 4.5 -.65'
]
const hand=(style,a,outline,tip,c=paint)=>({style,a,outline,tip,c,x:0,y:0,hub:4.8,len:-Math.min(...outline.map(o=>o[1]))})
export const pointers=[
 hand('Hour',280.5,[[-2,7],[-2,-23],[-6.6,-25],[-6.6,-38],[0,-49],[6.6,-38],[6.6,-25],[2,-23],[2,7]],[[-6.6,-25],[-6.6,-38],[0,-49],[6.6,-38],[6.6,-25]]),
 hand('Minute',126,[[-1.9,7],[-1.9,-22],[-3.6,-24],[-3.6,-63],[0,-74],[3.6,-63],[3.6,-24],[1.9,-22],[1.9,7]],[[-3.6,-24],[-3.6,-63],[0,-74],[3.6,-63],[3.6,-24]]),
 hand('Elapsed minutes',357.7,[[-1.3,25],[-1.3,-64],[-4,-65],[0,-80],[4,-65],[1.3,-64],[1.3,25]],[[-1.45,-16],[-1.45,-64],[-4,-65],[0,-80],[4,-65],[1.45,-64],[1.45,-16]],'#eee8b5'),
 hand('Elapsed seconds',222,[[-1.25,33],[-3.3,29],[-3.3,24],[-1.1,20],[-.84,-87],[.84,-87],[1.1,20],[3.3,24],[3.3,29],[1.25,33]],[[-.88,-10],[-.74,-87],[.74,-87],[.88,-10]],'#efe5a9')
]
function number(n,angle,r,scale,outer){
 const digits=String(n),a=angle*Math.PI/180
 let s='<g transform="translate('+r*Math.sin(a)+' '+(-r*Math.cos(a))+') rotate('+(outer?angle:0)+') scale('+scale+')" fill="none" stroke="'+(outer?fine:paint)+'" stroke-width="'+(outer?1.93:3.68)+'" stroke-linecap="round" stroke-linejoin="round">'
 for(const [i,d] of [...digits].entries()){
  const t=(i-(digits.length-1)/2)*(n===11?8.3:13.9)
  s+='<path d="'+paths[d]+'" transform="translate('+t+' 0)"/>'
 }
 return s+'</g>'
}
export function face(part){
 const main=part==='dial',timer=part==='chapter'
 let pic='<svg xmlns="http://www.w3.org/2000/svg" width="'+diameter+'mm" height="'+diameter+'mm" viewBox="-100 -100 200 200">'
 if(!timer){
  pic+='<circle r="100" fill="'+base+'"/>'
  for(let i=1;i<=12;i++)pic+=number(i,i*30,61.8,1.06,false)
 }
 if(!main){
  pic+='<circle r="90" stroke="#15171a" stroke-width="19.7" fill="none"/>'
  for(let j=0;j<60;j++){
   if(j%5)pic+='<rect transform="rotate('+j*6+')" x="-.55" y="-84.8" width="1.1" height="5.7" rx=".24" fill="'+fine+'"/>'
   else{
    const mark=j===0?'<path d="M-4.1 -87.2H4.1L0 -79Z"/>':j%15?'<circle cy="-82.5" r="1.95"/>':'<rect x="-2.3" y="-86" width="4.6" height="6.5"/>'
    pic+='<g transform="rotate('+j*6+')" fill="'+paint+'">'+mark+'</g>'+number(j||60,j*6,92.8,.492,true)
   }
  }
 }
 if(!part){
  for(const h of pointers)pic+='<g transform="rotate('+h.a+')"><polygon fill="#262828" points="'+h.outline.map(v=>v.join(',')).join(' ')+'"/><polygon fill="'+h.c+'" points="'+h.tip.map(v=>v.join(',')).join(' ')+'"/></g>'
  pic+='<circle r="5" fill="#151618" stroke="#565650"/><circle r="1.55" fill="#99978b"/>'
 }
 return pic+'</svg>'
}
export function clockStudy(blank){
 return {pic:face(blank?'base':''),hands:pointers,labels:['Waltham A-13A-1 study','Raised elapsed scale','Time of day and one-hour chronograph','Pull-to-set crown and stopwatch pusher']}
}
