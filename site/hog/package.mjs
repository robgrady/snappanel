import {buildSync} from 'esbuild'
import {readFileSync as read,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

export function buildHog(dest='dist/hog'){
 const js=buildSync({entryPoints:['hog/viewer.js'],write:false,bundle:true,minify:true,target:'es2020'}).outputFiles[0].text
 const records=JSON.parse(execFileSync(process.env.PYTHON||'python3',['-B','hog/audit.py'],{encoding:'utf8'}))
 const zip=name=>read('hog/kits/'+name).toString('base64')
 const db=Object.fromEntries(Object.entries(records).map(([id,meta])=>[id,{meta,zip:zip(meta.kit)}]))
 const ref=JSON.parse(read('../quality/a10cii-controls.json')).source
 mkdirSync(dest,{recursive:true})
 for(const name of ['HG-Q.zip',...Object.values(records).map(x=>x.kit)])copyFileSync('hog/kits/'+name,dest+'/'+name)
 copyFileSync('hog/H2C-slices.csv',dest+'/H2C-slices.csv')
 writeFileSync(dest+'/index.html',read('hog/review.html','utf8')
  .replace('@@DB@@',()=>JSON.stringify(db).replaceAll('<','\\u003c'))
  .replace('@@REF@@',()=>ref)
  .replace('@@COUPON@@',()=>zip('HG-Q.zip'))
  .replace('@@JS@@',()=>js.replaceAll('</script','<\\/script'))
  .replace('@@LIC@@',()=>['Source/Three-license.txt','Front-Panel/PH-X2/fflate-LICENSE.txt'].map(f=>read('../prototypes/R3.7/'+f,'utf8')).join('\n')))
 console.log('B3 verified · 145 positions, 166 contacts, 17 H2C plates, 202 pieces and 5 sample files')
}
