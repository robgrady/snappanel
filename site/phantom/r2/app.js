import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {detailLink} from '../r3/shared.js'
import {build} from './stack.js'
const $=id=>document.getElementById(id)
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
const payload=$('data')
payload.textContent=new TextDecoder().decode(unzlibSync(Uint8Array.from(atob(payload.textContent),c=>c.charCodeAt(0))))
const data=JSON.parse(payload.textContent)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const site='https://robgrady.github.io/snappanel/',repo='https://github.com/robgrady/snappanel/'
const base=site+'front/assembly/',release=repo+'releases/download/f4e-r2/'
const link=(url,label,cl='')=>'<a class="'+cl+'" target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(label)+'</a>'
const button=(k,v,label,on=false)=>'<button data-'+k+'="'+esc(v)+'" class="'+(on?'on':'')+'">'+esc(label)+'</button>'
const item=(k,v,label,info,on=false)=>'<button class="item '+(on?'selected':'')+'" data-'+k+'="'+esc(v)+'">'+esc(label)+(info?'<span>'+esc(info)+'</span>':'')+'</button>'
const tip=s=>'<p class="muted">'+esc(s)+'</p>',note=s=>'<div class="note">'+esc(s)+'</div>'
const size=v=>Math.round(v*10)/10
const stations={FP:'Pilot front',PH:'Pilot console',WS:'WSO'}
const renderer=new T.WebGLRenderer({canvas:$('canvas'),alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
const camera=new T.OrthographicCamera(-1,1,1,-1,.1,10000),scene=new T.Scene()
camera.position.z=900
const orbit=new OrbitControls(camera,$('canvas'))
const draw=()=>renderer.render(scene,camera)
import {chronograph} from '../r3/chronograph.js'
const clockDemo=chronograph($('chrono'),draw)
orbit.addEventListener('change',draw)
scene.add(new T.HemisphereLight(0xfffdf3,0xb5c3d2,1.95))
for(const [x,y,z,n] of [[4,7,5,2],[-4,3,-5,2],[0,-4,2,.55]]){
 const light=new T.DirectionalLight(0xfff9ed,n);light.position.set(x,y,z);scene.add(light)
}
let p,m,entries,request=0,source='',s={},tab='inspect',view='angle',option='Physical',focusPart='',step=0
function bounds(){
 m.root.updateMatrixWorld(true)
 const box=new T.Box3(),tmp=new T.Box3()
 m.root.traverseVisible(o=>{
  if(!o.isMesh)return
  const g=o.isInstancedMesh?o:o.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  tmp.copy(g.boundingBox).applyMatrix4(o.matrixWorld)
  if(Number.isFinite(tmp.min.x+tmp.min.y+tmp.min.z))box.union(tmp)
 })
 return box.isEmpty()?new T.Box3(new T.Vector3(-40,-40,-20),new T.Vector3(40,40,20)):box
}
function fit(reset=true){
 if(!m)return
 const wire=s.wiring,box=bounds(),center=box.getCenter(new T.Vector3())
 const dir=reset?new T.Vector3(...(wire?view==='rear'?[-.38,.24,-1]:view==='front'?[0,0,1]:[.48,.38,1]:view==='rear'?[-.32,.24,-1]:view==='angle'?[.52,.36,1]:view==='explode'?[1.38,.56,1]:[0,0,1])):camera.position.clone().sub(orbit.target)
 orbit.target.copy(center)
 camera.position.copy(dir.normalize().multiplyScalar(1700)).add(center);camera.lookAt(center)
 camera.updateMatrixWorld(true)
 const screen=new T.Box3()
 m.root.traverseVisible(o=>{
  if(!o.isMesh)return
  const g=o.isInstancedMesh?o:o.geometry
  const b=g.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld))
  if(Number.isFinite(b.max.x+b.max.y+b.max.z))screen.union(b)
 })
 if(!screen.isEmpty()){
  const d=screen.getCenter(new T.Vector3());d.z=0;d.applyQuaternion(camera.quaternion)
  orbit.target.add(d);camera.position.add(d)
 }
 const span=screen.getSize(new T.Vector3()),aspect=$('stage').clientWidth/$('stage').clientHeight
 const h=Math.max(span.y*1.19,span.x*1.16/aspect,12)/2
 Object.assign(camera,{left:-h*aspect,right:h*aspect,top:h,bottom:-h,zoom:1})
 camera.updateProjectionMatrix();orbit.update();draw()
}
function resize(){renderer.setSize($('stage').clientWidth,$('stage').clientHeight,false);fit(false)}
new ResizeObserver(resize).observe($('stage'))
function address(){
 return '#'+[p.key,tab,view,s.ref||'-',s.cad,s.line?p.pads.indexOf(s.line):-1,option,Math.round(s.spread*100),+s.isolated,step,Math.round(s.test*100),+s.lit,s.layer].join('~')
}
function sync(framing=true){
 s.wiring=tab==='wiring'||tab==='build'&&step===3
 s.stage=tab==='build'?[1,1,2,3,3][step]:3
 clockDemo(m.timer,tab==='inspect'&&!s.isolated&&s.cad<0&&!s.test&&!s.spread)
 m.update(s)
 if(framing)fit(framing!=='keep');else draw()
 const u=address()
 if(location.hash!==u)history.replaceState(null,'',u)
 if(tab==='feedback'&&$('message'))ticket()
 $('spread').disabled=s.wiring;$('spread').value=s.spread*100;$('test').value=s.test*100
 $('light').textContent=s.lit?'Lamps on':'Lamps off';$('light').classList.toggle('on',s.lit)
 for(const el of document.querySelectorAll('[data-tab],[data-view]'))el.classList.toggle('on',el.dataset.tab===tab||el.dataset.view===view)
 $('badge').textContent=s.wiring?'Signal diagram  /  '+m.loom.boards+' × SP24-A  /  '+m.loom.runs.filter(a=>a.path.visible).length+' leads':s.isolated?'Isolated  /  '+(s.cad>=0?p.cad[s.cad][0]:s.ref):focusPart||'Drag to orbit  ·  Scroll to zoom  ·  Pick a part'
}
const reference=()=>p.refs.find(r=>r[0]===s.ref)
const label=r=>r[0]+'   '+(r[1]==='Bracket'?r[2]:r[1])
function warning(){
 const special={
 'FP-02':'S01.03 moves the Mach ring around one airspeed hand. R2 replaces the second pointer from the earlier schedule. Verify ring clearance.',
 'WS-01B':'S01.08 moves the Mach ring around one speed hand. Confirm the scale geometry against a WSO photograph.',
 'FP-30':'Waltham A-13A-1 study · 47.6 mm dial on the pilot carrier. Use the R3 clock study for the revised face. The R2 lip and hands are earlier trials. S03.22 tracks elapsed seconds and S03.23 tracks elapsed minutes. Check pusher travel and hand spacing.',
 'WS-09':'Waltham A-13A-1 study · 47.6 mm dial. Use the R3 fit study for the revised face. The R2 clock parts are earlier trials. R2 adds stopwatch minutes on S05.21 and the B03 pusher on E02 B26. S02.21 drives elapsed seconds. Use the updated kit schedules and verify the provisional assignments.',
 'FP-20':'Four drums show internal fuel in 10 lb increments. R2 leaves S03.09 unused. Check the separate fuselage tape against the scale.',
 'FP-04':'The 3D model shows the mechanical trial. Compare the screen route and the photographed instrument in the ADI lab.',
 'FP-62':'Check the combiner angle, sight line and head clearance before cutting optical material.',
 'WS-command':'The R3 selector rotates. The earlier R2 pull sensor remains a simulator adaptation. Inspect the original Fit parts separately.',
 'PH-vor':'B01 shares the NAV control. Confirm its power cam and physical stops on the chosen potentiometer.'
 }[p.key]
 return special?'<div class="warn">'+esc(special)+'</div>':''
}
function meta(){
 const k=p.key,seat=k.slice(0,2)
 source=site+(k==='FP-04'?'front/adi/':seat==='FP'?'front/components/#'+k:seat==='PH'?'workshop/#'+k:'front/wso/#'+k)
 const clock=['WS-09','FP-30'].includes(k)?'<p>'+link('https://www.walthamclocks.com/a-13a-1.html','Waltham specifications ↗')+'　'+link('https://aeroantique.com/products/clock-aircraft-8-day-type-a-13a-1','A-13A-1 photograph ↗')+'　'+link(repo+'releases/download/f4e-r3/Waltham-R3.zip','Clock fit study ↓')+'</p>':''
 const op=p.upstream.map(a=>link(site+'front/openphantom/#'+a.key,a.name+' ↗')).join(' · ')
 $('name').textContent=p.name+(clock?' · Waltham A-13A-1':'')
 $('tag').textContent=[stations[seat],p.variant==='Both'?'DSCG + DMAS':p.variant,k,size(p.w)+' × '+size(p.h)+' mm'].filter(Boolean).join('   /   ')
 $('meta').innerHTML='<div class="wrap">'+link('../../bench/#'+k,'Build B1','btn primary')+link('../../front/print/#'+k,'Print & mount')+link('../../bench/bom/'+k+'.xlsx','B1 BOM ↓')+link('../../bench/guides/'+k+'.pdf','B1 build PDF')+link(release+k+'-R2.zip','Earlier R2 kit ↓')+link(source,k==='FP-04'?'ADI lab ↗':'Reference guide ↗')+link(p.source,'Source ↗')+link(detailLink(k,p),'In cockpit ↗')+link(site+'front/review/#'+k,'Mesh review ↗')+'</div>'+clock+warning()+(op?'<p>OpenPhantom references　'+op+'</p>':'')+tip(p.note||'Trial layout. Compare locations and legends with the reference for your aircraft.')+'<p>'+link(repo+'releases/tag/f4e-r2','Previous R2 reference release ↗')+'</p>'
}
function selection(){
 const r=reference(),cad=p.cad[s.cad],layer=m.layers[s.layer]?.g
 const pointer=layer?.userData.pointer
 return '<div class="wrap">'+(s.ref?link(site+'front/print/#'+p.key+'~'+s.ref,'STLs for '+s.ref+' ↗'):'')+button('all',1,'Whole assembly',!s.ref&&!cad)+(s.ref||cad?button('solo',1,s.isolated?'Restore':'Isolate',s.isolated):'')+(s.ref?button('route',1,'Trace '+s.ref):'')+'</div>'+
 (layer&&!cad?note(layer.name+(pointer?' · '+pointer+' · optional 0.8 mm thick pointer trial with a 2.2 mm gauge hole. Use the Pointers folder.':'')):'')+
 (cad?note(cad[0]+' · STEP solid '+(s.cad+1)+' · '+cad[4].join(' × ')+' mm bounding size'):'')+
 (r?'<h3>'+esc(label(r))+'</h3>'+note([r[2],r[3],r[4],r[6]==='Bezel'?'Provisional bezel location':r[6]==='Rear'?'Service button shown beside the case':r[6]+' opening · '+size(+r[7])+' mm right, '+size(+r[8])+' mm down from upper left'].join(' · ')):'')
}
function inspect(){
 const list=p.refs.map(r=>item('ref',r[0],label(r),[r[3],r[6],r[1]==='Bracket'?'':r[2]===r[1]?'':r[2]].filter(Boolean).join(' · '),s.ref===r[0])).join('')
 const details=m.layers.map(({id,g},i)=>id&&id===s.ref&&g.children.length?item('layer',i,g.name,g.userData.clockHand?'Waltham hand · R3 visual study':g.userData.pointer?'Printable pointer trial':g.userData.cad!=null?'Fit CAD':'Review layer',s.layer===i):'').join('')
 const solids=p.cad.map(([n,,,id,d],j)=>item('cad',j,n,(id==='Face'?'':id+' · ')+d.join(' × ')+' mm',s.cad===j)).join('')
 return '<h2>Parts and controls</h2>'+tip(p.refs.length+' features · '+(p.cad.length?p.cad.length+' fit solids':'ADI R1 assembly')+' · '+p.pads.length+' wired terminals')+selection()+
 '<div class="wrap">'+button('explode',1,'Explode layers')+button('review',1,'Review selection')+'</div>'+
 (details?'<details open><summary>Layers in '+esc(s.ref)+'</summary>'+details+'</details>':'')+
 (solids?'<details '+(s.cad>=0?'open':'')+'><summary>STEP solids · '+p.cad.length+'</summary>'+tip('Overall sizes rounded to 0.1 mm. Use the CAD files for fit.')+solids+'</details>':'<p>'+link(source,'Inspect the sphere, flags, pointers and adapters ↗')+'</p>')+
 '<details open><summary>Controls and indications · '+p.refs.length+'</summary>'+list+'</details>'+
 tip('Motion tests illustrate travel. Service controls and bezel positions are provisional. The kit identifies the parts available for printing.')
}
function dual(){return p.bom.some(r=>r[0]==='Screen')}
function choices(){
 if(!dual())return tip('This assembly uses one common parts and wiring schedule.')
 return '<fieldset>'+button('option','Physical','Physical',option==='Physical')+button('option','Screen','Screen',option==='Screen')+'</fieldset>'
}
const applies=r=>!['Physical','Screen'].includes(r[0])||r[0]===option
function wiring(){
 const selected=p.pads.filter(r=>!s.ref||r[1]===s.ref)
 const outputs=p.outputs.filter(r=>applies(r)&&(!s.ref||s.ref===r[1]))
 return '<h2>Trace a connection</h2>'+tip('The case is hidden. The boards and WAGO contacts are spread out for tracing. Match the letters and terminal numbers on the hardware.')+
 '<select id="filter" class="wide" aria-label="Control"><option value="">All control paths</option>'+p.refs.map(r=>'<option '+(r[0]===s.ref?'selected':'')+' value="'+r[0]+'">'+esc(label(r))+'</option>').join('')+'</select>'+
 '<div class="wrap">'+button('all',1,'All paths')+button('review',1,'Review wiring')+'</div>'+
 (s.line?note('Board '+s.line[0]+' · '+s.line[1]+' '+s.line[2]+' → '+s.line[4]+' → '+s.line[5]+' → '+s.line[6]+' → '+s.line[7]):'')+
 (selected.length?'<div><small>Input leads · '+selected.length+'</small>'+selected.map(r=>item('pad',p.pads.indexOf(r),r[1]+'   '+r[2]+'   /   '+r[3]+'  ·  PCB '+r[0],r[4]+' → '+r[5]+' → '+r[6]+' → '+r[7],s.line===r)).join('')+'</div>':tip('This feature has no direct SP24-A input. See the output schedule.'))+
 '<h3>Indications and drivers</h3>'+choices()+
 (outputs.length?'<div>'+outputs.map(r=>item('filter',r[1],r[1]+' · '+r[4],[r[4]==='Mach'?'Ring study':r[3],r[5],r[6]].join(' · '))).join('')+'</div>':tip('No separate output for this selection.'))+
 (p.lighting.length?'<details><summary>Lighting harness</summary>'+p.lighting.map(r=>note(r.join(' · '))).join('')+'</details>':'')+
 tip('The passive board carries inputs. Keep lighting and driver loads on their scheduled circuits. Confirm donor pinouts and continuity before power.')
}
function buildpane(){
 const trial=[...p.trials,...m.layers.filter(l=>l.g.userData.pointer).map(l=>[l.g.userData.pointer,1,'Optional loose pointer study · 0.8 mm thick'])].map(([n,q,use])=>'<li><b>'+esc(q+' × '+n)+'</b>　'+esc(use)+'</li>').join('')
 const steps=[
  ['Check the template','Confirm '+size(p.w)+' × '+size(p.h)+' mm and the '+p.controls.length+' face positions against the chosen station. Print the PDF at actual size and check the scale. Compare the openings with the parts in hand.'],
  ['Dry-fit the stack','Use one file format per printed part. Check the face, '+(p.mounts?.length?'rail pads and stud access':'retainers and case clearance')+'. Keep the beam intact. Check fastener length against the assembled thickness.'],
  ['Install the controls','Clock each legend and index before tightening. Check both travel limits with the adjoining modules in place. Fit only the selected output option. Verify clearances behind the panel.'],
  ['Wire and check','Use '+m.loom.boards+' × SP24-A. Solder each lead and inspect both pad rows. Verify '+p.pads.length+' active paths with power disconnected. Check for shorts and verify that unused pads are open. Follow the separate output schedule.'],
  ['Test in the rig','Record the revision, donor model, measurements and photos. Confirm one function at a time on the bench, then in DCS. Check reach, viewing angle, cable slack and exit from both seats.']]
 const bill=p.bom.filter(applies)
 return '<h2>Reference sequence</h2>'+link('../../bench/#'+p.key,'Current B1 steps and quantities')+link('../../bench/bom/'+p.key+'.xlsx','B1 BOM · Excel ↓')+choices()+'<fieldset>'+steps.map((_,i)=>button('step',i,String(i+1),step===i)).join('')+'</fieldset><h3>'+steps[step][0]+'</h3>'+note(steps[step][1])+
 '<div class="wrap">'+(step?button('step',step-1,'Back'):'')+(step<4?button('step',step+1,'Next step'):button('review',1,'Record a result'))+link(source,'Reference guide ↗')+'</div>'+
 warning()+'<details '+(step<2?'open':'')+'><summary>Fit parts and materials · '+(p.trials.length+m.layers.filter(l=>l.g.userData.pointer).length)+'</summary><ol>'+trial+'</ol></details>'+
 '<details '+(step>=2?'open':'')+'><summary>'+(dual()?option:'Common')+' parts list · '+bill.length+'</summary>'+tip('Includes shared and lighting items. Count shared hardware once across the station. Check quantities in the kit before purchase.')+'<ol>'+bill.map(([group,q,n,why,url])=>'<li><b>'+esc(q+' × '+n)+'</b><div class="muted">'+esc(group+' · '+why)+'</div>'+(/^https?:/.test(url)?link(url,'Reference ↗'):'')+'</li>').join('')+'</ol></details>'+
 tip('This list describes the R2 archive. Use the separate R3 clock study for the revised face and hand samples. Additional visual detail may have no print file.')
}

