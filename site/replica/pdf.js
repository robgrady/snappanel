// Direct, local A4 export. Text stays searchable. Module artwork is rasterized
// only for the overview. No network, file system or print driver required.
const W=595,H=842,navy='0.07 0.18 0.21',teal='0.01 0.41 0.35',gray='0.29 0.39 0.4',pale='0.92 0.95 0.94',amber='0.59 0.29 0.06',white='1 1 1'
const encode=s=>new TextEncoder().encode(s)
const safe=s=>String(s).replace(/[–—]/g,'-').replace(/×/g,'x').replace(/·/g,' / ').replace(/[^\x20-\x7e]/g,' ').replace(/[\\()]/g,'\\$&')
async function elevation(m){
 const im=new Image
 im.src=m.url;await im.decode()
 const can=document.createElement('canvas');can.width=825;can.height=Math.round(825*m.rows*9.525/149)
 const g=can.getContext('2d');g.fillStyle='#314148';g.fillRect(0,0,can.width,can.height);g.drawImage(im,0,0,can.width,can.height)
 const jpg=Uint8Array.from(atob(can.toDataURL('image/jpeg',.95).split(',')[1]),x=>x.charCodeAt(0))
 return [encode('<< /Type /XObject /Subtype /Image /Width '+can.width+' /Height '+can.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n'),jpg,encode('\nendstream')]
}
export async function exportPDF(plan,{rails,size,find,range,dim,warnings,checkList,base}){
 const arr=Object.keys(rails).flatMap(r=>plan.items.filter(x=>x.r===r).sort((a,b)=>a.s-b.s))
 let objs=[null,null,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>']
 const images={}
 for(const a of arr)if(!images[a.key])images[a.key]=objs.push(await elevation(find[a.key]))
 let pages=[],cmd=''
 const rect=(x,y,w,h,col)=>cmd+=col+' rg '+x+' '+(H-y-h)+' '+w+' '+h+' re f\n'
 function text(x,y,str,f=10,b=false,col=navy,max=520){
  const s=safe(str),z=Math.min(f,max/Math.max(1,s.length*.56))
  cmd+='BT /'+(b?'B':'R')+' '+z+' Tf '+col+' rg '+x+' '+(H-y)+' Td ('+s+') Tj ET\n'
 }
 function lines(x,y,str,max=88){
  let line=''
  for(const w of str.split(/\s/)){
   if(line.length+w.length>=max){text(x,y,line,9,false,gray);y+=13;line=''}
   line+=w+' '
  }
  if(line)text(x,y,line,9,false,gray)
 }
 function begin(title,sub){
  cmd='';rect(0,0,W,8,teal);text(32,34,'SNAPPANEL    /    R3.7    +    CONSOLE PLANNER',9,true,teal)
  text(32,63,plan.name.trim()||'My cockpit',22,true,navy,432);text(462,34,new Date().toISOString().slice(0,10),9,true,gray)
  text(32,89,title,13,true);text(32,106,sub,9,false,gray)
 }
 function end(){
  rect(32,803,531,1,pale);text(32,821,'SIMULATOR ONLY     /     LAYOUT STUDY     /     DO NOT SCALE FOR DRILLING',8,true,gray)
  text(519,821,'PAGE '+(pages.length+1),9,true,teal)
  const n=objs.push('<< /Length '+encode(cmd).length+' >>\nstream\n'+cmd+'endstream')
  pages.push(objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 3 0 R /B 4 0 R >> /XObject << '+Object.values(images).map(k=>'/Pic'+k+' '+k+' 0 R').join(' ')+' >> >> /Contents '+n+' 0 R >>'))
 }
 begin('Pilot view   /   '+arr.length+' modules','Forward is at the top. Numbers match the inventory. Amber numbers have a fit or location flag.')
 const spacing=2.87*2.78,top=163,bw=spacing*149/9.525
 Object.entries(rails).forEach(([r,name],i)=>{
  const x=32+i*133+(i>1?6:0)
  text(x,134,name.toUpperCase(),10,true)
  let units=arr.filter(a=>a.r===r)
  text(x,149,units.reduce((n,a)=>n+find[a.key].rows,0)+' of '+size[r]+' rows',9,false,gray)
  rect(x,top,bw,spacing*72,pale)
  for(let j=0;j<size[r];j+=base[r]){
   rect(x,top+j*spacing,bw,.8,white);text(x+6,top+(j+base[r]/2)*spacing,r+(j/base[r]+1),9,true,gray)
  }
  if(size[r]<72){
   rect(x,top+size[r]*spacing,bw,(72-size[r])*spacing,'0.83 0.88 0.87')
   text(x+15,551,r==='LI'?'THROTTLE':'STICK',11,true,gray);text(x+15,568,'Reserved area',9,false,gray)
  }
  for(const a of units){
   const m=find[a.key],h=m.rows*spacing-1,y=top+a.s*spacing
   cmd+='q '+bw+' 0 0 '+h+' '+x+' '+(H-y-h)+' cm /Pic'+images[a.key]+' Do Q\n'
   rect(x,y,15,12,warnings(a).length?amber:teal)
   text(x+2.5,y+9,String(arr.indexOf(a)+1).padStart(2,'0'),8,true,white)
  }
  const f=plan.fit[r]||[]
  for(let j of [0,2])if(Number.isFinite(f[j]))rect(x+(j===2?bw-2:0),top+f[j]/9.525*spacing,2,(f[j+1]-f[j])/9.525*spacing,j===0?'0.25 0.86 0.7':'1 0.67 0.23')
 })
 text(32,762,'AFT    /    SEAT',9,true,teal)
 text(32,781,'Mint edge = entered reach. Amber edge = reserved sweep. A blank measurement leaves the check open.',9,false,gray)
 end()
 for(let n=0;n<Math.max(arr.length,1);n+=16){
  begin('Module inventory','Row 1 starts at the forward edge of each rail. Size in mm includes the installed width for compact kits.')
  if(!arr.length)text(32,179,'Empty layout. Select a module to add it to a console.',12)
  for(let [i,a] of arr.slice(n,n+16).entries()){
   const y=119+i*41,m=find[a.key],warn=warnings(a)
   rect(32,y,531,39,i%2?'0.963 0.97 0.97':pale)
   text(39,y+15,String(i+n+1).padStart(2,'0'),10,true,teal)
   text(64,y+16,m.family+'   '+m.name,11,true,navy,210)
   text(284,y+16,rails[a.r]+'   '+range(a.s,m.rows),10,true,navy,150)
   text(444,y+16,dim(m),9,true,navy,108)
   text(64,y+31,m.region?'Study / '+m.key:'Compact / '+m.collection+' / '+m.code,9,false,gray,210)
   text(284,y+31,warn.join(' / ')||'Confirm physical fit',9,false,warn.length?amber:gray,266)
  }
  text(32,790,'Study dimensions are provisional. The assigned side can differ from the aircraft reference.',9,false,gray)
  end()
 }
 begin('Seated fit record','Measure along each lane toward the seat, in mm from the forward edge. Values are personal to this setup.')
 for(const [i,h] of ['Rail','Comfortable reach','Reserved sweep','Flags'].entries())text([34,159,302,480][i],137,h,10,true,teal)
 Object.entries(rails).forEach(([r,n],i)=>{
  let v=plan.fit[r]||[],y=150+33*i
  rect(32,y,531,28,pale);text(38,y+18,n,10,true)
  for(let j of [0,2])text(j?302:159,y+18,Number.isFinite(v[j])?v[j]+' to '+v[j+1]+' mm':'Unmeasured',10)
  text(480,y+18,arr.filter(a=>a.r===r&&warnings(a).length).length,10,true)
 })
 text(32,316,'Pilot checks',14,true)
 checkList.forEach((s,i)=>{text(32,346+i*26,plan.checks[i]?'[ X ]':'[    ]',11,true,teal);text(64,346+i*26,s,11)})
 text(32,516,'Fit notes',13,true);lines(32,539,plan.notes||'________________________________________________________________________________')
 for(let i=0;i<2;i++)rect(32,591+i*26,531,1,pale)
 text(32,661,'Before fabrication',13,true)
 lines(32,684,'This is a rail allocation, not a mechanical release. Check every panel at full scale with hands on the controls. Verify display sight lines and entry from both sides. Account for support bars, control bodies, grips, harness bends, rear connectors and the service path. Keep the front beam intact.',99)
 lines(32,754,'Use the pattern kit for the study keys and the corresponding pilot or first collection kit for compact IDs. Trial openings do not establish working switch or electrical compatibility.',99)
 end()
 objs[0]='<< /Type /Catalog /Pages 2 0 R >>'
 objs[1]='<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map(o=>o+' 0 R').join(' ')+'] >>'
 const chunks=[],offsets=[];let length=0
 function write(v){if(typeof v==='string')v=encode(v);chunks.push(v);length+=v.length}
 write('%PDF-1.4\n')
 objs.forEach((v,i)=>{offsets.push(length);write(i+1+' 0 obj\n');if(Array.isArray(v))v.forEach(write);else write(v);write('\nendobj\n')})
 const xref=length;write('xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n')
 for(const pos of offsets)write(String(pos).padStart(10,'0')+' 00000 n \n')
 write('trailer\n<< /Size '+(objs.length+1)+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n')
 return new Blob(chunks,{type:'application/pdf'})
}
