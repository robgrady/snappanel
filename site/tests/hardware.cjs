const {chromium}=require(process.env.PLAY||'playwright'),A=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1500,height:1020},deviceScaleFactor:1.35})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto(process.argv[2]||'file://'+process.cwd()+'/build/index.html')
 await p.waitForSelector('[data-mode=loaded][aria-pressed=true]')
 await p.screenshot({path:'workshop.png'})
 for(const m of ['loaded','bed','top','stack','wing','gauge']){
  await p.click('[data-mode='+m+']')
  await p.evaluate(()=>document.querySelector('#reset').style.visibility='hidden')
  await p.locator('canvas').screenshot({path:m+'.png'})
 }
 await p.click('[data-mode=loaded]')
 await p.uncheck('#extra'); A.match(await p.innerText('#total'),/10 ties/)
 await p.uncheck('#analog'); A.match(await p.innerText('#total'),/7 ties/)
 await p.fill('#rise','100')
 await p.selectOption('#rows','10');await p.selectOption('#bore','7.1')
 A.equal(await p.getAttribute('#mf','href'),'SP10-Wing-7.1mm.3mf')
 await p.click('[data-mode=wing]')
 for(const rows of ['8','10','12'])for(const bore of ['6.7','6.9','7.1']){
  await p.selectOption('#rows',rows);await p.selectOption('#bore',bore)
  A.equal(await p.innerText('#title'),rows+' rows · '+bore+' mm bore')
  const name='SP'+rows+'-Wing'+(bore==='6.9'?'':'-'+bore+'mm')
  A.equal(await p.getAttribute('#mf','href'),name+'.3mf')
  A(await p.evaluate(n=>JSON.parse(document.getElementById('raw').textContent).some(([g,v])=>g==='samples'&&v===n),name))
 }
 await p.click('[data-mode=short]')
 A.equal(await p.innerText('#title'),'Two short bays')
 A(await p.isHidden('#analog'))
 A(await p.isHidden('#extra'))
 A.equal(await p.evaluate(()=>JSON.parse(document.getElementById('raw').textContent).filter(([g])=>g==='short').length),2)
 await p.fill('#rise','100')
 A.match(await p.innerText('#total'),/4.2 mm nominal gap/)
 await p.setViewportSize({width:375,height:812})
 A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 console.log('checks',errors)
 A.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
