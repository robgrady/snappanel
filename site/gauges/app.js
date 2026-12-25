import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {assembly} from './assembly.js'
const $=id=>document.getElementById(id),v=(...x)=>new T.Vector3(...x)
const q=new URLSearchParams(location.search)
const pick=(k,opts)=>opts.includes(q.get(k))?q.get(k):opts[0]
let mode=pick('mode',['new','old']),view=pick('view',['angle','pilot','section','rear','service','full']),g=pick('g',['alt','vvi'])
let travel=view==='service'?T.MathUtils.clamp(Number(q.get('travel')??165)||0,0,165):0
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.OrthographicCamera(-200,200,180,-180,.1,8000)
const controls=new OrbitControls(cam,$('view')),stage=$('stage')
controls.minZoom=.28;controls.maxZoom=9;controls.zoomToCursor=true
const set=assembly(JSON.parse($('data').textContent))
set.root.position.x=203
scene.add(set.root)
const sky=new T.HemisphereLight(0xf4ffff,0xcfdad9,1.59);scene.add(sky)
for(const [x,y,z,k] of [[-240,410,390,2.38],[280,140,480,.78],[120,220,-400,1.86]]){
 const light=new T.DirectionalLight(0xfffaf2,k)
 light.position.set(x,y,z);scene.add(light)
 if(x<0){
   light.castShadow=true
   Object.assign(light.shadow.camera,{left:-300,right:300,top:285,bottom:-285,near:28,far:1300})
   light.shadow.mapSize.set(1536,1536)
   light.shadow.bias=-.00015;light.shadow.normalBias=.32
 }
}
const ns='http://www.w3.org/2000/svg'
function svg(k,attrs){
 const el=document.createElementNS(ns,k)
 for(const [key,a] of Object.entries(attrs))el.setAttribute(key,a)
 $('leaders').append(el);return el
}
const markers=Array.from({length:7},()=>{
 const el=document.createElement('div');$('pins').append(el)
 return {el,line:svg('path',{'stroke-width':1.4,fill:'none'}),dot:svg('circle',{r:3.5,stroke:'white','stroke-width':1.4})}
})
const line=svg('path',{'stroke-width':2,fill:'none',stroke:'#007969'})
function xy(p){
 const a=p.clone().project(cam)
 return [(1+a.x)*stage.clientWidth*.5,(1-a.y)*stage.clientHeight*.5]
}
function labels(){
 const w=stage.clientWidth,h=stage.clientHeight,small=w<630,old=mode==='old'
 for(const m of markers){m.el.hidden=true;m.line.style.display=m.dot.style.display='none'}
 line.style.display='none'
 if(!$('labels').checked)return
 const used=[]
 let i=0
 function pin(txt,p,dx,dy,color='#113940'){
   const [x,y]=xy(p)
   if(x<0||y<0||x>w||y>h)return
   const m=markers[i++],el=m.el
   el.hidden=false;el.textContent=txt
   const edge=el.offsetWidth/2+8
   const lx=T.MathUtils.clamp(x+dx*(small?.56:1),edge,w-edge)
   const top=view==='section'&&small?99:80
   let ly=T.MathUtils.clamp(y+dy*(small?.62:1),top,h-88)
   const ok=t=>!(lx-edge<$('caption').offsetWidth+60&&t>h-111)&&used.every(([u,j,e])=>Math.abs(lx-u)>e+edge||Math.abs(t-j)>34)
   ly=[ly,ly+37,ly-37,ly+74,ly-74].find(t=>t>=top&&t<=h-72&&ok(t))||ly
   used.push([lx,ly,edge])
   el.style.cssText='background:'+color+';left:'+lx+'px;top:'+ly+'px'
   m.line.style.display=m.dot.style.display=''
   m.line.setAttribute('stroke',color);m.line.setAttribute('d','M'+x+' '+y+' L'+lx+' '+ly)
   m.dot.setAttribute('fill',color);m.dot.setAttribute('cx',x);m.dot.setAttribute('cy',y)
 }
 const teal='#086e68',brown='#885122',red='#ad391f',a=old?[43,46]:[38,68],b=old?[43,-40]:[-44,68]
 const c=(t,x,y,z)=>v(t[0]+x,t[1]+y,z+travel)
 if(view==='section'){
   const big=g==='alt',t=big?a:b,d=big?116.46:84.38,low=t[1]-(big?41.28:28.5)
   pin((big?'ALT · 126 mm':'VVI · 94 mm'),c(t,0,0,-d*.58),65,-99,old?red:big?brown:teal)
   pin('Beam · 76 mm high',v(0,-48,-102),84,55)
   if(old)pin('Interference',v(t[0],big?10:-30,-70),123,-16,red)
   else{
    const p=v(t[0],15,-72),k=v(t[0],low,-72),[x,y]=xy(p),[u,l]=xy(k)
    line.style.display=''
    line.setAttribute('d','M'+x+' '+y+' L'+u+' '+l+' M'+(x-8)+' '+y+' h16 M'+(u-8)+' '+l+' h16')
    pin(big?'11.7 mm gap':'24.5 mm gap',v(t[0],(low+15)/2,-72),162,0,teal)
   }
   return
 }
 if(view==='full'){
   pin('PH-X2B · raised pair',v(42,68,7),-86,-97,teal)
   if(!small)pin('RW-01 · PH-X4',v(364,-47,5),97,124)
   return
 }
 if(view==='service'){
   pin('Face + gauges',v(-44,72,travel),-75,-103)
   pin('Clamps stay put',v(88,15,-92),28,-110,teal)
   pin('Face screws',v(-88,-48,travel+set.bags.position.z),-16,40)
   return
 }
 if(old){
   pin('ALT interference',v(43,9,-75),105,-97,red)
   pin('VVI interference',v(43,-33,-69),114,75,red)
   pin('Original centers',v(-43,46,0),-78,-57)
 }else if(view==='rear'){
   pin('ALT · 11.7 mm clear',v(38,47,-116),-140,-35,brown)
   pin('VVI · 24.5 mm clear',v(-44,47,-84),94,-105,teal)
   pin('Rear jaw',v(-88,-51,-120),76,58)
   if(!small)pin('No beam holes',v(121,-38,-112),-40,78)
 }else{
   pin('Altimeter',c(a,26,23,10),83,-74,brown)
   pin('Vertical speed',c(b,-13,19,10),-79,-78,teal)
   if(view==='pilot'){
     pin('IAS / Mach',v(-53,-39,.1),-108,36)
     pin('Standby attitude',v(58,-39,.1),109,36)
   }else{
     pin('Uncut beam',v(120,-23,-57),78,66)
     if(!small)pin('Clamp pair',v(96,-63,-35),54,83,teal)
   }
 }
}
function draw(){renderer.render(scene,cam);labels()}
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight
 const [aim,dir,W,H]={
   angle:[v(0,3,-31),v(.85,.35,1),420,361],
   pilot:[v(0,6,0),v(0,0,1),336,341],
   rear:[v(0,2,-63),v(.28,.24,-1),420,336],
   section:[v(0,5,-56),v(1,0,0),308,337],
   service:[v(0,8,54),v(.98,.3,.46),567,395],
   full:[v(203,-51,-30),v(.08,.2,1),1350,638]
 }[view]
 const height=Math.max(H,W*h/w)
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));renderer.setSize(w,h,false)
 cam.left=-height*w/h/2;cam.right=-cam.left;cam.bottom=-height/2;cam.top=height/2
 cam.zoom=1;cam.position.copy(aim).addScaledVector(dir.normalize(),1900)
 cam.updateProjectionMatrix();controls.target.copy(aim)
 controls.enableRotate=view!=='section'
 controls.update();draw()
}
function link(){
 return new URL('https://robgrady.github.io/snappanel/front/gauges/?'+new URLSearchParams({mode,view,g,travel}))
}
function render(reset=true){
 if(['full','service'].includes(view))mode='new'
 const old=mode==='old',cut=view==='section'
 if(view!=='service')travel=0
 set.update({original:old,travel,cut,full:view==='full'})
 set.alt.visible=!cut||g==='alt';set.vvi.visible=!cut||g==='vvi'
 const marks=set.clash
 marks.children.forEach((m,i)=>m.visible=!cut||i===(g==='alt'?0:1))
 for(const [key,val] of Object.entries({view,g,mode}))for(const b of document.querySelectorAll('[data-'+key+']'))b.setAttribute('aria-pressed',String(b.dataset[key]===val))
 $('sectionFor').hidden=!cut;$('reset').hidden=cut
 document.body.classList.toggle('old',old)
 $('travel').value=travel;$('mm').textContent=travel+' mm'
 $('intro').textContent=old?'Both gauges cross the beam on the original right-hand centers. The ghost face shows the old 66 mm holes.':'Both deep cases pass above the beam. Airspeed and standby attitude move to the shallow lower row.'
 $('metric').textContent=old?'Original case positions':'Vertical gap above beam'
 $('alt').textContent=old?'Clash':'11.7 mm';$('vvi').textContent=old?'Clash':'24.5 mm'
 const texts={
   angle:['PH-X2B · installed','Face stays at the original depth','One new face, same bay','The face is 194 mm wide and 216 mm high. The top rises 12 mm. The instrument bezels sit about 10 mm proud.'],
   pilot:['Pilot view','Static dials · illustration only','Both gauges face the pilot','An eight-sided opening follows the altimeter case. A smaller circular opening supports the VVI. The marker window stays below.'],
   section:[g==='alt'?'Altimeter section':'Vertical-speed section','Clamps and other gauge hidden','Side section through the case',g==='alt'?'The altimeter reaches 116 mm behind the plate. Its case clears the beam by 11.7 mm.':'The VVI reaches 84 mm behind the plate including its end cap. The case clears the beam by 24.5 mm.'],
   rear:['Rear access','Viewed from the monitor side','Keep cables above the beam','The case backs remain open for service. Check actual plugs, strain relief and the cable bend before connecting anything.'],
   service:['Service travel · '+travel+' mm','Support the panel before removing screws','Remove the face as a unit','Disconnect cables first. Release four face screws. Pull the panel straight toward the pilot. The two jaws on each side stay on the beam.'],
   full:['F-4E · fixed bridge','X2B installed beside the center bay','Only the X2 bay changes','The other four upper bays, lower controls and RW-01 stay in position. Check the 12 mm taller edge against your monitor sight line.']
 }
 const info=old?['Original PH-X2 · clash study','Red marks interference · virtual placement','Why the new carrier is needed','The old plate has only 56 mm in front of the beam. The altimeter will not pass through a 66 mm hole and the smaller VVI needs a new seat.']:texts[view]
 ;['caption','caption2','heading','explain'].forEach((id,i)=>$(id).textContent=info[i])
 if(location.protocol!=='file:')history.replaceState(null,'',link().search)
 if(reset)resize();else draw()
}
for(const el of document.querySelectorAll('[data-view]'))el.onclick=()=>{view=el.dataset.view;travel=view==='service'?165:0;render()}
for(const el of document.querySelectorAll('[data-mode]'))el.onclick=()=>{mode=el.dataset.mode;if(['full','service','pilot'].includes(view))view='angle';render()}
for(const el of document.querySelectorAll('[data-g]'))el.onclick=()=>{g=el.dataset.g;render()}
$('travel').oninput=e=>{const reset=view!=='service';view='service';travel=Number(e.target.value);render(reset)}
$('labels').onchange=draw
$('reset').onclick=resize
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(link().href);$('copy').textContent='Link copied';setTimeout(()=>$('copy').textContent='Copy view link',1700)}
 catch{window.prompt('Copy this view',link().href)}
}
controls.addEventListener('change',draw)
new ResizeObserver(resize).observe(stage)
render()
set.ready.then(()=>{draw();document.body.dataset.ready='yes'}).catch(()=>{$('fault').hidden=false})
