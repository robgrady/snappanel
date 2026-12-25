// Run from site/ after dist contains the extracted kits. Normal builds reuse the published PDFs.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {codes,ports} from './guide.mjs'
import {shopping,wiringNotes,limits,live} from './references.mjs'
import {inputs,bundle} from './build.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAY||'playwright')
const dir=mkdtempSync(join(process.env.TMPDIR||tmpdir(),'snap-paper-'))
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 for(const code of codes){
  const {data,steps,fingerprint}=inputs(code)
  const geo=JSON.parse(readFileSync('dist/hardware/geometry.json'))
  const p=await browser.newPage({viewport:{width:600,height:416}})
  await p.setContent('<style>*{margin:0}canvas{width:600px;height:416px}</style><canvas></canvas>')
  await p.addScriptTag({content:bundle('bench/paper-scene.js')})
  await p.evaluate(d=>window.prepare(d),data)
  for(const s of steps){
   const gray=await p.evaluate(step=>{
    window.draw(step)
    // Render the same CAD view on white stock with a high-contrast targeting ring.
    const out=document.createElement('canvas')
    out.width=600;out.height=416
    const ctx=out.getContext('2d')
    ctx.fillStyle='white';ctx.fillRect(0,0,600,416)
    ctx.filter='grayscale(100%) brightness(120%) contrast(90%)'
    ctx.drawImage(document.querySelector('canvas'),0,0,600,416)
    ctx.filter='none'
    if(step.pin){
     ctx.font='bold 17px Arial';ctx.fillStyle='#fff';ctx.fillRect(10,10,264,35)
     ctx.fillStyle='#111';ctx.fillText('WIRE SIDE    /    PIN 1  →',17,34)
    }
    const marker=document.querySelector('canvas').dataset.point
    if(marker){
     const [x,y]=marker.split(',').map(Number)
     for(const [col,w] of [['white',12],['black',6]]){
      ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,19,0,2*Math.PI);ctx.stroke()
     }
    }
    return out.toDataURL('image/png').split(',')[1]
   },s)
   writeFileSync(join(dir,s.id+'.png'),Buffer.from(gray,'base64'))
  }
  await p.close()
  const info={kit:data.kit,steps,ports:ports[code],shop:shopping(code),wiringNotes,limits,url:live(code,1).split('#')[0],slots:geo.slots}
  writeFileSync(join(dir,'guide.json'),JSON.stringify(info))
  execFileSync(process.env.PYTHON||'python3',['bench/paper.py',dir,'bench/art'],{stdio:'inherit'})
  writeFileSync('bench/art/'+code+'-Paper.txt',fingerprint+'\n')
 }
}finally{await browser.close();rmSync(dir,{recursive:true,force:true})}
