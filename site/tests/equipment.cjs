const {chromium}=require(process.env.PLAY||'playwright'),A=require('node:assert/strict')
const root=process.argv[2]||'http://127.0.0.1:18767/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const c=await b.newContext({permissions:['clipboard-read','clipboard-write'],viewport:{width:1490,height:1000},deviceScaleFactor:1.25})
 const err=[]
 async function tab(url){
   const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{err.push(e.message);console.log(e.message)})
   p.on('response',r=>{if(r.status()>=400)err.push(r.url())})
   const r=await p.goto(url,{timeout:35000});A(r.ok());await p.waitForFunction(()=>!!window.reviewState)
   return p
 }
 const url=root+'?rig=mts&gear=11u10#view=equipment'
 const p=await tab(url),get=p=>p.evaluate(()=>window.reviewState()),hit=()=>p.innerText('#gearStatus')
 const shot=async name=>{console.log(name,await hit());if(process.env.MEDIA)await p.locator('#stage').screenshot({path:process.env.MEDIA+'/'+name+'.png'})}
 const check=async()=>{
   await p.click('#share');const u=await p.evaluate(()=>navigator.clipboard.readText());let v=await tab(u)
   A.deepEqual(await get(v),await get(p));await v.close()
 }
 A.equal((await get(p)).gear,'11u10.230.230.0')
 A.equal(await p.inputValue('#deskType'),'u')
 A((await hit()).includes('rear mast'));A((await hit()).includes('damper support'))
 A((await hit()).includes('upright plate'));await shot('gear')
 if(process.env.MEDIA)await p.screenshot({path:process.env.MEDIA+'/gear-full.png',fullPage:true})
 await check()
 await p.click('[data-layer=compare]');await shot('compare')
 await p.click('#gearSeat');await shot('naked');await check()
 await p.click('#gearSeat');await p.click('[data-layer=cockpit]');await shot('gearCockpit')
 await p.click('[data-layer=stock]');await p.selectOption('#deskType','b');await p.click('#screenKit')
 await p.locator('#travelDesk').fill('120');await shot('big');await check()
 await p.click('#gearClear');A.equal((await get(p)).gear,'00n00.230.230.0');A(await p.isDisabled('#screenKit'))
 await p.click('#monitorKit');A.equal(await p.inputValue('#deskType'),'u')
 await p.selectOption('#deskType','n');A(!(await p.isChecked('#monitorKit')))
 await p.click('#hotL');await p.locator('#mmL').fill('310');A((await hit()).includes('No adapter overlap'))
 await p.click('#hotR');A((await hit()).includes('Right'));A(!(await hit()).includes('Left'))
 await p.selectOption('#deskType','s');await p.click('#monitorKit')
 await p.click('#gearStore')
 const state=(await get(p)).gear;let q=await tab(root+'?rig=mts#view=equipment')
 A.equal((await get(q)).gear,state);await q.close()
 await p.selectOption('#aircraft','f16')
 A.equal((await get(p)).gear,state)
 await p.fill('#planName','My desk');await p.click('#savePlan');await p.click('[data-v=equipment]');await p.click('#gearClear')
 await p.click('[data-v=arrange]');await p.click('#usePlan');A.equal((await get(p)).gear,state)
 await p.click('[data-v=equipment]');await check()
 await p.setViewportSize({width:390,height:840});A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.click('[data-rig=simfab]');A(await p.isHidden('#equipment'));A(await p.isHidden('[data-v=equipment]'))
 A.deepEqual(err,[]);console.log('PASS equipment configuration, individual sides, attachment comparison, desking, monitor dependencies, share, profile, mobile')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
