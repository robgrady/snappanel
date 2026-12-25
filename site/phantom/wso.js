import {rearPart} from './wso-parts.js'
// SnapPanel rear station. All lengths in mm. Graphics are static review artwork.
export function rearStation({T,data,promises,deck,packs,box,bar,disc,ring,flat,texture,bolt,dial,scope,black,gun,steel,rubber,metal,$}){
 const group=p=>{const g=new T.Group();p.add(g);return g}

 const inserts=new Map(data.rearKit.panels.map(p=>[p.key,p]))
 const swaps=[]
 function install(parent,key,x,y,z){
  const p=inserts.get('WS-'+key)
  const {root}=rearPart(p,promises)
  parent.add(root);root.position.set(x+p.w/2,y-p.h/2,z)
  if(['DSCG','DMAS'].includes(p.variant))swaps.push([root,p.variant==='DMAS'])
 }
 for(const [i,id,x,y] of data.rearKit.layout){
  const [,left,top]=data.wso[i]
  install(packs[i],id.slice(3),left+x,top-y,3)
 }
 for(const s of [-1,1]){
  box(deck,517*s,-42,35,14,179,18,gun,6)
  bar(deck,[517*s,47,37],[517*s,8,91],9,black)
  bar(deck,[517*s,-122,37],[517*s,-84,91],9,black)
  bar(deck,[517*s,-84,91],[517*s,8,91],13,rubber)
 }
 for(const s of [-1,1]){
  box(deck,101*s,-265,22,10,310,84,gun)
  box(deck,102*s,-106,24,16,12,85,steel)
 }
 box(deck,0,-111,24,195,9,81,rubber)
 // Back rails tie the stepped upper cases to the beam returns.
 box(deck,-4,51,-63,794,14,16,gun)
 for(const x of [-134,134,-391,391]){
  box(deck,x,-28,-63,13,165,16,gun)
  box(deck,x,51,-37,12,12,36,steel)
 }
 for(const x of [-510,510]){
  box(deck,x,-26,-50,12,167,14,gun)
  box(deck,x,-26,-29,9,165,28,steel)
 }
 box(deck,0,324,-37,28,10,36,steel)
 // Upper arch, mirrors, standby compass and protective instrument edges
 for(const s of [-1,1]){
  bar(deck,[s*496,46,-47],[s*496,289,-47],15,gun)
  bar(deck,[s*496,289,-47],[s*366,461,-47],15,gun)
  bar(deck,[s*366,461,-47],[0,487,-47],15,gun)
  const mirror=group(deck);mirror.position.set(396*s,371,-26);mirror.rotation.z=s*.63
  box(mirror,0,0,0,82,152,15,black,7)
  box(mirror,0,0,8,71,141,3,0x6c8791,1)
 }
 for(const [x,y,w] of [[0,340,287],[267,204,262],[-216,156,153],[-404,57,216],[455,57,117]]){
  box(deck,x,y,-24,w,15,110,rubber,7)
 }
 box(deck,0,193,-68,68,289,22,gun)
 box(deck,0,390,-48,25,164,23,gun)
 box(deck,0,394,0,117,70,94,black,8)

 install(deck,'bow',-57.5,429,50)
 install(deck,'index',-367.5,206,14)
 install(deck,'command',-231,380,-9)
 install(deck,'07D',-40,-431,68)
 bar(deck,[-350,55,-13],[-350,170,-13],8,gun)
 bar(deck,[-197,390,-43],[-197,471,-43],10,gun)
 // Centre stick on a seat-side support, separate from the right antenna hand control.
 box(deck,0,-666,216,112,50,168,gun,8)
 const stick=group(deck)
 bar(stick,[0,-646,163],[0,-480,164],20,black)
 bar(stick,[0,-480,164],[0,-410,205],16,gun)
 box(stick,0,-377,205,43,100,49,black,12)
 box(stick,0,-323,205,64,49,60,rubber,10)
 disc(stick,-13,-318,238,10,9,0xa63822);disc(stick,12,-325,238,9,8,steel)
 // Convert world side rail positions to the local vertical deck frame.
 const sides=group(deck);sides.rotation.x=-Math.PI/2;sides.position.set(0,-432,630)
 const leftDeck=group(sides),rightDeck=group(sides),hand=group(sides)

 function rail(parent,x,ids,capacity){
  let y=541
  for(const id of ids){
   install(parent,id,x-73,y,124)
   if(id==='R4')install(parent,'keyer',x-73,y,124)
   y-=inserts.get('WS-'+id).rows*9.525
  }
  if(541-y>capacity*9.525+.01)throw Error('Check WSO rail capacity')
 }
 rail(leftDeck,-550,['L2','L3','L5','L6','L7'],72)
 rail(leftDeck,-368,['L1','L4'],16)
 rail(rightDeck,550,['R3','R4','R5','R6','R8'],72)
 rail(rightDeck,368,['R1','R2'],20)
 const ahc=group(hand);ahc.position.set(368,160,121)
 disc(ahc,0,0,7,42,14,black);disc(ahc,0,0,18,29,11,gun)
 bar(ahc,[0,0,20],[0,-16,102],15,black)
 box(ahc,0,-20,115,49,48,53,rubber,9)
 disc(ahc,0,-21,143,10,6,steel)
 box(ahc,-25,-18,112,7,24,17,0xb44631,3)
 const cams={
  pilot:[[0,-90,709],[0,610,432],1420,1240],
  sight:[[0,38,354],[0,550,181],464,441],
  nav:[[610,-17,715],[504,174,133],490,558],
  left:[[-417,-230,925],[-451,210,124],654,855],
  right:[[417,-230,925],[451,210,124],654,855],
  service:[[800,-729,789],[0,613,425],1600,1120]
 }
 $('code').textContent='SNAPPANEL   /   PH–02';document.title=$('station').textContent='F-4E · WSO station'
 $('left').hidden=$('right').hidden=false
 $('pilot').textContent='WSO';$('sight').textContent='Scope';$('nav').textContent='Keyer'
 $('crewNotes').innerHTML='<h2>F-4E rear station</h2><p>Use WSO for the seated view, Scope for a lean-in inspection and Left or Right for each console. Keyer compares the right console across variants. The pilot and WSO are separate simulator configurations on the same host.</p><p>Geometry follows the <a href="https://f4.manuals.heatblur.se/cockpit/wso/overview.html">Heatblur WSO reference</a> with SnapPanel spacing. DMAS substitutes an illustrative keyer and data display. Confirm layout, switch legends and fit against a specific airframe.</p><p>Isolate power, support the cluster and unplug its harness before withdrawal. Remove the centre stick before pulling 07. The viewer hides it for this step. Check scope hood and stick clearance first. The pull animation is illustrative.</p>'
 function change(v){
  for(const [g,late] of swaps)g.visible=late===v
  $('cluster').options[2].text=v?'03  Engine and DMAS display':'03  Engine and navigation'
  $('nav').textContent=v?'Keyer':'Cursor'
 }
 function update(v,host,d){
  $('adjust').hidden=v!=='pilot';$('reading').textContent=''
  $('caption').innerHTML='<small>F-4E   /   WSO   /   '+(host==='mts'?'MTS':'SIMFAB')+'</small><br>'+(d?'DMAS':'DSCG')+' · '+$(v).textContent
  $('note').textContent=({pilot:'Rear seat · Check the lower scope over the centre stick. '+(host==='sf'?'SimFab shown without display.':'Small desk assumed. Compare monitor heights.'),left:'Left · Radar controls, throttle, communications and countermeasures.',right:'Right · Antenna hand control and '+(d?'proposed ARN-101 keyer.':'navigation, cursor and WRCS controls.'),sight:'Lean-in view · Check the lower display through the hood. The centre stick needs a full travel check.',nav:d?'ARN-101 keyer study · Key order and location need confirmation.':'WRCS and cursor panel · Select DMAS to compare the proposed keyer.',wide:'One rear station on the shared frame. Side decks use simulator spacing.',rear:'The continuous beam supports the rear instrument frame. Check post offsets on your host.',service:'Choose a cassette to preview the withdrawal direction. Verify hand, stick and cable clearance.'})[v]
 }
 return {cams,change,update,stick,moving:{liftL:leftDeck,liftR:rightDeck,hotR:hand}}
}
