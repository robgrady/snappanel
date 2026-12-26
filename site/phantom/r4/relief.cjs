// Convert only the project's vector instrument artwork into high-resolution height masks.
const fs=require('fs'),path=require('path'),{chromium}=require(process.env.PLAY||'playwright')
const modules=JSON.parse(fs.readFileSync(path.join(__dirname,'../r2/assemblies.json')))
const atlas=path.join(process.env.SITE,'dist/front/instruments')
;(async()=>{
 fs.mkdirSync('masks',{recursive:true})
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage()
 for(const m of modules)for(const [i,q] of m.controls.entries()){
  if(!['dial','window','screen','counter'].includes(q.t)||['FP-04','FP-62'].includes(m.key))continue
  const id=m.key+'-C'+String(i+1).padStart(2,'0')
  let file=[id+'-base',id,m.key+'-base',m.key].map(n=>path.join(atlas,n+'.svg')).find(f=>fs.existsSync(f))
  if(!file)throw Error('Missing '+id)
  let size=q.s==='CLOCK'?[47.625]:q.hole
  const w=Math.round(size[0]*14),h=Math.round((size[1]||size[0])*14)
  const svg=fs.readFileSync(file,'utf8').replace(/width="[^"]+" height="[^"]+"/,'width="'+w+'" height="'+h+'"')
  for(const [tag,graphic]of [[id,svg],...(q.s==='CLOCK'?[[id+'-full',fs.readFileSync(file.replace('-base.svg','.svg'),'utf8').replace(/width="[^"]+" height="[^"]+"/,'width="'+w+'" height="'+h+'"')]]:[])]){
  const mask=await p.evaluate(async([s,w,h])=>{
    const img=new Image()
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)
    await img.decode()
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    const ctx=c.getContext('2d')
    ctx.fillStyle='black';ctx.fillRect(0,0,w,h)
    ctx.drawImage(img,0,0,w,h)
    return c.toDataURL().split(',')[1]
  },[graphic,w,h])
  fs.writeFileSync('masks/'+tag+'.png',Buffer.from(mask,'base64'))
  }
  console.log(id,file.split('/').pop())
 }
 }finally{await browser.close()}
})()
