const {chromium}=require(process.env.PLAY||'playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:18784/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:1360,height:880}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   p.setDefaultTimeout(35000)
   await p.goto(base+'aircraft/#f14bu/vdi')
   await p.waitForSelector('#model[data-id="vdi"]')
   assert.equal(await p.getByRole('link',{name:'D1 guide'}).getAttribute('href'),'../vdi/Guide.pdf')
   await p.click('#angles [data-mode=explode]')
   await p.getByRole('link',{name:'Interactive VDI'}).click()
   await p.waitForSelector('body[data-ready=yes]')
   const canvas=p.locator('#view')
   const snap=()=>canvas.screenshot()
   const initial=await snap()
   for(const mode of ['test','off','flight']){
     await p.click('[data-mode='+mode+']')
     if(mode!=='flight')assert(!(await snap()).equals(initial),mode)
   }
   await p.click('[data-key="1"]')
   assert.equal(await p.innerText('[data-key="1"]'),'PREP OFF')
   await p.click('#clear')
   const bb=await canvas.boundingBox()
   const u=Math.min(bb.width/206,bb.height/157)/1.074
   const port=(x,y)=>p.mouse.click(bb.x+bb.width/2+u*(x-103),bb.y+bb.height/2+u*(y-78.5))
   await port(187,66)
   assert.equal(await p.innerText('[data-key="0"]'),'COOL OFF')
   await port(15.5,106)
   assert.equal(await p.inputValue('#hud'),'86')
   for(const position of ['rear','angle','explode']){
     await p.click('[data-camera='+position+']')
     assert(!(await snap()).equals(initial),position)
   }
   for(const group of ['carrier','visor','rotaries','display','keys','lights','board']){
     await p.selectOption('#focus',group)
     assert((await snap()).length>13000,group)
   }
   await p.click('#clear')
   for(const width of [1440,920,390,320]){
     await p.setViewportSize({width,height:850})
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' overflow')
   }
   const [down]=await Promise.all([p.waitForEvent('download'),p.click('#kit')])
   assert.equal(down.suggestedFilename(),'VDI-D1.zip')
   assert.equal(await down.failure(),null)
   console.log('D1 viewer, controls, lamp test, 7 groups, mobile and download passed')
   await p.setViewportSize({width:1370,height:850})
   await p.goto(base+'planner/#vdi')
   await p.waitForSelector('#inspect')
   await p.click('#inspect')
   await p.waitForSelector('#stage[data-build="D1"] canvas')
   await p.click('[data-view=flat]')
   assert(await p.locator('#stage img').evaluate(async img=>{await img.decode();return img.naturalWidth>0}))
   await p.click('[data-view=cuts]')
   assert((await p.getAttribute('#stage a','href')).endsWith('vdi/Template.pdf'))
   assert.deepEqual(errors,[])
   console.log('D1 planner model, face and cut template passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
