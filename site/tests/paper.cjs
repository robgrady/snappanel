// Run from a scratch directory. Writes two one-step PDF proofs.
const {chromium}=require(process.env.PLAY||'playwright')
const {readFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const root=process.argv[2]||'http://127.0.0.1:18798/'
const dist=resolve(__dirname,'../dist/build')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({acceptDownloads:true,reducedMotion:'reduce',viewport:{width:375,height:786}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(15000)
  p.setDefaultNavigationTimeout(65000)
  for(const offline of [false,true]){
   await p.context().setOffline(offline)
   for(const [code,path,id] of [['VP-04','',8],['HG-02','HG-02.html',25]]){
    const url=offline?pathToFileURL(resolve(dist,code+'-Build.html')).href:root+'build/'+path
    await p.goto(url+'#s'+id)
    await p.waitForSelector('#title:not(:empty)')
    await p.click('#printMenu')
    await p.waitForSelector('#oneSheet')
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.querySelector('#content').scrollWidth<=document.querySelector('#content').clientWidth))
    for(const suffix of ['-Paper.pdf','-Print.zip']){
     const f=code+suffix
     const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[download="'+f+'"]')])
     assert.deepEqual(readFileSync(await dl.path()),readFileSync(resolve(dist,f)))
    }
    await p.evaluate(()=>{window.print=()=>{window.didPrint=true;window.dispatchEvent(new Event('beforeprint'))}})
    await p.click('#oneSheet')
    assert(await p.evaluate(()=>window.didPrint))
    await p.locator('#printStep img').evaluate(i=>i.decode())
    if(!offline)await p.pdf({path:code+'-OneStep.pdf',format:'Letter'})
    console.log('PASS',code,offline?'offline':'online','both downloads and single-step print trigger')
   }
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
