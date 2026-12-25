const A=require('node:assert/strict'),{chromium}=require(process.env.PLAY||'playwright'),fs=require('node:fs')
const root=process.argv[2]||'http://127.0.0.1:18782/'
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1490,height:985}})
 const errors=[]
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const go=async path=>{await p.goto(root+path);await p.waitForFunction(()=>!!window.reviewState)}
 const csv=async()=>{
   const got=p.waitForEvent('download')
   await p.click('#wireCSV')
   const lines=fs.readFileSync(await (await got).path(),'utf8').trim().split(/\r?\n/).slice(1)
   return Object.fromEntries(lines.map(s=>s.slice(1,-1).split('","')).map(a=>[a[0],a]))
 }
 await p.goto(root+'interface.html')
 A.equal(await p.locator('#sizes tr').count(),3)
 A.equal(await p.locator('#pairs tr').count(),4)
 for(const [rig,label] of [['mts','T-slot bracket'],['simfab','Tube clamp'],['desk','Desk pod']]){
   await p.click('[data-rig='+rig+']')
   A.equal(await p.textContent('#mount'),label)
   A(await p.isVisible('#'+rig))
 }
 await p.setViewportSize({width:375,height:812})
 A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.setViewportSize({width:1490,height:985})
 for (const rig of ['mts','simfab','desk']){
   await go('?rig='+rig+'#view=arrange')
   const inventory=await p.evaluate(()=>JSON.parse(document.getElementById('inventory').textContent).map(([m])=>m))
   for(const n of ['Panel_231_608','Loom_231_108'])A.equal(inventory.filter(m=>m.name===n).length,16)
   A(!inventory.some(m=>['IMC_plug','MC_socket'].includes(m.name)))
   const records=await csv()
   A.equal(Object.keys(records).length,rig==='desk'?4:16)
   for(const row of Object.values(records)){
     A.equal(row[5],'WAGO 231')
     A.equal(row[8],row[2])
     A.equal(row[9],'Matching size')
     A.equal(row[10],'231-608')
     A.equal(row[11],'231-108/037-000')
     A.equal(row[13],'0.2')
   }
   if(rig!=='desk'){
     await p.click('#lightsRight')
     const moved=await csv()
     for (const id of ['LO4','LO5','RO4','RO5']){
       const source=records[(id[0]==='R'?'L':'R')+id.slice(1)]
       A.equal(moved[id][1],source[1])
       A.equal(moved[id][7],source[0])
       A.deepEqual(moved[id].slice(10,12),source.slice(10,12))
       A.equal(moved[id][12],records[id][12])
       A(!moved[id][6].includes('Change panel plug'))
     }
     await p.selectOption('#unit','LO4');await p.selectOption('#sidePick','L')
     await p.selectOption('#destBay','LI2')
     A((await p.innerText('#warning')).includes('exceeds'))
     await p.click('#assign')
     const reserved=await csv()
     A.equal(reserved.LI2[9],'Too long')
     A.equal(reserved.RO4[9],'Carrier needed')
   }
   await p.selectOption('#unit','D01');await p.selectOption('#sidePick','R')
   await p.selectOption('#destBay','RI2');await p.click('#assign')
   const display=(await csv()).RI2
   A.equal(display[9],'Reservation');A(display.slice(10,13).every(x=>x===''))
 }
 await go('stations.html#map=wire&station=LO4')
 for(const k of ['LO4','RI1','F1']){
   await p.selectOption('#chooser',k)
   A((await p.innerText('#info')).includes('231-608 + 231-108/037-000'))
 }
 A.deepEqual(errors,[])
 console.log('PASS interface, three rigs, 16 side plugs, desk subset, transfer, board mapping, size exceptions, reserved catalog item, fixed switch contacts and mobile')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
