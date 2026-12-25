import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {base,codes} from './guide.mjs'
import {inputs} from './build.mjs'
import {pad,live,shopping,pinChart,sources,wiringNotes,limits,row} from './references.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAY||'playwright')
const dir='bench/art/'
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 for(const code of codes){
  const {steps,data}=inputs(code)
  let doc=`<!doctype html><meta charset="utf-8"><style>
  @page{size:letter;margin:0}*{box-sizing:border-box}
  body{margin:0;font:15px/1.32 Arial,sans-serif;color:#133235;-webkit-print-color-adjust:exact}
  article{width:816px;height:1056px;padding:40px 46px 32px;position:relative;break-after:page}
  article:last-child{break-after:auto}header,footer,.split{display:flex;align-items:center;justify-content:space-between}
  header,footer,.num{font-weight:700;color:#006852;font-size:12px;text-transform:uppercase;letter-spacing:.075em}
  header{border-bottom:3px solid #0b675d;padding-bottom:11px}footer{position:absolute;bottom:32px;left:46px;right:46px;border-top:1px solid #96afac;padding-top:12px}
  a{color:#006855;text-decoration:underline;text-underline-offset:2px}h1,h2,h3,p{margin:0}
  h1{font-size:29px;letter-spacing:-.85px;margin:14px 0}h2{font-size:20px;letter-spacing:-.45px;margin:4px 0 3px}
  .item{border-top:1px solid #b8c9c7;height:210px;display:flex;align-items:center;gap:20px}
  .item img{width:238px;border-radius:8px}.item span{font-size:14px;color:#805017}
  .item b{font-size:14px;color:#8c481b}.item p{margin-top:6px}.check{color:#28544e}
  aside{background:#e6f3ef;padding:13px 16px;border-radius:6px;margin:10px 0;font-size:14px}
  .intro img{width:220px;border-radius:8px}.intro{gap:20px;margin-bottom:12px}
  .line{display:grid;grid-template-columns:120px 1fr;border-top:1px solid #cad7d7;padding:7px 0;font-size:14.5px}.line b{color:#146057}
  .pins{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:15px 0}
  h3{font-size:15px;color:white;background:#1b5557;padding:5px 9px}
  table{width:100%;border-collapse:collapse;text-align:left;font-size:14px}
  td,th{padding:3px 8px;border-bottom:1px solid #b9cdcc}.empty{color:#627574;background:#f1f5f5}
  .notes p{margin:8px 0}.links{font-size:13px}.record{margin:20px 0 0;border-top:2px solid #146057;padding-top:12px}.record p{margin-top:10px;padding-bottom:16px;border-bottom:1px solid #b7cbca}
  </style>`
  const count=Math.ceil(steps.length/4)+2
  function img(s){return '<img src="data:image/jpeg;base64,'+readFileSync(dir+code+'-'+s.id+'.jpg').toString('base64')+'">'}
  function page(n,title,body){
   doc+='<article><header><span>SnapPanel &nbsp; / &nbsp; Bench guide &nbsp; · &nbsp; '+code+'</span><span>R3.7 &nbsp; · &nbsp; Hardware B</span></header><main><h1>'+title+'</h1>'+body+'</main><footer><a href="'+live(code,1)+'">3D assembly ↗</a><a href="'+base+'roadmap/#test">Report a test ↗</a><span>USB and DC disconnected</span><span>'+pad(n)+' / '+pad(count)+'</span></footer></article>'
  }
  page(1,data.kit.family+' &nbsp; / &nbsp; '+data.kit.kind+' &nbsp; · &nbsp; '+data.kit.station,'<div class="split intro">'+img(steps[0])+'<div><h2>One removable panel in '+steps.length+' steps</h2><p>Start with the gauge. Use the pin chart on page 2. Tap a step number to see the motion in 3D. The orange ring marks a location on the part.</p></div></div>'+shopping(code).map(([k,v])=>'<div class="line"><b>'+k+'</b>'+v+'</div>').join('')+'<aside>'+limits+'</aside>')
  page(2,'Trace every connection','<div class="notes">'+wiringNotes.map(t=>'<p>'+t+'</p>').join('')+'</div><div class="pins">'+pinChart(code)+'</div><aside>'+(code==='VP-04'?'Check the two center-off toggles. ROLL closes 1 to 2 or 3 to 2. PITCH closes 5 to 6 or 7 to 6. Each switch opens both paths in the middle.':'D8-A and D8-B use different boards. The opposite-facing A6 uses one axis block. Isolate its reference from all dry contacts. Never connect the 5 V reference to a 3.3 V-only input.')+'</aside><p class="links">'+sources(code)+'</p>'+(code==='VP-04'?'<div class="record"><b>Bench record</b><p>Printer, material and file revision</p><p>Stud diameter and free bore in mm</p><p>Minimum clearance in mm and service observations</p><p>Test result and linked issue</p></div>':''))
  for(let j=0;j<steps.length;j+=4){
   const block=steps.slice(j,j+4)
   page(3+j/4,'Steps '+pad(j+1)+'–'+pad(j+block.length)+' &nbsp; / &nbsp; '+block[0].chapter,block.map(s=>'<section class="item"><a href="'+live(code,s.id)+'">'+img(s)+'</a><div><div class="num"><a href="'+live(code,s.id)+'">Step '+pad(s.id)+' ↗</a> &nbsp; · &nbsp; '+s.chapter+'</div><h2>'+s.title+'</h2>'+row(s)+'</div></section>').join('')+(block.length<4?'<div class="record"><b>Bench record</b><p>Actual stud and bore in mm &nbsp; &nbsp; / &nbsp; &nbsp; Minimum cable clearance in mm</p><p>Outcome, issue and revision to retest</p></div>':''))
  }
  const p=await browser.newPage()
  await p.setContent(doc);await p.emulateMedia({media:'print'})
  const gaps=await p.evaluate(()=>{
   const gap=a=>a.querySelector('footer').getBoundingClientRect().top-a.querySelector('main').getBoundingClientRect().bottom
   for(const a of document.querySelectorAll('article')){
    for(let i=7;gap(a)<10&&i>1;i--)a.querySelectorAll('.line,td,th').forEach(el=>el.style.paddingBlock=i+'px')
    for(const item of a.querySelectorAll('.item')){
     const txt=item.lastChild
     for(let size=15;txt.offsetHeight>199&&size>12;size-=.2)txt.style.fontSize=size+'px'
     if(txt.offsetHeight>201)throw Error(txt.innerText)
    }
   }
   return Array.from(document.querySelectorAll('article'),gap)
  })
  console.log(code,'Minimum footer clearance',Math.min(...gaps))
  if(Math.min(...gaps)<5)throw Error('Too tall '+gaps.join(','))
  await p.pdf({path:dir+code+'-Build.pdf',preferCSSPageSize:true,printBackground:true})
  await p.close()
 }
}finally{await browser.close()}
