import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'

export function buildEntry3(dest='dist/entry3') {
  const read=p=>readFileSync(p,'utf8')
  const model=execFileSync(process.env.PYTHON||'python3',['-B','entry3/model.py'],
    {encoding:'utf8',maxBuffer:32*1024*1024})
  const {items,hinge}=JSON.parse(model)
  assert.deepEqual(hinge,[550,-214,6])
  for(const [name,count] of Object.entries({Carrier:16,Supports:16,Bar_seat:64,
    Panel_231_608:28,Panel_231_606:12,Trunk:2,Rail_wall:4,Main_beam:2})) {
    assert.equal(items.filter(i=>i.n===name).length,count,name)
  }
  const js=buildSync({entryPoints:['entry3/app.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
  const page=read('entry3/view.html')
    .replace('@@LICENSE@@',()=>read('../prototypes/R3.7/Source/Three-license.txt'))
    .replace('@@DATA@@',()=>model.replaceAll('<','\\u003c'))
    .replace('@@APP@@',()=>js.replaceAll('</script','<\\/script'))
  mkdirSync(dest,{recursive:true})
  writeFileSync(dest+'/index.html',page)
}
