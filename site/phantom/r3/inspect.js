import * as T from 'three'
import {record} from './shared.js'

const main='https://robgrady.github.io/snappanel/'
export function inspection({canvas,camera,orbit,scene,stations,render,selectVariant,reset,restore,rig}){
 const q=new URLSearchParams(location.search),picker=document.getElementById('focusModel')
 const box=document.getElementById('selection'),open=document.getElementById('toModel'),close=document.getElementById('clearModel')
 const all=new Map()
 let selected=null,down
 for(const station of stations){
  for(const [key,obj]of station.fit.all)all.set(key,{station,obj})
  const stores=station.deck.getObjectByName('P05')
  if(stores)all.set('P05',{station,obj:stores})
 }
 for(const [id,entry] of all){
  const p=id==='P05'?{name:'P05 pilot weapons panel'}:record(id)
  picker.add(new Option(id+' · '+p.name+(['FP-30','WS-09'].includes(id)?' · Waltham':'')+(entry.obj.userData.bench?' · bench':''),id))
 }
 document.body.dataset.models=all.size
 document.body.dataset.build='R3'
 document.body.dataset.ids=[...all.keys()].join(',')
 function address(){
  const url=new URL(location.href)
  if(selected)url.searchParams.set('part',selected)
  else{
   url.searchParams.delete('part')
   if(stations.length===1)url.searchParams.set('view','panel')
  }
  if(stations.length===1)url.searchParams.set('seat',document.getElementById('seat').value)
  url.searchParams.set('rig',rig())
  url.searchParams.set('variant',document.getElementById('variant').value)
  history.replaceState(null,'',url)
 }
 function clear(){
  const old=selected;selected=null;picker.value='';box.hidden=true
  for(const s of stations){
   const m=s.fit.all.get('WS-grip')
   if(m)m.parent.visible=false
   if(s.rear)s.rear.stick.visible=true
  }
  if(old){address();delete document.body.dataset.focus;render()}
 }
 function focus(id){
  if(!all.has(id))return
  const {station,obj}=all.get(id)
  const isPanel=id==='P05'
  const p=isPanel?{w:245,h:276,name:'Pilot weapons panel'}:record(id)
  const dmas=document.getElementById('variant').value==='dmas'
  reset(station)
  clear()
  const {late,exchange:alternate}=isPanel?{late:dmas}:station.fit.prepare(id,dmas)
  if(alternate!=null)swap(alternate)
  selectVariant(late)
  const behindStick=id==='WS-07C'||id==='WS-07D'
  if(behindStick)station.rear.stick.visible=false
  selected=id;picker.value=id
  scene.updateMatrixWorld(true)
  const rot=obj.getWorldQuaternion(new T.Quaternion())
  const aim=isPanel?new T.Box3().setFromObject(obj).getCenter(new T.Vector3()):obj.getWorldPosition(new T.Vector3())
  const side=obj.userData.side
  const ray=new T.Vector3(side ? .11 : .12,side ? -.37 : .08,1).applyQuaternion(rot).normalize()
  const extent=Math.max(p.w/camera.aspect,p.h)
  const depth=Math.max(184,Math.min(320,extent*1.38))
  camera.position.copy(aim).addScaledVector(ray,depth)
  camera.fov=2*Math.atan((extent*(side?1.57:1.47)+10)/(2*depth))*180/Math.PI
  camera.updateProjectionMatrix()
  orbit.target.copy(aim);orbit.update()
  box.hidden=false
  document.getElementById('selectionName').textContent=id+'　/　'+p.name+(obj.userData.bench?' · service bench':behindStick?' · stick hidden':'')
  document.getElementById('toPrint').href=isPanel?'https://robgrady.github.io/f4e-pilot-panel/P05-Print.zip':main+'front/print/#'+id
  let bom=document.getElementById('selectionBom')
  if(!bom){
    bom=document.createElement('a')
    bom.id='selectionBom';bom.textContent='BOM ↓';bom.style.marginInline='8px'
    document.getElementById('toPrint').after(bom)
  }
  let guide=document.getElementById('selectionGuide')
  if(!guide){guide=document.createElement('a');guide.id='selectionGuide';guide.textContent='Build PDF';guide.style.marginRight='8px';bom.after(guide)}
  const workshop=location.protocol==='file:'?main:location.pathname.includes('/tandem/')?'../':'../../'
  guide.href=isPanel?'https://robgrady.github.io/f4e-pilot-panel/P05/Build%20guide.pdf':workshop+'bench/guides/'+id+'.pdf'
  bom.href=isPanel?'https://robgrady.github.io/f4e-pilot-panel/P05/P05%20BOM.csv':workshop+'bench/bom/'+id+'.xlsx'
  let record=document.getElementById('selectionB1')
  if(!record){record=document.createElement('a');record.id='selectionB1';record.textContent='Build B1';record.style.marginRight='8px';guide.after(record)}
  record.hidden=isPanel;record.href=workshop+'bench/#'+id
  open.href=isPanel?'https://robgrady.github.io/f4e-pilot-panel/':main+'front/assembly/#'+id
  open.textContent=isPanel?'P05 workshop ↗':'Inspect parts ↗'
  document.body.dataset.focus=id
  address();render()
 }
 picker.onchange=()=>{if(picker.value)focus(picker.value);else{clear();restore()}}
 close.onclick=()=>{clear();restore()}
 canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]})
 canvas.addEventListener('pointerup',e=>{
  if(!down||e.button!==0||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
  const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)
  const items=[]
  scene.traverseVisible(o=>{if(o.isMesh&&!o.material?.transparent)items.push(o)})
  const first=ray.intersectObjects(items,false)[0]?.object
  for(let o=first;o;o=o.parent)if(o.userData.module){focus(o.userData.module);return}
 })
 document.addEventListener('keydown',e=>{if(selected&&e.key==='Escape'){clear();restore()}})
 document.addEventListener('click',e=>{
  if(!selected||!e.target.closest('button')||box.contains(e.target)||['mts','sf','raise','info'].includes(e.target.id))return
  clear()
 },true)
 document.addEventListener('change',e=>{if(selected&&e.target!==picker)clear()},true)
 window.addEventListener('resize',()=>{if(selected)focus(selected)})
 for(const id of ['mts','sf','raise']){
  document.getElementById(id)?.addEventListener('click',()=>{if(selected)focus(selected)})
 }
 const exchange=document.getElementById('exchange')
 exchange.onclick=()=>swap(exchange.getAttribute('aria-pressed')!=='true')
 function swap(on){
  exchange.setAttribute('aria-pressed',String(on))
  exchange.classList.toggle('on',on)
  for(const unit of stations)unit.fit.exchange(on)
  render()
 }
 if(all.has(q.get('part')))focus(q.get('part'))
}
