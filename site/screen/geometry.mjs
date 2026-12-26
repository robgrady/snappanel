// Front-plane layout. X right, Y down, origin at the center of the case. All lengths in mm.
export const edges=['left','bottom','right','top']
export const sizes=[24,27,32,34,49]
export const ratios=['16:9','16:10','21:9','43:18','64:27','32:9','4:3','5:4','9:16']
export const beam=1214,rail=20
export const types={
 mfd:['MFD','D01'],ufc:['Up-front controller','D02'],
 flight:['Attitude + heading','G02 / G05'],speed:['Airspeed + turn','G01 / G04'],alt:['Altitude + vertical speed','G03 / G06'],
 gear:['Landing gear','C01',181,102,48],guard:['Guarded switch','C02',181,102,48],rwr:['RWR','C03',181,102,48],hook:['Tail hook','C04',181,102,48],
 blank:['Blank insert','C10'],custom:['Custom device','Own',150,100,50]
}
export const templates={
 balanced:['Two displays + gauges',['mfd','gear'],['speed','ufc','alt'],['mfd','rwr'],[]],
 glass:['Four displays + UFC',['mfd','mfd'],['ufc'],['mfd','mfd'],[]],
 steam:['Analog instruments',['speed','gear'],['flight'],['alt','hook'],[]],
 compact:['Under the screen',[],['mfd','ufc','mfd'],[],[]],
 bare:['Empty frame',[],[],[],[]]
}
export function banks(id){
 return Object.fromEntries(edges.map((k,i)=>[k,[...templates[id][i+1]]]))
}
export const initial=()=>({v:1,diagonal:27,ratio:'16:9',caseW:null,caseH:null,depth:44,gap:8,maxW:null,maxH:null,...banks('balanced')})
export function active(s){
 const [u,v]=s.ratio.split(':').map(Number),scale=25.4*s.diagonal/Math.hypot(u,v)
 return {w:u*scale,h:v*scale}
}
export const fmt=n=>Number(n.toFixed(1)).toString()
export const mm=n=>fmt(n)+' mm'
export const dims=(w,h)=>fmt(w)+' × '+fmt(h)+' mm'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
export function part(key){
 const type=typeof key==='string'?key:'custom'
 const [name,id,w=194,h=204,d=56]=types[type]
 return Array.isArray(key)?{type,id,name:key[0],w:key[1],h:key[2],d:key[3]}:{type,id,name,w,h,d}
}
export function validate(s){
 const num=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max&&Math.abs(n*10-Math.round(n*10))<1e-6
 if(!s||s.v!==1||!ratios.includes(s.ratio)||!num(s.diagonal,10,100))throw Error('Choose a diagonal from 10 to 100 inches and a listed ratio.')
 if(!num(s.gap,0,100)||!num(s.depth,5,500))throw Error('Use a 0–100 mm gap and a 5–500 mm case depth.')
 if((s.caseW===null)!==(s.caseH===null))throw Error('Enter both outer case dimensions.')
 const a=active(s)
 for(const [n,dim,side]of [[s.caseW,a.w,'width'],[s.caseH,a.h,'height']]){
  if(n!==null&&!num(n,dim-1e-6,4000))throw Error('Case '+side+' must contain the active screen. Minimum '+mm(Math.ceil((dim-1e-6)*10)/10)+'. Check the size and ratio.')
 }
 for(const n of [s.maxW,s.maxH])if(n!==null&&!num(n,1,10000))throw Error('Space must be 1–10,000 mm. Leave an unknown limit empty.')
 for(const side of edges){
  const arr=s[side]
  if(!Array.isArray(arr)||arr.length>5)throw Error('Use up to five modules per edge.')
  for(const k of arr){
   if(typeof k==='string'&&Object.hasOwn(types,k)&&k!=='custom')continue
   if(!Array.isArray(k)||k.length!==4||typeof k[0]!=='string'||!k[0].trim()||k[0].length>32||/[\u0000-\u001f]/.test(k[0])||!num(k[1],25,600)||!num(k[2],25,600)||!num(k[3],5,500))throw Error('Custom devices need a name, 25–600 mm width and height, and 5–500 mm depth.')
  }
 }
 return Object.fromEntries(Object.keys(initial()).map(k=>[k,s[k]]))
}
export function pack(s){
 const data=new TextEncoder().encode(JSON.stringify(validate(s)))
 return btoa(String.fromCharCode(...data)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export function unpack(raw){
 if(!raw||raw.length>7000||!/^[\w-]+$/.test(raw))throw Error('Invalid plan.')
 return validate(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)))))
}
export function layout(s){
 validate(s)
 const a=active(s),w=s.caseW??a.w+18,h=s.caseH??a.h+25,g=s.gap
 const total=(edge,axis)=>s[edge].reduce((n,k,i)=>n+part(k)[axis]+(i?g:0),0)
 const core=Math.max(h,total('left','h'),total('right','h'))
 const pieces=[]
 for(const edge of edges){
  const vertical=['left','right'].includes(edge),axis=vertical?'h':'w'
  let at=-total(edge,axis)/2
  s[edge].forEach((key,i)=>{
   const p=part(key),q=at+p[axis]/2
   const x=vertical?(edge==='left'?-1:1)*(w/2+g+p.w/2):q
   const y=vertical?q:(edge==='top'?-1:1)*(core/2+g+p.h/2)
   pieces.push({...p,x,y,edge,i,ref:edge[0].toUpperCase()+(i+1)})
   at+=p[axis]+g
  })
 }
 const dx=w/2+g+rail/2,dy=core/2+g+rail/2
 const left=Math.max(dx+rail/2,...pieces.map(p=>p.w/2-p.x))
 const right=Math.max(dx+rail/2,...pieces.map(p=>p.w/2+p.x))
 const top=Math.max(dy+rail/2,...pieces.map(p=>p.h/2-p.y))
 const bottom=Math.max(dy+rail/2,...pieces.map(p=>p.h/2+p.y))
 const width=left+right,height=top+bottom,cx=(right-left)/2,cy=(bottom-top)/2
 const rails=[...[-1,1].map(i=>({x:cx,y:i*dy,w:width,h:rail,d:rail})),...[-1,1].map(i=>({x:i*dx,y:0,w:rail,h:core+2*g,d:rail}))]
 const rear= Math.max(s.depth,...pieces.map(p=>p.d))
 const clashes=[]
 for(const [limit,span,axis] of [[s.maxW,width,'width'],[s.maxH,height,'height']]){
  if(limit!=null&&span>limit+1e-6)clashes.push('Add '+mm(Math.ceil((span-limit-1e-6)*10)/10)+' of '+axis)
 }
 return {a,w,h,pieces,rails,left,right,top,bottom,cx,cy,width,height,rear,clashes,
  centered:2*Math.max(left,right),depth:rear+rail,measured:s.caseW!==null}
}
