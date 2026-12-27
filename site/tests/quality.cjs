const {chromium}=require(process.env.PLAY||'playwright')
const assert=require('node:assert/strict')
const root=process.argv[2]||'http://127.0.0.1:19862/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(root+'quality/')
  await p.waitForSelector('#grid tr')
  for(const [filter,n] of [['hold',4],['pending',360],['limited',49]]){
   await p.selectOption('#scope',filter)
   assert.equal(await p.locator('#grid tr').count(),n)
  }
  const notices=await p.innerText('#grid')
  assert.equal(notices.match(/Hold tray installation/g)?.length,8)
  assert.equal(notices.match(/Hold mount purchase/g)?.length,2)
  assert.equal(notices.match(/Hold 06 tray installation/g)?.length,39)
  for(const id of ['HG-tacan','pilot-HG-81','modules-VP-04','f16c-bay-LO2','pilot-HG-A4']){
   await p.goto(root+'quality/#'+id)
   await p.waitForFunction(id=>document.querySelector('#q').value===id,id)
   assert.equal(await p.locator('#grid tr').count(),1)
   await p.click('#grid a')
   await p.waitForFunction(id=>location.hash==='#'+id,id)
   if(id==='HG-tacan')await p.waitForSelector('#tacan')
   else if(id==='modules-VP-04'||id==='f16c-bay-LO2')await p.waitForSelector('#trayHold')
   else if(id==='pilot-HG-81')await p.waitForSelector('#short')
   else {
    const link=p.locator('a[href="#standard"]')
    await link.click()
    assert.equal(new URL(p.url()).hash,'#pilot-HG-A4')
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS quality filters, 49 assembly notices, held and restricted kit routes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
