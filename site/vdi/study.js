import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import archive from './mesh.json'
import {makeVDI,zones} from './model.js'
const $=id=>document.getElementById(id)
const info={
  '':'Turn the two inner knobs for brightness. The outer rings set barometric pressure and contrast. Click a key to switch indications. Use Shift-click to turn a knob down. HUD brightness moves the pointer only.',
  carrier:'A 4 mm carrier with separate cutouts and four M3 mounting points. Check the full-size pattern before cutting any support.',
  visor:'A tapered recess, a relieved lower ledge and the fixed catch surround the display. The catch is a visual study.',
  display:'The 121 × 122 × 8 mm insert represents a display envelope. Check the proposed screen, ports, support and ventilation separately.',
  rotaries:'The upper pair sets HUD brightness and pressure. The lower pair sets VDI brightness and contrast. Both D1 hubs are static for the fit trial.',
  lights:'Eleven left and five right positions. Two remain blank. Lamp test previews the artwork, including the inactive ALT LOW position.',
  keys:'Three pushbuttons, each with two separate legend windows. The dry-fit backing blocks stand in for switch bodies.',
  board:'The passive SP24-A sits on 9 mm spacers. The WAGO 231 D8 tails are schematic. Keep optional outer-ring wiring separate pending allocation.'
}
if(location.protocol==='file:'){
 $('bom').href='https://robgrady.github.io/snappanel/bench/bom/vdi.xlsx'
 $('guide').href='https://robgrady.github.io/snappanel/bench/guides/vdi.pdf'
 $('kit').href='https://github.com/robgrady/snappanel/releases/download/build-b1/B1-vdi.zip'
}
function start(){
 const canvas=$('view'),scene=new T.Scene()
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,5000)
 const orbit=new OrbitControls(camera,canvas)
 orbit.enablePan=false;orbit.minZoom=.5;orbit.maxZoom=8
 const hemi=new T.HemisphereLight(0xe0edff,0x9ba4ac,1.12)
 scene.add(hemi)
 for(const [x,y,z,k,col] of [[-110,180,190,2.45,0xfff6e8],[140,10,-190,2.6,0xc4e2ff],[100,-85,65,.95,0xfce7cc]]){
    const light=new T.DirectionalLight(col,k)
    light.position.set(x,y,z)
    if(x<0){
      light.castShadow=true
      Object.assign(light.shadow.camera,{left:-151,right:151,top:160,bottom:-160,near:1,far:565})
      light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.12;light.shadow.bias=-.00012
      light.shadow.intensity=.66
    }
    scene.add(light)
 }
 const model=makeVDI(archive),s=model.state
 scene.add(model.root)
 const defaultState=JSON.stringify(s)
 const cameras={front:[0,0,1],angle:[.65,.3,1],rear:[-.32,.19,-1],explode:[1.23,.58,.65]}
 let mode='front'
 const draw=()=>renderer.render(scene,camera)
 orbit.addEventListener('change',draw)
 const group=$('focus'),slider=$('spread')
 for(const [key,value] of Object.entries(zones))group.add(new Option(value,key))
 function fit(orient=false){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   model.spread(+slider.value/100)
   model.focus(group.value)
   model.root.updateMatrixWorld(true)
   const objects=model.layers.filter(a=>a.g.visible)
   const b=new T.Box3()
   for(const o of objects)b.expandByObject(o.g,true)
   const center=b.getCenter(new T.Vector3())
   const dir=orient?new T.Vector3(...cameras[mode]):camera.position.clone().sub(orbit.target)
   camera.position.copy(center).addScaledVector(dir.normalize(),1200)
   camera.lookAt(center);camera.updateMatrixWorld()
   const a=new T.Box3(),v=new T.Vector3(),matrix=new T.Matrix4()
   for(const o of objects)o.g.traverseVisible(m=>{
     if(!m.isMesh)return
     matrix.multiplyMatrices(camera.matrixWorldInverse,m.matrixWorld)
     const p=m.geometry.attributes.position
     for(let i=0;i<p.count;i++)a.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(matrix))
   })
   const size=a.getSize(v),r=Math.max(size.y,size.x*h/w)*.537
   const aim=a.getCenter(new T.Vector3());aim.z=-1200;aim.applyMatrix4(camera.matrixWorld)
   camera.position.copy(aim).addScaledVector(dir,1200);orbit.target.copy(aim)
   Object.assign(camera,{left:-r*w/h,right:r*w/h,top:r,bottom:-r,zoom:1})
   camera.updateProjectionMatrix();orbit.update();draw()
   $('desc').textContent=info[group.value]
   $('status').textContent=(group.value?zones[group.value].toUpperCase():'VDI  /  206 × 157 mm')+'   ·   '+(Number(slider.value)?'SEPARATED':'D1')
   $('amount').textContent=slider.value+'%'
   for(const b of $('camera').querySelectorAll('[data-camera]'))b.setAttribute('aria-pressed',b.dataset.camera===mode)
 }
 function cameraMode(m){
   mode=m;slider.value=m==='explode'?85:0;fit(true)
 }
 const rows={hud:'HUD BRT',baro:'BARO SET',vdi:'VDI BRT',contrast:'VDI CONT'}
 for(const [k,title] of Object.entries(rows)){
   const l=document.createElement('label')
   l.innerHTML=title+'<input type="range" min="0" max="100" id="'+k+'"><output id="'+k+'-value"></output>'
   $('dials').append(l)
   $(k).oninput=()=>{s[k]=+$(k).value/100;refresh()}
 }
 function refresh(){
   for(const k of Object.keys(rows)){
     $(k).value=Math.round(s[k]*100)
     $(k+'-value').textContent=k==='baro'?(29.82+.2*s[k]).toFixed(2):$(k).value+'%'
   }
   for(const b of $('modes').children)b.setAttribute('aria-pressed',s.mode===b.dataset.mode)
   for(const [i,b] of [...$('buttons').children].entries()){
     b.textContent=[['COOL ON','COOL OFF'],['PREP ON','PREP OFF'],['NORM','BRST']][i][s.keys[i]]
     b.setAttribute('aria-label',['Cooling','Preparation','Missile mode'][i]+' · '+b.textContent)
   }
   model.update();draw()
 }
 function toggle(i){s.keys[i]=1-s.keys[i];refresh()}
 $('buttons').onclick=e=>{if(e.target.dataset.key!=null)toggle(+e.target.dataset.key)}
 $('modes').onclick=e=>{if(e.target.dataset.mode){s.mode=e.target.dataset.mode;refresh()}}
 $('camera').onclick=e=>{if(e.target.dataset.camera)cameraMode(e.target.dataset.camera)}
 $('fit').onclick=()=>fit()
 group.onchange=()=>cameraMode(group.value==='board'?'rear':group.value?'angle':'front')
 slider.oninput=()=>{if(+slider.value&&mode==='front'){mode='explode';fit(true)}else fit()}
 $('clear').onclick=()=>{Object.assign(s,JSON.parse(defaultState));group.value='';refresh();cameraMode('front')}
 let down
 const ray=new T.Raycaster()
 canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY])
 canvas.addEventListener('pointerup',e=>{
    if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
    const r=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)
    const hit=ray.intersectObjects(model.actions.filter(o=>o.parent.visible),false)[0]
    if(!hit)return
    const action=hit.object.userData.action
    if(action.startsWith('key'))toggle(+action.slice(-1))
    else{s[action]=Math.min(1,Math.max(0,s[action]+(e.shiftKey?-.1:.1)));refresh()}
 })
 new ResizeObserver(()=>fit()).observe(canvas)
 $('load').hidden=true;cameraMode('front');refresh()
 document.body.dataset.ready='yes'
}
try{start()}catch(e){$('load').textContent='The 3D viewer needs WebGL 2. The build guide and fit kit are available above.';console.error(e)}
