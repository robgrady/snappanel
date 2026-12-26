// Full local sweep. Set QUICK=1 for a live sample after deployment.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require(process.env.PLAY||'playwright')
const base=process.argv[2]||'http://127.0.0.1:18787/'
const parts=require('../flight/data/list.json')
const {QUICK}=process.env
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[],p=await browser.newPage({viewport:{width:1490,height:950}})
 p.setDefaultTimeout(55000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url())})
 const go=s=>p.goto(base+s,{waitUntil:'domcontentloaded',timeout:70000})
 const wait=k=>p.waitForSelector('#view[data-module="'+k+'"]')
 const photo=async k=>{if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/'+k+'.jpg',quality:94})}
 await go('flight/#hsd');await wait('hsd')
 const screen=p.locator('#view')
 const img=await screen.screenshot()
 await p.click('[data-mode=repeat]');assert(!img.equals(await screen.screenshot()))
 await p.click('[data-mode=test]');await p.click('#fault');assert.match(await p.innerText('#readout'),/BIT clear/)
 await p.selectOption('#feature','C03');assert.equal(await p.locator('#grid tr').count(),4)
 await p.click('#entire');await p.click('[data-mode=nav]');await p.click('#fault')
 await photo('hsd-review')
 await p.getByRole('button',{name:'Explode',exact:true}).click()
 assert(!(await screen.screenshot()).equals(img))
 await photo('hsd-split')
 for(const width of [390,320]){
  await p.setViewportSize({width,height:820})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' overflow')
 }
 await p.setViewportSize({width:1490,height:950})
 let n=0
 for(const m of parts){
  if(QUICK&&!['hsd','rio-tid','rio-ptid','left','b-vdi','vdi'].includes(m.key))continue
  const k=m.key
  if(await screen.getAttribute('data-module')!==k){
    await p.evaluate(({seat,k,v})=>{
      history.pushState({},'','?variant='+v+'#'+k)
      dispatchEvent(new PopStateEvent('popstate'))
    },{seat:m.station,k,v:m.use[0]})
    await wait(k)
  }
  assert.equal(await p.inputValue('#seat'),m.station)
  assert.equal(await p.locator('#kit').getAttribute('href'),m.url)
  assert(await p.locator('#grid tr').count()>1,k)
  if(k!=='vdi'){
    const count=await p.locator('#feature option').count()
    assert(count>1,k)
    await p.selectOption('#feature',{index:count-1})
    assert.match(await p.innerText('#readout'),/^C[0-9]+/)
    await p.click('#entire')
  }
  n++
  if(n%15===0)console.log('Checked',n)
 }
 console.log(n,'expanded assemblies and BOMs')
 for(const rig of ['mts','simfab']){
  for(const [deck,v,seat,k]of [['kitBU','BU','Pilot','hsd'],['kitBURio','BU','RIO','rio-ptid'],['f14','B','Pilot','b-vdi'],['kitBRio','B','RIO','rio-tid']]){
   if(QUICK&&((rig==='mts')!==(v==='BU')))continue
   const url='?rig='+rig+'&aircraft='+(v==='BU'?'kitBU':'f14')+'#view=front&panel='+deck
   await go(url)
   await p.waitForSelector('#view[data-deck="'+deck+'"]')
   await photo(deck+'-'+rig)
   const items=parts.filter(a=>a.use.includes(v)&&a.station===seat)
   const options=await p.locator('#deckModule option').evaluateAll(os=>os.map(o=>o.value))
   assert.deepEqual(options.sort(),items.map(a=>a.key).sort())
   await p.selectOption('#deckModule',k)
   await p.waitForSelector('#view[data-detail="'+k+'"]')
   if(k==='hsd'){
    await photo('mounted-'+rig)
    const prior=await screen.screenshot()
    await p.click('#hsdPattern')
    assert(!prior.equals(await screen.screenshot()))
    await p.click('#hsdPattern')
   }
   if(!QUICK&&rig==='mts'){
    const failed=await p.evaluate(options=>{
     const node=document.getElementById('deckModule')
     return options.filter(k=>{
      node.value=k;node.dispatchEvent(new Event('change'))
      return document.getElementById('view').dataset.detail!==k||
       !document.getElementById('vdiBOM').href.endsWith((k==='hsd'?'H1-hsd':k==='vdi'?'VDI-D1-BOM':k)+'.xlsx')
     })
    },options)
    assert.deepEqual(failed,[])
   }
   console.log(rig,deck,items.length,'mounted')
  }
 }
 for(const [prefix,k]of [['front/phantom/?rig=mts&part=','FP-04'],['front/phantom/?rig=sf&part=','WS-09'],['tandem/?rig=mts&part=','FP-30']]){
   await go(prefix+k)
   await p.waitForSelector('body[data-focus="'+k+'"]')
   for(const [id,path]of [['selectionBom','bom/'+k+'.xlsx'],['selectionGuide','guides/'+k+'.pdf']])assert.equal(await p.locator('#'+id).evaluate(a=>a.href),base+'flight/'+path)
 }
 await go('front/assembly/#WS-09~build')
 await p.waitForSelector('#pane a[href$="WS-09.xlsx"]')
 await go('front/print/#FP-04')
 await p.waitForSelector('#bomSheet[href$="FP-04.xlsx"]')
 await go('planner/#hsd')
 await p.click('#inspect')
 await p.waitForSelector('#stage[data-build=H1] canvas')
 assert.deepEqual(errors,[])
 console.log('Phantom, planner, crew and review links passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
