// Original elevation artwork tied to the hole coordinates. No simulator assets.
export const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ink='#e8e6d6',dark='#111519',metal='url(#m)',black='url(#b)',milk='url(#h)',rot=(a,x=0,y=0)=>'transform="rotate('+[a,x,y].join(' ')+')"'
const box=(x,y,w,h,c=dark,r=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
const rect=(w,h,c,r=1)=>box(-w/2,-h/2,w,h,c,r)
const disk=(r,c,x=0,y=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const label=(x,y,s,f=3.6,m=0,c=ink,a=0)=>'<text x="'+x+'" y="'+(y+f*.35)+'" font-size="'+f+'" fill="'+c+'" '+rot(a,x,y)+' '+(m&&s.length*f*.61>m?'textLength="'+m+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+esc(s)+'</text>'
const group=(x,y,z,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+z+'</g>'
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const line=(a,c=ink,d=.5)=>'<polyline points="'+a.join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+d+'"/>'
const stripe=(w,h)=>rect(w,h,'#121518')+seq(Math.floor(h/7)-1,i=>line([-w/2,7*i-h/2+3,w/2,7*i-h/2+9],'#ddac3e',3.5))
const screw=(x,y,r=3)=>group(x,y,disk(r+.45,'#080909')+disk(r,'url(#gun)')+rect(r*1.61,.8,'#0a1012',.1),-30)
function gauge(s,w){
 const r=w*.46,green='#88d997'
 let z=rect(w,w,'#262d32',w*.09)+disk(r+1,metal)+disk(r,'#090d10')+disk(r-1.4,'#151b21')
 if(s==='RWR'){
  for(let k=1;k<5;k++)z+='<circle r="'+r*k/5+'" stroke="'+green+'" stroke-width=".44" fill="none"/>'
  z+=line([-3,0,3,0],green)+line([0,-3,0,3],green)+label(-6,-16,'29',4,10,green)
 }else if(s==='ATT'){
  z+=disk(r*.81,'#835334')+'<path d="M-'+r*.81+' 0a'+r*.81+' '+r*.81+' 0 0 1 '+r*1.62+' 0" fill="#567b91"/>'+line([-19,0,-5,0,0,4,5,0,19,0],'#f0b553',2)+seq(5,i=>box(-4,(i-2)*5,8,.55,ink))
 }else{
  const vals=({CLOCK:'12 1 2 3 4 5 6 7 8 9 10 11',BDHI:'N 3 6 E 12 15 S 21 24 W 30 33',VVI:'6 4 3 2 1 0 1 2 3 4',KNOTS:'80 120 160 200 250 300 350 400 500 600',G:'0 2 4 6 8 10 12 -4 -2', 'RAD ALT':'0 2 5 10 20 30 40 50',ALT:'0 1 2 3 4 5 6 7 8 9'})[s]?.split(' ')||['0','1','2','3','4','5','6','7','8','9']
  const a=s==='VVI'?90:0
  z+=seq(vals.length*5,i=>group(0,0,box(-.32,2-r,i%5?.43:.85,i%5?1.8:4,ink),i*72/vals.length+a))
  z+=vals.map((v,i)=>{let t=(i*360/vals.length+a)*Math.PI/180;return label((r-9)*Math.sin(t),(9-r)*Math.cos(t),v,r*.139,10)}).join('')
  if(s==='ALT')z+=box(-11,5,22,7,'#060808')+label(0,8.5,'  0 3 8 0',4)
  z+=label(0,-r*.32,s==='CLOCK'?'':s,3.5,19)
  if(['HYD','OIL','NOZ','CLOCK','BRAKE'].includes(s))z+=group(0,0,box(-1,6-r,2,r-2,'#e2a53c'),52)
  z+=group(0,0,'<path d="M-1.3 6L-1.2 '+(9-r)+'L0 '+(4-r)+' L1.2 '+(9-r)+'L1.3 6Z" fill="#f8f5dc"/>',s==='VVI'?-90:s==='ALT'?25:-42)+disk(3,'#55575a')+disk(2,'#16191e')
 }
 for(let x of [-1,1])for(let y of [-1,1])z+=screw(x*w*.42,y*w*.42,1.5)
 return z
}
function screen(s,w,h){
 const col='#68d881'
 let z=rect(w,h,'#080b0e',7)+rect(w-6,h-6,'#061211',8)
 if(s==='HSD'){
  z+=seq(4,i=>'<circle r="'+(i+1)*13+'" fill="none" stroke="#407657" stroke-width=".4"/>')+seq(36,i=>group(0,0,box(-.5,-52,1,i%3?2:4,col),10*i))+line([0,0,0,-50],col)+line([-45,21,35,-38],col)+label(0,-56,'N',4,10,col)
 }else{
  z+=seq(9,i=>group(0,(i-4)*9,box(-20,0,14,.55,col)+box(6,0,14,.55,col)+label(25,0,(4-i)*5+'',2.8,8,col)))
  z+=line([-9,0,-4,0,0,3,4,0,9,0],col,1.2)+line([-39,-31,-39,34],col)+line([39,-31,39,34],col)+label(-39,-36,'320',4,14,col)+label(39,-36,'04200',4,19,col)
 }
 return z
}
function control({t,w,h,a,s}){
 let r=w/2
 if(t==='dial')return gauge(s,w)
 if(t==='screen')return screen(s,w,h)
 if(t==='tape'||t==='scale'){
  const scale=s==='WING'?['20','30','40','50','60','68']:s==='EGT'?['12','10','8','6','4','2','0']:['10','8','6','4','2','0']
  return rect(w,h,'#090c10',3)+label(0,8-h/2,s,4,22)+seq(2,i=>group((i?1:-1)*w*.34,0,box(-2,14-h/2,4,h-20,'#2e3438')+box(-2,-h*.1+i*4,4,h*.6-i*4-6,milk)))+seq(scale.length*5-4,i=>group(0,17-h/2+i*(h-28)/(scale.length*5-5),box(-7,0,2,.45,ink)+box(5,0,2,.45,ink)+(i%5?'':label(0,0,scale[i/5],3.5,6))))
 }
 if(t==='bank')return rect(w,h,'#111618')+s.split(',').map((v,i)=>group(0,-h/2+(i+.5)*h/13,rect(w-2,h/13-1,'#23292a')+label(0,0,v,3.1,w-5,i<9?'#e6b55b':'#70c396'))).join('')
 if(t==='slats')return rect(w,h,black)+seq(10,i=>box(2-r,2-h/2+i*(h-4)/10,w-4,h/10-1,'#242b2e'))
 if(t==='surface'||t==='wheels')return rect(w,h,black,5)+label(0,7-h/2,s,4,54)+seq(4,i=>box(-21+12*i,11-h/2,7,5,milk))+disk(11,'#2c3234',-14,7)+disk(8,'#2c3234',15,7)+line([-14,7,0,13],ink,2)+line([15,7,17,-4],ink,2)+label(0,h/2-6,t==='wheels'?'SPD    BRAKE':'HORIZ  TAIL',3.2)
 if(['window','fault','command','lamp','counter','green','red'].includes(t)){
  let lines=s.split('|'),sep=(h-3)/lines.length
  return rect(w,h,'url(#gun)',1.7)+rect(w-2,h-2,t==='red'?'#311923':'#0b0f12')+lines.map((v,i)=>group(0,(i-(lines.length-1)/2)*sep,rect(w-4,sep-.45,'#181b1f')+label(0,0,v,Math.min(sep*.68,t==='lamp'?3.5:10),w-5,t==='red'?'#ff8d87':t==='command'||t==='green'?'#7eeaa1':t==='lamp'?'#eaa45f':ink))).join('')
 }
 if(t==='wheel')return rect(w,h,'#0d1013')+rect(w-3,h-2,'url(#wheel)')+s.split(' ').map((v,i)=>group((i-1.5)*(w-4)/4,0,label(0,0,v,5,5,'#242726')+box((w-4)/8,-5,.4,10,'#494b4c'))).join('')
 if(t==='guard')return rect(w,h,black)+rect(w-3,h-4,'url(#red)',1)+box(2-r,3-h/2,w-4,5,'#422324')
 if(t==='stripe')return stripe(w,h)
 if(t==='handle'||t==='gear')return rect(w,h,black,4)+rect(7,h-11,'url(#gun)')+group(0,(t==='gear'?1:-1)*h*.29,rect(13,24,milk,5)+disk(3,'#626970'))
 if(t==='rocker')return rect(w,h,black)+rect(w-3,h-3,milk)+rect(w-4,2,'#838584')
 if(t==='brake')return stripe(w,h)+rect(w-3,h-4,dark)+label(0,0,s,3,w-6)
 if(t==='digit')return rect(w,h,black,3)+disk(r-1.4,metal)
 if(t==='key'||t==='trim')return group(0,0,rect(w,w,milk)+disk(r-1,metal)+disk(r-2,'url(#gun)'),s?45:0)
 if(['bat','paddle','bare','taxi'].includes(t)){
   let dy=-a*5
   return disk(r+.65,'#080b0c')+disk(r,metal)+disk(r-1,'#252628')+box(-1.85,Math.min(dy,0)-2,3.7,Math.abs(dy)+4,metal)+group(0,dy,t==='paddle'?rect(6,6,milk):t==='taxi'?box(-3,-2.5,16,5,milk):disk(t==='bare'?2.4:3.15,t==='bare'?metal:milk))
 }
 if(t==='light')return disk(r+.6,metal)+disk(r,'#070809')+disk(r-1.1,({red:'#ed634d',green:'#62995c',amber:'#d29236'})[s])+disk(.7,ink,-1,-1)
 if(['dark','push','redcap'].includes(t))return disk(r,'url(#gun)')+disk(r-.9,'#0e1113')+disk(r-1.6,t==='dark'?black:t==='redcap'?'url(#red)':milk)
 let c=t==='star'?milk:t==='silver'?metal:black
 return group(0,0,disk(r+1,'#0d1012')+disk(r,c)+seq(t==='star'?15:24,i=>group(0,0,box(-.55,-r,.95,2.4,t==='star'?'#888a84':'#484a48'),i*360/(t==='star'?15:24)))+disk(r-2,c)+(t==='dual'?disk(r*.62,black)+box(-1,-r*1.8,2,r*1.9,metal):t==='star'?'':t==='selector'?rect(5,w-2,'url(#gun)')+box(-1.2,1-r,2.4,7,ink):box(-.9,1-r,1.8,r-1,t==='silver'?dark:ink)),a)
}
const defs=Object.entries({m:['#555852','#f4f2e4','#7a8184'],b:['#505354','#26292c','#080b0d'],h:['#fffff4','#e2dfcb','#9f9f90'],gun:['#70787c','#464d52','#1d2022'],red:['#ac4637','#883326','#521c18'],wheel:['#777c7e','#e8e9dc','#747879']}).map(([id,a])=>'<linearGradient id="'+id+'" x2="'+(id==='wheel'?0:.65)+'" y2="1">'+a.map((c,i)=>'<stop offset="'+i/2+'" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('')
export function svg(p,mode='model'){
 const {w,h,perimeter,controls,mounts}=p
 let base='<polygon points="'+perimeter.join(' ')+'" fill="#202529" stroke="#4f5556" stroke-width=".35"/>'
 let art=p.art.map(([t,...v])=>({t:label,b:box,l:line})[t](...v)).join('')
 // Mechanical parts have their own geometry. Only glass and insert art belong on their 3D faces.
 let tops=controls.filter(c=>mode!=='skin'||['dial','screen','tape','scale','bank','slats','surface','wheels','window','fault','command','lamp','counter','green','red','wheel','stripe','rocker','brake','trim'].includes(c.t)).map(c=>group(c.x,c.y,control(c))).join('')
 let mount=mounts.map(([x,y,u])=>screw(x,y,2.85)+screw(u,y,4.75)).join('')
 let pads=mounts.map(([x,y,u])=>box(u<73?-1.5:125,y-6.5,22.5,13,'#484f52')).join('')
 let holes=controls.map(c=>group(c.x,c.y,c.hole.length===1?disk(c.b/2,'white'):rect(...c.b,'white',0))).join('')+mounts.map(([x,y])=>disk(1.75,'white',x,y)).join('')
 let m=mode==='model'&&p.rows?1.5:0
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+(w+2*m)+'mm" height="'+h+'mm" viewBox="'+[-m,0,w+2*m,h].join(' ')+'"><defs>'+defs+'</defs><g font-family="Arial Narrow,Arial,sans-serif" font-weight="bold" text-anchor="middle">'+(m?pads:'')+base+art+(mode==='print'?holes:tops+(mode==='model'?mount:''))+'</g></svg>'
}
