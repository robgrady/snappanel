import * as T from 'three'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const c=$('#view'),scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
const camera=new T.OrthographicCamera(-800,800,600,-600,1,10000),pov=new T.PerspectiveCamera(82,1,3,7000)
for(let cam of [camera,pov])cam.up.set(0,0,1)
let mode='all',zoom=1,az=0,el=1,span=0,focus,lit='white',target=null,selection='RI1',activeCam
const Z=new T.Vector3(0,0,1),v=(...x)=>new T.Vector3(...x),rad=Math.PI/180
let items=[],data=JSON.parse($('#stations').textContent),info=id=>data.find(z=>z.id===id)
scene.add(new T.AmbientLight(0xe6eff4,1.38))
function sun(col,p,n){let a=new T.DirectionalLight(col,n);a.position.set(...p);scene.add(a)}
sun(0xfff2da,[-500,-500,1050],2.13);sun(0xd3edff,[650,650,510],1.55);sun(0xe3f5ff,[-600,300,-250],.77)
const hs=k=>T.MathUtils.degToRad(k)
function put(o,d){
 if(d.name==='Cup_wall'||d.name==='Cup_lip'||d.name==='Cup_drain_tray')d.tag='X7'
 if(d.name.startsWith('Pilot_fan')||d.name.startsWith('Equipment_fan'))d.tag='X8'
 if(d.name==='Flood_strip'||d.name==='Light_shield')d.tag='X9'
 scene.add(o);o.userData=d;items.push(o)
}
const dec=(a,f)=>{const str=atob(a);let ar=new Uint8Array(str.length);for(let i=0;i<str.length;i++)ar[i]=str.charCodeAt(i);return new f(ar.buffer)}
for(let [d,aa,bb] of JSON.parse($('#inventory').textContent)){
 let g=new T.BufferGeometry(),xyz=Float32Array.from(dec(aa,Int16Array),x=>x/32)
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setIndex(new T.BufferAttribute(dec(bb,Uint16Array),1))
 const mat=new T.MeshStandardMaterial({color:'#'+d.color,roughness:.69,metalness:.15,flatShading:true})
 if(d.side=='H'){
  for(const sign of [-1,1]){
    const sh=g.clone();sh.translate(344,0,0);let n=new T.Mesh(sh,mat);n.scale.x=sign
    put(n,{...d,side:sign===1?'R':'L'})
  }
 }else put(new T.Mesh(g,mat),d)
}
function plate(label,xy,w,h,color,d,vertical=false,type='txt'){
 const cv=document.createElement('canvas');cv.width=512;cv.height=Math.max(48,Math.round(512*h/w));const g=cv.getContext('2d'),a=cv.width,b=cv.height
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
 if(type=='scope'&&label!=='NAV'){
   g.fillStyle='#0a2429';g.fillRect(0,0,a,b);g.fillStyle=color;g.font='bold 29px monospace';g.fillText(label,256,38)
   g.strokeStyle='#41776f';g.lineWidth=3;g.strokeRect(16,15,480,480)
   if(label==='ENGINE'){
     for(let j=0;j<2;j++)for(let i=0;i<2;i++){
       g.save();g.translate(143+i*225,170+204*j);g.beginPath();g.arc(0,0,80,hs(140),hs(397));g.strokeStyle='#76b898';g.lineWidth=10;g.stroke()
       g.fillText(j===0?'RPM':'TEMP',0,59);g.fillText(j===0?'81':'512',0,8)
       g.rotate(hs(25+i*22-j*57));g.fillRect(-4,-86,8,46);g.restore()
     }
   }else{
     const a=label==='RADIO'?['COM 1    125.00','COM 2    132.50','COM 3    245.75','TACAN      041X','IFF        1200']:['FUEL     82 %','DC L   28.0 V','DC R   28.0 V','HYD       NML','AIR        ON']
     for(let i=0;i<5;i++){
       g.fillStyle='#123537';g.fillRect(36,84+i*79,440,64)
       g.fillStyle=i===0?'#ffc86c':color;g.font='bold 38px monospace';g.fillText(a[i],256,116+i*79)
     }
   }
 }else if(type=='scope'){
    g.fillStyle='#0c2427';g.fillRect(0,0,a,b);g.strokeStyle='#306161';g.lineWidth=3
    for(let i=1;i<6;i++){g.beginPath();g.moveTo(256,45);g.lineTo(256,467);g.stroke();g.translate(256,256);g.rotate(Math.PI/5);g.translate(-256,-256)}
    for(let k=1;k<5;k++){g.beginPath();g.arc(256,255,k*48,0,Math.PI*2);g.stroke()}
    g.fillStyle=color;g.font='bold 29px monospace';g.fillText(label,255,32)
    for(let i=0;i<5;i++){g.fillRect(i*91+63,476,24,8);g.fillRect(30,i*91+58,9,19)}
    g.beginPath();g.arc(256,255,21,0,Math.PI*2);g.strokeStyle=color;g.stroke()
    for(let [xx,yy] of [[140,197],[316,132],[321,369]]){g.fillRect(xx,yy,12,12)}
 }else{
    g.font='bold '+Math.min(b*.86,494/(label.length*.59))+'px Arial';g.fillText(label,a/2,b*.52,a-4)
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const plane=new T.PlaneGeometry(w,h);if(vertical)plane.rotateX(Math.PI/2)
 plane.translate(...xy)
 put(new T.Mesh(plane,new T.MeshBasicMaterial({map:tex,alphaTest:.36,side:T.FrontSide})),d)
}
for(let d of data){
 let key=d.id,dd={tag:key,name:'Legend',side:d.board,lane:key[1]=='O'?'outer':'inner',role:d.start?'panel':'control'}
 if(d.rows){
  let x=(key[0]=='L'?-1:1)*(dd.lane=='outer'?550:344),y=648.9-(d.first-1+d.rows/2)*9.525,z=121.3
  if(key==='RI4')continue
  if(key==='LI3')z=121.5
  plate(d.name,[x,y+d.rows*4.7625-(d.rows>=20?13:11),z],99,d.rows>=20?15:13,'#e4eee5',dd)
  if(d.icon=='radio')plate(['125.00','132.50','245.75'][Number(key[2])-1],[x-20,y-5,124.2],53,14,'#87f7b8',dd)
 }
}
for(let j=0;j<5;j++){
 const dd={tag:'X'+(j+1),name:'Legend',role:'display',side:'C',lane:'center'}, xx=(j-2)*203
 if(j==2){plate('UFC   •   1 2 5 . 0 0',[0,709.6,410],135,22,'#abf5bf',dd,true)
 for(let i=0;i<20;i++)plate('12345' .concat('67890ABCDE+-<>*')[i],[((i%5)-2)*32,703.7,374-Math.floor(i/5)*31],18,15,'#fff',dd,true)
 }else plate(['NAV','SYSTEMS','','ENGINE','RADIO'][j],[xx,709.7,350],146,146,'#95edbc',dd,true,'scope')
}
for(let [i,t] of ['GEAR','JETTISON','RWR','HOOK'].entries()){
 const x=-279+i*186,dd={tag:'F'+(i+1),name:'Legend',role:'display',side:'C',lane:'center'}
 plate(t,[x,701.5,224],112,15,'#e8efe6',dd,true)
}
let shadow=(()=>{let cv=document.createElement('canvas');cv.width=cv.height=256;let g=cv.getContext('2d');let gr=g.createRadialGradient(128,128,22,128,128,127);gr.addColorStop(0,'rgba(10,34,37,.39)');gr.addColorStop(1,'rgba(10,34,37,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);let o=new T.Mesh(new T.PlaneGeometry(2020,1520),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(cv),depthWrite:false}));o.position.set(0,350,-358);scene.add(o);return o})()
const flood={white:'#fff6d4',green:'#50ff97',red:'#fa473e',off:'#304544'}
const views={
 all:[-26,44,1840,[0,339,118],'Assembly','Two independent consoles','The left throttle sits flush ahead of the optional auxiliary grip. The right stick and forearm rest lift with the frame. Four displays and the UFC stay on a separate front bridge.'],
 pilot:[0,-42,1300,[0,0,0],'Approximate eye position','Pilot’s view','Drag to look down either side. Select a panel to see its connector. The display symbols and grip shapes illustrate the layout. Try the flood colors and deploy the keyboard.'],
 top:[0,89.98,1620,[0,361,37],'Above the seat','Four panel rows','The outer rows add 206 mm to each side. Both inner frames retain independent control trays. Select a station below to inspect its position and input assignment.'],
 frame:[-25,48,1630,[0,310,25],'Covers removed','Five removable crossmembers','The 60 mm box sections carry each control bay. Sleeve joints extend the crossmembers to the outboard row. Three X braces resist racking. Turn either outer row off to see the split.'],
 rear:[-131,19,397,[329,8,0],'Rear pivot · detail','One lock, two positions','The bronze sector rotates with the beam. Its holes line up with the orange spring bolt at 0° and 90°. Guarded paddles at both rear edges share the release. The cable linkage and catch response still need development.'],
 wire:[15,60,1590,[0,303,33],'Decks uncovered','One board on each side','Green blocks mark removable switch plugs. Amber paths show wiring below the rails. Each side carries its USB board under the forward crossmember. Keep lamps, axes and fan power on separate connectors.'],
 door:[50,18,1910,[0,260,110],'Entry · right side raised','Clear the entry path','Both rows and their controls rise as one. The keyboard stows first. The hydraulic link slows descent. Verify independent locks, anti-drop protection and hand clearance on a guarded fixture.']
}
let which='R',pull='closed'
function reset(){
 let a=views[mode];az=hs(a[0]);el=hs(a[1]);span=a[2];focus=v(...a[3]);if(mode==='rear'&&which==='L'){az=-az;focus.x=-focus.x}zoom=1;target=null;draw()
}
function selectView(key){
 $('#lockpanel').hidden=key!=='rear'
 pull='closed'

 mode=key;let a=views[mode]
 if(key=='door'){$('#L').value=0;$('#R').value=90;$('#desk').checked=false}
 if(['all','pilot','top','frame','wire'].includes(key))$('#L').value=$('#R').value=0
 if(key=='rear'){$(which==='R'?'#L':'#R').value=0}
 $('#tag').textContent=a[4];$('#topic').textContent=a[5];$('#desc').textContent=a[6]
 all('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===key))
 reset()
}
function visible(d){
 let showOut=$(d.side==='L'?'#left':'#right').checked
 if((d.lane==='outer'&&!showOut)||(d.lane==='solo'&&showOut))return false
 if(d.tag==='LI4'&&!$('#aux').checked)return false
 if(mode==='rear'&&(d.side!=which||['panel','control','wire','lamp','tray'].includes(d.role)||['Box_spine','Strip_support','DZUS_angle'].includes(d.name)))return false
 if(['wire','frame'].includes(mode)&&(d.side==='C'||['host','panel','control','lamp'].includes(d.role)))return false
 if(mode==='frame'&&d.role==='wire')return false
 if(mode==='wire'&&['Index_sector','Rear_bar','Rear_extension','Rear_tab','Guard','Release'].includes(d.name))return false
 return true
}
const moves=['frame','wire','panel','control','lamp','tray']
function draw(){
 const la=+$('#L').value,ra=+$('#R').value
 const showDesk=$('#desk').checked
 $('#la').value=la+'°';$('#ra').value=ra+'°'
 let status=ang=>ang==0?'down':ang==90?'upright':'in travel'
 $('#status').textContent='L '+status(la)+'  ·  R '+status(ra)+'. '+([la,ra].some(i=>i>0&&i<90)?'Bolt withdrawn. Support throughout travel.':'End positions shown. Confirm both locks physically.')
 const manual=mode==='rear'&&pull!=='closed'
 const current=which==='R'?ra:la
 const end=current===0||current===90
 $('#bolt').textContent=!end?'In travel. Independent arrest hardware still needs design.':manual?'The '+(pull==='seat'?'inside':'outside')+' paddle requests release. The bolt retracts 16 mm. Separate safety pin shown removed.':'Indexed at '+current+'°. The removable safety pin is also shown. Release buttons preview the linkage after safe support and pin removal.'
 if(manual)$('#status').textContent='Release preview only. Support the deck throughout travel.'
 all('[data-side]').forEach(b=>b.setAttribute('aria-pressed',which===b.dataset.side))
 all('[data-pin]').forEach(b=>{b.setAttribute('aria-pressed',pull===b.dataset.pin);b.disabled=!end})
 const w=c.clientWidth,h=c.clientHeight;renderer.setSize(w,h,false)
 shadow.visible=!['frame','rear','wire','pilot'].includes(mode)
 for(let o of items){
    const d=o.userData,sign=d.side==='L'?-1:1,angle=d.side=='L'?la:ra,t=angle*rad,cs=Math.cos(t),sn=Math.sin(t)
    o.visible=visible(d);if(!o.visible)continue
    o.rotation.x=0;o.position.set(0,0,0)
    if(moves.includes(d.role))o.rotation.x=t
    if(d.role==='safe')o.visible=angle===0
    if(d.role==='park')o.visible=angle===90
    if(d.role==='index'&&angle>0&&angle<90)o.position.x=-16*sign
    if(manual&&d.side===which){
      if(['safe','park'].includes(d.role))o.visible=false
      if(d.role==='index')o.position.x=-16*sign
      if(d.name==='Release'&&((pull==='seat')===(d.lane==='inner')))o.position.z=-4
    }
    if(d.role==='desk')o.position.y=showDesk?-340:0
    if(d.role==='rod'||d.role==='barrel'){
      const dy=60*cs-20*sn-150,dz=60*sn+20*cs+270,L=Math.hypot(dy,dz),a=Math.atan2(dz,dy)-Math.atan2(290,-90)
      const q=d.role==='rod'?L-Math.hypot(90,290):0
      o.rotation.x=a;o.position.y=150-150*Math.cos(a)-270*Math.sin(a)+dy*q/L;o.position.z=-270-150*Math.sin(a)+270*Math.cos(a)+dz*q/L
    }
    const mt=o.material
    if(mt.emissive){
        mt.emissive.set(0)
        if(d.name==='Flood_strip'){mt.color.set(flood[lit]);if(lit!=='off')mt.emissive.set(flood[lit]).multiplyScalar(.62)}
        if(lit!=='off'&&['panel','control'].includes(d.role))mt.emissive.set(flood[lit]).multiplyScalar(lit==='white'?.017:.083)
        if(mode==='wire'&&['frame','tray'].includes(d.role)){mt.transparent=true;mt.opacity=.18;mt.depthWrite=false}
        else if(mt.transparent){mt.transparent=false;mt.opacity=1;mt.depthWrite=true}
        if(manual&&d.role==='index')mt.emissive.set('#ff8434');if(target&&target===d.tag)mt.emissive.set('#955217').multiplyScalar(.93)
    }
 }
 const width=854+206*Number($('#left').checked)+206*Number($('#right').checked)
 $('#strap').textContent=target?info(target).title.toUpperCase():mode==='rear'?(which==='R'?'RIGHT':'LEFT')+' INDEX   /   '+current+'°':mode==='pilot'?'PILOT   /   LOOK AROUND':width.toLocaleString('en-US')+' mm    /    CONSOLE SPAN'
 all('[data-lit]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lit===lit))
 all('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a=='left'?la===90&&!ra:b.dataset.a=='right'?ra===90&&!la:!la&&!ra))
 if(mode==='pilot'){
   pov.aspect=w/h;pov.fov=THREECLAMP((w<h?114:94)/zoom,35,118);pov.updateProjectionMatrix()
   pov.position.set(0,42,586);pov.lookAt(v(Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el)).add(pov.position));activeCam=pov
 }else{
  const L=span/zoom*Math.max(1,w/h*(mode==='rear'?.7:mode==='top'?.81:mode==='frame'||mode==='wire'?.85:.76))
  camera.left=-L*.5;camera.right=L*.5;camera.top=L*h/w*.5;camera.bottom=-camera.top;camera.updateProjectionMatrix()
  camera.position.set(3400*Math.sin(az)*Math.cos(el),-3400*Math.cos(az)*Math.cos(el),3400*Math.sin(el)).add(focus)
  camera.lookAt(focus);activeCam=camera
 }
 renderer.render(scene,activeCam)
}
function THREECLAMP(a,b,c){return Math.max(b,Math.min(c,a))}
function inspect(k){
 const d=info(k);if(!d)return
 selection=k;$('#chooser').value=k;$('#port').textContent=d.start?d.board+' • D'+d.start+'–'+(d.start+3):'Independent'
 $('#details').textContent=(d.rows?'Rows '+d.first+'–'+(d.first+d.rows-1)+'. ':'')+d.detail
}
function locate(){
 const k=selection,d=info(k)
 if(d.id[1]==='O')$(d.board==='L'?'#left':'#right').checked=true
 if(k==='LI4')$('#aux').checked=true
 selectView('all')
 let bb=new T.Box3()
 items.filter(o=>o.userData.tag===k&&o.visible&&o.userData.role!='wire').forEach(o=>bb.expandByObject(o))
 if(bb.isEmpty())return
 target=k;bb.getCenter(focus);span=Math.max(415,bb.getSize(v()).length()*1.8)
 az=0;el=d.rows?1.16:d.id==='F5'||d.id==='X6'||d.id==='X7'?.95:.22
 draw()
}
$('#chooser').innerHTML=data.map(d=>'<option value="'+d.id+'">'+d.id+' / '+d.title+'</option>').join('')
$('#chooser').onchange=e=>inspect(e.target.value)
$('#locate').onclick=locate
all('[data-v]').forEach(b=>b.onclick=()=>selectView(b.dataset.v))
all('[data-lit]').forEach(b=>b.onclick=()=>{lit=b.dataset.lit;draw()})
all('[data-side]').forEach(b=>b.onclick=()=>{which=b.dataset.side;selectView('rear')})
 all('[data-pin]').forEach(b=>b.onclick=()=>{pull=b.dataset.pin;draw()})
function stow(){pull='closed';if(mode==='rear'&&(+$('#L').value>0||+$('#R').value>0)){let want=+$('#L').value>0&&+$('#R').value===0?'L':+$('#R').value>0&&+$('#L').value===0?'R':which;if(want!==which){which=want;reset()}}if(+$('#L').value||+$('#R').value)$('#desk').checked=false;if(target)reset();draw()}
for(let s of ['#L','#R'])$(s).oninput=stow
all('[data-a]').forEach(b=>b.onclick=()=>{$('#L').value=b.dataset.a==='left'?90:0;$('#R').value=b.dataset.a==='right'?90:0;stow()})
for(let s of ['#left','#right','#aux'])$(s).onchange=()=>{if(target)reset();draw()}
$('#desk').onchange=()=>{if($('#desk').checked){$('#L').value=$('#R').value=0;if(['wire','frame','rear','door'].includes(mode))selectView('all')}draw()}
$('#reset').onclick=reset;$('#whole').onclick=()=>selectView('all')
function mag(q){zoom=THREECLAMP(zoom*q,mode==='pilot'?.8:.42,mode==='pilot'?2.3:5);draw()}
$('#plus').onclick=()=>mag(1.22);$('#minus').onclick=()=>mag(1/1.22)
c.onwheel=e=>{e.preventDefault();mag(Math.exp(-e.deltaY*.0013))}
let drag=null
c.onpointerdown=e=>{drag=[e.clientX,e.clientY,az,el];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];az=drag[2]-dx*.006;el=THREECLAMP(drag[3]+dy*.006,mode==='pilot'?-1.53:-1.4,mode==='pilot'?.55:1.5707);draw()}
c.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4){
 let r=c.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*(e.clientX-r.x)/r.width-1,1-2*(e.clientY-r.y)/r.height),activeCam)
 let hit=ray.intersectObjects(items.filter(o=>o.visible&&o.userData.tag),false)[0]
 if(hit){inspect(hit.object.userData.tag);target=selection;draw()}
}drag=null}
c.onpointercancel=()=>drag=null
inspect(selection);selectView('all');window.onresize=draw
