import {strict as a} from 'node:assert'
import {draft,parse,loadReports,outcomes,hosts,stages} from '../reports.mjs'
import {features} from '../roadmap-data.mjs'
const ids=new Set(features.map(f=>f.id))
const example={id:'SP-01',outcome:'Works',part:'Fixture',rig:'Bench only',revision:'Trial',stage:'Print',setup:'test',observed:'observation',expected:'prediction'}
const item=(i,data={})=>({number:i,state:'open',...draft({...example,...data})})
for(const id of ids)for(const rig of hosts)for(const stage of Object.keys(stages))for(const outcome of outcomes){
 const r=parse(item(55,{id,rig,stage,outcome,previous:'3'}),ids)
 a.deepEqual([r.id,r.rig,r.stage,r.outcome,r.previous],[id,rig,stage,outcome,3])
}
for(const bad of [{pull_request:{}},{labels:[{name:'duplicate'}]},{labels:['invalid']},{body:'Unstructured'},{number:0}])a.equal(parse({...item(1),...bad},ids),null)
for(const bad of [{stage:'CAD'},{stage:'Browser'},{id:'SP-99'},{id:''},{revision:'  '},{observed:''},{outcome:'Win'},{rig:'toString'}])a.equal(parse(item(1,bad),ids),null)
a.equal(parse({...item(4),state:'closed',labels:[{name:'sp-retest'}]},ids).status,'Retest requested')
a.equal(parse({...item(4,{stop:true}),labels:[{name:'sp-reviewed'}]},ids).hold,true)
a.equal(parse({...item(4),labels:[{name:'sp-stop'}]},ids).hold,true)
a.equal(parse({...item(4),body:item(4).body.replaceAll('\n','\r\n')},ids).stage,'Print')
const all=Array.from({length:112},(_,i)=>item(i+1))
const mock=list=>async url=>{
 const n=Number(new URL(url).searchParams.get('page'))
 return {ok:true,json:async()=>list.slice((n-1)*100,n*100)}
}
a.equal((await loadReports(ids,mock([...all,all[4]]))).list.length,112)
a.equal((await loadReports(ids,mock([...all,...all,...all,...all,...all]))).limited,true)
a.equal((await loadReports(ids,mock([{number:1,title:'[Build] Invalid'}]))).skipped,1)
await a.rejects(loadReports(ids,async()=>({ok:false})))
console.log('PASS',ids.size*hosts.length*Object.keys(stages).length*outcomes.length,'round trips, exclusions, stop precedence, paging, deduplication and outage')
