const {chromium}=require(process.env.PLAY),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1140,height:820}})
await p.goto('file://'+process.env.O+'/Components.html')
await p.addStyleTag({content:'#badge,#caption{visibility:hidden}'})
const panels=JSON.parse(fs.readFileSync('data.json'))
let html='<style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:10pt Arial;color:#172f32}section{padding:12mm;height:296mm;break-after:page}header,footer{display:flex;justify-content:space-between;letter-spacing:.4pt;font-size:9pt;color:#32635f}h1{margin:3mm 0 5mm;font-size:20pt}main{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}article{height:78mm;border-bottom:1px solid #849f9f}img{display:block;width:58mm;height:58mm;object-fit:contain;background:#d6e1e1}a{color:inherit;text-decoration:none}b{display:block;font-size:8pt;color:#146960;margin:2mm 0 1mm}footer{margin-top:4mm}</style>'
for(let i=0;i<49;i++){
 const d=panels[i]
 await p.selectOption('#pick',d.key)
 await p.waitForSelector('body[data-ready="'+d.key+'"]')
 await p.click('#front')
 const r=await p.locator('#scene').boundingBox(),s=Math.min(r.width,r.height)
 const pic=await p.screenshot({clip:d.w>d.h*1.1?r:{x:r.x+(r.width-s)/2,y:r.y+(r.height-s)/2,width:s,height:s},type:'jpeg',quality:93})
 if(i%9===0)html+='<section><header><strong>SNAPPANEL　 /　 F-4E WSO</strong><span>WORKSHOP W2　 /　 '+(i/9+1)+' OF 6</span></header><h1>Component review　'+d.key.slice(3)+' – '+panels[Math.min(i+8,48)].key.slice(3)+'</h1><main>'
 html+='<article><a href="https://robgrady.github.io/snappanel/front/wso/#'+d.key+'"><img src="data:image/jpeg;base64,'+pic.toString('base64')+'"><b>'+d.key+'　 '+d.w+' × '+(+d.h.toFixed(1))+' mm　 '+d.variant+'</b>'+d.name+'</a></article>'
 if(i%9===8||i===48)html+='</main><footer><span>Click a face for 3D inspection. Views scaled individually.</span><span>Fit study　 /　 Rear station</span></footer></section>'
}
const page=await b.newPage()
await page.setContent(html)
await page.pdf({path:process.env.O+'/WSO-Review.pdf',preferCSSPageSize:true,printBackground:true})
await page.setViewportSize({width:794,height:1120})
for(let j=0;j<6;j++)await page.locator('section').nth(j).screenshot({path:'proof'+j+'.png'})
}finally{await b.close()}
})()
