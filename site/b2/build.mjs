import {readFileSync as file,writeFileSync,cpSync,unlinkSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {unzipSync} from 'three/examples/jsm/libs/fflate.module.js'
export const release='https://github.com/robgrady/snappanel/releases/download/build-b2/'
export function publishB2(){
 const src='b2/data/',dst='dist/bench/',load=k=>JSON.parse(file(src+k+'.json','utf8'))
 const list=load('list'),index=file(src+'B2-index.csv','utf8')
 const common=unzipSync(file(src+'stl/fleet.zip')),routes=load('stl/fleet')
 const ids=new Set()
 let jobs=0,total=0
 for(const {id,count,plates,kit}of list){
  assert(!ids.has(id));ids.add(id)
  const a=load(id),s=a.sheets,local=unzipSync(file(src+'stl/'+id+'.zip'))
  assert.equal(s.Plates.length,plates+1)
  assert.equal(count,a.poses.length)
  assert.equal(count,s.Plates.slice(1).reduce((v,r)=>v+r[1],0))
  assert(index.includes(kit+',')&&a.kit===kit&&kit===release+'B2-'+id+'.zip')
  for(const [qty,n]of s.Print.slice(1)){
   const name=n+'.stl',data=local[name]||common[routes[id][name]]
   assert(data&&data.length>134&&data.length%50===34,name)
   assert.equal(a.poses.filter(row=>row[0]===n).length,qty)
  }
  for(const [, ,t]of s.Controls?.slice(1)||[])if(!['Inert','Lamp'].includes(t))assert(s.Wiring)
  assert.equal(count,s.Print.slice(1).reduce((v,r)=>v+r[0],0))
  for(const name of ['Print','Buy','Cut','Assemble','Plates'])assert(s[name]?.length>1)
  const keys=s.Controls?.filter(row=>['Key','Button','Guarded'].includes(row[2]))||[]
  const hosts=new Set(),pins=new Set()
  for(const [ref]of keys){
   const nets=s.Wiring.filter(row=>row[1]===ref&&row[2]!=='OPEN')
   assert.equal(nets.length,2,id+' '+ref)
   for(const net of nets){assert(!pins.has(net[5]),id+' '+net[5]);pins.add(net[5])}
   assert(!hosts.has(nets[0][6]),id+' '+nets[0][6]);hosts.add(nets[0][6])
  }
  if(id==='rio-ptid'||id==='rio-ptidaux'){
   assert.equal(keys.length,id==='rio-ptid'?20:3)
   keys.forEach(([ref,name,,x,y],i)=>{
    const n=String(i+1).padStart(2,'0')
    const [no,com]=s.Wiring.filter(r=>r[1]===ref)
    assert.equal(ref,'C'+n)
    assert.equal(no[2],'NO');assert.equal(com[2],'COM')
    assert.equal(no[6],(id==='rio-ptid'?'PTID':'AUX')+'-1 IN'+n)
    assert.equal(com[6],no[6]+' return')
    assert(a.poses.some(([file,u,v])=>file==='Key-'+ref&&x===u&&y===v))
    if(id==='rio-ptid'){
      assert.equal(name,'PB'+n)
      assert(i<7?x===114:i<13?y===-114:x===-114)
    }
   })
  }
  assert(file(src+'guides/'+id+'.pdf').length>2000&&file(src+'bom/'+id+'.xlsx').length>2000)
  total+=count;jobs+=plates
 }
 assert.equal(ids.size,142)
 cpSync(src,dst,{recursive:true,filter:p=>!p.endsWith('.ndjson')&&!p.endsWith('/list.json')})
 const all=[...load('list'),...JSON.parse(file('b1/data/list.json','utf8')).filter(a=>!ids.has(a.id))]
 writeFileSync(dst+'list.json',JSON.stringify(all))
 console.log('B2 checked',ids.size,jobs,total)
 // Move bulky, unchanged legacy reference packs to release assets. Keep browser bookmarks.
 const path='dist/pilot/',page=path+'index.html'
 let html=file(page,'utf8')
 for(const title of ['F-4E','F-14B-U','A-10C-II','F-100D']){
  const name='SnapPanel-'+title+'-Pilot.zip',url=release+name
  unlinkSync(path+name);mkdirSync(path+name)
  const warning='<p>Archive for comparison only. Do not use the 06 tray for paired LI1 and LI2 bays.'+(title==='A-10C-II'?' Both MFCDs, the CDU and UFC are on hold.':'')+' <a href="../../quality/">Review restrictions</a></p>'
  writeFileSync(path+name+'/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>'+name+'</title><meta name="viewport" content="width=device-width">'+warning+'<a href="'+url+'">Download '+name+'</a></html>')
  html=html.replaceAll('href="'+name+'"','href="'+url+'"')
 }
 assert(html.includes("by('zip').href=group.zip"))
 html=html.replace("by('zip').href=group.zip","by('zip').href="+JSON.stringify(release)+"+group.zip")
 writeFileSync(page,html)
 const flight='dist/flight/'
 let catalogue=file(flight+'Instrument-index.csv','utf8')
 const roster=JSON.parse(file(flight+'list.json','utf8'))
 for(const item of roster.filter(a=>a.key.startsWith('rio-ptid'))){
  const k=item.key,a=load(k)
  item.id='B2-'+k;item.w=a.width;item.h=a.height;item.url=a.kit
  const sha=index.split(/\r?\n/).find(line=>line.includes(a.kit+',')).split(',').at(-1)
  catalogue=catalogue.replace(new RegExp('https://github.com/robgrady/snappanel/releases/download/flightdeck-h1/T1-'+k+'[.]zip,[^\\r\\n]+'),a.kit+',https://robgrady.github.io/snappanel/bench/bom/'+k+'.xlsx,'+sha)
  for(const [dir,ext]of [['bom','.xlsx'],['guides','.pdf']])cpSync(src+dir+'/'+k+ext,flight+dir+'/'+k+ext)
 }
 writeFileSync(flight+'list.json',JSON.stringify(roster))
 writeFileSync(flight+'Instrument-index.csv',catalogue)
}
