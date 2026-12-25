// Run from a scratch directory to save print proofs with PROOF=1.
const {chromium}=require(process.env.PLAY||'playwright')
const assert=require('node:assert/strict')
const url=(process.argv[2]||'http://127.0.0.1:18799/')+'pcb/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1250,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  assert.equal(await p.inputValue('#module'),'modules-VP-04')
  assert.equal(await p.locator('input').count(),24)
  assert.equal(await p.locator('tr.open').count(),18)
  assert(await p.locator('img').evaluate(e=>e.naturalWidth>0))
  await p.locator('input').first().check()
  await p.click('a[href="#pilot-HG-02"]')
  await p.waitForSelector('tr:has-text("wiper")')
  assert.equal(await p.locator('input:checked').count(),0)
  assert.equal(await p.locator('tr.open').count(),8)
  assert.match(await p.locator('tr:has-text("wiper")').innerText(),/Z2.*Z2.*A6.*AX5/)
  if(process.env.PROOF)await p.screenshot({path:'wide.png'})
  for(const [key,n] of [['pilot-HG-02',1],['pilot-HG-A4',5],['pilot-PH-X1',0]]){
   await p.goto(url+'#'+key)
   await p.waitForFunction(k=>document.getElementById('module').value===k,key)
   assert.equal(await p.locator('input').count(),24*n)
   if(n&&process.env.PROOF)await p.pdf({path:key+'.pdf',format:'Letter'})
   await p.setViewportSize({width:360,height:780})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   if(process.env.PROOF&&n===1)await p.screenshot({path:'mobile.png'})
   await p.setViewportSize({width:1250,height:900})
  }
  await p.selectOption('#family',{label:'A-10C II · Pilot kit'})
  await p.waitForFunction(()=>location.hash.startsWith('#pilot-HG-'))
  await p.selectOption('#module','pilot-HG-A3')
  await p.waitForFunction(()=>document.querySelectorAll('article').length===3)
  assert.match(await p.getAttribute('#report','href'),/HG-A3.*SP24-A/)
  assert.deepEqual(errors,[])
  console.log('PASS starter, TACAN, CDU, static, family, UFC, input counts, mobile and test links')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
