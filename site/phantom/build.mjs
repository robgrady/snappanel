import {deflateSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {printShop} from './r4/build.mjs'
import {workshop} from './r2/build.mjs'
import {book} from './book.mjs'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {svg} from '../replica/draw.mjs'
import {buildSync} from 'esbuild'

// Keep the offline page and the published page byte-identical.
export function phantom(){
  const read=p=>readFileSync(p,'utf8')
  const base='../prototypes/R3.7/'
  const adi=buildSync({entryPoints:['phantom/adi/app.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
  mkdirSync('dist/front/adi',{recursive:true})
  writeFileSync('dist/front/adi/index.html',read('phantom/adi/index.html')
    .replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt'))
    .replace('@@JS@@',()=>adi.replaceAll('</script','<\\/script')))
  const inventory=JSON.parse(read(base+'SnapPanel-R37-Cockpit.html').match(/id=inventory>(.*?)<\/script>/s)[1])
  const data=JSON.parse(execFileSync(process.env.PYTHON||'python3',['-B','entry/floor.py'],{encoding:'utf8'}))
  data.fp=JSON.parse(read(base+'Front-Panel/PH-03/catalog.json'))
  data.deck=JSON.parse(read(base+'Front-Panel/PH-Deck/deck.json'))
  data.rearKit=JSON.parse(read(base+'Front-Panel/PH-WSO/W2/catalog.json'))
  book(data)
  const modules=[...data.fp,...JSON.parse(read(base+'Pilot/Replica/data.json')).filter(p=>p.air==='PH'&&p.rows),...data.rearKit.panels]
  if(new Set(modules.map(p=>p.key)).size!==135)throw Error('Review inventory')
  const op=JSON.parse(read('phantom/open/catalog.json'))
  for(const p of modules)p.upstream=op.filter(q=>q.related.some(t=>t===p.key||t.startsWith(p.key+'-C'))).map(({key,name})=>({key,name}))
  workshop(modules)
  printShop(modules)
  const source=read('phantom/r2/assemblies.json')
  const token=createHash('sha256').update(source).digest('hex').slice(0,12)
  const file='models-'+token+'.js'
  writeFileSync('dist/front/'+file,'globalThis.SnapPanelF4='+source.trim()+';')
  const template=(name,prefix='../')=>read('phantom/'+name+'.html')
    .replace('<script','<script src="'+prefix+file+'"></script><script')
  const documents=JSON.parse(read('phantom/open/files.json')).filter(x=>/\.pdf$/i.test(x.path))
  for(const p of modules){
    const chosen=p.dial==='FLOW'?'6599C':p.dial==='RPM'||p.key==='WS-03B'?'25623B':p.key.startsWith('PH-')?'25212C':p.dial?'33585B':null
    p.documents=documents.filter(d=>chosen&&d.path.includes(chosen)).map(d=>({label:'OpenPhantom · '+d.path.split('/').pop(),url:d.url}))
  }
  if(op.map(q=>q.rows?.length||q.board.length).join(',')!=='24,11,177,212,877,2,2,2,2')throw Error('Incomplete OpenPhantom review')
  const review=buildSync({entryPoints:['phantom/review.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
  mkdirSync('dist/front/review',{recursive:true})
  writeFileSync('dist/front/review/index.html',template('review')
    .replace('@@DATA@@',()=>JSON.stringify(modules).replaceAll('<','\\u003c'))
    .replace('@@JS@@',()=>review.replaceAll('</script','<\\/script'))
    .replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt')))
  mkdirSync('dist/front/openphantom',{recursive:true})
  writeFileSync('dist/front/openphantom/index.html',read('phantom/review.html')
    .replace('@@DATA@@',()=>JSON.stringify(op).replaceAll('<','\\u003c'))
    .replace('@@JS@@',()=>review.replaceAll('</script','<\\/script'))
    .replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read('phantom/open/LICENSE')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt')))
  copyFileSync('phantom/open/files.json','dist/front/openphantom/files.json')
  data.wso=JSON.parse(read(base+'Front-Panel/PH-WSO/rear.json'))
  for(const [i,[name,x,y,w,h]] of data.wso.entries()){
    for(const [,l,t,a,b] of data.wso.slice(0,i)){
      if(x<l+a&&x+w>l&&y>t-b&&y-h<t)throw Error('WSO overlap '+name)
    }
  }
  data.faces={}
  for(const p of JSON.parse(read(base+'Pilot/Replica/data.json')).filter(p=>p.air==='PH'&&!p.rows)){
    data.faces[p.key.slice(3)]={w:p.w,h:p.h,controls:p.controls,img:Buffer.from(svg(p).replace(/(width|height)="([\d.]+)mm"/g,(_,k,n)=>k+'="'+Math.round(n*6)+'"')).toString('base64')}
  }
  const seen=new Set(['bow','index'])
  for(const [name,l,t,w,h,z,plates] of data.deck){
    const boxes=[]
    for(const [id,x,y,crop=0] of plates){
      const p=data.faces[id],r=x+p.w,b=y-p.h+crop
      if(seen.has(id)||x<l||r>l+w||y>t||b<t-h||boxes.some(([a,d,e,f])=>a<r&&e>x&&d>b&&f<y))throw Error(name+' / '+id)
      seen.add(id);boxes.push([x,y,r,b])
    }
  }
  if(seen.size!==Object.keys(data.faces).length)throw Error('Incomplete deck')
  data.mesh={}
  for(const {b} of data.items) if(Number.isInteger(b)){
    const [d,v,t]=inventory[b]
    data.mesh[b]=[d.scale||32,v,t]
  }
  const bench=buildSync({entryPoints:['phantom/bench.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
  mkdirSync('dist/front/components',{recursive:true})
  writeFileSync('dist/front/components/index.html',template('bench')
    .replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt'))
    .replace('@@APP@@',()=>bench.replaceAll('</script','<\\/script')))
  const rearBench=buildSync({entryPoints:['phantom/rearBench.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
  mkdirSync('dist/front/wso',{recursive:true})
  writeFileSync('dist/front/wso/index.html',template('rearBench')
    .replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt'))
    .replace('@@APP@@',()=>rearBench.replaceAll('</script','<\\/script')))
  const js=buildSync({entryPoints:['phantom/app.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
  const page=template('view').replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt'))
    .replace('@@DATA@@',()=>deflateSync(JSON.stringify(data),{level:9}).toString('base64'))
    .replace('@@APP@@',()=>js.replaceAll('</script','<\\/script'))
  mkdirSync('dist/front/phantom',{recursive:true})
  writeFileSync('dist/front/phantom/index.html',page)
  data.docks=JSON.parse(read(base+'Front-Panel/Tandem/dock.json'))
  const combined=buildSync({entryPoints:['tandem/app.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
  mkdirSync('dist/tandem',{recursive:true})
  writeFileSync('dist/tandem/index.html',template('../tandem/view','../front/')
    .replace('@@LICENSE@@',()=>read(base+'Source/Three-license.txt')+'\n'+read(base+'Front-Panel/PH-X2/fflate-LICENSE.txt'))
    .replace('@@DATA@@',()=>deflateSync(JSON.stringify(data),{level:9}).toString('base64'))
    .replace('@@APP@@',()=>combined.replaceAll('</script','<\\/script')))
}
