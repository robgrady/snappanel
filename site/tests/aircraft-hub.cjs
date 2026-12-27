const {chromium}=require(process.env.PLAY||'playwright')
const assert=require('node:assert/strict')
const root=process.argv[2]||'http://127.0.0.1:18765/'
const base=root+'aircraft/?rig=simfab'
const counts={f4e:214,f4n:1,f14b:101,f14bu:106,f16c:32,fa18c:26,f100d:33,a10cii:48}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{
    const page=await browser.newPage({viewport:{width:1350,height:850}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    page.setDefaultTimeout(30000)
    const href=label=>page.getByRole('link',{name:label,exact:true}).getAttribute('href')
    async function ready(id){
      await page.waitForFunction(key=>document.querySelector('#model')?.dataset.id===key||
        (!document.querySelector('#diagram')?.hidden&&document.querySelector('#diagram [aria-current]')?.innerText===key.slice(4))||
        document.querySelector('#message')?.textContent.includes('unavailable'),id)
      assert.equal(await page.innerText('#message'),'',id)
      assert((await page.getAttribute('#list a[aria-current]','href')).endsWith('/'+id),id)
    }
    await page.goto(base+'#f4e')
    await ready('FP-30')
    assert.equal(await href('WSO cockpit'),'../front/phantom/?seat=wso&rig=sf')
    assert.equal(await href('Tandem cockpit'),'../tandem/?rig=sf')
    assert.equal(await href('Browse STLs'),'../front/print/#FP-30')
    await page.selectOption('#area','WSO')
    await page.fill('#search','Waltham')
    await ready('WS-09')
    assert.equal(await href('Parts and wiring'),'../front/assembly/#WS-09~wiring')
    assert.equal(await href('Assembly steps'),'../front/assembly/#WS-09~build')
    await page.click('[data-mode=explode]')
    assert.equal(await page.getAttribute('[data-mode=explode]','aria-pressed'),'true')
    await page.fill('#search','nonexistent panel')
    assert(await page.isVisible('#empty'))
    assert(await page.isHidden('#detail'))
    await page.click('#again')
    await page.fill('#search','PH-01')
    for(const kit of ['pilot','modules']){
      await page.click('#list [href="#f4e/'+kit+'-PH-01"]')
      await ready(kit+'-PH-01')
      assert.equal(await href('Panel CSV'),'files/'+kit+'-PH-01-Wiring.csv')
      assert.equal(await href('PCB map'),'../pcb/#'+kit+'-PH-01')
    }
    await page.goto(base+'#f4e/P05')
    await ready('P05')
    assert((await href('Print ZIP')).endsWith('/P05-Print.zip'))
    await page.goto(base+'#f4e/OP-VVI')
    await ready('OP-VVI')
    assert((await href('Schematic ↗')).endsWith('VVI_schematic.png'))
    assert((await page.innerText('#files')).includes('Des-mundo'))
    await page.selectOption('#plane','f14bu')
    await ready('uhf')
    assert.equal(await href('PCB pads'),'files/w2-uhf-Pads.csv')
    assert.equal(await href('Physical CSV'),'files/w2-uhf-Wiring-Physical.csv')
    assert.equal(await href('Screen CSV'),'files/w2-uhf-Wiring-Screen.csv')
    assert.equal(await href('Guide PDF'),'../workshop/uhf.pdf')
    await page.selectOption('#plane','a10cii')
    await ready('pilot-HG-02')
    assert.equal(await href('Step by step'),'../build/HG-02.html')
    assert((await href('In cockpit')).includes('simfab&aircraft=kitHG'))
    await page.selectOption('#plane','fa18c')
    await ready('bay-LI1')
    assert.equal(await href('Assembly restriction'),'../quality/#fa18c-bay-LI1')
    assert.equal(await page.getByText('B2 fit kit ZIP',{exact:true}).count(),0)
    await page.click('#list a[href="#fa18c/bay-X2"]')
    await ready('bay-X2')
    assert.equal(await page.innerText('#name'),'Left DDI')
    assert((await href('Pilot view')).includes('aircraft=fa18'))
    await page.goBack()
    await ready('bay-LI1')
    for(const width of [1120,820,760,390,320]){
      await page.setViewportSize({width,height:820})
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow '+width)
    }
    await page.selectOption('#plane','f16c')
    await ready('VP-misc')
    await page.click('#change')
    await page.fill('#search','VP-04')
    await page.click('#list a[href="#f16c/modules-VP-04"]')
    await ready('modules-VP-04')
    assert(await page.isHidden('#list'))
    assert.equal(await href('Step by step'),'../build/')
    assert.equal(await href('Assembly restriction'),'../quality/#modules-VP-04')
    assert.equal(await href('Face review PDF'),'../build/VP-04-Build.pdf')
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.setViewportSize({width:1220,height:820})
    let total=0
    for(const [id,n] of Object.entries(counts)){
      await page.goto(base+'#'+id)
      await page.waitForFunction(key=>document.querySelector('#plane').value===key,id)
      const paths=await page.locator('#list a').evaluateAll(links=>links.map(a=>a.hash))
      assert.equal(paths.length,n,id)
      assert.equal(new Set(paths).size,n)
      if(id==='f4n')assert.deepEqual(paths,['#f4n/modules-PH-03'])
      if(id==='f14b')assert(!paths.some(path=>path.includes('BU-')))
      if(id==='f4e')assert(!paths.includes('#f4e/modules-PH-03'))
      if(process.env.SWEEP){
        for(const hash of paths){
          await page.evaluate(path=>location.hash=path,hash)
          await ready(hash.split('/')[1])
        }
      }else{
        await ready((await page.getAttribute('#list a[aria-current]','href')).split('/')[1])
      }
      total+=n
      console.log('PASS',id,n)
    }
    assert.deepEqual(errors,[])
    console.log('PASS',total,'entries, variant selection, deep links, preview controls, wiring, mobile and browser history')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
