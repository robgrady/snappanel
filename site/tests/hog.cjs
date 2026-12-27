const {chromium}=require(process.env.PLAY||'playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1100,height:1200}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.pressed=[]
  Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Simulated 32',index:0,buttons:Array.from({length:32},(_,i)=>({pressed:window.pressed.includes(i+1)}))}]})
 })
 p.setDefaultTimeout(7000);await p.goto(process.argv[2]||'http://127.0.0.1:19321/hog/')
 const press=(...buttons)=>p.evaluate(async b=>{window.pressed=b;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},buttons)
 for(const [k,n]of Object.entries({A4:67,A3:35,X1:32,X5:32})){
   await p.selectOption('#module','pilot-HG-'+k)
   await p.click('#probe summary')
   await p.waitForFunction(()=>document.getElementById('result').textContent.startsWith('0 / '))
   await press(1);await press(1,2);await press(1);await press()
   assert((await p.locator('#result').textContent()).startsWith('0 / '))
   for(let j=0;j<n;j+=32){
    await p.selectOption('#bank',{index:j/32})
    await press()
    for(let i=1;i<=Math.min(32,n-j);i++){await press(i);await press()}
   }
   assert((await p.locator('#result').textContent()).includes(n+' overall'))
   const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#log').click()])
   const csv=fs.readFileSync(await download.path(),'utf8')
   assert.equal(csv.match(/Observed/g).length,n)
   console.log(k,n)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
