import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {makePanel} from './panel.js'
const $=id=>document.getElementById(id)
const data=JSON.parse($('data').textContent)
const q=new URLSearchParams(location.search)
const select=(key,values)=>values.includes(q.get(key))?q.get(key):values[0]
let mode=select('mode',['ph','std']),view=select('view',['panel','scope','parts','rear','op'])
let display=select('pattern',['sample','align','off'])
let space=T.MathUtils.clamp(Number(q.get('space')??(view==='parts'?100:0))||0,0,100)
const renderer=new T.WebGLRenderer({canvas:$('view'),alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(23,1,.4,11000)
const controls=new OrbitControls(camera,renderer.domElement)
controls.minDistance=34;controls.maxDistance=7800
controls.zoomToCursor=true
const v=(...a)=>new T.Vector3(...a)
const panels={ph:makePanel(data,'ph'),std:makePanel(data,'std')}
scene.add(panels.ph.root,panels.std.root)
scene.add(new T.HemisphereLight(0xfaffff,0xcadad8,2.24))
for(const [x,y,z,k] of [[480,600,500,2.1],[-270,200,-320,1.9],[0,-100,260,.6]]){
 const l=new T.DirectionalLight(0xfff9e9,k);l.position.set(x,y,z);scene.add(l)
}
let current,run=false,spin=0
const ns='http://www.w3.org/2000/svg'
const svg=document.createElementNS(ns,'svg')
$('pins').append(svg)
const tags=Array.from({length:5},(_,i)=>{
 const el=document.createElement(i===0?'button':'div')
 el.className='tag';$('pins').append(el)
 if(!i){el.tabIndex=-1;el.onclick=()=>preset(view==='op'?'panel':'scope')}
 const line=document.createElementNS(ns,'path'),dot=document.createElementNS(ns,'circle')
 line.setAttribute('stroke','#156561');line.setAttribute('stroke-width','1.5')
 dot.setAttribute('r',4);dot.setAttribute('fill','#048277');dot.setAttribute('stroke','white');dot.setAttribute('stroke-width',1.8)
 svg.append(line,dot);return {el,line,dot}
})
const stage=$('stage')
function pins(){
 let i=0
 const w=stage.clientWidth,h=stage.clientHeight
 const used=[]
 for(const {el,line,dot} of tags){el.hidden=true;line.style.display=dot.style.display='none'}
 if(!$('label').checked)return
 function pin(txt,p,dx,dy){
   const a=p.clone().project(camera)
   if(Math.abs(a.x)>1||Math.abs(a.y)>1||Math.abs(a.z)>1)return
   const {el,line,dot}=tags[i++]
   el.hidden=false;el.textContent=txt
   const x=(1+a.x)*w*.5,y=(1-a.y)*h*.5
   const edge=el.offsetWidth/2+8,small=w<610
   const lx=T.MathUtils.clamp(x+dx*(small?.64:1),edge,w-edge)
   let ly=T.MathUtils.clamp(y+dy*(small?.73:1),79,h-92)
   const ok=pos=>used.every(([cx,cy,e])=>Math.abs(cx-lx)>e+edge||Math.abs(cy-pos)>33)
   ly=[ly,ly-38,ly+38,ly-76,ly+76,ly-114,ly+114].find(t=>t>72&&t<h-79&&ok(t))||ly
   used.push([lx,ly,edge])
   el.style.cssText='left:'+lx+'px;top:'+ly+'px'
   line.style.display=dot.style.display=''
   line.setAttribute('d','M'+x+' '+y+' L'+lx+' '+ly)
   dot.setAttribute('cx',x);dot.setAttribute('cy',y)
 }
 const c=current.center
 const local=(x,y,z)=>c.clone().add(v(x,y,z))
 if(view==='panel'){
   pin((mode==='ph'?'PH-X4':'C03 · F3')+' / RWR ↗',local(18,0,4),135,126)
   if(w>600)pin(mode==='ph'?'X2 · Flight instruments':'X3 · UFC',mode==='ph'?v(-162,44,3):v(0,30,3),-87,-98)
 }else if(view==='scope'){
   pin('52 mm view',local(-16,12,0),-100,-70)
   pin('72 mm rim',local(31,-12,3.8),81,60)
 }else if(view==='rear'){
   pin('Rear plate',local(8,18,-6),-103,-90)
   pin('M2.5 nut',local(-21,-21,-7),107,74)
 }else if(view==='parts'){
   pin('Bezel',local(5,32,space*.56+3.8),79,-71)
   pin('Target',local(-12,8,-3.25-space*.55),-33,-126)
   pin('Back',local(4,-22,-6.2-space*.87),-80,82)
   if(w>550)pin('M2.5 × 14 mm',local(21,-21,4.7+space*.97),94,81)
 }else{
   pin('X2 · Return ↗',v(-257,83,0),-75,-75)
   pin('ALT · 126 mm',v(-160,46,-120),110,-69)
   pin('VVI · 90 mm',v(-160,-38,-89),110,73)
   if(w>560)pin('Fixed beam',v(-65,-27,-104),0,115)
 }
}
function draw(){
 if(!current)return
 renderer.render(scene,camera)
 pins()
}
function cameraPose(){
 const w=stage.clientWidth,h=stage.clientHeight,ratio=w/h
 const point=current.center
 const [target,axis,width,height,fov]={
   panel:[v(0,-57,-21),v(.15,.21,1),1390,630,20],
   scope:[point,v(.2,.13,1),160,153,24],
   parts:[point,v(-1,.14,.34),305,226,24],
   rear:[point,v(-.29,.26,-1),192,176,24],
   op:[v(-182,0,-54),v(1,.29,.47),399,355,23]
 }[view]
 camera.near=view==='panel'?45:3;camera.aspect=ratio;camera.fov=fov;camera.updateProjectionMatrix()
 const d=Math.max(height,width/ratio)/(2*Math.tan(fov*Math.PI/360))
 controls.minDistance=view==='panel'?111:34;controls.maxDistance=Math.max(7800,d*1.3)
 controls.target.copy(target)
 camera.position.copy(target).addScaledVector(axis.normalize(),d)
 controls.update();draw()
}
function resize(){
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
 renderer.setSize(stage.clientWidth,stage.clientHeight,false)
 cameraPose()
}
function paint(){
 current.pattern(display,Number($('level').value)/100,spin)
 draw()
}
let id
function animate(t){
 if(!run)return
 spin=t/1630
 paint()
 id=requestAnimationFrame(animate)
}
function animateTest(enabled){
 run=enabled
 cancelAnimationFrame(id)
 $('pulse').setAttribute('aria-pressed',String(run))
 $('pulse').textContent=run?'Stop test':'Run test'
 if(run)id=requestAnimationFrame(animate)
}
function viewUrl(){
 const url=new URL('https://robgrady.github.io/snappanel/front/lab/')
 url.search=new URLSearchParams({mode,view,space,pattern:display})
 return url
}
function sync(){
 const ph=mode==='ph',compare=view==='op'
 for(const [key,value] of Object.entries({mode,view,display})){
  for(const b of document.querySelectorAll('[data-'+key+']'))b.setAttribute('aria-pressed',String(b.dataset[key]===value))
 }
 $('space').value=space;$('pct').textContent=space+'%'
 $('space').disabled=compare
 $('info').textContent=ph?'The scope sits in PH-X4 beside fuel and below the radar screen. PH-F3 retains the scope and navigation controls.':'C03 replaces the lower F3 face. The four upper displays and central UFC stay in place.'
 $('normal').hidden=compare;$('op').hidden=!compare
 $('status').textContent={panel:ph?'F-4E pilot · fixed bridge':'Universal · four displays + UFC',scope:'RW-01 · '+(ph?'PH-X4':'C03-F3'),rear:'Rear access · nuts and keeper',parts:'RW-01 · assembly order',op:'X2 · both gauge envelopes reach the beam'}[view]
 $('desc').textContent={panel:'Five upper bays · four lower stations',scope:'Simulated scope · no live data',rear:'Carrier supports are schematic',parts:'Pilot side at right · separation exaggerated',op:'Measured part extents · proposed positions'}[view]
 const link='https://robgrady.github.io/snappanel/entry/?front='+mode+'&view=front&rig='
 $('pit').href=$('rigA').href=link+'mts';$('rigB').href=link+'sf'
 $('feedback').href='https://robgrady.github.io/snappanel/roadmap/#test=SP-12&part='+encodeURIComponent(compare?'OpenPhantom X2 review':'RW-01 '+(ph?'PH-X4':'C03-F3'))+'&stage=Bench'
 if(location.protocol!=='file:')history.replaceState(null,'',viewUrl().search)
}
function show(){
 if(view==='op'){mode='ph';animateTest(false)}
 current=panels[mode]
 for(const k in panels)panels[k].root.visible=k===mode
 current.envelope.visible=view==='op';current.body.visible=view==='panel'
 current.bay.visible=view!=='op'
 current.spread(space)
 sync();resize();paint()
}
function preset(next){
 view=next;space=view==='parts'?100:0;show()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>preset(b.dataset.view)
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{
 mode=b.dataset.mode;if(view==='op')view='panel';show()
}
for(const b of document.querySelectorAll('[data-display]'))b.onclick=()=>{
 animateTest(false);spin=0;display=b.dataset.display;sync();paint()
}
$('space').oninput=e=>{
 space=Number(e.target.value)
 if(view!=='parts'){view='parts';show()}
 else{current.spread(space);sync();draw()}
}
$('pulse').onclick=()=>{
 if(!run){display='sample';preset('scope')}
 animateTest(!run)
}
$('level').oninput=paint
$('label').onchange=draw
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(viewUrl().href);$('copy').textContent='Link copied';setTimeout(()=>$('copy').textContent='Copy view link',1700)}
 catch{window.prompt('Copy this view link',viewUrl().href)}
}
controls.addEventListener('change',draw)
new ResizeObserver(resize).observe(stage)
show()
Promise.all([panels.ph.ready,panels.std.ready]).then(()=>{
 draw();document.body.dataset.ready='yes'
}).catch(()=>{$('fault').hidden=false})
document.addEventListener('visibilitychange',()=>{if(document.hidden)animateTest(false)})
