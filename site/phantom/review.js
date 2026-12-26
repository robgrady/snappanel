import {openPart} from './open/model.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {instance,detailLink} from './r3/shared.js'
const $=id=>document.getElementById(id),data=JSON.parse($('data').textContent)
const home='https://robgrady.github.io/snappanel/',issues='https://github.com/robgrady/snappanel/issues'
const upstream=data[0].key.startsWith('OP-'),folder=upstream?'front/openphantom/':'front/review/'
if(upstream){
 document.title='OpenPhantom • SnapPanel review'
 document.querySelector('header span').textContent='OPENPHANTOM / F-4E'
 $('op').href=home+'front/review/';$('op').textContent='SnapPanel assemblies'
 $('seat').replaceChildren(...['All sources','Shared gauge','Pilot panel','PCB'].map((v,i)=>new Option(v,i?v:'')))
 $('origin').hidden=false
}
function related(el,label,link){
 const a=document.createElement('a');a.href=link;a.textContent=label;el.append(a)
}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,8000)
const renderer=new T.WebGLRenderer({canvas:$('scene'),alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
const orbit=new OrbitControls(camera,$('scene'))
const render=()=>renderer.render(scene,camera)
orbit.addEventListener('change',render)
scene.add(new T.HemisphereLight(0xffffff,0xb5bfd8,1.8))
for(const [x,y,z,w] of [[3,6,5,2],[-2,2,-5,2],[0,-3,2,.6]]){
 const l=new T.DirectionalLight(0xfff8eb,w);l.position.set(x,y,z);scene.add(l)
}
let p,m,targets=[],parts=[],chosen,solo=false,mode='front',noteKey='',text='',ticket='',frame=0
const num=i=>String(i+1).padStart(2,'0')
function size(){
 const {clientWidth:w,clientHeight:h}=$('stage')
 renderer.setSize(w,h,false)
 if(m)fit()
}
function fit(){
 m.root.updateMatrixWorld(true)
 const box=new T.Box3()
 for(const o of (chosen?.list||parts))if(o.visible)box.expandByObject(o)
 if(box.isEmpty())box.setFromObject(m.root)
 const v=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3())
 const aspect=$('scene').clientWidth/$('scene').clientHeight
 const extent=Math.max(5,mode==='angle'?Math.max((v.x+v.z*.72)/aspect,v.y+v.z*.42+v.x*.2):Math.max(v.x/aspect,v.y))
 const r=extent*.59
 Object.assign(camera,{left:-r*aspect,right:r*aspect,top:r,bottom:-r,zoom:1})
 camera.position.copy(center).addScaledVector(new T.Vector3(...({angle:[.62,.36,1],front:[0,0,1],back:[0,0,-1]})[mode]),1600)
 orbit.target.copy(center);camera.updateProjectionMatrix();orbit.update();render()
}
function form(){
 const id=p.key+(chosen?'-'+chosen.id:'')
 const hash=id+'~'+mode+'~'+$('spread').value+'~'+Number(solo)
 history.replaceState(null,'','#'+hash)
 const link=home+folder+'#'+hash
 if(noteKey!==id){
  noteKey=id;$('note').value='';$('kind').selectedIndex=0;$('status').textContent=''
  try{const draft=JSON.parse(localStorage.getItem('F4-review-'+id));if(draft){$('note').value=draft.note;$('kind').value=draft.kind}}catch{}
 }
 const kind=$('kind').value,title='[F-4E '+id+'] '+kind+' · '+p.name
 text=[$('tag').textContent,p.name+' / '+(chosen?.name||'Assembly'),link,'Source '+p.source,'',kind,$('note').value||'Describe the observation, expected result and evidence.'].join('\n')
 ticket=title+'\n'+text
 $('send').href=issues+'/new?'+new URLSearchParams({title,body:text})
 $('issues').href=issues+'?q='+encodeURIComponent('is:issue "'+p.key+'" in:title')
 $('link').textContent=id+' · '+(chosen?.name||'Whole assembly')
}
function select(id,alone=false){
 chosen=targets.find(t=>t.id===id)
 solo=!!chosen&&alone
 $('part').value=chosen?.id||''
 $('solo').disabled=!chosen;$('solo').setAttribute('aria-pressed',solo);$('solo').textContent=solo?'Show context':'Isolate'
 m.spread(+$('spread').value/100)
 for(const o of parts)o.visible=!solo||chosen.list.includes(o)
 if(upstream&&chosen&&p.variant==='Shared gauge'&&chosen.id.startsWith('P'))$('ref').href=p.source.replace('/tree/','/blob/')+'/'+encodeURIComponent(chosen.name+'.stl')
 else $('ref').href=p.source
 if(upstream)$('ref').textContent=chosen&&p.variant==='Shared gauge'&&chosen.id.startsWith('P')?'Original STL ↗':'Upstream folder ↗'
 $('detail').textContent=chosen?chosen.name+' · '+chosen.list.length+' visible model elements. '+(chosen.info||''):'Choose a control, layer or individual piece. Separation shows the model structure and does not establish an assembly sequence.'
 fit();form()
}
function index(){
 parts=[];targets=[]
 const add=(id,name,list,info='')=>{if(list.length)targets.push({id,name,list,info})}
 m.root.updateMatrixWorld(true)
 m.root.traverseVisible(o=>{if(o.isMesh)parts.push(o)})
 const under=(o,g)=>{for(;o;o=o.parent)if(o===g)return true;return false}
 const within=g=>parts.filter(o=>under(o,g))
 if(!upstream)for(const [id,,label,type,,,opening] of m.p.refs){
  add(id,label,m.layers.filter(l=>l.id===id).flatMap(l=>within(l.g)),type+' · '+opening)
 }
 else if(!p.dial)for(const [i,q] of p.controls.entries()){
  const id='C'+num(i)
  const list=parts.filter(o=>{
   for(let a=o;a;a=a.parent)if(a.name.startsWith(id+' '))return true
   return false
  })
  const near=parts.filter(o=>{
   const b=new T.Box3().setFromObject(o),v=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3())
   return Math.abs(v.x-(q.x-p.w/2))<1&&Math.abs(v.y-(p.h/2-q.y))<1&&s.x<=q.w+12&&s.y<=q.h+12
  })
  add(id,q.n,[...new Set([...list,...near])],'Opening '+q.hole.join(' × ')+' mm')
 }
 for(const [i,l] of m.layers.entries())add('L'+num(i),l.g.name,within(l.g))
 for(const [i,o] of parts.entries())add('P'+num(i),o.name||o.parent.name||o.geometry.type,[o])
 $('part').replaceChildren(new Option('Whole assembly',''))
 for(const t of targets)$('part').add(new Option(t.id+' · '+t.name,t.id))
}
function show(key,part='',view='front',spread=0,alone=false){
 const token=++frame
 document.body.removeAttribute('data-ready')
 if(m){
  scene.remove(m.root)
  m.root.traverse(o=>{o.geometry?.dispose();for(const mat of [o.material].flat())if(mat?.map||upstream){mat?.map?.dispose();mat?.dispose()}})
 }
 p=data.find(v=>v.key===key)||data.find(v=>v.key==='FP-04')||data[0]
 $('r2').href=home+'front/assembly/#'+(upstream?p.related[0].split('-C')[0]:p.key)
 $('pick').value=p.key
 const adi=p.key==='FP-04',side=p.key.startsWith('PH-'),rear=p.key.startsWith('WS-'),ready=[]
 m=upstream?openPart(p,ready):instance(p.key,ready)
 $('installed').hidden=upstream
 if(!upstream){
  $('installed').href=detailLink(p.key)
  document.body.dataset.build='R3';document.body.dataset.model=m.root.name
 }
 scene.add(m.root)
 $('tag').textContent=(rear?'WSO':side?'Pilot console':'Pilot front')+' / '+p.key+' / '+(p.variant||'Check variant')+' / R3'
 $('name').textContent=p.name+(['FP-30','WS-09'].includes(p.key)?' · Waltham A-13A-1':'')
 $('state').textContent=(adi?'Photo and CAD study':'Visual fit study')+' · Bench and DCS pending'
 if(!upstream)$('summary').textContent=(adi?'127 mm proposed face on a 146 mm carrier':(+p.w.toFixed(1))+' × '+(+p.h.toFixed(1))+' mm trial face')+'. '+(p.note||'')+' '+(adi?'Open the comparison for both build routes.':'Linked kits are earlier fit studies. Verify the artwork, shaft, clearances and wiring before building.')
 $('guide').href=home+(adi?'front/adi/':side?'workshop/#'+key:rear?'front/wso/#'+key:'front/components/#'+key)
 $('guide').textContent=adi?'Compare real ADI ↗':'Fit kit and guide ↗'
 $('ref').href=p.source
 $('related').replaceChildren()
 if(upstream){
  $('byline').hidden=false
  const creator=p.variant==='Shared gauge'?'Des (Des-mundo)':'Biggus (Biggus22)'
  $('byline').textContent='OpenPhantom · '+creator+' · '+p.key
  $('tag').textContent='OpenPhantom / '+p.key+' / '+p.variant+' / 1e88154'
  $('state').textContent='Source review · Integration untested'
  $('summary').textContent=p.note+(p.board?' Top and bottom are Gerber previews. Separation is illustrative. Use original fabrication data.':' Review colors and exploded spacing are illustrative. Confirm installation before fabrication.')
  $('guide').href=home+'front/review/#'+p.related[0]
  $('guide').textContent='Compare '+p.related[0]
  $('ref').textContent='Upstream folder ↗'
  for(const k of p.related.slice(1))related($('related'),'Compare '+k,home+'front/review/#'+k)
  for(const k of p.other)related($('related'),data.find(d=>d.key==='OP-'+k).name,'#OP-'+k)
  if(['OP-ALT','OP-VVI'].includes(key))related($('related'),'X2B carrier fit ↗',home+'front/gauges/')
  $('files').replaceChildren()
  related($('files'),'View credits and review notes','https://github.com/robgrady/snappanel/tree/main/site/phantom/open')
  related($('files'),'All source files',home+'front/openphantom/files.json')
  for(const [name,url] of Object.entries(p.links))related($('files'),name,url)
  $('origin').open=true
 }else{
  for(const t of p.documents||[])related($('related'),t.label,t.url)
  for(const t of p.upstream||[])related($('related'),'OpenPhantom · '+t.name,home+'front/openphantom/#'+t.key)
 }
 index();mode=['front','back','angle'].includes(view)?view:'front';$('spread').value=+spread||0
 select(part,alone)
 Promise.all(ready).then(()=>{if(token===frame){render();document.body.dataset.ready=p.key}})
}
function menu(change){
 const entries=data.filter(q=>(upstream?q.variant.startsWith($('seat').value):q.key.startsWith($('seat').value))&&(q.key+' '+q.name+(['FP-30','WS-09'].includes(q.key)?' Waltham A-13A-1 ':' ')+q.controls.map(c=>c.n).join(' ')).toLowerCase().includes($('query').value.toLowerCase().trim()))
 $('pick').replaceChildren(...entries.map(q=>new Option(q.key+' · '+q.name,q.key)))
 if(!entries.length){$('pick').add(new Option('No matches',''));return}
 if(change)show(entries[0].key)
}
$('seat').onchange=$('query').oninput=()=>menu(true)
$('pick').onchange=e=>{if(e.target.value)show(e.target.value)}
for(const [id,d] of [['next',1],['prev',-1]])$(id).onclick=()=>{
 const sel=$('pick');sel.selectedIndex=(sel.selectedIndex+d+sel.length)%sel.length;if(sel.value)show(sel.value)
}
$('part').onchange=e=>select(e.target.value)
$('solo').onclick=()=>select(chosen.id,!solo)
$('all').onclick=()=>select('')
$('spread').oninput=()=>{mode='angle';select(chosen?.id,solo)}
$('explode').onclick=()=>{mode='angle';$('spread').value=100;select('')}
$('reset').onclick=()=>{mode='front';$('spread').value=0;select('')}
for(const v of ['front','angle','back'])$(v).onclick=()=>{mode=v;fit();form()}
$('expand').onclick=()=>{$('expand').textContent=document.body.classList.toggle('wide')?'Restore':'Expand ↗'}
$('copy').onclick=async()=>{const link=home+folder+location.hash;try{await navigator.clipboard.writeText(link);$('link').textContent='View link copied'}catch{$('link').textContent=link}}
$('kind').onchange=$('note').oninput=()=>{
 form()
 try{localStorage.setItem('F4-review-'+noteKey,JSON.stringify({kind:$('kind').value,note:$('note').value}));$('status').textContent='Draft saved locally'}catch{$('status').textContent='Use Save note to keep a copy'}
}
$('save').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ticket],{type:'text/plain'}));a.download=noteKey+'-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
let start
$('scene').addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]})
$('scene').addEventListener('click',e=>{
 if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>4)return
 const r=$('scene').getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera({x:(e.clientX-r.x)/r.width*2-1,y:1-2*(e.clientY-r.y)/r.height},camera)
 const o=ray.intersectObjects(parts.filter(t=>t.visible&&!t.material?.transparent),false)[0]?.object
 if(o)select('P'+num(parts.indexOf(o)),solo)
})
function load(){
 menu(false)
 const [target,v,s,a]=location.hash.slice(1).split('~')
 const id=data.some(x=>x.key===target)?null:target.match(/-([CLP]\d+)$/)?.[1]
 show(id?target.slice(0,-id.length-1):target,id,v,s,a==='1')
}
window.onhashchange=load
new ResizeObserver(size).observe($('stage'));size();load()
