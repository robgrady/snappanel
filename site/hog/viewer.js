import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {unzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {assembly} from '../b2/model.js'
const $=id=>document.getElementById(id),db=JSON.parse($('db').textContent)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,3500)
const canvas=$('view'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
const renderer=gl?new T.WebGLRenderer({canvas,context:gl}):null
renderer?.setPixelRatio(Math.min(devicePixelRatio,2))
const orbit=new OrbitControls(camera,canvas),draw=()=>renderer?.render(scene,camera)
orbit.addEventListener('change',draw)
scene.add(new T.HemisphereLight(0xfaffff,0xabbdcf,1.45))
for(const [x,y,z,n]of [[-2,3,1.1,2.45],[3,-2,1,1.38],[1,-3,-2,2]]){
 const light=new T.DirectionalLight(0xfff6e8,n);light.position.set(x,y,z);scene.add(light)
}
let model,m,view='face',start,kit,files,selection
function fit(){
 const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h
 if(!w||!h||!model)return
 renderer.setSize(w,h,false)
 const bounds=new T.Box3().setFromObject(model.root),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
 const spread=view==='explode'
 const d=spread?Math.max(size.y+size.z*.35+18,(size.x+size.z*.65+16)/aspect)*.55:Math.max(size.y+10,(size.x+12)/aspect)*.54
 camera.top=d;camera.bottom=-d;camera.left=-d*aspect;camera.right=d*aspect;camera.zoom=1
 camera.position.set(spread?400:0,spread?210:0,view==='loom'?-700:700).add(center)
 camera.up.set(0,1,0);camera.updateProjectionMatrix();orbit.target.copy(center);orbit.update();draw()
}
function dispose(){
 if(!model)return
 scene.remove(model.root)
 model.root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
}
function select(ref){
 $('contact').value=ref;selection=ref
 model?.highlight(ref)
 const details=$('details');details.replaceChildren()
 const add=(s,tag='p')=>{const el=document.createElement(tag);el.textContent=s;details.append(el)}
 if(!ref){add('Select a control on the model or in the list. Check the contact routes against the reference and the supplied wiring table.');draw();return}
 const [,src,type,note]=m.sheets.Reference.find(a=>a[0]===ref)
 add(src,'h3');add(type+' · '+note)
 const z=m.sheets.Wiring.slice(1).filter(r=>r[1]===ref&&r[2]!=='OPEN')
 for(const [pcb,,dir,p,q,plug,host] of z)add(dir+'  ·  PCB '+pcb+'  ·  '+p+' → '+q+'  ·  '+plug+'  ·  '+host,'code')
 draw()
}
function refresh(){
 if(!renderer){
  canvas.hidden=true;canvas.style.display='none'
  $('hint').textContent='WebGL 2 unavailable. Use the illustrated PDF face map and the input list below.'
  for(const button of document.querySelectorAll('[data-mode],#reset'))button.disabled=true
  select('');return
 }
 dispose();model=assembly(m,files,view)
 if(view==='explode')model.spread(.65)
 scene.add(model.root)
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===view))
 $('hint').textContent=({loom:'Rear schematic · Contacts and boards are spread out for clarity.',service:'Independent board supports · Board and backplate fit remain open.',face:'Drag to orbit · Scroll to zoom · Select a control to trace it.',explode:'Parts separated for review · Offsets do not represent installed gaps.'})[view]
 $('contact').disabled=view==='service'
 select(view==='service'?'':selection||'');fit()
}
function load(){
 const id=$('module').value
 m=db[id].meta;kit=Uint8Array.from(atob(db[id].zip),c=>c.charCodeAt(0))
 const pack=unzipSync(kit)
 files=Object.fromEntries(Object.entries(pack).filter(([k])=>k.endsWith('.stl')).map(([k,b])=>[k.split('/').pop(),b]))
 $('name').textContent=m.name
 $('about').textContent=m.note
 $('plates').replaceChildren(...m.sheets.H2C.slice(1).map(([file,wall,support,grams])=>{
  const row=document.createElement('div'),label=document.createElement('strong')
  label.textContent=file.slice(('B3-'+id+'-').length)
  row.append(label,wall+' · '+(support==='Off'?'No support':support)+' · '+grams+' g');return row
 }))
 $('sample').onclick=()=>save(Uint8Array.from(atob($('coupon').textContent),c=>c.charCodeAt(0)),'HG-Q.zip')
 $('book').onclick=()=>save(pack[m.id+'.xlsx'],m.id+'.xlsx')
 $('report').href='https://robgrady.github.io/snappanel/roadmap/#test=SP-14&build=B3&part='+encodeURIComponent('A-10C II B3 '+id+' / HG-Q')+'&stage=Print'
 $('stats').textContent=m.width+' × '+m.height+' mm   /   '+(m.sheets.Controls.length-1)+' positions   /   '+(m.sheets.Checks.length-1)+' inputs   /   '+m.ports+' D8 pairs'
 $('contact').replaceChildren(new Option('All positions',''),...m.sheets.Controls.slice(1).map(([r,n])=>new Option(r+' · '+n,r)))
 $('buy').hidden=!id.endsWith('A4')
 $('download').onclick=()=>save(kit,m.kit);$('guide').onclick=()=>save(pack[m.id+'.pdf'],m.id+'.pdf')
 selection='';view='face';refresh();setupCheck()
}
function save(bytes,n){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([bytes]))
 a.download=n;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('contact').onchange=()=>select($('contact').value)
