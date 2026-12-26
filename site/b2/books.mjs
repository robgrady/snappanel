import fs from 'node:fs'
import {Workbook,SpreadsheetFile,FileBlob} from '@oai/artifact-tool'
import assert from 'node:assert/strict'
const root=process.env.SITE+'/b2/data/',read=n=>JSON.parse(fs.readFileSync(root+n+'.json'))
fs.mkdirSync(root+'bom',{recursive:true})
const notes={
 Print:'One passive trial set. Print the plates once or use these STL quantities. All dimensions in mm.',
 Buy:'Use printed parts for trial. Buy donors only for a live route. Check sizes before ordering.',
 Cut:'Use actual hardware and paper templates before cutting. Measure the loom in place.',
 Assemble:'Start disconnected. Keep all donors removable. Check the original reference guide for diagrams.',
 Plates:'OrcaSlicer • 0.4 mm nozzle • 0.2 mm layer • generic PLA • re-slice locally and check all supports.',
 Options:'Outside the default plates. Check alternative stacks separately. Do not add to the trial count.',
 Donors:'Device candidates for working versions. Verify interfaces and order only one route per output.',
 Positions:'Selected installation datums in mm. Positive Z faces the user. Service parts use a separate frame.'
}
const widths={Print:[9,36,27,26,62],Buy:[21,11,48,74],Cut:[20,10,36,82],Assemble:[10,34,99],Options:[19,10,34,24,64],Plates:[44,14,17,15,22],Donors:[18,10,48,48,58]}
const ids=process.argv.slice(2)
for(const {id}of read('list')){
 if(ids.length&&!ids.includes(id))continue
 const m=read(id),wb=Workbook.create(),target=root+'bom/'+id+'.xlsx'
 const rendered=id==='rio-ptid'||id==='pilot-HG-X3'
 for(const [tab,rows]of Object.entries(m.sheets)){
  const sh=wb.worksheets.add(tab),w=rows[0].length,h=rows.length+2
  sh.showGridLines=false
  const region=(a,b,c,d)=>sh.getRangeByIndexes(a,b,c,d),row=(a)=>region(a,0,1,w)
  const col=widths[tab]||rows[0].map((_,i)=>Math.min(56,Math.max(15,...rows.map(r=>String(r[i]).length+4))))
  const fit=str=>[str,...Array(w-1).fill(null)]
  const title='B2    /    '+m.air+'    /    '+m.seat+'    /    '+id+'    /    '+m.name+'    •    '+tab
  const subtitle=(notes[tab]||'Reference schedule. Confirm host, board and connector assignments with power off.')+(tab==='Positions'?(m.b2?' Center origin, Y up, CCW.':' Top left, Y down, clockwise.'):'')
  const all=region(0,0,h,w)
  all.values=[fit(title),fit(subtitle),...rows]
  all.format={font:{name:'Calibri',size:11,color:'#18334B'},verticalAlignment:'center',wrapText:true}
  col.forEach((width,i)=>{region(0,i,h,1).format.columnWidth=width})
  for(const n of [0,1])row(n).merge()
  const band=(n,fill,color,size,height)=>{let fmt=row(n).format;fmt.fill=fill;fmt.font={name:'Calibri',color,bold:true,size};fmt.rowHeight=height}
  band(0,'#152F44','#FFFFFF',14,36);band(1,'#DAEDEB','#184C50',10,33);band(2,'#156661','#FFFFFF',11,29)
  for(let a=1;a<rows.length;a++){
   const lines=Math.max(...rows[a].map((v,j)=>String(v).split('\n').reduce((u,l)=>u+Math.ceil((l.length+1)/(col[j]*.79)),0)))
   const f=row(a+2).format
   f.rowHeight=Math.min(395,Math.max(26,lines*16+10))
   if(!(a%2))f.fill='#EDF4F6'
  }
  sh.freezePanes.freezeRows(3)
 }
 wb.recalculate()
 await (await SpreadsheetFile.exportXlsx(wb)).save(target)
 if(fs.existsSync(target+'.inspect.ndjson'))fs.renameSync(target+'.inspect.ndjson',id+'.inspect.ndjson')
 const check=await SpreadsheetFile.importXlsx(await FileBlob.load(target))
 for(const [key,rows]of Object.entries(m.sheets)){
   const a=check.worksheets.getItem(key).getRangeByIndexes(2,0,rows.length,rows[0].length).values
   for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].length;j++){
     assert.equal(String(a[i][j]??''),String(rows[i][j]??''),id+' '+key+' '+i+' '+j+' '+a[i][j]+' vs '+rows[i][j])
   }
   if(key==='Print')assert.equal(a.slice(1).reduce((t,x)=>t+Number(x[0]),0),m.count)
   if(rendered&&['Print','Buy','Assemble','Cut','Wiring'].includes(key)){
     const blob=await wb.render({sheetName:key,range:'A1:'+String.fromCharCode(64+rows[0].length)+Math.min(8,rows.length+2),scale:1,format:'png'})
     fs.writeFileSync(id+'-'+key+'.png',new Uint8Array(await blob.arrayBuffer()))
   }
 }
 console.log('Verified',id,m.count)
}
