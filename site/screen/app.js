import {sizes,ratios,edges,types,templates,banks,initial,part,layout,validate,pack,unpack,dims,fmt,mm,esc} from './geometry.mjs'
import {drawing} from './art.js'
import {tilePlan,printTiles} from './tiles.js'
import {workshop} from './orbit.js'
import {check,report} from './report.js'

const $=id=>document.getElementById(id)
const site=location.protocol==='file:'?'https://robgrady.github.io/snappanel/':new URL('../',location.href).href
$('home').href=site
$('frame27').href=site+'frame/'
$('front').href=site+'front/'
const gear=new URLSearchParams(location.search).get('gear')
const rig=/^[01]{2}[nusb][01]{2}(?:\.\d{2,3}\.\d{2,3}\.\d{1,3})?$/.test(gear||'')?gear.slice(0,2)+(gear[2]==='n'?'u':gear[2])+'11'+gear.slice(5):'11u11.230.230.0'
let s=initial(),g,edge='left',selected='',angle='front',studio,valid=true,timer
const fields=['diagonal','ratio','caseW','caseH','depth','gap','maxW','maxH']
function notify(msg){
 clearTimeout(timer);$('message').textContent=msg;$('message').hidden=false
 timer=setTimeout(()=>$('message').hidden=true,5400)
}
const option=(val,name)=>'<option value="'+val+'">'+name+'</option>'
$('ratio').innerHTML=ratios.map(x=>option(x,x)).join('')
$('sizes').innerHTML=sizes.map(x=>'<button data-size="'+x+'">'+x+'″</button>').join('')
$('preset').innerHTML=option('','Custom layout')+Object.entries(templates).map(([key,[title]])=>option(key,title)).join('')
$('preset').firstChild.disabled=true
$('type').innerHTML=Object.entries(types).map(([key,[title]])=>option(key,title)).join('')
function load(state){
 s=validate(state)
 for(const id of fields)$(id).value=s[id]??''
 $('actual').checked=s.caseW!==null
 $('limits').open=!!(s.maxW||s.maxH)
 selected='';edge='left';renderList();refresh()
}
function renderList(){
 $('edges').innerHTML=edges.map(k=>'<button aria-pressed="'+(edge===k)+'" data-edge="'+k+'">'+k[0].toUpperCase()+k.slice(1)+' '+s[k].length+'</button>').join('')
 $('list').innerHTML=s[edge].map((item,i)=>{
  const p=part(item),ref=edge[0].toUpperCase()+(i+1)
  const move=(key,title,symbol,disabled)=>'<button data-act="'+key+'" aria-label="'+title+' '+ref+'" '+(disabled?'disabled':'')+'>'+symbol+'</button>'
  const edit=(j,title)=>'<label>'+title+'<input data-key="'+j+'" '+(j?'type="number" step="0.1"':'maxlength="32"')+' value="'+esc(item[j])+'"></label>'
  return '<div class="item '+(selected===ref?'selected':'')+'" data-i="'+i+'"><div class="line"><b>'+ref+' · '+(p.type==='custom'?'Custom':p.name)+'</b>'+move('prev','Move earlier','↑',!i)+move('next','Move later','↓',i===s[edge].length-1)+move('remove','Remove','×')+'</div>'+
   (p.type==='custom'?edit(0,'Name')+'<div class="custom fields">'+edit(1,'W (mm)')+edit(2,'H (mm)')+edit(3,'D (mm)')+'</div>':'<small>'+dims(p.w,p.h)+' · '+mm(p.d)+' deep</small>')+'</div>'
 }).join('')||'<p class="hint">No modules on this edge.</p>'
 $('add').disabled=s[edge].length>=5
 $('preset').value=Object.keys(templates).find(id=>edges.every(k=>JSON.stringify(banks(id)[k])===JSON.stringify(s[k])))||''
}
function show(view){
 angle=view
 if(angle!=='front'&&valid){
  $('space').hidden=false
  try{
   studio??=workshop($('space'))
   studio(g,s,angle)
  }catch(e){angle='front';notify('3D needs WebGL. The front layout and exports are available.')}
 }
 $('space').hidden=angle==='front'||!valid
 $('plane').hidden=angle!=='front'||!valid
 for(const b of $('views').children)b.setAttribute('aria-pressed',angle===b.dataset.view)
 $('tip').textContent=angle==='front'?'Select a module to edit its edge':'Drag to orbit · Scroll to zoom · Click view to reset'
 if(valid&&angle==='front')$('plane').innerHTML=drawing(g,s,{selected})
}
function refresh(){
 $('frame27').href=site+'frame/'
 const actual=$('actual').checked
 $('measures').hidden=!actual
 $('assume').textContent=actual?'Measure the case without its stand. Adjust depth below.':'Estimate adds 18 mm to width and 25 mm to height. Replace with measurements before building.'
 const next={...s}
 for(const id of fields)next[id]=id==='ratio'?$(id).value:(!actual&&id.startsWith('case'))||($(id).value===''&&id.startsWith('max')&&!$(id).validity.badInput)?null:$(id).valueAsNumber
 for(const b of $('sizes').children)b.setAttribute('aria-pressed',+b.dataset.size===next.diagonal)
 valid=false
 try{g=layout(next);s=next;valid=true}
 catch(e){$('error').textContent=e.message+' Use at most one decimal place.'}
 $('error').hidden=valid
 for(const id of ['print','save','svg','share'])$(id).disabled=!valid
 $('mts').setAttribute('aria-disabled',!valid)
 $('dimensions').hidden=!valid
 $('fit').querySelector('.stats').hidden=!valid
 $('check').classList.toggle('warn',!valid)
 if(!valid){
  $('mts').removeAttribute('href')
  $('visible').textContent=$('case').textContent='—'
  $('sheet').textContent=$('check').textContent=$('summary').textContent='Incomplete plan. '+$('error').textContent
  show('front');return
 }
 if(s.diagonal===27&&s.ratio==='16:9'&&actual)$('frame27').href=site+'frame/?width='+s.caseW+'&height='+s.caseH+'&depth='+s.depth
 $('visible').textContent=dims(g.a.w,g.a.h)
 $('case').textContent=dims(g.w,g.h)
 $('how').textContent=actual?'Case':'Est. case'
 $('summary').textContent=s.diagonal+'″ · '+s.ratio+' · '+g.pieces.length+' modules'
 $('fit').querySelector('.stats').innerHTML=[['Outside width',g.width],['Outside height',g.height],['Rear incl. rails',g.depth]].map(([k,v])=>'<div>'+k+'<strong>'+mm(v)+'</strong></div>').join('')
 const {text,caution}=check(g,s)
 $('check').textContent=text;$('check').classList.toggle('warn',!!caution)
 $('mts').href=site+'?rig=mts&gear='+rig+'&surround='+pack(s)+'#view=equipment&layer=stock'
 const r=report(g,s)
 $('schedule').innerHTML=r.web;$('sheet').innerHTML=r.print
 tileSummary()
 show(angle)
}
$('display').addEventListener('input',e=>{
 if(e.target.id==='actual'&&e.target.checked&&g&&!$('caseW').value){
  $('caseW').value=fmt(g.w);$('caseH').value=fmt(g.h)
 }
 refresh()
})
$('sizes').onclick=e=>{if(e.target.dataset.size){$('diagonal').value=e.target.dataset.size;refresh()}}
$('views').onclick=e=>{if(e.target.dataset.view)show(e.target.dataset.view)}
$('edges').onclick=e=>{if(e.target.dataset.edge){edge=e.target.dataset.edge;selected='';renderList();refresh()}}
$('preset').onchange=e=>{
 Object.assign(s,banks(e.target.value))
 edge=edges.find(k=>s[k].length)||'left'
 selected='';renderList();refresh()
}
$('add').onclick=()=>{
 const key=$('type').value
 if(s[edge].length>=5)return
 s[edge].push(key==='custom'?['My device',150,100,50]:key)
 selected=edge[0].toUpperCase()+s[edge].length
 renderList();refresh()
}
$('list').onclick=e=>{
 const op=e.target.dataset.act
 if(!op)return
 const i=+e.target.closest('[data-i]').dataset.i,a=s[edge],j=i+(op==='prev'?-1:1)
 if(op==='remove'){a.splice(i,1);selected=''}
 else{[a[i],a[j]]=[a[j],a[i]];selected=edge[0].toUpperCase()+(j+1)}
 renderList();refresh()
}
$('list').oninput=e=>{
 const j=+e.target.dataset.key,i=+e.target.closest('[data-i]').dataset.i
 s[edge][i][j]=j?e.target.valueAsNumber:e.target.value
 refresh()
}
$('plane').onclick=e=>{
 const ref=e.target.closest('[data-ref]')?.dataset.ref
 if(!ref)return
 selected=ref;edge=g.pieces.find(p=>p.ref===ref).edge
 renderList();show('front')
 document.querySelector('.selected')?.scrollIntoView({block:'nearest',behavior:'smooth'})
}
function download(data,ext,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type}));a.download='SnapPanel-'+s.diagonal+'in.'+ext
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('svg').onclick=()=>download(drawing(g,s,{template:true}),'svg','image/svg+xml')
$('save').onclick=()=>download(JSON.stringify(validate(s),null,2),'json','application/json')
function tileSummary(){
 const t=tilePlan(g,$('paper').value)
 $('tileInfo').textContent=t.nx*t.ny+' sheets · '+t.nx+' across × '+t.ny+' down · '+t.orientation+'. Print at 100% with headers off. Check the first ruler before printing the rest. Trim one edge per joint and match the crosses in the 10 mm overlap.'
}
$('paper').onchange=tileSummary
$('tile').onclick=()=>printTiles(g,s,$('paper').value)
$('print').onclick=()=>window.print()
$('open').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0]
 if(!f)return
 try{if(f.size>16000)throw Error();load(JSON.parse(await f.text()));notify('Opened '+f.name)}
 catch{notify('Unable to open this file. Choose a saved SnapPanel monitor plan (.json).')}
 e.target.value=''
}
$('share').onclick=async()=>{
 const link=site+'screen/#plan='+pack(s)
 try{await navigator.clipboard.writeText(link);notify('Plan link copied. Anyone with the link can see the layout and device names.')}
 catch{window.prompt('Copy this plan link',link)}
}
function fromLink(){
 try{load(location.hash.startsWith('#plan=')?unpack(location.hash.slice(6)):initial())}
 catch{load(initial());notify('Invalid link. Showing the default 27-inch layout.')}
}
fromLink()
window.onhashchange=()=>{if(location.hash.startsWith('#plan='))fromLink()}