$('module').onchange=()=>{location.hash=$('module').value}
function navigate(){
 const key=location.hash.slice(1)
 $('module').value=Object.hasOwn(db,key)?key:'pilot-HG-A4'
 load()
}
window.addEventListener('hashchange',navigate)
$('reset').onclick=fit
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{view=b.dataset.mode;refresh()}
canvas.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY])
canvas.addEventListener('pointerup',e=>{
 if(view==='service'||!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
 const ray=new T.Raycaster(),r=canvas.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
 const a=ray.intersectObject(model.root,true).find(o=>o.object.visible&&/^C\d+$/.test(o.object.userData.ref))
 if(a)select(a.object.userData.ref)
})
let observed=new Map(),held=null,frame=0,ready=false,conflict=false,identity=''
const bankOf=r=>r[3].split(' ')[0]
function setupCheck(){
 observed.clear()
 $('probe').open=false
 const banks=[...new Set(m.sheets.Checks.slice(1).map(bankOf))]
 $('bank').replaceChildren(...banks.map(v=>new Option(v,v)))
 pause()
}
function pads(){try{return Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{return []}}
function pause(){
 cancelAnimationFrame(frame)
 held=null;ready=false;conflict=false;identity=''
}
function scan(){
 pause()
 if(!$('probe').open)return
 const prev=$('device').value,choices=pads()
 $('device').replaceChildren(...choices.map(g=>new Option(g.id+' · '+g.buttons.length+' buttons',String(g.index))))
 if(choices.some(g=>String(g.index)===prev))$('device').value=prev
 listen()
}
function listen(){
 pause()
 if(!$('probe').open)return
 const checks=m.sheets.Checks.slice(1).filter(r=>bankOf(r)===$('bank').value)
 const poll=()=>{
  const pad=pads().find(g=>String(g.index)===$('device').value)
  let status=''
  if(!pad){ready=false;held=null;status='No controller. Activate a gamepad, then rescan.'}
  else{
   const signature=pad.index+' '+pad.id
   if(signature!==identity){ready=false;held=null;identity=signature}
   const buttons=pad.buttons.flatMap((v,i)=>v.pressed?[i+1]:[])
   if(!buttons.length){
    if(ready&&!conflict&&held)observed.set(held[3],[new Date().toISOString(),signature])
    ready=true;held=null;conflict=false;status='Neutral'
   }else if(!ready){status='Release all contacts to begin.'}
   else{
    const row=checks.find(r=>r[3].endsWith(' IN'+String(buttons[0]).padStart(2,'0')))
    if(buttons.length!==1||!row||(held&&held!==row))conflict=true
    if(conflict)status='Overlap or unmapped button. Release and retry.'
    else{
     if(!held){held=row;if(view==='service'){view='face';refresh()}select(row[0])}
     status=row[1]+' · '+row[2]+' down'
    }
   }
   if(pad.buttons.length<checks.length)status+=' · Device reports only '+pad.buttons.length+' buttons.'
  }
  const text=checks.filter(r=>observed.has(r[3])).length+' / '+checks.length+' observed here · '+observed.size+' overall · '+status
  if($('result').textContent!==text)$('result').textContent=text
  frame=requestAnimationFrame(poll)
 }
 poll()
}
$('bank').onchange=$('device').onchange=listen
$('probe').ontoggle=$('rescan').onclick=scan
$('wipe').onclick=()=>{observed.clear();listen()}
$('log').onclick=()=>{
 const rows=m.sheets.Checks.map((r,i)=>{
  if(!i)return ['Study',...r,'UTC','Device']
  const a=[...r],hit=observed.get(r[3])
  if(hit)a[10]='Observed'
  return ['B3 '+m.id,...a,...(hit||['',''])]
 })
 const csv=rows.map(r=>r.map(x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 save(new TextEncoder().encode('\ufeff'+csv),m.id+'-review.csv')
}
new ResizeObserver(fit).observe(canvas)
navigate()
