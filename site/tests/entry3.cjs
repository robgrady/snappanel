const {chromium}=require('playwright'),a=require('assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1340,height:900}})
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text())})
 p.setDefaultTimeout(12000)
 await p.goto((process.argv[2]||'http://127.0.0.1:19321/')+'entry3/')
 await p.waitForFunction(()=>document.querySelector('#detail').innerText.includes('0°'))
 await p.screenshot({path:'rig.png'})
 await p.click('[data-view=trays]')
 await p.screenshot({path:'trays.png'})
 await p.click('#play')
 await p.waitForFunction(()=>document.querySelector('[data-view=entry]').getAttribute('aria-pressed')==='true'&&document.querySelector('#detail').innerText.includes('Lift 0°')===false)
 await p.click('[data-stop="0"]')
 await p.uncheck('#openTrays')
 for(const rig of ['mts','sf']){
  await p.click('[data-rig='+rig+']')
  for(const s of ['R','L','both']){
   await p.click('[data-side='+s+']')
   for (const [n,x,y] of [[0,0,0],[385,90,0],[660,90,90],[1000,90,90]]){
    await p.click('[data-stop="'+n+'"]')
    a((await p.innerText('#detail')).includes('Lift '+x+'° · Swing '+y+'°'))
    if(n===660&&s==='R')await p.screenshot({path:'parked-'+rig+'.png'})
   }
  }
 }
 for(const view of ['side','top','frame','pivot','entry']){
    await p.click('[data-view='+view+']');await p.screenshot({path:view+'.png'})
 }
 await p.click('#info');await p.waitForSelector('#notes[open]')
 await p.pdf({path:'card.pdf',format:'Letter',margin:{top:'0.5in',left:'0.5in',right:'0.5in',bottom:'0.5in'}})
 await p.keyboard.press('Escape')
 await p.setViewportSize({width:390,height:820})
 a(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await p.screenshot({path:'mobile.png',fullPage:true})
 a.deepEqual(errors,[])
 console.log('PASS 16 payloads, cover switch, MTS and SimFab, 3 side selections, 4 phases, design notes, mobile width')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
