const {chromium}=require(process.env.PLAY||'playwright'),A=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:18770/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 for(const [width,height,mode] of [[1320,960,'wide'],[390,844,'standard']]){
  const p=await b.newPage({viewport:{width,height}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  const r=await p.goto(base+'bracket.html'+(mode==='standard'?'?desk=standard':''))
  A(r.ok())
  await p.waitForSelector('[data-ready=yes]',{timeout:20000})
  A.equal(await p.inputValue('#desk'),mode)
  A(await p.isHidden('#failed'))
  const views=new Set()
  for(let i=0;i<5;i++){
   A.equal(await p.locator('[data-step]').nth(i).getAttribute('aria-pressed'),'true')
   A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   const size=await p.locator('#model').evaluate(e=>e.toDataURL().length)
   A(size>7500);views.add(size)
   if(i<4)await p.click('#next')
  }
  A.equal(views.size,5)
  for(const option of ['standard','wide']){
    await p.selectOption('#desk',option)
    A((await p.innerText('#dim')).includes(option==='wide'?'309.5 mm':'224.5 mm'))
  }
  await p.click('#previous')
  await p.click('#reset')
  await p.locator('[data-step]').first().click()
  A(await p.isDisabled('#previous'))
  await p.close()
 }
 A.deepEqual(errors,[])
 console.log('PASS bracket steps, both desk sizes, WebGL, asset requests, desktop and mobile')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
