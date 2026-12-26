import {build} from '../r2/stack.js'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

let lookup
export function record(id){
 if(!lookup)lookup=new Map(globalThis.SnapPanelF4.map(p=>[p.key,p]))
 const p=lookup.get(id)
 if(!p)throw Error('Missing F-4E model '+id)
 return p
}
export function instance(id,ready,station=false){
 const p=record(id)
 const raw=build(p,ready,false)
 const spread=v=>raw.update({spread:v,stage:3,layer:-1,cad:-1,test:0,lit:true,ref:'',isolated:false,wiring:false})
 spread(0)
 raw.root.name=id
 raw.root.userData.module=id
 if(station)batch(raw.root)
 return {...raw,spread,p}
}

// A stationary copy keeps the same visible triangles and transforms. Merge
// compatible opaque draws per assembly for the cockpit, after setting its pose.
function batch(root){
 root.updateMatrixWorld(true)
 const sets=new Map(),rest=[]
 root.traverseVisible(o=>{
  if(!o.isMesh)return
  const mat=o.material
  if(o.isInstancedMesh||mat.map||mat.transparent||!o.geometry.attributes.normal||!o.geometry.attributes.uv||!mat.isMeshStandardMaterial){
   rest.push(o);return
  }
  const code=[mat.color.getHex(),mat.emissive.getHex(),mat.emissiveIntensity,mat.roughness,mat.metalness,mat.side,!!o.geometry.index].join('/')
  if(!sets.has(code))sets.set(code,[])
  sets.get(code).push(o)
 })
 const singles=o=>{
  const matrix=o.matrixWorld.clone()
  root.add(o);matrix.decompose(o.position,o.quaternion,o.scale)
 }
 const children=[...root.children]
 for(const a of sets.values()){
  if(a.length<2){singles(a[0]);continue}
  const geos=a.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld))
  const merged=mergeGeometries(geos)
  if(!merged)throw Error('Geometry batching failed '+root.name)
  const o=new T.Mesh(merged,a[0].material)
  o.name=root.name+' · '+a[0].name;root.add(o)
  for(const g of geos)g.dispose()
 }
 for(const o of rest)singles(o)
 for(const o of children)if(!o.isMesh)root.remove(o)
}
export function detailLink(id,p=record(id)){
 const query=new URLSearchParams({seat:id.startsWith('WS-')?'wso':'pilot',part:id})
 if(p.variant==='DMAS')query.set('variant','dmas')
 return 'https://robgrady.github.io/snappanel/front/phantom/?'+query
}
