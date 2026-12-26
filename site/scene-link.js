// Bundled in the same scope as the cockpit. Only the review pose goes in a link.
function sceneState(){
  const q = new URLSearchParams({view:mode})
  if(typeof deckID==='function'&&mode==='front'&&focused)q.set('detail',focused)
  if(liftView(mode)){
    q.set('look',look38)
    if(mode==='direct'&&$('#pull39').checked)q.set('split','1')
    q.set('aside',$('#setAside').checked?'1':'0')
    q.set('faces',$('#bare').checked?'0':'1')
    q.set('devices',$('#devices').checked?'1':'0')
  }
  if(mode==='equipment'){q.set('layer',layer);q.set('seat',seatOn?'1':'0')}
  if(mode==='arrange'){q.set('pick',unit.value);q.set('bay',destBay.value)}
  if(layout!=='glass'||mode==='front'||aircraft!=='standard')q.set('panel',layout)
  if(rig==='mts'&&mode==='mount')q.set('fit',mountView)
  if(grip!=='right'||aircraft!=='standard')q.set('grip',grip)
  if(mode==='wago')q.set('gap',$('#gap').value)
  if(rig==='desk'){q.set('mm',$('#thick').value);window.deskReview?.save(q)}
  q.set('lift', [$('#L').value, $('#R').value].join(','))
  q.set('kit', ['left','right','aux','desk'].map(k=>Number($('#'+k).checked)).join(''))
  q.set('light',lit)
  q.set('cam',[az%(2*Math.PI),el,zoom,span,...focus.toArray()].map(n=>Number(n.toFixed(5))).join(','))
  if(mode==='rear') { q.set('side',which); q.set('pin',pull) }
  if(target) q.set('target',target)
  if(selection!=='RI1'||target) q.set('station',selection)
  const name = $('[data-v="'+mode+'"]').textContent
  const station = target || q.get('station')
  const panel = station ? ' · '+station+' '+info(station).title : ''
  const angles = 'L '+$('#L').value+'° / R '+$('#R').value+'°'
  const detail=liftView(mode)?angles+' · '+(rig==='mts'?gearText():'SimFab #13')+' · '+look38:mode==='equipment'?gearText()+' · '+layer:mode==='front'?layouts[layout]:mode==='wago'?'RI1 · '+$('#gap').value+' mm separation':rig==='desk'?$('#thick').value+' mm top':angles+' · '+lit+' lighting'
  const trays={}
  for(const o of fitted){
    const {tray,tag,name,port}=o.userData
    if(tray&&name.startsWith('Panel_231_'))(trays[tag]??=[]).push(port)
  }
  return {trays,rig,gear:gearCode,aircraft,grip,layout,aux:$('#aux').checked,plan:plan.code()||(aircraft!=='standard'?plan.ids.join('.') : ''),hash:q.toString(),label:(aircraft==='standard'?'':starters[aircraft].name+' · ')+hosts[rig]+' · '+name+panel,details:detail}
}
function restoreScene(){
 const q=new URLSearchParams(location.hash.slice(1))
 const key=q.get('view')
 if(!Object.hasOwn(views,key))return
 if(key==='equipment'){
    layer=['compare','cockpit'].includes(q.get('layer'))?q.get('layer'):'stock'
    seatOn=q.get('seat')!=='0'
 }
 if(q.has('gap')&&/^\d+$/.test(q.get('gap'))&&+q.get('gap')<=36)$('#gap').value=q.get('gap')
 if(+q.get('mm')>=18&&+q.get('mm')<=45)$('#thick').value=q.get('mm')
 if(rig==='desk')window.deskReview?.restore(q)
 if(q.has('panel'))setLayout(q.get('panel'))
 if(q.has('grip'))changeGrip(q.get('grip'))
 if(q.has('fit'))fitMode(q.get('fit'))
 which=q.get('side')==='L'?'L':'R'
 if(q.has('plan')){plan.decode(q.get('plan'));refreshPlan()}
 else if(q.get('lights')==='right'){
   plan.swap('LO4','RO4');plan.swap('LO5','RO5');refreshPlan()
 }
 selectView(key)
 if(key==='arrange'){
    if(Object.hasOwn(plan.available,q.get('pick')))unit.value=q.get('pick')
    let b=q.get('bay');if(plan.ids.includes(b)){sidePick.value=b[0];bayList(b)}
 }
 if(liftView(mode)){
   $('#pull39').checked=mode==='direct'&&q.get('split')==='1'
   $('#setAside').checked=q.get('aside')==='1'
   $('#bare').checked=q.get('faces')==='0'
   $('#devices').checked=q.get('devices')!=='0'
   retroLook(q.get('look'))
 }
 const kit=q.get('kit')
 if(/^[01]{4}$/.test(kit)) ['left','right','aux','desk'].forEach((k,j)=>$('#'+k).checked=kit[j]==='1')
 const lift=(q.get('lift')||'').split(',').map(Number)
 if(rig!=='desk'&&!['mount','wago','equipment'].includes(mode)&&lift.length===2&&lift.every(a=>Number.isInteger(a)&&a>=0&&a<=90)){
    $('#L').value=lift[0];$('#R').value=lift[1]
 }
 if(grip==='center'||+$('#L').value||+$('#R').value)$('#desk').checked=false
 pull=mode==='rear'&&['seat','aisle'].includes(q.get('pin'))&&[0,90].includes(+$('#'+which).value)?q.get('pin'):'closed'
 lit=Object.hasOwn(flood,q.get('light'))?q.get('light'):'white'
 const cam=(q.get('cam')||'').split(',').map(Number)
 const limits=[[-7,7],[-1.54,1.571],[.42,5],[100,4000],[-750,750],[-500,1100],[-450,950]]
 if(cam.length===7&&cam.every((x,i)=>x>=limits[i][0]&&x<=limits[i][1])){
   [az,el,zoom,span]=cam
   focus.set(...cam.slice(4))
 }
 target=info(q.get('target'))?.id||(mode==='arrange'&&q.get('lights')==='right'?'RO4':null)
 let id=info(q.get('station'))?.id||target||(mode==='front'?'X3':'RI1')
 if(rig==='desk'&&!deskIds.includes(id)){id=deskIds[0];target=null}
 if(mode==='wago'){id='RI1';target=null}
 inspect(id)
 if(q.has('detail')&&mode==='front'&&typeof restorePart==='function')restorePart(q.get('detail'))
 else draw()
}
// Allow room for the viewing tools on short screens.
views.all[2]=2270
reset()
restoreScene()
window.addEventListener('hashchange', restoreScene)
window.reviewState=sceneState
document.querySelector('#poster').hidden=true
