// Compose a 1:1 cut-apart sheet with the same original inks used in the 3D viewer.
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require(process.env.PLAY||'playwright')
const js=require('esbuild').buildSync({entryPoints:[path.join(__dirname,'paint.js')],bundle:true,write:false,format:'iife',globalName:'paintKit'}).outputFiles[0].text
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage()
 await page.addScriptTag({content:js})
 fs.mkdirSync('ink',{recursive:true})
 for(const [k,p] of Object.entries(JSON.parse(fs.readFileSync('items.json','utf8')))){
  if(['vdi','hsd'].includes(k))continue
  const sheet=await page.evaluate(p=>{
   const {brush,dial,scope,legends,inset}=paintKit
   const cv=document.createElement('canvas'),w=p.w,h=p.h
   cv.width=Math.ceil(w*12);cv.height=Math.ceil(h*12)
   const c=cv.getContext('2d');c.scale(cv.width/w,cv.height/h)
   const {rect,circle,text,line}=brush(c)
   c.beginPath();for(const [x,y] of p.perimeter)c.lineTo(x,y);c.closePath()
   c.fillStyle='#262d32';c.fill()
   legends(c,p)
   for(const [x,y]of p.fix)circle(x,y,1.75,'white')
   for(const a of p.controls){
    const {x,y,w,h,t,s,hole}=a
    c.save();c.translate(x,y)
    if(t==='dial'){
      const d=hole[0]-4.95
      circle(0,0,d/2,'#0b1218');c.clip();c.translate(-d/2,-d/2);dial(c,s,d)
      if(!['TID','ATT','TOTAL','RWR'].includes(s))circle(d/2,d/2,1.35,'white')
    }else if(hole.length===2){
      const [u,v]=hole.map(q=>q-(['gear','handle','brake','rocker','stripe','wheel','digit','trim'].includes(t)?1.9:1.05))
      c.translate(-u/2,-v/2);c.beginPath();c.rect(0,0,u,v);c.clip();inset(c,a,u,v)
    }else if(['key','push','light','redcap','lamp','dark','command'].includes(t)&&s){
      const a=s.split('|'),d=(h-1)/a.length
      rect(-w/2+.5,-h/2+.5,w-1,h-1,'#10181b');a.forEach((r,i)=>text(0,-h/2+.5+(i+.5)*d,r,Math.min(4.6,d*.6),w*.86))
    }else circle(0,0,hole[0]/2,'white')
    c.restore()
   }
   return cv.toDataURL().split(',')[1]
  },p)
  fs.writeFileSync('ink/'+k+'.png',Buffer.from(sheet,'base64'))
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
