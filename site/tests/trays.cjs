const {chromium}=require(process.env.PLAY||'playwright'),A=require('node:assert/strict'),fs=require('node:fs')
const root=process.argv[2]||'http://127.0.0.1:18793/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1560,height:990}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const ready=async()=>{await p.waitForFunction(()=>!!window.reviewState);return p.evaluate(()=>window.reviewState())}
 const csv=async()=>{
  const wait=p.waitForEvent('download');await p.click('#wireCSV')
  const lines=fs.readFileSync(await (await wait).path(),'utf8').trim().split(/\r?\n/).slice(1)
  return Object.fromEntries(lines.map(s=>s.slice(1,-1).split('","')).map(a=>[a[0],a]))
 }
 for(let rig of ['mts','simfab']){
  await p.goto(root+'?rig='+rig+'&aircraft=kitHG#view=wire&kit=1110')
  const state=await ready()
  A.equal(state.rig,rig);A.equal(state.aircraft,'kitHG')
  A.equal(Object.keys(state.trays).length,12)
  A.deepEqual(state.trays.RO5,['D8-A','D8-B','A6'])
  A.deepEqual(state.trays.LO4,['D8-A','D8-B'])
  await p.waitForLoadState('networkidle')
  if(process.env.SNAP)await p.screenshot({path:process.env.SNAP+'/wires-'+rig+'.png'})
  await p.click('[data-v=arrange]')
  const rows=await csv()
  for(let [bay,row] of Object.entries(rows)){
    A.equal(row[20],state.trays[bay]?'SP12-Tray':bay.startsWith('LI')?'SP8-A (trial)':'06_WAGO_tray')
    if(state.trays[bay])A.equal(row[14],state.trays[bay].join(' + '))
  }
  await p.selectOption('#unit','HG02');await p.selectOption('#sidePick','L')
  await p.selectOption('#destBay','LO4');await p.click('#assign')
  const moved=await ready()
  A.deepEqual(moved.trays.LO4,state.trays.RO5)
  A.deepEqual(moved.trays.RO5,state.trays.LO4)
  await p.selectOption('#unit','HG02');await p.selectOption('#sidePick','L')
  await p.selectOption('#destBay','LI1');await p.click('#assign')
  A(!(await ready()).trays.LI1);A.equal((await csv()).LI1[20],'')
  await p.click('#standard')
  A.deepEqual((await ready()).trays,state.trays)
  await p.selectOption("#aircraft","standard")
  A.deepEqual((await ready()).trays,{})
  console.log('PASS',rig,'12 multi, 4 single, D8 and A6 transfer, short bay, reset, wiring export')
 }
 A.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
