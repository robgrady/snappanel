// Run after building. Exercise the actual two shared export functions at all compatible bays.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=p=>fs.readFileSync(p,'utf8')
const json=p=>JSON.parse(read(p))
const folder='../prototypes/R3.7/'
const stations=json(folder+'Source/stations.json').filter(s=>s.start&&/^[LR][OI]/.test(s.id))
const context=vm.createContext({URLSearchParams,panelProfile:json(folder+'Interface/profile.json'),printedDefs:[],location:{search:''},window:{}})
vm.runInContext(read('printed.js')+'\n'+read(folder+'Interface/io.js')+'\n'+read(folder+'Interface/rules.js')+'\nthis.catalog=printCatalog',context)
let designs=0,moves=0,contacts=0
const built=read('dist/stations.html')
const data=JSON.parse(built.match(/const printedDefs=(\[.*?\]);\n/)[1])
const pilots=JSON.parse(built.match(/const pilotKits=(\{.*?\});\n/)[1])
for(const item of json('dist/pcb/allocations.json').filter(d=>!d.front)){
 const list=item.source==='pilot'?pilots[item.code.slice(0,2)].data:data
 const p=list.find(k=>k.code===item.code)
 context.catalog[p.id]=p
 designs++
 for(const b of stations){
  const match=p.rows===b.rows
  const row=context.exportPanel({...b,unit:p.id,fit:'',status:match?'Matching size':'Too long',panelPlug:'231-608'})
  if(!match){
   assert(!row[19]&&!row[20]&&!row[18].includes('→'))
   continue
  }
  moves++
  const all=[row[12],row[16]].filter(Boolean).join(' | ')
  assert.equal(all,row[18])
  assert(!all.includes('/GND')&&!/RET[1-4]/.test(all))
  const fields=all.split(' | ')
  const pads=item.circuits.filter(c=>c.pin)
  assert.equal(fields.length,pads.length)
  pads.forEach((t,i)=>{
   contacts++
   const name=t.port+' '+t.pin+' '
   if(t.role==='OPEN')return assert.equal(fields[i],name+'OPEN')
   assert(fields[i].startsWith(name+t.ref+' '+t.label+' '+t.role+' → '))
   if(b.id===item.bay){
    const end=t.board+' '+t.input+(t.port==='A6'?' '+t.role:Number(t.pin)%2===0?' return':'')
    assert(fields[i].endsWith('→ '+end),item.key+' '+fields[i]+' expected '+end)
   }
   if(t.port!=='A6')assert(fields[i].endsWith('→ '+b.board+(t.port==='D8-A'?'':'-EXT')+' D'+(b.start+Math.floor((t.pin-1)/2))+(t.pin%2?'':' return')))
  })
  if(row[20]==='06_WAGO_tray')assert.match(row[17],/Hold 06 tray/)
 }
}
assert.equal(designs,118)
assert.equal(stations.length,16)
console.log({designs,moves,contacts})
