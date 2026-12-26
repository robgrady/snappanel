import {instance,detailLink} from './r3/shared.js'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import panels from '../../prototypes/R3.7/Front-Panel/PH-03/catalog.json'
const $=id=>document.getElementById(id)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.5,4000)
const renderer=new T.WebGLRenderer({canvas:$('scene'),alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
const orbit=new OrbitControls(camera,renderer.domElement)
scene.add(new T.HemisphereLight(0xf3ffff,0xa9b3bb,1.9))
for(const [x,y,z,v] of [[3,6,5,2],[-2,2,-5,2],[0,-3,2,.6]]){
 const l=new T.DirectionalLight(0xfff5e6,v);l.position.set(x,y,z);scene.add(l)
}
let current,m,mode='angle',version=0
function draw(){renderer.render(scene,camera)}
function view(id){
 mode=id
 const b=new T.Box3().setFromObject(current.root)
 const center=b.getCenter(new T.Vector3()),extent=b.getSize(new T.Vector3())
 const ray=new T.Vector3(...({front:[0,0,1],back:[0,0,-1],angle:[.63,.39,1],apart:[1,.45,.64]})[id]).normalize()
 const w=extent.x,h=extent.y,t=extent.z
 const fit=(id==='angle'||id==='apart')?Math.max((w*.91+t*.85)/camera.aspect,h+t*.35+w*.22):Math.max(w/camera.aspect,h)
 orbit.target.copy(center);camera.position.copy(center).addScaledVector(ray,fit*2.05+Math.max(t/2,12))
 orbit.update();draw()
 for(const x of ['front','back','angle','apart'])$(x).classList.toggle('on',id===x)
}
function size(){
 const s=$('stage')
 renderer.setSize(s.clientWidth,s.clientHeight,false);camera.aspect=s.clientWidth/s.clientHeight;camera.updateProjectionMatrix()
 if(current)view(mode)
}
function spread(v,id){
 $('slide').value=v;current.spread(v/100);view(id)
 $('layer').textContent=v?[...new Set(current.layers.filter(a=>a.g.visible&&a.g.children.length).map(a=>a.g.name.replace(/^[CB]\d+ · /,'')))].join('  /  '):'Assembled · '+m.key+' · '+m.name
}
function show(key){
 const n=++version
 document.body.removeAttribute('data-ready')
 if(current){
  scene.remove(current.root)
  current.root.traverse(o=>{o.geometry?.dispose();if(o.material?.map){o.material.map.dispose();o.material.dispose()}})
 }
 m=panels.find(p=>p.key===key)||panels[3];$('pick').value=m.key
 history.replaceState(null,'','#'+m.key)
 const ready=[]
 const r1=m.key==='FP-04'
 $('adi').hidden=!r1;$('archive').hidden=r1;document.querySelector('.files').hidden=r1
 current=instance(m.key,ready)
 $('installed').href=detailLink(m.key)
 $('currentKit').href='https://github.com/robgrady/snappanel/releases/download/f4e-r2/'+m.key+'-R2.zip'
 $('currentKit').textContent='Get '+m.key+' fit kit · R2'
 $('revised').textContent=['FP-30','WS-09'].includes(m.key)?'Waltham A-13A-1 study. R2 clock parts use the earlier face and hands. Confirm the revised dimensions before fabrication.':m.key==='WS-command'?'R3 depicts the rotating handle. R2 includes a pull sensor adaptation.':'R3 displays the shared cockpit model. Only the parts listed in the R2 kit have fabrication files.'
 document.body.dataset.build='R3'
 document.body.dataset.model=current.root.name;scene.add(current.root)
 $('r2').hash=m.key
 $('review').hash=m.key
 const watch=['FP-30','WS-09'].includes(m.key)
 $('name').textContent=m.name+(watch?' · Waltham A-13A-1':'')
 if(watch){
  const add=document.createElement('a')
  add.textContent=' Get the R3 clock study ↓'
  add.href='https://github.com/robgrady/snappanel/releases/download/f4e-r3/Waltham-R3.zip'
  $('revised').append(add)
 }
 $('info').textContent=m.w+' × '+m.h+' mm · 3 mm thick · '+m.bolts.length+' trial fasteners'
 $('badge').textContent=m.key+'　/　'+(m.variant==='Both'?'DSCG + DMAS':m.variant)
 $('source').href=m.source
 $('path').textContent='R3 visual model · R2 trial kit. See Review-R2.pdf and use the current CSV schedules for changes. '+(m.dial?'Earlier artwork in Face. Use the instrument atlas for the revised study.':'Use the template in Face at actual size.')
 const small=m.key==='FP-62',lever=m.key==='FP-31'||m.key==='FP-38'
 const seq=small?['Check the eye point with paper.','Fit a clear sheet sample.','Check the sight through the entire eye box.']:m.dial?['Check the '+(m.w-12)+' mm aperture against the lens.','Seat the insert and trial lip. Align twelve o’clock.','Test the barrel and rear drive pattern. Substitute the display mount for video.']:['Print the face and check all holes.',lever?'Bench the pivot and both limits.':'Dry fit control bodies and lamp dividers.','Route the loom and verify returns before power.']
 if(watch)seq.splice(0,seq.length,'Use the R3 dial at 47.6 mm. Check the scale at actual size.','Dry-fit the trial adapter on a spare face. Check the 50.8 mm sleeve.','Compare both controls and the 60.3 mm flange with your reference. Report any interference before modifying a panel.')
 $('order').replaceChildren(...seq.map((s,i)=>row('0'+(i+1),s)))
 $('map').replaceChildren(...current.p.refs.map(r=>row(r[0],r[2]+' · '+r[6]+' · '+r[3])))
 $('check').textContent=m.shop.check
 if(r1){
  $('info').textContent='R1 · 127 mm face · 146 mm simulator carrier'
  $('path').innerHTML='<a href="https://github.com/robgrady/snappanel/releases/tag/f4e-adi-r1">R1 fit parts and guide</a> · The original Layout 03 FP-04 kit has a different opening.'
  $('order').replaceChildren(...['Check the 100 mm reference and 112 mm trial pattern.','Dry-fit the trim wheel and optical stack.','Compare the screen insert with the two hemispheres.'].map((s,i)=>row('0'+(i+1),s)))
  $('map').replaceChildren(row('C01','Attitude, heading, steering and failure flags'),row('B01','Pitch trim · encoder trial'))
 }
 spread(+$('slide').value,mode)
 Promise.all(ready).then(()=>{if(version===n){draw();document.body.dataset.ready=m.key}})
}
function row(k,v){
 const r=document.createElement('div'),b=document.createElement('b')
 r.className='step';b.textContent=k;r.append(b,v);return r
}
for(const p of panels)$('pick').add(new Option(p.key+'  '+p.name,p.key))
$('pick').onchange=e=>show(e.target.value)
for(const id of ['prev','next'])$(id).onclick=()=>show(panels[($('pick').selectedIndex+(id==='next'?1:-1)+panels.length)%panels.length].key)
for(const id of ['front','angle','back','apart'])$(id).onclick=()=>spread(id==='apart'?100:0,id)
$('slide').oninput=e=>spread(+e.target.value,'apart')
window.onresize=size;orbit.addEventListener('change',draw)
size();show(location.hash.slice(1))
