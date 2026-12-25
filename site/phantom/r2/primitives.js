import * as T from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
export {box,cyl,hoop,put,group,transparent,mark,slab,bore} from '../components.js'
export const black=0x14181b,dark=0x262b2d,steel=0x889094,brass=0xc7a062,ink=0xe8e5ce,brown=0x583c33
export function solid(row){
 const [,n,blob]=row
 const bytes=unzlibSync(Uint8Array.from(atob(blob),c=>c.charCodeAt(0)))
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(new Int32Array(bytes.buffer,bytes.byteOffset,n*3),v=>v/100),3))
 geo.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer,bytes.byteOffset+12*n,bytes.length/4-3*n),1))
 const flat=geo.toNonIndexed();geo.dispose();flat.computeVertexNormals()
 return flat
}
export function legend(g,text,x,y,z,w,h,color='#eae7d5',angle=0){
 const c=document.createElement('canvas')
 c.width=Math.ceil(w*18);c.height=Math.ceil(h*18)
 const a=c.getContext('2d');a.fillStyle=color;a.textBaseline='middle';a.textAlign='center';a.font='bold '+Math.round(c.height*.79)+'px Arial'
 a.fillText(text,c.width/2,c.height*.52,c.width*.975)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6
 const node=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.07}))
 node.position.set(x,y,z);node.rotation.z=angle;node.name=text;node.renderOrder=2;g.add(node)
 return node
}
export function link(g,points,r,c,name){
 const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 const o=new T.Mesh(new T.TubeGeometry(curve,24,r,7,false),new T.MeshStandardMaterial({color:c,roughness:.54}))
 g.add(o);o.name=name;return o
}
export function bulb(g,x,y,z,r,c,n){
 const o=new T.Mesh(new T.SphereGeometry(r,32,16),new T.MeshStandardMaterial({color:c,metalness:.18,roughness:.38}))
 o.position.set(x,y,z);o.name=n;g.add(o);return o
}
export function ridges(g,r,z,h,n=24,material=dark){
 const geo=new T.CylinderGeometry(.32,.32,h,7).rotateX(Math.PI/2)
 const o=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:material}),n)
 for(let i=0;i<n;i++){
  const t=i*2*Math.PI/n
  o.setMatrixAt(i,new T.Matrix4().makeTranslation(r*Math.cos(t),r*Math.sin(t),z))
 }
 g.add(o);o.name='Knurling';return o
}
export function labelBoard(g,word,x,y,z,w=18,h=3){
 const o=legend(g,word,x,y,z,w,h,'#eee9c6')
 o.material.depthWrite=true;return o
}
