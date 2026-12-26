import {buildSync} from 'esbuild'
import {readFileSync as file,writeFileSync,cpSync,unlinkSync,mkdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {unzipSync} from 'three/examples/jsm/libs/fflate.module.js'
export function publishB1(){
 const src='b1/data/',dst='dist/bench/',load=k=>JSON.parse(file(src+k+'.json','utf8'))
 const list=load('list'),index=file(src+'B1-index.csv','utf8')
 const shared=unzipSync(file(src+'parts.zip'))
 const pool={}
 for(const key of ['phantom','tomcat']){
  const data=unzipSync(file(src+'stl/'+key+'.zip'))
  for(const [id,list] of Object.entries(load('stl/'+key)))pool[id]=Object.fromEntries(Object.entries(list).map(([name,hash])=>[name,data[hash]]))
 }
 const plan=JSON.parse(file('b1/overlay.json','utf8')).mods
 const expected=[...Object.keys(JSON.parse(file('phantom/r4/catalog.json','utf8')).modules),...JSON.parse(file('flight/data/list.json','utf8')).map(m=>m.key)]
 assert.deepEqual(list.map(m=>m.id).sort(),expected.sort())
 let prints=0,jobs=0
 for(const {id,count,plates,kit} of list){
  const item=load(id),s=item.sheets,parts=unzipSync(file(src+'stl/'+id+'.zip'))
  Object.assign(parts,pool[id])
  assert(index.includes(kit)&&item.kit===kit,id)
  for(const tab of ['Print','Buy','Cut','Assemble','Plates'])assert(s[tab]?.length>1,id+' '+tab)
  assert.equal(s.Plates.length-1,plates)
  assert.equal(s.Plates.slice(1).reduce((t,r)=>t+r[1],0),count)
  assert.equal(s.Print.slice(1).reduce((t,r)=>t+r[0],0),count)
  for(const name of [...s.Print.slice(1).map(r=>r[1]),...(s.Options||[]).slice(1).map(r=>r[2])])assert(parts[name+'.stl']?.length>84,id+'/'+name)
  for(const a of plan[id].add)assert(Buffer.from(parts[a.file+'.stl']).equals(shared[a.file+'.stl']),id+' '+a.file)
  for(const [n,v] of Object.entries(plan[id].swap))assert(Buffer.from(parts[n+'.stl']).equals(shared[v+'.stl']),id+' '+v)
  assert(file(src+'bom/'+id+'.xlsx').subarray(0,2).toString()==='PK')
  assert(file(src+'guides/'+id+'.pdf').subarray(0,4).toString()==='%PDF')
  jobs+=plates;prints+=count
 }
 console.log('B1 checked',list.length,'modules',jobs,'plates',prints,'copies')
 // Keep the four historical bulk downloads in Releases. Per-module W2 routes stay on Pages.
 const page='dist/workshop/index.html'
 let html=file(page,'utf8')
 for(const name of ['SnapPanel-F-4E.zip','SnapPanel-Workshop.zip','SnapPanel-F-4E.pdf','SnapPanel-Workshop.pdf']){
  const url='https://github.com/robgrady/snappanel/releases/download/build-b1/'+name
  const path='dist/workshop/'+name
  assert(html.includes("root+'"+name+"'"))
  html=html.replace("root+'"+name+"'",JSON.stringify(url))
  unlinkSync(path);mkdirSync(path)
  writeFileSync(path+'/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>'+name+'</title><meta http-equiv="refresh" content="0;url='+url+'"><a href="'+url+'">Download '+name+'</a></html>')
 }
 html=html.replace('<h1>Replica workshop</h1>','<h1>Replica workshop</h1><p><a href="../bench/">Current Phantom and Tomcat print sets · B1 ↗</a></p>')
 writeFileSync(page,html)
 cpSync(src,dst,{recursive:true,filter:p=>!p.endsWith('.ndjson')})
 const root='../prototypes/R3.7/'
 const license=file(root+'Source/Three-license.txt','utf8')+'\n'+file(root+'Front-Panel/PH-X2/fflate-LICENSE.txt','utf8')
 writeFileSync(dst+'index.html',file('b1/index.html','utf8').replace('@@LICENSE@@',()=>license))
 buildSync({entryPoints:['b1/bench.js'],outfile:dst+'bench.js',bundle:true,minify:true,format:'esm',target:'es2020'})
}
