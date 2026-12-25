const {chromium}=require(process.env.PLAY||'playwright'),a=require('node:assert/strict')
const {readFileSync}=require('node:fs'),path=require('node:path')
const root=process.argv[2]||'http://127.0.0.1:18797/'
const dist=path.resolve(__dirname,'../dist')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[],p=await b.newPage({reducedMotion:'reduce',viewport:{width:1300,height:820},acceptDownloads:true})
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!['GET','OPTIONS'].includes(r.method()))errors.push(r.method())})
 for(const [code,total,detail,part] of [['VP-04',44,'','modules'],['HG-02',83,'HG-02.html','pilot/HG']]){
  const url=root+'build/'+detail
  await p.goto(url,{timeout:70000})
  await p.waitForSelector('#title:not(:empty)')
  a.equal(await p.inputValue('#kits'),code)
  a(await p.isVisible('#model'))
  a.equal(await p.locator('#next').innerText().then(s=>s.startsWith('Next')),true)
  const pages=await p.evaluate(async total=>{
   const titles=[]
   for(let i=1;i<=total;i++){
    if(i>1){
     await new Promise(resolve=>{
      window.addEventListener('hashchange',resolve,{once:true})
      document.querySelector('#next').click()
     })
    }
    const el=n=>document.getElementById(n)
    if(el('number').textContent!=='Step '+String(i).padStart(2,'0')+' / '+total||!el('title').textContent||!el('check').textContent)throw Error('step '+i)
    if(!el('pdf').href.endsWith('#page='+(2+Math.ceil(i/4))))throw Error('page '+i)
    await el('picture').decode()
    if(!el('picture').naturalWidth||document.documentElement.scrollWidth>innerWidth+1)throw Error('bad layout '+i)
    titles.push(el('title').textContent)
   }
   return titles
  },total)
  a.equal(pages.length,total)
  await p.click('#list');a.equal(await p.locator('.jump').count(),total)
  await p.click('[data-go="8"]');await p.waitForSelector('#title:has-text("front left")')
  await p.click('#play');await p.waitForFunction(()=>+document.getElementById('slide').value>0)
  await p.click('#end');a.equal(await p.inputValue('#slide'),'100')
  await p.click('#ghost');a.equal(await p.getAttribute('#ghost','aria-pressed'),'true')
  await p.click('#whole');await p.click('#zoom');await p.click('#plus')
  await p.click('#sheet');a.equal(await p.locator('.instruction.focus h3').innerText(),pages[7])
  await p.keyboard.press('Escape')
  await p.click('#parts')
  const file=code+'-Kit.3mf'
  const [dl]=await Promise.all([p.waitForEvent('download'),p.click('a[download="'+file+'"]')])
  a.deepEqual(readFileSync(await dl.path()),readFileSync(path.join(dist,part,'Plates',file)))
  await p.click('#close')
  await p.setViewportSize({width:375,height:780})
  const pin=code==='VP-04'?17:25
  await p.goto(url+'#s'+pin,{timeout:70000})
  await p.waitForSelector('#pinbar .hot')
  a.equal(await p.locator('#pinbar span:last-child').textContent(),'1')
  await p.click('#pins');a.equal(await p.locator('.marked td:first-child').innerText(),'1')
  await p.click('#close')
  a(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
  const r=await p.getAttribute('#report','href')
  a(r.endsWith('build='+code+'&step='+pin))
  if(root.startsWith('http://127')){
   await p.goto(root+'roadmap/'+r.slice(r.indexOf('#')))
   await p.waitForSelector('#formBox[open]')
   a.equal(await p.inputValue('#stage'),'Inputs')
   a(await p.isChecked('#include'))
   a.equal(await p.inputValue('#setup'),'')
   await p.selectOption('#rig','Bench only')
   await p.fill('#revision','B');await p.fill('#expected','dry check')
   await p.fill('#observed','check');await p.fill('#setup','test local')
   await p.check('input[value="Works"]');await p.click('#report [type=submit]')
   a((await p.innerText('#preview')).includes('/snappanel/build/'+detail+'#s'+pin))
  }
  await p.setViewportSize({width:1300,height:820})
  console.log('PASS',code,total,'steps, illustrations, pages, play, parts, pins, mobile and report link')
 }
 await p.context().setOffline(true)
 for(const code of ['VP-04','HG-02']){
  const file=require('node:url').pathToFileURL(path.join(dist,'build',code+'-Build.html')).href
  await p.goto(file+'#s8')
  await p.waitForSelector('#title:has-text("front left")')
  a(await p.isVisible('#model'))
  const eq=await p.evaluate(async()=> (await (await fetch(document.querySelector('#pdf').href)).blob()).size)
  a.equal(eq,readFileSync(path.join(dist,'build',code+'-Build.pdf')).length)
  await p.click('#next');await p.waitForFunction(()=>location.hash==='#s9')
 }
 a.deepEqual(errors,[])
 console.log('PASS offline PDFs, offline navigation, no exceptions or posts')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
