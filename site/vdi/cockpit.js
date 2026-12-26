// Use the same physical solids and lettering in the mounted and expanded views.
import {makeDeck} from './flight/deck.js'
const deckTools=$('#vdiTools'),d1Zoom=$('#vdiZoom'),d1Test=$('#vdiTest'),modulePick=$('#deckModule')
const deckNames={kitBU:['BU','Pilot'],f14:['B','Pilot'],kitBURio:['BU','RIO'],kitBRio:['B','RIO']}
const deckID=()=>Object.hasOwn(deckNames,layout)?layout:null
const sceneModes=['all','top','door','pilot','front']
let mounted=null,desired='',focused='',fetching='',problem='',previewB=false
const d1Active=()=>mounted?.root.visible&&mounted.id===deckID()
instruments.f14classic=instruments.f14
for(const [k,name] of [['f14classic','F-14B · original starter'],['kitBURio','F-14B(U) · RIO'],['kitBRio','F-14B · RIO']]){
 layouts[k]=name;$('#layout').add(new Option(name,k))
}
layouts.f14='F-14B · Pilot'
$('#layout option[value="f14"]').textContent=layouts.f14
pilotFronts.kitBU.name='F-14B(U) · Pilot'
function syncVDI(){
 const key=deckID()
 const enabled=key&&rig!=='desk'&&sceneModes.includes(mode)
 if(mounted){
  mounted.root.visible=!!enabled&&mounted.id===key
  if(d1Active()){
    for(const [side,input] of [['L','#left'],['R','#right']])mounted.sides[side].userData.enabled=$(input).checked
    if(mode!=='front')focused=''
    mounted.show(mode,mounted.modules.get(focused),+$('#L').value,+$('#R').value)
    return
  }
 }
 if(!enabled||fetching||problem===key)return
 fetching=key
 makeDeck(...deckNames[key],'./flight/').then(deck=>{
   if(mounted){
     scene.remove(mounted.root)
     mounted.root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
   }
   mounted={...deck,id:key}
   scene.add(mounted.root)
   const choices=Array.from(mounted.modules.values()).sort((a,b)=>Number(!!a.side)-Number(!!b.side))
   modulePick.replaceChildren(...choices.map(({p,side})=>new Option((side==='R'?'Right':side==='L'?'Left':'Front')+'  /  '+p.name,p.key)))
   const fallback=deck.station==='RIO'?(deck.variant==='B'?'rio-tid':'rio-ptid'):deck.variant==='B'?'b-vdi':'vdi'
   modulePick.value=deck.modules.has(desired)?desired:fallback
   if(key===deckID()&&desired&&mode==='front')zoomPart(modulePick.value)
   desired=''
 }).catch(e=>{problem=key;console.error(e)}).finally(()=>{fetching='';pilotRedraw()})
}
function showVDIState(){
 const key=deckID(),active=d1Active()
 if(active&&mode==='top'){
   $('#topic').textContent=mounted.station+' · rail study'
   $('#desc').textContent='Extra outboard rails carry the remaining modules. Check the wider deck, cable clearance and exit before building.'
   $('#strap').textContent='1,633 mm · concept width'
 }
 if(active){
  c.dataset.deck=key;c.dataset.count=mounted.modules.size
  c.dataset.detail=focused
  if(mounted.modules.has('vdi'))c.dataset.vdi='D1';else delete c.dataset.vdi
 }else for(const a of ['deck','detail','count','vdi'])delete c.dataset[a]
 const ph=layout.startsWith('kitPH')||aircraft==='p4e'
 $('#phLinks').hidden=!ph||rig==='desk'
 if(ph){
   const r=rig==='mts'?'mts':'sf'
   $('#fpView').href='./front/phantom/?seat=pilot&rig='+r
   $('#wsView').href='./front/phantom/?seat=wso&rig='+r
   $('#twoView').href='./tandem/?rig='+r
 }
 deckTools.hidden=(!key&&!['kitBUcompact','f14classic'].includes(layout))||rig==='desk'||!sceneModes.includes(mode)
 if(!active&&$('#desc').dataset.d1){
   delete $('#desc').dataset.d1
   $('#topic').textContent=preset(mode)[5];$('#desc').textContent=preset(mode)[6]
 }
 if(deckTools.hidden)return
 if($('#deckStation').value!==key)$('#deckStation').value=key||''
 for(const node of [$('#deckPick'),$('#deckLinks'),$('#vdiBOM')])node.hidden=!active
 const pick=active&&mounted.modules.get(modulePick.value)
 const rio=active&&mounted.station==='RIO',classic=active&&mounted.variant==='B'
 $('#hsdZoom').hidden=!active||rio
 d1Test.hidden=!active||rio||classic
 $('#hsdPattern').hidden=!active||pick?.p.key!=='hsd'
 d1Zoom.textContent=problem===key?'Retry':!key?'Preview B(U) VDI':rio?'Inspect '+(classic?'TID':'PTID'):'Inspect VDI'
 const message=!key?'Original compact layout.':problem===key?'Unable to load the assembly. Showing the compact layout.':!active?'Loading selected station…':
 (previewB?'B(U) upgrade preview. ':'')+mounted.modules.size+' modules · Unpowered layout study. The extra outboard row requires new support. Arrange edits the compact layout.'
 if($('#vdiMessage').textContent!==message)$('#vdiMessage').textContent=message
 if(!pick)return
 if(mode==='front'){
   $('#desc').dataset.d1='yes'
   $('#topic').textContent=rio?'Radar intercept officer':'Pilot instruments'
   $('#desc').textContent=rio?'RIO station with '+(classic?'a round TID.':'a square PTID.'):'The VDI sits above a separate HSD. Select an instrument to inspect its fit.'
   if(selection==='X3')$('#chooser').selectedOptions[0].textContent='X3 / '+pick.p.name
   $('#bayNote').textContent='Detailed layout study. Check the mounting holes and support clearances on your rig before building.'
 }
 const k=pick.p.key
 const stamp=key+'/'+k+'/'+rig
 if(deckTools.dataset.shown!==stamp){
  deckTools.dataset.shown=stamp
  const dest='./flight/?variant='+mounted.variant
  $('#deckName').textContent=pick.p.id
  $('#deckOpen').href=k==='vdi'?'./vdi/':dest+'#'+k
  $('#deckPdf').href='./bench/guides/'+k+'.pdf'
  $('#deckWires').href=dest+'&sheet=Wiring#'+k
  $('#hsdPattern').hidden=k!=='hsd'
  if(k==='hsd')$('#hsdPattern').textContent=pick.model.state.mode==='nav'?'Show repeat':'Show NAV'
  const b2=k==='rio-ptid'||k==='rio-ptidaux'
  $('#deckKit').href=b2?'https://github.com/robgrady/snappanel/releases/download/build-b2/B2-'+k+'.zip':'https://github.com/robgrady/snappanel/releases/download/build-b1/B1-'+k+'.zip'
  $('#deckKit').textContent=b2?'B2 ZIP':'B1 ZIP'
  let bench=$('#deckBench')
  if(!bench){bench=document.createElement('a');bench.id='deckBench';bench.className=$('#deckKit').className;bench.textContent='Build B1';$('#deckKit').after(bench)}
  bench.textContent=b2?'Trace & test keys':'Build B1';bench.style.marginLeft='0.6em'
  bench.href=b2?'./bench/?trace=1#'+k:'./bench/?variant='+mounted.variant+'#'+k
  $('#vdiBOM').href='./bench/bom/'+k+'.xlsx'
 }
 showVDIStation()
}
function showVDIStation(){
 if(selection!=='X3'||!d1Active())return
 const s=mounted.modules.get(modulePick.value)
 if(!s)return
 const k=s.p.key
 $('#port').textContent=k==='vdi'?'VDI · D1':k==='hsd'?'HSD · H1':s.p.name
 $('#details').textContent=Math.round(s.p.w*10)/10+' × '+Math.round(s.p.h*10)/10+' mm. Verify the support, cable space and sight line. Compact templates do not fit.'
 $('#ioNote').innerHTML=k==='vdi'?'<a data-d1 href="./vdi/Template.pdf">D1 template</a> · <a href="./vdi/Connections.csv">D1 wiring</a>':'<a href="./flight/?variant='+mounted.variant+'#'+k+'">Inspect parts and connections</a>'
}
function zoomPart(k){
 if(rig==='desk'||!deckID())return
 if(!d1Active()){desired=k;problem='';selectView('front');return}
 const a=mounted.modules.get(k)
 if(!a)return
 selectView('front');focused=k;modulePick.value=k;inspect('X3')
 focus.set(a.x,a.y,a.z);az=0;el=a.side?1.57065:0;zoom=1
 const aspect=c.clientWidth/Math.max(1,c.clientHeight)
 span=Math.max(a.p.w*1.22,a.p.h*1.45*Math.min(aspect,1/.49))
 draw()
}
function zoomVDI(){
 if(!deckID()){
   if(!['kitBUcompact','f14classic'].includes(layout))return
   setLayout('kitBU')
 }
 zoomPart(deckID()==='f14'?'b-vdi':deckID()==='kitBRio'?'rio-tid':deckID()==='kitBURio'?'rio-ptid':'vdi')
}
function pickPart(ray){
 if(!d1Active())return false
 const candidates=Array.from(mounted.modules.values()).filter(m=>m.holder.parent.visible).map(m=>m.holder)
 const hits=ray.intersectObjects(candidates,true).filter(h=>h.object.name!=='Carrier legends')
 let node=hits[0]?.object
 while(node&&!node.userData.instrument)node=node.parent
 if(!node)return false
 zoomPart(node.userData.instrument);return true
}
function restorePart(k){
 if(!deckID())return
 if(k==='vdi'&&layout==='f14'){previewB=true;setLayout('kitBU')}
 zoomPart(k)
}
$('#deckStation').onchange=e=>{
  focused='';desired='';previewB=false
  $('#layout').value=e.target.value;$('#layout').dispatchEvent(new Event('change'))
  selectView('front')
}
modulePick.onchange=()=>zoomPart(modulePick.value)
d1Zoom.onclick=zoomVDI
$('#hsdZoom').onclick=()=>zoomPart('hsd')
$('#hsdPattern').onclick=()=>{
 const display=mounted?.modules.get('hsd')?.model
 if(!display)return
 display.state.mode=display.state.mode==='nav'?'repeat':'nav'
 display.update();deckTools.dataset.shown='';draw()
}
d1Test.onclick=()=>{
 const v=mounted?.modules.get('vdi')?.model
 if(!v)return
 const test=v.state.mode!=='test'
 v.state.mode=test?'test':'flight';v.update()
 d1Test.setAttribute('aria-pressed',String(test));d1Test.textContent=test?'End lamp test':'Lamp test'
 draw()
}
