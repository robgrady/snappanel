import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
const $=id=>document.getElementById(id),v=$('view'),r=new T.WebGLRenderer({canvas:v,alpha:true,antialias:true,preserveDrawingBuffer:true})
r.setPixelRatio(Math.min(2,window.devicePixelRatio))
const scene=new T.Scene(),cam=new T.OrthographicCamera(-150,150,110,-110,.1,2000)
cam.up.set(0,0,1)
const orbit=new OrbitControls(cam,v)
orbit.enablePan=false;orbit.minZoom=.6;orbit.maxZoom=7
scene.add(new T.HemisphereLight(0xf5ffff,0xe2edef,1.6))
for(const [x,y,z,i] of [[-120,-130,160,2.1],[80,140,130,1.05],[60,-30,-200,.64]]){
 const light=new T.DirectionalLight(0xfffcf4,i);light.position.set(x,y,z);scene.add(light)
}
const objects=[]
function decode(txt,typ){return new typ(Uint8Array.from(atob(txt),c=>c.charCodeAt(0)).buffer)}
for(const [key,name,color,vs,fs] of JSON.parse($('raw').textContent)){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(decode(vs,Int16Array),c=>c/100),3))
 geo.setIndex(new T.BufferAttribute(decode(fs,Uint16Array),1))
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({flatShading:true,color:'#'+color,metalness:.14,roughness:.68}))
 o.userData={key,name};objects.push(o);scene.add(o)
 const edges=new T.LineSegments(new T.EdgesGeometry(geo,37),new T.LineBasicMaterial({color:0x193639,transparent:true,opacity:.28}));o.add(edges)
}
let mode='loaded',span=170,depth=158
const draw=()=>r.render(scene,cam)
function resize(){
 const a=v.clientWidth/v.clientHeight,h=Math.max(span/a,depth)/2
 r.setSize(v.clientWidth,v.clientHeight,false)
 Object.assign(cam,{left:-a*h,right:a*h,top:h,bottom:-h});cam.updateProjectionMatrix();draw()
}
orbit.addEventListener('change',draw)
new ResizeObserver(resize).observe(v)
function show(reframe=true){
 const top=mode==='top'||mode==='bed'||mode==='gauge',stack=mode==='stack',sample=mode==='wing'||mode==='gauge',lift=Number($('rise').value)*.34
 const panelOn=key=>key==='D8-A'||(key==='D8-B'&&$('extra').checked)||(key==='A6'&&$('analog').checked)
 for(const o of objects){
  const {key,name}=o.userData
  o.position.set(0,0,0);o.rotation.z=0
  if(mode==='short'){
   o.visible=['short','supports8','plug8'].includes(key)
   if(key==='plug8')o.position.z=lift
   continue
  }
  if(sample){
    o.visible=key==='samples'&&name===(mode==='wing'?wingName():'SP-Stud-Check')
    if(mode==='wing')o.rotation.z=-Math.PI/2
    continue
  }
  o.visible=mode==='bed'?name==='Carrier':(key==='bed'||key==='bars'||panelOn(key)||key==='route'&&mode!=='top'||stack&&['wing','stud','face'].includes(key))
  if(key==='bars'&&stack)o.position.z=-15
  if(panelOn(key))o.position.z=lift
  if(key==='wing')o.position.z=10
  if(key==='face')o.position.z=35
  if(key==='stud')o.position.z=45
 }
 const n=1+(+$('extra').checked)+(+$('analog').checked)
 $('total').textContent=n+' '+(n===1?'pair':'pairs')+' · '+(4+n*3)+' ties including mounts'
 $('controls').hidden=sample||mode==='bed'
 const short=mode==='short'
 if(short)$('total').textContent='2 trays · 4 bars · 4.2 mm nominal gap'
 for(const id of ['extra','analog'])$(id).closest('label').hidden=short
 const info={
 short:['Two short bays','LI1 and LI2 use SP8-A with transverse bars. Raise the plugs to see the lead slots and bar tie openings. Check real latch access and wire bends.'],
 loaded:['Connector tray','Fit the marked pairs before seating them. The center A6 points the opposite way. Keep each controller on its own return.'],
 top:['Port locations','Forward is at the top. D8-A is on the left, D8-B on the right. The A6 panel plug faces aft. The slots at the ends are for lead ties.'],
 bed:['Tray and tie slots','Use four ties around the two support bars. Every pair gets a housing band and two separate lead ties. Leave unused seats clear.'],
 stack:['Radio assembly','The PH-01 face sits on two opposed wings. The switch bodies are clearance envelopes. The tray stays with the rig when the face comes off.'],
 gauge:['Stud fit gauge','Try each 3 mm thick seat with the actual stud. The four openings are 6.5, 6.7, 6.9 and 7.1 mm. TAP tests a 2.5 mm pilot. M3 tests a 3.5 mm clearance hole.'],
 wing:[$('rows').value+' rows · '+$('bore').value+' mm bore','Use the selectors below to compare sizes. The larger holes accept the rail hardware. The two smaller pilots take the face screws. Rotate the second wing 180° in plane.']
 }[mode]
 $('cap').textContent=short?'8 rows · 86 × 72 × 7 mm':sample?'3 mm thick · Trial hardware':'12 rows · 146 × 110 mm'
 $('reportTrial').href='../roadmap/#'+new URLSearchParams({test:sample?'SP-01':'SP-02',part:short?'SP8-A':mode==='gauge'?'SP-Stud-Check':mode==='wing'?wingName():'SP12-Tray'})
 $('title').textContent=info[0];$('desc').textContent=info[1]
 $('warning').textContent=short?'Unpowered R3.7 bench trial only. The paired fit has not been tested with actual ties and service loops.':sample?'The trial bore is oversized for a removable, non-captive fit. Never flare a metal cup into the printed wing.':'Disconnect DC and USB first. Release the bands and lift the center pair out first. Operate the latches off the tray.'
 $('hint').textContent='Drag to rotate · Scroll or pinch to zoom'+(stack?' · Separation is illustrative':'')
 if(reframe){
  span=stack?236:sample?129:top?165:200
  depth=stack?236:sample?63:top?128:162
  if(short){span=220;depth=193}
  orbit.target.set(0,0,sample?1.5:stack?107:77+lift*.35)
  cam.position.copy(orbit.target).add(top?new T.Vector3(0,-.01,450):mode==='wing'?new T.Vector3(0,-145,370):new T.Vector3(124,-310,stack?140:362))
  cam.zoom=1;orbit.update();resize()
 }
 draw()
}
function activate(k){
 mode=k
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
 $('rise').value=0
 show()
}
function wingName(){
 return 'SP'+$('rows').value+'-Wing'+($('bore').value==='6.9'?'':'-'+$('bore').value+'mm')
}
function files(){
 const name=wingName()
 for(const [id,ext] of [['stl','stl'],['mf','3mf'],['step','step']])$(id).href=name+'.'+ext
 $('mf').textContent='Wing · '+$('rows').value+' rows · '+$('bore').value+' mm · 3MF ↓'
}
for(const el of document.querySelectorAll('[data-mode]'))el.onclick=()=>activate(el.dataset.mode)
for(const id of ['extra','analog','rise'])$(id).oninput=()=>show(false)
for(const id of ['rows','bore'])$(id).onchange=()=>{files();if(mode==='wing')show()}
$('reset').onclick=()=>activate(mode)
$('showPair').onclick=()=>{activate('short');v.scrollIntoView({block:'center'})}
function openPair(){if(location.hash==='#short')activate('short')}
document.querySelector('a[href="#short"]').onclick=()=>activate('short')
files();activate('loaded');openPair();window.addEventListener('hashchange',openPair)
