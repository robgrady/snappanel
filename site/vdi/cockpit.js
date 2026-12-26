// Shares the actual D1 solids, artwork, controls and wiring with the instrument viewer.
// Integrated R3.7 coordinates are X right, Y forward and Z up. Dimensions in mm.
import {loadVDI} from './vdi/model.js'
import {RoundedBoxGeometry as VDIBody} from 'three/addons/geometries/RoundedBoxGeometry.js'
const d1Centre=v(0,712,429.5)
let d1,loadingD1=false,failedD1=false
const d1Layout=()=>layout==='f14'||(pilotFronts[layout]?.map.X3?.code==='BU-X3'&&layout!=='kitBUcompact')
const d1Active=()=>!!d1&&d1Layout()
const d1Tools=$('#vdiTools'),d1Zoom=$('#vdiZoom'),d1Test=$('#vdiTest')
const originalB='F-14B · original starter'
instruments.f14classic=instruments.f14
layouts.f14classic=originalB
$('#layout').add(new Option(originalB,'f14classic'))
layouts.f14='F-14B · B(U) VDI preview'
$('#layout option[value="f14"]').textContent=layouts.f14

function mountVDI(instrument){
 const station=new T.Group()
 const holder=new T.Group()
 holder.rotation.x=Math.PI/2
 holder.position.copy(d1Centre)
 holder.add(instrument.root)
 station.add(holder)
 // A single X3 hit in the existing picker. Keep all original nested materials,
 // transparency, transforms and action metadata out of its amber selection pass.
 station.raycast=(ray,hits)=>{
   const hit=ray.intersectObjects(station.children,true)[0]
   if(hit)hits.push({...hit,object:station})
 }
 function block(x,y,z,w,d,h,color,r=1){
   const mesh=new T.Mesh(new VDIBody(w,d,h,2,r),new T.MeshStandardMaterial({color,roughness:.67}))
   mesh.position.set(x,y,z);station.add(mesh)
 }
 // Replace the solid placeholder with open returns on the existing front beam.
 // The four D1 mounting points are at X ±97, Z 502 and 358. No cuts in the beam.
 // Leave the front 12 mm open behind the controls. Full-depth returns here
 // would run through the dummy hubs and the three pushbutton backs.
 function post(x,z,y,length){
   const post=new T.Mesh(new T.CylinderGeometry(3.5,3.5,length,20),new T.MeshStandardMaterial({color:0x66787e,metalness:.38}))
   post.position.set(x,y+length/2,z);station.add(post)
 }
 const sight=new T.Group()
 for(const sign of [-1,1]){
   block(sign*97,750,381,10,44,252,0x303b40)
   for(const z of [358,502])post(sign*97,z,716,12)
   for(const z of [258,338])post(sign*96,z,716,12)
   // The compact B(U) sight rises with its own pair of concept supports.
   // Hide these when previewing the D1 on the starter without a sight.
   for(const [x,y,z,w,d,h] of [[91,750,495,2,20,18],[87,750,555,6,20,140]]){
     const bracket=new T.Mesh(new VDIBody(w,d,h,2,.8),new T.MeshStandardMaterial({color:0x344246}))
     bracket.position.set(sign*x,y,z);sight.add(bracket)
   }
   for(const z of [522,622]){
     const boss=new T.Mesh(new T.CylinderGeometry(2.7,2.7,25,20),new T.MeshStandardMaterial({color:0x69797e}))
     boss.position.set(sign*87,727.5,z);sight.add(boss)
   }
 }
 station.add(sight)
 block(0,768,337,184,8,42,0x314148)
 // Lower HSD retains the compact kit's artwork, cropped to the HSD alone.
 block(0,713,298,206,6,100,0x293238,2.5)
 block(0,707,298,126,6,91,0x141c20,2)
 const hsd=new T.TextureLoader().load('./pilot/BU/Images/BU-X3.svg',pilotRedraw)
 hsd.colorSpace=T.SRGBColorSpace;hsd.anisotropy=4
 hsd.repeat.set(116/194,82/204);hsd.offset.set(39/194,13/204)
 const screen=new T.Mesh(new T.PlaneGeometry(116,82),new T.MeshBasicMaterial({map:hsd}))
 screen.rotation.x=Math.PI/2;screen.position.set(0,703.8,298);station.add(screen)
 for(const x of [-96,96])for(const z of [258,338]){
   const bolt=new T.Mesh(new T.CylinderGeometry(3,3,1.8,24),new T.MeshStandardMaterial({color:0x838e93,metalness:.5}))
   bolt.position.set(x,709.1,z);station.add(bolt)
   block(x,708,z,4,.5,.7,0x14191b,.2)
 }
 put(station,{name:'VDIG-R D1',tag:'X3',side:'C',lane:'center',role:'display',vdi:true})
 return {station,sight}
}
function syncVDI(){
 if(d1)d1.sight.visible=!!pilotFronts[layout]?.map.G1
 if(!d1Layout()||rig==='desk'||d1||loadingD1||failedD1)return
 loadingD1=true
 loadVDI('./vdi/D1.bin').then(instrument=>{
   d1={instrument,...mountVDI(instrument)}
 }).catch(error=>{failedD1=true;console.error('VDI D1',error)})
 .finally(()=>{loadingD1=false;pilotRedraw()})
}
function showVDIState(){
 const active=d1Active()&&d1.station.visible
 if(active)c.dataset.vdi='D1'
 else delete c.dataset.vdi
 const relevant=d1Layout()||layout==='kitBUcompact'||layout==='f14classic'
 d1Tools.hidden=!relevant||rig==='desk'||!['pilot','front','all','door','top'].includes(mode)
 if(mode==='front'&&!active&&$('#desc').dataset.d1){
   delete $('#desc').dataset.d1
   $('#desc').textContent=preset('front')[6]
 }
 if(d1Tools.hidden)return
 const msg=!d1Layout()?'Original combined X3. Compare with the full-size B(U) display.':
  failedD1?'D1 could not load. Showing the original X3.':
  !active?'Loading full-size D1 geometry…':
  (layout==='f14'?'B(U) upgrade preview on the F-14B starter. ':'')+'206 mm × 157 mm · Unpowered fit study. The BOM covers the VDI only.'
 if($('#vdiMessage').textContent!==msg)$('#vdiMessage').textContent=msg
 d1Zoom.textContent=failedD1?'Retry D1':!d1Layout()?'Preview B(U) VDI':'Inspect VDI'
 d1Test.hidden=!active
 if(!active)return
 if(mode==='front'){
   $('#desc').dataset.d1='yes'
   $('#desc').textContent='The VDI sits above a separate HSD. '+(d1.sight.visible?'Check the raised sight and support clearances before building.':'The support is a fit study.')
   $('#bayNote').textContent=layout==='f14'?'Select the original starter to see the earlier F-14B layout.':'Select compact BU-X3 for the original one-piece card.'
 }
 showVDIStation()
}
function showVDIStation(){
 if(selection==='X3'&&d1Active()&&d1.station.visible){
   $('#port').textContent='VDI · D1'
   $('#details').textContent='Four M3 points on the D1 carrier. Verify the bracket, cable space and sight line before cutting. The compact X3 template does not fit.'
   if(!$('#ioNote [data-d1]'))$('#ioNote').innerHTML='<a data-d1 href="./vdi/Template.pdf">D1 template</a> · <a href="./vdi/Connections.csv">D1 wiring</a>'
 }
}
function zoomVDI(){
 if(rig==='desk')return
 if(!d1Layout()){
   if(!['kitBUcompact','f14classic'].includes(layout))return
   $('#layout').value=layout==='f14classic'?'f14':'kitBU'
   $('#layout').dispatchEvent(new Event('change'))
 }
 failedD1=false
 selectView('front');inspect('X3')
 focus.copy(d1Centre);az=0;el=0;zoom=1
 // Allow for the canvas toolbar above and below the instrument.
 const aspect=c.clientWidth/Math.max(1,c.clientHeight)
 span=Math.max(243,221*Math.min(aspect,1/.49))
 draw()
}
d1Zoom.onclick=zoomVDI
d1Test.onclick=()=>{
 if(!d1Active())return
 const model=d1.instrument,test=model.state.mode!=='test'
 model.state.mode=test?'test':'flight';model.update()
 d1Test.setAttribute('aria-pressed',String(test))
 d1Test.textContent=test?'End lamp test':'Lamp test'
 draw()
}
