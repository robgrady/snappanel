import {readFileSync, writeFileSync, mkdirSync,existsSync} from 'node:fs'
import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'

const read=p=>readFileSync(p,'utf8')
const load=p=>JSON.parse(read(p))
export function buildPicker(planes){
 const kits={},holds=load('../quality/holds.json'),limits={}
 for(const {ids,message} of load('../quality/assembly-limits.json'))for(const id of ids)limits[id]=message
 const seen=new Set()
 const pilot=load('dist/pilot/library.json')
 const starters=new Set(Object.values(pilot).flatMap(pack=>pack.data.filter(p=>p.active).map(p=>'pilot-'+p.code)))
 for(const {id,rev,air,seat,count,plates,b2} of load('dist/bench/list.json')){
  const {Print,Options}=load('dist/bench/'+id+'.json').sheets
  const parts=Print.slice(1).concat((Options||[]).slice(1).map(([use,n,name,ref,note])=>[n,name,ref,use,note,true]))
  for(const [n,name] of parts)assert(n&&name,id)
  for(const [dir,ext] of [['guides','pdf'],['bom','xlsx']])assert(existsSync('dist/bench/'+dir+'/'+id+'.'+ext),id)
  kits[id]={rev,air,seat,count,plates,batch:b2?'B2':'B1',hold:holds[id],limit:limits[id],parts,options:Options?.slice(1).length||0}
 }
 for(const id of [...Object.keys(holds),...Object.keys(limits)])assert(kits[id],id)
 const fleet=planes.map(({id,name,items,views})=>({id,name,views,items:items.map(p=>{
  const k=p.b2||p.id,kit=kits[k],seat=p.seat||'Pilot'
  if(kit){
   assert(kit.air.split(' / ').some(air=>name.startsWith(air+' ')),id+'/'+k)
   assert.equal(kit.seat,seat,k)
   seen.add(k)
  }
  const {area,station,code,collection,variant}=p
  return {id:p.id,name:p.name,area,seat,station,code,collection,variant,k:kit?k:null,
   starter:starters.has(p.id)||p.collection==='Starter layout'||undefined,
   wire:p.actions.find(([type,,url])=>type==='wire'&&url.startsWith('../pcb/#'))?.[2]}
 })}))
 assert.equal(seen.size,Object.keys(kits).length)
 for(const a of fleet)assert.equal(a.items.filter(p=>p.starter).length,a.id==='f4n'?0:26,a.id)
 const app=buildSync({entryPoints:['picker/app.js'],bundle:true,write:false,minify:true,target:'es2020'}).outputFiles[0].text
 const html=read('picker/index.html').replace('@@CSS@@',()=>read('picker/style.css'))
  .replace('@@ICON@@',()=>read('icon.svg'))
  .replace('@@DATA@@',()=>JSON.stringify({fleet,kits}).replaceAll('<','\\u003c'))
  .replace('@@APP@@',()=>app.replace(/<\/script/ig,'<\\/script'))
 mkdirSync('dist/picker',{recursive:true})
 writeFileSync('dist/picker/index.html',html)
 console.log('Build picker',fleet.length,'aircraft,',seen.size,'current kits')
}
