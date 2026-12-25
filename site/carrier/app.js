import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
const $=id=>document.getElementById(id),models=JSON.parse($('data').textContent)
const base='https://robgrady.github.io/snappanel/'
if(location.protocol==="file:")document.querySelector(".links a").href=base+"pcb/carrier/SP24-C1.zip"
const steps=[
 ['Print the carrier','Print C1 flat, with both posts up. Print one SP24-A dummy. Use 100% scale, 0.2 mm layers and three walls. Disconnect power, USB and the rig controller. Support the panel on the bench.','The carrier is 124 mm × 12 mm. Check all four 3.5 mm holes with the actual M3 screws. Reject a bowed print.'],
 ['Fit the dummy board','Push two low-head M3 × 16 mm screws through the inner pair from the flat side. Seat the dummy on the posts. Add a 0.5 mm insulating washer and an M3 nut to each screw. Hold each head while fitting the nut.','The two inner holes are 80 mm apart. The component side faces out. The heads on the flat side must be at most 2 mm high.'],
 ['Prepare the face','Use the original tapped SP12 wings. Replace only the two forward face screws with M3 × 14 mm low heads. Keep the two M3 × 6 mm screws at the rear. Turn the front screws through the wing threads by hand.','Only the forward pair should project below the wings. Expect about 8 mm of thread. Keep the outer stud holes clear.'],
 ['Seat the carrier','Slide the two outer holes over the projecting forward screws. The flat side sits against the wings. Hold each screw head and install a 0.5 mm insulating washer and nut from below. Stop if anything binds.','The carrier touches both wings. Verify the gap above the inner heads with a feeler gauge. The face must stay flat.'],
 ['Check the underside','Add the real controls. Test with sample wires, ties, insulation and plug tails. The board comes off with the panel. J1 faces the controls and J2 faces the forward edge.','Confirm that no tie or wire presses against a switch, stud, rail or housing. Check tool access and inspect the screw tips.'],
 ['Try a panel swap','With the rig unplugged, support the panel over the correct tray. Check plug release and the service loop. Free the panel-side ties, grip the housings and disconnect by hand. Never pull the leads.','Measure the smallest gap and record each swap. Stop for rubbing, intermittent continuity or loose hardware. Repeat with the other panel.']
]
const params=new URLSearchParams(location.hash.slice(1))
let kit=models[params.get('kit')]?.parts?params.get('kit'):'VP-04',idx=Math.max(0,Math.min(5,(parseInt(params.get('step'))||4)-1))
let mode='step',explode=0,groups={},current=null,renderer,controls
const canvas=$('model'),scene=new T.Scene(),cam=new T.OrthographicCamera(-110,110,90,-90,.1,1800)
const vector=p=>new T.Vector3(...p)
const under=[0,-1,0],up=[0,0,1]
const part={look:[.32,.72,-1.12],up:under,at:[0,42.86,110],size:[144,61],show:['carrier']}
const bottom={look:[.24,.28,-1.35],up:under,at:[0,0,111],size:[182,146],show:['face','wing','control','carrier','facebolt','outnut','inbolt','board','innut','stud']}
const side={...bottom,look:[-.25,1,-.09],up,at:[0,10,96],size:[204,104],show:[...bottom.show,'host']}
const top={...side,look:[.18,-.4,1.4],at:[0,0,114],up:[0,1,0],size:[193,175]}
const cams=[
 part,
 {look:[.27,1,-.52],up,at:[0,42.86,104],size:[153,80],show:['carrier','board','inbolt','innut'],spread:75},
 {...bottom,look:[-.26,.55,-1.14],size:[191,146],show:['face','wing','facebolt']},
 {...bottom,look:[-.29,1,-.68],up,at:[0,18,103],size:[194,132],show:bottom.show.filter(k=>!['control','stud'].includes(k)),spread:54},
 bottom,side
]
const offset={host:-43,carrier:-26,inbolt:-6,board:-45,innut:-61,outnut:-48,facebolt:12}
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 controls=new OrbitControls(cam,canvas)
 controls.enablePan=true;controls.minZoom=.45;controls.maxZoom=5
 controls.addEventListener('change',render)
 scene.add(new T.HemisphereLight(0xf2fbff,0xe6f3f8,1.74))
 for(const [x,y,z,intensity] of [[125,140,-160,1.9],[-140,-30,200,1.98],[-150,15,-45,.7]]){
  const l=new T.DirectionalLight(0xfffdf7,intensity)
  l.position.set(x,y,z);scene.add(l)
 }
}catch(e){$('error').hidden=false;canvas.hidden=true}
function render(){if(renderer)renderer.render(scene,cam)}
function load(){
 if(!renderer||kit===current)return
 current=kit
 for(const group of Object.values(groups)){
  group.traverse(obj=>{if(obj.isMesh||obj.isLineSegments){obj.geometry.dispose();obj.material.dispose()}})
  scene.remove(group)
 }
 groups={}
 for(const [k,label,color,verts,tri] of models[kit].parts){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(verts)),x=>x/100),3))
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(tri)),1))
  const metal=['inbolt','innut','outnut','facebolt','stud'].includes(k)
  const obj=new T.Mesh(g,new T.MeshStandardMaterial({color:parseInt(color,16),flatShading:true,metalness:metal?.26:.06,roughness:.68}))
  if(!['Pads','Face'].includes(label))obj.add(new T.LineSegments(new T.EdgesGeometry(g,39),new T.LineBasicMaterial({color:0x132c38,transparent:true,opacity:.27})))
  if(!groups[k]){groups[k]=new T.Group();scene.add(groups[k])}
  groups[k].add(obj)
 }
}
function camera(){return ({bottom,part,side,top})[mode]||cams[idx]}
function resize(){
 if(!renderer)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const [x,y]=camera().size,extra=Math.max(0,explode-(camera().spread||0)/100)*56,half=Math.max(y+extra,x*h/w)/2
 cam.left=-half*w/h;cam.right=-cam.left;cam.top=half;cam.bottom=-half
 cam.updateProjectionMatrix();renderer.setSize(w,h,false);render()
}
function slide(n){
 explode=n/100;$('spread').value=n;$('value').textContent=n+'%'
 for(const [key,group] of Object.entries(groups)){
  let amt=offset[key]||0
  if(idx===3&&mode==='step')amt=({carrier:-33,inbolt:-33,board:-33,innut:-33,outnut:-52})[key]||0
  if(idx===1&&mode==='step')amt=({carrier:0,inbolt:22,board:-16,innut:-32})[key]||0
  group.position.z=amt*explode
 }
 render()
}
function view(v){
 mode=v
 const conf=camera()
 for(const b of $('views').children)b.setAttribute('aria-pressed',b.dataset.v===v)
 $('spread').disabled=conf===part
 if(!renderer)return
 for(const [key,group] of Object.entries(groups))group.visible=conf.show.includes(key)
 slide(conf.spread||0)
 cam.up.copy(vector(conf.up));controls.target.copy(vector(conf.at))
 cam.position.copy(controls.target).addScaledVector(vector(conf.look).normalize(),420)
 cam.zoom=1;cam.lookAt(controls.target);controls.update();resize()
}
function go(n){
 idx=n;load();$('kit').value=kit
 const hg=kit==='HG-02'
 $('pads').href=base+'pcb/#'+(hg?'pilot-':'modules-')+kit
 $('build').href=base+'build/'+(hg?'HG-02.html':'')
 $('cad').href=kit+'-Fit.step'
 $('report').href=base+'roadmap/#'+new URLSearchParams({test:'SP-02',part:kit+' SP24-C1 step '+(idx+1),stage:'Bench'})
 $('count').textContent='Step 0'+(idx+1)+' / 06   ·   '+kit
 $('gap').textContent=models[kit].gaps.control+' mm'
 $('title').textContent=steps[idx][0]
 $('action').textContent=steps[idx][1]
 if(idx===5)$('action').textContent+=(hg?' Use SP12-Tray and release A6 first.':' Use the original 06_WAGO_tray.')
 $('check').textContent=steps[idx][2]
 $('back').disabled=idx===0;$('next').textContent=idx===5?'Start again':'Next step →'
 for(const [i,b] of [...$('numbers').children].entries())b.setAttribute('aria-pressed',idx===i)
 history.replaceState(null,'','#kit='+kit+'&step='+(idx+1))
 view('step')
}
steps.forEach(([title],i)=>{
 const b=document.createElement('button')
 b.textContent=i+1;b.title=title;b.setAttribute('aria-label','Step '+(i+1)+' '+title);b.onclick=()=>go(i)
 $('numbers').appendChild(b)
})
$('kit').onchange=()=>{kit=$('kit').value;go(idx)}
$('back').onclick=()=>go(Math.max(0,idx-1))
$('next').onclick=()=>go((idx+1)%6)
$('reset').onclick=()=>view(mode)
for(const b of $('views').children)b.onclick=()=>view(b.dataset.v)
$('spread').oninput=e=>{slide(+e.target.value);resize()}
go(idx)
new ResizeObserver(resize).observe($('view'))
