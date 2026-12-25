/* Render from an exported workshop model. Pass the parent of build/ as argv[2]. */
const {chromium}=require(process.env.PLAY||'playwright')
const fs=require('node:fs'),path=require('node:path')
const wd=path.resolve(process.argv[2]||'.')
const {slots}=JSON.parse(fs.readFileSync(wd+'/build/geometry.json'))
const img=(f,cl='')=>'<img class="'+cl+'" src="data:image/png;base64,'+fs.readFileSync(wd+'/'+f+'.png').toString('base64')+'">'
function plan(){
 const lines={},bar='#2372a1',band='#a64404',lead='#05775b'
 const points=slots.map(([role,x,y,w,h])=>{
  let k=role==='bar'?role+x:role
  const color=role==='bar'?bar:role.endsWith('band')?band:lead
  const p=lines[k]||=[]
  p.push([x,-y,color])
  return '<rect fill="'+color+'" x="'+(x-w/2)+'" y="'+(-y-h/2)+'" width="'+w+'" height="'+h+'" rx=".4"/>'
 }).join('')
 let bridges=Object.values(lines).map(([[x,y,c],[u,v]])=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="1.25"/>').join('')
 return '<svg viewBox="-78 -59 156 118"><rect x="-73" y="-55" width="146" height="110" rx="5" fill="#f4f6f1" stroke="#214e51" stroke-width=".65"/>'+
 [-21,11].map(y=>'<rect x="-75" y="'+y+'" width="150" height="10" fill="#a8bbcb" opacity=".42"/>').join('')+
 [['D8-A',-44,18,56.6],['A6',0,-18,46.6],['D8-B',44,18,56.6]].map(([s,x,y,w])=>'<rect x="'+(x-w/2)+'" y="'+(y-24)+'" width="'+w+'" height="48.1" rx="1" stroke="#6f8786" stroke-dasharray="1 1" fill="white" fill-opacity=".8" stroke-width=".4"/><text x="'+x+'" y="'+(y+1.4)+'" fill="#11383e" font-family="Arial" font-weight="bold" font-size="5" text-anchor="middle">'+s+'</text>').join('')+
 bridges+points+'</svg>'
}
const table=(heads,rows)=>'<table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(d=>'<td>'+d+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
const step=(i,title,desc)=>'<div class="step"><b>'+i+'</b><div><strong>'+title+'</strong> '+desc+'</div></div>'
const page=(n,label,title,body)=>'<article><header>SnapPanel &nbsp;&nbsp; / &nbsp;&nbsp; R3.7 &nbsp;&nbsp; · &nbsp;&nbsp; HARDWARE B <span>'+label.toUpperCase()+'</span></header><main><h1>'+title+'</h1>'+body+'</main><footer>HOME SIMULATOR &nbsp; / &nbsp; FIT PROTOTYPE &nbsp;&nbsp; · &nbsp;&nbsp; <a href="https://robgrady.github.io/snappanel/hardware/">Open the 3D workshop ↗</a><span>0'+n+' &nbsp; / &nbsp; 04</span></footer></article>'
let html=`<!DOCTYPE html><meta charset="utf-8"><style>
@page{size:letter;margin:0}*{box-sizing:border-box}
body{margin:0;font:11pt/1.4 Arial;color:#17363a;-webkit-print-color-adjust:exact}
article{position:relative;width:8.5in;height:11in;padding:.52in .66in;break-after:page}article:last-child{break-after:auto}
header,footer{font:bold 9pt/1.3 Arial;letter-spacing:.09em;color:#126d64;padding:0 0 12px;border-bottom:2px solid #145655}
footer{position:absolute;bottom:.39in;left:.66in;right:.66in;border:0;border-top:1px solid #9db3ae;padding:12px 0 0}
span{float:right}h1{font-size:26pt;letter-spacing:-.036em;line-height:1.06;margin:21px 0 13px}
h2{font-size:14pt;margin:19px 0 7px}
p{margin:8px 0 12px}img{display:block;width:100%;height:290px;object-fit:cover;border-radius:9px}img.coupon{height:186px}img.top{height:345px;object-fit:contain;background:#e6eeeb}
aside{background:#fff1d8;padding:12px 15px;margin:14px 0;border-left:4px solid #c17628}
small{display:block;margin:6px 0 13px;font-size:9.5pt;color:#405f61}
table{border-collapse:collapse;width:100%;font-size:10.25pt;margin:9px 0 15px}
td,th{text-align:left;border-bottom:1px solid #cddbd8;padding:7px 9px;vertical-align:top}
th{background:#17464a;color:white}td:first-child{font-weight:bold;white-space:nowrap}
.step{display:flex;align-items:flex-start;margin:13px 0;gap:12px}.step b{background:#12655d;color:white;font-size:10pt;line-height:24px;min-width:24px;text-align:center;border-radius:50%}
a{color:#11685c;text-decoration:underline}svg{display:block;width:68%;margin:auto} .center{text-align:center;font-weight:700;letter-spacing:.02em}.key{display:flex;justify-content:space-around;margin:5px 0 14px}
</style>`
html+=page(1,'Choose the hardware','A removable tray for three plug pairs',
 '<p>Use one SP12-Tray under each 12-row side panel with two or three connections. Keep the existing 06_WAGO_tray for a single D8-A, including the shorter 8-row and 10-row panels.</p>'+
 img('loaded')+'<small>Left to right in this view, D8-A carries the primary contacts, A6 carries analog signals and D8-B adds a second group of contacts. The gold strip marks the inboard cable route on the right console.</small>'+
 '<h2>Parts for one multi-connector bay</h2>'+
 table(['Position','Panel male','Rig female','Fitting'],[
 ['D8-A','231-608','231-108/037-000','Always fit one pair'],
 ['D8-B','231-608','231-108/037-000','Only for extra contacts'],
 ['A6','231-606','231-106/037-000','Only for analog controls']])+
 '<p>Use the matching WAGO 231 parts with 5 mm pitch. Check the module’s port list. Code and label each pair separately, including pin 1 and the bay ID. The panel wiring stays the same.</p>'+
 '<p><strong>Print</strong> one tray and two matching wings per face. Grouped side kits already include both wings. Reuse two transverse bars. Allow four mounting ties plus three ties per fitted pair, for 10 or 13 ties per tray. Start with low-profile ties 2.5 mm wide and up to 1 mm thick.</p>'+
 '<aside><strong>Start with the gauge on page 2.</strong> Test with the rig secured and all USB and DC power disconnected. This design covers simulator controls only. Keep separate power, lighting and display connectors off this tray.</aside>')
html+=page(2,'Fastener clearance','Test the DZUS fit before printing a set',
 '<p>Hardware B increases the clearance around the modeled 6.48 mm cup. The standard wing bore is now 6.9 mm, giving about 0.4 mm total clearance before print variation. Both rails and face screw positions stay on the existing grid.</p>'+
 img('gauge','coupon')+'<small>SP-Stud-Check · 108 mm × 28 mm × 3 mm. From left, the four trial diameters are 6.5 mm, 6.7 mm, 6.9 mm and 7.1 mm. TAP is a 2.5 mm pilot. M3 is a 3.5 mm clearance hole.</small>'+
 step(1,'Print one gauge flat, labels up.','Use the same filament and profile planned for the wings. The reference slices used PLA, a 0.4 mm nozzle, 0.2 mm layers, three walls and no supports. Let the print cool. Clear loose strands and check for first-layer spread.')+
 step(2,'Measure the actual hardware.','Try each bore with the larger relief toward the rail. Look for free insertion, turning and withdrawal without side play that shifts the panel. Stop if it binds. Do not force or flare the cup into the print.')+
 step(3,'Select the wing by row count.','The unsuffixed SP8-Wing, SP10-Wing and SP12-Wing use 6.9 mm. For 6.7 mm or 7.1 mm use the matching suffix from the hardware download and print two loose wings with a loose face. The 6.5 mm hole is a reference only.')+
 step(4,'Dry-fit one complete panel.','Test the M3 tap in the coupon before tapping the wings. Fit the wings under the face with both reliefs down. Start four M3 screws, trial length 6 mm. Check engagement and rail clearance. Confirm all four studs reach their receptacles and turn freely without bowing the plate.')+
 '<aside><strong>Clearance does not establish retention.</strong> These plastic wings are for fit tests. The metal D5 preparation uses a different bore and a 100° seat. Use a suitable metal fastener installation for service. Keep the panel independently supported during trials.</aside>'+
 '<small>Reference &nbsp; <a href="https://files.southco.com/static/Literature/d5.en.pdf">Southco DZUS D5 drawing and installation instructions ↗</a></small>')
html+=page(3,'Installation','Thread the tray before closing the rails',
 '<div class="center">↑ &nbsp; FORWARD &nbsp; / &nbsp; TOP VIEW</div>'+plan()+
 '<div class="key"><b style="color:#2372a1">4 bar ties</b><b style="color:#a64404">3 housing bands</b><b style="color:#05775b">6 lead ties</b></div>'+
 '<small>Each colored line joins two slots. Dashed rectangles show closed connector envelopes. Gray strips mark the bars below. The front bar ties are near the outer edges. The rear bar ties are near the center.</small>'+
 step(1,'Print SP12-Tray flat with the guides up.','Check all 26 slots, each 4.2 mm × 2.6 mm. Thread the bands and lead ties for populated positions while the underside is accessible. Leave them open. Keep the tie heads away from the bars and connector bodies.')+
 step(2,'Check the support spacing.','Center the 146 mm × 110 mm tray on two 150 mm × 10 mm × 3 mm bars, 32 mm apart on center. Set their tops 66 mm above the pivot axis. Install from below or before the upper rails. The floor is 3 mm thick and the guides add 3 mm.')+
 step(3,'Secure the four mounting ties.','Loop each blue pair around its bar. Keep the tray centered with 2 mm on either side in the 150 mm channel. Check for 4.3 mm between neighboring full-size trays. Stop if the tray bows, rocks or touches the spines.')+
 '<p><strong>Printing estimate</strong> &nbsp; About 38 g of PLA and 1 h 13 min per tray in the OrcaSlicer reference job. Allow extra material for the gauge, wings and fit trials.</p>')
html+=page(4,'Service and inspection','Fit the plugs and check the loom',
 img('top','top')+
 '<small>Forward is up. Both D8 panel leads exit forward. The center A6 is reversed, with panel leads aft. The rig leads leave at the opposite ends. Wire colors show grouping only.</small>'+
 step(1,'Mate and check each pair off the tray.','Use Wiring.csv for pin assignments. Verify continuity, keying, isolated returns and the analog reference before connecting a controller. Fit outer pairs first, then the center. Seat one band on solid male housing and one tie over each insulated lead bundle. Keep latches and tool openings clear. Trim tails flush.')+
 step(2,'Move the trunk toward the seat.','Route its center 68 mm inboard from the bay center and 23 mm above the bar tops. Route the drop outside the tray footprint. Check the actual cable bundle against the modeled 9 mm × 7 mm section. Leave slack at the host and hinge. Keep the bundle clear of moving parts and sharp edges.')+
 step(3,'Check retention with power off.','With the assembly restrained and supported, verify each plug stays seated. Check wire bends, tie heads and neighboring controls through the full supported travel. Stop for movement, rubbing or strain. For service remove the ties, lift A6 first, move outer pairs inward and unlatch off the tray. Pull on housings only.')+
 '<aside><strong>Modeled gaps</strong> &nbsp; 5.8 mm between closed housings, 2.2 mm to the side loom and at least 9.6 mm above a keeper. The model assumes 9 mm of mating overlap. It excludes latch travel, tie heads and service loops. Measure all three before relying on the fit.</aside>'+
 '<small>WAGO data &nbsp; <a href="https://www.wago.com/global/pluggable-connectors/1-conductor-male-connector/p/231-608">231-608</a> &nbsp; · &nbsp; <a href="https://www.wago.com/global/pluggable-connectors/1-conductor-female-connector/p/231-108_037-000">231-108/037-000</a> &nbsp; · &nbsp; <a href="https://static6.arrow.com/aropdfconversion/6982187ac0bb6e51b4c5fa42db52cb08ca3a456c/wago_231-606en.pdf">231-606</a> &nbsp; · &nbsp; <a href="https://media.distrelec.com/Web/Downloads/_t/ds/231-106-037-000_eng_tds.pdf">231-106/037-000</a></small>')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:816,height:1056}})
 await p.setContent(html);await p.emulateMedia({media:'print'})
 const gaps=await p.evaluate(()=>Array.from(document.querySelectorAll('article'),a=>a.querySelector('footer').getBoundingClientRect().top-a.querySelector('main').getBoundingClientRect().bottom))
 console.log('Margins before footers in px',gaps)
 for(let i=0;i<4;i++)await p.locator('article').nth(i).screenshot({path:wd+'/sheet'+i+'.png'})
 if(Math.min(...gaps)<8)throw Error('Tight footer')
 await p.pdf({path:wd+'/build/Fit-guide.pdf',preferCSSPageSize:true,printBackground:true})
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
