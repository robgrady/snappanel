export const profiles={'4040':40,'1515':38.1,'3030':30,'2020':20}
export const routes={panel:'Control panel / OEM integrated unit',bezel:'Bezel only · no screen',diy:'Bezel + DIY screen',oem:'Bezel + OEM screen',shared:'One auxiliary screen across bays',primary:'One main monitor · controls only'}
export const vendors={
 proof:['Printed proof',0,0,0,'panel','Use the F27 face, four P5 spacers and mock carrier.'],
 empty:['Leave open',0,0,0,'panel','Omit the carrier and its hardware.'],
 w1:['WINCTRL MFD1',167,185,30,'bezel','§1.3 drawing only. Text conflicts. W1 gauge has its own reference. Verify the actual back before using the pattern.',136,105,5.6,'https://winctrl.com/static/assets/files/en/MFD1-User%20Manual%20EN%20V1.1.pdf#page=6'],
 d1:['WINCTRL D1 rear',169,186,35,'oem','Display alone. Use the W2 gauge. Measure the full assembled depth and register the D1 datum. Do not add the two housing depths blindly.',136,105,5.6,'https://winctrl.com/static/assets/files/en/D1-User%20Manual%20EN%20V1.4.pdf#page=6'],
 win:['WINCTRL panel',0,0,0,'panel','Measure the actual unit and stock mounting bracket.'],
 vir:['VIRPIL VPC',0,0,0,'panel','Include the VPC adapter, protrusions and connector.',0,0,0,'https://virpil-controls.eu/vpc-desk-mount-v2-v3-adapter-control-panel.html'],
 vkb:['VKB GNX',0,0,0,'panel','Include the module base and any spacers. Check bus, controller and orientation.',0,0,0,'https://flightsimcontrols.com/product/gnx-sem-side-extension-module-vertical/'],
 tm:['Thrustmaster Cougar',0,0,0,'diy','USB bezel. Measure the rear bracket, visible aperture, display and driver together.',0,0,0,'https://support.thrustmaster.com/en/product/mfdcougar-en/'],
 moza:['MOZA MFD · measured',0,0,0,'oem','Measure your model. The MGX1000 listing is a separate device.'],
 mgx:['MOZA MGX1000',304,201,66.8,'panel','Choose two upper bays. Manufacturer lists a VESA 75 option. Confirm the actual center offset, screw size and engagement.',75,75,0,'https://us.mozaracing.com/products/mgx1000'],
 tc:['Total Controls MPD',213.5,213.5,0,'bezel','Apache MPD face only. Choose two upper bays to expose bolt heads. Measure adapter depth and rear pattern.',0,0,0,'https://totalcontrols.eu/product/apache-mpd-frame/'],
 single:['Shared display',0,0,0,'shared','Enter total width and height over all controls. Verify the viewing windows and driver behind them.'],
 own:['Independent / DIY',0,0,0,'panel','Measure a flat adapter or backplate including ports, bosses and knobs.']
}
export const fresh=()=>({host:'desk',profile:'4040',custom:35,w:616,h:362,d:44,desk:30,tube:32,low:false,items:{}})
export const make=key=>{
 const [name,w,h,d,route,,px=0,py=0,hole=0]=vendors[key]
 return {key,name,w,h,d,route,px,py,hole,ox:0,oy:0,stack:0,cw:0,ch:0,count:2,verified:false}
}
export const fmt=n=>Number(n.toFixed(1))
export const mm=n=>fmt(n)+' mm'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const has=(dict,k)=>typeof k==='string'&&Object.hasOwn(dict,k)
const num=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi&&Math.abs(Math.round(n*10)-n*10)<.00001
export function validate(s){
 if(!['desk','mts','sf'].includes(s.host)||!(s.profile==='custom'||has(profiles,s.profile))||!num(s.custom,20,40)||!num(s.w,597.8,1000)||!num(s.h,336.3,650)||!num(s.d,10,180)||!num(s.desk,12,90)||!num(s.tube,20,50)||typeof s.low!=='boolean'||!s.items||typeof s.items!=='object'||Array.isArray(s.items))throw Error('Check case, profile and host dimensions. Use one decimal place at most.')
 for(const [id,a]of Object.entries(s.items)){
  if(!/^(L[12]|R[12]|T[123]|T12|T23|T123)$/.test(id)||!a||!has(vendors,a.key)||!has(routes,a.route)||typeof a.name!=='string'||a.name.length>40||typeof a.verified!=='boolean'||!Number.isInteger(a.count)||!num(a.count,1,4))throw Error('Invalid device settings.')
  for(const k of ['w','h','d','px','py','ox','oy','hole','stack','cw','ch'])if(!num(a[k],k==='ox'||k==='oy'?-500:0,1500))throw Error('Use mm to one decimal place for the device and pattern.')
 }
 return s
}
export const span=(id)=>id.startsWith('T')?id.length-1:1
export const occupied=id=>id[0]==='T'?id.slice(1).split('').map(i=>'T'+i):[id]
export function fit(s,id){
 const a=s.items[id]||make('proof'),small=['L2','R2'].includes(id),n=span(id)
 const w=230+(n-1)*238,h=small?120:230,dy=small?38:105,dx=w/2-10
 const through=[-dx,dx].flatMap(x=>[-dy,dy].map(y=>[x,y,5.6]))
 const proof=a.key==='proof',empty=a.key==='empty',holes=[],issues=[]
 if(proof||empty)return {w,h,through,a,issues,small,empty,proof,holes:empty?[]:[-70,70].flatMap(x=>[-1,1].map(z=>[x,z*(small?32:50),4.5]))}
 const slot=small||!id.startsWith('T')?'x':'y',section=profiles[s.profile]||s.custom
 const stacked=['diy','oem','shared'].includes(a.route)
 if(!a.name.trim()||!a.w||!a.h||!a.d)issues.push('Enter the device name and complete body dimensions.')
 if(stacked&&!a.stack)issues.push('Enter the added stack depth, including display or bezel and spacing.')
 if(a.route==='shared'&&n===1)issues.push('Select two or three adjacent upper bays for a shared screen.')
 if(a.w>w-6||a.h>h-6)issues.push('Body exceeds the 3 mm perimeter allowance. Change bays or bracket.')
 if(a.w/2>dx-7&&a.h/2>dy-7)issues.push('Body covers a rail bolt access zone.')
 if(a.px<10||a.py<10||!num(a.hole,2,12))issues.push('Supply a four-hole rectangular pattern with clear bores of 2–12 mm.')
 else for(const x of [a.ox-a.px/2,a.ox+a.px/2])for(const y of [a.oy-a.py/2,a.oy+a.py/2]){
  holes.push([x,y,a.hole])
  const r=a.hole/2
  if(Math.abs(x)+r+5>w/2||Math.abs(y)+r+5>h/2)issues.push('Hole too close to the plate edge.')
  if(Math.abs(x)+r>a.w/2||Math.abs(y)+r>a.h/2)issues.push('Hole outside the measured device or bracket.')
  if(Math.abs((slot==='x'?Math.abs(x)-dx:Math.abs(y)-dy))<section/2+Math.max(7,r+3))issues.push('Rear screw access intersects a rail.')
  if(through.some(([i,j])=>Math.hypot(i-x,j-y)<r+10))issues.push('Pattern conflicts with rail fasteners.')
  if(a.cw&&a.ch&&Math.hypot(Math.max(0,Math.abs(x)-a.cw/2),Math.max(0,Math.abs(y)-a.ch/2))<r+6)issues.push('Cable window conflicts with holes.')
 }
 if(Math.min(a.px,a.py)<a.hole+6)issues.push('Leave at least 6 mm of web between holes.')
 if(Boolean(a.cw)!==Boolean(a.ch)||a.cw>w-50||a.ch>h-50)issues.push('Use both window dimensions with a 25 mm border, or set both to zero.')
 if(!a.verified)issues.push('Compare the four centers and case datum directly with the actual device.')
 return {a,w,h,through,small,holes,issues:[...new Set(issues)],depth:a.d+(stacked?a.stack:0)}
}
export function structure(s,spec){
 validate(s)
 const p=profiles[s.profile]||s.custom,sign=s.low?-1:1
 const issues=[],rails=[],panels=[]
 const add=(id,x,y,w,h)=>rails.push({id,x,y,w,h})
 for(const t of [-1,1]){
  add('H1',0,t*214,1160,p)
  for(const x of [340,550])add('V1',t*x,0,p,428-p)
  add('V2',t*340,sign*319,p,210-p)
 }
 add('H2',0,sign*424,760,p)
 const seen=new Set()
 function push(id,x,y,type){
  for(const pos of occupied(id)){
   if(seen.has(pos))throw Error('Two devices use the same bay.')
   seen.add(pos)
  }
  panels.push({id,x,y,type,...fit(s,id)})
 }
 for(const id of Object.keys(s.items))if(span(id)>1){
  if(['proof','empty'].includes(s.items[id].key))throw Error('Use individual bays for the proof plates.')
  push(id,id==='T12'?-119:id==='T23'?119:0,319*sign,'custom')
 }
 for(const [id,x,y,type] of spec.bays){
  if(!seen.has(id))push(id,x,id.startsWith('T')?sign*y:y,type)
  else if(Object.hasOwn(s.items,id))throw Error('Remove the overlapping single bay.')
 }
 const xgap=Math.min(330,340-p/2)-s.w/2,ygap=Math.min(204,214-p/2)-s.h/2
 if(Math.min(xgap,ygap)<8)issues.push('Under 8 mm at the opening. Stop and resize the ring.')
 if(s.d>=93)issues.push('Screen reaches the post plane. Check the rear mount and ports.')
 const bottom=(s.low?Math.max(434,424+p/2):214+p/2)
 const clear=spec.hosts[s.host][1]-bottom
 if(s.host!=='sf'&&clear<10)issues.push('Less than 10 mm over the desk plane. Check travel or use the upper row.')
 if(s.host==='sf'&&s.tube!==32)issues.push('S1/S2 require the 32 mm trial tube. Redesign the saddle before use.')
 if(s.host==='mts'&&s.d!==44)issues.push('Reposition the independent display on the MTS plate. Recheck the sight line.')
 return {p,sign,rails,panels,issues,clear,xgap,ygap,front:-93+p,height:Math.max(434,424+p/2)+214+p/2}
}
export function adapter(f){
 if(f.proof||f.empty||f.issues.length)throw Error('Complete the measurement checks first.')
 const {a,w,h,through,holes}=f
 // 1:1 DXF geometry in mm. Positive Y is up in the pilot view.
 let data='0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1015\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n'
 function rect(w,h){
  const q=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]
  q.forEach(([x,y],i)=>{const [u,v]=q[(i+1)%4];data+='0\nLINE\n8\nCUT\n10\n'+x+'\n20\n'+y+'\n11\n'+u+'\n21\n'+v+'\n'})
 }
 rect(w,h)
 if(a.cw)rect(a.cw,a.ch)
 for(const [x,y,d]of [...through,...holes])data+='0\nCIRCLE\n8\nCUT\n10\n'+x+'\n20\n'+y+'\n40\n'+d/2+'\n'
 return data+'0\nENDSEC\n0\nEOF\n'
}
