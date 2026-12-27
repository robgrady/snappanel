import * as T from 'three'
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {unzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import holds from '../../quality/holds.json'
import assemblyLimits from '../../quality/assembly-limits.json'
const restricted=new Set(assemblyLimits.flatMap(g=>g.ids))
const hold06=new Set(assemblyLimits.filter(g=>g.message.startsWith('Hold 06 tray')).flatMap(g=>g.ids))
import legacy from './data/list.json'
import fleet from '../b2/data/list.json'
import {assembly,filesFor} from '../b2/model.js'
const list=[...legacy.filter(m=>!fleet.some(n=>n.id===m.id)),...fleet]
const $=id=>document.getElementById(id),air=$('air'),seat=$('seat'),pick=$('pick'),search=$('search')
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,4000),canvas=document.querySelector('canvas')
let renderer,orbit,model,active,files,revision=0,blob,selected,sheet
const draw=()=>renderer?.render(scene,camera)
function reset(){
 if(!model)return
 const a=canvas.clientWidth/canvas.clientHeight,d=model.isGroup?model.userData.radius:model.geometry.boundingSphere.radius*1.16
 camera.top=Math.max(d,d/a);camera.bottom=-camera.top;camera.right=camera.top*a;camera.left=-camera.right
 camera.zoom=1;camera.position.set(...(model.userData.camera||[70,-172,490]));camera.updateProjectionMatrix()
 orbit.target.set(0,0,0);orbit.update();draw()
}
try{
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));orbit=new OrbitControls(camera,canvas)
 orbit.minZoom=.35;orbit.maxZoom=25;orbit.addEventListener('change',draw)
 scene.add(new T.HemisphereLight(0xf6faff,0x91b5cf,1.35))
 for(const [x,y,z,n] of [[-2,3,1.1,2.45],[3,-2,1,1.38],[1,-3,-2,2]]){
  const light=new T.DirectionalLight(0xfff6e8,n);light.position.set(x,y,z);scene.add(light)
 }
 new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);reset()}).observe(canvas)
 $('reset').onclick=reset
}catch{renderer=null}
function assign(select,items,value){
 select.replaceChildren(...items.map(([v,t])=>new Option(t,v)))
 if(items.some(i=>i[0]===value))select.value=value
}
const pools=new Map()
async function getzip(key){
 const r=await fetch('stl/'+key+'.zip')
 if(!r.ok)throw Error('STL archive '+r.status)
 return unzipSync(new Uint8Array(await r.arrayBuffer()))
}
async function getfiles(m){
 const group=m.rev==='R4'?'phantom':'tomcat'
 if(!pools.has(group))pools.set(group,Promise.all([getzip(group),fetch('stl/'+group+'.json').then(r=>r.json())]).catch(e=>{pools.delete(group);throw e}))
 const [local,[common,lookup]]=await Promise.all([getzip(m.id),pools.get(group)])
 for(const [name,id]of Object.entries(lookup[m.id]))local[name]=common[id]
 return local
}
const fits=m=>m.air.split(' / ').includes(air.value)
function options(wanted,filtering=false){
 const visible=list.filter(m=>fits(m)&&m.seat===seat.value)
 const found=visible.filter(m=>(m.id+' '+m.name).toLowerCase().includes(search.value.trim().toLowerCase()))
 assign(pick,found.map(m=>[m.id,m.id+' · '+m.name]),wanted)
 pick.disabled=!found.length
 if(!found.length)pick.add(new Option('No matches',''))
 else if(filtering&&found.length>1&&!found.some(m=>m.id===wanted)){
  pick.add(new Option('Select a match · '+found.length,''),0);pick.value=''
 }
}
function seats(wanted){
 assign(seat,Array.from(new Set(list.filter(fits).map(m=>m.seat))).map(v=>[v,v]),wanted)
}
const path=(k,n='')=>'./'+(!air.value.startsWith('F-14')?'':'?variant='+(air.value==='F-14B'?'B':'BU'))+'#'+k+(n?'~'+encodeURIComponent(n):'')
function go(){
 if(!pick.value)return
 history.pushState(null,'',path(pick.value));load()
}
air.onchange=()=>{search.value='';seats(seat.value);options(active?.id);go()}
seat.onchange=()=>{search.value='';options();go()}
pick.onchange=go
search.oninput=()=>options(location.hash.slice(1).split('~')[0],true)
$('readStandard').onclick=e=>{
 e.preventDefault();$('standard').open=true;$('standard').scrollIntoView()
 $('standard').querySelector('summary').focus({preventScroll:true})
}
search.onkeydown=e=>{if(e.key==='Enter')go()}
search.onchange=()=>{if(pick.options.length===1&&pick.value&&pick.value!==active?.id)go()}
function highlight(){
 for(const b of document.querySelectorAll('[data-stl]')){
  b.setAttribute('aria-pressed',b.dataset.stl===selected);b.closest('tr').classList.toggle('active',b.dataset.stl===selected)
 }
}
function inspect(n,scroll=false){
 $('save').hidden=false
 const row=active.sheets.Print.slice(1).find(x=>x[1]===n),alt=active.sheets.Options?.slice(1).find(x=>x[2]===n)
 if(!row&&!alt)return
 const [qty,name,refs,size,note]=row||[alt[1],alt[2],alt[3],null,alt[4]]
 selected=name;highlight()
 history.replaceState(null,'',path(active.id,name))
 $('part').textContent=name
 $('ref').textContent=(row?'Print':alt[0])+' × '+qty+'   /   '+refs
 $('note').textContent=note;$('size').textContent=size||''
 $('report').href='https://github.com/robgrady/snappanel/issues/new?'+new URLSearchParams({title:(active.b2?'[B2 fit] ':'[B1 fit] ')+active.id+' / '+name,body:[air.value+' • '+seat.value+' • '+refs,location.href,'','Print profile and material','Hardware and rig','Expected fit','Measured result in mm','Photo','Retest'].join('\n')})
 if(scroll&&innerWidth<851)$('preview').scrollIntoView({block:'start'})
 if(!files)return
 const data=files[name+'.stl']
 if(blob)URL.revokeObjectURL(blob)
 $('save').href=blob=URL.createObjectURL(new Blob([data],{type:'model/stl'}));$('save').download=name+'.stl'
 if(!renderer){$('status').textContent='WebGL unavailable. The STL is ready to download.';return}
 if(model){scene.remove(model);free(model)}
 const g=new STLLoader().parse(data.slice().buffer);g.computeBoundingBox()
 const bounds=g.boundingBox.getSize(new T.Vector3())
 if(!size)$('size').textContent=bounds.toArray().map(n=>Math.round(n*10)/10).join(' × ')+' mm'
 g.center();g.computeBoundingSphere()
 const detail=(active.b2&&active.poses.find(r=>r[0]===name)?.[7]!=='')||/Globe-|^T1-|Dial-|Relief-|Knob-|Wheel-|Flag-|Static-watch|Strip-|Counter-|Index-cap|Readout/.test(name)
 const dark=new T.Color(0x24363d),light=new T.Color(0xfce8b9)
 if(detail){
  const a=g.attributes.position,c=[]
  for(let i=0;i<a.count;i+=3){
   const hi=name.includes('Globe-')?[0,1,2].every(j=>Math.hypot(a.getX(i+j),a.getY(i+j),a.getZ(i+j)+bounds.z/2)<42.22):Math.min(a.getZ(i),a.getZ(i+1),a.getZ(i+2))>bounds.z/2-.21
   const col=hi?light:dark
   for(let j=0;j<3;j++)c.push(col.r,col.g,col.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 }
 model=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:detail,color:detail?0xffffff:0xaccbca,roughness:.65,metalness:.12}))
 scene.add(model);reset();$('status').textContent=''
}
function table(tab){
 sheet=tab
 const hints={Print:'Select a filename to rotate the part or download its STL. Quantities cover one passive assembly.',Buy:'Select one mounting route. Screen and Physical are alternative donor plans. Verify sizes before ordering.',Cut:'Measure on the bench. Stock dimensions and lead lengths use millimetres.',Assemble:'Use this order with the current print quantities. Keep power disconnected.',Plates:'3MF files in the kit. One run per plate. A1 estimate with a 0.4 mm nozzle, 0.2 mm layers and generic PLA.',Positions:'Selected part origins in mm. Z points toward the user. '+(active.rev==='R4'||active.b2?'Center origin. Y up. Positive angles counterclockwise.':'Top left origin. Y down. Positive angles clockwise.'),Options:'Select an optional STL to inspect it. These pieces are outside the default count.'}
 $('hint').textContent=holds[active.id]?'On hold · Archived information for identification only.':hints[tab]||'Reference for a working version. Verify exact components and unpowered continuity before use.'
 for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.textContent===tab)
 const t=document.createElement('table'),h=t.createTHead(),body=t.createTBody()
 for(const [i,row]of active.sheets[tab].entries()){
  const tr=(i?body:h).insertRow()
  for(const [j,value]of row.entries()){
   const td=document.createElement(i?'td':'th');tr.append(td)
   if(i&&((tab==='Print'&&j===1)||(tab==='Options'&&j===2))){
    const b=document.createElement('button');b.dataset.stl=value;b.textContent=value;b.onclick=()=>inspect(value,true);td.append(b)
   }else if(/^https?:/.test(value)){const a=document.createElement('a');a.textContent='Source ↗';a.href=value;td.append(a)}
   else td.textContent=value
  }
 }
 $('grid').replaceChildren(t);$('grid').scrollTop=0;$('grid').scrollLeft=0;highlight()
}
async function load(){
 stop();$('trace').hidden=$('assemblybar').hidden=true
 const requestedTrace=new URLSearchParams(location.search).has('trace')
 const id=++revision,[key,part]=location.hash.slice(1).split('~')
 const m=list.find(v=>v.id===key)||list.find(v=>v.id==='FP-04')
 for(const id of ['tabs','grid','hint','part','ref','size','note','notice'])$(id).replaceChildren()
 $('report').removeAttribute('href')
 active=null
 const variant=new URLSearchParams(location.search).get('variant')==='BU'?'F-14B(U)':'F-14B'
 air.value=m.air.split(' / ').includes(variant)?variant:m.air.split(' / ')[0]
 const v=air.value==='F-14B'?'B':'BU'
 seats(m.seat);search.value='';options(m.id)
 $('stamp').textContent=[air.value,m.seat,m.id].join('   /   ')
 const warning=holds[m.id],status=$('quality')
 const audit=document.createElement('a'),label=document.createElement('strong')
 audit.href='../quality/#'+m.id;audit.textContent='Review evidence'
 label.textContent=warning?'On hold · Reference only':'Passive fit study'
 status.classList.toggle('hold',!!warning)
 status.replaceChildren(label,(warning?warning+' Hold off on printing or ordering parts.':'Aircraft fidelity, installed fit, electrical operation and DCS behavior need independent checks.')+' ',audit)
 if(warning&&m.air==='A-10C II'){
  const trial=document.createElement('a')
  trial.href='../hog/#'+m.id
  trial.textContent='B3 passive review and H2C sample'
  status.append(' · ',trial)
 }
 $('kit').textContent=warning?'Archive ZIP ↓':'Fit kit ZIP ↓'
 $('kit').classList.toggle('primary',!warning)
 $('bom').textContent=warning?'Archived BOM':'BOM Excel ↓'
 $('pdf').textContent=warning?'Archived PDF':'Build PDF'
 $('revision').textContent=(m.b2?'B2':'B1')+(warning?' · On hold':' · Bench trial');document.title=m.name+' | SnapPanel';$('title').textContent=m.name
 $('stats').textContent=m.count+' printed pieces   ·   '+m.plates+' plates   ·   about '+m.grams+' g of PLA'
 $('aircraft').href='../aircraft/#'+(m.rev==='R4'?'f4e':'f14'+v.toLowerCase())+'/'+m.id
 $('kit').href=m.kit;$('bom').href='bom/'+m.id+'.xlsx';$('pdf').href='guides/'+m.id+'.pdf'
 if(restricted.has(m.id)){
  $('kit').textContent='Archive ZIP ↓'
  $('kit').classList.remove('primary')
  $('pdf').textContent='Assembly restriction'
  $('pdf').href='../quality/#'+m.id
 }
 if(m.id==='modules-VP-04'||m.id==='pilot-HG-02'){
  $('pdf').href='../build/'+m.id.slice(-5)+'-Build.pdf'
  $('pdf').textContent=m.id==='modules-VP-04'?'Face review PDF':'Bench guide PDF'
 }
 $('assembly').href=m.rev==='R4'?'../front/assembly/#'+m.id:'../flight/?variant='+v+'#'+m.id
 $('mounted').href=m.rev==='R4'?'../front/print/#'+m.id:'../?rig=mts&aircraft='+(v==='B'?'f14':'kitBU')+'#view=front&panel='+(m.seat==='RIO'?'kit'+v+'Rio':v==='B'?'f14':'kitBU')+'&detail='+m.id
 if(m.b2){
   const link={'F-14B(U)':'f14bu','F-4N':'f4n','F/A-18C':'fa18c','F-16C':'f16c','A-10C II':'a10cii','F-100D':'f100d'}[m.air]
   $('aircraft').href='../aircraft/#'+link+'/'+m.id.replace(link+'-','')
   if(m.rev!=='PTID')$('mounted').href=$('assembly').href=$('aircraft').href
 }
 $('assembly').textContent=m.b2&&m.rev!=='PTID'?'Aircraft view ↗':'Assembly ↗'
 $('mounted').textContent=m.b2&&m.rev!=='PTID'?'Aircraft view':'Mounted view'
 $('save').textContent=warning?'Archive STL ↓':'STL ↓'
 $('save').classList.toggle('primary',!warning)
 const short=['LI1','LI2'].includes(m.region),tacan=['HG-tacan','HU-tacan'].includes(m.id)
 $('trayHold').hidden=!hold06.has(m.id)
 $('short').hidden=!short
 $('tacan').hidden=!tacan
 $('channels').hidden=!(m.rev==='Compact'&&m.ports)
 $('status').textContent='Loading print files…';files=null;selected=null;$('save').removeAttribute('href')
 if(model){scene.remove(model);free(model);model=null;draw()}
 try{
  if(key==='standard')$('readStandard').click()
  const res=await fetch(m.id+'.json'),json=await res.json()
  if(id!==revision)return
  if(!res.ok||json.id!==m.id)throw Error('Kit identity mismatch')
  active=json
  $('notice').textContent=warning?'Earlier files remain available to identify existing builds. Use this version for visual comparison only.':m.b2?active.note:'Print each 3MF plate once or use the STL quantities. Check hardware and service clearance on an unpowered sample.'
  if(hold06.has(m.id))$('notice').textContent='Hold the 06 tray. Review other parts separately. Skip any grouped plate containing the tray.'
  if(active.region==='LI1'||active.region==='LI2')$('notice').textContent='Stop at the tray step. The supplied 06 tray blocks the ties in these short bays. Check the SP8-A trial under Hardware.'
  $('tabs').replaceChildren(...Object.keys(active.sheets).map(key=>{const b=document.createElement('button');b.textContent=key;b.onclick=()=>table(key);return b}))
  const n=decodeURIComponent(part||''),option=active.sheets.Options?.some(r=>r[2]===n)
  table(option?'Options':'Print')
  const choices=active.sheets.Print.slice(1)
  const start=option||choices.some(r=>r[1]===n)?n:choices.find(r=>/Globe-N|^T1-.*-C[0-9]+-(?!Tape)|^Dial-[a-z0-9]{4,}|Static-watch|^07-Outer|^06-HDG|Relief-/.test(r[1]))?.[1]||choices.find(r=>/^Knob-/.test(r[1]))?.[1]||choices[0][1]
  inspect(start)
  if(!part)history.replaceState(null,'',path(m.id))
  const library=await (m.b2?filesFor(m.id,'./'):getfiles(m))
  if(id!==revision)return
  files=library
  if(m.b2){
   prepare()
   if(!part&&selected===start){
    const trace=m.ports&&requestedTrace
    showAssembly(trace?'loom':'face')
    if(trace)table('Wiring')
    return
   }
  }
  const chosen=selected
  inspect(chosen)
  if(!part&&chosen===start)history.replaceState(null,'',path(m.id))
 }catch(e){if(id===revision){$('status').textContent='Preview unavailable. Try the fit kit ZIP.';console.error(e)}}
}

