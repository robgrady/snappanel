const $=id=>document.getElementById(id)
const {planes,labels,models}=JSON.parse($('data').textContent)
$('data').remove()
const mobile=matchMedia('(max-width:760px)')
let plane,item,display,revision=0,copyTimer
const rig=$('rig')
const requested=new URLSearchParams(location.search).get('rig')
if(['simfab','desk','mts'].includes(requested))rig.value=requested
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const locationOf=p=>[p.seat,p.area,p.station,p.variant].filter(Boolean).join(' · ')
const node=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el}
const link=(label,path)=>{
  const a=node('a',label)
  // Full-aircraft models have two rigs. The four-bay desktop cannot host a complete layout.
  a.href=path.replace('rig=RIG','rig='+(rig.value==='simfab'?'simfab':'mts')).replace('rig=HOST','rig='+(rig.value==='simfab'?'sf':'mts'))
  if(/\.(stl|3mf|step|csv|zip|xlsx)(#|$)/i.test(path))a.download=''
  return a
}
const address=p=>'#'+plane.id+'/'+p.id
const addLinks=(el,links)=>el.replaceChildren(...links.map(pair=>link(...pair)))
function context(){
  $('views').replaceChildren(...plane.views.map(pair=>link(...pair)))
  if(plane.id==='a10cii')$('views').prepend(link('B3 · Four updated controls in 3D','../hog/'))
  const scope=[plane.id==='a10cii'?'B2 hold on both MFCDs, the UFC and CDU. See Quality review before using earlier files.':null,plane.note,rig.value==='desk'?'Full cockpit views use MTS. A desk holds only four side bays.':null].filter(Boolean)
  $('scope').hidden=!scope.length
  $('scope').textContent=scope.join(' ')
  $('tools').hidden=!plane.links.length
  addLinks($('links'),[...plane.links,['Quality review','../quality/']])
  if(plane.id==='f4e'){
    const text=node('p','Biggus (Biggus22), Des (Des-mundo) and the dedicated ')
    text.append(link('OpenPhantom team','https://github.com/Biggus22/OpenPhantom'),' are working to build fully functional Phantom simulator cockpits.')
    $('links').append(text)
  }
}
function resources(p){
  $('startBuild').href='../picker/?rig='+rig.value+'#item/'+plane.id+'/'+p.id
  $('files').replaceChildren()
  if(p.hold){
    const alert=node('div',''),body=node('p',p.hold+' Hold off on printing or ordering parts.')
    alert.className='qualityHold'
    alert.append(node('strong','On hold · Reference only'),body,link('Review evidence','../quality/#'+p.b2))
    if(plane.id==='a10cii')alert.append(' · ',link('Open the B3 passive trial','../hog/#'+p.b2))
    $('files').append(alert)
  }
  for(const key of ['model','print','wire','guide','extra']){
    const entries=p.actions.filter(([kind])=>kind===key).map(([,label,url])=>[label,url])
    if(key==='extra'){
      const w2=entries.filter(([label])=>label.startsWith('W2 '))
      addLinks($('extra'),entries.filter(entry=>!w2.includes(entry)))
      if(w2.length){
        const more=node('details',''),links=node('div','')
        more.append(node('summary','Earlier W2 kit'),links)
        addLinks(links,w2)
        $('extra').append(more)
      }
      continue
    }
    if(!entries.length)continue
    const group=node('div','')
    group.append(node('h3',labels[key]),...entries.map(pair=>link(...pair)))
    $('files').append(group)
  }
  if(p.layout&&!p.b2)$('files').append(node('p','This bay shows the starter layout. It has no dedicated kit or wiring schedule.'))
  else if(p.op){
    const credit=['OP-ALT','OP-VVI'].includes(p.id)?'Des (Des-mundo)':'Biggus (Biggus22)'
    $('files').append(node('p',credit+' · OpenPhantom. Check the original project for license terms and build notes.'))
  }
}
function diagram(p){
  const view=$('diagram')
  view.replaceChildren()
  for(const [name,ids] of [['Front',['X1','X2','X3','X4','X5','F1','F2','F3','F4','F5']],['Left',['LI1','LO1','LI2','LO2','LO3','LO4','LO5','LO6']],['Right',['RI1','RO1','RI2','RO2','RO3','RO4','RO5','RO6']]]){
    const group=node('div','')
    group.append(node('strong',name))
    for(const id of ids){
      const bay=plane.items.find(b=>b.layout&&b.code===id)
      const a=link(id,address(bay))
      a.title=bay.name
      a.setAttribute('aria-label',id+' '+bay.name)
      if(p===bay)a.setAttribute('aria-current','true')
      group.append(a)
    }
    view.append(group)
  }
}
function angle(mode){
  display.pose(mode)
  for(const b of $('angles').children)b.setAttribute('aria-pressed',b.dataset.mode===mode)
}
async function preview(p){
  const version=++revision
  display?.clear()
  $('model').style.visibility='hidden'
  $('angles').hidden=true
  $('message').textContent=''
  $('diagram').hidden=!p.layout||!!p.b2
  if(p.layout&&!p.b2){diagram(p);return}
  $('message').textContent='Loading 3D preview…'
  try{
    const {viewer}=await import('./preview.js')
    if(version!==revision)return
    display??=viewer($('model'))
    const spread=await display.show(p,models)
    if(version!==revision)return
    $('message').textContent=''
    $('model').style.visibility='visible'
    $('angles').hidden=false
    $('angles').lastElementChild.hidden=!spread
    angle('front')
  }catch(e){
    if(version!==revision)return
    console.warn(e)
    $('message').textContent='3D preview unavailable. The panel links are still available.'
  }
}
function select(p,reveal=false){
  item=p
  $('detail').hidden=!p
  $('empty').hidden=!!p
  if(!p){revision++;display?.clear();return}
  for(const a of $('list').children){
    if(a.hash===address(p)){
      a.setAttribute('aria-current','true')
      if(reveal){
        const list=$('list')
        list.scrollTop=a.offsetTop-(list.clientHeight-a.offsetHeight)/2
      }
    }else a.removeAttribute('aria-current')
  }
  $('copy').textContent='Copy link'
  $('meta').textContent=[p.code,p.collection===p.code?null:p.collection,locationOf(p)].join(' · ')
  $('name').textContent=p.name
  document.title=p.name+' · '+plane.name+' · SnapPanel'
  $('caption').textContent=p.b2?'B2 assembly · Actual print geometry':p.layout?'Starter layout · Choose a bay':p.stl?'Print preview · Face STL':p.op?'OpenPhantom · Reference model':p.r4?'Assembly preview · Open B1 parts for print geometry':'3D assembly · Drag to rotate'
  $('note').textContent=p.note||''
  resources(p)
  preview(p)
}
function clear(){
  $('search').value=$('area').value=$('collection').value=''
}
function matches(p){
  const area=$('area').value
  const section=$('collection').value
  const q=$('search').value.trim().toLowerCase().split(/\s+/)
  const words=normalize([p.code,p.name,locationOf(p),p.collection,p.terms].join(' '))
  return (!area||[p.area,p.seat,p.variant].includes(area))&&(!section||p.collection===section)&&q.every(t=>words.includes(normalize(t)))
}
function results(target,reveal=false){
  const all=plane.items.filter(matches)
  const filtered=all.length!==plane.items.length
  $('reset').disabled=!($('search').value||$('area').value||$('collection').value)
  $('count').textContent=(filtered?all.length+' of ':'')+plane.items.length+(plane.items.length===1?' entry':' entries')
  const bays=plane.items.filter(p=>p.layout).length
  if(bays&&!filtered){
    const panels=plane.items.length-bays
    $('count').textContent=(panels?panels+' panels · ':'')+bays+' layout bays'
  }
  $('change').lastElementChild.textContent=all.length+'  ▾'
  const selected=all.includes(target)?target:all[0]
  $('list').replaceChildren(...all.map(p=>{
    const a=link('',address(p))
    a.append(node('strong',p.name),node('span',[p.code,p.collection===p.code?null:p.collection,p.seat==='WSO'?'WSO':null,p.variant].filter(Boolean).join(' · ')))
    return a
  }))
  $('list').scrollTop=0
  select(selected,reveal)
  if(!reveal&&selected){
    history.replaceState(null,'',address(selected))
    const current=$('list').querySelector('[aria-current]')
    if(current.offsetTop+current.offsetHeight>$('list').clientHeight)$('list').scrollTop=current.offsetTop
  }
}
function options(id,label,values){
  const items=[...new Set(values.filter(Boolean))]
  $(id).replaceChildren(new Option(label,''),...items.map(v=>new Option(v,v)))
  $(id).disabled=items.length<2
}
function openPicker(show){
  $('change').setAttribute('aria-expanded',String(show))
  if(show&&item) $('list').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
}
function route(){
  const [id,key]=location.hash.slice(1).split('/')
  const next=planes.find(a=>a.id===id)||planes[0]
  const p=next.items.find(p=>p.id===(key||next.featured))||next.items[0]
  if(next!==plane){
    plane=next
    $('plane').value=plane.id
    $('title').textContent=plane.name
    options('area','All locations',plane.items.flatMap(p=>[p.seat,p.area,p.variant]))
    options('collection','All collections',plane.items.map(p=>p.collection))
    clear()
    context()
    results(p,true)
  }else if(!matches(p)){
    clear()
    results(p,true)
  }else select(p,true)
  openPicker(false)
}
for(const a of planes)$('plane').add(new Option(a.name,a.id))
$('plane').onchange=e=>{location.hash=e.target.value}
rig.onchange=()=>{
  const url=new URL(location.href)
  url.searchParams.set('rig',rig.value)
  history.replaceState(null,'',url)
  context()
  if(item)resources(item)
}
$('search').oninput=$('area').onchange=$('collection').onchange=()=>results(item)
$('again').onclick=$('reset').onclick=()=>{clear();results(plane.items.find(p=>p.id===plane.featured));$('search').focus()}
$('angles').onclick=e=>{if(e.target.dataset.mode)angle(e.target.dataset.mode)}
$('change').onclick=()=>openPicker($('change').getAttribute('aria-expanded')!=='true')
$('list').onclick=e=>{
  const a=e.target.closest('a')
  if(a&&mobile.matches&&!e.ctrlKey&&!e.metaKey){
    openPicker(false)
    requestAnimationFrame(()=>$('name').focus({preventScroll:true}))
  }
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mobile.matches){openPicker(false);$('change').focus()}
})
$('copy').onclick=async()=>{
  const url=new URL(location.href)
  url.hash=address(item)
  try{
    await navigator.clipboard.writeText(url.href)
    $('copy').textContent='Copied'
    clearTimeout(copyTimer)
    copyTimer=setTimeout(()=>$('copy').textContent='Copy link',1800)
  }catch{window.prompt('Copy panel link',url.href)}
}
window.addEventListener('hashchange',route)
route()
