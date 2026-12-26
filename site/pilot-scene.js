// Show the selected fascia at each of the fixed bridge envelopes. The texture
// is derived from the same aperture geometry and inserts as the print pack.
const builtDash=new Set()
let redrawPending=false
function pilotRedraw(){
 if(!redrawPending){
  redrawPending=true
  requestAnimationFrame(()=>{redrawPending=false;draw()})
 }
}
for(const [key,opt] of Object.entries(pilotFronts)){
 layouts[key]=opt.name
 $('#layout').add(new Option(opt.name,key))
}
function addDash(key){
 const current=pilotFronts[key]
 for(const [i,d] of data.entries()){
  const p=current?.map[d.id]
  if(p)Object.assign(d,pilotDesc(p))
  else if(d.pilotPart){delete d.pilotPart;if(d.id.startsWith('F'))Object.assign(d,originals[i])}
  if(p||/^F[1-4]$/.test(d.id))$('#chooser').options[i].textContent=d.id+' / '+d.title
 }
 if(!current)return
 $('#bayNote').innerHTML='Static instrument cards. <a href="./pilot/#'+current.code+'-G1">G1 sight</a> needs its own support. <a href="./pilot/#'+current.code+'">Print the '+current.name.split(' · ')[0]+' cockpit ↗</a>'
 for(const [id,p] of Object.entries(current.map)){
   if(builtDash.has(p.code))continue
   builtDash.add(p.code)
   const f=id[0]==='F',g=id==='G1',idx=Number(id[1])-1
   const x=f?-279+idx*186:g?0:(idx-2)*203,y=f?701:715,z=f?190:g?516:350
   const dd={role:'display',tag:g?'':id,side:'C',lane:'center',dash:id,part:p.code}
   function mesh(shape,m,n){
    const obj=new T.Mesh(shape,m);put(obj,{...dd,name:n})
   }
   const body=new T.MeshStandardMaterial({color:0x283437,roughness:.76})
   mesh(new T.BoxGeometry(p.width,3,p.height).translate(x,y-1.5,z),body,'Fascia')
   const tex=new T.TextureLoader().load('./pilot/'+current.code+'/Images/'+p.code+'.svg',pilotRedraw)
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   mesh(new T.PlaneGeometry(p.width,p.height).rotateX(Math.PI/2).translate(x,y-3.08,z),new T.MeshBasicMaterial({map:tex,alphaTest:.1}),'Pilot face')
   for(const c of p.controls){
    const toggle=['T','S'].includes(c.type),encoder=c.type==='E'
    const r=toggle?2.3:c.diameter/2-.65,h=toggle?15:encoder?13:4
    const mat=new T.MeshStandardMaterial({color:toggle?0xb6c5c2:encoder?0x1a2426:0x485558,roughness:.7})
    mesh(new T.CylinderGeometry(r,r,h,20).translate(x+c.x,y-3-h/2,z+c.y),mat,'Input')
   }
 }
}
function dashVisible(d){
 if(d1Active()&&(d.role==='display'||d.dash||d.name==='Lower_beam'||d.name==='Lower_ear'||d.name==='Fixed_board'||d.name==='Front_plug'||(d.lane==='outer'&&['panel','tray','wire','lamp'].includes(d.role))))return false
 const chosen=pilotFronts[layout]
 if(d.dash)return chosen?.map[d.dash]?.code===d.part
 if(chosen&&d.role==='display'&&chosen.map[d.tag])return ['Display_base','Front_module'].includes(d.name)
 return true
}
