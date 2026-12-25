const {chromium}=require(process.env.PLAY),fs=require('fs')
const url=process.argv[2]||'file://'+encodeURI(process.env.O+'/Assembly.html')
const dir=process.env.SUB||'verify'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
try{
const p=await b.newPage({viewport:{width:1400,height:932}})
p.on('pageerror',err=>console.log('ERROR',err.message,err.stack?.slice(0,260)))
p.on('console',msg=>{if(msg.type()==='error')console.log('console',msg.text().slice(0,210))})
await p.goto(url+'#WS-01A')
await p.waitForFunction(()=>document.body.dataset.ready,null,{timeout:9000})
await p.screenshot({path:dir+'/home.png'})
const data=await p.evaluate(()=>JSON.parse(document.querySelector('#data').textContent).map(d=>[d.key,d.pads.length,d.refs.length]))
if(process.env.ALL){
 await p.addStyleTag({content:'#stage{width:760px!important;height:500px!important}#badge,#expand{display:none!important}'})
}
for(const [k,w,n] of data){
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(k))continue
 if(!process.env.ALL&&!process.env.ONLY&&!['FP-02','FP-04','FP-31','PH-comm','WS-01A','WS-07A','WS-command'].includes(k))continue
 const go=async(v,t='inspect')=>{
 await p.evaluate(hash=>location.hash=hash,'#'+k+'~'+t+'~'+v+'~-~-1~-1~Physical~'+(v==='explode'?85:0))
 await p.waitForFunction(([k,t,v])=>document.body.dataset.ready===k&&document.querySelector('[data-tab].on').dataset.tab===t&&document.querySelector('[data-view].on').dataset.view===v,[k,t,v],{timeout:6000})
 const s=await p.evaluate(()=>{
 const canvas=document.querySelector('canvas')
 return [document.querySelectorAll('button[data-ref]').length,document.querySelectorAll('button[data-pad]').length,canvas.toDataURL('image/png').split(',')[1]]
 })
 if(t==='inspect'&&s[0]!==n||t==='wiring'&&s[1]!==w)throw Error(k+' mismatched '+t)
 fs.writeFileSync(dir+'/'+k+'-'+(t==='wiring'?'wire':v)+'.png',Buffer.from(s[2],'base64'))
 }
 console.log(k)
 await go('front')
 await go('explode')
 await go('angle','wiring')
 await p.evaluate(()=>{document.querySelector('[data-pad]').click();document.querySelector('[data-tab=feedback]').click()})
 const a=await p.evaluate(()=>decodeURIComponent(document.querySelector('#send').href))
 if(!a.includes('J1.')||!a.includes(k))throw Error('Feedback '+k)
 await p.evaluate(()=>{document.querySelector('[data-tab=build]').click();document.querySelector('[data-option=Screen]')?.click();document.querySelector('[data-step="3"]').click()})
 if(await p.locator('[data-option=Screen]').count()&&!await p.locator('[data-option=Screen].on').count())throw Error(k)
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
