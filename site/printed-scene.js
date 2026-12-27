// The fitted face is a direct, indexed copy of the print mesh in millimeters.
// Controls are size proxies. Keep the bay's original studs and screws.
const printMaterials=new Map()
// Each refresh first restores the single-pair study. Replace only matched
// printed bays and retain the original two crossbars at each station.
function resetTrays(){
 for(const o of items)if(o.userData.trayHidden){
  delete o.userData.trayHidden
  o.userData.retired=false
 }
}
function fitTray(p,x,y,dd){
 for(const o of items){
  const d=o.userData
  if(!d.temporary&&d.tag===dd.tag&&d.role==='wire'&&d.name!=='Supports'){
   d.retired=d.trayHidden=true
  }
 }
 for(const [port,name,color,verts,faces] of trayParts){
  if(port!=='bed'&&!p.ports.includes(port))continue
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(dec(verts,Int16Array),v=>v/100),3))
  g.setIndex(new T.BufferAttribute(dec(faces,Uint16Array),1))
  if(!printMaterials.has(color))printMaterials.set(color,new T.MeshStandardMaterial({color:'#'+color,flatShading:true,roughness:.7,metalness:.13}))
  const o=new T.Mesh(g.translate(x,y,0),printMaterials.get(color))
  put(o,{...dd,role:'wire',name,port,tray:'SP12-Tray'});fitted.push(o)
 }
}
function fitPrinted(p,x,y,dd){
 if(p.rows===12&&p.ports.length>1)fitTray(p,x,y,dd)
 const add=(g,name,color,u=0,v=0,z=0)=>{
  const key=JSON.stringify(color)
  if(!printMaterials.has(key)){
   const mat=c=>new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.7,metalness:.13})
   printMaterials.set(key,Array.isArray(color)?color.map(mat):mat(color))
  }
  const o=new T.Mesh(g.translate(x+u,y+v,118+z),printMaterials.get(key))
  put(o,{...dd,name,printed:p.id});fitted.push(o);return o
 }
 function faceMesh([verts,faces,n]){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(dec(verts,Int16Array),v=>v/100),3))
 const tris=dec(faces,Uint16Array)
 g.setIndex(new T.BufferAttribute(tris,1));g.addGroup(0,n,0);g.addGroup(n,tris.length-n,1)
 return g
 }
 // The grip and pilot coordinates stay fixed. Show the same 6.9 mm
 // clearance wings that ship on the grouped print bed.
 const [verts,faces]=fitWings['SP'+p.rows+'-Wing']
 for(const o of planOriginals)if(o.userData.name==='Wing'&&o.userData.tag===dd.tag)o.userData.retired=true
 for(const sign of [-1,1]){
  const wing=new T.BufferGeometry()
  wing.setAttribute('position',new T.BufferAttribute(Float32Array.from(dec(verts,Int16Array),v=>v/100),3))
  wing.setIndex(new T.BufferAttribute(dec(faces,Uint16Array),1))
  if(sign<0)wing.rotateZ(Math.PI)
  add(wing,'Wing',0x42555d,sign*63.25,0,-3)
 }
 const palette=[0x252e32,0xf8f7e1]
 if(printMeshes[p.id])add(faceMesh(printMeshes[p.id]),'Printed face',palette)
 else {
   const pending=add(new T.BoxGeometry(122,p.height,3).translate(0,0,1.5),'Printed face',palette)
   fetch('./pilot/meshes/'+p.id+'.json').then(r=>{if(!r.ok)throw Error(p.code);return r.json()}).then(mesh=>{
    printMeshes[p.id]=mesh
    if(!pending.parent)return
    pending.geometry.dispose()
    pending.geometry=faceMesh(mesh).translate(x,y,118)
    pilotRedraw()
   }).catch(()=>{$('#warning').textContent='Reload the page to load the '+p.code+' face.'})
 }
 for(const c of p.controls){
  const [u,v]=[c.x,c.y]
  function cylinder(radius,h,z,color,size=28){
   add(new T.CylinderGeometry(radius,radius,h,size).rotateX(Math.PI/2),'Hardware',color,u,v,z+h/2)
  }
  const dark=0x192125,metal=0x96a4a8
  if(c.type==='B'){
   cylinder(8,2.5,3,metal);cylinder(6.9,1,5.5,dark);cylinder(5.9,2.4,6.5,['LOAD','PLM','WARN LT'].includes(c.label)?0xefaa4a:0x566568)
  }else if(c.type==='E'||c.type==='P'){
   cylinder(5.8,2.5,3,metal);cylinder(3,2,5.5,dark);cylinder(9.5,12,7,dark,24);cylinder(8.2,1,19,0x39444a)
   if(c.type==='P')add(new T.BoxGeometry(1.2,7,.5).translate(0,4,0).rotateZ(.62),'Pointer',0xfff8d5,u,v,20.2)
   else cylinder(5,1,20,dark)
  }else{
   cylinder(6,2.8,3,metal,6);cylinder(4,1.5,5.8,dark)
   const a=c.type==='S'?0:.37
   add(new T.CylinderGeometry(2,1.65,15,16).rotateX(Math.PI/2).translate(0,0,7.5).rotateX(a),'Toggle',metal,u,v,7)
   add(new T.SphereGeometry(2,16,10),'Lever',metal,u,v-15*Math.sin(a),7+15*Math.cos(a))
  }
 }
}
function previewPrint(k){
 const p=printCatalog[k],el=$('#printPreview')
 el.hidden=!p
 if(!p)return
 const patch=plan.at(k)?printPatch(info(plan.at(k))):''
 el.innerHTML='<a href="'+printPage(p)+'"><img style="display:block;width:min(100%,240px);margin:0 auto 10px" src="'+printImage(p)+'" alt="'+p.family+' '+p.kind+' face"></a><b>'+p.family+' · '+p.kind+' · '+p.rows+' rows</b><br>'+p.ports.join(' + ')+'<br>'+(patch?patch+'<br>'+trayWarning(info(plan.at(k))):'')+'<a href="'+printPage(p)+'">Download and wire '+p.code+' ↗</a>'
}
