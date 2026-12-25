const {chromium}=require(process.env.PLAY),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1140,height:820}})
await p.goto('file://'+process.env.O+'/Components.html')
await p.addStyleTag({content:'#badge,#caption{visibility:hidden}'})
fs.mkdirSync('photos',{recursive:true})
const panels=JSON.parse(fs.readFileSync('data.json'))
for(let i=0;i<49;i++){
 const d=panels[i]
 await p.selectOption('#pick',d.key)
 await p.waitForSelector('body[data-ready="'+d.key+'"]')
 await p.click('#apart')
 await p.locator('#scene').screenshot({path:'photos/'+d.key+'.jpg',quality:92})
}
}finally{await b.close()}
})()
