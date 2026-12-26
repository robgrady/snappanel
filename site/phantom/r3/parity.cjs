// Run after the site build with SITE pointing to site and PLAY to Playwright.
const path=require('node:path'),fs=require('node:fs')
const site=process.env.SITE||path.resolve(__dirname,'../..')
const esbuild=require(path.join(site,'node_modules/esbuild'))
const {chromium}=require(process.env.PLAY||'playwright')
const read=file=>fs.readFileSync(path.join(site,'dist/front',file),'utf8')
const catalog=read('phantom/index.html').match(/models-[a-f0-9]+\.js/)[0]
const packed=read('assembly/index.html').match(/<script[^>]*id="data"[^>]*>(.*?)<\/script>/s)[1]
const offline=require('node:zlib').inflateSync(Buffer.from(packed,'base64')).toString().replaceAll('<','\\u003c')
const check=async()=>{
 function measure(root){
  const point=new T.Vector3(),matrix=new T.Matrix4(),bounds=new T.Box3()
  let count=0,x=0,y=0,z=0,moment=0
  root.updateMatrixWorld(true)
  root.traverseVisible(o=>{
   if(!o.isMesh)return
   const pos=o.geometry.attributes.position,idx=o.geometry.index?.array
   for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    if(o.isInstancedMesh){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld)}
    else matrix.copy(o.matrixWorld)
    const n=idx?.length||pos.count
    for(let j=0;j<n;j++){
     point.fromBufferAttribute(pos,idx?idx[j]:j).applyMatrix4(matrix)
     bounds.expandByPoint(point)
     x+=point.x;y+=point.y;z+=point.z;moment+=point.lengthSq()
    }
    count+=n
   }
  })
  return {count,d:[...bounds.min.toArray(),...bounds.max.toArray(),x/count,y/count,z/count,Math.sqrt(moment/count)]}
 }
 const data=JSON.parse(document.getElementById('data').textContent)
 const issues=[],keys=new Set(),totals={models:0,triangles:0,maxDeltaMm:0}
 for(const p of data){
  if(keys.has(p.key))throw Error('Duplicate '+p.key)
  keys.add(p.key)
  const ready=[],a=build(p,ready),b=instance(p.key,ready,true)
  a.update({spread:0,stage:3,layer:-1,cad:-1,test:0,lit:true,ref:'',isolated:false,wiring:false})
  await Promise.all(ready)
  const x=measure(a.root),y=measure(b.root)
  const delta=Math.max(...x.d.map((n,i)=>Math.abs(n-y.d[i])))
  if(!x.count||x.count!==y.count||!(delta<.001))issues.push({id:p.key,delta,viewer:x.count,station:y.count})
  totals.models++;totals.triangles+=x.count/3;totals.maxDeltaMm=Math.max(totals.maxDeltaMm,delta)
  for(const {root}of [a,b])root.traverse(o=>{
   o.geometry?.dispose()
   for(const m of [o.material].flat()){m?.map?.dispose();m?.dispose()}
   if(o.isInstancedMesh)o.dispose()
  })
 }
 if(keys.size!==135||globalThis.SnapPanelF4.length!==135)throw Error('Inventory mismatch')
 return {totals,issues}
}
const script=esbuild.buildSync({stdin:{contents:"import * as T from 'three';import {build} from '../r2/stack.js';import {instance} from './shared.js';window.check="+check.toString(),resolveDir:__dirname},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage()
  await p.setContent('<script id="data" type="application/json">'+offline+'</script>')
  await p.addScriptTag({content:read(catalog)})
  await p.addScriptTag({content:script})
  const result=await p.evaluate(()=>window.check())
  console.log(JSON.stringify(result))
  if(result.issues.length)throw Error('The installed models diverged from the workshop')
 }finally{await b.close()}
})()
