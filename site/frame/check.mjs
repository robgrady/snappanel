import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {profiles,fresh,structure,fit,adapter,make} from './plan.mjs'
const spec=JSON.parse(readFileSync(new URL('./spec.json',import.meta.url)))
assert.deepEqual(spec.profiles,profiles)
const combos=[]
for(const host of ['desk','mts','sf'])for(const profile of [...Object.keys(profiles),'custom'])for(const low of [true,false]){
 const s={...fresh(),host,profile,low},g=structure(s,spec)
 const {p}=g
 assert.equal(g.rails.length,9);assert.equal(g.panels.length,7)
 assert(Math.abs(g.rails.reduce((sum,r)=>sum+Math.max(r.w,r.h),0)-(5212-6*p))<1e-6)
 const clear=(r,q)=>Math.max(Math.abs(r.x-q.x)-(r.w+q.w)/2,Math.abs(r.y-q.y)-(r.h+q.h)/2)
 const screen={x:0,y:0,w:616,h:362}
 for(const group of [g.rails,g.panels]){
  for(const [i,r]of group.entries()){
   assert(clear(r,screen)>=8)
   for(const q of group.slice(0,i))assert(clear(q,r)>-1e-6)
  }
 }
 for(const b of g.panels){
  const ref=spec.plates[b.small?'P2':'P1']
  assert.equal(b.w,ref[0]);assert.equal(b.h,ref[1])
  for(const [x,y]of b.through){
   assert.equal(Math.abs(x)*2,ref[3]);assert.equal(Math.abs(y)*2,ref[4])
   assert.equal(g.rails.filter(r=>r.w>r.h?r.y===y+b.y&&Math.abs(r.x-b.x-x)<r.w/2:r.x===x+b.x&&Math.abs(r.y-b.y-y)<r.h/2).length,1)
  }
 }
 if(profile==='4040'&&host!=='sf')assert.equal(g.clear,host==='mts'?(low?-76:134):(low?-64:146))
 combos.push(g)
}
const s=fresh()
for(const key of ['vir','vkb','tm','tc','mgx','moza','own','w1','d1']){
 s.items.L1=make(key)
 assert.throws(()=>adapter(fit(s,'L1')))
}
s.items.L1={...make('w1'),verified:true}
assert.equal(fit(s,'L1').issues.length,0)
assert.equal(adapter(fit(s,'L1')).match(/CIRCLE/g).length,8)
s.items.L1.ox=23
assert(fit(s,'L1').issues.some(t=>t.includes('access')))
s.items.T12={...make('mgx'),verified:true,hole:4.5}
assert.equal(fit(s,'T12').w,468)
assert.deepEqual(fit(s,'T12').issues,[])
assert.equal(structure(s,spec).panels.length,6)
assert.throws(()=>structure({...s,items:{...s.items,T1:make('win')}},spec))
assert(structure({...s,w:650},spec).issues.length)
assert(structure({...s,host:'sf',tube:35},spec).issues.length)
console.log('F27 verified',combos.length,'host / section / row configurations and',combos.length*28,'rail screw positions')

// A passing layout must reject the former stand and every outer post overlap.
const old={...spec,deskStand:[['Stem',0,-190,-68,50,380,40]]}
for(const profile of Object.keys(profiles)){
 const desk={...fresh(),profile}
 assert(structure(desk,old).issues.some(t=>t.startsWith('Stand intersects')))
 const g=structure(desk,spec)
 assert.deepEqual(g.issues,[])
 const stem=g.stand.find(r=>r[0]==='Stem')
 assert.equal(-93-(stem[3]+stem[6]/2),17)
 for(const low of [false,true])for(const [id,w,px] of [['T1',220,200],['T3',220,200],['T12',456,440],['T23',456,440],['T123',696,678]]){
  const test={...desk,low,items:{[id]:{...make('own'),w,h:180,d:20,px,py:96,hole:5.6,verified:true}}}
  assert(fit(test,id).issues.some(t=>t.includes('access')),id)
  assert.throws(()=>adapter(fit(test,id)))
 }
}
const port={...make('own'),w:690,h:180,d:25,px:200,py:140,hole:5.6,cw:654,ch:58,verified:true}
assert(fit({...fresh(),items:{T123:port}},'T123').issues.some(t=>t.includes('window reaches')))
console.log('Stand regression and two-axis rear access checked in 40 layouts plus shared cable window')
