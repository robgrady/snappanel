import fs from 'node:fs'
import {buildSync} from 'esbuild'
import {gzipSync} from 'node:zlib'
import {svg} from './draw.mjs'
import assert from 'node:assert/strict'
export function planner(){
 const root='../prototypes/R3.7/Pilot/Replica/',read=f=>fs.readFileSync(f,'utf8'),load=f=>JSON.parse(read(f)),dist='dist/planner/'
 fs.mkdirSync(dist,{recursive:true})
 const studies=load(root+'data.json')
 const library=load('dist/pilot/library.json'),entries=[]
 for(const [id,kit] of [...Object.entries(library),['first',{data:load('dist/modules/panels.json')}]]){
  const folder=id==='first'?'modules/':'pilot/'+id+'/'
  for(const p of kit.data){
   const {code,family,kind:name,rows,w,h,width,height,station,note,refs,active}=p
   const key=(id==='first'?'first-':'')+code
   entries.push({key,code,family,name,w:width||149,h:height||113.7,rows:rows||0,note:note||'Static instrument study. Confirm the instrument group and support.',refs,source:refs[0],station,active,collection:id==='first'?'Modules':'Pilot',folder,artwork:read('dist/'+folder+'Images/'+code+'.svg')})
  }
 }
 const family={BU:'F-14B(U)',PH:'F-4E',HU:'F-100D',HG:'A-10C II',VP:'F-16C'}
 for(const p of studies){
  p.family=family[p.air]
  assert(p.source.startsWith('https://')&&p.note&&p.controls.length&&p.region&&p.codes.length&&p.web>=1.49)
  for(const c of p.codes)assert(entries.some(z=>z.code===c&&z.family===p.family))
  assert(p.rows?p.mounts.length===4&&p.h<=72*9.525:p.mounts.length===0)
  if(p.key==='vdi'){
    p.artwork='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 206 157"><image width="206" height="157" href="data:image/webp;base64,'+fs.readFileSync('vdi/Front.webp').toString('base64')+'"/></svg>'
    p.note='VDI D1 · Two concentric rotary pairs and three split-window keys. Print the D1 carrier and template together. The compact BU-X3 is a separate combined layout.'
  }else p.artwork=svg(p)
 }
 const rows=[['Collection','ID','Variant','Crew','Location','Module','Class','Reference','Studies to compare','Outstanding work']]
 for(const p of entries){
  const matches=studies.filter(d=>d.family===p.family&&d.codes.includes(p.code))
  p.matches=matches.map(d=>d.key)
  const gap=['BU-81','BU-82','BU-19'].includes(p.code)?'Throttle and quadrant controls require a separate grip study':p.code==='BU-03'?'Check DFCS and PDCP plus AP REF on stick and PLM on throttle':matches.length?'Compare individual functions and panel boundaries. Fit is open.':'Identify the original boundary and check every control'
  rows.push([p.collection,p.code,p.family,'Pilot',p.station,p.name,'Compact',p.source,p.matches.join(' / '),gap])
 }
 for(const p of studies)rows.push(['Replica study',p.key,p.family,'Pilot',p.region,p.name,'Provisional dimensions',p.source,p.codes.join(' / '),'Dimensional and installed evidence required'])
 fs.writeFileSync(dist+'Review.csv',rows.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\n')+'\n')
 const data={entries,studies}
 const compressed=gzipSync(Buffer.from(JSON.stringify(data)),{level:9}).toString('base64')
 const js=buildSync({entryPoints:['replica/app.js'],bundle:true,minify:true,target:'es2020',write:false}).outputFiles[0].text
 const side=load('phantom/r2/assemblies.json').filter(p=>p.key.startsWith('PH-'))
 const html=read('replica/index.html').replace('<script',()=>'<script>globalThis.SnapPanelF4='+JSON.stringify(side).replaceAll('<','\\u003c')+'</script><script').replace('@@LIC@@',()=>read(root+'../../Source/Three-license.txt')+'\n'+read(root+'../../Front-Panel/PH-X2/fflate-LICENSE.txt')).replace('@@DATA@@',()=>compressed).replace('@@JS@@',()=>js.replaceAll('</script','<\\/script'))
 fs.writeFileSync(dist+'index.html',html)
 for(const f of ['SnapPanel-Patterns.zip','SnapPanel-Templates.pdf'])if(fs.existsSync(root+f))fs.copyFileSync(root+f,dist+f)
}
