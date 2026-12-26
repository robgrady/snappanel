import {windowStudy} from './windows.mjs'
import {dialStudy} from './instruments.mjs'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
export function book(data){
 const dir='dist/front/instruments/',base='https://robgrady.github.io/snappanel/front/'
 mkdirSync(dir,{recursive:true})
 const write=(file,str)=>writeFileSync(dir+file,str)
 const records=[]
 function add(p,i,q){
  const rear=p.key.startsWith('WS'),seat=rear?'WSO':'Pilot',key=p.key,id=q?key+'-C'+String(i+1).padStart(2,'0'):key
  const embedded=['counter','window'].includes(q?.t),dial=embedded?'WINDOW':q?q.s==='ATT'?'STBY':q.s:p.dial,d=q?q.hole[0]:p.w-12
  const name=embedded||p.key.startsWith('PH-')?(p.name===q.n?q.n:p.name+' · '+q.n):rear?({ATT:'Rear attitude indicator',KNOTS:'Airspeed and Mach',BDHI:'Bearing and distance',ILS:'Course indicator',ALT:'Barometric altimeter',VVI:'Vertical velocity',TURN:'Turn and slip',RWR:'RWR azimuth',CLOCK:'Eight-day clock',G:'Accelerometer',PSI:'Oxygen pressure'}[q.n]||q.n):p.name
  const ref=p.source,url=base+'review/#'+id
  const item={key,dial,name,w:d+12,side:i}
  let sample,fixed,hands=[],labels,dimension=d+' mm Ø',photo=false
  if(key==='FP-04'){
   photo=true;dimension='127 mm nominal housing'
   sample='data:image/png;base64,'+readFileSync('phantom/adi/level.png','base64')
   labels=['Three-axis sphere','Flight director bars','Warning flags','Pitch trim']
  }else{
   let pic
   if(embedded){
    dimension=q.hole.join(' × ')+' mm'
    ;({pic,labels}=windowStudy(p,q))
   }else if(q?.t==='screen'){
    dimension=q.hole.join(' × ')+' mm'
    labels=['Rectangular hood','Grid and strobe pair','Illustrative pattern']
    pic='<svg xmlns="http://www.w3.org/2000/svg" width="141mm" height="118mm" viewBox="0 0 141 118"><rect width="141" height="118" fill="#102822"/><g transform="translate(70.5 59)">'+Array.from({length:7},(_,j)=>'<path stroke="#538b68" stroke-width=".5" d="M-67 '+((j-3)*15)+'h134 M'+((j-3)*18)+' -56v112"/>').join('')+'<path stroke="#9bea8b" d="M-12 -17v22 M12 -17v22"/></g></svg>'
   }else {
    if(dial==='CLOCK')dimension='47.6 mm dial · Waltham A-13A-1 study'
    ;({pic,labels,hands}=dialStudy(item))
    if(hands.length){const blank=dialStudy(item,true).pic;write(id+'-base.svg',blank);fixed='data:image/svg+xml;base64,'+Buffer.from(blank).toString('base64')}
   }
   write(id+'.svg',pic);sample='data:image/svg+xml;base64,'+Buffer.from(pic).toString('base64')
  }
  records.push({id,key,name,seat,ref,url,labels,dimension,aperture_mm:photo?null:q?.hole||[d],hands,sample,fixed,photo})
 }
 for(const p of data.fp)if(p.dial)add(p)
 for(const p of data.rearKit.panels)p.controls.forEach((q,i)=>{if(['dial','screen'].includes(q.t))add(p,i,q)})
 for(const p of [...data.fp,...data.rearKit.panels])p.controls.forEach((q,i)=>{if(['window','counter'].includes(q.t)&&p.key!=='FP-62')add(p,i,q)})
 for(const p of JSON.parse(readFileSync('../prototypes/R3.7/Pilot/Replica/data.json','utf8')))if(p.air==='PH'&&p.rows)p.controls.forEach((q,i)=>{if(['dial','counter'].includes(q.t))add(p,i,q)})
 write('inventory.json',JSON.stringify(records.map(({sample,fixed,...r})=>r),null,2))
 const html=readFileSync('phantom/book.html','utf8')
 write('index.html',html.replace('@@DIALS@@',()=>records.map(({seat,id,name,dimension,url,ref,labels,sample,fixed,photo,hands})=>
 '<article data-seat="'+seat+'"><small>'+seat+'　/　'+id+'</small><h2>'+name+'</h2><div><img alt="'+name+'" src="'+sample+'" '+(fixed?'data-base="'+fixed+'"':'')+'></div><b>'+dimension+'　·　'+(photo?'Photo comparison':hands.length?hands.length+' pointer layers':'Static study')+'</b><p>'+labels.join(' · ')+'</p><footer><a href="'+url+'">Inspect 3D ↗</a><a href="'+ref+'">Reference ↗</a>'+(photo?'':'<a download="'+id+'.svg" href="'+sample+'">SVG ↓</a>')+'</footer></article>').join('')))
}
