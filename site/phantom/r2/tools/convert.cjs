const fs=require('fs'),z=require('zlib'),keys=require('./keys.json')
require(require.resolve('occt-import-js',{paths:[process.cwd()]}))().then(occt=>{
for(const k of keys){
 const result=occt.ReadStepFile(fs.readFileSync('raw/'+k+'.step'),{linearUnit:'millimeter',linearDeflectionType:'absolute_value',linearDeflection:.03,angularDeflection:.15})
 if(!result.success)throw Error(k)
 const meshes=result.meshes.map((m,i)=>{
 const pts=new Int32Array(m.attributes.position.array.map(v=>Math.round(100*v))),faces=new Uint32Array(m.index.array)
 const payload=z.deflateSync(Buffer.concat([Buffer.from(pts.buffer),Buffer.from(faces.buffer)])).toString('base64')
 return [m.name||'Solid '+(i+1),pts.length/3,payload]
 })
 fs.writeFileSync('cad/'+k+'.json',JSON.stringify(meshes));console.log(k,meshes.length)
 if(['PAD','PCB'].includes(k))fs.copyFileSync('cad/'+k+'.json',process.env.XF+'/r2/'+k+'.json')
}
})
