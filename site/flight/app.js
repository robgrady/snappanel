import {reference} from './reference.mjs'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {roster,readBin,instrument,stationLink} from './model.js'
const $=id=>document.getElementById(id),canvas=$('view'),plane=$('plane'),seat=$('seat'),pick=$('module')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,3500),orbit=new OrbitControls(camera,canvas)
scene.add(new T.HemisphereLight(0xfff9ed,0xb4c4cf,1.89))
for(const [x,y,z,i]of [[-2,4,4,2.2],[3,1,-2,1.8],[4,-1,2,.65]]){
 const light=new T.DirectionalLight(0xfff9eb,i);light.position.set(x,y,z);scene.add(light)
}
const params=new URLSearchParams(location.search)
let current,model,schedules,index=0,url='',pose='Front',revision=0
function draw(){renderer.render(scene,camera)}
function fit(){
 if(!model)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h,false)
 model.root.updateMatrixWorld(true)
 const bound=new T.Box3()
 model.root.traverseVisible(o=>{
  if(o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   bound.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}
 })
 if(bound.isEmpty())return
 const center=bound.getCenter(new T.Vector3())
 const d=({Front:[0,0,1],Rear:[0,0,-1],Angle:[.53,.27,1],Explode:[.97,.33,.61]})[pose]
 camera.position.copy(center).add(new T.Vector3(...d).normalize().multiplyScalar(1050));camera.zoom=1
 orbit.target.copy(center);orbit.update();camera.updateMatrixWorld()
 const ext=bound.applyMatrix4(camera.matrixWorldInverse).getSize(new T.Vector3())
 const r=Math.max(ext.y,ext.x*h/w)*.56
 Object.assign(camera,{top:r,bottom:-r,left:-r*w/h,right:r*w/h})
 camera.updateProjectionMatrix();draw()
}
orbit.addEventListener('change',draw)
new ResizeObserver(fit).observe(canvas)
function position(label){
 pose=label
 model.showWires?.(label==='Rear')
 if(model.showWires)model.highlight($('feature').value)
 $('spread').value=label==='Explode'?100:0
 model.spread(+$('spread').value/100)
 for(const e of $('poses').querySelectorAll('button'))e.setAttribute('aria-pressed',e.textContent===pose)
 fit()
}
$('poses').onclick=e=>{if(model&&e.target.tagName==='BUTTON')position(e.target.textContent)}
$('spread').oninput=()=>{if(model){model.spread(+$('spread').value/100);fit()}}
function switches(){
 const {state}=model
 for(const e of document.querySelectorAll('[data-mode]'))e.setAttribute('aria-pressed',e.dataset.mode===state.mode)
 $('fault').textContent=state.fault?'Reset BIT':'Show BIT fault'
 for(const k of ['hdg','crs','bright'])$(k).value=state[k]
 $('readout').textContent=state.mode.toUpperCase()+'   /   HDG '+state.hdg+'°   CRS '+state.crs+'°   BRT '+state.bright+'%   /   '+(state.fault?'White BIT flag':'BIT clear')
 model.update();draw()
}
$('hsd').onclick=e=>{
 const s=model.state
 if(e.target.dataset.mode)s.mode=e.target.dataset.mode
 if(e.target.id==='fault')s.fault=!s.fault
 switches()
}
for(const k of ['hdg','crs','bright'])$(k).oninput=()=>{model.state[k]=+$(k).value;switches()}
let start
canvas.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY])
canvas.addEventListener('pointerup',e=>{
 if(!start||!model||Math.hypot(e.clientX-start[0],e.clientY-start[1])>4)return
 const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
 const m=ray.intersectObject(model.root,true).find(hit=>hit.object.name!=='Carrier legends')?.object
 if(!m)return
 let label=m.userData.piece||m.name||m.parent.userData.zone||current.name
 if(current.key==='hsd'){
   if(label.startsWith('14-')){model.state.fault=false;switches();return}
   if(label.startsWith('12-')){model.state.mode=model.state.mode==='test'?'nav':'test';switches();return}
   const control=({'06-HDG':'hdg','08-CRS':'crs','07-BRT':'bright'})[label]
   if(control){model.state[control]=(model.state[control]+5)%(control==='bright'?101:360);switches();return}
 }
 if(current.key.startsWith('rio-ptid')&&m.userData.ref?.startsWith('C')){isolateFeature(m.userData.ref);return}
 const ref=model.p?.pieces.find(a=>a.code===label)
 $('readout').textContent=label+(ref?'  /  '+ref.role:'')
})
function isolateFeature(ref){
 if(!model?.isolate)return
 $('feature').value=ref
 model.isolate(ref);fit()
 const s=schedules[current.key]
 const matching=type=>s[type]?.slice(1).filter(row=>row[1]===ref)||[]
 const nets=matching('Wiring'),outs=matching('Outputs')
 $('readout').textContent=ref?$('feature').selectedOptions[0].textContent+'   /   '+(nets.length?nets.filter(r=>r[2]!=='OPEN').map(r=>current.key.startsWith('rio-ptid')?r[2]+' · PCB '+r[0]+' '+r[3]+' → '+r[5]+' → '+r[6]:r[4]+' → '+r[6]).join('   '):outs.length?outs.map(r=>r[0]+' · '+r[4]).join('   /   '):'Inspect the print list'):'Complete module'
 table(nets.length?'Wiring':outs.length?'Outputs':'Print')
}
$('feature').onchange=()=>isolateFeature($('feature').value)
$('entire').onclick=()=>isolateFeature('')
function table(name){
 let rows=schedules[current.key][name]||[]
 const ref=$('feature').value
 if(ref&&['Wiring','Outputs','Controls'].includes(name))rows=rows.filter((r,i)=>i===0||r[name==='Controls'?0:1]===ref)
 if(ref&&name==='Print'&&current.key!=='hsd')rows=rows.filter((r,i)=>i===0||String(r[2]).split(', ').includes(ref))
 for(const a of $('tabs').children)a.setAttribute('aria-pressed',a.textContent===name)
 $('context').textContent=({Buy:'Choose one output route per readout. Shared equipment is counted once. Bench pieces are for fit only.',Wiring:'Solder to SP24-A inside the module. Check continuity to the numbered connector contacts with power disconnected. Proposed nets need host assignment.',Outputs:'Choose a screen or a physical mechanism per output where available. Measure the active area or sweep first.',Print:'The file ID identifies the printable solid. Print the indicated quantity. Units are millimetres.',Tests:'Record fit, continuity and simulator results separately. Use Give feedback to share a finding.'})[name]||'Use the kit revision shown above.'
 const t=document.createElement('table')
 for(const [i,row]of rows.entries()){
  const tr=t.insertRow()
  for(let v of row){
    const td=document.createElement(i?'td':'th');tr.append(td)
    if(/^https?:\/\//.test(v)){const a=document.createElement('a');a.href=v;a.textContent='Source ↗';td.append(a)}
    else td.textContent=v
  }
 }
 $('grid').replaceChildren(t);$('grid').scrollTop=0
 if(url)URL.revokeObjectURL(url)
 const data=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
 $('csv').href=url=URL.createObjectURL(new Blob(['\uFEFF'+data],{type:'text/csv'}))
 $('csv').download=current.id+'-'+name+'.csv'
}
function select(list,key){
 pick.replaceChildren(...list.map(m=>new Option(m.name,m.key)))
 pick.value=key
}
function locationFor(k){
 const variant=plane.value,tab=params.get('sheet')
 return '?variant='+variant+(tab?'&sheet='+encodeURIComponent(tab):'')+'#'+k
}
function go(k){
 params.delete('sheet')
 history.pushState({},'',locationFor(k));show()
}
function station(){
 const p=roster.filter(m=>m.use.includes(plane.value)&&m.station===seat.value)
 const defaultID=seat.value==='Pilot'?'hsd':plane.value==='B'?'rio-tid':'rio-ptid'
 go(p.find(m=>m.key===current.key)?.key||defaultID)
}
plane.onchange=seat.onchange=station;pick.onchange=()=>go(pick.value)
window.onpopstate=()=>show()
async function show(){
 const stamp=++revision,query=new URLSearchParams(location.search)
 current=roster.find(p=>p.key===location.hash.slice(1))||roster.find(p=>p.key==='hsd')
 const p=current,k=p.key,v=p.use.includes(query.get('variant'))?query.get('variant'):p.use.includes('BU')?'BU':'B'
 plane.value=v;seat.value=p.station
 select(roster.filter(m=>m.use.includes(v)&&m.station===p.station),k)
 $('title').textContent=p.name;document.title=p.name+' · SnapPanel'
 $('meta').textContent=[p.station,p.id,Math.round(p.w*10)/10+' × '+Math.round(p.h*10)/10+' mm'].join('   /   ')
 $('hub').href='../aircraft/#f14'+v.toLowerCase()+'/'+k
 const upgraded=k==='rio-ptid'||k==='rio-ptidaux'
 $('record').textContent=upgraded?'B2 · Trace & test keys':'Print parts · B1'
 $('kit').textContent=upgraded?'B2 kit ZIP':'B1 kit ZIP'
 $('kit').href=upgraded?'https://github.com/robgrady/snappanel/releases/download/build-b2/B2-'+k+'.zip':'https://github.com/robgrady/snappanel/releases/download/build-b1/B1-'+k+'.zip'
 $('record').href=upgraded?'../bench/?trace=1#'+k:'../bench/?variant='+v+'#'+k
 $('guide').href='../bench/guides/'+k+'.pdf'
 $('bom').href='../bench/bom/'+k+'.xlsx'
 $('d1').hidden=k!=='vdi';$('status').hidden=k==='vdi'
 for(const id of ['mts','simfab'])$(id).href=stationLink(p,v,id)
 $('source').href=reference(p,v)
 $('review').href='https://github.com/robgrady/snappanel/issues/new?'+new URLSearchParams({title:p.id+' · '+p.name,body:location.href+'\n\nRig and station\n\nPart ID and revision\n\nExpected / observed\n\nPhoto, measurement or reference\n\nRetest result'})
 $('features').hidden=true;$('feature').replaceChildren()
 $('hsd').hidden=true;$('readout').textContent='Loading solids…'
 if(model){scene.remove(model.root);model.root.traverse(o=>{o.material?.map?.dispose();o.material?.dispose();o.geometry?.dispose()});model=null;draw()}
 const [base,b1]=await Promise.all([readBin('./sheets.bin'),fetch('../bench/'+k+'.json').then(r=>r.json())])
 if(stamp!==revision)return
 const {Printed,BOM,Slicing,...reference}=base[k]
 schedules={[k]:upgraded?b1.sheets:{...b1.sheets,...reference,Buy:b1.sheets.Buy,Print:b1.sheets.Print}}
 $('tabs').replaceChildren(...Object.keys(schedules[k]).filter(n=>schedules[k][n].length>1).map(n=>{
   const b=document.createElement('button');b.textContent=n;b.onclick=()=>table(n);return b
 }))
 const sheet=query.get('sheet')||'Print'
 table(schedules[k][sheet]?.length>1?sheet:sheet==='Wiring'&&schedules[k].Outputs?.length>1?'Outputs':'Buy')
 $('wiring').onclick=e=>{e.preventDefault();table(schedules[k].Wiring?.length>1?'Wiring':schedules[k].Outputs?.length>1?'Outputs':'Buy');$('bench').scrollIntoView()}
 if(query.has('sheet'))$('bench').scrollIntoView()
 const kit=await instrument(k)
 if(stamp!==revision)return
 model=kit;scene.add(model.root);position('Front')
 $('readout').textContent='Drag to orbit   /   Scroll to zoom   /   Click to identify a part'
 $('note').textContent=upgraded?b1.note+' Select a key to trace its contacts. Open Trace & test keys for the rear wiring view.':(model.p?.note||'Use the D1 live controls to test brightness and warning lamps.')+' Hardware and loom positions are illustrative. Only the first local PCB is shown where space allows.'
 $('features').hidden=!model.isolate
 if(model.isolate)$('feature').replaceChildren(new Option('All parts',''),...schedules[k].Controls.slice(1).map(r=>new Option(r[0]+' · '+r[1],r[0])))
 $('hsd').hidden=k!=='hsd'
 if(k==='hsd')switches()
 canvas.dataset.module=k
}
show().catch(err=>{$('readout').textContent='Model unavailable. The kit links still work.';console.error(err)})
