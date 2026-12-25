const {chromium}=require(process.env.PLAY),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
let p=await b.newPage()
for(const k of Object.keys(require('./boards.json')))for(const side of ['top','bottom']){
const id=k+side
const data=await p.evaluate(async src=>{
 const im=new Image();im.src=src;await im.decode()
 const c=document.createElement('canvas');c.width=1360;c.height=1360*im.height/im.width
 c.getContext('2d').drawImage(im,0,0,c.width,c.height)
 return c.toDataURL().split(',')[1]
},'data:image/svg+xml;base64,'+fs.readFileSync(id+'.svg').toString('base64'))
fs.writeFileSync(id+'.png',Buffer.from(data,'base64'))
}
}finally{await b.close()}
})()