let currentAssembly,testing=0,seen=new Set(),was=[],blocked=[],held=new Set()
function free(object){
 currentAssembly=null
 object.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
}
function showAssembly(mode){
 if(!files||!active?.b2||!renderer)return
 if(model){scene.remove(model);free(model)}
 selected='';highlight()
 currentAssembly=assembly(active,files,mode)
 model=currentAssembly.root
 if(mode==='explode')currentAssembly.spread(1)
 const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3())
 model.position.sub(box.getCenter(new T.Vector3()))
 model.userData.radius=Math.max(size.x,size.y,size.z)*.58
 model.userData.camera=mode==='loom'?[0,-35,-610]:mode==='explode'?[400,-205,280]:[0,-3,540]
 scene.add(model);reset()
 $('part').textContent=({face:'Face assembly',explode:'Exploded assembly',service:'Board mounts',loom:'Rear wiring diagram'})[mode]
 $('size').textContent=mode==='loom'?'Signal colors follow the board rows. Light wires show returns.':''
 $('ref').textContent=active.id+' / '+(mode==='loom'?'Proposed routes':'Print geometry')
 $('note').textContent=mode==='loom'?'Routing is schematic. Boards are spread out for tracing. Use the wiring schedule for pin numbers and measure actual wire lengths on your rig.':mode==='service'?'Independent bench layout. Check rear clearance on the rig.':'Select an STL from Print to download a single part.'
 $('save').hidden=true;$('status').textContent=''
 $('report').href='https://github.com/robgrady/snappanel/issues/new?'+new URLSearchParams({title:'[B2] '+active.id+' • '+mode,body:active.url+'\n\nSetup and revision\nExpected result\nObserved result\nMeasurements and photos\n'})
 history.replaceState(null,'','./'+(mode==='loom'?'?trace=1':'')+'#'+active.id)
 if(mode==='loom'){table('Wiring');trace($('contact').value)}
}
function trace(ref){
 if(!active?.b2)return
 $('contact').value=ref
 currentAssembly?.highlight(ref)
 $('nets').replaceChildren()
 if(!ref)$('nets').textContent='Showing all inputs. Choose a control to isolate its signal and return paths.'
 const label=active.sheets.Controls.find(r=>r[0]===ref)?.[1]
 for(const [b,id,t,p,q,plug,host]of active.sheets.Wiring.slice(1)){
  if(!ref||id!==ref||t==='OPEN')continue
  const div=document.createElement('div')
  div.textContent=label+' '+t+' → PCB '+b+' · '+p+' → '+q+' → '+plug+' → '+host
  $('nets').append(div)
 }
 for(const button of $('probe').children)button.setAttribute('aria-pressed',button.value===ref)
 draw()
}
function prepare(){
 $('assemblybar').hidden=false;$('service').hidden=!active.ports
 $('trace').hidden=!active.ports
 if(!active.ports)return
 const rows=active.sheets.Controls.slice(1).filter(c=>active.sheets.Wiring.some(a=>a[1]===c[0]&&a[2]!=='OPEN'))
 assign($('contact'),[['','All inputs'],...rows.map(([r,t])=>[r,r+' · '+t])])
 $('probe').replaceChildren()
 for(const [ref,t,kind]of rows)if(kind==='Key'){
  const b=document.createElement('button');b.value=ref;b.textContent=t
  b.onclick=()=>{if(!currentAssembly)showAssembly('face');trace(ref)}
  $('probe').append(b)
 }
 $('padtest').hidden=active.rev!=='PTID'
 trace('')
}
$('contact').onchange=()=>{if(!currentAssembly)showAssembly('face');trace($('contact').value)}
$('whole').onclick=()=>showAssembly('face')
$('explode').onclick=()=>showAssembly('explode')
$('service').onclick=()=>showAssembly('service')
$('rear').onclick=()=>showAssembly('loom')
let down
canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY])
canvas.addEventListener('pointerup',e=>{
 if(!currentAssembly||!active.ports||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
 const ray=new T.Raycaster(),r=canvas.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
 const ref=ray.intersectObject(model,true)[0]?.object.userData.ref
 if([...$('contact').options].some(o=>o.value===ref))trace(ref)
})
function stop(){
 cancelAnimationFrame(testing);testing=0
 $('game').hidden=true;seen.clear();was=[];blocked=[];held.clear()
 for(const b of $('probe').children){delete b.dataset.seen;delete b.dataset.down}
}
function pads(){try{return Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{return []}}
function start(){
 const prev=$('devices').value
 stop();$('game').hidden=false
 assign($('devices'),pads().map(p=>[String(p.index),p.id+' • '+p.buttons.length+' buttons']),prev)
 const buttons=[...$('probe').children],n=buttons.length
 const tick=()=>{
  const g=pads().find(a=>String(a.index)===$('devices').value)
  if(g){
   const input=g.buttons.map(b=>b.pressed),total=input.filter(Boolean).length
   if(!was.length)blocked=input.slice()
   for(let i=0;i<n;i++){
    const b=buttons[i]
    if(input[i]){
     b.dataset.down=''
     if(total>1)blocked[i]=true
     if(!was[i]&&!blocked[i]){held.add(i);if(!currentAssembly)showAssembly('face');trace(b.value)}
    }else{
     delete b.dataset.down
     if(was[i]&&held.has(i)&&!blocked[i]&&!total){seen.add(i);b.dataset.seen=''}
     held.delete(i);blocked[i]=false
    }
   }
   was=input
   $('response').textContent=seen.size+' / '+n+' single press and release cycles observed. '+(input.length<n?'This device reports only '+input.length+' buttons. ':'')+(total>1?'Multiple inputs. Release all buttons and retry. ':total?'Down • '+input.flatMap((v,i)=>v?[buttons[i]?.textContent||'Other #'+(i+1)]:[]).join(', '):'Use controller buttons 1–'+n+' in the order above. Check the displayed label against each physical key. ')+'Browser inputs only. DCS bindings require a separate test.'
  }else{
   was=[];blocked=[];held.clear()
   for(const b of buttons)delete b.dataset.down
   $('response').textContent='No controller input. Activate a gamepad button, release it and select Rescan. A keyboard-only controller will not appear here.'
  }
  testing=requestAnimationFrame(tick)
 }
 tick()
}
$('devices').onchange=$('scan').onclick=$('padtest').onclick=start
$('recordtest').onclick=()=>{
 const rows=[['Kit','Control','Ref','Button','PCB','NO pad','COM pad','NO contact','Return','Proposed host','Browser cycle','Meter','DCS','UTC']]
 const now=new Date().toISOString()
 for(const [i,b]of [...$('probe').children].entries()){
  const [no,com]=active.sheets.Wiring.filter(row=>row[1]===b.value)
  rows.push([active.id,b.textContent,b.value,i+1,no[0],no[3],com[3],no[5],com[5],no[6],seen.has(i)?'Observed':'Pending','Pending','Pending',now])
 }
 const a=document.createElement('a')
 const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 a.href=url;a.download='B2-'+active.id+'-input-check.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
$('stoptest').onclick=stop
window.addEventListener('popstate',()=>{if(location.hash==='#standard')$('readStandard').click();else load()})
load()
