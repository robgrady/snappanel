import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {surroundModel} from './model.js'
export function workshop(host){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const canvas=renderer.domElement
 host.append(canvas)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,40000)
 const controls=new OrbitControls(camera,canvas)
 controls.enablePan=false
 controls.minZoom=.4;controls.maxZoom=7
 const key=new T.DirectionalLight(0xfff4e2,2.2),fill=new T.DirectionalLight(0xe3fdff,1.8)
 key.position.set(2,5,4);fill.position.set(-3,2,-5)
 scene.add(new T.HemisphereLight(0xfaffff,0xa4bdcf,1.55),key,fill)
 let obj,g,last
 function paint(){if(obj&&host.clientWidth)renderer.render(scene,camera)}
 function resize(){
  if(!obj||!host.clientWidth)return
  const w=host.clientWidth,h=host.clientHeight
  renderer.setSize(w,h,false)
  const a=w/h,v=Math.max((g.height+.23*g.width+.34*g.depth),(g.width+.6*g.depth)/a)*.54
  Object.assign(camera,{left:-v*a,right:v*a,top:v,bottom:-v})
  camera.updateProjectionMatrix()
  paint()
 }
 new ResizeObserver(resize).observe(host)
 controls.addEventListener('change',paint)
 return function update(geometry,state,angle){
  g=geometry
  if(last!==state){
   if(obj){scene.remove(obj);obj.userData.dispose()}
   obj=surroundModel(g,state,paint)
   scene.add(obj)
   last=state
  }
  controls.target.set(g.cx,-g.cy,-g.depth/2)
  camera.position.set(...(angle==='angle'?[.53,.28,1]:[-.45,.28,-1])).normalize().multiplyScalar(11000).add(controls.target)
  camera.zoom=1
  controls.update()
  resize()
 }
}
