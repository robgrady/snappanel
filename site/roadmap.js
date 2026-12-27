import {features,phases} from './roadmap-data.mjs'
import {repo,stages,hosts,outcomes,loadReports,draft} from './reports.mjs'
const $=id=>document.getElementById(id)
const make=(tag,txt,cl)=>{
 const n=document.createElement(tag)
 if(txt!=null)n.textContent=txt
 if(cl)n.className=cl
 return n
}
const link=(label,url,cl)=>{
 const a=make('a',label,cl)
 a.href=url
 return a
}
const byKey=Object.fromEntries(features.map(f=>[f.id,f]))
const ids=new Set(Object.keys(byKey))
const counts=new Map()
const colors=['#096654','#1a6289','#815519']
const wash=['#e0f2ea','#e6f0f6','#f6efdf']
const tones=['#143336','#007454','#855008','#a73227','#49587d']
let reports=null,filter='',view='',activeDraft=null
const box=$('formBox')
const queryKeys=['byFeature','byRig','byStage','query']
const issue=n=>repo+'/issues/'+n
function addTest(id,text){
 const b=make('button',text,'btn')
 b.dataset.test=id
 return b
}
phases.forEach(([phase,title,summary],index)=>{
 const lane=make('section',null,'lane')
 lane.style.setProperty('--tone',colors[index])
 lane.style.setProperty('--wash',wash[index])
 const top=make('div',null,'laneHead')
 const list=features.filter(f=>f.phase===index)
 const meta=make('div',null,'meta')
 meta.append(make('span',phase),make('span',list.length+' features'))
 top.append(meta,make('h3',title),make('p',summary))
 lane.append(top)
 for(const f of list){
  const row=make('details'),sum=make('summary'),label=make('strong',f.title,'title')
  row.id=f.id
  const info=make('div',null,'line')
  info.append(make('span',f.id,'id'),make('span',f.status,f.status==='Known conflict'?'hold':''))
  const badge=make('span','','badge')
  badge.hidden=true
  counts.set(f.id,badge)
  sum.append(info,label,make('span',f.goal,'desc'),badge)
  const detail=make('div',null,'detail')
  for(const [k,t] of [['Trial',f.test],['Pass condition',f.pass]]){
    const p=make('p')
    p.append(make('strong',k),t)
    detail.append(p)
  }
  const need=make('p','Review by discipline · '+f.role)
  if(f.needs.length){
   need.append(make('br'),'Follows ')
   f.needs.forEach((k,i)=>need.append(i?', ':'',link(k,'#'+k)))
  }
  const actions=make('div',null,'actions')
  actions.append(addTest(f.id,'Report a test'),link('Reference ↗','../'+f.path),link('Results','#reports='+f.id))
  detail.append(need,actions)
  row.append(sum,detail)
  lane.append(row)
  for(const n of ['feature','byFeature'])$(n).add(new Option(f.id+' · '+f.title,f.id))
 }
 $('lanes').append(lane)
})
for(const n of ['stage','byStage'])for(const [k,v] of Object.entries(stages))$(n).add(new Option(v,k))
for(const n of ['rig','byRig'])for(const h of hosts)$(n).add(new Option(h,h))
for(const outcome of outcomes){
 const label=make('label'),r=make('input')
 r.type='radio';r.name='outcome';r.value=outcome;r.required=true
 label.append(r,outcome);$('choices').append(label)
}
$('expand').onclick=()=>{
 const rows=[...document.querySelectorAll('details')]
 const open=!rows.every(d=>d.open)
 rows.forEach(d=>d.open=open)
 $('expand').textContent=open?'Collapse all':'Expand all'
}
$('lanes').addEventListener('toggle',()=>{
 $('expand').textContent=document.querySelector('details:not([open])')?'Expand all':'Collapse all'
},true)
function reset(){
 for(const n of queryKeys)$(n).value=''
 filter=''
}
function render(){
 const results=$('listing'),totals=$('totals')
 results.replaceChildren();totals.replaceChildren()
 if(!reports)return
 const choose=(n,v)=>!$(n).value||$(n).value===v
 const group=reports.filter(r=>choose('byFeature',r.id)&&choose('byStage',r.stage)&&choose('byRig',r.rig)&&
  (r.part+' '+r.revision).toLowerCase().includes($('query').value.trim().toLowerCase()))
 for(const [i,k] of ['All attempts',...outcomes].entries()){
  const label=make('button')
  const match=i?k:''
  label.style.setProperty('--tone',tones[i])
  label.setAttribute('aria-pressed',String(filter===match))
  label.append(make('b',group.filter(r=>!match||r.outcome===k).length),k)
  label.onclick=()=>{filter=filter===match?'':match;render()}
  totals.append(label)
 }
 const found=group.filter(r=>!filter||r.outcome===filter)
 if(!found.length){
  const msg=make('div',null,'blank')
  msg.append(make('h3',reports.length?'No matching attempts':'No build reports yet'),
   make('p',reports.length?'Change the filters or report a test for this setup.':'Start with a stud gauge or panel fit. A successful build is as useful as a failure.'))
  msg.append(addTest($('byFeature').value,'Report a test'))
  results.append(msg)
 }
 for(const r of found){
  const item=make('article')
  const a=make('div'),b=make('div'),c=make('div'),d=make('div')
  const outcome=make('strong',r.outcome)
  outcome.style.color=tones[outcomes.indexOf(r.outcome)+1]
  a.append(outcome,make('span',r.status,r.hold?'hold':''))
  b.append(link('#'+r.number+' · '+r.id+' · '+r.part,issue(r.number)),make('span',r.revision+' · '+r.rig))
  c.append(make('strong',stages[r.stage]),r.date+' · '+(r.closed?'Closed':'Open'))
  if(r.previous)c.append(link('Retest of #'+r.previous,issue(r.previous)))
  const retest=make('button','Report retest','quiet')
  retest.onclick=()=>openForm(r.id,{previous:r.number,part:r.part,rig:r.rig,stage:r.stage})
  d.append(retest)
  item.append(a,b,c,d);results.append(item)
 }
}
function badges(){
 for(const [id,b] of counts){
  const rows=(reports||[]).filter(r=>r.id===id)
  b.hidden=!rows.length
  b.classList.toggle('hold',rows.some(r=>r.hold))
  b.textContent=[rows.length+' report'+(rows.length===1?'':'s'),...outcomes.map(k=>{
   const n=rows.filter(r=>r.outcome===k).length
   return n?k+' '+n:''
  }),rows.some(r=>r.hold)?'Stop flagged':''].filter(Boolean).join(' · ')
 }
}
async function update(){
 $('refresh').disabled=true
 $('sync').textContent='Checking public reports…'
 try{
  const {list,skipped,limited}=await loadReports(ids)
  reports=list
  const holds=list.filter(r=>r.hold)
  $('count').textContent=list.length
  $('count').title='All stages combined. Filter on the reports page.'
  $('sync').textContent='Checked '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+' · '+(limited?'Latest 500 entries only. ':'Open and closed issues. ')+(skipped?skipped+' incomplete reports excluded. ':'')
  if(holds.length)$('sync').append(make('span',holds.length+' safety flag'+(holds.length===1?'':'s')+'. Review the linked issues before further testing.','hold'))
 }catch{
  reports=null
  $('count').textContent=''
  $('sync').replaceChildren('Live counts unavailable. ',link('Read the public issue tracker ↗',repo+'/issues?q=is%3Aissue'),' or try Refresh.')
 }finally{badges();render();$('refresh').disabled=false}
}
$('refresh').onclick=update
for(const k of queryKeys)$(k).oninput=render
$('clear').onclick=()=>{reset();history.replaceState(null,'','#reports');render()}
const suggestions={
 Print:'Printer, material, nozzle, scale and actual part',
 Bench:'Hardware, support, connector and steps tried',
 Inputs:'Board, plug, test method and channels used',
 Rig:'Host revision, accessories, mounting points and steps',
 DCS:'DCS build, aircraft, control and binding tested',
 Session:'Rig, session length and activity'
}
function suggest(){
 const f=byKey[$('feature').value]
 $('goal').hidden=!f
 $('goal').textContent=f?f.goal+' '+f.test:''
 $('stage').value=f?.stage||''
 $('part').value=f?.part||''
 $('rig').value=({'SP-04':'MONSTERTECH MTS','SP-05':'SimFab','SP-06':'Desk'})[f?.id]||''
 hint()
}
function hint(){
 $('setup').placeholder=suggestions[$('stage').value]||'Record the setup and steps you tried'
}
$('feature').onchange=()=>{
 const rig=$('rig').value
 suggest()
 if(rig)$('rig').value=rig
}
$('stage').onchange=hint
$('stop').onchange=()=>{$('warning').hidden=!$('stop').checked}
function showReview(on){
 $('fields').hidden=on;$('review').hidden=!on
 $('step').textContent=on?'Step 2 of 2':'Step 1 of 2'
 $('reportName').textContent=on?'Review your report':'Report a test'
 box.scrollTop=0
}
function openForm(id='',opts={}){
 $('report').reset();$('message').textContent='';$('warning').hidden=true
 $('feature').value=ids.has(id)?id:''
 suggest()
 for(const k of ['part','previous','rig','stage']){
  if(opts[k]&&String(opts[k]).length<=75&&(k!=='stage'||Object.hasOwn(stages,opts[k])))$(k).value=opts[k]
 }
 view=''
 if((opts.build==='B3'&&id==='SP-14')||(opts.build==='E3'&&id==='SP-08')){
  $('revision').value=opts.build
  $('goal').textContent=opts.build==='B3'?'Record a disconnected sample or panel fit. Include the plate, nozzle, material, actual dimensions and any cleanup.':'Record the stationary host geometry, exact rig revision, side, obstruction and measured clearance. No occupied or loaded trials.'
 }
 const max={'VP-04':44,'HG-02':83}
 if(Object.hasOwn(max,opts.build)&&/^[1-9][0-9]?$/.test(opts.step)&&Number(opts.step)<=max[opts.build]){
  const url='https://robgrady.github.io/snappanel/build/'+(opts.build==='HG-02'?'HG-02.html':'')+'#s'+opts.step
  view=url
  $('goal').textContent='Reporting '+opts.build+' step '+opts.step+'. Add what you tried in Setup and steps. Use the revision you actually tested.'
 }
 hint()
 try{
  if(opts.view&&opts.view.length<=3500){
   const url=new URL(opts.view)
   if(url.origin==='https://robgrady.github.io'&&!url.username&&!url.password&&/^\/snappanel\/(stations\.html|studies\.html)?$/.test(url.pathname))view=url.href
  }
 }catch{}
 $('viewRow').lastChild.textContent=view.includes('/snappanel/build/')?'Include this assembly step':'Include my cockpit view and configuration'
 $('viewRow').hidden=!view
 $('include').checked=!!view
 for(const el of $('report').elements)el.setCustomValidity?.('')
 showReview(false)
 if(!box.open)box.showModal()
 $('feature').focus({preventScroll:true})
}
$('cancel').onclick=()=>box.close()
$('back').onclick=()=>{showReview(false);$('feature').focus({preventScroll:true})}
$('report').oninput=e=>e.target.setCustomValidity('')
$('report').onsubmit=e=>{
 e.preventDefault()
 const record={id:$('feature').value,outcome:$('report').elements.outcome.value,stop:$('stop').checked,view:$('include').checked?view:''}
 for(const k of ['part','revision','setup','expected','observed','evidence','previous','rig','stage']){
  const el=$(k);record[k]=el.value.trim()
  if(el.required&&!record[k]){el.setCustomValidity('Enter a value.');el.reportValidity();return}
 }
 if(record.previous)record.previous=String(Number(record.previous))
 activeDraft=draft(record)
 const {title,body}=activeDraft
 $('subject').textContent=title;$('preview').textContent=body
 const gh=new URL(repo+'/issues/new')
 gh.searchParams.set('title',title);gh.searchParams.set('body',body)
 const mail='mailto:rob@robgrady.com?'+new URLSearchParams({subject:title,body}).toString().replaceAll('+','%20')
 $('lengthNote').hidden=Math.max(gh.href.length,mail.length)<=1950
 $('github').href=gh.href.length<=1950?gh.href:repo+'/issues/new?'+new URLSearchParams({title})
 $('mail').href=mail.length<=1950?mail:'mailto:rob@robgrady.com?'+new URLSearchParams({subject:title}).toString().replaceAll('+','%20')
 $('message').textContent=''
 showReview(true)
 $('copy').focus({preventScroll:true})
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(activeDraft.body);$('message').textContent='Report copied. Paste into the issue body or email.'}
 catch{const range=document.createRange();range.selectNodeContents($('preview'));const s=getSelection();s.removeAllRanges();s.addRange(range);$('message').textContent='Report selected. Copy it before continuing.'}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-test]')
 if(b)openForm(b.dataset.test||$('byFeature').value)
})
function route(){
 const h=location.hash.slice(1)
 if(box.open)box.close()
 const args=new URLSearchParams(h)
 const show=args.has('reports')
 $('results').hidden=!show;$('plan').hidden=show
 for(const k of ['board','home'])$(k).removeAttribute('aria-current')
 $(show?'board':'home').setAttribute('aria-current','page')
 if(show){
  reset()
  if(ids.has(args.get('reports')))$('byFeature').value=args.get('reports')
  render();scrollTo(0,0)
 }else if(args.has('test')){
  openForm(args.get('test'),{part:args.get('part'),stage:args.get('stage'),build:args.get('build'),step:args.get('step'),rig:({mts:'MONSTERTECH MTS',simfab:'SimFab',desk:'Desk'})[args.get('rig')],view:args.get('view')})
  history.replaceState(null,'','#plan')
 }else if(ids.has(h)){
  $(h).open=true;$(h).scrollIntoView({block:'start'})
 }else scrollTo(0,0)
}
window.addEventListener('hashchange',route)
route();update()
