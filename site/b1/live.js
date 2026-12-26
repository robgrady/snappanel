import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import payload from './live.json'
const pool=new Map()
export function shape(name){
 if(!pool.has(name)){
  const data=unzlibSync(Uint8Array.from(atob(payload[name]),c=>c.charCodeAt(0)))
  const g=new STLLoader().parse(data.slice().buffer)
  g.computeBoundingBox()
  g.translate(0,0,-g.boundingBox.min.z)
  pool.set(name,g)
 }
 return pool.get(name).clone()
}
