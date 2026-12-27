import {esc,svg} from './draw.mjs'
import {mountModel} from './view.js'
import {exportPDF} from './pdf.js'
import {readConsolePlan,studyRails} from '../picker/console.mjs'
const $=id=>document.getElementById(id),url=p=>location.protocol==='file:'?'https://robgrady.github.io/snappanel/'+p:new URL('../'+p,location.href).href
const rails={LO:'Left outer',LI:'Left inner',RI:'Right inner',RO:'Right outer'},size={LO:72,LI:16,RI:20,RO:72},base={LO:12,LI:8,RI:10,RO:12},pitch=9.525
const range=(s,n)=>'Rows '+(s+1)+'–'+(s+n),id=()=>Math.random().toString(36).slice(2),fmt=n=>Number(n.toFixed(1))+' mm',dim=p=>fmt(p.w)+' × '+fmt(p.h)
const checkList=['Reach frequent controls with shoulders against the seat','Sweep throttle and stick through full travel with hands on','Read the upper and lower instruments from your eye point','Check knees, cables, front support and pedal travel','Check entry and exit on both sides with consoles raised','Test each latch, stop and release from inside and outside']
let all,find,plan,chosen,selected=null,front=false,historyStack=[],saved={},timer,drag=null,destroy
const blank=()=>({name:'My cockpit',items:[],fit:{},checks:[],notes:''})
const maps={L:'Left console',R:'Right console',LV:'Left vertical',RV:'Right vertical',C:'Center',LF:'Left front',RF:'Right front',LK:'Left knee',RK:'Right knee'}
function starter(k){
 let t=blank()
 if(k==='phantom'||k==='demo'){
  t.name=k==='phantom'?'Phantom · F-4E pilot':'Tomcat · Pilot'
  if(k==='phantom')t.notes='Fit study. Keep the remaining left wall, lighting and audio controls on measured auxiliary supports. Verify HOTAS travel and both exit paths.'
  for(const [r,list] of Object.entries(k==='phantom'?studyRails.f4e:studyRails.f14bu)){
   let s=0
   for(const key of Object.keys(list)){t.items.push({id:id(),r,s,key});s+=find[key].rows}
  }
 }else if(k!=='empty'){
  let members=all.filter(p=>p.active&&p.collection==='Pilot'&&p.rows&&p.air===k)
  t.name=members[0].family+' · Compact'
  for(const p of members)t.items.push({id:id(),r:p.station.slice(0,2),s:(+p.station[2]-1)*p.rows,key:p.key})
 }
 return t
}
const byRail=(r,items=plan.items)=>items.filter(a=>a.r===r).sort((a,b)=>a.s-b.s)
function valid(a,items){
 const p=find[a.key],step=base[a.r]
 return !!(p?.rows&&step&&Number.isInteger(a.s)&&a.s>=0&&a.s+p.rows<=size[a.r]&&(p.region||p.rows===step&&a.s%step===0)&&items.every(b=>b.id===a.id||b.r!==a.r||b.s>=a.s+p.rows||b.s+find[b.key].rows<=a.s))
}
function verify(t){
 if(typeof t?.name!=='string'||!Array.isArray(t.items)||!t.fit||!Array.isArray(t.checks)||typeof t.notes!=='string'||new Set(t.items.map(a=>a.id)).size!==t.items.length)return false
 return t.items.every(a=>/^[a-z0-9]+$/.test(a.id)&&valid(a,t.items))&&Object.entries(t.fit).every(([k,v])=>size[k]&&Array.isArray(v)&&v.length===4&&v.every(q=>q===''||Number.isFinite(q)&&q>=0&&q<=686))
}
function remember(){
 try{localStorage.setItem('sp-layout-v1',JSON.stringify({plan,saved}));$('saved').textContent='Saved on this device'}
 catch{$('saved').textContent='Session only · export a plan'}
}
function edit(fn){
 historyStack.push(JSON.stringify(plan));historyStack=historyStack.slice(-50);fn();remember();render()
}
function say(message){clearTimeout(timer);$('toast').textContent=message;timer=setTimeout(()=>$('toast').textContent='',4000)}
function warnings(a){
 const m=find[a.key],start=a.s*pitch,end=start+m.rows*pitch,v=plan.fit[a.r]||[],result=[]
 if(v[0]!==''&&Number.isFinite(v[0])&&(start+.01<v[0]||end-.01>v[1]))result.push('Outside reach band')
 if(v[2]!==''&&Number.isFinite(v[2])&&start<v[3]&&end>v[2])result.push('Control sweep overlap')
 if(m.region&&m.region!==a.r[0])result.push('Opposite side')
 return result
}
function choices(p,r,ignore){
 let results=[]
 for(let s=0;s<=size[r]-p.rows;s++){
  let a={s,r,key:p.key,id:ignore||'temporary'}
  if(valid(a,plan.items))results.push(a)
 }
 return results
}
function place(key,r,s,move){
 const p=find[key],c=choices(p,r,move)
 if(!c.length)return say(p.region?'No continuous space here. Try the other rail.':'Compact kits need an empty '+p.rows+'-row bay.')
 let next=s==null?c[0]:c.sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s))[0]
 if(s!=null&&Math.abs(next.s-s)>Math.max(2,p.rows-1))return say('That space is occupied. Select an open bay or use the position menu.')
 next.id=move||id()
 edit(()=>{plan.checks=[];plan.items=plan.items.filter(q=>q.id!==move);plan.items.push(next);chosen=p;selected=next.id;$('detail').hidden=false})
 say(rails[r]+' · '+range(next.s,p.rows)+(warnings(next).length?' · '+warnings(next).join(' / '):''))
}

