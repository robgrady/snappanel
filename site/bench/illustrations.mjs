// Run after a build has populated dist/hardware, dist/modules and dist/pilot.
import {createRequire} from 'node:module'
import {mkdirSync,writeFileSync} from 'node:fs'
import {codes} from './guide.mjs'
import {inputs,bundle} from './build.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAY||'playwright')
const dir='bench/art/'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 for(const code of codes){
  const {steps,data,fingerprint}=inputs(code)
  const p=await browser.newPage({viewport:{width:600,height:416}})
  p.on('pageerror',e=>console.error(e))
  await p.setContent('<style>*{margin:0}canvas{width:600px;height:416px}</style><canvas></canvas>')
  await p.addScriptTag({content:bundle('bench/render.js')})
  await p.evaluate(d=>window.prepare(d),data)
  for(const s of steps){
   const jpg=await p.evaluate(s=>window.capture(s),s)
   writeFileSync(dir+code+'-'+s.id+'.jpg',Buffer.from(jpg,'base64'))
  }
  await p.close()
  writeFileSync(dir+code+'.txt',fingerprint+'\n')
  console.log(code,steps.length)
 }
}finally{await browser.close()}
