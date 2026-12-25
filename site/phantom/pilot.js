import {installedADI} from './adi/model.js'
import {component} from './components.js'
import {pilotPanel} from './p05.js'
export function pilot({T,deck,packs,box,bar,disc,ring,flat,texture,bolt,dial,black,gun,steel,rubber,metal,$,data,promises}){

 const group=p=>{const g=new T.Group();p.add(g);return g}
 const [,,,,w,,n]=packs
 const names=['Flight director','Sight and DSCG','Engine instruments','Landing and trim','P05 pilot panel','Telelight and breakers','Navigation selector','Pressure pedestal','RWR and line of sight']
 packs.forEach((p,i)=>{
  p.name=names[i];p.position.z=[0,24,0,0,9,0,0,40,18][i]
  data.deck[i]=[names[i],0,0,0,0,p.position.z]
  $('cluster').add(new Option(String(i+1).padStart(2,'0')+'  '+names[i],i))
 })
 const frame=group(deck);frame.position.y=95
 for(const p of packs)frame.add(p)

 packs[7].position.z=118
 data.deck[7][5]=118
 // Rear rails remain a visual fit envelope. Preserve access behind the faces.
 for(const [x,y,w,h] of [[-52,-193,904,384],[0,75,802,146],[451,-192,118,385]])box(frame,x,y,-100,w,h,6,0x333c40,2)
 for(const x of [-281,-12,206,377])box(frame,x,-192,-91,10,362,12,gun)
 for(const x of [-147,147])box(frame,x,-412,88,12,99,10,steel)
 // Full-size P05. Its shell extends into the open left bay.
 const stores=group(w);stores.position.set(-143,-2,0);pilotPanel(stores,{disc,bar})
 const early=group(n),late=group(n)
 late.early=early
 const bow=group(deck);bow.position.set(0,54,-62)
 for(const sign of [-1,1]){
  const pts=[[487,38],[453,190],[365,331],[248,405],[115,439],[0,446]]
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[X,Y]=pts[i]
   bar(bow,[sign*x,y,0],[sign*X,Y,0],21,gun)
   bar(bow,[sign*x,y,15],[sign*X,Y,15],10,rubber)
   bolt(bow,sign*x,y,25)
  }
  bar(bow,[sign*255,390,-24],[sign*252,168,-24],19,gun)
  bar(bow,[sign*105,432,3],[sign*142,353,3],14,gun)
  box(bow,sign*181,344,-26,139,135,8,gun,4)
  bar(deck,[sign*190,239,6],[sign*402,212,3],15,rubber)
  bar(deck,[sign*402,212,3],[sign*477,178,3],14,rubber)
  bar(deck,[sign*477,178,3],[sign*492,92,4],14,rubber)
  box(deck,sign*335,148,-68,292,105,87,gun,9)
 }
 box(deck,0,-291,52,334,8,124,gun,3)
 for(const i of [-1,1])box(deck,i*163,-360,68,10,152,86,gun,3)
 box(deck,0,-365,89,331,145,8,gun,4)
 for(const item of data.fp){
  if(item.key==='FP-62')continue
  const i=+item.key.slice(3)
  const parent=item.variant==='DSCG'?early:item.variant==='DMAS'?late:
   item.group===6?frame:packs[i===17||i===18||i===19?8:[0,1,2,3,5,7][item.group]]
  const [x,y,z]=item.place
  const {root}=i===4?installedADI():component(item,promises)
  parent.add(root);root.position.set(x,-y,z+(i===4?12.5:0)-(parent===frame?0:parent.position.z))
 }
 return late
}
