// Optional workshop export. Run after make.py with PLAY pointing at Playwright.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {svg,esc} from './draw.mjs'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAY||'playwright')
const root='../prototypes/R3.7/Pilot/Replica/',out=root+'kit/'
const studies=JSON.parse(fs.readFileSync(root+'data.json'))
const air={BU:'F-14B(U)',HU:'F-100D',VP:'F-16C',PH:'F-4E',HG:'A-10C II'}
fs.mkdirSync(out+'Artwork',{recursive:true})
let html='<!doctype html><meta charset="utf-8"><title>SnapPanel • Pilot templates</title><style>'+[
 '@page{size:A4 portrait;margin:0}@page wide{size:A3 portrait;margin:0}@page tile{size:A4 landscape;margin:0}',
 '*{box-sizing:border-box}body{margin:0;color:#102c32;font:9.5pt/1.32 Arial,sans-serif;-webkit-print-color-adjust:exact}',
 'section{width:210mm;height:296mm;padding:9mm;position:relative;break-after:page}section:last-child{break-after:auto}',
 '.big{page:wide;width:297mm;height:419mm}.tile{page:tile;width:297mm;height:209mm;padding:8mm}',
 'header,footer{display:flex;justify-content:space-between;align-items:center;gap:6mm}',
 'header{border-bottom:1pt solid #158476;padding-bottom:3mm}small{letter-spacing:1.2pt;font:bold 8pt monospace;color:#08685a}',
 'footer{position:absolute;bottom:8mm;left:9mm;right:9mm;font:9pt Arial,sans-serif}.rule{border-top:1pt solid #063f43;text-align:center;width:100mm}',
 'h1,h2,h3,p{margin:0 0 3mm}h1{font-size:26pt;letter-spacing:-1pt;margin-top:6mm}h2{font-size:16pt;letter-spacing:-.6pt;margin:4mm 0 1mm}h3{font-size:11pt;color:#026355}a{color:#04685f}img{display:block}',
 'figure{margin:5mm auto;display:grid;place-items:center;min-height:148mm;background:white}.big figure{min-height:270mm}',
 'article{padding:4mm 5mm;background:#eaf2ef;border-left:2pt solid #0b7b68;font-size:10pt}.tile figure{min-height:0;height:160mm;overflow:hidden;margin:5mm auto 0;position:relative}',
 '.tile img{position:absolute}.tile header{font-size:10pt}.cols{display:grid;grid-template-columns:1fr 1fr;column-gap:6mm;margin-bottom:4mm}.cols div{display:flex;justify-content:space-between;padding:.32mm 0;border-bottom:.25pt solid #c2d4d2;font-size:7.25pt}'
].join('')+'</style>'
const foot=(n,extra='')=>'<footer><span class="rule">100 mm &nbsp; / &nbsp; confirm before cutting</span><b>'+extra+' &nbsp; '+String(n).padStart(2,'0')+'</b></footer>'
const large=p=>p.w>191||p.h>201
let extra=[],index=[]
for(let [i,p] of studies.entries()){
 index.push('<div><span>'+air[p.air]+' &nbsp; '+esc(p.name)+'</span><b>'+(large(p)?'A3 · ':'')+(i+2)+'</b></div>')
 if(large(p))extra.push(p)
}
html+='<section><header><small>SNAPPANEL &nbsp; / &nbsp; R3.7</small><small>PILOT &nbsp; + &nbsp; FIT STUDIES &nbsp; / &nbsp; 01</small></header><h1>Check the cockpit on paper first.</h1><p>'+studies.length+' provisional face patterns. Print at <b>actual size</b> with margins and scaling disabled. Measure the 100 mm rule. Large sheets have overlapping A4 landscape copies at the end. Match the artwork and tape the sheets together.</p><div class="cols">'+index.join('')+'</div><article><h3>Before you print a part</h3>Try the face in the seat. Mark your eye line, the controls you cannot reach and the full sweep of your hand on each grip. Verify clearance above the knees and below the display. Test entry with the entire console raised. Record the results in the planner.<br><br>Black patterns show legends and white openings at the proposed build size. Match switches, bearings, knob spacing and cable access with actual hardware. The study size has no verified aircraft scale. Leave the front support beam intact.</article>'+foot(1,'INDEX')+'</section>'
function im(p){return '<img style="width:'+p.w+'mm;height:'+p.h+'mm" src="data:image/svg+xml;base64,'+Buffer.from(svg(p,'print')).toString('base64')+'">'}
for(let [i,p] of studies.entries()){
 fs.writeFileSync(out+'Artwork/'+p.key+'.svg',svg(p,'print'))
 fs.writeFileSync(out+'Artwork/'+p.key+'-view.svg',svg(p))
 const split=large(p)?(' &nbsp; · &nbsp; A4 pair starts on page '+(studies.length+2+2*extra.indexOf(p))):''
 html+='<section class="'+(large(p)?'big':'')+'"><header><small>SNAPPANEL &nbsp; / &nbsp; '+air[p.air]+' &nbsp; / &nbsp; PILOT</small><small>'+p.key.toUpperCase()+' &nbsp; · &nbsp; FIT ONLY</small></header><h2>'+esc(p.name)+'</h2><p>'+p.w+' mm × '+Number(p.h.toFixed(1))+' mm &nbsp; · &nbsp; 3 mm thick &nbsp; · &nbsp; '+(p.rows?p.rows+' rail rows':'Independent front carrier')+split+'</p><figure>'+im(p)+'</figure><article>'+esc(p.note)+'<br><b>'+(p.rows?'Four rear pads bring the installed width to 149 mm.':'Verify the full case depth and sight line before designing a carrier.')+'</b> &nbsp; <a href="'+p.source+'">Reference ↗</a></article>'+foot(i+2,'TRIAL')+'</section>'
}
for(let [i,p] of extra.entries())for(let j=0;j<2;j++){
 html+='<section class="tile"><header><b>'+air[p.air]+' &nbsp; '+esc(p.name)+'</b><small>'+p.key.toUpperCase()+' &nbsp; / &nbsp; '+(j?'LOWER':'UPPER')+' &nbsp; / &nbsp; A4 LANDSCAPE</small></header><figure>'+im(p).replace('style="','style="'+(j?'bottom':'top')+':0;')+'</figure>'+foot(studies.length+2+2*i+j,'OVERLAP')+'</section>'
}
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
try{
 const page=await browser.newPage()
 await page.setContent(html)
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 const overlap=await page.evaluate(()=>[...document.querySelectorAll('article')].flatMap((a,i)=>a.getBoundingClientRect().bottom>a.nextElementSibling.getBoundingClientRect().top?[i]:[]))
 if(overlap.length)throw Error('Page too long '+overlap)
 console.log('Template sheets',studies.length+1+extra.length*2)
 await page.pdf({path:root+'SnapPanel-Templates.pdf',printBackground:true,preferCSSPageSize:true})
}finally{await browser.close()}
