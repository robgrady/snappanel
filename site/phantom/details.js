import * as T from 'three'
import {dialStudy} from './instruments.mjs'
export function placeDial(body,d,ready,r,arms){
 const {pic,hands}=dialStudy(d,true)
 const pixels=r>49?960:r>=33?704:512
 let src=pic.replace(/width="[^"]+mm" height="[^"]+mm"/,'width="'+pixels+'" height="'+pixels+'"')
 if(d.movingMach){
  const xml=new DOMParser().parseFromString(src,'image/svg+xml')
  const ring=xml.getElementById('mach-ring')
  ring.remove()
  const out=new XMLSerializer()
  src=out.serializeToString(xml)
  xml.documentElement.firstElementChild.replaceChildren(ring)
  let done,err
  ready.push(new Promise((ok,no)=>{done=ok;err=no}))
  const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(out.serializeToString(xml)),done,undefined,err)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const annulus=new T.Mesh(new T.CircleGeometry(r,128),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.04}))
  annulus.name='Mach ring';annulus.position.z=-7.31;arms.add(annulus)
 }
 let load,fail
 ready.push(new Promise((ok,no)=>{load=ok;fail=no}))
 const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src),load,undefined,fail)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const plate=new T.Mesh(new T.CircleGeometry(r,128),new T.MeshBasicMaterial({map}))
 plate.position.z=-7.5;plate.name=d.dial+' artwork';body.add(plate)
 const u=r/100
 hands.forEach(({a,x,y,c,outline,hub,style},i)=>{
  const g=new T.Group()
  g.name=d.dial+' / '+style+' '+(i+1)
  g.position.set(x*u,-y*u,-7+i*.5);g.rotation.z=-a*Math.PI/180;arms.add(g)
  const s=new T.Shape(outline.map(([m,n])=>new T.Vector2(m*u,-n*u)))
  const blade=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.25,bevelEnabled:false}),new T.MeshBasicMaterial({color:c}))
  blade.name='Pointer';g.add(blade)
  if(hub){
   for(const [rad,z,color] of [[1,.22,0x303134],[.7,.31,0x141618],[.24,.38,0x999996]]){
    const cap=new T.Mesh(new T.CylinderGeometry(hub*u*rad,hub*u*rad,.1,40),new T.MeshStandardMaterial({color}))
    cap.rotation.x=Math.PI/2;cap.position.z=z;cap.name='Pivot';g.add(cap)
   }
  }
 })
}
import {windowStudy} from './windows.mjs'
export function readout(g,p,q,x,y,z,ready){
 const [w,h]=q.hole
 const {pic}=windowStudy(p,q)
 let load,fail
 ready.push(new Promise((ok,no)=>{load=ok;fail=no}))
 const src=pic.replace(/width="[^"]+mm" height="[^"]+mm"/,'width="768" height="'+Math.round(768*h/w)+'"')
 const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src),load,undefined,fail)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 plate.position.set(x,y,z);plate.name=q.n+' sample';g.add(plate)
}
