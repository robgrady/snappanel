const {chromium}=require(process.env.PLAY||'playwright'),A=require('node:assert/strict'),fs=require('node:fs')
const root=process.argv[2]||'http://127.0.0.1:18784/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try {
  const p=await b.newPage({viewport:{width:1460,height:980}})
  const errors=[]
  p.setDefaultTimeout(25000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  const ready=async()=>{await p.waitForFunction(()=>!!window.reviewState);return p.evaluate(()=>window.reviewState())}
  const csv=async()=>{
   const got=p.waitForEvent('download')
   await p.click('#wireCSV')
   const lines=fs.readFileSync(await (await got).path(),'utf8').trim().split(/\r?\n/).slice(1)
   return Object.fromEntries(lines.map(s=>s.slice(1,-1).split('","')).map(a=>[a[0],a]))
  }
  await p.goto(root+'modules/')
  A.equal(await p.locator('button.photo').count(),16)
  const docs=await p.evaluate(()=>panels)
  for(const doc of docs){
   await p.goto(root+'modules/#'+doc.code)
   await p.waitForFunction(c=>document.querySelector('#detail').open&&document.querySelector('#ref').innerText.includes(c),doc.code)
   A.equal(await p.locator('#panel a[download][href*="'+doc.code+'"]').count()>=2,true)
   A.equal(await p.locator('#panel a[href="Plates/'+doc.code+'-Kit.3mf"]').count(),1)
   A((await p.innerText('#panel')).includes(doc.ports.join(' + ')))
   await p.click('#close');await p.waitForFunction(()=>location.hash.length===3)
  }
  await p.setViewportSize({width:375,height:810})
  await p.click('[data-filter=VP]')
  A.equal(await p.locator('button.photo:visible').count(),5)
  A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.setViewportSize({width:1460,height:980})
  for(const [k,id,rig] of [['PH','p4n','mts'],['PH','p4e','simfab'],['TC','p14','mts'],['VP','p16','simfab']]){
   await p.goto(root+'modules/#'+k)
   await p.selectOption('#host',rig)
   await p.click(id==='p4e'?'#PH a[href*="p4e"]':'#load'+k)
   const s=await ready()
   A.equal(s.aircraft,id);A.equal(s.rig,rig)
   const a=s.plan.split('.')
   A.equal(new Set(a).size,16)
   const records=await csv()
   const chosen=docs.filter(r=>r.id.startsWith(k)&&r.id!==(id==='p4e'?'PH03':'PH06'))
   A.equal(chosen.length,5)
   for(const d of chosen){
    const row=records[d.station]
    A.equal(row[7],d.id)
    A.equal(row[9],'Matching size')
    A.equal(row[10],'231-608')
    A.equal(row[14],d.ports.join(' + '))
    A(row[18].includes(d.controls[0].label))
    A(row[19].includes('D8-A on '+d.station[0]+' D'))
    if(d.blocks>1)A(row[19].includes('D8-B on '+d.station[0]+'-EXT'))
   }
   console.log('PASS',s.label,s.plan)
  }
  await p.selectOption('#unit','TC04');await p.selectOption('#sidePick','R')
  await p.selectOption('#destBay','RO6');await p.click('#assign')
  const placed=await ready(),moved=await csv()
  A.equal(moved.RO6[7],'TC04')
  A(moved.RO6[19].includes('R-EXT D29'))
  A((await p.innerText('#printPreview')).includes('TC-04'))
  const link=await p.locator('header a[href*="stations.html"]').evaluate(a=>a.href)
  await p.goto(link)
  A.equal((await ready()).plan,placed.plan)
  await p.selectOption('#chooser','RO6')
  A((await p.innerText('#info')).includes('TC-04'))
  await p.click('header a[href*="./?"]')
  A.equal((await ready()).plan,placed.plan)
  await p.click('[data-v=arrange]')
  await p.selectOption('#unit','TC04');await p.selectOption('#sidePick','L')
  await p.selectOption('#destBay','LI2');await p.click('#assign')
  A.equal((await csv()).LI2[9],'Too long')
  A.deepEqual(errors,[])
  console.log('PASS detail sheets, mobile, mixed layout, CSV, station map, return trip and undersized slot')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