function rack(){
 let air=$('air').value,code=$('type').value,needle=$('query').value.trim().toLowerCase()
 const list=all.filter(p=>(!air||p.family===air)&&front===!p.rows&&(code==='both'||(code==='new')===!!p.region)&&[p.key,p.family,p.name,p.note,...p.codes||[],...p.controls?.map(c=>c.n)||[]].join(' ').toLowerCase().includes(needle))
 $('side').setAttribute('aria-pressed',!front);$('front').setAttribute('aria-pressed',front);$('count').textContent=list.length+' found'
 $('rack').innerHTML=list.map(p=>'<button class="tile '+(p===chosen?'chosen':'')+'" data-p="'+p.key+'" draggable="'+!!p.rows+'"><img src="'+p.url+'" alt="" draggable="false"><div><small>'+p.family+' · '+(p.region?'Study':p.code)+'</small><strong>'+esc(p.name)+'</strong><span>'+(p.rows?p.rows+' rows':(maps[p.region]||p.station))+' · '+(p.region?(p.rows?fmt(p.h):'Front'):p.collection+' kit')+'</span></div></button>').join('')||'<p class="pad">No matches. Try All designs or a different aircraft.</p>'
 return list
}
function changeFilter(){
 let list=rack();
 if(!list.length&&!$('query').value&&$('type').value==='new'&&$('air').value){$('type').value='both';list=rack();say('No study for that selection. Showing available compact designs.')}
 $('detail').hidden=!list.length;$('rack').scrollTop=0;$('rack').scrollLeft=0
 if(list.length&&!list.includes(chosen)){chosen=list[0];selected=null;render()}else if(!list.length){$('consoleField').hidden=false;$('frontStudy').hidden=true;$('boardtitle').textContent='Console layout';$('start').textContent='Load layout';$('totals').textContent=plan.items.length+' modules';$('hint').textContent='Clear your filters to select a panel.'}else render()
}
function focus(p,a){
 $('detail').hidden=false;
 chosen=p;selected=a?.id||null
 front=!p.rows
 if($('air').value&&$('air').value!==p.family)$('air').value=p.family
 if($('type').value!=='both')$('type').value=p.region?'new':'old'
 $('query').value='';rack();render()
}
const icon=r=>'<svg viewBox="0 0 88 110" fill="none" stroke="#709295" stroke-width="2"><rect x="6" y="4" width="76" height="102" rx="9"/>'+(r==='LI'?'<path d="M19 24v62m50-62v62M43 19v73"/><rect x="12" y="30" width="28" height="38" rx="8"/><rect x="47" y="30" width="28" height="38" rx="8"/>':'<circle cx="44" cy="70" r="23"/><path d="M31 62l-5-25q-5-21 11-21h16q19 4 10 19L54 60v11q-11 10-22 0z"/><circle cx="43" cy="29" r="6"/>')+'</svg>'
// An exploded group index only. Locations are not hole coordinates.
const cluster={hud:[476,0],acm:[470,165],vdi:[476,267],hsd:[484,428],left:[257,173],right:[688,173],eig:[106,239],utility:[0,218],quantity:[929,245],clock:[1048,267],gear:[286,429],fuel:[12,429],hook:[954,429],pdcp:[688,429],pressure:[509,599]}
function board(){
 const phantom=chosen.air==='PH'
 const frontMap=front&&chosen.region&&(chosen.air==='BU'||phantom)
 const phantomMap={bow:[456,0],index:[267,0],sight:[465,91],speed:[4,162],standby:[11,268],director:[183,143],alt:[318,143],nav:[238,385],dscg:[467,244],rwr:[665,146],los:[773,152],fire:[876,137],fuelqty:[875,216],engines:[981,212],gear:[4,395],trim:[7,579],hook:[822,478],tele:[974,478],stores:[428,457],interval:[436,596],remote:[665,251],status:[657,349],pedestal:[213,468],source:[632,470],reset:[1009,644]}
 const layout=phantom?Object.fromEntries(Object.entries(phantomMap).map(([k,v])=>['PH-'+k,v])):cluster
 const height=phantom?750:701
 $('consoleField').hidden=!!frontMap;$('frontStudy').hidden=!frontMap
 $('start').textContent=frontMap?'Side layout':'Load layout'
 $('boardtitle').textContent=frontMap?(phantom?'Phantom · Pilot front':'Tomcat · Pilot front'):'Console layout'
 if(frontMap){
   $('totals').textContent=Object.keys(layout).length+' studies · select a group'
   $('frontStudy').innerHTML='<div><div class="cap">'+chosen.family+' &nbsp; / &nbsp; Reference index</div><h3>From the pilot’s seat</h3>'+(phantom?'<p><a href="'+url('front/phantom/')+'">View the assembled F-4E in 3D ↗</a></p>':'')+'<p>Choose a face to inspect it. The groups are spread out for review. Their relative spacing and support geometry still need measurement.</p></div><div id="faceMap" style="aspect-ratio:1140/'+height+'">'+Object.entries(layout).map(([k,[x,y]])=>{
    const p=find[k]
    return '<button data-related="'+k+'" aria-label="'+esc(p.name)+'" title="'+esc(p.name)+'" style="left:'+100*x/1140+'%;top:'+100*y/height+'%;width:'+100*p.w/1140+'%;height:'+100*p.h/height+'%" class="'+(chosen===p?'chosen':'')+'"><img src="'+p.url+'" alt=""></button>'
   }).join('')+'</div><div class="dim"><div class="cap">'+maps[chosen.region]+'</div><h3>'+esc(chosen.name)+'</h3><p>Check the sight and both displays from the normal eye point. Try the gear and hook with hands on the controls. Keep knees clear at full pedal travel.</p></div>'
   $('review').textContent='Check seated fit ↗';$('hint').textContent='PDF export covers your saved side layout.';return
 }
 let flags=0
 const pct=n=>100*n/72+'%'
 $('track').innerHTML=Object.entries(rails).map(([r,name],i)=>{
  let str='',n=size[r],u=base[r],items=byRail(r),v=plan.fit[r]||[]
  for(let s=0;s<n;s+=u)str+='<button aria-label="Place in '+name+' at row '+(s+1)+'" class="bay" data-slot="'+r+'" data-s="'+s+'" style="top:'+pct(s)+';height:'+pct(u)+'">'+r+(s/u+1)+'</button>'
  if(n<72)str+='<div class="hotas" style="top:'+pct(n)+'">'+icon(r)+'<small>'+(r==='LI'?'Throttle':'Stick')+'</small><span>Reserved</span></div>'
  for(let a of items){
   let p=find[a.key],w=warnings(a);flags+=+!!w.length
   str+='<button draggable="true" aria-label="'+esc(p.name+' • '+name+' '+range(a.s,p.rows))+'" title="'+esc(p.family+' · '+p.name+' · '+range(a.s,p.rows)+' '+w.join(' · '))+'" class="unit '+(selected===a.id?'focus ':'')+(w.length?'flag':'')+'" style="top:'+pct(a.s)+';height:calc('+pct(p.rows)+' - 1px)" data-unit="'+a.id+'"><img src="'+p.url+'" draggable="false" alt=""></button>'
  }
  if(Number.isFinite(v[0]))str+='<div class="reach" style="top:'+pct(v[0]/pitch)+';height:'+pct((v[1]-v[0])/pitch)+'"></div>'
  if(Number.isFinite(v[2]))str+='<div class="reach" style="background:repeating-linear-gradient(45deg,#e0922540 0 3px,transparent 3px 8px);border-color:#f5be73;top:'+pct(v[2]/pitch)+';height:'+pct((v[3]-v[2])/pitch)+'"></div>'
  return (i===2?'<div class="arrow">▲ &nbsp; PILOT &nbsp; / &nbsp; AFT &nbsp; ▼</div>':'')+'<div><span class="railname">'+name+' </span><div data-r="'+r+'" class="trackBox">'+str+'</div></div>'
 }).join('')
 $('totals').textContent=plan.items.length+' modules · '+plan.items.reduce((v,a)=>v+find[a.key].rows,0)+' / 180 rows'
 $('review').textContent=flags?flags+' flagged · Review':'Check fit ↗'
 $('hint').textContent=front?'Front patterns open for inspection only.':'Pick a module, then a rail. Drag to reposition.'
}
function detail(){
 let p=chosen,a=plan.items.find(q=>q.id===selected),html=''
 const act=p.region?'Replica study':'Compact · '+p.collection
 if(p.rows){
  html='<div class="ruler"></div><div class="row"><h3>'+(a?'Move on console':'Add to console')+'</h3>'+(a?'<button id="remove">Remove</button>':'')+'</div><div class="place">'+Object.entries(rails).map(([r,n])=>{
   const c=choices(p,r,a?.id),no=!c.length
   return '<button data-add="'+r+'" '+(no?'disabled ':'')+'class="'+(a?.r===r?'on':'')+'" title="'+(no?'No compatible opening':range(c[0].s,p.rows))+'">'+n+(a?.r===r?' ✓':'')+'</button>'
  }).join('')+'</div>'
  if(a){
   const s=choices(p,a.r,a.id)
   html+='<select aria-label="Position on rail" id="position">'+s.map(v=>'<option value="'+v.s+'" '+(v.s===a.s?'selected':'')+'>'+range(v.s,p.rows)+' · '+Math.round(v.s*pitch)+' mm from front</option>').join('')+'</select><div id="status">'+warnings(a).join(' • ')+'</div>'
  }else html+='<span class="muted">'+(p.region?'Uses continuous rows. Check supports and wiring.':'Dimmed rails have no free matching bay.')+'</span>'
 }else html='<p><strong>Front only.</strong> '+(p.region?'Use a separate carrier. Check the intact beam, knee room, sight line and rear case depth.':'See the pilot kit for this instrument bay.')+'</p>'
 const linked=(p.region?p.codes.map(k=>find[k]||find['first-'+k]):p.matches.map(k=>find[k])).filter(Boolean)
 $('detail').innerHTML='<div class="cap">'+p.family+' &nbsp; / &nbsp; '+act+'</div><h2>'+esc(p.name)+'</h2><div id="preview"><img alt="'+esc(p.name)+'" src="'+p.url+'"><button id="inspect">'+(p.region?'Inspect in 3D':'Enlarge')+' ↗</button></div><div class="dim"><b class="chip">'+dim(p)+'</b><b class="chip">'+(p.rows?p.rows+' rows':maps[p.region]||p.station)+'</b>'+(p.region?'<b class="chip warn">Trial size</b>':'')+'</div>'+html+'<p>'+esc(p.note)+(p.region&&p.rows?' Installed width with pads is 149 mm.':'')+'</p><div class="flex"><a target="_blank" rel="noopener" href="'+esc(p.source)+'">Reference ↗</a>'+(p.scale?'<a target="_blank" rel="noopener" href="'+p.scale+'">Replica dimensions ↗</a>':'')+(p.region?'<a href="'+url(p.key==='vdi'?'vdi/Template.pdf':'planner/SnapPanel-Templates.pdf#page='+(p.i+2))+'" target="_blank">Template ↗</a>':'<a href="'+url(p.collection==='Modules'?'modules/#'+p.code:'pilot/#'+p.code)+'" target="_blank">Compact files ↗</a>')+'</div>'+(linked.length?'<div class="ruler"></div><div class="muted">'+(p.region?'Compare compact designs':'Related replica studies')+'</div><div class="flex" style="margin-top:7px">'+linked.map(q=>'<button style="font-size:12px;padding:5px 7px" data-related="'+q.key+'">'+(p.region?q.code:esc(q.name))+'</button>').join('')+'</div>':'')
 if(p.region){
  const guides=document.createElement('div')
  guides.className='flex'
  const destinations=p.key==='vdi'?[['vdi/','Interactive VDI ↗'],['vdi/VDI-D1-BOM.xlsx','D1 BOM ↓'],['vdi/Guide.pdf','D1 build guide'],['vdi/VDI-D1.zip','D1 fit kit ↓'],['workshop/#vdi','Earlier W2 ↗']]:
    p.air==='BU'?[['flight/#'+p.key,'3D parts, files & wiring ↗'],[p.key==='hsd'?'flight/H1-hsd.xlsx':'flight/bom/'+p.key+'.xlsx','BOM ↓'],[p.key==='hsd'?'flight/HSD-Guide.pdf':'flight/guides/'+p.key+'.pdf','Build PDF'],['workshop/#'+p.key,'Earlier W2 ↗']]:
    [['workshop/#'+p.key,'Build guide, BOM & wiring ↗'],['workshop/'+p.key+'.zip','Module kit ↓']]
  for(const [dest,title] of destinations){
   const link=document.createElement('a')
   link.href=url(dest)
   link.target='_blank'
   link.rel='noopener'
   link.textContent=title
   guides.appendChild(link)
  }
  $('detail').querySelector('.dim').after(guides)
 }
 if($('position'))$('position').onchange=e=>place(p.key,a.r,+e.target.value,a.id)
}
function render(){
 $('name').value=plan.name;$('undo').disabled=!historyStack.length
 document.querySelectorAll('.tile').forEach(e=>e.classList.toggle('chosen',e.dataset.p===chosen.key));board();detail()
}
function modal(title,body){
 const d=$('dlg');d.innerHTML='<div class="pad"><div class="row"><h2>'+title+'</h2><button data-close>Close</button></div>'+body+'</div>';d.showModal()
}
function fit(){
 const issues=plan.items.filter(a=>warnings(a).length)
 modal('Seated fit','<p>Set the seat and pedals first. With your shoulders supported, mark the first and last points you can comfortably operate on each rail. Measure both from its forward edge toward the seat in mm. Leave unmeasured pairs blank.</p><p>Mark the space your hand and HOTAS sweep through. Green edges show reach and amber hatching shows reserved space. The check covers panel footprints along each rail only.</p><form id="measure"><table><thead><tr><th>Rail</th><th colspan="2">Reach · mm</th><th colspan="2">Sweep · mm</th></tr></thead><tbody>'+Object.entries(rails).map(([k,n])=>'<tr><td>'+n+'</td>'+['From','To','From','To'].map((hint,i)=>'<td><input aria-label="'+n+' '+(i<2?'reach ':'sweep ')+hint+'" type="number" step="any" min="0" max="686" placeholder="'+hint+'" name="'+k+i+'" value="'+(plan.fit[k]?.[i]??'')+'"></td>').join('')+'</tr>').join('')+'</tbody></table><p class="muted">The drawing spans 686 mm including reserved HOTAS space. Check each lane separately. A blank band gives no reach result.</p><div class="fitgrid">'+checkList.map((x,i)=>'<label><input type="checkbox" name="c'+i+'" '+(plan.checks[i]?'checked':'')+'>'+x+'</label>').join('')+'</div><p><label>Fit notes<input name="notes" maxlength="160" value="'+esc(plan.notes)+'" placeholder="Seat position, hand clearance or monitor height"></label></p><div id="formerror" role="alert"></div><button class="primary">Apply checks</button></form>'+(issues.length?'<p>Current flags</p><ul>'+issues.map(a=>'<li>'+rails[a.r]+' · '+esc(find[a.key].name)+' — '+warnings(a).join(', ')+'</li>').join('')+'</ul>':''))
 $('measure').onsubmit=e=>{
  e.preventDefault()
  const f=new FormData(e.target),v={}
  for(let k in rails){
   let b=v[k]=[0,1,2,3].map(i=>f.get(k+i)===''?'':+f.get(k+i))
   for(let i of [0,2])if((b[i]!==''||b[i+1]!=='')&&(b[i]===''||b[i+1]===''||b[i]>=b[i+1])){$('formerror').textContent=rails[k]+'. Enter both limits in increasing order.';return}
  }
  edit(()=>{plan.fit=v;plan.notes=f.get('notes');plan.checks=checkList.map((q,i)=>!!f.get('c'+i))});$('dlg').close()
 }
}

