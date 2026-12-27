import {workshop} from './scene.js'
import {guide,ports,base} from './guide.mjs'
import {shopping,limits,pinChart,sources,pad,pageFor,route,live,row,wiringNotes} from './references.mjs'
const $=id=>document.getElementById(id)
const {data,thumbs,files,offline,pdf,paper,pack}=JSON.parse($('raw').textContent)
$('raw').remove()
const kit=data.kit,code=kit.code,steps=guide(kit),last=steps.length
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const img=s=>'data:image/jpeg;base64,'+thumbs[s.id-1]
const file=(body,mime)=>URL.createObjectURL(new Blob([Uint8Array.from(atob(body),c=>c.charCodeAt(0))],{type:mime}))
const manual=offline?file(pdf,'application/pdf'):code+'-Build.pdf'
const paperURL=offline?file(paper,'application/pdf'):code+'-Paper.pdf'
const zipURL=offline?file(pack,'application/zip'):code+'-Print.zip'
const pages=5+Math.ceil(last/4)
const carrierLink='<a href="'+(offline?base:'../')+'pcb/carrier/#kit='+code+'&step=1" target="_blank" rel="noopener">C1 carrier in 3D ↗</a>'
const pcbLink='<a href="'+(offline?base:'../')+'pcb/#'+(code==='VP-04'?'modules-':'pilot-')+code+'" target="_blank" rel="noopener">SP24-A pad map ↗</a>'
const printFiles='<div class="resources"><a href="'+paperURL+'" download="'+code+'-Paper.pdf">Paper guide · PDF ↓</a><a href="'+zipURL+'" download="'+code+'-Print.zip">STL + 3MF · ZIP ↓</a></div>'
const links=Object.fromEntries(Object.entries(files).map(([id,[name,body]])=>[id,file(body,name.endsWith('.csv')?'text/csv':'application/octet-stream')]))
let active,scene,frame,playing=false,through=false,lastStep
const key='snap.build.'+code+'.B'
try{lastStep=Number(localStorage.getItem(key))}catch{}
function target(p){
 $('point').hidden=!p
 if(p)Object.assign($('point').style,{left:p.x+'px',top:p.y+'px'})
}
try{scene=workshop($('model'),kit,data,target)}catch(error){
 console.warn('Using illustrated reference',error.message)
 $('model').hidden=true;$('still').hidden=true;document.querySelector('.upper').hidden=true
}
$('kits').value=code
$('kits').onchange=e=>{location.href=offline?e.target.value+'-Build.html':route(e.target.value)}
function stop(){
 playing=false;cancelAnimationFrame(frame)
 $('play').textContent='▶  Play'
}
function position(n){
 $('slide').value=n
 scene?.apply(n/100)
 $('end').textContent=n>=99.5?'Start view':'End view'
}
$('play').onclick=()=>{
 if(playing)return stop()
 if(Number($('slide').value)>=99)position(0)
 const start=performance.now()-Number($('slide').value)*19
 playing=true;$('play').textContent='Ⅱ  Pause'
 const run=now=>{
  const f=Math.max(0,Math.min(100,(now-start)/19))
  position(f)
  if(f<100)frame=requestAnimationFrame(run)
  else stop()
 }
 frame=requestAnimationFrame(run)
}
$('slide').oninput=e=>{stop();position(Number(e.target.value))}
$('end').onclick=()=>{stop();position(Number($('slide').value)>=99?0:100)}
$('zoom').onclick=()=>scene.zoom(true)
$('locate').onclick=()=>scene.zoom(true)
$('whole').onclick=()=>scene.zoom(false,true)
$('ghost').onclick=()=>{
 through=!through
 $('ghost').setAttribute('aria-pressed',String(through))
 scene.show(active,Number($('slide').value)/100,false,through)
}
$('minus').onclick=()=>scene.nudge(.8)
$('plus').onclick=()=>scene.nudge(1.25)
$('full').src=img(steps[0])
const dialog=$('dialog'),panel=$('panel')
function more(){$('more').hidden=panel.scrollTop+panel.clientHeight>=panel.scrollHeight-10}
panel.onscroll=more
$('more').onclick=()=>panel.scrollBy({top:panel.clientHeight*.75,behavior:reduced?'instant':'smooth'})
new ResizeObserver(more).observe(panel)
$('picture').onload=more
function go(i){
 if(!steps[i-1])return
 if(dialog.open)dialog.close()
 if(location.hash!=='#s'+i)location.hash='s'+i
 else showStep(i)
}
function showStep(i){
 stop()
 if(dialog.open)dialog.close()
 const s=steps[i-1]||steps[0]
 active=s
 const n=s.id
 $('prev').disabled=n===1
 $('next').textContent=n===last?'Review steps  ☷':'Next   →'
 $('progress').style.width=(100*n/last)+'%'
 $('number').textContent='Step '+pad(n)+' / '+last
 $('chapter').textContent=s.chapter
 $('title').textContent=s.title
 $('item').textContent=s.item
 $('action').textContent=s.action
 $('check').replaceChildren(Object.assign(document.createElement('strong'),{textContent:'Check  '}),s.check)
 $('sheetTitle').textContent='Instructions · p. '+pageFor(n)
 $('picture').src=img(s);$('still').src=img(s)
 $('pdf').href=manual+'#page='+pageFor(n)
 $('sheet').onclick=()=>open('sheet')
 $('extra').textContent=s.file?'Get '+(s.file==='plate'?'kit':'3MF')+' ↓':'Parts & files'
 $('extra').onclick=()=>s.file?download(s.file):open('parts')
 $('pinbar').hidden=!s.pin
 $('pinbar').innerHTML=s.pin?'<b>Wire entry</b>'+ports[code][s.pair].pins.map((v,i)=>'<span class="'+(i+1===s.pin?'hot':v?'':'empty')+'">'+(i+1)+(v?'':' ×')+'</span>').reverse().join(''):''
 $('pinbar').title='View from the wire side. Pin 1 is on the right. × means leave open.'
 $('report').href=base+'roadmap/#'+new URLSearchParams({test:s.feature,part:s.part,stage:s.stage,build:code,step:n})
 $('save').textContent='Copy step link'
 document.title=code+' / '+pad(n)+' · '+s.title+' · SnapPanel'
 try{if(location.hash||!lastStep)localStorage.setItem(key,n)}catch{}
 panel.scrollTop=0;requestAnimationFrame(more)
 const move=s.delta.some(Boolean)&&s.hot.length&&!s.spread
 const pos=s.overview?.12:move?0:1
 $('playbar').hidden=!scene||!move
 $('static').hidden=!!(scene&&move)
 $('locate').hidden=!scene
 $('still').hidden=!!scene
 if(!scene)$('static').textContent='Illustrated view · WebGL 2 unavailable'
 through=false;$('ghost').setAttribute('aria-pressed','false')
 $('ghost').disabled=!s.hot.length
 scene?.show(s,pos,!reduced&&!!s.at)
 position(100*pos)
}
function download(id){
 const a=document.createElement('a')
 a.href=links[id];a.download=files[id][0];a.click()
}
function resource(keys){return '<div class="resources">'+keys.map(k=>'<a href="'+links[k]+'" download="'+files[k][0]+'">'+files[k][0]+' ↓</a>').join('')+'</div>'}
function open(type){
 stop()
 const s=active
 let html='',label=''
 if(type==='print'){
  label=code+' · Print options'
  html='<div class="tag">Paper guide · US Letter · '+pages+' pages</div><h3>Print the whole build</h3><p>Print single-sided at actual size (100%). The panel and tray layouts on pages '+(pages-2)+' and '+(pages-1)+' each have a 100 mm scale check. The last page is a reusable test record.</p>'+
   '<div class="resources"><a href="'+paperURL+'" target="_blank" rel="noopener">Open paper guide ↗</a><a href="'+paperURL+'#page='+(pages-2)+'" target="_blank" rel="noopener">Full-size layouts ↗</a></div>'+
   '<button id="oneSheet" class="solid">Print step '+s.id+' only</button><h3>Download files</h3>'+printFiles+
   '<p>Print the stud gauge first. The 6.9 mm grouped 3MF includes the face and two wings. '+(code==='HG-02'?'Print SP12-Tray separately.':'Hold the 06 tray. Ties foul the modeled latch and leads.')+' Use the STL files as an alternative.</p><p>'+limits+'</p>'
 }else if(type==='list'){
  label=code+' · All '+last+' steps'
  html=steps.map((a,i)=>(steps[i-1]?.chapter!==a.chapter?'<div class="tag">'+a.chapter+'</div>':'')+'<button class="jump '+(s===a?'focus':'')+'" data-go="'+a.id+'"><span>'+pad(a.id)+'</span>'+a.title+'</button>').join('')
 }else if(type==='parts'){
  label='Parts & files  /  '+code
  html=printFiles+'<div class="tag">Hardware B · '+kit.station+' · 12 rows</div><h3>Print in this order</h3>Gauge first, then the standard 6.9 mm kit. '+(code==='HG-02'?'Add one SP12-Tray.':'Hold the 06 tray. Ties foul the modeled latch and leads.')+resource(code==='HG-02'?['gauge','plate','tray']:['gauge','plate'])+
  '<details><summary>Use loose pieces for a different bore</summary><p>Print one loose face and two of the same wing. Skip the grouped plate.</p>'+resource(['face','6.7','6.9','7.1'])+'</details>'+
  '<h3>Test the controls</h3>Check the bushings with the SP-Fit coupon.'+(files.knob?' Test one SP-D6 on a matching 6 mm D shaft before printing four total. The grouped plate excludes knobs.':'')+resource(files.knob?['coupon','knob']:['coupon'])+
  '<h3>Workshop files</h3>'+resource(['Parts','Wiring'])+'<div class="resources">' +carrierLink+pcbLink+'<a href="'+manual+'" target="_blank">Printable guide ↗</a>'+(offline?'':'<a download href="'+code+'-Build.html">Offline 3D guide ↓</a>')+'<a href="'+base+'roadmap/test-card.pdf" target="_blank">Test card ↗</a></div>'+
  shopping(code).map(([k,v])=>'<div class="stock"><b>'+k+'</b><span>'+v+'</span></div>').join('')+'<p>'+limits+'</p>'+sources(code)
 }else if(type==='pins'){
  label='Pin chart  /  '+code
  html='<div class="tag">Logical order · male mating face</div>'+'<div class="resources">' +carrierLink+pcbLink+'</div>'+pinChart(code,s.pair,s.pin)+wiringNotes.map(t=>'<p>'+t+'</p>').join('')+resource(['Wiring'])+sources(code)
 }else if(type==='sheet'){
  label='Instructions  /  Page '+pageFor(s.id)
  const start=Math.floor((s.id-1)/4)*4
  html=steps.slice(start,start+4).map(a=>'<section class="instruction '+(s===a?'focus':'')+'"><div class="tag">Step '+pad(a.id)+' / '+a.chapter+'</div><h3>'+a.title+'</h3><img src="'+img(a)+'" alt="'+a.title+'">'+row(a)+'<button class="solid" data-go="'+a.id+'">Show step '+a.id+' in 3D</button></section>').join('')
 }else{
  label='Using the assembly guide'
  html='<h3>Work one step at a time</h3><p>Use the arrow keys or Back and Next. Steps opens the chapter list. Each URL points to one step. Bookmark it or use Copy step link.</p><p>Drag the part to orbit. Pinch or scroll to zoom. Play and the slider show the placement. The orange ring identifies the location. Whole step widens the view. See through reveals hidden parts.</p><p>The instruction image opens the four steps on its printed page. The PDF and 3MF files work offline. Web links and reports require the internet. Keep both offline guides together to switch builds.</p><h3>Record what happened</h3><p>Report this test opens a draft for the current step. Nothing is sent automatically. Record successes, failed checks and safety concerns separately. Never repeat a hazardous failure.</p><p>'+limits+'</p>'+sources(code)
 }
 $('modalName').textContent=label;$('content').innerHTML=html
 if(!dialog.open)dialog.showModal()
 $('content').scrollTop=0
 const chosen=$('content').querySelector('.focus,.marked')
 if(chosen)chosen.scrollIntoView({block:type==='sheet'?'start':'center'})
}
$('printMenu').onclick=()=>open('print')
addEventListener('beforeprint',()=>{
 stop()
 if(dialog.open)dialog.close()
 const s=active
 $('printStep').innerHTML='<p class="tag">SnapPanel · R3.7 / Hardware B · '+code+' · Step '+s.id+' of '+last+'</p><h1>'+s.title+'</h1><img alt="Step illustration" src="'+img(s)+'">'+row(s)+'<hr><p>Measured result and notes</p><br><hr><br><hr><p>'+limits+'</p><small>'+live(code,s.id)+'</small>'
})
$('list').onclick=()=>open('list');$('parts').onclick=()=>open('parts')
$('help').onclick=()=>open('help');$('pins').onclick=()=>open('pins')
$('close').onclick=()=>dialog.close()
$('content').onclick=e=>{if(e.target.id==='oneSheet'){dialog.close();window.print();return}const b=e.target.closest('[data-go]');if(b)go(Number(b.dataset.go))}
$('prev').onclick=()=>go(active.id-1)
$('next').onclick=()=>active.id===last?open('list'):go(active.id+1)
$('save').onclick=async()=>{
 const link=live(code,active.id)
 try{await navigator.clipboard.writeText(link);$('save').textContent='Link copied'}
 catch{window.prompt('Copy this step link',link)}
}
addEventListener('keydown',e=>{
 if(dialog.open||e.target.matches('select,input,textarea')||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(active.id+(e.key==='ArrowRight'?1:-1))}
})
function fromHash(){const n=Number(/^#s(\d+)$/.exec(location.hash)?.[1]);showStep(steps[n-1]?n:0)}
addEventListener('hashchange',fromHash)
fromHash()
if(!location.hash&&lastStep>1&&steps[lastStep-1]){
 const b=document.createElement('button')
 b.textContent='Resume step '+lastStep+' →'
 b.onclick=()=>go(lastStep)
 $('extra').parentNode.prepend(b)
 addEventListener('hashchange',()=>b.remove(),{once:true})
}
