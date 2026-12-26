import * as T from 'three'
// F-4E Pilot Panel P05 by robgrady. See P05.md for the pinned print and scene sources.
const cache=new Map()
function mesh(geometry,key){
 if(cache.has(key))return cache.get(key)
 const [v,f]=geometry[0][key].map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(f),1))
 const flat=g.toNonIndexed()
 flat.computeVertexNormals()
 cache.set(key,flat)
 return flat
}
export function placeP05(geometry,p,{disc,bar}){
 const base=new T.Group()
 p.add(base);base.position.set(-116.5,-115,0)
 const palette={Front:0x232629,Control:0x363a3e,Wire:0x216c69,Moving:0xd4c8b1,H2C:0x64787d,Shell:0x46555a,Tray:0x649492,Rail:0x59656e}
 for(const [name,key,ink,pos,angles,cat,hue] of geometry[1]){
  const glow=hue==='green'?0x60e1a2:hue==='amber'?0xffae42:name.includes('diffuser')?0x57b6fa:0
  const color=glow||(cat==='Clicks'?(name.endsWith('Rotor')?0x1b9fb3:0xf8933a):name==='M - Jett button'?0xd13f26:palette[cat])
  const item=new T.Group();item.name=name
  const body=new T.Mesh(mesh(geometry,key),new T.MeshStandardMaterial({color,emissive:glow,emissiveIntensity:.5}))
  body.castShadow=body.receiveShadow=true
  item.add(body)
  item.rotation.set(...angles.map(x=>x*Math.PI/180),'ZYX')
  const min=new T.Box3().setFromObject(item,true).min
  item.position.set(...pos).sub(min)
  if(ink){
   const mark=new T.Mesh(mesh(geometry,ink),new T.MeshBasicMaterial({color:0xfff8e6}))
   mark.position.z=.025;item.add(mark)
  }
  base.add(item)
 }
 for(const [x,y] of [[144,89],[158,182.5],[202,182.5],[81,229]]){
  disc(base,x,-y,1.2,4.8,2.4,0xc3c5bc)
  disc(base,x,-y,4,3,4,0x777d80)
  bar(base,[x,-y,5],[x,4-y,15],1.7,0xc9cfd4)
 }
}
