import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js'
import {unzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import catalog from './catalog.json'
import revision from '../../b1/overlay.json'
const $=id=>document.getElementById(id),{modules,sizes}=catalog,repo='https://github.com/robgrady/snappanel/'
const palette={gold:0xeab350,dark:0x23292e,red:0xbc3527,steel:0x717e89,light:0xf5f0dd,sky:0x617e91,earth:0x80543a,digit:0x141719,ivory:0xe6e1d6}
Object.assign(sizes,revision.info)
for(const [k,m] of Object.entries(modules)){
 const p=revision.mods[k]
 m.parts=m.parts.filter(r=>!p.omit.includes(r[1]))
 for(const row of m.parts){
  const n=p.swap[row[1]]
  if(n){row[2]=n;row[5]=n.includes('Globe')?'B1 engraved hemisphere. Fill recessed markings.':'B1 airspeed tip clearance trial.'}
 }
 const fresh=new Map()
 for(const a of p.add){
  const row=fresh.get(a.file)
  if(row){row[3]+=a.qty;if(!row[0].split(' ').includes(a.ref))row[0]+=' '+a.ref}
  else fresh.set(a.file,[a.ref,a.file,a.file,a.qty,a.use==='Trial'?'Detail':a.use,a.note])
 }
 m.parts.push(...fresh.values())
}
let b1
async function upgrades(){
 if(window.STL_ARCHIVES?.B1)return unzipSync(Uint8Array.from(atob(window.STL_ARCHIVES.B1),c=>c.charCodeAt(0)))
 const res=await fetch('../../bench/parts.zip')
 if(!res.ok)throw Error('Missing B1 components')
 return unzipSync(new Uint8Array(await res.arrayBuffer()))
}
const V=(...a)=>new T.Vector3(...a),rad=Math.PI/180
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,5000),canvas=$('view')
let renderer,orbit,root,model,key,files,selected,url,token=0,side='angle',port,ready=false,shared
const decode=new STLLoader(),pool=new Map()
const brass=0xe3ac65,mint=0x36ac9f,pale=0xc4cfcd,graphite=0x394951,black=0x20272b,bone=0xf5edd4,pcb=0x459961
const draw=()=>renderer?.render(scene,camera)
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 orbit=new OrbitControls(camera,canvas)
 orbit.addEventListener('change',draw)
 orbit.minZoom=.3;orbit.maxZoom=16
 scene.add(new T.HemisphereLight(0xf5fcff,0xb4c3cd,1.65))
 for(const [x,y,z,power,color] of [[-2,4,3,2.05,0xfff4df],[3,1,-2,1.75,0xe4f8ff],[1,-2,1,.5,0xe2f2ff]]){
  const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
 }
}catch(e){renderer=null;$('status').textContent='3D requires WebGL. STL files and guides are still available.'}
function frame(reset=true){
 if(!root||!renderer||!root.children.length)return
 const {clientWidth:w,clientHeight:h}=$('stage')
 if(!w||!h)return
 renderer.setSize(w,h,false)
 const box=new T.Box3().setFromObject(root,true),mid=box.getCenter(V())
 const v=side==='front'?[0,0,1]:side==='rear'?[-.73,.27,-1]:side==='split'?[-1.2,.33,1]:side==='plug'?[.33,.46,1]:side==='single'?[.45,.5,1]:[-.8,.31,1]
 const dir=reset?V(...v).normalize():camera.position.clone().sub(orbit.target).normalize()
 camera.position.copy(mid).addScaledVector(dir,900);orbit.target.copy(mid)
 camera.lookAt(mid);camera.updateMatrixWorld()
 const ext=new T.Box3()
 root.traverse(o=>{
  if(!o.geometry)return
  o.geometry.computeBoundingBox()
  ext.union(o.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)))
 })
 const center=ext.getCenter(V());center.z=0
 const offset=center.applyQuaternion(camera.quaternion)
 camera.position.add(offset);orbit.target.add(offset)
 const q=ext.getSize(V()),extent=Math.max(q.x/w*1.12,q.y/h*1.28,.002)
 camera.left=-extent*w/2;camera.right=-camera.left;camera.top=extent*h/2;camera.bottom=-camera.top
 camera.zoom=1;camera.updateProjectionMatrix();orbit.update();draw()
}
new ResizeObserver(()=>frame(false)).observe($('stage'))
function piece(g,color,x,y,z,rx=0,ry=0,rz=0,parent=root,shine=.08){
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.63,metalness:shine,vertexColors:!!g.attributes.color}))
 o.position.set(x,y,z);o.rotation.set(rx*rad,ry*rad,rz*rad,'ZYX');parent.add(o)
 return o
}
function group(x,y,z,rz=0,parent=root){
 const a=new T.Group();a.position.set(x,y,z);a.rotation.z=rz*rad;parent.add(a);return a
}
function rod(r,x,y,z,h,col=brass,parent=root,sides=32){
 return piece(new T.CylinderGeometry(r,r,h,sides),col,x,y,z+h/2,90,0,0,parent,.28)
}
function block(w,h,d,x,y,z,col,parent=root){return piece(new T.BoxGeometry(w,h,d),col,x,y,z,0,0,0,parent)}
function get(name){
 const row=model.parts.find(r=>r[1]===name)
 if(!row)throw Error('Unlisted part '+name)
 return row
}
function stl(name,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,parent=root,relief=0){
 const h=get(name)[2],id=h+'-'+color+'-'+relief
 if(!pool.has(id)){
  const g=decode.parse(files[h+'.stl'].slice().buffer)
  g.computeBoundingBox()
  g.translate(0,0,-g.boundingBox.min.z)
  if(relief){
   const pos=g.attributes.position,colors=[],face=new T.Color(color),ink=new T.Color(relief)
   const threshold=g.boundingBox.max.z-.24
   for(let i=0;i<pos.count;i+=3){
    const globe=name.includes('Globe-')
    const c=(globe?[0,1,2].every(j=>Math.hypot(pos.getX(i+j),pos.getY(i+j),pos.getZ(i+j))<42.22):Math.min(pos.getZ(i),pos.getZ(i+1),pos.getZ(i+2))>threshold)?ink:face
    for(let j=0;j<3;j++)colors.push(c.r,c.g,c.b)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  }
  pool.set(id,g)
 }
 const o=piece(pool.get(id),relief?0xffffff:color,x,y,z,rx,ry,rz,parent)
 o.userData.part=name
 return o
}
function clock(s){
 const x=key==='WS-09'?-38:0,y=key==='WS-09'?1:0
 const a=group(x,y,0)
 for(const [n,c,z,t]of [['A1-adapter',graphite,0,1],['A2-face',0x313539,1,3],['A3-sleeve',0x64727b,-34.6,-.1],['A5-rim',0x23282c,2.8,5],['C01-Static-watch',0x111517,1,4]]){
  stl(n,c,0,0,z+s*t,0,0,0,a,n==='C01-Static-watch'?bone:0)
 }
 stl('A6-crown',black,-21.2,-21.2,11+s*6,180,0,0,a)
 stl('A7-pusher',0x7c878b,21.2,21.2,10.2+s*6,180,0,0,a)
 for(const t of [-1,1]){
  const x=t*24.1,y=-x,z=2.8+s*6
  rod(1.5,x,y,z-16,16,brass,a);rod(2.78,x,y,z,1.7,pale,a)
  block(3.94,.52,.2,x,y,z+1.7,black,a)
  rod(3,x,y,-9.2-2*s,3.2,brass,a,6)
 }
}
function adi(s){
 for(const [n,c,x,y,z,rx,f]of [
 ['01-Flange',graphite,0,0,1.5,0,3],['03-Tunnel',black,0,0,-8.5,0,-1],
 ['04-SlipPocket',pale,0,0,-14.5,0,-2],['05-BankMask',graphite,0,0,-22.5,0,-2],
 ['06-Globe-N',0x93aab6,0,3,-51.5,-90,-3],['07-Globe-S',0x705143,0,3,-51.5,90,-3],
 ['08-TrimPlate',black,0,0,7.5,0,4],['09-TrimWheel',bone,0,0,10.5,0,5],['10-TrimStripe',black,0,0,22.6,0,5],
 ['17-Saddle-1',pale,0,0,-59.5,0,-3],['17-Saddle-1',pale,0,-94,-59.5,0,-3]
 ])stl(n,c,x,y,z+f*s,rx,0,0,root,n.includes('Globe-')?bone:0)
 for(const x of [0,112])for(const y of [0,112])stl('12-Post-1',pale,x,y,s)
}
let cards=[]
function board(parent,z){
 cards.push({obj:parent,z})
 stl('SP24-A-fit',pcb,0,0,z-9.6,0,0,0,parent)
 for(const x of [-40,40]){
  rod(2.8,x,0,z-8,8,pale,parent)
  rod(1.5,x,0,z-10,13,brass,parent)
  rod(2.94,x,0,z-12,2.4,brass,parent,6)
 }
 for(const bank of 'XYZ')for(let i=1;i<=8;i++)for(const y of [-3.5,3.5]){
  const x=padX(bank+i)
  if(i===1)block(2,2,.2,x,y,z-9.7,brass,parent)
  else rod(1,x,y,z-9.8,.2,brass,parent,16)
  rod(.53,x,y,z-9.86,.07,black,parent,12)
 }
}
function mounting(s){
 const m=model,t=key==='FP-04'?5:3,back=-t-3-m.depth-3
 const face=t===5?'11-BayAdapter':'R4-face'
 stl(face,graphite,0,0,-t,0,0,0,root,sizes[get(face)[2]].size[2]>t+.2?bone:0)
 if(m.rail){
  for(const [x,y]of m.holes)stl('R4-wing',mint,x,y,-6-1.6*s,0,0,x>0?180:0)
  for(const x of new Set(m.studs.map(v=>v[0])))stl('Rail-witness',pale,x,0,-9-3*s)
  for(const [x,y]of m.studs){
   rod(3.2,x,y,-11+1.1*s,8);rod(4.6,x,y,-3+1.1*s,2.4)
   block(6,.85,.35,x,y,-.6+1.1*s,black)
  }
 }else stl('Panel-receiver',mint,0,0,-t-3-1.6*s)
 for(const [x,y]of m.holes){
  const z=-t-3-m.depth-3.5*s
  rod(3,x,y,z,m.depth,0x9dadae,root,6)
  rod(1.5,x,y,-t-9+s*1.9,t+9)
  rod(2.94,x,y,s*1.9,2.5);rod(1.25,x,y,s*1.9+2.48,.16,black,root,6)
  rod(1.5,x,y,back-s*7,8);rod(2.94,x,y,back-2.5-s*7,2.5)
 }
 stl('Rear-bridge',mint,0,0,back-5*s)
 const a=group(0,0,back-6.8*s,m.rotate)
 if(m.edge){
  stl('Edge-angle',pale,-8,-12,0,-90,0,0,a)
  stl('Edge-board-sled',0x589996,-11-s*1.7,0,0,0,90,0,a)
  for(const y of [-7,7]){
   rod(2.9,0,y,-5,2,brass,a,6)
   const nut=rod(2.9,0,y,-9,2,brass,a,6);nut.position.x=-12-s*1.7;nut.rotation.z=Math.PI/2
  }
  const socket=group(-11-s*3.8,0,-62,0,a);socket.rotation.y=Math.PI/2
  board(socket,0)
 }else for(let i=0;i<m.boards;i++)board(group(0,((m.boards-1)/2-i)*26,0,0,a),0)
 if(['WS-09','FP-30'].includes(key))clock(s)
 if(key==='FP-04')adi(s)
 const plan=revision.mods[key]
 for(const a of plan.add){
  if(!a.pos)continue
  const [x,y,z,rz,rx=0]=a.pos
  stl(a.file,palette[a.color],x,y,z+a.stage*s,rx,0,rz,root,a.ink?bone:0)
  if(a.file.startsWith('Hinge-')&&a.file.endsWith('-body')){
   piece(new T.CylinderGeometry(.75,.75,sizes[a.file].size[0]+3,24),pale,x,y+12.55,22.8+3*s,0,0,90)
  }
 }
 for(const [name,[x,y,z,rz,col,stage]]of Object.entries(plan.placements)){
  stl(name,palette[col],x,y,z+stage*s,0,0,rz,root,col==='digit'?bone:0)
 }
 for(const [name,[x,y,z,rx]]of Object.entries(m.poses)){
  if(plan.omit.includes(name)||name in plan.placements)continue
  const row=get(name)
  if(!/^[BC]/.test(name)||name==='C01-Static-watch'||!['Detail','Dial'].includes(row[4]))continue
  const bright=/Readout|Relief-|Legend-lens|Index-cap|Marked-key|Selector-fin/.test(name)
  const color=bright?0x161e21:/Domed-lens/.test(name)?0xd89756:/Bat-sleeve|Shaft-spacer|T-grip|Paddle-tip/.test(name)?pale:/Striped-rotor/.test(name)?0xd59530:0x262f35
  const offset=z>=0?1+Math.min(4,z/3):z<-10?-3.3:-2.1
  stl(name,color,x,y,z+offset*s,rx,0,0,root,bright?bone:0)
 }
}
const wireColors={White:0xe1ded3,Black:0x171d24,Blue:0x4290dd,Orange:0xd37830,Gray:0x919ea4,Violet:0x9878cf,Green:0x498e53,Red:0xda4443,Brown:0x875645}
const padX=pad=>44-({X:10,Y:35.25,Z:60.5})[pad.at(-2)]-2.5*(Number(pad.at(-1))-1)
function circuit(){
 if(port==='B4')return model.lighting.map(([pin,color])=>({pin:Number(pin),color:wireColors[color]}))
 return model.pads.filter(r=>r[6].split(' · ')[0]===port).map(r=>({pin:Number(r[6].split(' · ')[1]),color:wireColors[r[3]],pad:r[5],copy:+r[0]}))
}
function connector(s,installed=false){
 const wires=circuit(),count=+port[1],w=count*5+4
 const shift=installed?1:Math.max(1,s*1.65)
 const anchor=installed?group(0,-model.h*.32-38,-model.depth-(model.edge?142:64)):group(0,-28,0)
 if(installed)anchor.rotation.y=Math.PI
 for(const sign of [1,-1]){
  const y=sign*(shift+8)
  block(w,15,12,0,y,0,sign===1?0x96ab9b:0xc7c7af,anchor)
  block(w+1,2,13,0,y-sign*5,0,graphite,anchor)
  for(let j=0;j<count;j++){
   const x=(j-(count-1)/2)*5
   block(3.6,4,.8,x,y+sign*3,6.3,0xd1803f,anchor)
   if(sign===1){
    if(shift>3.6){
     block(3.6,5,7,x,y-10,0,0x899e91,anchor)
     block(1.4,4,1.4,x,y-13,0,brass,anchor)
    }else block(3.6,shift*2+1,7,x,-.1,0,0x899e91,anchor)
   }else block(3.9,.6,7,x,y+7.5,0,black,anchor)
   const line=wires.find(t=>t.pin===j+1)
   if(!line)continue
   const wire=rod(.77,x,0,0,sign>0?32:15,line.color,anchor)
   wire.rotation.x=0;wire.position.set(x,y+sign*(sign>0?23:15),0)
  }
 }
 stl(port+'-tie',graphite,0,shift+33,1.2,0,0,0,anchor,bone)
 if(!installed&&port!=='B4'){
  const card=group(0,52+shift,0)
  card.rotation.y=Math.PI
  board(card,9.6)
 }
 root.updateMatrixWorld(true)
 for(const line of wires){
  const x=(line.pin-1-(count-1)/2)*5
  const from=V(x,shift+46.8,0).applyMatrix4(anchor.matrixWorld)
  let end,via
  if(line.pad){
   const card=cards[line.copy-1]||cards[0]
   end=V(padX(line.pad),-3.5,card.z-9.8).applyMatrix4(card.obj.matrixWorld)
   via=V(padX(line.pad),-4,card.z-23).applyMatrix4(card.obj.matrixWorld)
  }else{
   end=installed?V(-model.w*.27+x,model.h*.15,-14):V(x,52+shift,0)
   via=end.clone().add(V(0,-6,installed?-30:0))
  }
  const p=new T.CubicBezierCurve3(from,from.clone().add(V(0,installed?28:13,0)),via,end)
  piece(new T.TubeGeometry(p,38,.76,8,false),line.color,0,0,0)
 }
}

function pose(next,reset=true){
 if(!ready)return
 side=next
 for(const b of $('views').children)b.setAttribute('aria-pressed',b.dataset.v===side)
 $('solo').textContent=side==='single'?'Show mount':'Isolate'
 $('gap').disabled=side==='single'
 const s=+$('gap').value/10
 $('mode').textContent=side==='single'?selected[1]+' · STL':side==='plug'?port+'  /  hand mate':'B1  /  '+fmt(model.w)+' × '+fmt(model.h)+' mm  /  '+(s?'Exploded':'Seated')
 $('legend').style.visibility=['plug','single'].includes(side)?'hidden':'visible'
 $('note').textContent=side==='single'?'Individual STL in print orientation. Check scale, the contact face and small features in your slicer.':side==='rear'?'Showing the '+port+' tail only. Select a port below to change it. Wire routing and connector housings are illustrative. Check real bend and service clearance.':side==='plug'?'The printed ID fastens to the panel leads. Both connector halves are purchased. This diagram shows how they mate. Use Port-map.csv for pin numbers and wire colors.':'The mount uses the downloadable STL geometry. Metalwork and PCB details are illustrative. Loose options, donor controls and wiring are omitted.'+(model.rail?' The two light strips are spacing gauges.':'')
 if(!renderer)return
 drop()
 cards=[];root=new T.Group();scene.add(root)
 if(side==='single')stl(selected[1],0xbfd8d2)
 else if(side==='plug')connector(s)
 else {mounting(s);if(side==='rear')connector(0,true)}
 frame(reset)
}
function drop(){
 if(!root)return
 scene.remove(root)
 const cached=new Set(pool.values())
 root.traverse(o=>{if(o.geometry&&!cached.has(o.geometry))o.geometry.dispose();o.material?.dispose()})
 root=null
}
const label=r=>r[0]+'  ·  '+r[1].replaceAll('-',' ')
const fmt=x=>String(Math.round(x*10)/10)
function choose(row,show=true){
 selected=row
 const [ref,name,h,q,role,note]=row,d=sizes[h]
 $('sel').textContent=name
 $('xyz').textContent=q+' ×   /   '+d.size.map(fmt).join(' × ')+' mm   /   '+d.OrcaSlicer[0]+' g each (est.)'
 $('xyz').title='OrcaSlicer PLA estimate, 0.4 mm A1 nozzle and 0.2 mm layers'
 $('desc').textContent=note
 for(const el of $('parts').children)el.setAttribute('aria-pressed',el.dataset.part===name)
 $('feedback').href=repo+'issues/new?'+new URLSearchParams({title:'[B1 fit] '+key+' / '+name,body:[key+' · '+model.name+' / '+ref+' / '+name+'.stl',location.origin+location.pathname+'#'+key+'~'+name,'','Seat and variant','Printer, material and layer height','Expected and measured dimensions in mm','Panel, fastener and plug access','What worked and what needs changing','Photos or source'].join('\n')})
 if(url)URL.revokeObjectURL(url)
 url=URL.createObjectURL(new Blob([files[h+'.stl']],{type:'model/stl'}))
 $('save').href=url;$('save').download=name+'.stl'
 if(show){history.replaceState(null,'','#'+key+'~'+name);pose('single');if(innerWidth<761)$('stage').scrollIntoView({block:'nearest'})}
}
function list(value){
 const box=$('parts');box.replaceChildren()
 const ordered=['Mount','Plug','Clock','Detail','Dial','Screen','Motion','Service','Gauge','Option','Carrier','Alternate']
 const rows=model.parts.filter(r=>!value||r[0].split(' ').includes(value)||r[4]===value).sort((a,b)=>ordered.indexOf(a[4])-ordered.indexOf(b[4]))
 for(const row of rows){
  const b=document.createElement('button');b.className='part';b.dataset.part=row[1]
  const tag=document.createElement('i');tag.textContent=row[4]
  const count=document.createElement('i');count.textContent='×'+row[3]
  b.append(tag,document.createTextNode(row[1]),count)
  b.setAttribute('aria-pressed',selected===row)
  b.onclick=()=>choose(row);box.append(b)
 }
 $('count').textContent=rows.length+' / '+model.parts.length
 box.scrollTop=0
 return rows[0]
}
function pickPort(code,show=true){
 port=code
 for(const b of $('ports').children)b.setAttribute('aria-pressed',b.textContent===code)
 $('portdata').textContent=({'8':'Switch contacts','6':'Analog inputs','4':'Separate lighting'})[code[1]]+' · WAGO 231-60'+code[1]+' on the panel and 231-10'+code[1]+'/037-000 on the rig. Key the pair to '+code+'.'
 if(show){
  $('filter').value='Plug';list('Plug');choose(get(code+'-tie'),false);history.replaceState(null,'','#'+key)
  $('gap').value='45';pose('plug')
  if(innerWidth<761)$('stage').scrollIntoView({block:'center'})
 }
}
async function bank(name){
 if(window.STL_ARCHIVES){
  const zip=Uint8Array.from(atob(window.STL_ARCHIVES[name]),c=>c.charCodeAt(0))
  return unzipSync(zip)
 }
 const res=await fetch('bank/'+name+'.zip?v='+BANK[name])
 if(!res.ok)throw Error(name+' · HTTP '+res.status)
 return unzipSync(new Uint8Array(await res.arrayBuffer()))
}
async function load(){
 const id=++token
 const [k,ref]=location.hash.slice(1).split('~')
 key=Object.hasOwn(modules,k)?k:'FP-30';model=modules[key]
 const m=model,seat=key.startsWith('WS')?'WSO':'Pilot'
 ready=false;delete document.body.dataset.ready;drop()
 pool.forEach(g=>g.dispose());pool.clear()
 $('stage').querySelector('canvas').style.visibility='hidden'
 $('sel').textContent='Loading…';$('xyz').textContent='';$('desc').textContent=''
 if(renderer)$('status').textContent='Opening '+key+' print files…'
 $('pick').value=key;$('parts').replaceChildren();$('filter').disabled=true
 $('save').removeAttribute('href');$('solo').disabled=true
 $('seat').textContent='F-4E   /   '+seat+'   /   '+(m.rail?'Side rail':'Panel')+'   /   '+key+(m.variant&&m.variant!=='Both'?'   /   '+m.variant:'')
 $('name').textContent=(key==='FP-30'?'Waltham A-13A-1 clock':m.name)
 document.title=key+' · '+m.name+' | SnapPanel B1'
 $('kit').href=repo+'releases/download/build-b1/B1-'+key+'.zip'
 $('bench').href=(location.protocol==='file:'?'https://robgrady.github.io/snappanel/':'../../')+'bench/#'+key
 const sourceBase=location.protocol==='file:'?'https://robgrady.github.io/snappanel/':'../../'
 $('bomSheet').href=sourceBase+'bench/bom/'+key+'.xlsx'
 $('printGuide').href=sourceBase+'bench/guides/'+key+'.pdf'
 $('assembly').href='../assembly/#'+key
 $('trace').href='../assembly/#'+key+'~wiring'
 $('src').href=m.source
 $('mount').textContent=m.rail?'Four rail wings':'Four M3 fixing points'
 $('how').textContent=m.rail?'Use the smooth R4 wings. Face the large holes outboard and choose matched quarter-turn studs and sockets. Check grip on the real rail.':'Fit the face to a supported 3 mm panel. Use Panel-receiver as the trial panel or transfer the openings. Keep the outer perimeter intact.'
 const depth=(key==='FP-04'?11:9)+m.depth+(m.edge?110:10)
 $('depth').textContent='Allow at least '+depth+' mm behind the face, plus hardware and wire bends. '+(m.rail?'The 44 mm shield gap needs the board on a separate support.':'If space is tight, mount the bridge on a nearby service plate.')
 $('electrical').textContent=m.boards+' × SP24-A  ·  '+m.ports.length+' plug'+(m.ports.length===1?'':'s')
 $('ports').replaceChildren()
 for(const code of m.ports){
  const b=document.createElement('button');b.textContent=code;b.onclick=()=>{if(ready)pickPort(code)};$('ports').append(b)
 }
 pickPort(m.ports[0],false)
 try{
  shared??=bank('common')
  const [all,local,added]=await Promise.all([shared,bank(key),b1??=upgrades()])
  if(id!==token)return
  files={...all,...local,...added}
  for(const row of m.parts)if(!files[row[2]+'.stl'])throw Error(row[1])
  $('filter').replaceChildren(new Option('All files including options',''),new Option('Mounting parts','Mount'),new Option('Connector labels','Plug'))
  for(const r of m.refs)$('filter').add(new Option(label(r),r[0]))
  const filter=m.refs.some(r=>r[0]===ref)?ref:''
  $('filter').value=filter
  const first=list(filter)
  const target=m.parts.find(r=>r[1]===ref)
  ready=true
  $('filter').disabled=false;$('solo').disabled=false
  choose(target||first,false)
  $('gap').value='0'
  pose(target||filter?'single':'angle')
  if(renderer)$('status').textContent=''
  canvas.style.visibility='visible'
  document.body.dataset.ready=key
 }catch(e){
  if(id!==token)return
  console.error(e);shared=null;b1=null
  $('status').textContent='Unable to load this model. Retry online or use Module ZIP.'
 }
}
$('filter').onchange=e=>{const row=list(e.target.value);if(row)choose(row)}
$('solo').onclick=()=>{if(side==='single'){history.replaceState(null,'','#'+key);$('gap').value='0';pose('angle')}else choose(selected)}
$('gap').oninput=()=>pose(side==='plug'?'plug':'split',side!=='split'&&side!=='plug')
for(const b of $('views').children)b.onclick=()=>{
 const v=b.dataset.v
 if(!ready)return
 if(v==='plug'){pickPort(port);return}
 $('gap').value=v==='split'?'78':'0';pose(v)
 history.replaceState(null,'','#'+key)
}
for(const [id,m]of Object.entries(modules))$('pick').add(new Option(id+'  ·  '+m.name,id))
$('pick').onchange=()=>{location.hash=$('pick').value}
window.addEventListener('hashchange',load)
load()

// GLB is in metres. Preserve the exact visible state, including the currently selected harness.
$('modelSave').onclick=async()=>{
 if(!root||!ready)return
 const el=$('modelSave'),label=el.textContent
 el.disabled=true;el.textContent='Preparing…'
 const snap=root.clone()
 const suffix=side==='single'?selected[1]:side==='plug'||side==='rear'?side+'-'+port:side
 const name=key+'-B1-'+suffix+(+$('gap').value&&side!=='single'?'-spread':'')
 snap.name=name
 snap.scale.setScalar(.001)
 snap.traverse(o=>{
  if(o.isMesh)o.name=o.userData.part||'Hardware reference'
 })
 snap.updateMatrixWorld(true)
 try{
  const binary=await new GLTFExporter().parseAsync(snap,{binary:true})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([binary],{type:'model/gltf-binary'}));a.download=name+'.glb';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){console.error(e);$('status').textContent='3D export failed. The individual STLs are still available.'}
 finally{el.disabled=false;el.textContent=label}
}
