const fs=require('fs'),z=require('zlib')
require('occt-import-js')().then(occt=>{
const k=process.argv[2],f=fs.globSync('op/Pilot/'+k+'*/*.step')[0]
const result=occt.ReadStepFile(fs.readFileSync(f),{linearUnit:'millimeter',linearDeflectionType:'absolute_value',linearDeflection:.075,angularDeflection:.23})
console.log(result.success,result.meshes?.length)
const meshes=result.meshes.map((m,i)=>{
 const pts=new Int32Array(m.attributes.position.array.map(v=>Math.round(100*v))),faces=new Uint32Array(m.index.array)
 const payload=z.deflateSync(Buffer.concat([Buffer.from(pts.buffer),Buffer.from(faces.buffer)])).toString('base64')
 if(i<10)console.log(m.name,m.color,pts.length,faces.length)
 return [m.name||'Solid '+(i+1),m.color||null,pts.length/3,payload]
})
fs.writeFileSync('wasm/'+k+'.json',JSON.stringify(meshes))
})
