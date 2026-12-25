// Run from scratch with PROOF=1 for the guide figures.
const {chromium}=require(process.env.PLAY||'playwright'),a=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path')
const url=(process.argv[2]||'http://127.0.0.1:18802/')+'pcb/carrier/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1380,height:1000}})
  const errors=[],posts=[]
  p.setDefaultTimeout(13000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.method()!=='GET')posts.push(r.method())})
  const fit=async()=>a(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await p.goto(url+'#kit=HG-02&step=1')
  a.equal(await p.inputValue('#kit'),'HG-02')
  a.equal(await p.isVisible('#error'),false)
  a.match(await p.innerText('#gap'),/3\.8 mm/)
  const frames=new Set()
  for(let i=1;i<=6;i++){
   await p.locator('#numbers button').nth(i-1).click()
   a.match(p.url(),new RegExp('step='+i+'$'))
   const view=await p.locator('#view').screenshot(process.env.PROOF?{path:'step'+i+'.png'}:{})
   frames.add(require('node:crypto').createHash('sha256').update(view).digest('hex'))
  }
  a.equal(frames.size,6)
  for(const v of ['top','side','bottom','part']){
   await p.click('[data-v="'+v+'"]')
   a.equal(await p.getAttribute('[data-v="'+v+'"]','aria-pressed'),'true')
   if(v!=='part'){
    await p.fill('#spread','100')
    a.equal(await p.innerText('#value'),'100%')
    await p.click('#reset');a.equal(await p.inputValue('#spread'),'0')
   }
  }
  await p.selectOption('#kit','VP-04')
  a.equal(await p.getAttribute('#cad','href'),'VP-04-Fit.step')
  a.match(await p.getAttribute('#report','href'),/SP-02.*VP-04.*SP24-C1/)
  a.match(await p.innerText('#gap'),/25\.8 mm/)
  await p.click('#next');a.equal(await p.isDisabled('#back'),true)
  await p.setViewportSize({width:360,height:780});await fit()
  await p.goto(pathToFileURL(resolve(__dirname,'../dist/pcb/carrier/index.html'))+'#kit=HG-02&step=4')
  a.equal(await p.isVisible('#error'),false)
  a.match(await p.innerText('#title'),/Seat the carrier/)
  await fit()
  a.deepEqual(errors,[]);a.deepEqual(posts,[])
  console.log('PASS carrier, 6 steps, 2 panels, 4 other views, clearances, mobile, links and offline')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
