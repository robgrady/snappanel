import {scene} from './scene.js'
import spec from './spec.json'
import {fresh,make,structure,fit,occupied,span,validate,routes,vendors,adapter,fmt,mm,esc} from './plan.mjs'
const $=id=>document.getElementById(id)
const views={host:'Rig',pilot:'Pilot',rear:'Rear',mount:'Mount',rails:'Rails',plates:'Carriers',bay:'Explode'}
const hosts={desk:'Desk',mts:'MONSTERTECH MTS',sf:'SimFab'}
const steps={
 desk:['Set two metal 4040 post clamps 595 mm apart on a suitable rear desk edge. Check the jaws against the actual top and apron.','Seat two 640 mm posts. The screen center is 380 mm above the worktop. Keep the independent stand behind H1. This example leaves 17 mm between the upright and rail.','Register the four inboard angle clips, then check edge strength and tipping resistance.'],
 mts:['Retain both HOTAS supports, desk, towers, crossbars and central monitor plate. The view shows the standard desk footprint.','Check tower pitch of 595 mm and the inner front groove 20 mm behind the front face. Check available slot height.','Fit the rail clips around the existing crossbars. Sweep the sliding desk through its travel before using the rig.'],
 sf:['Bare R3.7 only. Remove the FP 0.1 bridge from this plan. E2 has no side tubes here. The reference is 32 mm square at 880 mm pitch. Stop on a mismatch.','Trial S1/S2 at 180 mm and 350 mm from the rear coupler center. Offset the 840 mm returns outboard.','Set 900 mm posts at 1000 mm pitch, 880 mm forward of that datum. Use a separate display stand. Check the seat and pedal area.']
}
const note={desk:'Two metal edge clamps carry 4040 uprights. The monitor stands separately, 17 mm behind the rail at the support post.',mts:'Four angle clips meet the inner faces of the existing towers. Leave the VESA plate and HOTAS mounts in place.',sf:'Two metal saddles per side support offset returns. The square-tube dimensions are provisional. The monitor uses a separate stand.'}
const base=location.protocol==='file:'?'https://robgrady.github.io/snappanel/':new URL('../',location.href).href
$('base').href=$('home').href=base+'screen/'
if(location.protocol==='file:')for(const id of ['manual','guide','get','bom'])$(id).href=base+'frame/'+$(id).getAttribute('href')
const opt=(v,t)=>'<option value="'+v+'">'+t+'</option>'
const msg=t=>{$('message').hidden=false;$('message').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$('message').hidden=true,5300)}
let s=fresh(),current='L1',view='host',render,geometry
const url=new URL(location.href)
try{
 if(url.hash.startsWith('#p=')){
  const raw=url.hash.slice(3)
  if(raw.length>24000)throw Error()
  s=validate(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)))))
  structure(s,spec)
 }else if(url.searchParams.has('width')){
  const q=url.searchParams
  s=validate({...s,w:Number(q.get('width')),h:Number(q.get('height')),d:Number(q.get('depth'))})
 }
}catch{s=fresh();msg('Invalid setup. Loaded the 27-inch reference.')}
if(Object.hasOwn(hosts,url.searchParams.get('host')||''))s.host=url.searchParams.get('host')
if(Object.hasOwn(views,url.searchParams.get('view')||''))view=url.searchParams.get('view')
const number=(id,label,val)=>'<label>'+label+'<input type="number" step="0.1" data-key="'+id+'" value="'+Number(val)+'"></label>'
function hostFields(){
 for(const b of $('hosts').children)b.setAttribute('aria-pressed',b.dataset.host===s.host)
 $('profile').value=s.profile;$('location').value=s.low?'lower':'upper'
 $('section').innerHTML=s.profile==='custom'?number('custom','Side (mm)',s.custom):''
 $('caseFields').innerHTML=number('w','Case W (mm)',s.w)+number('h','Case H (mm)',s.h)+number('d','Case D (mm)',s.d)+(s.host==='desk'?number('desk','Desk (mm)',s.desk):s.host==='sf'?number('tube','Tube (mm)',s.tube):'')
 $('mountTitle').textContent=hosts[s.host]+' attachment'
 $('steps').innerHTML=steps[s.host].map(t=>'<li>'+t+'</li>').join('')
}
$('vendor').innerHTML=Object.entries(vendors).map(([k,[name]])=>opt(k,name)).join('')
$('views').innerHTML=Object.entries(views).map(([k,title])=>'<button data-view="'+k+'">'+title+'</button>').join('')
function editor(){
 const a=s.items[current]||make('proof'),multi=span(current)>1
 const hidden=Object.keys(s.items).filter(k=>span(k)>1).flatMap(occupied)
 const ids=spec.bays.map(([k])=>k).filter(k=>!hidden.includes(k)).concat(['T12','T23','T123'])
 const side=s.low?'Lower':'Upper'
 $('bay').innerHTML=ids.map(k=>opt(k,({L1:'Left · display',R1:'Right · display',L2:'Left · short',R2:'Right · short'})[k]||side+' · '+k.slice(1).split('').join(' + '))).join('')
 $('bay').value=current
 $('vendor').value=a.key
 $('vendor').options[0].text=multi?'Restore separate bays':'Printed proof'
 $('vendor').options[1].disabled=multi
 const v=vendors[a.key]
 if(multi&&!s.items[current])$('vendor').value=''
 const intro=multi&&!s.items[current]?'<p class="hint">Select hardware to replace the selected bays with one backplate. This clears those assignments.</p>':''
 if(['proof','empty'].includes(a.key)){$('details').innerHTML=intro+'<p class="hint">'+(intro?'':v[5])+'</p>';return}
 const field=(k,l)=>number(k,l,a[k])
 $('details').innerHTML='<p class="hint">'+v[5]+(v[9]?' <a href="'+v[9]+'" target="_blank" rel="noopener">Reference ↗</a>':'')+'</p>'+
 '<label>Device label<input id="name" maxlength="40" value="'+esc(a.name)+'"></label>'+
 '<label>Display solution<select id="route">'+Object.entries(routes).map(([k,t])=>opt(k,t)).join('')+'</select></label>'+
 '<div class="fields trip">'+field('w','W (mm)')+field('h','H (mm)')+field('d','D (mm)')+'</div>'+
 (['diy','oem','shared'].includes(a.route)?'<div class="fields">'+field('stack','Added depth (mm)')+(a.route==='shared'?field('count','Windows (1–4)'):'')+'</div>':'')+
 '<details id="pattern"><summary>Rear pattern &amp; DXF</summary><p class="hint">Pilot view. Four rectangular centers relative to the device center. X right, Y up. Measure offsets before exporting a trial blank.</p>'+
 '<div class="fields">'+field('px','X pitch (mm)')+field('py','Y pitch (mm)')+field('ox','X offset (mm)')+field('oy','Y offset (mm)')+field('hole','Clear Ø (mm)')+'</div>'+
 '<p class="hint">Optional centered cable window. Use 0 × 0 mm for a solid back.</p><div class="fields">'+field('cw','Width (mm)')+field('ch','Height (mm)')+'</div>'+
 '<label class="toggle"><input id="confirmed" type="checkbox" '+(a.verified?'checked':'')+'> I measured this device and its rear pattern</label></details>'
 $('route').value=a.route
}
function downloadable(name,text){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}))
 link.download='F27-'+name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000)
}
function show(reset=true){
 let g
 try{g=structure(s,spec)}
 catch(e){
  $('notice').hidden=false;$('notice').textContent=e.message+' Preview paused.'
  for(const id of ['link','listBtn','export','svgPlate'])$(id).disabled=true
  $('preview').style.opacity=.42;return
 }
 geometry=g
 $('preview').style.opacity=1;$('notice').hidden=true;$('link').disabled=$('listBtn').disabled=false
 const f=fit(s,current),t=current[0]==='T'?(s.low?'Lower':'Upper')+' '+current.slice(1):current
 const groups=g.panels.filter(b=>b.issues.length).map(b=>b.id)
 $('status').textContent=span(current)>1&&!s.items[current]?'Choose a device for the combined plate.':f.empty?'Open bay.':f.issues.length?f.issues.join(' '):f.proof?'Proof only · '+f.w+' × '+f.h+' mm carrier.':'Planar check only · '+f.w+' × '+f.h+' mm plate · '+mm(f.depth)+' total depth. Verify cooling, screw engagement and load.'
 $('status').classList.toggle('warn',!!f.issues.length)
 $('svgPlate').hidden=$('export').hidden=f.proof||f.empty
 $('svgPlate').disabled=$('export').disabled=!!(f.issues.length||g.issues.length)
 const text={host:note[s.host],mount:steps[s.host][1],pilot:'The green carriers keep the rail pattern independent of the panel. Select a panel to change its hardware.',rear:'The amber clips pull the horizontal rails against the posts. The monitor stays on its own support.',plates:'Remove the faces to see the plate pattern. Amber plates have unresolved measurements.',rails:'Nine square profiles and twelve metal gussets. The upper or lower extension has two short posts.',bay:'Select a bay and move the slider. The printed trial uses a 4 mm carrier, a 12 mm spacer and a 3 mm face. Device graphics are illustrative.'}
 $('callout').innerHTML='<strong>'+hosts[s.host]+' · '+(s.profile==='custom'?mm(g.p):s.profile)+'</strong> &nbsp; '+text[view]
 const summary='Side gap '+mm(g.xgap)+' · Vertical gap '+mm(g.ygap)+(s.host==='sf'?' · Bare R3.7 only · Excludes E2 and the existing FP 0.1 bridge · Tube size unverified':' · '+mm(Math.abs(g.clear))+(g.clear<0?' below':' above')+' desk level')
 $('checks').textContent=[summary,...g.issues,groups.length?'Measure or revise '+groups.join(', ')+'.':''].join(' ')
 $('checks').classList.toggle('warn',!!(groups.length||g.issues.length))
 $('sceneLabel').textContent=view==='bay'?t+' · '+mm(f.w)+' × '+mm(f.h):'1160 mm wide · '+mm(g.height)+' high'
 $('cut').innerHTML='<table><tr><th>Profile</th><th>Qty</th><th>Length</th></tr>'+[['H1 horizontal',2,1160],['H2 cap',1,760],['V1 side',4,428-g.p],['V2 extension',2,210-g.p]].map(([k,n,l])=>'<tr><td>'+k+'</td><td>'+n+'</td><td>'+mm(l)+'</td></tr>').join('')+'</table><p class="hint">Net '+mm(5212-6*g.p)+' before kerf. Use matching slot nuts and gussets. Host members stay 4040.</p>'
 $('spread').hidden=view!=='bay'
 for(const b of $('views').children)b.setAttribute('aria-pressed',b.dataset.view===view)
 if(render)render(s,g,view,current,view==='bay'?Number($('separate').value):0,reset)
}
function pick(id){
 current=id;editor();show(view==='bay')
}
$('hosts').onclick=e=>{if(e.target.dataset.host){s.host=e.target.dataset.host;view='host';hostFields();show()}}
$('views').onclick=e=>{if(e.target.dataset.view){view=e.target.dataset.view;if(view==='bay'&&span(current)>1&&!s.items[current]){current='L1';editor()}show()}}
$('zoom').onclick=()=>{view='mount';show()}
$('separate').oninput=()=>show(false)
$('profile').onchange=e=>{s.profile=e.target.value;hostFields();show()}
$('location').onchange=e=>{s.low=e.target.value==='lower';editor();show()}
$('display').oninput=e=>{const k=e.target.dataset.key;if(k){s[k]=e.target.valueAsNumber;show(false)}}
$('bay').onchange=e=>pick(e.target.value)
$('vendor').onchange=e=>{
 const key=e.target.value
 for(const k of Object.keys(s.items))if(occupied(k).some(p=>occupied(current).includes(p)))delete s.items[k]
 if(key==='proof')current=occupied(current)[0]
 else s.items[current]=make(key)
 editor();show()
}
$('modules').oninput=e=>{
 const a=s.items[current],k=e.target.dataset.key
 if(!a)return
 if(e.target.id==='route'){a.route=e.target.value;a.verified=false;editor()}
 else if(e.target.id==='name')a.name=e.target.value
 else if(e.target.id==='confirmed')a.verified=e.target.checked
 else if(k){a[k]=e.target.valueAsNumber;a.verified=false;$('confirmed').checked=false}
 else return
 show(false)
}
$('svgPlate').onclick=()=>{
 const f=fit(s,current),{a,w,h}=f
 if(f.issues.length)return
 const rect=(W,H,k='')=>'<rect x="'+(-W/2)+'" y="'+(-H/2)+'" width="'+W+'" height="'+H+'" '+k+'/>'
 const loc=[...f.through,...f.holes].map(([x,y,d])=>'<circle cx="'+x+'" cy="'+(-y)+'" r="'+(d/2)+'"/>').join('')
 downloadable(current+'-trial.svg','<svg xmlns="http://www.w3.org/2000/svg" width="'+(w+20)+'mm" height="'+(h+52)+'mm" viewBox="'+[-w/2-10,-h/2-10,w+20,h+52].join(' ')+'"><g stroke="black" stroke-width=".3" fill="none">'+rect(w,h)+loc+rect(a.w,a.h,'stroke-dasharray="4 3"')+(a.cw?rect(a.cw,a.ch):'')+'<path d="M-50 '+(h/2+10)+'h100 m-100 -3v6 m100 -6v6"/></g><g text-anchor="middle" font-family="sans-serif" font-size="4"><text y="'+(h/2+19)+'">100 mm · '+current+' · pilot view · top ↑</text><text y="'+(h/2+27)+'">Dashed housing · trial only · verify before machining</text></g></svg>')
}
$('export').onclick=()=>downloadable(current+'-trial-mm.dxf',adapter(fit(s,current)))
$('link').onclick=async()=>{
 const link=base+'frame/#p='+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s))))
 try{await navigator.clipboard.writeText(link);msg('Plan copied. The link includes device labels and measurements.')}
 catch{prompt('Copy your F27 setup',link)}
}
$('listBtn').onclick=()=>{
 const rows=[['F27-A',s.host,s.profile,'All dimensions in mm'],['Ring section',geometry.p,'Case',s.w,s.h,s.d],['Member','Quantity','Length'],['H1',2,1160],['H2',1,760],['V1',4,fmt(428-geometry.p)],['V2',2,fmt(210-geometry.p)]]
 if(s.host==='desk')rows.push(['4040 clamped uprights',2,640])
 if(s.host==='sf')rows.push(['4040 posts',2,900],['4040 returns',2,840])
 rows.push(['Bay','Center X','Center Y','Plate W','Plate H','Device','Route','W','H','Depth','Added','Pitch X','Pitch Y','Offset X','Offset Y','Bore','Port W','Port H','Check'])
 for(const b of geometry.panels){
  const a=b.a
  rows.push([b.id,b.x,b.y,b.empty?0:b.w,b.empty?0:b.h,b.proof?b.type:a.name,b.proof?'Dummy':a.route,...(b.proof?[b.small?181:194,b.small?102:204,3,12,140,b.small?64:100,0,0,4.5,100,b.small?32:68]:[a.w,a.h,a.d,a.stack,a.px,a.py,a.ox,a.oy,a.hole,a.cw,a.ch]),b.issues.join(' ')||'Check physically'])
 }
 rows.push(['Fit warnings',geometry.issues.join(' ')||'All physical checks open'])
 downloadable('schedule.csv',rows.map(r=>r.map(v=>'"'+(typeof v==='string'&&/^\s*[+=@-]/.test(v)?"'":'')+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'))
}
try{render=scene($('viewport'),pick)}
catch{$('viewport').innerHTML='<p>3D needs WebGL. Use the build guide for the six illustrated views.</p>'}
hostFields();editor();show()