function target(){
 return [p.key,s.ref,s.cad>=0?p.cad[s.cad][0]+' #'+(s.cad+1):'',m.layers[s.layer]?.g.name,s.line?'PCB '+s.line[0]+' '+s.line.slice(2).join(' / '):'',focusPart].filter(Boolean).join(' · ')
}
let draftId=''
function feedback(){
 draftId='snap-r3/'+target()
 return '<h2>Review this part</h2>'+note(target())+
 '<label class="item">Evidence<select id="result" class="wide">'+['Appearance','Fit and measurements','Print result','Wiring and PCB','Motion and reach','Bench test','DCS test'].map(a=>'<option>'+a+'</option>').join('')+'</select></label>'+
 '<textarea id="message" aria-label="Review note" rows="6" maxlength="900" placeholder="What worked? What changed? Include the variant, hardware, dimensions in mm and a reference."></textarea>'+
 '<div class="wrap"><a id="send" target="_blank" rel="noopener" class="btn primary">Open GitHub draft ↗</a>'+button('save',1,'Save text')+'</div>'+
 '<div id="saved" class="muted"></div>'+tip('Review the draft on GitHub and attach photos before submitting. Nothing posts automatically.')+
 link(repo+'issues?q='+encodeURIComponent('is:issue "'+p.key+'" in:title'),'Review history ↗')
}
function ticket(){
 const text=$('message').value,kind=$('result').value
 const dest=base+address().replace('~feedback~','~'+(s.line?'wiring':'inspect')+'~')
 const title='[F-4E R3] '+p.key+' '+(s.ref||'')+' · '+kind
 const body=[target(),stations[p.key.slice(0,2)]+' · '+p.name+' · '+(dual()?option:'Common'),dest,'',text].join('\n')
 $('send').href=repo+'issues/new?'+new URLSearchParams({title,body})
 try{localStorage.setItem(draftId,JSON.stringify([kind,text]));$('saved').textContent='Draft saved on this device.'}catch{$('saved').textContent='Local storage unavailable. Save a text copy.'}
 return title+'\n'+body
}
function show(){
 $('pane').innerHTML=({inspect,wiring,build:buildpane,feedback})[tab]()
 $('pane').scrollTop=0
 if(tab==='feedback'){
  try{const d=JSON.parse(localStorage.getItem(draftId));if(d){$('result').value=d[0];$('message').value=d[1]}}catch{}
  $('message').oninput=$('result').onchange=ticket;ticket()
 }
 if(tab==='wiring')$('filter').onchange=e=>choose(e.target.value)
 sync()
}
function choose(ref='',cad=-1,line=null,part='',layer=-1){
 const can=!!ref||cad>=0
 Object.assign(s,{ref,cad,line,layer,isolated:s.isolated&&can})
 focusPart=part
 if(tab==='build'||tab==='feedback'||tab==='wiring'&&!ref&&cad>=0)tab=line?'wiring':'inspect'
 if(line)tab='wiring'
 if(s.ref&&tab==='inspect'&&reference()?.[6]==='Rear')view='rear'
 if(!can)s.isolated=false
 show()
}
function switchTab(t){
 if(tab==='wiring'&&t!=='feedback'&&t!=='wiring')s.line=null
 tab=t
 if(t==='build'||t==='wiring'){
  s.isolated=false;s.cad=-1;s.layer=-1;focusPart='';view='angle';s.spread=0
  if(t==='build'){s.ref='';step=0;view='front'}
 }
 show()
}
function perspective(v){
 if(s.wiring&&v==='explode'){tab='inspect';s.line=null}
 view=v;s.spread=v==='explode'?.86:0;show()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const a=b.dataset
 if(a.tab)switchTab(a.tab)
 else if(a.view)perspective(a.view)
 else if(a.ref)choose(a.ref)
 else if(a.filter)choose(a.filter)
 else if(a.layer){
  const l=m.layers[+a.layer];choose(l.id,l.g.userData.cad??-1,null,'',+a.layer)
 }
 else if(a.cad)choose(p.cad[+a.cad][3]==='Face'?'':p.cad[+a.cad][3],+a.cad)
 else if(a.pad){const row=p.pads[+a.pad];choose(row[1],-1,s.line===row?null:row)}
 else if(a.all){if(tab==='wiring'){s.ref='';s.line=null;s.layer=-1;s.cad=-1;show()}else choose()}
 else if(a.solo){s.isolated=!s.isolated;show()}
 else if(a.option){option=a.option;show()}
 else if(a.review)switchTab('feedback')
 else if(a.explode)perspective('explode')
 else if(a.route)switchTab('wiring')
 else if(a.step){step=+a.step;view=['front','explode','angle','angle','front'][step];s.spread=step===1?.9:step===2?.43:0;show()}
 else if(a.save){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([ticket()],{type:'text/plain'}));link.download=p.key+'-review.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
})
let down
$('canvas').onpointerdown=e=>down=[e.clientX,e.clientY]
$('canvas').onpointerup=e=>{
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
 const b=$('canvas').getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera)
 const visible=[]
 m.root.traverseVisible(o=>{if(o.isMesh&&!o.material?.transparent)visible.push(o)})
 for(const hit of ray.intersectObjects(visible,false)){
  let id='',line=null,cad=-1,layer=-1
  for(let o=hit.object;o;o=o.parent){
   id||=o.userData.ref;line||=o.userData.run
   if(o.userData.cad!=null)cad=o.userData.cad
   if(o.userData.layer!=null)layer=o.userData.layer
  }
  if(id||line||cad>=0){choose(id,cad,line,hit.object.name,layer);break}
 }
}
$('expand').onclick=()=>{
 const big=document.body.classList.toggle('big')
 $('expand').textContent=big?'Close ×':'Expand ↗'
}
window.onkeydown=e=>{if(e.key==='Escape'&&document.body.classList.contains('big'))$('expand').click()}
$('fit').onclick=()=>fit(false)
$('light').onclick=()=>{s.lit=!s.lit;sync(false)}
$('neutral').onclick=()=>{s.test=0;sync(false)}
$('test').oninput=e=>{s.test=+e.target.value/100;sync(false)}
$('spread').oninput=e=>{s.spread=+e.target.value/100;if(view==='front'&&s.spread>0){view='explode';sync()}else sync('keep')}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(base+address());$('copy').textContent='Copied';setTimeout(()=>$('copy').textContent='Copy link',1800)}
 catch{window.prompt('View link',base+address())}
}
function mount(key,settings=[]){
 const epoch=++request
 document.body.removeAttribute('data-ready')
 if(m){
  scene.remove(m.root)
  m.root.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();for(const z of [o.material].flat()){z?.map?.dispose();z?.dispose()}})
 }
 document.body.dataset.build='R3'
 p=data.find(d=>d.key===key)||data.find(d=>d.key==='WS-01A')
 document.body.dataset.model=p.key
 $('pick').value=p.key
 document.title=p.key+' · '+p.name+' | SnapPanel R3'
 const [t,v,r,c,w,opt,spread,solo,n,test,lit,layer]=settings
 tab=['inspect','wiring','build','feedback'].includes(t)?t:'inspect'
 view=['angle','rear','front','explode'].includes(v)?v:['FP-30','WS-09'].includes(p.key)?'front':'angle'
 step=[0,1,2,3,4].includes(+n)?+n:0;option=opt==='Screen'?opt:'Physical'
 const line=p.pads[parseInt(w)]||null,cad=p.cad[parseInt(c)]?parseInt(c):-1,ref=p.refs.some(a=>a[0]===r)?r:''
 const value=(x,a=0)=>Math.max(a,Math.min(1,+x/100||0))
 s={ref,cad,line,spread:value(spread),isolated:solo==='1'&&!!(ref||cad>=0),test:value(test,-1),lit:lit!=='0'}
 focusPart=''
 const ready=[]
 m=build(p,ready);s.layer=m.layers[parseInt(layer)]?parseInt(layer):-1
 scene.add(m.root);meta();show()
 Promise.all(ready).then(()=>{if(epoch===request){draw();document.body.dataset.ready=p.key}})
}
function filter(change=true){
 const key=$('find').value.trim().toLowerCase()
 entries=data.filter(d=>d.key.startsWith($('seat').value)&&[d.key,d.name,d.variant,...(['FP-30','WS-09'].includes(d.key)?['Waltham A-13A-1 8 day clock']:[]),...d.refs.flat()].join(' ').toLowerCase().includes(key))
 $('pick').replaceChildren(...entries.map(d=>new Option(d.key+'  ·  '+d.name,d.key)))
 $('count').textContent=entries.length+' of '+data.length
 $('pick').disabled=$('prev').disabled=$('next').disabled=!entries.length
 if(change&&entries.length)mount(entries[0].key)
}
$('pick').onchange=e=>mount(e.target.value)
$('next').onclick=()=>mount(entries[($('pick').selectedIndex+1)%entries.length].key)
$('prev').onclick=()=>mount(entries[($('pick').selectedIndex+entries.length-1)%entries.length].key)
$('find').oninput=$('seat').onchange=()=>filter()
function load(){
 const [key,...settings]=location.hash.slice(1).split('~')
 $('find').value=$('seat').value='';filter(false);mount(key,settings)
}
window.onhashchange=load
resize();load()
