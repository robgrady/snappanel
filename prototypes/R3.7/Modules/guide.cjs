const {chromium}=require(process.env.PLAY||'playwright'),fs=require('fs')
const base=process.env.MOD||__dirname
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await b.newPage({viewport:{width:990,height:1150}})
 p.on('pageerror',e=>console.log(e.message))
 const html=fs.readFileSync(base+'/workshop.html','utf8').replace('@@PANELS@@',fs.readFileSync(base+'/panels.json','utf8')).replace('@@STATS@@',fs.readFileSync(base+'/slices.json','utf8'))
 fs.writeFileSync(base+'/.proof.html',html)
 await p.goto('file://'+base+'/.proof.html')
 await p.emulateMedia({media:'print'})
 const details=await p.evaluate(()=>[...document.querySelectorAll('article')].map((a,j)=>{
 const f=a.querySelector('footer'),g=f.previousElementSibling
 return [j+1,Math.round(f.getBoundingClientRect().top-g.getBoundingClientRect().bottom),a.scrollWidth-a.clientWidth]
 }))
 console.log('spacing',JSON.stringify(details))
 if(!await p.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0)))throw Error('image load')
 await p.pdf({path:base+'/Workshop.pdf',preferCSSPageSize:true,printBackground:true,tagged:true})
 fs.unlinkSync(base+'/.proof.html')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
