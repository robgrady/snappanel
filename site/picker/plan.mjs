import {fresh,make,structure,vendors,routes} from '../frame/plan.mjs'
import spec from '../frame/spec.json'
import {initial,pack,banks,templates} from '../screen/geometry.mjs'
import {consolePlan} from './console.mjs'
import {replicaPlan} from './replica.mjs'
import {scopes} from './scenarios.mjs'

export const rigs={desk:'Desk clamps',mts:'MONSTERTECH MTS',simfab:'SimFab',diy:'DIY frame'}
export const hardware={left:'Left HOTAS mount',right:'Right HOTAS mount',desk:'MTS desk',crossbar:'Crossbar monitor',bridge:'FP 0.1 bridge',e2:'E2 entry frame'}
export const goals={single:'Just this build',grow:'Modular cockpit',replica:'1:1 replica'}
export const seat2={f4e:'WSO',f14b:'RIO',f14bu:'RIO'}
export const modes={fit:'Unpowered fit sample',working:'Working controls',vendor:'Compare bought hardware'}
export const profiles={'4040':'4040 · 40 mm','1515':'15 series · 38.1 mm','3030':'3030 · 30 mm','2020':'2020 · 20 mm'}
export const sides={L:'Left',R:'Right',F:'Front'}
export const isSide=p=>/^(Left|Right) console$/.test(p.area)
export const at=p=>isSide(p)?p.area[0]:'F'
export const station=p=>p.station||(p.id.startsWith('bay-')?p.id.slice(4):'')
export const hasRig=s=>['console','front','pit'].includes(s.scope)
export const screen=s=>['front','pit'].includes(s.scope)&&s.front==='screen'
export const combined=s=>s.scope==='pit'&&s.crew!=='solo'&&seat2[s.air]
export const seats=s=>combined(s)?['Pilot',seat2[s.air]]:[s.seat]
export const real=s=>s.goal==='replica'
export function validFor(s,p){
 if(!seats(s).includes(p.seat))return false
 if(s.air==='f4e'&&['DMAS','DSCG'].includes(p.variant)&&p.variant!==s.variant.toUpperCase())return false
 if(s.scope==='part')return !!p.k
 if(s.scope==='front')return !isSide(p)
 if(s.scope==='console')return isSide(p)
 return true
}
export function setup(input={}){
 const s={scope:'panel',air:'f4e',seat:'Pilot',rig:'desk',goal:'single',picks:[],places:{},part:'',mode:'fit',crew:'solo',variant:'dscg',
  side:'both',grip:'center',entry:'L',gear:[],front:'instruments',diagonal:'27',ratio:'16:9',w:'',h:'',d:'',profile:'4040',
  device:'',route:'primary',layout:'bare',bed:'',stage:'fire',tools:[],reference:'',owned:'',name:'',notes:'',...input}
 if(s.scope==='replica')s.goal='replica'
 if(s.scope==='pit'&&!input.goal)s.goal='grow'
 if(s.scope==='front'&&!input.front)s.front='screen'
 if(s.scope==='part'&&!input.air)s.air='f4e'
 return s
}
export function partOf(s,k){return s.scope==='part'?k?.parts.find(r=>r[1]===s.part):null}
export function kitLink(s,p,k){
 const part=partOf(s,k)
 return '../bench/'+(s.air==='f14b'?'?variant=B':s.air==='f14bu'?'?variant=BU':'')+'#'+p.k+(part?'~'+encodeURIComponent(part[1]):'')
}
export const airLink=(s,id)=>'../aircraft/'+(s.rig==='diy'||!hasRig(s)?'':'?rig='+s.rig)+'#'+s.air+(id?'/'+id:'')
function display(s,out){
 const {holds,steps,links}=out
 const monitor={...initial(),...banks(s.layout),diagonal:+s.diagonal,ratio:s.ratio,caseW:s.w?+s.w:null,caseH:s.h?+s.h:null,depth:s.d?+s.d:44}
 out.details.push((s.diagonal||'?')+'″ · '+s.ratio+' · '+templates[s.layout][0]+' · '+profiles[s.profile])
 const known=s.w&&s.h&&s.d
 out.details.push('Case W × H × D in mm · '+[s.w,s.h,s.d].map(v=>v||'?').join(' × '))
 if(!known)steps.push('Measure the outer case width, height and depth in mm. Empty fields mean unknown. The monitor planner uses an estimated outline or 44 mm example depth for missing data.')
 if(s.device){
  out.details.push(vendors[s.device][0]+' pair · '+routes[s.route])
  steps.push('Measure both devices with brackets, aperture, hole pitch and rear plugs. Test USB and screen alignment before designing a carrier.')
 }
 let url
 try{url='../screen/#plan='+pack(monitor)}
 catch(e){holds.push('Monitor dimensions · '+e.message);out.next='Correct the monitor measurements before laying out the frame.';return}
 links.push(['Open monitor planner',url])
 steps.push('Check the '+templates[s.layout][0].toLowerCase()+' layout. The monitor planner receives the screen and template only. Add exact devices and compare eye height with your sight line.')
 if(+s.diagonal!==27||s.ratio!=='16:9'||s.rig==='diy'){
  steps.push('A custom surround needs its own support design. The F27 frame assumes a 27″ 16:9 screen and a listed host.')
  return
 }
 if(s.rig==='simfab'){
  if(s.gear.some(g=>['bridge','e2'].includes(g))){
   holds.push('F27-A requires bare R3.7 SimFab side tubes. The FP 0.1 bridge occupies the mounting area and E2 removes the tubes.')
   out.next='Resolve the SimFab support conflict before choosing a frame.'
   return
  }
  steps.push('Check for bare R3.7 tubes, 32 mm square at 880 mm pitch. Carry the monitor on an independent stand.')
 }
 if(s.rig==='desk')steps.push('Check both clamp seats, desk apron and independent monitor stand. Measure the desktop thickness before choosing clamps.')
 if(s.rig==='mts')steps.push('Measure the MTS desk towers and crossbars at full travel. The F27 example assumes both towers and a monitor plate.')
 const frame={...fresh(),host:s.rig==='simfab'?'sf':s.rig,profile:s.profile}
 if(known)Object.assign(frame,{w:+s.w,h:+s.h,d:+s.d})
 if(s.device)for(const slot of ['L1','R1'])frame.items[slot]={...make(s.device),route:s.route}
 try{
  if(!known&&(s.w||s.h||s.d))throw Error('Complete all three case measurements before transferring to F27.')
  const g=structure(frame,spec)
  if(!known)steps.push('F27 preview uses an example 616 × 362 × 44 mm case. Replace it before judging clearance.')
  holds.push(...g.issues)
  if(s.profile!=='4040')holds.push('Recheck brackets, slots and fasteners for this extrusion. The 4040 fittings are a reference only.')
  links.push([known?'Review F27 in 3D':'Preview example F27', '../frame/?host='+frame.host+'#p='+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(frame))))])
 }catch(e){holds.push('F27 · '+e.message)}
 out.credit='Stewmanji is a key contributor to the monitor surround concept.'
}
function host(s,plane,items,out){
 const {details,steps,links,holds}=out
 const rig=s.rig,usable=rig==='mts'||rig==='simfab',sf=rig==='simfab'?'sf':'mts'
 const gear=s.gear.filter(g=>rig==='mts'?['left','right','desk','crossbar'].includes(g):rig==='simfab'?['bridge','e2'].includes(g):false)
 details.push([rigs[rig],...gear.map(k=>hardware[k])].join(' · '))
 if(rig==='mts'&&gear.length){
  const code=Number(gear.includes('left'))+''+Number(gear.includes('right'))+(gear.includes('desk')?'u':'n')+(gear.includes('crossbar')?'11':'00')
  links.push(['Inspect MTS equipment','../?rig=mts&gear='+code+'#view=equipment'])
  steps.push('Check the March 2025 MTS base against your revision. Verify the desk version, mount heights and slide travel. The equipment view starts with example distances.')
 }
 if(!usable&&s.scope==='pit')holds.push(rig==='desk'?'The four-bay desk review cannot validate a complete pit. Plan separate supports before expanding.':'A DIY frame needs its own mounting and access review. No matching assembled rig model is available.')
 if(s.scope!=='front'){
  details.push((s.grip==='right'?'Right sidestick':'Center stick')+' · '+sides[s.entry]+' entry')
  if(s.grip==='right'&&items.some(i=>i.side==='R'))steps.push('Reserve full sidestick sweep and forearm space before placing right-side controls.')
  if(items.some(i=>i.side==='L'))steps.push('Reserve the throttle envelope. Check both stops and hand travel before fixing a left rail.')
  if(usable){
   holds.push('E1/E2 entry studies conflict with installed trays. Keep the lift study separate from the integrated R3.7 cockpit.')
   links.push(['Study '+sides[s.entry].toLowerCase()+' entry','../entry/?rig='+sf+'&side='+s.entry])
  }
  for(const seat of seats(s)){
   const sideItems=items.filter(i=>i.seat===seat&&isSide(i))
   if(sideItems.length||s.scope==='console'){
    const plan=consolePlan({...s,seat,side:s.scope==='pit'?'both':s.side,items:sideItems})
    steps.push(seat+' · '+plan.note)
    links.push([seat+' console planner',plan.href])
   }
  }
 }
 if(s.scope==='pit'&&usable){
  for(const seat of seats(s)){
   const view=seat==='Pilot'?plane.views[0]:plane.views.find(v=>v[0].startsWith(seat))
   if(view)links.push([seat+' · 3D reference',view[1].replace('rig=HOST','rig='+sf).replace('rig=RIG','rig='+rig).replace('seat='+seat.toLowerCase(),'seat='+seat.toLowerCase()+'&variant='+s.variant)])
  }
  steps.push('The assembled views show reference layouts. Dry-fit your selected modules one bay at a time, then verify seated reach, visibility, service access and exit.')
 }
 if(combined(s)){
  steps.push('Keep a separate harness, controller, display and DCS binding list for each seat. Test independently before a shared session.')
  if(s.crew==='tandem'){
   if(s.air==='f4e'&&usable){
    links.push(['PH-03 tandem study','../tandem/?rig='+sf+'&view=join&variant='+s.variant])
    holds.push(rig==='mts'?'PH-03 MTS study · 1850 mm pitch. Verify the compact desks and 115 mm monitor rise at both stations.':'PH-03 SimFab study · 1400 mm pitch. The 4 mm clamp-head gap leaves no installed bolt insertion path. Resolve assembly access first.')
   }else holds.push('No matching physical join study for this pair. Plan two independent stations until the dock and exits are reviewed.')
  }
 }
 if(screen(s))display(s,out)
}
export function makePlan(s,plane,kits){
 const items=real(s)?[]:s.picks.map(id=>plane.items.find(p=>p.id===id)).filter(p=>p&&validFor(s,p)).map(p=>({...p,side:isSide(p)?(s.scope==='console'&&s.side!=='both'?s.side:s.places[p.id]||at(p)):'F'}))
 const details=[plane.name+' · '+seats(s).join(' + ')+(s.air==='f4e'&&!real(s)?' · '+s.variant.toUpperCase():'')]
 const out={items,details,title:scopes[s.scope][0],next:'Choose a module to see its kit and build checks.',steps:[],holds:[],links:[],credit:''}
 const {holds,steps,links}=out
 if(real(s))return {...out,...replicaPlan(s),details:[plane.name+' · '+s.seat, s.air==='fa18c'?'OpenHornet hardware v0.3.0':s.reference||'Reference needed']}
 if(s.air==='f4e'&&s.variant==='dmas')holds.push('DMAS is provisional. Confirm each location and drawing before reusing DSCG parts.')
 if(s.air==='f4n')steps.push('Only the naval ACLS adaptation is listed. The mixed cockpit includes F-4E equipment.')
 if(s.scope!=='part')details.push(modes[s.mode])
 if(s.scope==='console')details.push(s.side==='both'?'Both consoles':sides[s.side]+' console')
 if(combined(s))details.push(s.crew==='tandem'?'Connected stations':'Separate rigs')
 if(s.bed){
  if(+s.bed<=0||+s.bed>4000)holds.push('Check the usable print area in mm.')
  else details.push('Usable print bed · '+s.bed+' mm square')
 }
 if(s.scope==='pit')out.next='Mark seat and pedal positions. Mock up both consoles and the front, then try the exit with all owned equipment in place.'
 if(s.scope==='console')out.next='Reserve control travel, then check one unpowered bay with its neighbors installed.'
 if(screen(s))out.next='Measure the monitor housing and its connectors. Compare the viewing area with your seated eye position.'
 if(items.length&&['part','panel'].includes(s.scope)){
  const p=items[0],k=kits[p.k],r=partOf(s,k)
  out.next=r?'Confirm '+k.batch+' / '+p.k+' · '+k.rev+' and the mating part before printing '+r[1]+'.':s.scope==='part'?'Choose a print file and confirm the parent kit revision.':isSide(p)?'Start with SP-Stud-Check. Measure the printed wing against your stud before printing a full face.':'Check a full-size paper template against the opening, neighboring controls and rear clearance.'
 }
 if(!items.length&&!screen(s))links.push(['Browse aircraft',airLink(s)])
 if(s.scope==='pit'&&items.length){
  const count=items.filter(p=>p.starter).length
  if(count)steps.push(count+' pilot starter positions selected. These layouts simplify aircraft controls. Verify the exact variant and any alternate positions before fabrication.')
 }
 const occupied=new Map()
 let stop=false
 for(const p of items){
  const k=kits[p.k],slot=station(p)
  if(slot){
   const key=p.seat+'/'+slot
   if(occupied.has(key)){holds.push(p.seat+' · '+slot+' has two candidates, '+occupied.get(key)+' and '+p.code+'. Choose one or validate a different mounting position.');stop=true}
   occupied.set(key,p.code)
  }
  if(p.side!==at(p))steps.push(p.code+' moves from '+sides[at(p)]+' to '+sides[p.side]+'. Recheck reach, cable length and mounting pattern.')
  if(!k&&items.length===1&&['part','panel'].includes(s.scope))out.next='Review the aircraft source and available files. No current B1 or B2 kit is linked to this choice.'
  if(/^LI[12]$/.test(slot)){
   holds.push('LI1 / LI2 · Stop the original 06 tray. Try SP8-Q first and SP8-A only as a disconnected paired trial.')
   if(!links.some(l=>l[1]==='../hardware/#short'))links.push(['Short tray correction','../hardware/#short'])
   stop=true
  }
  if(!k)continue
  if(k.hold){holds.push(p.code+' · Stop printing and ordering. '+k.hold);stop=true;continue}
  if(k.limit&&!/^LI[12]$/.test(slot)){holds.push(p.code+' · '+k.limit);stop=true}
  const rows=s.scope==='part'?[partOf(s,k)].filter(Boolean):k.parts.filter(r=>!r[5])
  if(+s.bed>0){
   const large=rows.find(r=>!r[5]&&r[3].split('×').slice(0,2).some(d=>parseFloat(d)>+s.bed))
   if(large){holds.push(p.code+' · '+large[1]+' measures '+large[3]+'. Check orientation or use a larger printer before printing.');stop=true}
  }
  if(p.k==='rio-ptid')steps.push('Use the B2 PTID with 20 main keys. The 253 × 253 mm face needs a bed check. The three auxiliary buttons belong to rio-ptidaux.')
  if(p.k==='FP-30')steps.push('Check the Waltham pilot clock. WS-09 combines the WSO clock and accelerometer.')
  if(s.scope==='part'||(k.limit&&p.k!=='modules-VP-04'))continue
  if(p.k==='modules-VP-04'||p.k==='pilot-HG-02'){
   const vp=p.k==='modules-VP-04'
   steps.push(vp?'VP-04 · LO4, 12 rows. Test the supported face only. Skip 06 tray installation. The printed toggle is a static substitute.':'HG-02 · RO5, 12 rows. Trial D8-A, D8-B and A6 in one SP12-Tray. Check the three latches and cable bends.')
   links.push([vp?'VP-04 · 44 steps':'HG-02 · 83 steps',vp?'../build/':'../build/HG-02.html'])
  }
 }
 if(items.some(p=>!p.k))steps.push('Some selections have no B1 or B2 kit here. Check the aircraft library for source-specific files.')
 if(s.scope!=='part'){
  if(items.some(isSide))links.push(['Stud and wing trials','../hardware/'])
  if(s.mode==='working')steps.push('Use real actuators for working inputs. Check each pad, controller channel and indication separately. For wired SnapPanel modules, review the soldered SP24-A board and keyed WAGO 231 plugs before bench testing.')
  if(s.mode==='vendor'){
   steps.push('Compare the exact product revision, mounting holes, plug clearance, export support and simulator bindings. Keep owned equipment off the shopping list.')
   if(items.some(p=>p.k==='pilot-HG-A4'))steps.push('Evaluate a WINCTRL CDU as a separate candidate. Check page controls and display export. No drop-in fit has been established.')
  }
  if(hasRig(s))host(s,plane,items,out)
 }
 if(stop)out.next='Resolve the flagged restriction before proceeding with the affected parts.'
 if(s.scope==='part'&&items.length&&!stop&&s.part)links.unshift(['Inspect this STL',kitLink(s,items[0],kits[items[0].k])])
 if(s.scope==='panel'&&items.length&&!stop)links.push(['Open module',airLink(s,items[0].id)])
 if(stop)links.unshift(['Review restrictions','../quality/#'+(items.find(p=>kits[p.k]?.hold||kits[p.k]?.limit)?.k||'')])
 if(s.goal==='grow')steps.push('After the first fit, document the connector, host and seat. Reuse the tested interface on the next bay and repeat the checks on the other side.')
 out.holds=[...new Set(holds)]
 return out
}
