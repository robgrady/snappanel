import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from 'node:fs'
import {buildSync} from 'esbuild'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {codes,guide,ports} from './guide.mjs'
import assert from 'node:assert/strict'
const read=p=>readFileSync(p,'utf8'),b64=p=>readFileSync(p).toString('base64')
const json=p=>JSON.parse(read(p))
const safe=o=>JSON.stringify(o).replaceAll('<','\\u003c')
export function inputs(code){
 const hg=code===codes[1],folder=hg?'pilot/HG':'modules',path='dist/'+folder+'/',hw='dist/hardware/'
 const kit=json(path+(hg?'side.json':'panels.json')).find(k=>k.code===code)
 const steps=guide(kit)
 assert.equal(kit.rows,12)
 const model=json(hw+'model.json').filter(([k,n])=> k!=='face'&&(k!=='samples'||n==='SP-Stud-Check')&&(!['A6','D8-A','D8-B'].includes(k)||ports[code][k]&&/^(Panel_|Loom_)/.test(n)))
 const data={kit,model,knob:hg?b64(path+'Print/SP-D6.stl'):'',face:b64(path+'Print/'+code+'.stl'),single:hg?'':b64(hw+'06_WAGO_tray.stl')}
 const files={}
 function attach(k,rel,name=rel.split('/').pop(),raw){
  files[k]=[name,raw?Buffer.from(raw).toString('base64'):b64('dist/'+rel)]
 }
 attach('gauge','hardware/SP-Stud-Check.3mf')
 attach('plate',folder+'/Plates/'+code+'-Kit.3mf')
 attach('tray','hardware/'+(hg?'SP12-Tray':'06_WAGO_tray')+'.3mf')
 attach('coupon',folder+'/Print/SP-Fit.3mf')
 if(hg)attach('knob',folder+'/Print/SP-D6.3mf')
 attach('face',folder+'/Print/'+code+'.3mf')
 for(const n of ['6.7','6.9','7.1'])attach(n,'hardware/SP12-Wing'+(n==='6.9'?'':'-'+n+'mm')+'.3mf')
 for(const f of ['Parts','Wiring']){
  const rows=read(path+f+'.csv').trim().split(/\r?\n/).filter((s,i)=>!i||s.startsWith(code+','))
  assert.equal(rows.length,hg?(f==='Parts'?20:10):(f==='Parts'?11:5))
  attach(f,'',code+'-'+f+'.csv',rows.join('\r\n')+'\r\n')
 }
 const fingerprint=createHash('sha256').update(JSON.stringify([steps,ports[code],data,files])).update(['scene.js','render.js','manuals.mjs','references.mjs'].map(f=>read('bench/'+f)).join('')).digest('hex')
 return {data,steps,files,fingerprint}
}
export const bundle=entry=>buildSync({entryPoints:[entry],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
export function bench(){
 const dest='dist/build',src='bench/art'
 mkdirSync(dest,{recursive:true})
 execFileSync(process.env.PYTHON||'python3',['bench/printkit.py'],{stdio:'inherit'})
 const script=bundle('bench/app.js'),frame=read('bench/page.html').replace('@@STYLE@@',()=>read('bench/style.css')).replace('@@SCRIPT@@',()=>script)
 for(const code of codes){
  const {data,steps,files,fingerprint}=inputs(code)
  assert.equal(read(src+'/'+code+'.txt').trim(),fingerprint,code+' guide stale. Regenerate illustrations and PDF.')
  assert.equal(read(src+'/'+code+'-Paper.txt').trim(),fingerprint,code+' print guide stale. Regenerate the paper edition.')
  copyFileSync(src+'/'+code+'-Paper.pdf',dest+'/'+code+'-Paper.pdf')
  const pdf=code+'-Build.pdf',download=code+'-Build.html',thumbs=[]
  copyFileSync(src+'/'+pdf,dest+'/'+pdf)
  for(const s of steps)thumbs.push(b64(src+'/'+code+'-'+s.id+'.jpg'))
  const notices=['../LICENSE','../prototypes/R3.7/Source/Three-license.txt'].map(read).join('\n')
  const url=code===codes[0]?'index.html':'HG-02.html'
  for(const offline of [false,true]){
   const raw={data,thumbs,files,offline,
     paper:offline?b64(src+'/'+code+'-Paper.pdf'):'',
     pack:offline?b64(dest+'/'+code+'-Print.zip'):'',
     pdf:offline?b64(src+'/'+pdf):''}
   writeFileSync(dest+'/'+(offline?download:url),frame.replace('</head>',()=>'<\u0021--\n'+notices+'\n-->\n</head>').replace('@@CODE@@',code).replace('@@DATA@@',()=>safe(raw)))
  }
  console.log('Bench guide',code,steps.length,'steps')
 }
}
if(process.argv[1]?.endsWith('/bench/build.mjs'))bench()