const book='sp-layout-v1'
function download(blob,ext){
 let a=document.createElement('a');a.download=(plan.name.trim().replace(/[^a-z0-9-_ ]/ig,'').replace(/\s+/g,'-')||'SnapPanel')+'.'+ext
 a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function plans(){
 modal('My plans','<p>Changes save in this browser. Keep a named snapshot before trying a new layout, or export a file to edit on another device.</p><div class="flex"><button class="primary" id="save">Save snapshot</button><button id="export">Export plan ↓</button><button id="import">Import plan</button><input type="file" id="load" hidden accept=".json"></div><p id="message"></p>'+Object.entries(saved).reverse().map(([k,p])=>'<div class="ruler"></div><div class="row"><b>'+esc(p.name)+' · '+p.items.length+'</b><button data-load="'+k+'">Load</button><button data-del="'+k+'">Delete</button></div>').join(''))
 $('save').onclick=()=>{saved[id()]=structuredClone(plan);remember();$('dlg').close();plans();$('message').textContent=$('saved').textContent}
 $('export').onclick=()=>download(new Blob([JSON.stringify(plan,null,2)],{type:'application/json'}),'json')
 $('import').onclick=()=>$('load').click()
 $('load').onchange=async e=>{
  try{const p=JSON.parse(await e.target.files[0].text());if(!verify(p))throw Error();load(p)}
  catch{$('message').textContent='Choose a SnapPanel JSON plan with compatible, non-overlapping positions.'}
 }
}
function load(t){
 if(!verify(t))throw Error('Invalid plan')
 $('dlg').close()
 edit(()=>{plan=structuredClone(t);selected=null})
 focus(t.items.length?find[t.items[0].key]:find.uhf)
}
function inspect(){
 const p=chosen,v=$('viewer');$('toast').textContent=''
 v.innerHTML='<div class="pad"><div class="row"><h2>'+p.family+' · '+esc(p.name)+'</h2><button data-close>Close</button></div><div class="flex viewctl"><button data-view="flat" class="on">Face</button>'+(p.region?'<button data-view="three">3D orbit</button><button data-view="cuts">Openings</button>'+(p.rows?'<button data-view="pads">Rear pads</button>':''):'')+'<span class="muted">'+dim(p)+'</span></div><div id="stage"></div><p id="caption"></p><a href="'+esc(p.source)+'" target="_blank" rel="noopener">Open reference ↗</a></div>'
 v.showModal()
 function view(mode){
  destroy?.();destroy=null;let el=$('stage');el.replaceChildren()
  v.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===mode))
  $('caption').textContent=mode==='flat'?p.note:mode==='cuts'?'White areas mark trial openings. Check the fitted hardware and PCB before drilling.':mode==='pads'?'Four pads attach behind the face. Check engagement with your studs. Drag to rotate.':'Drag to orbit. Scroll to zoom. Controls show approximate shapes and travel is untested.'
  if(p.air==='BU'&&p.key!=='vdi'&&mode==='cuts'){
   const a=document.createElement('a')
   a.href=url(p.key==='hsd'?'flight/HSD-Guide.pdf':'flight/guides/'+p.key+'.pdf')
   a.textContent='Open the 1:1 template on the last page ↗';a.target='_blank';a.rel='noopener';el.append(a)
   $('caption').textContent='Check the 50 mm scale before marking. Face shows the earlier W2 layout.'
   return
  }
  if(p.air==='BU'&&p.key!=='vdi'&&mode==='flat')$('caption').textContent='Earlier W2 planning artwork. Use 3D orbit and Openings for the current study.'
  if(p.key==='vdi'&&mode==='cuts'){
   const a=document.createElement('a')
   a.href=url('vdi/Template.pdf');a.textContent='Open D1 template at actual size ↗'
   a.target='_blank';a.rel='noopener';el.append(a)
   $('caption').textContent='D1 uses a new opening pattern. Check the 100 mm scale bar before marking the support.'
   return
  }
  const flat=()=>{let im=new Image;im.src=mode==='cuts'?URL.createObjectURL(new Blob([svg(p,'print')],{type:'image/svg+xml'})):p.url;im.alt=p.name;el.append(im);if(mode==='cuts')destroy=()=>URL.revokeObjectURL(im.src)}
  if(mode==='flat'||mode==='cuts')flat()
  else try{destroy=mountModel(p,el,mode==='pads')}catch{el.replaceChildren();flat();$('caption').textContent='3D needs WebGL. Showing the elevation.'}
 }
 v.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));v.onclose=()=>{destroy?.();destroy=null}
 view(p.region?'three':'flat')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.close!==undefined)b.closest('dialog').close()
 if(d.p){chosen=find[d.p];selected=null;render()}
 if(d.related)focus(find[d.related])
 if(d.unit){
  let a=plan.items.find(q=>q.id===d.unit);focus(find[a.key],a)
  if(innerWidth<=655)$('detail').scrollIntoView({block:'nearest'})
 }
 if(d.slot){
  if($('detail').hidden)return say('Clear your filter to select a panel.')
  if(!chosen.rows)return say('Select a side panel first.')
  place(chosen.key,d.slot,+d.s,selected)
 }
 if(d.add&&plan.items.find(a=>a.id===selected)?.r!==d.add)place(chosen.key,d.add,null,selected)
 if(d.preset)load(starter(d.preset))
 if(d.load)load(saved[d.load])
 if(d.del){if(b.textContent==='Delete'){b.textContent='Confirm delete';return}delete saved[d.del];remember();$('dlg').close();plans()}
 if(b.id==='inspect')inspect()
 if(b.id==='remove')edit(()=>{plan.checks=[];plan.items=plan.items.filter(a=>a.id!==selected);selected=null})
})
document.addEventListener('dragstart',e=>{
 let b=e.target.closest('[data-unit],[data-p]');if(!b)return
 const move=b.dataset.unit||null,key=b.dataset.p||plan.items.find(a=>a.id===move)?.key
 if(!find[key]?.rows)return e.preventDefault()
 drag={move,key};e.dataTransfer.setData('text/plain',key);e.dataTransfer.effectAllowed=move?'move':'copy'
})
document.addEventListener('dragover',e=>{let b=e.target.closest('[data-r]');if(b&&drag){e.preventDefault();b.classList.add('target')}})
document.addEventListener('dragleave',e=>e.target.closest('[data-r]')?.classList.remove('target'))
document.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.target').forEach(b=>b.classList.remove('target'))})
document.addEventListener('drop',e=>{
 let b=e.target.closest('[data-r]');if(!b||!drag)return;e.preventDefault()
 const z=b.getBoundingClientRect(),r=b.dataset.r
 const pos=Math.max(0,Math.round(72*(e.clientY-z.y)/z.height-find[drag.key].rows/2))
 place(drag.key,r,pos,drag.move);drag=null
})
async function setup(){
 const stream=new Blob([Uint8Array.from(atob($('payload').textContent),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))
 const {studies,entries}=await new Response(stream).json()
 all=[...studies,...entries]
 find=Object.fromEntries(all.map((p,i)=>{
  p.i=i;p.url=URL.createObjectURL(new Blob([p.artwork],{type:'image/svg+xml;charset=utf-8'}))
  if(!p.air)p.air=p.code.slice(0,2)
  return [p.key,p]
 }))
 document.querySelectorAll('[data-link]').forEach(e=>e.href=url(e.dataset.link))
 let stored
 try{stored=JSON.parse(localStorage.getItem(book));if(verify(stored?.plan)){plan=stored.plan;saved=Object.fromEntries(Object.entries(stored.saved).filter(([k,v])=>/^[a-z0-9]+$/.test(k)&&verify(v)))}}catch{}
 plan??=starter('demo')
 $('air').innerHTML='<option value="">All aircraft</option>'+[...new Set(all.map(p=>p.family))].map(f=>'<option>'+f+'</option>').join('')
 for(let key of ['air','type'])$(key).onchange=changeFilter
 $('query').oninput=changeFilter
 $('front').onclick=()=>{front=true;$('query').value='';changeFilter()}
 $('side').onclick=()=>{front=false;$('query').value='';changeFilter()}
 $('undo').onclick=()=>{if(historyStack.length){plan=JSON.parse(historyStack.pop());selected=null;remember();render()}}
 $('name').oninput=e=>{plan.name=e.target.value;remember()}
 $('review').onclick=$('fit').onclick=fit
 $('plans').onclick=plans
 $('start').onclick=()=>!$('frontStudy').hidden?$('side').click():modal('Start a layout','<p>Choose a starting point or clear the rails. Undo restores your last layout. Existing snapshots stay available in My plans.</p><p>Tomcat and Phantom are proposed arrangements of replica studies for the R3.7 rig. The compact layouts use the original fixed bays.</p><div class="flex">'+Object.entries({demo:'Tomcat · Study',phantom:'F-4E · Study',PH:'F-4E · Compact',BU:'F-14B(U) · Compact',HU:'F-100D · Compact',HG:'A-10C II · Compact',empty:'Empty rails'}).map(([k,v])=>'<button data-preset="'+k+'">'+v+'</button>').join('')+'</div>')
 $('pdf').onclick=async()=>{
  $('pdf').disabled=true;$('pdf').textContent='Preparing…'
  try{const blob=await exportPDF(structuredClone(plan),{rails,size,find,range,dim,warnings,checkList,base});download(blob,'pdf');say('PDF ready · both consoles and seated fit checks included')}
  catch(err){console.error(err);say('PDF generation failed. Try reloading this saved plan.')}
  finally{$('pdf').disabled=false;$('pdf').textContent='Save PDF ↓'}
 }
 function initial(){
  const tag=location.hash.slice(1)
  if(tag.startsWith('plan=')){
   const next=readConsolePlan(tag,find)
   focus(find[plan.items[0]?.key]||find.uhf)
   if(!verify(next)){
    modal('Cannot load this picker link','<p>The selection is incomplete, out of date or overlaps. Your current layout is unchanged. Return to the picker and review your console choices.</p>')
    return
   }
   const list=next.items.map(a=>'<li>'+esc(find[a.key].name)+' · '+rails[a.r]+' · '+range(a.s,find[a.key].rows)+'</li>').join('')
   modal('Review picker layout','<h3>'+esc(next.name)+'</h3><ol>'+list+'</ol><p>'+esc(next.notes)+'</p><p>Loading replaces the active layout and keeps a copy in My plans. Close to leave your current plan unchanged.</p><button class="primary" id="loadPicker">Load layout</button>')
   $('loadPicker').onclick=()=>{
    saved[id()]=structuredClone(plan)
    $('air').value=find[next.items[0].key].family
    load(next)
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
   }
   return
  }
  if(tag==='PH-study'){focus(find['PH-comm']);$('start').click();return}
  let p=find[tag]||find.uhf
  if(tag&&p.matches?.length)p=find[p.matches[0]]
  if(tag==='BU-81'||tag==='BU-82'||tag==='BU-19')p=find[tag]
  $('air').value=p.family;focus(p)
 }
 addEventListener('hashchange',initial);initial()
 if(!verify(plan))throw Error('Invalid starter')
 document.body.dataset.ready='yes'
}
setup().catch(e=>{console.error(e);$('rack').textContent='Could not load the planner. Open it in a current browser.'})
