import {art} from './art.js'
import {examples,scopes} from './scenarios.mjs'
import {stages} from './replica.mjs'
import {vendors,routes,esc} from '../frame/plan.mjs'
import {ratios,templates} from '../screen/geometry.mjs'
import {rigs,goals,hardware,seat2,modes,profiles,sides,at,station,isSide,hasRig,screen,combined,seats,real,setup,validFor,makePlan,kitLink,airLink,partOf} from './plan.mjs'

const $=id=>document.getElementById(id)
const {fleet,kits}=JSON.parse($('data').textContent)
$('data').remove()
const root=location.protocol==='file:'?'https://robgrady.github.io/snappanel/':new URL('../',location.href).href
const target=path=>path.startsWith('../')?root+path.slice(3):path
const openLink=(label,path,style='')=>`<a class="${style}" href="${esc(target(path))}" rel="noopener noreferrer" target="_blank">${esc(label)} ↗</a>`
const e=v=>esc(v??'')
const from=rows=>Object.fromEntries(rows)
const scopeNames=from(Object.entries(scopes).map(([k,r])=>[k,r[0]]))
const airNames=from(fleet.map(a=>[a.id,a.name]))
const methods={fdm:'FDM printer',resin:'Resin printer',laser:'Laser cutter',cnc:'CNC router',solder:'Soldering'}
const gallery=Object.keys(scopes)
const key='snappanel.picker.v1'
const normalize=v=>String(v).toLowerCase().replace(/[^a-z0-9]+/g,'')
const words=(q)=>q.trim().replace(/\.stl$/i,'').split(/\s+/).map(normalize).filter(Boolean)
const all=fleet.flatMap(a=>a.items.map(p=>({a,p,text:normalize([a.name,p.seat,p.name,p.code,p.id,kits[p.k]?.batch,p.k,p.area,p.collection,p.station,p.variant].join(' ')),files:(kits[p.k]?.parts||[]).map(r=>[normalize(r[1]),r[1]])})))
const index=({air})=>fleet.find(a=>a.id===air)
const clone=x=>JSON.parse(JSON.stringify(x))
const labels={part:'Select the matching kit',panel:'Select a module',console:'Add side panels',front:'Add instruments',pit:'Select your modules'}
let s,previous,plans=[],more=6,page='',timer,active='',storage=true,notice='',filter='all'
function readPlans(){
 try{const data=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(data))throw Error();plans=data.filter(p=>p&&typeof p.id==='string'&&/^[\w-]+$/.test(p.id)&&p.s&&index(p.s)&&gallery.includes(p.s.scope)&&Array.isArray(p.s.picks)&&Array.isArray(p.s.gear)&&Array.isArray(p.s.tools))}
 catch{storage=false}
}
readPlans()
$('home').href=root
$('browse').href=root+'aircraft/'
$('foot').innerHTML='SnapPanel · R3.7 <span>Concept drawings for navigation</span>'+openLink('Quality review','../quality/')+openLink('Report a fit test','../roadmap/#test')
function toast(text){
 clearTimeout(timer)
 $('message').textContent=text
 timer=setTimeout(()=>$('message').textContent='',4000)
}
function setRoute(r){if(location.hash==='#'+r)route();else location.hash=r}
const button=(cmd,title,cls='',value='')=>`<button type="button" class="${cls}" data-action="${cmd}" data-value="${e(value)}">${title}</button>`
const heading=(tag,name,desc)=>`<div class="heading"><div class="tag">${e(tag)}</div><h1 tabindex="-1">${e(name)}</h1><p>${e(desc)}</p></div>`
function scopeCard(k,i){
 const [title,subtitle]=scopes[k]
 return `<a class="scope" href="#new/${k}"><div class="scene"><span>0${i+1}</span>${art(k)}</div><div class="caption"><h2>${title}<b aria-hidden="true">↗</b></h2><p>${subtitle}</p></div></a>`
}
function searchBox(landing=false){
 return `<div class="finder"><div class="glass"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="8" cy="8" r="6"/><path d="M12.5 12.5L18 18"/></svg><input id="query" autocomplete="off" type="search" aria-label="Find a module or STL" placeholder="${landing?'Search aircraft, modules or STLs':'Find by name, ID or part'}"></div><div id="hits" ${landing?'hidden':''}></div></div>`
}
function start(){
 $('app').innerHTML=`<div class="welcome">${heading('SnapPanel  /  Build picker','What are you building today?','Start at any scale. Choose your long-term goal as you go.')}
 <div class="quick">${searchBox(true)}<div class="examples">Try ${['A6-crown','PTID','TACAN'].map(t=>button('search',t,'chip',t)).join('')}</div></div></div>
 <div class="grid">${gallery.map(scopeCard).join('')}</div>
 <div class="bar"><span>Need a starting point?</span> <a href="#examples">Explore ${examples.length} Sim Team scenarios →</a></div>`
}
function scenarios(){
 const visible=examples.filter(x=>filter==='all'||x[3].scope===filter)
 $('app').innerHTML=heading('Sim Team  /  Builder scenarios','Try a build plan','Choose a situation like yours, then change any selection. Use these examples to plan your own checks.')+
 `<div class="filters">${['all',...gallery].map(k=>button('filter',k==='all'?'All scenarios':scopeNames[k],filter===k?'active':'',k)).join('')}</div>
 <div class="grid cases">${visible.map(([id,title,quote,x])=>`<a class="example" href="#case/${id}"><div class="tag">${scopeNames[x.scope]} · ${airNames[x.air].split(' ')[0]}</div><h2>${title}</h2><p>${quote}</p><strong>Try this plan →</strong></a>`).join('')}</div>`
}
function projectName(v=s){
 const plane=index(v),first=plane.items.find(p=>p.id===v.picks[0])
 return v.name?.trim()||plane.name.split(' ')[0]+' · '+(real(v)?(v.air==='fa18c'?'OpenHornet':'Replica study'):v.scope==='part'&&v.part?v.part:v.scope==='panel'&&first?first.name:scopeNames[v.scope])
}
function save(){
 if(!storage)return toast('Browser storage is unavailable. Print a PDF to keep this plan.')
 readPlans()
 const record={id:active||Date.now().toString(36),time:Date.now(),s:clone(s)}
 const next=[record,...plans.filter(p=>p.id!==record.id)]
 try{localStorage.setItem(key,JSON.stringify(next))}
 catch{return toast('Unable to save here. Use Print / PDF to keep your plan.')}
 active=record.id;plans=next;$('total').textContent=plans.length
 history.replaceState(null,'','#saved/'+active)
 renderEditor();toast('Saved in this browser')
}
function saved(){
 $('app').innerHTML=heading('Workspace  /  This browser','My plans',storage?'Open a plan, or make a copy to compare an alternative. Print a PDF for a portable record.':'Browser storage is unavailable. You can still print a plan to PDF.')+
 (plans.length?`<div class="grid cases">${plans.map(({id,s:v,time})=>{
  const plan=makePlan(v,index(v),kits)
  return `<article class="example"><div class="tag">${e(new Date(time).toLocaleDateString())} · ${scopeNames[v.scope]}</div>
  <h2>${e(projectName(v))}</h2><p>${e(plan.details[0])}<br>${goals[v.goal]} · ${plan.holds.length} restriction${plan.holds.length===1?'':'s'}</p><div class="actions"><a class="btn primary" href="#saved/${id}">Open</a>${button('copy','Copy','',id)}${button('delete','Delete','quiet',id)}</div></article>`
 }).join('')}</div>`:'<div class="empty">No saved plans here yet. <a href="#start">Start a build →</a></div>')
}
function find(q,global){
 const search=words(q)
 if(global&&!search.length)return []
 const result=[]
 for(const row of all){
  const {p,a,text,files}=row
  if(!global&&(a.id!==s.air||!validFor(s,p)))continue
  const identity=[p.id,p.k,p.name,p.code].filter(Boolean).map(normalize)
  const match=search.every(w=>text.includes(w))
  const file=search.length&&files.find(([f])=>search.every(w=>f.includes(w)||text.includes(w))&&search.some(w=>f.includes(w)&&(!match||w===f)))
  if(match||file)result.push({...row,file:file?.[1],score:identity.includes(search.join(''))?0:file&&file[0]===search.join('')?1:match?2:3})
 }
 return result.sort((a,b)=>a.score-b.score)
}
function results(){
 const global=page==='start',q=$('query').value,h=$('hits')
 h.hidden=global&&!q.trim()
 if(h.hidden)return
 const list=find(q,global)
 h.innerHTML=`<div class="meta" role="status">${list.length} matches${list.length>more?' · first '+more:''}</div>`+list.slice(0,more).map(({a,p,file})=>{
  const k=kits[p.k],picked=!global&&s.picks.includes(p.id)
  return `<button class="hit" data-action="pick" data-air="${a.id}" data-id="${e(p.id)}" data-file="${e(file)}"><span><b>${e(file||p.name)}${k?.hold||k?.limit?' <i>Hold</i>':''}</b><small>${e([a.name.split(' ')[0],p.seat,p.code,file?p.name:p.collection,p.variant,station(p)].filter(Boolean).join(' · '))}</small></span><strong>${picked?'✓':global?'→':'+'}</strong></button>`
 }).join('')+(list.length>more?button('more','Show more matches','wide'):'')+(!list.length?'<p class="muted">Try a shorter name or check the aircraft, seat and build scope.</p>':'')
}
function field(k,title,options){
 return `<label class="field">${title}<select id="${k}" data-key="${k}">${Object.entries(options).map(([v,text])=>`<option value="${e(v)}"${String(s[k])===v?' selected':''}>${e(text)}</option>`).join('')}</select></label>`
}
function input(k,title,placeholder='',numeric=false){
 return `<label class="field">${title}<input data-key="${k}" id="${k}" type="${numeric?'number':'text'}" ${numeric?'min="0.1" max="4000" step="0.1"':'maxlength="160"'} placeholder="${e(placeholder)}" value="${e(s[k])}"></label>`
}
function checks(k,title,opts){
 return `<fieldset><legend>${title}</legend><div class="check">${Object.entries(opts).map(([id,label])=>`<label><input type="checkbox" data-group="${k}" id="${k}-${id}" value="${id}" ${s[k].includes(id)?'checked':''}>${label}</label>`).join('')}</div></fieldset>`
}
const pair=(...fields)=>'<div class="pair">'+fields.join('')+'</div>'
const section=(name,body)=>`<section><h2>${name}</h2>${body}</section>`
function environment(){
 let form=field('rig','Where will it mount?',rigs)
 if(s.scope!=='front')form+=pair(field('grip','Stick position',{center:'Center',right:'Right side'}),field('entry','Entry side',{L:'Left',R:'Right'}))
 const opts=s.rig==='mts'?['left','right','desk','crossbar']:s.rig==='simfab'?['bridge','e2']:[]
 if(opts.length)form+=checks('gear','Already installed',from(opts.map(k=>[k,hardware[k]])))
 if(s.scope==='console')form+=field('side','Place panels on',{both:'Use original sides or adjust each',L:'Left console',R:'Right console'})
 if(['front','pit'].includes(s.scope))form+=field('front','Front layout',{instruments:'Instrument clusters',screen:'Around a monitor'})
 if(screen(s)){
  form+=pair(input('diagonal','Diagonal (inches)','27',true),field('ratio','Aspect ratio',from(ratios.map(r=>[r,r]))))+
   '<div class="three">'+input('w','Width (mm)','Case',true)+input('h','Height (mm)','Case',true)+input('d','Depth (mm)','Case',true)+'</div>'+
   field('layout','Monitor planner template',from(Object.entries(templates).map(([k,r])=>[k,r[0]])))+
   pair(field('profile','Frame extrusion',profiles),field('device','Existing pair of devices',{'':'None',...from(['tm','w1','d1','vir','vkb','win','moza','tc','own'].map(k=>[k,vendors[k][0]]))}))+
   (s.device?field('route','Device and screen arrangement',routes):'')
 }
 return section('Rig and equipment',form)
}
function selections(out){
 const k=kits[out.items[0]?.k]
 const group=['front','console','pit'].includes(s.scope)
 const candidates=group?index(s).items.filter(p=>p.starter&&validFor(s,p)&&(s.scope!=='console'||s.side==='both'||at(p)===s.side)):[]
 const starter=candidates.length?button('starter','Use pilot starter · '+candidates.length+' positions','wide starter',candidates.map(p=>p.id).join(',')):''
 const choose=s.scope==='part'&&k?field('part','STL file',{'':'Choose a part',...from(k.parts.map(r=>[r[1],r[1]+(r[5]?' · option':'')]))}):''
 const list=out.items.map(p=>{
  const canMove=isSide(p)&&((s.scope==='console'&&s.side==='both')||s.scope==='pit')
  return `<div class="selected"><span><b>${e(p.name)}</b><small>${e([p.code,p.seat,p.area].join(' · '))}</small></span>${canMove?`<select aria-label="Side for ${e(p.name)}" data-place="${e(p.id)}"><option value="L" ${p.side==='L'?'selected':''}>Left</option><option value="R" ${p.side==='R'?'selected':''}>Right</option></select>`:''}<button aria-label="Remove ${e(p.name)}" data-action="remove" data-value="${e(p.id)}">×</button></div>`
 }).join('')
 const selected=out.items.length>5?'<details id="chosen"><summary>Review '+out.items.length+' selections</summary>'+list+'</details>':list
 return section(labels[s.scope],(!out.items.length?starter:'')+selected+choose+(s.scope!=='part'?field('mode','Build approach',modes):'')+
 input('bed','Usable square print bed (mm)','Optional',true)+searchBox())
}
function form(out){
 const rear=seat2[s.air],rep=real(s)
 const a=field('air','Aircraft',airNames)
 const seat=rear&&!combined(s)||rear&&rep?field('seat','Station',{Pilot:'Pilot',[rear]:rear}):''
 let f=pair(field('scope','Today’s build',scopeNames),field('goal','Long-term goal',goals))+
  (seat?pair(a,seat):a)
 if(!rep&&s.scope==='pit'&&rear)f+=field('crew','Crew arrangement',{solo:'One station',separate:'Pilot and '+rear+' · separate rigs',tandem:'Pilot and '+rear+' · connected'})
 if(!rep&&s.air==='f4e')f+=field('variant','Phantom configuration',{dscg:'DSCG',dmas:'DMAS · provisional'})
 let work=section('Build choices',f)
 if(rep)work+=section('Replica reference',(s.air==='fa18c'?field('stage','OpenHornet v0.3.0 · first assembly',stages):input('reference','Drawing, block and revision','Add your source'))+checks('tools','Available fabrication methods',methods)+'<p class="muted">This route keeps SnapPanel modules and shopping lists separate. Switch goals to return to the modular plan.</p>')
 else work+=(hasRig(s)?environment():'')+selections(out)
 if(s.scope!=='part'||rep)work+=section('Workshop notes',input('owned','Equipment to keep or evaluate','Include product models and revisions')+input('notes','Measurements and next checks','Optional'))
 return work
}
function kitSection(item){
 const k=kits[item.k],r=partOf(s,k)
 const links=[['Aircraft view',airLink(s,item.id)]]
 const short=/^LI[12]$/.test(station(item))
 if(short)links.push(['Tray correction','../hardware/#short'])
 if(k&&!k.hold&&!((short||k.limit)&&r?.[1]==='06_WAGO_tray')){
  links.push([r?'Selected STL':'Parts & wiring',kitLink(s,item,k)])
  if(!k.limit&&!/^LI[12]$/.test(station(item)))links.push(['Build PDF',item.k==='pilot-HG-02'?'../build/HG-02-Build.pdf':'../bench/guides/'+item.k+'.pdf'],['BOM','../bench/bom/'+item.k+'.xlsx'])
  if(item.wire)links.push(['PCB map',item.wire])
 }
 if(k?.hold||k?.limit)links.push(['Restriction','../quality/#'+item.k])
 const pos=isSide(item)&&['pit','console'].includes(s.scope)?sides[item.side]:item.area
 return `<article class="kit"><h3>${e(item.name)}${k?.hold||k?.limit?' <i>Hold</i>':''}</h3>
 <small>${e([pos,station(item)?'Source '+station(item):'',k?k.batch+' / '+item.k+' · '+k.rev:item.code+' · Library only'].filter(Boolean).join(' · '))}</small>
 ${r?`<p><strong>${e(r[1])}.stl</strong> · ${r[0]} × ${e(r[3])} · ${e(r[2])}<br>${e(r[4])}</p>`:k&&!k.hold?`<p>${k.count} printed pieces · ${k.plates} plates per kit</p>`:''}
 <div class="linkrow">${links.map(x=>openLink(...x)).join('')}</div></article>`
}
const pile=(list,tag='ul')=>`<${tag}>${list.map(t=>'<li>'+e(t)+'</li>').join('')}</${tag}>`
function summary(out,print=false){
 const {items,title,details,holds,steps,links,credit}=out
 const keep=(s.scope==='part'&&!real(s)?[]:[s.owned,s.notes]).filter(Boolean)
 if(real(s))keep.push('Workshop · '+(s.tools.map(k=>methods[k]).join(', ')||'Methods to confirm'))
 const bySeat=real(s)?[]:seats(s)
 return `<div class="intro"><div class="tag">${real(s)?'Replica reference':'Your build plan'}</div>
 <h2>${e(title)}</h2>${[...details,...keep].map(d=>'<p>'+e(d)+'</p>').join('')}</div>
 <div class="body">
 ${holds.length?`<div class="hold"><h3>On hold or restricted</h3>${pile(holds)}</div>`:''}
 <div class="next"><div class="tag">Next step</div><p>${e(out.next)}</p></div>
 <div class="linkrow primarylinks">${links.map(([l,h],i)=>openLink(l,h,i?'':'primary btn')).join('')}</div>
 ${bySeat.map(seat=>{
  const group=items.filter(i=>i.seat===seat)
  return group.length||combined(s)?`<h3 class="station">${seat} · ${group.length} selected</h3>${group.map(kitSection).join('')||'<p>Choose modules for this seat.</p>'}`:''
 }).join('')}
 ${steps.length?'<h3 class="station">Build sequence and checks</h3>'+pile(steps,'ol'):''}
 ${credit?'<p class="credit">'+e(credit)+'</p>':''}
 <p class="evidence">Planning study · Verify fit on an unpowered sample. Check electrical operation and DCS bindings separately. ${real(s)?'Use the source project’s drawings and bill of materials.':'Each kit has its own parts list. Check shared hardware before combining orders.'}</p>
 ${print?'':openLink('Report a hands-on test','../roadmap/#test')}
 </div>`
}
function updatePlan(){
 const out=makePlan(s,index(s),kits)
 $('summary').innerHTML=summary(out)
 $('jump').textContent='View plan'+(out.holds.length?' · '+out.holds.length+(out.holds.length===1?' restriction':' restrictions'):'')+' ↓'
 $('paper').innerHTML=`<div class="tag">SnapPanel / Build picker · ${e(new Date().toLocaleDateString())} · ${e(scopeNames[s.scope])} · ${e(goals[s.goal])}</div><h1>${e(projectName())}</h1>`+summary(out,true)
 document.title=projectName()+' · SnapPanel'
}
function renderEditor(focus){
 const expanded=$('chosen')?.open
 const out=makePlan(s,index(s),kits)
 $('app').innerHTML=`<div class="tools"><a href="#start">← Start over</a>${previous?button('undo','Undo change','quiet'):''}<span></span>
 ${button('print','Print / PDF') }${active?button('duplicate','Save a copy'):''}${button('save',active?'Update plan':'Save plan','primary')}</div>
 <div class="planhead"><h1 tabindex="-1">${e(scopeNames[s.scope])}</h1><input aria-label="Plan name" id="name" data-key="name" maxlength="100" placeholder="Name this plan" value="${e(s.name)}"></div>
 ${notice?'<div class="notice" role="status">'+e(notice)+'</div>':''}
 <a id="jump" href="#summary">View plan ↓</a>
 <div class="workspace"><div id="form">${form(out)}</div><aside id="summary" aria-label="Build plan" tabindex="-1"></aside></div>`
 $('jump').onclick=ev=>{ev.preventDefault();$('summary').focus();$('summary').scrollIntoView()}
 if($('query'))results()
 updatePlan()
 if(expanded&&$('chosen'))$('chosen').open=true
 if(focus)$(focus)?.focus({preventScroll:true})
}
function reconcile(){
 const a=index(s)
 if(s.seat!==seat2[s.air])s.seat='Pilot'
 if(!seat2[s.air])s.crew='solo'
 if(s.scope==='replica')s.goal='replica'
 const before=s.picks.length
 if(!real(s)){
  s.picks=s.picks.filter(id=>a.items.some(p=>p.id===id&&validFor(s,p)))
  if(['part','panel'].includes(s.scope))s.picks=s.picks.slice(0,1)
  if(before!==s.picks.length)notice='Selections outside this scope were removed. Undo restores the previous plan.'
  const k=kits[a.items.find(p=>p.id===s.picks[0])?.k]
  if(s.part&&!k?.parts.some(r=>r[1]===s.part))s.part=''
 }
}
function loadPlan(data){
 s=setup(clone(data));reconcile();page='edit';renderEditor()
}
function route(){
 const [r,id,key,part]=location.hash.slice(1).split('/')
 previous=null;notice='';active='';more=6
 $('paper').innerHTML='';$('total').textContent=plans.length
 document.title='Build picker · SnapPanel'
 const demo=examples.find(x=>x[0]===id)
 const stored=plans.find(p=>p.id===id)
 const row=all.find(x=>x.a.id===id&&x.p.id===key)
 if(r==='examples'){page=r;scenarios()}
 else if(r==='new'&&gallery.includes(id))loadPlan({scope:id,air:id==='replica'?'fa18c':id==='panel'?'f16c':'f4e'})
 else if(r==='case'&&demo)loadPlan({...demo[3],name:demo[1]})
 else if(r==='saved'&&stored){active=stored.id;loadPlan(stored.s)}
 else if(r==='saved'){page=r;saved()}
 else if(r==='item'&&row){
  const rig=new URLSearchParams(location.search).get('rig')
  const file=kits[row.p.k]?.parts.find(r=>encodeURIComponent(r[1])===part)?.[1]||''
  loadPlan({scope:file?'part':'panel',part:file,air:id,seat:row.p.seat,picks:[key],rig:Object.keys(rigs).includes(rig)?rig:'desk',variant:row.p.variant==='DMAS'?'dmas':'dscg'})
 }else{page='start';start()}
 for(const a of document.querySelectorAll('nav a')){
  if(a.hash==='#'+(page==='edit'?'start':page))a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 window.scrollTo(0,0)
 $('app').querySelector('h1')?.focus({preventScroll:true})
}
function remember(){previous=clone(s);notice='';more=6}
$('app').addEventListener('input',({target:t})=>{
 if(t.id==='query'){more=6;results()}
 if(t.tagName==='INPUT'&&t.dataset.key){
  if(previous&&t.dataset.key!=='reference')previous[t.dataset.key]=t.value
  s[t.dataset.key]=t.value
  updatePlan()
 }
})
$('app').addEventListener('change',({target:t})=>{
 const {key:k,place,group}=t.dataset
 if(t.tagName==='SELECT'&&k){
  remember()
  s[k]=t.value
  if(k==='air'){
   s.picks=[];s.part='';s.places={};s.reference=''
   if(previous.picks.length||previous.reference)notice='Aircraft changed. Choose matching modules or references for this variant. Undo restores the previous plan.'
  }
  if(k==='seat'&&s.reference){s.reference='';notice='Choose a source for the new crew station. Undo restores the original reference.'}
  if(k==='side'||k==='scope'||k==='goal'){
   if(previous.scope==='console'&&previous.side!=='both'&&(s.scope!=='console'||s.side==='both')){
    for(const id of s.picks)s.places[id]=previous.side
   }
  }
  if(k==='scope'){
   if(previous.scope==='pit'&&s.scope==='console')s.side='both'
   if(s.scope==='pit')s.goal='grow'
   if(s.scope==='front'&&previous.scope!=='pit')s.front='screen'
  }
  if(k==='goal'&&s.goal==='replica'&&s.scope==='pit')s.scope='replica'
  if(k==='goal'&&s.goal==='replica'&&s.picks.length)notice='Your SnapPanel selections are parked. The replica plan uses its own sources. Change the goal to restore your selections.'
  if(k==='goal'&&s.scope==='replica'&&s.goal!=='replica')s.scope=s.goal==='grow'?'pit':'panel'
  if(k==='device'&&s.device)s.route=vendors[s.device][4]
  if(k==='rig')notice='Host changed. Check mounting points, entry and reach again. Your equipment choices are kept separately by host.'
 }else if(group){
  remember();s[group]=t.checked?[...s[group],t.value]:s[group].filter(v=>v!==t.value)
  if(group==='gear'){
   if(t.checked&&t.value==='crossbar'&&!s.gear.includes('desk'))s.gear.push('desk')
   if(!t.checked&&t.value==='desk')s.gear=s.gear.filter(g=>g!=='crossbar')
  }
 }else if(place){remember();s.places[place]=t.value}
 else return
 reconcile();renderEditor(t.id)
})
$('app').addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-action]')
 if(!b)return
 const {action,value,id,air,file}=b.dataset
 switch(action){
  case 'filter':filter=value;scenarios();return
  case 'more':more+=25;results();return
  case 'search':$('query').value=value;results();$('query').focus();return
  case 'pick':{
   const p=all.find(x=>x.a.id===air&&x.p.id===id).p
   if(page==='start'){
    history.pushState(null,'','#item/'+air+'/'+id+(file?'/'+encodeURIComponent(file):''))
    loadPlan({scope:file?'part':'panel',air,seat:p.seat,picks:[id],part:file,variant:p.variant==='DMAS'?'dmas':'dscg'})
    window.scrollTo(0,0);return
   }
   remember()
   if(s.scope==='part'||s.scope==='panel'){
    s.picks=[id];s.part=file
    if(file&&s.scope==='panel')s.scope='part'
   }
   else if(!s.picks.includes(id))s.picks.push(id)
   else s.picks=s.picks.filter(x=>x!==id)
   break
  }
  case 'starter':
   remember()
   s.picks=value.split(',');s.places={}
   notice='Pilot starter loaded for planning. Check the flagged positions and substitute or remove them before building.'
   break
  case 'remove':remember();s.picks=s.picks.filter(x=>x!==value);s.part='';break
  case 'undo':s=previous;previous=null;notice='';break
  case 'save':return save()
  case 'print':return window.print()
  case 'duplicate':active='';s.name=projectName()+' · Copy';return save()
  case 'copy':active='';loadPlan(plans.find(p=>p.id===value).s);s.name=projectName()+' · Copy';return save()
  case 'delete':{
   if(!confirm('Delete this saved plan from this browser?'))return
   const next=plans.filter(p=>p.id!==value)
   try{localStorage.setItem(key,JSON.stringify(next))}catch{return toast('Unable to delete this plan.')}
   plans=next;route();return
  }
 }
 renderEditor()
 if(action==='pick')toast(s.scope==='part'&&s.part?s.part+' selected':s.picks.length+' selected · plan updated')
})
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&page==='start')$('hits').hidden=true})
document.addEventListener('click',ev=>{if(page==='start'&&!ev.target.closest('.quick'))$('hits').hidden=true})
window.addEventListener('hashchange',route)
window.addEventListener('storage',ev=>{if(ev.key===key){readPlans();$('total').textContent=plans.length;if(page==='saved')saved()}})
route()
