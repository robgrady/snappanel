import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {instrument} from './model.js'
const $=s=>document.getElementById(s)
const scene=new T.Scene(),m=instrument()
scene.add(m.root)
scene.add(new T.HemisphereLight(0xfffdfa,0xc2c3cc,1.3))
for(const [x,y,z,w] of [[-3,5,5,1.63],[5,-1,1,.36],[-5,2,-4,.71]]){
 const a=new T.DirectionalLight(0xfff9ee,w);a.position.set(x,y,z);scene.add(a)
}
const render=new T.WebGLRenderer({canvas:$('scene'),alpha:true,antialias:true,preserveDrawingBuffer:true})
render.setPixelRatio(Math.min(2,devicePixelRatio))
const camera=new T.OrthographicCamera(-80,80,80,-80,.1,3000)
const orbit=new OrbitControls(camera,$('scene'));orbit.enablePan=false;orbit.minZoom=.4;orbit.maxZoom=5
const s={photo:true,bank:0,tilt:0,heading:0,spread:0,command:0,director:0,slip:0,turn:0,route:'mechanical',caseOn:false,mount:false}
const rt=new T.WebGLRenderTarget(1280,1280,{samples:4,depthBuffer:true})
const lens=new T.OrthographicCamera(-45.8,45.8,45.8,-45.8,.1,600)
lens.position.set(0,3,300)
m.vid.material=new T.MeshBasicMaterial({map:rt.texture})
const disc=new T.CircleGeometry(45.8,160)
m.vid.geometry=disc
let mode='match'
function draw(){render.render(scene,camera)}
function show(){
 if(s.route==='screen'){
  m.update({...s,route:'mechanical',spread:0,caseOn:false,mount:false})
  for(const {g,route} of m.layers)if(route!=='mechanical')g.visible=false
  render.setRenderTarget(rt);render.render(scene,lens);render.setRenderTarget(null)
 }
 m.update(s)
 $('type').textContent=s.route==='screen'?'Virtual 92 mm display':'Mechanical globe study'
 $('mode').textContent=s.photo?'Photographed attitude · approximate':'Indication trial'
 $('readout').textContent=(s.route==='screen'?'A live render of the globe and pointers is projected onto one flat display plane. The bezel, slip gate and trim control stay physical. A real display and driver have yet to be selected.':'Separate hemispheres, spindle, masked bank scale, pointers and shutters show the intended layers. The fit trial checks one axle. Full three-axis motion still requires gimbals and drives.')+(s.caseOn?' The historical enclosure shows external size only. It excludes simulator wiring.':'')
 for(const k of ['match','level','angle','explode','mechanical','screen'])$(k).classList.toggle('active',k===mode||k===s.route)
 $('spacing').value=s.spread*100
 $('housing').checked=s.caseOn;$('adapter').checked=s.mount
 draw()
}
function size(){
 const w=$('stage').clientWidth,h=$('stage').clientHeight,a=w/h
 render.setSize(w,h,false)
 const full=mode==='angle'||mode==='explode'||s.spread>0
 const length=(s.caseOn?216:108)+(s.caseOn?9:7)*s.spread*28
 const wide=full?153+length*.77:155,tall=full?167+length*.34:155
 const y=Math.max(tall,wide/a)/2
 Object.assign(camera,{left:-y*a,right:y*a,top:y,bottom:-y})
 camera.updateProjectionMatrix();draw()
}
function pose(id){
 mode=id
 if(id==='match'||id==='level'){
  s.photo=id==='match'
  for(const [key] of axes){s[key]=0;$(key).value=0;$(key+'O').value=0}
  s.caseOn=false;s.mount=false
 }
 if(id==='explode'){s.caseOn=false;s.photo=false;s.bank=s.tilt=0;for(const k of ['bank','tilt']){$(k).value=0;$(k+'O').value=0}}
 if(id==='angle')s.caseOn=true
 s.spread=id==='explode'?.84:0
 fit()
}
function fit(){
 const angled=mode==='angle'||mode==='explode'||s.spread>0
 const target=new T.Vector3(0,0,angled?(s.caseOn?-85:-34):0)
 orbit.target.copy(target);camera.position.copy(target).add(angled?new T.Vector3(620,245,mode==='explode'?385:730):new T.Vector3(0,0,950));camera.zoom=1
 orbit.update();size();show()
}
const axes=[['bank','Bank',180],['tilt','Pitch',90],['heading','Heading',180],['director','Pitch bar',17],['command','Bank bar',17],['slip','Slip',11],['turn','Turn',11]]
for(const [key,label,limit] of axes){
 const l=document.createElement('label')
 l.innerHTML=label+' <input type="range" id="'+key+'" min="-'+limit+'" max="'+limit+'" value="0"><output id="'+key+'O">0</output>'
 $('axes').append(l)
 $(key).oninput=e=>{s.photo=false;if(mode==='match'||mode==='level')mode='adjust'
  s[key]=+e.target.value;$(key+'O').value=s[key]+(limit>=90?'°':'');show()}
}
for(const id of ['match','level','angle','explode'])$(id).onclick=()=>pose(id)
for(const id of ['mechanical','screen'])$(id).onclick=()=>{s.route=id;show()}
$('spacing').oninput=e=>{s.spread=+e.target.value/100;mode='explode';fit()}
$('adapter').onchange=e=>{s.mount=e.target.checked;if(s.mount)s.caseOn=false;fit()}
$('housing').onchange=e=>{s.caseOn=e.target.checked;if(s.caseOn){mode='angle';s.mount=false}fit()}
$('solo').onclick=()=>{$('solo').textContent=$('pair').classList.toggle('only')?'Compare':'Enlarge';size()}
$('local').onchange=e=>{const f=e.target.files[0];if(!f)return;$('photo').src=URL.createObjectURL(f);$('photo').style.display='block';$('photo').hidden=false;$('missing').hidden=true;$('credit').parentElement.textContent='Local reference · visible only on this device'}
orbit.addEventListener('change',draw);window.addEventListener('resize',size)
pose('match');document.body.dataset.ready='yes'
