import {makePlan} from './placements.js'
import options from '../Front-Panel/options.json'
import {starters,instruments,aircraftControls} from './aircraft.js'
const catalog={...options,...aircraftControls}
let aircraft='standard',grip='right'
import {gauges,pairs,layouts} from '../Front-Panel/dials.js'
import * as T from 'three'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const c=$('#view'),scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
const camera=new T.OrthographicCamera(-800,800,600,-600,1,10000),pov=new T.PerspectiveCamera(82,1,3,7000)
for(let cam of [camera,pov])cam.up.set(0,0,1)
let mode='all',zoom=1,az=0,el=1,span=0,focus,lit='white',target=null,selection='RI1',activeCam
const Z=new T.Vector3(0,0,1),v=(...x)=>new T.Vector3(...x),rad=Math.PI/180
let items=[],data=JSON.parse($('#stations').textContent),info=id=>data.find(z=>z.id===id)
scene.add(new T.AmbientLight(0xe6eff4,1.38))
function sun(col,p,n){let a=new T.DirectionalLight(col,n);a.position.set(...p);scene.add(a)}
sun(0xfff2da,[-500,-500,1050],2.13);sun(0xd3edff,[650,650,510],1.55);sun(0xe3f5ff,[-600,300,-250],.77)
const hs=k=>T.MathUtils.degToRad(k)
function put(o,d){
 if(d.name==='Cup_wall'||d.name==='Cup_lip'||d.name==='Cup_drain_tray')d.tag='X7'
 if(d.name.startsWith('Pilot_fan')||d.name.startsWith('Equipment_fan'))d.tag='X8'
 if(d.name==='Flood_strip'||d.name==='Light_shield')d.tag='X9'
 scene.add(o);o.userData=d;items.push(o)
}
const dec=(a,f)=>{const str=atob(a);let ar=new Uint8Array(str.length);for(let i=0;i<str.length;i++)ar[i]=str.charCodeAt(i);return new f(ar.buffer)}
for(let [d,aa,bb] of JSON.parse($('#inventory').textContent)){
 let g=new T.BufferGeometry(),xyz=Float32Array.from(dec(aa,Int16Array),x=>x/(d.scale||32))
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setIndex(new T.BufferAttribute(dec(bb,Uint16Array),1))
 const mat=new T.MeshStandardMaterial({color:'#'+d.color,roughness:.69,metalness:.15,flatShading:true})
 if(d.side=='H'){
  for(const sign of [-1,1]){
    const sh=g.clone();sh.translate(344,0,0);let n=new T.Mesh(sh,mat);n.scale.x=sign
    put(n,{...d,side:sign===1?'R':'L'})
  }
 }else put(new T.Mesh(g,mat),d)
}
function plate(label,xy,w,h,color,d,vertical=false,type='txt'){
 const cv=document.createElement('canvas');cv.width=512;cv.height=Math.max(48,Math.round(512*h/w));const g=cv.getContext('2d'),a=cv.width,b=cv.height
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
 if(type=='scope'&&!['NAV','HSD','Left DDI','Left MFD','AMPCD'].includes(label)){
   g.fillStyle='#0a2429';g.fillRect(0,0,a,b);g.fillStyle=color;g.font='bold 29px monospace';g.fillText(label,256,38)
   g.strokeStyle='#41776f';g.lineWidth=3;g.strokeRect(16,15,480,480)
   if(label==='VDI'){
     g.fillStyle='#213c3a';g.fillRect(20,257,472,231)
     for(let i=-3;i<=3;i++){
       let l=i===0?184:75,y=256+i*49
       g.fillStyle=color;g.fillRect(256-l,y,l*2,4)
       if(i)g.fillText(String(-i*5),147,y)
     }
     g.fillStyle='#ffc46e';g.fillRect(214,231,84,8);g.fillRect(252,213,8,27)
   }else if(label==='ENGINE'){
     for(let j=0;j<2;j++)for(let i=0;i<2;i++){
       g.save();g.translate(143+i*225,170+204*j);g.beginPath();g.arc(0,0,80,hs(140),hs(397));g.strokeStyle='#76b898';g.lineWidth=10;g.stroke()
       g.fillText(j===0?'RPM':'TEMP',0,59);g.fillText(j===0?'81':'512',0,8)
       g.rotate(hs(25+i*22-j*57));g.fillRect(-4,-86,8,46);g.restore()
     }
   }else{
     const a=label==='DED'?['UHF   251.00','VHF   127.50','STPT      02','TIME   12:05','TCN     41X']:label==='RADIO'?['COM 1    125.00','COM 2    132.50','COM 3    245.75','TACAN      041X','IFF        1200']:['FUEL     82 %','DC L   28.0 V','DC R   28.0 V','HYD       NML','AIR        ON']
     for(let i=0;i<5;i++){
       g.fillStyle='#123537';g.fillRect(36,84+i*79,440,64)
       g.fillStyle=i===0?'#ffc86c':color;g.font='bold 38px monospace';g.fillText(a[i],256,116+i*79)
     }
   }
 }else if(type=='scope'){
    g.fillStyle='#0c2427';g.fillRect(0,0,a,b);g.strokeStyle='#306161';g.lineWidth=3
    for(let i=1;i<6;i++){g.beginPath();g.moveTo(256,45);g.lineTo(256,467);g.stroke();g.translate(256,256);g.rotate(Math.PI/5);g.translate(-256,-256)}
    for(let k=1;k<5;k++){g.beginPath();g.arc(256,255,k*48,0,Math.PI*2);g.stroke()}
    g.resetTransform();g.fillStyle=color;g.font='bold 29px monospace';g.fillText(label,255,32)
    for(let i=0;i<5;i++){g.fillRect(i*91+63,476,24,8);g.fillRect(30,i*91+58,9,19)}
    g.beginPath();g.arc(256,255,21,0,Math.PI*2);g.strokeStyle=color;g.stroke()
    for(let [xx,yy] of [[140,197],[316,132],[321,369]]){g.fillRect(xx,yy,12,12)}
 }else{
    g.font='bold '+Math.min(b*.86,494/(label.length*.59))+'px Arial';g.fillText(label,a/2,b*.52,a-4)
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const plane=new T.PlaneGeometry(w,h);if(vertical)plane.rotateX(Math.PI/2)
 plane.translate(...xy)
 put(new T.Mesh(plane,new T.MeshBasicMaterial({map:tex,alphaTest:.36,side:T.FrontSide})),d)
}
for(let d of data){
 let key=d.id,dd={tag:key,name:'Legend',side:d.board,lane:key[1]=='O'?'outer':'inner',role:d.start?'panel':'control'}
 if(d.rows){
  let x=(key[0]=='L'?-1:1)*(dd.lane=='outer'?550:344),y=648.9-(d.first-1+d.rows/2)*9.525,z=121.3
  if(key==='RI4')continue
  if(key==='LI3')z=121.5
  plate(d.name,[x,y+d.rows*4.7625-(d.rows>=20?13:11),z],99,d.rows>=20?15:13,'#e4eee5',dd)
  if(d.icon=='radio')plate(['125.00','132.50','245.75'][Number(key[2])-1],[x-20,y-5,124.2],53,14,'#87f7b8',dd)
 }
}
for(let j=0;j<5;j++){
 const dd={tag:'X'+(j+1),name:'Legend',role:'display',side:'C',lane:'center'}, xx=(j-2)*203
 if(j==2){plate('UFC   •   1 2 5 . 0 0',[0,709.6,410],135,22,'#abf5bf',{...dd,header:true},true)
 for(let i=0;i<20;i++)plate('12345' .concat('67890ABCDE+-<>*')[i],[((i%5)-2)*32,703.7,374-Math.floor(i/5)*31],18,15,'#fff',dd,true)
 }else plate(['NAV','SYSTEMS','','ENGINE','RADIO'][j],[xx,709.7,350],146,146,'#95edbc',dd,true,'scope')
}
for(let [i,t] of ['GEAR','JETTISON','RWR','HOOK'].entries()){
 const x=-279+i*186,dd={tag:'F'+(i+1),name:'Legend',role:'display',side:'C',lane:'center'}
 plate(t,[x,701.5,224],112,15,'#e8efe6',dd,true)
}
for(const x of [-344,344])plate('SNAPPANEL   /   '+(x>0?'R':'L'),[x,(x>0?458.4:496.5)-3.15,80],108,14,'#b7d1cb',{name:'Front_cover',role:'desktop',side:'C',lane:'center'},true)
gauges(T,put)
let layout='glass'
const originals=data.map(d=>({...d}))
// Aircraft faces reuse the five bridge envelopes. Displays are illustrative only.
for(const [key,spec] of Object.entries(instruments)){
 layouts[key]=starters[key].name
 $('#layout').add(new Option(layouts[key],key))
 for(let [i,title] of spec.titles.entries()){
   if(!title)continue
   const x=(i-2)*203, d={role:'display',tag:'X'+(i+1),name:'Legend',side:'C',lane:'center',variant:key}
   if(i===2){
      if(key==='f14'){
        for(const [label,z] of [['VDI',398],['HSD',302]]){
          let g=new T.BoxGeometry(124,10,94);g.translate(0,711,z)
          put(new T.Mesh(g,new T.MeshStandardMaterial({color:0x161f24})),{...d,name:'Scope rim'})
          plate(label,[0,705.7,z],86,86,'#95edbc',d,true,'scope')
        }
      }else plate(key==='f16'?'ICP    •    COM 1   /   2':'UFC    •    COMM 1',[0,709.6,410],129,19,'#abf5bf',d,true)
   }else{
      const label=key==='f16'&&i===4?'DED':title
      plate(label,[x,709.7,350],146,146,'#95edbc',d,true,'scope')
   }
 }
}
function extraVisible(d){
 if(d.name==='MTS_seat_front'&&grip==='center')return false
 if(d.role==='display'&&/^X[1-5]$/.test(d.tag)){
    if(d.variant)return layout===d.variant
    if(instruments[layout]&&d.name==='Legend'&&!d.round){
      if(d.tag!=='X3'||layout==='f14'||d.header)return false
    }
    if(layout==='f14'&&d.tag==='X3'&&d.name.startsWith('UFC'))return false
 }
 if(d.name==='Aux_cover')return !$('#aux').checked
 if(d.tag==='RI3'){
    if(d.name==='Cover')return grip==='center'
    if(grip==='center'&&['Stick_bezel','Stick_bridge','Legend'].includes(d.name))return false
 }
 return true
}
const auxCover=new T.BoxGeometry(149,227.6,3)
auxCover.translate(-344,77.4,119.5)
put(new T.Mesh(auxCover,new T.MeshStandardMaterial({color:0x344247})),{name:'Aux_cover',role:'control',side:'L',tag:'',lane:'inner'})
let cover=new T.BoxGeometry(149,303.8,3)
cover.translate(344,306,119.5)
put(new T.Mesh(cover,new T.MeshStandardMaterial({color:0x344247})),{name:'Cover',role:'control',side:'R',tag:'RI3',lane:'inner'})
function changeGrip(where){
 grip=where==='center'?'center':'right'
 $('#grip').value=grip
 $('#desk').disabled=grip==='center'
 if(grip==='center')$('#desk').checked=false
 const row=info('RI3'),j=data.indexOf(row)
 Object.assign(row,grip==='center'?{title:'Center stick preview',detail:'Fixed grip position only. Reserve the right tray under a blank. A separate center mount and a seat cutout need a physical check. The keyboard stays stowed to protect stick travel.'}:originals[j])
 $('#chooser').options[j].textContent=row.id+' / '+row.title
 if(selection==='RI3')inspect('RI3')
}
const mtViews={
 mounts:[51,24,2200,[0,600,-107],'MTS • March 2025','Three lower plates per side','The two tall posts carry the hinge and forward catch. The short post holds the damper. Each teal plate uses two outer grooves. The front panel has its own support.'],
 base:[-44,32,2030,[0,620,-255],'MTS • March 2025','Factory frame reference','Two 1,400 mm rails flank a 475 mm opening. The 400 mm seat rails sit on four 70 mm legs. A 550 mm upright at each front corner supports the crossbar. Pedal settings are illustrative.'],
 side:[89,8,1130,[287,270,-250],'Right side • trial positions','Mark from the rear end','Working forward from the bare rail end, mark 80 mm for the hinge, 230 mm for the lower eye and 620 mm for the catch. Repeat on the left. Check end clearance and existing hardware.'],
 nose:[123,16,1280,[142,1040,31],'Fixed panel • trial bracket','Return from the uprights','Four gold fasteners per side show proposed M8 positions above the stock braces. The arms reach back to the fixed crossbeam. Check any existing MIP, display supports and pedal travel.']
}
let mountView='mounts'
function fitMode(which){
 mountView=Object.hasOwn(mtViews,which)?which:'mounts'
 all('[data-fit]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fit===mountView))
}
all('[data-fit]').forEach(b=>b.onclick=()=>{fitMode(b.dataset.fit);selectView('mount')})
function roundSlot(tag){
 if(instruments[layout])return /^X[1-5]$/.test(tag)&&instruments[layout].round.includes(+tag[1])
 return /^X[1-5]$/.test(tag)&&(layout==='steam'||(layout==='hybrid'&&['X2','X3','X4'].includes(tag)))
}
function setLayout(key){
 layout=Object.hasOwn(layouts,key)?key:'glass'
 $('#layout').value=layout
 for(let i=1;i<=5;i++){
   let id='X'+i,j=data.findIndex(d=>d.id===id), d=data[j]
   if(roundSlot(id)){
      d.title=pairs[i-1].join(' / ')
      d.detail='Upper and lower instruments share one removable cassette. The 88 mm bezels show proposed envelopes. Dial faces are static illustrations. Verify instrument depth and driver space.'
    }else if(instruments[layout]){
      d.title=instruments[layout].titles[i-1]
      d.detail=instruments[layout].note+' Static planning artwork. Verify the device, cutout and wiring.'
   }else Object.assign(d,originals[j])
   $('#chooser').options[j].textContent=d.id+' / '+d.title
 }
 $('#bayNote').textContent=instruments[layout]?instruments[layout].note:layout==='glass'?'X1, X2, X4 and X5 carry MFDs. X3 holds the UFC. Separate fixed controls sit below.':'Airspeed, attitude and altitude sit above turn, heading and vertical speed.'+(layout==='steam'?' Engine gauges flank the left edge and navigation gauges the right.':' X1 and X5 retain their MFDs.')
 inspect(selection)
}
let shadow=(()=>{let cv=document.createElement('canvas');cv.width=cv.height=256;let g=cv.getContext('2d');let gr=g.createRadialGradient(128,128,22,128,128,127);gr.addColorStop(0,'rgba(10,34,37,.39)');gr.addColorStop(1,'rgba(10,34,37,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);let o=new T.Mesh(new T.PlaneGeometry(2020,1520),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(cv),depthWrite:false}));o.position.set(0,350,-358);scene.add(o);return o})()
const flood={white:'#fff6d4',green:'#50ff97',red:'#fa473e',off:'#304544'}
const hosts={simfab:'SimFab',mts:'MONSTERTECH MTS',desk:'Desk clamps'}
let rig=new URLSearchParams(location.search).get('rig')
if(!Object.hasOwn(hosts,rig))rig='simfab'
const deskIds=['LI1','LI2','RI1','RI2']
// Occupancy study. The accessory-only layer is the primary view of the owner's hardware.
import contacts from './gear_hits.json'
const equipKey='SnapPanel.R37.mts',sampleKit='11u10',emptyKit='00n00'
let gearCode='',layer='stock',seatOn=true,gearParts={},gearHot={},gearConflicts=[]
function equipmentState(){
 const $c=id=>Number($('#'+id).checked)
 const bits=''+$c('hotL')+$c('hotR')+$('#deskType').value+$c('monitorKit')+$c('screenKit')
 return bits+'.'+['mmL','mmR','travelDesk'].map(k=>$('#'+k).value).join('.')
}
function equipmentRead(code){
 const m=/^([01])([01])([nusb])([01])([01])(?:\.(\d{2,3})\.(\d{2,3})\.(\d{1,3}))?$/.exec(code||'')
 if(!m){gearCode='';gearParts={};gearHot={};gearConflicts=[];return}
 for(let [i,key] of [[1,'hotL'],[2,'hotR'],[4,'monitorKit'],[5,'screenKit']])$('#'+key).checked=m[i]==='1'
 $('#deskType').value=m[3]
 for(let [i,key] of [[6,'mmL'],[7,'mmR'],[8,'travelDesk']])$('#'+key).value=m[i]??(i===8?0:230)
 equipmentUpdate()
}
function equipmentUpdate(source){
 const desk=$('#deskType'),monitor=$('#monitorKit'),screen=$('#screenKit')
 if(monitor.checked&&desk.value==='n'&&source!==desk)desk.value='u'
 const hasDesk=desk.value!=='n',big=desk.value==='b'
 if(!hasDesk)monitor.checked=false
 if(!monitor.checked)screen.checked=false
 screen.disabled=!monitor.checked
 $('#slideRow').hidden=!hasDesk
 $('#distances').hidden=!$('#hotL').checked&&!$('#hotR').checked
 gearParts={};gearHot={};gearConflicts=[]
 const list=[]
 for(let s of ['L','R']){
    const k='hot'+s,on=$('#'+k).checked,inp=$('#mm'+s)
    inp.parentElement.hidden=!on
    $('#hotPos'+s).textContent=inp.value+' mm'
    if(on){gearParts[k]=+inp.value-230;list.push([k,inp.value,s==='L'?'Left':'Right'])}
 }
 const travel=+$('#travelDesk').value
 $('#slideVal').textContent=travel+' mm'
 if(hasDesk){
   const top=big?'large':'small'
   Object.assign(gearParts,{deskFrame:0,slider:travel,[top]:travel})
   list.push(['deskFrame',0,'Desk'],[top,travel,'Top'],['slider',travel,'Slider'])
 }
 if(monitor.checked)gearParts.monitor=0
 if(screen.checked)gearParts.screen=0
 const words={Side_mast:'rear mast',Eye_pedestal:'damper support',Return_riser:'front riser',Return_plate:'upright plate',Return_arm:'return arm'}
 for(let [k,offset,label] of list){
    const hit=contacts[k][offset],names=new Set()
    for(let [host,adapter] of hit){
       gearHot[k+'_'+host]=true
       names.add(words[adapter]||adapter)
    }
    if(names.size)gearConflicts.push(label+' → '+[...names].join(' and ')+'.')
 }
 const note=[]
 if(desk.value==='u')note.push('Desk size unconfirmed. Showing 470 × 250 mm.')
 if(monitor.checked)note.push('The two towers sit on the desk rails. VESA plate shown.'+(screen.checked?' Screen is a 724 × 424 mm example.':''))
 if(!hasDesk)note.push('The monitor needs the supporting desk frame. Selecting it adds that frame.')
 $('#gearInfo').textContent=note.join(' ')
 $('#gearStatus').textContent=!Object.keys(gearParts).length?'Base only. Choose the equipment installed on your rig.':(gearConflicts.length?gearConflicts.join(' ')+(layer==='stock'?' Select + Supports to see overlaps.':' Orange marks the affected factory parts.'):'No adapter overlap found at these settings.')+' Static adapter check only. Verify seat, controls and travel separately.'
 $('#gearStatus').classList.toggle('risk',!!gearConflicts.length)
 $('#gearSeat').setAttribute('aria-pressed',seatOn)
 $('#gearSeat').textContent=seatOn?'Hide seat':'Show seat'
 all('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.layer===layer))
 $('#gearLog').textContent=''
 gearCode=equipmentState()
}
function gearText(){
 if(!gearCode)return ''
 return [$('#hotL').checked?'L HOTAS '+$('#mmL').value+' mm':'',$('#hotR').checked?'R HOTAS '+$('#mmR').value+' mm':'',
   ({n:'',u:'Desk size unknown',s:'Desk',b:'Big Desk'})[$('#deskType').value],$('#monitorKit').checked?'MTS Monitor':''].filter(Boolean).join(' · ')||'Base only'
}
function equipmentRefresh(){
 equipmentUpdate()
 draw()
 window.dispatchEvent(new Event('snaplayout'))
}
function loadEquipment(){
 if(!gearCode)equipmentRead(readStored()||sampleKit)
 equipmentUpdate()
}
function readStored(){
 try{return localStorage.getItem(equipKey)}catch{return ''}
}
for(const input of all('#equipment input,#equipment select'))input.oninput=()=>{
 equipmentUpdate(input);draw();window.dispatchEvent(new Event('snaplayout'))
}
all('[data-layer]').forEach(b=>b.onclick=()=>{layer=b.dataset.layer;equipmentRefresh()})
$('#gearDefault').onclick=()=>{equipmentRead(sampleKit);equipmentRefresh()}
$('#gearClear').onclick=()=>{equipmentRead(emptyKit);equipmentRefresh()}
$('#gearSeat').onclick=()=>{seatOn=!seatOn;equipmentRefresh()}
$('#gearStore').onclick=()=>{
 try{localStorage.setItem(equipKey,gearCode);$('#gearLog').textContent='Saved as My MTS in this browser. Arrange also saves equipment with each named layout.'}
 catch{$('#gearLog').textContent='Storage unavailable. Use Copy view link on the live site.'}
}
function equipVisible(d){
 if(d.role==='equipment')return rig==='mts'&&Object.hasOwn(gearParts,d.option)&&['equipment','all','top','pilot','door'].includes(mode)
 if(mode!=='equipment')return null
 if(d.role==='host'&&d.side==='C')return seatOn
 if(d.role==='mts'&&d.name.startsWith('MTS_'))return true
 if(layer==='stock')return false
 if(layer==='compare')return d.role==='mts'||['fixed','barrel','rod'].includes(d.role)||d.name==='Forebeam'
 return null
}

const views={
 equipment:[-49,22,2450,[0,570,22],'March 2025 • Installed options','My MTS','Choose your factory mounts. Positions are adjustable examples. Blue parts belong to the MTS accessories.'],
 arrange:[0,89.98,1420,[0,306,120],'Side assignments','Arrange modules','Choose a function and its destination. Swap two installed controls or reserve space for a catalog item. The bay keeps its input numbers and plug.'],
 front:[0,1,1260,[0,730,292],'FP 0.1 · Front panel','Five removable instrument bays','Choose an upper layout. Select any bay to inspect its role. The four lower controls keep their switch assignments. Gauge faces and screens show static artwork.'],
 wago:[-32,40,158,[344,601.275,74],'Right console · RI1','A removable switch loom','Slide the panel half away to see the pin bank. The first test uses four unpowered switches and one USB input board.'],
 mount:[41,19,1790,[0,316,-180],'Support interface','Two support stations',''],
 all:[-26,44,2270,[0,339,-16],'Assembly','Two independent consoles','The left throttle sits flush ahead of the optional auxiliary grip. The right stick and forearm rest lift with the frame. The front panel stays fixed. Select Front panel to change its instruments.'],
 pilot:[0,-42,1300,[0,0,0],'Approximate eye position','Pilot’s view','Drag to look down either side. Select a panel to see its connector. The display symbols and grip shapes illustrate the layout. Try the flood colors and deploy the keyboard.'],
 top:[0,89.98,1620,[0,361,37],'Above the seat','Four panel rows','The outer rows add 206 mm to each side. Both inner frames retain independent control trays. Select a station below to inspect its position and input assignment.'],
 frame:[-25,48,1630,[0,310,25],'Covers removed','Five removable crossmembers','The 60 mm box sections carry each control bay. Sleeve joints extend the crossmembers to the outboard row. Three X braces resist racking. Turn either outer row off to see the split.'],
 rear:[-131,19,397,[329,8,0],'Rear pivot · detail','One lock, two positions','The bronze sector rotates with the beam. Its holes line up with the orange spring bolt at 0° and 90°. Guarded paddles at both rear edges share the release. The cable linkage and catch response still need development.'],
 wire:[15,60,1590,[0,303,33],'Decks uncovered','One board on each side','Gray WAGO plugs sit in teal trays on the right. Green Phoenix plugs stay on the left. Amber lines mark harness routes. Each side carries its USB board under the forward crossmember. Keep lamps, axes and fan power on separate connectors.'],
 door:[50,18,2340,[0,260,80],'Entry · right side raised','Clear the entry path','Both rows and their controls rise as one. The keyboard stows first. The proposed damper needs a physical test. Verify independent locks, anti-drop protection and hand clearance on a guarded fixture.']
}
const deskViews={
 arrange:[0,89.98,1060,[0,551,98],'Desk assignments','Arrange modules','Choose a function for either desktop pod. The four inner bays appear on this desk. Check changes in face length and wiring.'],
 all:[26,39,1610,[0,672,23],'Clamp-on pair','Two fixed desktop modules','Two padded clamps secure each plate to the reference desktop. The left pod reuses LI1 and LI2. The right takes RI1 and RI2. Keep heavy flight controls on their own rated mounts.'],
 mount:[-39,-21,545,[344,500,4],'Right pod · underside','Two clamps per pod','A padded metal plate sits above the edge. Two lower pads reach 44 mm under the top. Measure desk thickness, edge shape, apron clearance and jaw travel. Clamp loads and slip still need testing.'],
 top:[0,89.95,1380,[0,666,0],'Desk plan','Four removable stations','The 180 × 280 mm plates support two 20-position rails on the right and two 16-position rails on the left. Slide the pods apart to suit your reach.'],
 wire:[-14,54,1250,[0,546,55],'Covers removed','Separate USB boards','Each pod has its own controller space. RI1 and RI2 use WAGO 231 pairs. The two left stations retain Phoenix plugs. Keep the leads away from the jaws and route USB over the back.']
}
const supports={
 simfab:[-37,19,1750,[0,348,-80],'SimFab · frame interface','Tube supports and plates','Two tube-mounted support stations per side carry the pivot and nose. Check plate centers 540 mm apart, the 100 mm square pattern and the damper anchor. The front bridge uses separate supports.'],
 mts:mtViews.mounts
}
function preset(k){
 if(rig==='mts'){
   if(k==='all'&&gearParts.monitor!==undefined)return [-39,28,2510,[0,495,28],'MTS • Equipment comparison','Combined layout','Use My MTS to check the factory equipment and proposed adapter conflicts.']
   if(k==='mount')return mtViews[mountView]
   if(k==='all')return [-39,31,2320,[0,456,-49],'March 2025 • MTS','Two independent consoles','Choose Mounts to inspect the base, three lower brackets per side and the separate instrument bridge.']
   if(k==='top')return [0,89.98,2060,[0,556,10],...views.top.slice(4)]
   if(k==='door')return [50,18,2430,[0,438,10],...views.door.slice(4)]
 }
 return (rig==='desk'?deskViews[k]:k==='mount'?supports[rig]:null)||views[k]
}
let which='R',pull='closed'
function reset(){
 let a=preset(mode);az=hs(a[0]);el=hs(a[1]);span=a[2];focus=v(...a[3]);if(mode==='rear'&&which==='L'){az=-az;focus.x=-focus.x}zoom=1;target=null;draw()
}
function selectView(key){
 const pod=rig==='desk'
 if(key==='equipment'&&rig!=='mts')key='all'
 if(key==='equipment'){loadEquipment();$('#L').value=$('#R').value=0;$('#desk').checked=false}
 $('#equipment').hidden=key!=='equipment'
 if(pod && !(Object.hasOwn(deskViews,key)||key==='wago'))key='all'
 $('#arranger').hidden=key!=='arrange'
 $('#mtPanel').hidden=key!=='mount'||rig!=='mts'
 $('#tie').textContent=grip==='center'?'Center stick preview omits the forward seat tie per page 12. Verify your seat and its mount.':'Both 305 mm seat ties shown. Check seat width and any center-stick option on page 12.'
 $('#gripRow').hidden=pod
 if(key==='arrange')updateBays()
 $('#frontPanel').hidden=key!=='front'
 $('#clampPanel').hidden=!pod||!['all','mount'].includes(key)
 $('#wagoPanel').hidden=key!=='wago'
 $('#fullControls').hidden=key==='equipment'||key==='arrange'||pod||key==='wago'||key==='mount'||key==='front'
 $('#readout').hidden=key==='equipment'||key==='arrange'||key==='mount'||key==='wago'
 $('#rigHint').textContent=pod?'Fixed modules  /  25 mm reference top':rig==='mts'?'March 2025 frame study  /  custom slot adapters':'Tubular side supports  /  Type D plate study'
 all('[data-rig]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rig===rig))
 all('[data-v]').forEach(b=>b.hidden=b.dataset.v==='equipment'&&rig!=='mts'||pod&&!(Object.hasOwn(deskViews,b.dataset.v)||b.dataset.v==='wago'))
 for(const option of $('#chooser').options)option.hidden=option.disabled=(pod&&!deskIds.includes(option.value))||(key==='front'&&!/^(X[1-5]|F[1-4])$/.test(option.value))
 if(key==='front'&&!/^(X[1-5]|F[1-4])$/.test(selection))inspect('X3')
 if(pod||['mount','wago','front','arrange'].includes(key)){$('#L').value=$('#R').value=0;$('#desk').checked=false}
 if((pod&&!deskIds.includes(selection))||key==='wago')inspect('RI1')
 $('#lockpanel').hidden=key!=='rear'
 pull='closed'

 mode=key;let a=preset(mode)
 if(key=='door'){$('#L').value=0;$('#R').value=90;$('#desk').checked=false}
 if(['all','pilot','top','frame','wire'].includes(key))$('#L').value=$('#R').value=0
 if(key=='rear'){$(which==='R'?'#L':'#R').value=0}

 if(key==='wago')$('#desc').textContent=plan.occupant('RI1')==='RI1'?a[6]:'Standard RI1 bench example. Your custom RI1 assignment is '+info('RI1').title+'. Keep the physical connector and switch allocation with this bay.'
 $('#tag').textContent=a[4];$('#topic').textContent=a[5];if(key!=='wago')$('#desc').textContent=a[6]
 if(key==='arrange'){
   $('#topic').textContent=aircraft==='standard'?'Arrange modules':starters[aircraft].name
   $('#desc').textContent=pod?deskViews.arrange[6]:'Select a module and its destination. The bay keeps its input numbers and plug.'
   showPlan()
 }

 if(key==='all'&&!pod&&grip==='center')$('#desc').textContent='The center grip is a fixed reach preview. A separate mount and seat interface need design. The keyboard stays stowed for stick clearance.'
 all('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===key))
 reset()
 if(key==='equipment')window.dispatchEvent(new Event('snaplayout'))
}
function visible(d){
 if(d.retired||!extraVisible(d))return false
 const eq=equipVisible(d)
 if(eq!==null)return eq
 if(mode==='mount'&&rig==='mts'){
   if(mountView==='base')return d.role==='mts'&&d.name.startsWith('MTS_')
   if(mountView==='nose')return (d.role==='mts'&&(d.name.startsWith('Return_')||d.name.startsWith('MTS_')))||d.name==='Forebeam'
   if(mountView==='side')return d.role==='mts'&&!d.name.startsWith('Return_')||d.side==='R'&&['fixed','barrel','rod'].includes(d.role)
   if(d.name==='Forebeam')return true
 }
 if(mode==='arrange'&&rig!=='desk')return (d.lane!=='outer'||$(d.side==='L'?'#left':'#right').checked)&&(['control','panel','frame','tray'].includes(d.role)||d.role==='host'&&d.side==='C')&&d.lane!=='solo'&&(d.tag!=='LI4'||$('#aux').checked)
 if(d.role==='sfref')return false
 if(d.role==='display'&&/^X[1-5]$/.test(d.tag)&&d.name!=='Display_base'&&!!d.round!==roundSlot(d.tag))return false
 if(mode==='front')return d.role==='display'||['Forebeam','Lower_beam','Lower_ear','Fixed_board','Front_plug'].includes(d.name)
 if(mode==='wago')return d.tag==='RI1'&&d.role==='wire'&&d.name!=='Supports'&&d.name!=='Home_run'&&d.name!=='Panel_loop'
 if(rig==='desk'){
   if(d.role==='desktop')return mode!=='wire'||!['Desktop_top','Front_cover','Back_cover'].includes(d.name)
   return deskIds.includes(d.tag)&&(d.role==='wire'||(mode!=='wire'&&d.role==='panel'))
 }
 if(d.role==='desktop'||(d.role==='mts'&&rig!=='mts')||((d.role==='simfab'||(d.role==='host'&&d.side!=='C'))&&rig!=='simfab'))return false
 if(mode==='mount')return ['mts','simfab','fixed','barrel','rod'].includes(d.role)||(d.role==='host'&&d.side!=='C')||d.name==='Front_post'
 let showOut=$(d.side==='L'?'#left':'#right').checked
 if((d.lane==='outer'&&!showOut)||(d.lane==='solo'&&showOut))return false
 if(d.tag==='LI4'&&!$('#aux').checked)return false
 if(mode==='rear'&&(d.side!=which||['panel','control','wire','lamp','tray'].includes(d.role)||['Box_spine','Strip_support','DZUS_angle'].includes(d.name)))return false
 if(['wire','frame'].includes(mode)&&(d.side==='C'||['host','panel','control','lamp'].includes(d.role)))return false
 if(mode==='frame'&&d.role==='wire')return false
 if(mode==='wire'&&['Index_sector','Rear_bar','Rear_extension','Rear_tab','Guard','Release'].includes(d.name))return false
 return true
}
const moves=['frame','wire','panel','control','lamp','tray']
const rightCut=[new T.Plane(new T.Vector3(1,0,0),0)]
function draw(){
 renderer.localClippingEnabled=rig==='mts'&&mode==='mount'&&mountView==='side'
 const la=+$('#L').value,ra=+$('#R').value
 const showDesk=$('#desk').checked
 $('#la').value=la+'°';$('#ra').value=ra+'°'
 let status=ang=>ang==0?'down':ang==90?'upright':'in travel'
 $('#status').textContent='L '+status(la)+'  ·  R '+status(ra)+'. '+([la,ra].some(i=>i>0&&i<90)?'Bolt withdrawn. Support throughout travel.':'End positions shown. Confirm both locks physically.')
 const manual=mode==='rear'&&pull!=='closed'
 const current=which==='R'?ra:la
 const end=current===0||current===90
 $('#bolt').textContent=!end?'In travel. Independent arrest hardware still needs design.':manual?'The '+(pull==='seat'?'inside':'outside')+' paddle requests release. The bolt retracts 16 mm. Separate safety pin shown removed.':'Indexed at '+current+'°. The removable safety pin is also shown. Release buttons preview the linkage after safe support and pin removal.'
 if(manual)$('#status').textContent='Release preview only. Support the deck throughout travel.'
 all('[data-side]').forEach(b=>b.setAttribute('aria-pressed',which===b.dataset.side))
 all('[data-pin]').forEach(b=>{b.setAttribute('aria-pressed',pull===b.dataset.pin);b.disabled=!end})
 const w=c.clientWidth,h=c.clientHeight;renderer.setSize(w,h,false)
 shadow.position.z=rig==='mts'?-602:-358
 const combined=rig==='mts'&&Object.keys(gearParts).length>0&&['all','top','door','pilot'].includes(mode)
 $('#combined').hidden=!combined
 $('#combined').textContent=combined?(gearConflicts.length?'MTS comparison • Known adapter conflicts. Open My MTS for details.':'MTS comparison • Full motion and device clearances unverified.'):''
 $('#mm').value=$('#thick').value+' mm'
 $('#travel').value=$('#gap').value+' mm'
 shadow.visible=mode!=='front'&&rig!=='desk'&&!['wago','mount','frame','rear','wire','pilot'].includes(mode)
 for(let o of items){
    const d=o.userData,sign=d.side==='L'?-1:1,angle=d.side=='L'?la:ra,t=angle*rad,cs=Math.cos(t),sn=Math.sin(t)
    o.visible=visible(d);if(!o.visible)continue
    o.rotation.x=0;o.position.set(0,0,0)
    if(d.role==='equipment'){
      o.position.y=gearParts[d.option]
      const compare=mode!=='equipment'||layer!=='stock'
      o.material.color.set(compare&&gearHot[d.option+'_'+d.name]?0xe56931:'#'+d.color)
    }
    if(d.name==='Desktop_top')o.scale.z=+$('#thick').value/25
    if(['Clamp_screw','Clamp_pad','Handwheel'].includes(d.name))o.position.z=25-(+$('#thick').value)
    if(mode==='wago'&&d.name.startsWith('Panel_'))o.position.y=+$('#gap').value
    if(grip==='center'&&d.tag==='RI3'&&d.name!=='Cover')o.position.set(-344,83,-140)
    else if(moves.includes(d.role))o.rotation.x=t
    if(d.role==='safe')o.visible=angle===0
    if(d.role==='park')o.visible=angle===90
    if(d.role==='index'&&angle>0&&angle<90)o.position.x=-16*sign
    if(manual&&d.side===which){
      if(['safe','park'].includes(d.role))o.visible=false
      if(d.role==='index')o.position.x=-16*sign
      if(d.name==='Release'&&((pull==='seat')===(d.lane==='inner')))o.position.z=-4
    }
    if(d.role==='desk')o.position.y=showDesk?-340:0
    if(d.role==='rod'||d.role==='barrel'){
      const dy=60*cs-20*sn-150,dz=60*sn+20*cs+270,L=Math.hypot(dy,dz),a=Math.atan2(dz,dy)-Math.atan2(290,-90)
      const q=d.role==='rod'?L-Math.hypot(90,290):0
      o.rotation.x=a;o.position.y=150-150*Math.cos(a)-270*Math.sin(a)+dy*q/L;o.position.z=-270-150*Math.sin(a)+270*Math.cos(a)+dz*q/L
    }
    const mt=o.material
    if(d.role==='mts')mt.clippingPlanes=renderer.localClippingEnabled?rightCut:null
    if(mt.emissive){
        mt.emissive.set(0)
        if(d.name==='Flood_strip'){mt.color.set(flood[lit]);if(lit!=='off')mt.emissive.set(flood[lit]).multiplyScalar(.62)}
        if(lit!=='off'&&['panel','control'].includes(d.role))mt.emissive.set(flood[lit]).multiplyScalar(lit==='white'?.017:.083)
        if(mode==='wire'&&['frame','tray'].includes(d.role)){mt.transparent=true;mt.opacity=.18;mt.depthWrite=false}
        else if(mt.transparent){mt.transparent=false;mt.opacity=1;mt.depthWrite=true}
        if(manual&&d.role==='index')mt.emissive.set('#ff8434');if(target&&target===d.tag)mt.emissive.set('#955217').multiplyScalar(.93)
    }
 }
 const width=854+206*Number($('#left').checked)+206*Number($('#right').checked)
 $('#strap').textContent=target?info(target).title.toUpperCase():mode==='rear'?(which==='R'?'RIGHT':'LEFT')+' INDEX   /   '+current+'°':mode==='pilot'?'PILOT   /   LOOK AROUND':width.toLocaleString('en-US')+' mm    /    CONSOLE SPAN'
 if(['mount','wago'].includes(mode)||rig==='desk')$('#strap').textContent=target?info(target).title.toUpperCase():hosts[rig].toUpperCase()+'   /   '+(mode==='wago'?'RI1 · 231':mode==='mount'?'MOUNTS':'FIXED PODS')
 if(mode==='arrange')$('#strap').textContent=target?target+'  /  '+info(target).title:(aircraft==='standard'?'LEFT     ·     PILOT VIEW     ·     RIGHT':starters[aircraft].name.toUpperCase()+'   /   '+(rig==='desk'?'DESK PODS':grip==='center'?'CENTER STICK':'RIGHT STICK'))
 if(mode==='equipment')$('#strap').textContent='MTS    /    '+({stock:'INSTALLED OPTIONS',compare:'SUPPORT COMPARISON',cockpit:'COCKPIT COMPARISON'})[layer]
 if(mode==='mount'&&rig==='mts')$('#strap').textContent='MTS   /   03.2025    ·    '+({base:'BASE FRAME',side:'RIGHT RAIL',nose:'FIXED BRIDGE',mounts:'CUSTOM ADAPTERS'})[mountView]
 if(mode==='front')$('#strap').textContent=target?info(target).title:('FP 0.1   /   '+layouts[layout])
 all('[data-lit]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lit===lit))
 all('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a=='left'?la===90&&!ra:b.dataset.a=='right'?ra===90&&!la:!la&&!ra))
 if(mode==='pilot'){
   pov.aspect=w/h;pov.fov=THREECLAMP((w<h?114:94)/zoom,35,118);pov.updateProjectionMatrix()
   pov.position.set(0,42,586);pov.lookAt(v(Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el)).add(pov.position));activeCam=pov
 }else{
  const L=span/zoom*Math.max(1,w/h*(mode==='arrange'?.66:mode==='front'?.49:mode==='rear'?.7:mode==='top'?.81:mode==='frame'||mode==='wire'?.85:.76))
  camera.left=-L*.5;camera.right=L*.5;camera.top=L*h/w*.5;camera.bottom=-camera.top;camera.updateProjectionMatrix()
  camera.position.set(3400*Math.sin(az)*Math.cos(el),-3400*Math.cos(az)*Math.cos(el),3400*Math.sin(el)).add(focus)
  camera.lookAt(focus);activeCam=camera
 }
 renderer.render(scene,activeCam)
}
function THREECLAMP(a,b,c){return Math.max(b,Math.min(c,a))}
function inspect(k){
 const d=info(k);if(!d)return
 selection=k;$('#chooser').value=k;$('#port').textContent=d.start?d.board+' • D'+d.start+'–'+(d.start+3):'Independent'
 $('#details').textContent=(d.rows?'Rows '+d.first+'–'+(d.first+d.rows-1)+'. ':'')+d.detail
}
function locate(){
 const k=selection,d=info(k)
 if(d.id[1]==='O')$(d.board==='L'?'#left':'#right').checked=true
 if(k==='LI4')$('#aux').checked=true
 selectView(mode==='front'?'front':'all')
 let bb=new T.Box3()
 items.filter(o=>o.userData.tag===k&&!(k==='RI3'&&grip==='center'&&o.userData.name==='Cover')&&o.visible&&o.userData.role!='wire').forEach(o=>bb.expandByObject(o))
 if(bb.isEmpty())return
 target=k;bb.getCenter(focus);span=Math.max(415,bb.getSize(v()).length()*1.8)
 az=0;el=mode==='front'?0:d.rows?1.16:d.id==='F5'||d.id==='X6'||d.id==='X7'?.95:.22
 draw()
}
$('#chooser').innerHTML=data.map(d=>'<option value="'+d.id+'">'+d.id+' / '+d.title+'</option>').join('')
const plan=makePlan(data,catalog)
const planOriginals=items.filter(o=>plan.ids.includes(o.userData.tag)&&o.userData.role==='panel')
const movable=planOriginals.filter(o=>!['Wing','Face','Stud','M3'].includes(o.userData.name))
const datum=b=>[(b.board==='L'?-1:1)*(b.id[1]==='O'?550:344),648.9-(b.first-1+b.rows/2)*9.525]
const miniName=k=>plan.available[k]?.title||plan.available[k]?.name
const entryParam=new URLSearchParams(location.hash.slice(1))
const selectedUnit=entryParam.get('pick')
let previous=[],fitted=[]
const unit=$('#unit'),destBay=$('#destBay'),sidePick=$('#sidePick')
const tagInfo=b=>b.id+' · '+b.rows+' rows · '+b.board+' D'+b.start+'–'+(b.start+3)
function makeOptions(){
 unit.replaceChildren()
 let side=document.createElement('optgroup');side.label='Side controls';unit.append(side)
 for(let id of plan.ids)side.append(new Option(miniName(id),id))
 for(let name of new Set(Object.values(catalog).map(v=>v.group))){
    const g=document.createElement('optgroup');g.label=name+' · reserve space'
    for(let [key,d] of Object.entries(catalog))if(d.group===name)g.append(new Option(key+' · '+d.name,key))
    unit.append(g)
 }
 unit.value=Object.hasOwn(plan.available,selectedUnit)?selectedUnit:'LO4'
 sidePick.value='R'
}
function showPlan(message=''){
 let k=unit.value,src=plan.at(k),dest=destBay.value,d=info(dest)
 if(!d)return
 const active=miniName(k),old=miniName(plan.occupant(dest)),same=src===dest
 $('#assign').disabled=same
 $('#assign').textContent=src?'Swap positions':plan.stock[k]?'Install here':'Reserve bay'
 $('#backOne').disabled=!previous.length
 $('#preview').textContent=(src?active+' is at '+src+'. ':'')+(same?'Already at this position.':src?old+' will move to '+src+'.':old+' will leave this bay. You can restore it from the list.')+' '+tagInfo(d)+' · '+(d.board==='R'?'WAGO 231':'Phoenix')+'.'
 const warn=[]
 if(!src&&plan.stock[k])warn.push('Verify the new face and connector for this position.')
 if(same&&d.fit)warn.push(d.fit)
 if(src&&src[0]!==dest[0])warn.push('Change both panel plugs and remap the inputs.')
 if(src&&info(src).rows!==d.rows)warn.push('Different face lengths. Redesign both inserts.')
 if(!plan.stock[k]&&k==='D01')warn.push('The reference MFD exceeds a single side face. A dedicated bridge is required.')
 if(!plan.stock[k]&&!same)warn.push('Space reservation only. The front study stays unchanged. Check size, power and data separately.')
 if(src&&rig==='desk'&&!deskIds.includes(src))warn.push('The other module moves off the desk.')
 $('#warning').textContent=warn.join(' ')
 $('#planLog').textContent=message
 const srcPlan=starters[aircraft]
 $('#airNote').hidden=aircraft==='standard'||rig==='desk'
 $('#airNote').textContent='Starter • '+srcPlan.note
 const modified=plan.code()!==srcPlan.code||grip!==srcPlan.grip||layout!==srcPlan.layout
 $('#planSummary').textContent=modified?'Customized':aircraft==='standard'?'Standard layout':'Starter layout'
 $('#standard').textContent=aircraft==='standard'?'Reset layout':'Reset starter'
}
function bayList(want,message=''){
 const old=want||destBay.value
 const arr=plan.bays.filter(d=>d.board===sidePick.value&&(rig!=='desk'||deskIds.includes(d.id)))
 destBay.replaceChildren(...arr.map(d=>new Option(d.id+' · '+d.title,d.id)))
 destBay.value=arr.some(d=>d.id===old)?old:arr.find(d=>d.rows===plan.stock[unit.value]?.rows)?.id||arr[0].id
 showPlan(message)
}
function refreshPlan(){
 for(const o of fitted){scene.remove(o);o.geometry.dispose();if(o.userData.transient){o.material.map?.dispose();o.material.dispose()}}
 items=items.filter(o=>!o.userData.temporary);fitted=[]
 for(const o of planOriginals){
    let d=o.userData
    d.retired=plan.occupant(d.tag)!==d.tag&&(movable.includes(o)||(d.name==='Face'&&(d.tag==='RI1'||info(d.tag).status==='Matching size')))
 }
 for(const b of plan.bays){
   let k=b.unit
   $('#chooser').options[data.indexOf(b)].textContent=b.id+' / '+b.title
   if(k===b.id)continue
   const [x,y]=datum(b)
   const dd={tag:b.id,role:'panel',side:b.board,lane:b.id[1]==='O'?'outer':'inner',temporary:true}
   function clone(o,from){
     const [xx,yy]=datum(plan.stock[from]),copy=new T.Mesh(o.geometry.clone().translate(x-xx,y-yy,0),o.material)
     put(copy,{...dd,name:o.userData.name});fitted.push(copy)
   }
   // A same-size transfer moves the original face, including its cutouts.
   // Other sizes remain layout reservations on an uncut blank.
   if(b.status==='Matching size')clone(planOriginals.find(o=>o.userData.tag===k&&o.userData.name==='Face'),k)
   else if(b.id==='RI1')clone(planOriginals.find(o=>o.userData.tag==='RI2'&&o.userData.name==='Face'),'RI2')
   if(b.status&&b.status!=='Matching size'){
     for(const [title,dy] of [[b.name,10],[b.status.toUpperCase(),-10]]){
       plate(title,[x,y+dy,121.5],104,14,'#ffd48e',{...dd,name:'Legend',transient:true})
       fitted.push(items.at(-1))
     }
     continue
   }
   const model=catalog[k]?.model||k
   if(plan.stock[model]){
     for(let o of movable)if(o.userData.tag===model&&o.userData.name!=='Legend')clone(o,model)
   }
   const custom=!!catalog[k]&&!catalog[k].model,y0=custom?y:y+b.rows*4.7625-11
   if(k!=='RI1'||b.rows>=10){
     let lines=custom?[k,miniName(k)]:[catalog[k]?.legend||b.name]
     for(let j=0;j<lines.length;j++){
        plate(lines[j],[x,y0+(custom?(j?-8:10):0),121.4],100,custom?15:13,custom?'#ffd48e':'#ecfff3',{...dd,name:'Legend',transient:true})
        fitted.push(items.at(-1))
     }
   }
   if(b.icon==='radio'){
      plate(['125.00','132.50','245.75'][Number(k[2])-1],[x-20,y-5,124.2],53,14,'#87f7b8',{...dd,name:'Legend',transient:true})
      fitted.push(items.at(-1))
   }
 }
 inspect(selection)
 window.dispatchEvent(new Event('snaplayout'))
}
function applyChange(action,txt){
 remember()
 action();refreshPlan();bayList(destBay.value,txt);reset()
}
function highlightBay(){
 let d=info(destBay.value)
 if(d){if(d.id[1]==='O')$(d.board==='L'?'#left':'#right').checked=true;inspect(d.id);target=d.id;draw()}
}
function updateBays(){
 if(!plan.ids.includes(destBay.value)||rig==='desk'&&!deskIds.includes(destBay.value))bayList(rig==='desk'?'RI1':'RO4')
 else bayList()
 $('#lightsRight').hidden=rig==='desk'
}
unit.onchange=()=>{let k=unit.value,from=plan.at(k);if(from)sidePick.value=from[0]==='L'?'R':'L';bayList(from?sidePick.value+from.slice(1):null);highlightBay()}
sidePick.onchange=()=>{bayList(sidePick.value+destBay.value.slice(1));highlightBay()}
destBay.onchange=()=>{showPlan();highlightBay()}
$('#assign').onclick=()=>{
 let id=destBay.value,k=unit.value
 applyChange(()=>{if(id[1]==='O')$(id[0]==='L'?'#left':'#right').checked=true;plan.swap(k,id)},miniName(k)+' → '+id+'. Check the updated wiring list.')
 highlightBay()
}
$('#lightsRight').onclick=()=>{
 unit.value='LO4';sidePick.value='R';$('#left').checked=$('#right').checked=true
 applyChange(()=>{plan.swap('LO4','RO4');plan.swap('LO5','RO5')},'Interior and exterior lights → RO4 / RO5. Check plugs and bindings on both sides.')
 destBay.value='RO4';highlightBay()
}
function choice(k){return Object.hasOwn(starters,k)?k:'standard'}
function profile(){
 return {aircraft,gear:gearCode,code:plan.code(),layout,grip,rig,mm:$('#thick').value,lit,
   kit:['left','right','aux'].map(k=>$('#'+k).checked)}
}
function remember(){previous.push({...profile(),name:$('#planName').value});if(previous.length>40)previous.shift()}
function applyProfile(a){
 if(!plan.decode(a.code))return showPlan('Could not read those assignments. Your layout was kept.')
 aircraft=choice(a.aircraft);$('#aircraft').value=aircraft
 rig=Object.hasOwn(hosts,a.rig)?a.rig:rig
 $('#thick').value=a.mm||25
 lit=Object.hasOwn(flood,a.lit)?a.lit:'white'
 equipmentRead(a.gear)
 changeGrip(a.grip)
 setLayout(a.layout)
 $('#planName').value=a.name||''
 refreshPlan()
 selectView('arrange')
 ;['left','right','aux'].forEach((k,i)=>$('#'+k).checked=a.kit?.[i]??true)
 bayList(null,a.name?'Loaded '+a.name:'Starting layout restored. Use Undo to return.')
 draw()
}
function loadStarter(key){
 remember()
 const s=starters[choice(key)]
 unit.value='LO4';sidePick.value='R'
 applyProfile({gear:gearCode,aircraft:key,layout:s.layout,code:s.code,grip:s.grip,mm:$('#thick').value,kit:[true,true,key==='standard']})
}
$('#aircraft').onchange=e=>loadStarter(e.target.value)
$('#grip').onchange=e=>{
 remember();changeGrip(e.target.value);showPlan();reset();window.dispatchEvent(new Event('snaplayout'))
}
$('#backOne').onclick=()=>{if(previous.length)applyProfile(previous.pop())}
$('#standard').onclick=()=>loadStarter(aircraft)

const localKey='SnapPanel.R37.profiles'
function profiles(){try{const a=JSON.parse(localStorage.getItem(localKey)||'[]');return Array.isArray(a)?a.filter(i=>i&&typeof i.name==='string'&&typeof i.code==='string'):[]}catch{return []}}
function fillProfiles(){const a=profiles();$('#profiles').replaceChildren(...a.map((item,i)=>new Option(item.name,String(i))));$('#updatePlan').disabled=$('#profiles').disabled=$('#usePlan').disabled=$('#forgetPlan').disabled=!a.length}
$('#savePlan').onclick=()=>{
 const label=$('#planName').value.trim()
 if(!label)return showPlan('Name the setup first.')
 let a=profiles()
 if(a.some(i=>i.name===label))return showPlan('Name already used. Choose another name or remove the saved copy first.')
 a.push({name:label,...profile()})
 try{localStorage.setItem(localKey,JSON.stringify(a));fillProfiles();$('#profiles').value=String(a.length-1);showPlan('Saved in this browser. Use Copy view link to share.')}catch{showPlan('Storage is unavailable. Use Copy view link.')}
}
$('#forgetPlan').onclick=()=>{
 let a=profiles(),i=Number($('#profiles').value)
 if(a[i]&&confirm('Remove '+a[i].name+' from this browser?')){
 try{a.splice(i,1);localStorage.setItem(localKey,JSON.stringify(a));fillProfiles();showPlan('Removed saved copy.')}catch{showPlan('Storage unavailable.')}
 }
}
$('#usePlan').onclick=()=>{
 const a=profiles()[Number($('#profiles').value)]
 if(a&&Object.hasOwn(hosts,a.rig)){remember();applyProfile(a)}
}
$('#updatePlan').onclick=()=>{
 const a=profiles(),i=Number($('#profiles').value),name=a[i]?.name
 if(!name||!confirm('Replace the saved setup “'+name+'” with the current cockpit?'))return
 a[i]={...profile(),name}
 try{localStorage.setItem(localKey,JSON.stringify(a));$('#planName').value=name;showPlan('Updated '+name)}catch{showPlan('Storage unavailable.')}
}
$('#wireCSV').onclick=()=>{
 let rows=[['Bay','Module','Rows','Input board','Reserved block','Connector','Fit review']]
 for(let b of plan.bays)if(rig!=='desk'||deskIds.includes(b.id))rows.push([b.id,b.title,b.rows,b.board,'D'+b.start+'-D'+(b.start+3),b.board==='R'?'WAGO 231':'Phoenix IMC / MC',b.fit||'Check actual hardware'])
 let text=rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv'}));a.download='SnapPanel-'+rig+'-side-plan.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function loadPlan(){
 makeOptions();fillProfiles()
 const q=new URLSearchParams(location.search)
 const hash=new URLSearchParams(location.hash.slice(1))
 aircraft=choice(q.get('aircraft'))
 const starter=starters[aircraft]
 $('#aircraft').value=aircraft
 $('#aux').checked=aircraft==='standard'||q.get('aux')==='1'
 changeGrip(hash.get('grip')||q.get('grip')||starter.grip)
 setLayout(hash.get('panel')||q.get('panel')||starter.layout)
 fitMode(hash.get('fit'))
 const wanted=hash.get('view')==='equipment'
 equipmentRead(q.get('gear')??(wanted?readStored()||sampleKit:''))
 if(wanted&&!gearCode)equipmentRead(sampleKit)
 layer=['compare','cockpit'].includes(hash.get('layer'))?hash.get('layer'):'stock'
 seatOn=hash.get('seat')!=='0'
 const raw=hash.get('plan')??q.get('plan')
 const valid=plan.decode(raw??starter.code)
 if(!raw&&hash.get('lights')==='right'){plan.swap('LO4','RO4');plan.swap('LO5','RO5')}
 refreshPlan();bayList(hash.get('bay')||'RO4',valid?'':'Invalid plan. Standard positions shown.')
}

all('[data-rig]').forEach(b=>b.onclick=()=>{
 rig=b.dataset.rig
 if(rig==='mts'&&!gearCode)equipmentRead(readStored())
 if(location.protocol.startsWith('http')){
   const u=new URL(location.href)
   u.search=new URLSearchParams({rig,aircraft,grip,panel:layout,plan:plan.code()||plan.ids.join('.')})
   if(gearCode)u.searchParams.set('gear',gearCode)
   u.hash='';history.replaceState(null,'',u)
 }
 selectView(mode)
 window.dispatchEvent(new Event('snaplayout'))
})
$('#layout').onchange=e=>{remember();setLayout(e.target.value);reset();window.dispatchEvent(new Event('snaplayout'))}
$('#thick').oninput=draw
$('#gap').oninput=()=>{target=null;draw()}
$('#inPlace').onclick=()=>{selectView('wire');focus=v(366,540,60);span=443;draw()}
$('#chooser').onchange=e=>inspect(e.target.value)
$('#locate').onclick=locate
all('[data-v]').forEach(b=>b.onclick=()=>selectView(b.dataset.v))
all('[data-lit]').forEach(b=>b.onclick=()=>{lit=b.dataset.lit;draw()})
all('[data-side]').forEach(b=>b.onclick=()=>{which=b.dataset.side;selectView('rear')})
 all('[data-pin]').forEach(b=>b.onclick=()=>{pull=b.dataset.pin;draw()})
function stow(){pull='closed';if(mode==='rear'&&(+$('#L').value>0||+$('#R').value>0)){let want=+$('#L').value>0&&+$('#R').value===0?'L':+$('#R').value>0&&+$('#L').value===0?'R':which;if(want!==which){which=want;reset()}}if(+$('#L').value||+$('#R').value)$('#desk').checked=false;if(target)reset();draw()}
for(let s of ['#L','#R'])$(s).oninput=stow
all('[data-a]').forEach(b=>b.onclick=()=>{$('#L').value=b.dataset.a==='left'?90:0;$('#R').value=b.dataset.a==='right'?90:0;stow()})
for(let s of ['#left','#right','#aux'])$(s).onchange=()=>{if(target)reset();draw();window.dispatchEvent(new Event('snaplayout'))}
$('#desk').onchange=()=>{if($('#desk').checked){$('#L').value=$('#R').value=0;if(['wire','frame','rear','door'].includes(mode))selectView('all')}draw()}
$('#reset').onclick=reset;$('#whole').onclick=()=>selectView('all')
function mag(q){zoom=THREECLAMP(zoom*q,mode==='pilot'?.8:.42,mode==='pilot'?2.3:5);draw()}
$('#plus').onclick=()=>mag(1.22);$('#minus').onclick=()=>mag(1/1.22)
c.onwheel=e=>{e.preventDefault();mag(Math.exp(-e.deltaY*.0013))}
let drag=null
c.onpointerdown=e=>{drag=[e.clientX,e.clientY,az,el];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];az=drag[2]-dx*.006;el=THREECLAMP(drag[3]+dy*.006,mode==='pilot'?-1.53:-1.4,mode==='pilot'?.55:1.5707);draw()}
c.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4){
 let r=c.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*(e.clientX-r.x)/r.width-1,1-2*(e.clientY-r.y)/r.height),activeCam)
 let hit=ray.intersectObjects(items.filter(o=>o.visible&&o.userData.tag),false)[0]
 if(hit&&mode==='arrange'&&plan.ids.includes(hit.object.userData.tag)){
   const k=hit.object.userData.tag;sidePick.value=k[0];bayList(k);highlightBay()
 }else if(hit&&mode!=='wago'&&mode!=='arrange'){inspect(hit.object.userData.tag);target=selection;draw()}
}drag=null}
c.onpointercancel=()=>drag=null
loadPlan()

inspect(selection);const entry=new URLSearchParams(location.hash.slice(1)).get('view');selectView(Object.hasOwn(views,entry)?entry:'all');window.onresize=draw
