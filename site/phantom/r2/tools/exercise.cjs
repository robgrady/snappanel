// Build an isolated test bundle. The published page has no browser test hooks.
const path=require('path'),fs=require('fs')
const site=process.env.SITE
const esbuild=require(path.join(site,'node_modules','esbuild'))
const {chromium}=require(process.env.PLAY)
const text=fs.readFileSync(path.join(site,'dist/front/assembly/index.html'),'utf8')
const check=async()=>{
 let stats={assemblies:0,features:0,solids:0,leads:0,points:0,outputs:0,pcb:0,issues:[]}
 for(const entry of data){
  const promises=[],bundle=build(entry,promises);await Promise.all(promises)
  const state={wiring:false,spread:.9,lit:true,isolated:true,cad:-1,stage:3,layer:-1}
  function visible(key){
   let count=0
   bundle.root.traverseVisible(o=>{if(o.isMesh)count++})
   if(!count)stats.issues.push(entry.key+' '+key)
  }
  function set(props){bundle.update({...state,...props})}
  for(const [j,row]of entry.cad.entries()){
   set({cad:j,ref:'',test:0});visible('solid '+j);stats.solids++
  }
  for(const row of entry.refs){
   set({ref:row[0],test:-.5});visible('feature '+row[0]);stats.features++
  }
  stats.points+=bundle.layers.filter(l=>l.g.userData.pointer||l.g.userData.clockHand).length
  stats.outputs+=entry.outputs.length
  stats.pcb+=bundle.loom.boards
  for(const row of entry.pads){
   set({ref:row[1],test:1,line:row,isolated:false,wiring:true})
   const arr=bundle.loom.runs.filter(v=>v.path.visible)
   if(arr.length!==1||arr[0].r!==row||arr[0].point.userData.run!==row||arr[0].path.children.length!==2)stats.issues.push('trace '+entry.key+' '+row[4])
   stats.leads++
  }
  bundle.root.traverse(o=>{
   if(o.geometry){
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
    if(!Number.isFinite(o.geometry.boundingBox.max.x+o.position.x+o.position.y+o.position.z+o.rotation.z))stats.issues.push(entry.key+' invalid '+o.name)
    o.geometry.dispose()
   }
   if(o.isInstancedMesh)o.dispose()
   for(const v of [o.material].flat()){v?.map?.dispose();v?.dispose()}
  })
  stats.assemblies++
 }
 return stats
}
const code=esbuild.buildSync({stdin:{contents:"import {build} from './stack.js';const data=JSON.parse(document.querySelector('#data').textContent);window.exercise="+check.toString(),resolveDir:path.join(site,'phantom/r2')},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage()
 await p.setContent(text.split('<script>')[0])
 await p.addScriptTag({content:code})
 const result=await p.evaluate(()=>window.exercise())
 console.log(JSON.stringify(result).slice(0,850))
 if(result.issues.length||result.assemblies!==135||result.features!==621||result.solids!==697||result.leads!==1074||result.points!==58||result.outputs!==458||result.pcb!==158)throw Error('Assembly validation failed')
 }finally{await b.close()}
})()
