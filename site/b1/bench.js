import * as T from 'three'
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {unzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import list from './data/list.json'
const $=id=>document.getElementById(id),air=$('air'),seat=$('seat'),pick=$('pick'),search=$('search')
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,4000),canvas=document.querySelector('canvas')
let renderer,orbit,model,active,files,revision=0,blob,selected,sheet
const draw=()=>renderer?.render(scene,camera)
function reset(){
 if(!model)return
 const a=canvas.clientWidth/canvas.clientHeight,d=model.geometry.boundingSphere.radius*1.16
 camera.top=Math.max(d,d/a);camera.bottom=-camera.top;camera.right=camera.top*a;camera.left=-camera.right
 camera.zoom=1;camera.position.set(70,-172,490);camera.updateProjectionMatrix()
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
function options(wanted){
 const visible=list.filter(m=>fits(m)&&m.seat===seat.value)
 const found=visible.filter(m=>(m.id+' '+m.name).toLowerCase().includes(search.value.trim().toLowerCase()))
 assign(pick,found.map(m=>[m.id,m.id+' · '+m.name]),wanted)
 pick.disabled=!found.length
 if(!found.length)pick.add(new Option('No matches',''))
}
function seats(wanted){
 assign(seat,Array.from(new Set(list.filter(fits).map(m=>m.seat))).map(v=>[v,v]),wanted)
}
const path=(k,n='')=>'./'+(air.value==='F-4E'?'':'?variant='+(air.value==='F-14B'?'B':'BU'))+'#'+k+(n?'~'+encodeURIComponent(n):'')
function go(){
 if(!pick.value)return
 history.pushState(null,'',path(pick.value));load()
}
air.onchange=()=>{search.value='';seats(seat.value);options(active?.id);go()}
seat.onchange=()=>{search.value='';options();go()}
pick.onchange=go
search.oninput=()=>options(active?.id)
search.onkeydown=e=>{if(e.key==='Enter')go()}
search.onchange=()=>{if(pick.options.length===1&&pick.value&&pick.value!==active?.id)go()}
function highlight(){
 for(const b of document.querySelectorAll('[data-stl]')){
  b.setAttribute('aria-pressed',b.dataset.stl===selected);b.closest('tr').classList.toggle('active',b.dataset.stl===selected)
 }
}
function inspect(n,scroll=false){
 const row=active.sheets.Print.slice(1).find(x=>x[1]===n),alt=active.sheets.Options?.slice(1).find(x=>x[2]===n)
 if(!row&&!alt)return
 const [qty,name,refs,size,note]=row||[alt[1],alt[2],alt[3],null,alt[4]]
 selected=name;highlight()
 history.replaceState(null,'',path(active.id,name))
 $('part').textContent=name
 $('ref').textContent=(row?'Print':alt[0])+' × '+qty+'   /   '+refs
 $('note').textContent=note;$('size').textContent=size||''
 $('report').href='https://github.com/robgrady/snappanel/issues/new?'+new URLSearchParams({title:'[B1 fit] '+active.id+' / '+name,body:[air.value+' • '+seat.value+' • '+refs,location.href,'','Print profile and material','Hardware and rig','Expected fit','Measured result in mm','Photo','Retest'].join('\n')})
 if(scroll&&innerWidth<851)$('preview').scrollIntoView({block:'start'})
 if(!files)return
 const data=files[name+'.stl']
 if(blob)URL.revokeObjectURL(blob)
 $('save').href=blob=URL.createObjectURL(new Blob([data],{type:'model/stl'}));$('save').download=name+'.stl'
 if(!renderer){$('status').textContent='WebGL unavailable. The STL is ready to download.';return}
 if(model){scene.remove(model);model.geometry.dispose();model.material.dispose()}
 const g=new STLLoader().parse(data.slice().buffer);g.computeBoundingBox()
 const bounds=g.boundingBox.getSize(new T.Vector3())
 if(!size)$('size').textContent=bounds.toArray().map(n=>Math.round(n*10)/10).join(' × ')+' mm'
 g.center();g.computeBoundingSphere()
 const detail=/Globe-|^T1-|Dial-|Relief-|Knob-|Wheel-|Flag-|Static-watch|Strip-|Counter-|Index-cap|Readout/.test(name)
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
 const hints={Print:'Select a filename to rotate the part or download its STL. Quantities cover one passive assembly.',Buy:'Select one mounting route. Screen and Physical are alternative donor plans. Verify sizes before ordering.',Cut:'Measure on the bench. Stock dimensions and lead lengths use millimetres.',Assemble:'Use this order with the current B1 quantities. Keep power disconnected.',Plates:'3MF files in the kit. One run per plate. A1 estimate with a 0.4 mm nozzle, 0.2 mm layers and generic PLA.',Positions:'Selected part origins in mm. Z points toward the user. '+(active.rev==='R4'?'Center origin. Y up. Positive angles counterclockwise.':'Top left origin. Y down. Positive angles clockwise.'),Options:'Select an optional STL to inspect it. These pieces are outside the default count.'}
 $('hint').textContent=hints[tab]||'Reference for a working version. Verify exact components and unpowered continuity before use.'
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
 const id=++revision,[key,part]=location.hash.slice(1).split('~')
 const m=list.find(v=>v.id===key)||list.find(v=>v.id==='FP-04')
 const variant=new URLSearchParams(location.search).get('variant')==='BU'?'F-14B(U)':'F-14B'
 air.value=m.air.split(' / ').includes(variant)?variant:m.air.split(' / ')[0]
 const v=air.value==='F-14B'?'B':'BU'
 seats(m.seat);search.value='';options(m.id)
 $('stamp').textContent=[air.value,m.seat,m.id].join('   /   ')
 document.title=m.name+' · B1 | SnapPanel';$('title').textContent=m.name
 $('stats').textContent=m.count+' printed pieces   ·   '+m.plates+' plates   ·   about '+m.grams+' g of PLA'
 $('aircraft').href='../aircraft/#'+(m.rev==='R4'?'f4e':'f14'+v.toLowerCase())+'/'+m.id
 $('kit').href=m.kit;$('bom').href='bom/'+m.id+'.xlsx';$('pdf').href='guides/'+m.id+'.pdf'
 $('assembly').href=m.rev==='R4'?'../front/assembly/#'+m.id:'../flight/?variant='+v+'#'+m.id
 $('mounted').href=m.rev==='R4'?'../front/print/#'+m.id:'../?rig=mts&aircraft='+(v==='B'?'f14':'kitBU')+'#view=front&panel='+(m.seat==='RIO'?'kit'+v+'Rio':v==='B'?'f14':'kitBU')+'&detail='+m.id
 $('status').textContent='Loading print files…';files=null;selected=null;$('save').removeAttribute('href')
 if(model){scene.remove(model);model.geometry.dispose();model.material.dispose();model=null;draw()}
 try{
  const res=await fetch(m.id+'.json'),json=await res.json()
  if(id!==revision)return
  active=json
  $('tabs').replaceChildren(...Object.keys(active.sheets).map(key=>{const b=document.createElement('button');b.textContent=key;b.onclick=()=>table(key);return b}))
  const n=decodeURIComponent(part||''),option=active.sheets.Options?.some(r=>r[2]===n)
  table(option?'Options':'Print')
  const choices=active.sheets.Print.slice(1)
  const start=option||choices.some(r=>r[1]===n)?n:choices.find(r=>/Globe-N|^T1-.*-C[0-9]+-(?!Tape)|^Dial-[a-z0-9]{4,}|Static-watch|^07-Outer|^06-HDG|Relief-/.test(r[1]))?.[1]||choices.find(r=>/^Knob-/.test(r[1]))?.[1]||choices[0][1]
  inspect(start)
  if(!part)history.replaceState(null,'',path(m.id))
  const library=await getfiles(m)
  if(id!==revision)return
  files=library
  const chosen=selected
  inspect(chosen)
  if(!part&&chosen===start)history.replaceState(null,'',path(m.id))
 }catch(e){if(id===revision){$('status').textContent='Preview unavailable. Try the fit kit ZIP.';console.error(e)}}
}
window.addEventListener('popstate',load)
load()
