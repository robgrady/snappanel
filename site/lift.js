// Retrofit solids are in the hinge frame. C denotes world coordinates.
// R3.7 panel + connector and display meshes are shared with the layout editor.
const liftView=k=>k==='retrofit'||k==='direct'
const isDetail=k=>['paths','attach','tower'].includes(k)
let look38='rig'
const views38={
 compact:[-37,27,2550,[0,468,16]],
 paths:[-43,29,2640,[0,455,-140]],
 attach:[116,36,810,[492,-39,-436]],
 tower:[129,17,1660,[352,706,-144]],
 rig:[-38,29,2930,[0,498,-40]],
 eye:[0,-29,1400,[0,0,0]],
 entry:[85,10,2390,[0,429,5]],
 pivot:[135,14,720,[665,-82,-266]],
 front:[-14,9,1610,[0,745,305]]
}
function retrofitSelect(key){
 const direct=key==='direct'
 $('#retrofit').hidden=!liftView(key)
 $('#directLooks').hidden=$('#resources39').hidden=!direct
 $('#resources38').hidden=$('#toDirect').hidden=direct
 $('#compareText').textContent=direct?'R3.8 platform version':'R3.9 frame version'
 $('#pull39').checked=false
 look38='rig'
 if(!liftView(key))return
 if(rig==='mts'){
   if(!gearCode)equipmentRead(readStored()||'11u11')
   loadEquipment()
 }
 $('#chooseDesk').hidden=rig!=='mts'
 $('#bracketRH').hidden=rig!=='mts'||!direct
 $('#surface').value=$('#deskType').value
 $('#rigHint').textContent=direct?(rig==='mts'?'R3.9  /  Lower frame slots':'R3.9  /  SimFab #13 tube clamps'):'R3.8  /  Independent mounting platform'
 $('#fullControls').hidden=$('#readout').hidden=true
 $('#desk').checked=false
}
function retroLook(k){
 look38=Object.hasOwn(views38,k)?k:'rig'
 if(look38==='compact'||mode!=='direct'&&isDetail(look38))look38='rig'
 if(!isDetail(look38))$('#pull39').checked=false
 const a=mode==='direct'&&look38==='rig'?views38.compact:mode==='direct'&&rig==='simfab'&&look38==='attach'?[61,47,1035,[433,235,-434]]:views38[look38]
 az=hs(a[0]);el=hs(a[1]);span=a[2];focus=v(...a[3]);zoom=1;target=null
 draw()
}
all('[data-look]').forEach(b=>b.onclick=()=>retroLook(b.dataset.look))
for(const k of ['L','R'])$('#rise'+k).oninput=()=>{$('#'+k).value=$('#rise'+k).value;draw()}
all('[data-pose]').forEach(b=>b.onclick=()=>{
 const [l,r]=b.dataset.pose.split(',')
 $('#L').value=l;$('#R').value=r;draw()
})
$('#setAside').onchange=$('#bare').onchange=$('#devices').onchange=()=>{target=null;draw()}
$('#surface').onchange=()=>{
 $('#deskType').value=$('#surface').value
 equipmentUpdate($('#deskType'));draw();window.dispatchEvent(new Event('snaplayout'))
}
$('#ownKit').onclick=()=>selectView('equipment')
$('#try38').onclick=$('#toDirect').onclick=()=>selectView('direct')
$('#pull39').oninput=()=>{if(!isDetail(look38))retroLook('attach');else draw()}
function retrofitSetup(l,r){
 const mts=rig==='mts',type=$('#deskType').value
 const wide=mts&&['u','b'].includes(type)
 $('#bracketWalk').href='./bracket.html'+(wide?'':'?desk=standard')
 const mount=wide?665:580
 if(look38==='pivot')focus.x=mount
 const plate=$('#bare').checked,devices=$('#devices').checked
 const clear=[]
 const lifted=l===90||r===90
 $('#setAside').disabled=!lifted
 $('#clearLine').classList.toggle('muted38',!lifted)
 if($('#setAside').checked){
   if(l===90)clear.push('L')
   if(r===90)clear.push('R')
 }
 const gear={...gearParts}
 $('#desc').textContent=look38==='pivot'?'Right side. The rear post carries the damper and pivot. The index bolt retracts during travel. A separate pin retains the raised row.':look38==='front'?'Two outer posts carry a fixed crossbeam. Short arms bring the center controls forward over the desk.':views.retrofit[6]
 if(type==='u'&&mts){gear.large=gear.small;delete gear.small}
 for(const [k,a] of [['L',l],['R',r]]){
   $('#rise'+k).value=a;$('#angle'+k).value=a+'°'
 }
 all('[data-pose]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pose===l+','+r))
 all('[data-look]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.look===look38))
 $('#strap').textContent=target?target+'   /   '+info(target).title:'R3.8    /    '+(mts?'MTS':'SIMFAB')+'    ·    L '+l+'°    R '+r+'°'
 $('#summary38').textContent=(mts?(type==='u'?'Sizing for Big Desk. ':type==='s'?'Standard desk. ':type==='b'?'Big Desk. ':'Base without desk. '):'SimFab #13 support study. ')+(2*mount).toLocaleString('en-US')+' mm across pivot centers. The bridge stays on its own posts. '+(plate?'Panel faces and instruments hidden. ':'')+(grip==='center'?'Center stick omitted. ':'')+(target?target+' · '+info(target).title:'')
 const moving=[l,r].some(x=>x>0&&x<90)
 $('#entry38').textContent=(moving?'In travel. Index bolts withdrawn on moving sides. ':l||r?'Park pins shown at 90°. ':'Nose pins shown at 0°. ')+(mts?'Check the HOTAS swivel path separately. ':'The factory side support remains in the opening. ')+'Physical entry and anti-drop protection need testing.'
 if(clear.some(side=>!mts||Object.hasOwn(gear,'hot'+side)))$('#entry38').textContent=(mts?'Upper HOTAS assembly shown off the crossarm. Confirm your quick release and lift path. ':'Tray and device shown off the supports. The two fixed supports remain. ')+'Entry clearance still needs a physical check.'
 const direct=mode==='direct',detail=direct&&isDetail(look38)
 const split=detail&&$('#pull39').checked
 if(direct){
   $('#strap').textContent=target?target+'   /   '+info(target).title:'R3.9   /   '+(mts?'MTS':'SIMFAB')+'   ·   '+(detail?(split?'SEPARATED':'CONNECTIONS'):'L '+l+'°    R '+r+'°')
   const words={
     paths:'Teal brackets anchor the assembly. Gray posts support the rear pivots, front receivers and instrument bridge. The upper panels are hidden.',
     attach:mts?'Three plates per side use the two outside slots of the lower frame. The rear arm turns aft below the HOTAS mount.':'Each side uses four split clamps. Two grip the long rail and two grip the transverse T-extensions. Confirm the tube sections and coupler positions.',
     tower:mts?'The bridge has its own pair of plates on the lower rails. The desk uprights and monitor carrier stay free.':'The front posts step outward from the lower side beams. The fixed bridge ties the two sides together.',
     front:'Two display stacks flank the center controls. Separate posts support the bridge from below.',
     pivot:'The rear post carries the pivot and the lower damper eye. The control mount remains independent.'
   }
   $('#desc').textContent=words[look38]||views.direct[6]
   $('#summary38').textContent=(mts?(type==='u'?'Unknown desk. Big Desk reserved. ':type==='s'?'Standard desk. ':type==='b'?'Big Desk. ':'No desk. '):'SimFab #13 trial fit. ')+(2*mount).toLocaleString('en-US')+' mm across pivots. '+(detail?'Four bolts connect each post to its adapter. '+(split?'90 mm illustrative separation. ':''):(plate?'Panel faces hidden. ':'')+(grip==='center'?'Center stick omitted. ':'')+(target?target+' · '+info(target).title:''))
   if(detail)$('#entry38').textContent=mts?'Check slot access, the T-nut profile and frame capacity. Mounting dimensions are provisional.':'The assumed 32 mm side tube and 30 mm T-sections need measuring. Check the low step, clamp slip and tube capacity.'
   else if(!mts)$('#entry38').textContent+=' A low beam spans the step.'
 }
 return {mount,gear,mts,devices,plate,clear,direct,detail,split,fit:mts?(wide?'Big':'Standard'):'SimFab'}
}
function drawRetro(o,d,ctx,sign,angle,t,cs,sn){
 const {mount,gear,mts,devices,plate,clear}=ctx
 const role=d.role
 o.rotation.x=0;o.position.set(0,0,0)
 if(d.retired)return false
 if(d.r39){
   if(!ctx.direct||d.fit!==ctx.fit)return false
   if(d.name==='Device_tray'&&clear.includes(d.side))return false
   if(ctx.detail){
     if(look38!=='paths'&&d.side==='L')return false
     if(d.group==='host'&&['Device_tray','Control_pad','Upper_L','Knob','Seat_rail'].includes(d.name))return false
     if(ctx.split&&d.side==='R'){
       if(d.group==='post'||d.name==='Post_flange')o.position.x=90
       if(d.name==='Transfer_bolt')o.position.x=155
       if(d.name==='Transfer_nut')o.position.x=-6
     }
   }
   return true
 }
 if(ctx.direct&&d.r38&&['sf','base','stand'].includes(role))return false
 if(ctx.detail){
   if(role==='mts'){
     if(!mts||!d.name.startsWith('MTS_'))return false
     o.material.clippingPlanes=null
     return look38!=='attach'||['MTS_base','MTS_cross','MTS_pad','MTS_leveler','MTS_short'].includes(d.name)
   }
   if(role==='equipment'&&mts&&look38==='paths'&&Object.hasOwn(gear,d.option)&&d.option.startsWith('hot')){
     o.position.y=gear[d.option];o.material.color.set('#'+d.color);return true
   }
   return role==='portal'&&!ctx.split&&look38!=='attach'
 }
 if(!d.r38){
   if(role==='equipment'){
     if(!mts||!Object.hasOwn(gear,d.option))return false
     if(d.option.startsWith('hot')&&clear.includes(d.option.at(-1))&&['Mast','Lever','Clamp','Plate_arm','Device_plate','Cap_screw'].includes(d.name))return false
     o.position.y=gear[d.option];o.material.color.set('#'+d.color)
   }else if(role==='mts'){
     if(!mts||!d.name.startsWith('MTS_'))return false
     o.material.clippingPlanes=null
   }else if(role==='host'){
     if(d.side!=='C')return false
   }else if(role==='display'){
     if(plate||!extraVisible(d)||!/^([XF])[1-5]$/.test(d.tag))return false
     const i=+d.tag[1]-1
     if(d.tag[0]==='X'){
       if(d.name!=='Display_base'&&!!d.round!==roundSlot(d.tag))return false
       o.position.set([-433,-433,0,433,433][i]-(i-2)*203,i===2?-167:-28,[136,-76,-85,-76,136][i])
     }else o.position.set([-201,-201,201,201][i]+279-186*i,-145,[130,20,20,130][i])
   }else if((role==='panel'||role==='wire')&&plan.ids.includes(d.tag)){
     if(plate||['Home_run','Drop'].includes(d.name))return false
     const outer=d.tag[1]==='O',q=191.25-(outer?190.5:0)
     o.rotation.x=t
     o.position.set(sign*(mount-(outer?550:344)),-162+q*cs,-180+q*sn)
   }else return false
 }else if(role==='sf'){
   if(mts||d.name==='Device_tray'&&clear.includes(d.side))return false
 }else if(role==='mock'){
   if(!devices||clear.includes(d.side))return false
   if(mts){
     if(!Object.hasOwn(gear,'hot'+d.side))return false
     o.position.set(368*sign,gear['hot'+d.side],0)
   }else o.position.set(344*sign,sign<0?66:108,86.5)
 }else if(d.side!=='C'){
   o.position.set(sign*mount,-162,-180)
   if(role==='frame')o.rotation.x=t
   if(role==='safe'&&angle!==0||role==='park'&&angle!==90)return false
   if(role==='index'&&angle>0&&angle<90)o.position.x-=16*sign
   if(role==='rod'||role==='barrel'){
     const dy=60*cs-20*sn-150,dz=60*sn+20*cs+270,L=Math.hypot(dy,dz),a=Math.atan2(dz,dy)-Math.atan2(290,-90)
     const q=role==='rod'?1-Math.hypot(90,290)/L:0
     o.rotation.x=a;o.position.y+=150-150*Math.cos(a)-270*Math.sin(a)+dy*q;o.position.z+=-270-150*Math.sin(a)+270*Math.cos(a)+dz*q
   }
 }
 const mt=o.material
 if(mt.emissive){
   mt.emissive.set(0)
   if(mt.transparent){mt.transparent=false;mt.opacity=1;mt.depthWrite=true}
   if(d.name==='Flood_strip'){mt.color.set(flood[lit]);if(lit!=='off')mt.emissive.set(flood[lit]).multiplyScalar(.62)}
   if(target&&target===d.tag)mt.emissive.set('#955217').multiplyScalar(.93)
 }
 return true
}
