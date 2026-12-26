// These invariants run before every site publication, including on CI.
import assert from 'node:assert/strict'
import {active,banks,edges,initial,layout,pack,ratios,sizes,templates,unpack,validate} from './geometry.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)
const def=initial(),a=active(def),first=layout(def)
close(a.w,27*25.4*Math.cos(Math.atan(9/16)))
close(a.h,27*25.4*Math.sin(Math.atan(9/16)))
close(first.width,a.w+18+2*(194+8))
close(first.height,a.h+25+2*8+204+20)
assert.equal(first.depth,76)
assert.equal(first.pieces.length,7)
const sep=(a,b)=>Math.max(Math.abs(a.x-b.x)-(a.w+b.w)/2,Math.abs(a.y-b.y)-(a.h+b.h)/2)
let n=0
for(const diagonal of [10,...sizes,100])for(const ratio of ratios)for(const id of Object.keys(templates))for(const gap of [0,8,100]){
 const s={...def,...banks(id),diagonal,ratio,gap}
 const g=layout(s)
 close(Math.hypot(g.a.w,g.a.h),diagonal*25.4)
 const all=[{x:0,y:0,w:g.w,h:g.h},...g.pieces]
 for(const [i,p] of all.entries()){
  for(const other of all.slice(0,i))assert(sep(p,other)>=gap-1e-6)
  assert(p.x-p.w/2>=-g.left-1e-6&&p.x+p.w/2<=g.right+1e-6)
  assert(p.y-p.h/2>=-g.top-1e-6&&p.y+p.h/2<=g.bottom+1e-6)
  if(i)assert(g.rails.some(r=>sep(p,r)<-1))
 }
 close(g.rails[2].h+40,g.rails[1].y-g.rails[0].y+20)
 for(const [i,p] of g.rails.entries())for(const other of g.rails.slice(0,i))assert(sep(p,other)>=-1e-6)
 assert.deepEqual(unpack(pack(s)),s)
 n++
}
const sample={...def,...banks('bare'),caseW:610,caseH:360,depth:67,gap:10,left:[['CDU & test 3″',250,90,85]],maxW:900,maxH:400}
const g=layout(sample)
assert.deepEqual([g.width,g.height,g.centered,g.depth],[900,420,1130,105])
assert.deepEqual(g.clashes,['Add 20 mm of height'])
assert.deepEqual(unpack(pack(sample)),sample)
for(const delta of [{v:2},{caseW:1,caseH:500},{caseH:360},{diagonal:-2},{depth:Infinity},{ratio:'bad'},{gap:1.03},{maxH:0},{top:['constructor']},{right:['custom']},{bottom:[[' ',25,25,12]]},{left:Array(6).fill('ufc')}]){
 assert.throws(()=>validate({...def,...delta}))
}
assert.throws(()=>unpack('??'))
const max=Object.fromEntries(edges.map(k=>[k,Array(5).fill(['界'.repeat(32),600,600,500])]))
assert.deepEqual(unpack(pack({...def,...max})),{...def,...max})
console.log('Monitor planner verified · '+n+' layouts plus custom geometry, limits and invalid inputs')
