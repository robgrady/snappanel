// Concept drawings for navigation. No dimensions or mounting patterns are implied.
const dark='#17373d',black='#0b262c',mid='#3a5a5d',steel='#789592',light='#c2d8cd',mint='#70dfbd',gold='#ffb75c',white='#f7faf2'
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rect=(x,y,w,h,c,r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const line=(x,y,X,Y,c,w=1)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
const group=(x,y,s,t='')=>`<g transform="translate(${x} ${y}) ${t}">${s}</g>`
const poly=(p,c)=>`<polygon points="${p}" fill="${c}"/>`
const tick=(r,l,angle,c,w)=>group(0,0,line(0,-r,0,l-r,c,w),'rotate('+angle+')')
function dial(x,y,r,angle=45){
 return group(x,y,dot(0,0,50,black)+dot(0,0,47,steel)+dot(0,0,44,dark)+dot(0,0,41,black)+
 rep(41,i=>tick(38,i%5?3:7,i*7.5-150,i>32?gold:white,i%5?1:2))+
 rep(7,i=>group(0,0,rect(-2,-27,4,4,mint),'rotate('+(i*37.5-112.5)+')'))+
 rect(-9,17,18,5,mid)+rep(3,i=>rect(-7+i*5,18,3,3,white))+
 group(0,0,poly('-3,8 -1,-33 1,-33 3,8',white),'rotate('+angle+')')+dot(0,0,5,steel)+dot(0,0,2,gold),'scale('+r/50+')')
}
const screw=(x,y)=>dot(x,y,2.25,steel)+line(x-1,y+1,x+1,y-1,dark,.9)
function mfd(x,y,n){
 return group(x,y,rect(-24,-24,48,48,black,4)+rect(-22,-22,44,44,mid,2)+rect(-17,-17,34,34,black)+
 rep(4,i=>group(0,0,rep(5,j=>rect(-15+j*6.6,-21,3.9,3,light,.65)),'rotate('+90*i+')'))+
 rep(3,i=>`<circle r="${5+i*4}" fill="none" stroke="${mint}" stroke-width=".5"/>`)+line(0,1,-7,-13,mint,1.2)+line(-14,0,14,0,mint,.6)+line(0,-14,0,14,mint,.6)+dot(8,6,1.7,gold),'scale('+n+')')
}
function panel(x,y,w,h,k){
 const row=(j,v)=>group(j,v,dot(0,0,5,black)+dot(0,-1,4,steel)+line(0,-.5,2,-4,white,1.6))
 return group(x,y,rect(0,0,w,h,black,3)+rect(1,1,w-2,h-3,dark,2)+screw(4,4)+screw(w-4,4)+screw(4,h-5)+screw(w-4,h-5)+
 rect(10,5,w-20,1.7,light)+ (k?rep(3,i=>row(11+i*(w-22)/2,20)+rect(8+i*(w-22)/2,29,6,1,light))+
 rep(3,i=>rect(8+i*(w-22)/2,36,6,8,i===1?gold:mint)):dial(w/2,h/2,Math.min(w,h)*.41,-33)))
}
function rail(x,y,z){
 return group(x,y,rect(-4,8,169,56,black,4)+rect(-4,0,169,56,steel,3)+rect(-4,54,169,5,mid)+rect(-4,1,169,2,light)+
 rep(3,i=>panel(1+54*i,4,51,49,i!==1))+rep(6,i=>dot(8+i*29,57,1,light)),z)
}
function cockpit(replica){
 const base=replica?poly('27,102 21,67 46,37 69,23 171,23 194,37 219,67 213,102 173,111 67,111',mid)+
 poly('33,70 56,36 181,34 208,70 166,104 76,104',black)+
 '<path d="M38 83Q46 -2 120 7Q194 -2 202 83" stroke="#527775" stroke-width="6" fill="none"/>':
 rep(2,i=>group(0,0,poly('70,50 80,50 65,111 48,111',mid)+line(76,47,53,108,steel,3)+rect(41,62,7,43,mid)+rect(71,31,5,55,mid),i?'translate(240 0) scale(-1 1)':''))
 const consoles=rep(2,i=>group(0,0,rail(73,62,'matrix(-.19 .26 -.59 -.02 0 0)')+line(76,64,44,107,light,1.4)+rect(59,80,9,5,gold,2),i?'translate(240 0) scale(-1 1)':''))
 return base+rect(66,40,108,45,black,4)+ (replica?poly('54,46 64,31 91,25 149,25 176,31 186,46 169,70 71,70',dark):
 rect(56,29,128,41,mid,4))+rect(105,63,30,43,black)+
 poly('103,30 107,10 133,10 137,30',steel)+poly('106,28 109,12 131,12 134,28',light)+line(112,21,128,21,dark)+line(120,17,120,25,dark)+
 rect(99,27,42,5,black)+mfd(83,49,.77)+mfd(157,49,.77)+mfd(120,70,.58)+
 rect(104,33,32,21,black,2)+rect(108,35,24,4,mint)+rep(15,i=>rect(108+i%5*5,41+Math.floor(i/5)*4,3,2,light))+
 dial(95,76,8)+dial(145,76,8,-20)+consoles+
 poly('86,108 92,91 148,91 154,108',replica?'#506361':steel)+rect(96,93,48,16,dark,5)+rect(116,86,8,15,black,2)+rect(115,82,11,10,mid,4)+dot(119,85,2,gold)+
 (replica?rep(2,i=>group(0,0,line(26,70,19,101,steel,3)+line(20,102,47,108,steel,3)+line(85,109,91,94,gold,3),i?'translate(240 0) scale(-1 1)':'')):'')
}
function graphic(key){
 switch(key){
  case 'part':return group(120,60,dot(0,5,48,steel)+dot(0,0,48,dark)+
  rep(36,i=>tick(45,i%3?3:7,10*i,i>28?gold:light,1.5))+
  dot(0,0,32,black)+dot(0,-10,32,mid)+rep(24,i=>group(0,-10,tick(31,4,i*15,steel,3)))+
  dot(0,-10,26,dark)+dot(0,-10,21,black)+dot(0,-10,20,mid)+group(0,-10,tick(24,20,30,white,4))+dot(0,-10,4,steel),'rotate(-12) scale(1 .91)')
  case 'panel':return group(77,13,rect(4,5,86,90,black,7)+rect(0,0,86,90,mid,6)+rect(1,1,84,88,dark,6)+dial(43,44,37)+screw(7,7)+screw(79,7)+screw(7,82)+screw(79,82)+dot(65,76,6,black)+dot(65,75,4,gold),'skewY(-3)')
  case 'console':return rail(34,53,'matrix(1 -.21 .30 .85 0 0)')
  case 'front':return rect(112,73,16,30,mid)+rect(83,102,74,5,dark,2)+rect(40,24,160,61,steel,4)+rect(53,11,134,76,dark,5)+rect(58,16,124,65,black,3)+
  poly('58,16 182,16 182,48 58,47',mid)+poly('58,65 85,44 115,61 141,39 182,61 182,81 58,81','#24474a')+line(90,47,108,47,mint)+line(132,47,150,47,mint)+
  rep(5,i=>line(114+i%2*3,33+i*6,126-i%2*3,33+i*6,mint))+mfd(48,59,1.08)+mfd(192,59,1.08)+rect(93,70,54,22,dark,3)+rep(16,i=>rect(97+i%8*6,74+Math.floor(i/8)*7,4,5,i===0?gold:light))
  default:return cockpit(key==='replica')
 }
}
export const art=key=>`<svg aria-hidden="true" viewBox="0 0 240 122"><ellipse cx="120" cy="110" rx="${key==='part'||key==='panel'?55:92}" ry="5" fill="#1e4a43" opacity=".10"/>${graphic(key)}</svg>`
