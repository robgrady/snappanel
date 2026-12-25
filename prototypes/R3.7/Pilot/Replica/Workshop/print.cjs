// Render the exact workshop sheets. The Pages build only needs the packaged PDFs.
const {chromium}=require(process.env.PLAY||'playwright'),fs=require('fs'),path=require('path')
const root=process.env.STAGE||'_stage'
const read=p=>fs.readFileSync(path.join(root,p),'utf8')
const list=JSON.parse(read('shared/Workshop.json'))
;(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME?{channel:process.env.CHROME}:{})})
 try{
 const page=await browser.newPage({viewport:{width:795,height:1122}})
 await page.emulateMedia({media:'print'})
 const css=fs.readFileSync('sheets.css','utf8')
 let checks=[]
 for(const m of list){
 const doc='<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>SnapPanel · '+m.family+' · '+m.title+'</title><style>'+css+'</style><body>'+read('web/'+m.key+'.html')+'</body></html>'
 await page.setContent(doc)
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
 const sizes=await page.evaluate(()=>[...document.querySelectorAll('.sheet')].map((el,i)=>[i+1,el.dataset.section,Math.floor(el.querySelector('footer').getBoundingClientRect().top-el.querySelector('.content').getBoundingClientRect().bottom),el.scrollWidth-el.clientWidth]))
 if(sizes.length!==m.pages) throw Error('page mismatch')
 checks.push(...sizes.map(t=>[m.key,...t]))
 if(!process.env.PREFLIGHT)await page.pdf({path:path.join(root,'modules',m.key,'Guide.pdf'),preferCSSPageSize:true,printBackground:true,tagged:false})
 }
 console.log('Minimum clearances in CSS pixels',checks.sort((a,b)=>a[3]-b[3]).slice(0,5))
 const bad=checks.filter(a=>a[3]<6||a[4]>0)
 if(bad.length){console.log('FIX',JSON.stringify(bad));process.exitCode=1}
 else if(!process.env.PREFLIGHT){
  for(const m of list)fs.writeFileSync(path.join(root,'web',m.key+'.sha256'),require('crypto').createHash('sha256').update(read('web/'+m.key+'.html')+css).digest('hex'))
 }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
