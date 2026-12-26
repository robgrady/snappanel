import {assembled as buildAssembly} from './b2/model.js'
import population from './b2/data/list.json'
const b2ids=new Map(population.map(m=>[m.id,m]))
let b2revision=0
const b2face=code=>/^(HU|HG)-/.test(code)?'pilot-'+code:'modules-'+code
// Bake each part's local pose into its mesh. R3.7 applies the rig transform every frame.
function b2mount(key,x,y,z,dd,front,rev=b2revision){
 buildAssembly(key,'./bench/').then(model=>{
  if(!front&&rev!==b2revision){
   for(const o of model.root.children){o.geometry.dispose();o.material.dispose()}
   return
  }
  for(const o of [...model.root.children]){
   o.updateMatrix();o.geometry.applyMatrix4(o.matrix)
   if(front&&dd.tag!=='F5')o.geometry.rotateX(Math.PI/2)
   o.geometry.translate(x,y,z)
   o.position.set(0,0,0);o.rotation.set(0,0,0)
   put(o,{...dd,name:o.name,b2:key,transient:!front})
   if(!front)fitted.push(o)
  }
  if(front)b2loaded.add(key)
  pilotRedraw()
 }).catch(error=>{console.error(error);$('#warning').textContent='Unable to load '+key+'. Reload to try again.'})
}
const b2loaded=new Set()
function b2dash(layout){
 const pre=layout==='f16'?'f16c':layout==='fa18'?'fa18c':''
 if(!pre)return
 for(const tag of 'X1 X2 X3 X4 X5 F1 F2 F3 F4 F5'.split(' ')){
  const id=pre+'-bay-'+tag
  if(builtDash.has(id))continue
  builtDash.add(id)
  const idx=+tag[1]-1,f=tag[0]==='F',seat=tag==='F5'
  b2mount(id,seat?0:f?-279+idx*186:(idx-2)*203,seat?504:f?701:715,seat?-66:f?190:350,
   {role:seat?'front':'display',tag,side:'C',lane:'center',dash:tag,starter:layout},true)
 }
}
function b2side(b,k){
 const p=printCatalog[k],family=aircraft==='f16'?'f16c':aircraft==='fa18'?'fa18c':''
 const id=p?b2face(p.code):family+'-bay-'+b.id
 if(!b2ids.has(id)||(p?b.status!=='Matching size':b2ids.get(id).assigned!==k))return false
 const [x,y]=datum(b),dd={tag:b.id,role:'panel',side:b.board,lane:b.id[1]==='O'?'outer':'inner',temporary:true}
 for(const o of planOriginals)if(o.userData.tag===b.id&&!['Stud','M3'].includes(o.userData.name))o.userData.retired=true
 if(p?.rows===12&&p.ports.length>1)fitTray(p,x,y,dd)
 b2mount(id,x,y,118,dd,false)
 return true
}
