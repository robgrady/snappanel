import {esc,mm,fmt} from './geometry.mjs'
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const box=(x,y,w,h,c,r=0,more='')=>'<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+more+'/>'
const round=(x,y,r,c,other='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+other+'/>'
const label=(x,y,t,sz=6,col='#e7e4d3',other='')=>'<text x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+col+'" text-anchor="middle" font-family="monospace" font-weight="bold" '+other+'>'+esc(t)+'</text>'
const path=(v,c,w=1,more='')=>'<path d="'+v+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+more+'/>'
const turn=(a,inner)=>'<g transform="rotate('+a+')">'+inner+'</g>'
const at=(x,y,inner)=>'<g transform="translate('+x+' '+y+')">'+inner+'</g>'
const bolt=(x,y)=>at(x,y,round(0,0,3.2,'#10171b')+round(0,-.4,2.8,'#889198')+path('M-1 -1L1 1M-1 1L1 -1','#232e34',.9))
function ridge(seed,y,h,fill){
 let d='M-1100 600'
 for(let x=-1100;x<=1100;x+=5){
  let a=x+seed
  const t=.5*Math.sin(a*.014)+.28*Math.cos(a*.03)+.19*Math.sin(a*.076)+.115*Math.sin(a*.147)+.04*Math.cos(a*.6)
  d+=' L'+x+' '+Math.round(y+h*(t+.27-.001*Math.abs(x)))
 }
 return '<path fill="'+fill+'" d="'+d+' L1100 600Z"/>'
}
export function scenery(){
 const hud='#b9ffb7'
 return '<defs><linearGradient id="sky" x2="0%" y2="100%"><stop stop-color="#134267"/><stop offset=".34" stop-color="#6597b2"/><stop offset=".50" stop-color="#f6d8ae"/><stop offset="1" stop-color="#234554"/></linearGradient><linearGradient id="lake" x2="20%" y2="100%"><stop stop-color="#eda877"/><stop offset=".38" stop-color="#77b5c3"/><stop offset="1" stop-color="#2c6176"/></linearGradient><radialGradient id="sun"><stop stop-color="#fff0b8" stop-opacity=".93"/><stop offset="1" stop-color="#ffbe96" stop-opacity="0"/></radialGradient></defs>'+
 box(0,0,2300,1200,'url(#sky)')+round(200,-65,229,'url(#sun)')+round(200,-65,15,'#fff3c8')+
 many(15,i=>box(Math.sin(25*i)*370,Math.sin(i*33)*69-104,35+i*14,1+i%4,'#ffe4ce',3,'opacity=".19"'))+
 ridge(82,-40,43,'#8496a8')+ridge(153,-32,54,'#58748a')+ridge(370,-19,52,'#35576b')+box(0,310,2200,577,'url(#lake)')+
 '<path fill="#355362" d="M-1000 5L-113 16L50 47L-230 59L-116 74L-310 95H-1000Z M1000 10L289 16L145 38L324 48L201 81L342 76L1000 90Z"/>'+
 many(26,i=>box(170+Math.sin(i*37)*26,27+i*2,11+(i*41)%36,1.3,'#ffebce',1,'opacity=".46"'))+
 ridge(7,145,85,'#274553')+ridge(240,189,136,'#182f3d')+ridge(429,286,130,'#0d2630')+
 '<g stroke-linejoin="round" opacity=".94">'+path('M-55 2H-18L-8 10H8L18 2H55 M-8 2H8M0 -11V-2',hud,2.2)+round(0,3,3,'none','stroke="'+hud+'" stroke-width="1.8"')+
 many(5,i=>{const y=(i-2)*46;return i===2?'':at(0,y,path('M-71 -5V0H-23M23 0H71V-5',hud,1.6,i>2?'stroke-dasharray="6 4"':'')+label(-87,4,5*(2-i),11,hud)+label(87,4,5*(2-i),11,hud))})+
 many(21,i=>box((i-10)*12,-187,1.3,i%5?6:13,hud))+
 many(5,i=>label((i-2)*60,-200,String(24+i),12,hud))+
 path('M-6 -172L0 -179L6 -172 M-198 -25H-142V1H-198Z M142 -25H205V1H142Z',hud,1.8)+label(-170,-6,'320',17,hud)+label(173,-6,'6420',17,hud)+
 path('M-26 152H26L3 94H-3Z M0 109V114M0 126V135','#b9ffb7',1.7)+'</g>'
}
function mfd(right){
 const c='#86f9bb'
 let main=box(0,0,151,151,'#0a1318',5)+box(0,0,146,146,'#0c2928',4)
 for(let i=0;i<4;i++)main+=turn(i*90,many(5,j=>at((j-2)*29,-86,box(0,1,17,12,'#080f13',2)+box(0,0,16,10,'#616e72',2)+path('M-5 -4H5','#8a9da1',1)+path('M-2 -1L0 1L2 -1',c,.8))))
 main+=many(4,i=>label(-52+i*34,-62,['NAV','MAP','SYS','BRT'][i],5,c))+label(0,68,right?'RANGE    040     HSI':'ENG     FUEL     INFO',5,c)
 if(right)return main+round(0,0,51,'none','stroke="'+c+'" stroke-width=".8"')+
 many(36,i=>turn(i*10,box(0,-49,.8,i%3===0?6:3,c)))+round(0,0,30,'none','stroke="'+c+'" stroke-dasharray="3 2"')+
 path('M-39 31L-18 22L-7 32L8 -8L38 -36M-7 0H7M0 -7V7',c,1.4)+round(8,-8,3,c)+label(-46,-37,'03',6,c)
 return main+many(2,i=>at(i*56-28,-21,round(0,0,22,'none','stroke="#44896e"')+path('M-15 15A21 21 0 1 1 20 4',c,3)+label(0,2,i?'93':'94',11,c)))+
 many(4,i=>at(0,14+i*10,label(-39,2,['OIL','RPM','TEMP','FLOW'][i],5,c)+box(13,0,72,4,'#24554b')+box(3-i*3,0,52-i*6,3,c)))
}
function gauge(t,kind){
 const c='#f5eed8'
 let art=round(0,0,44,'#0a0f11')+round(0,0,42,'#455054')+round(0,0,39,'#11191b')
 if(kind===0)art+=turn(-13,round(0,0,33,'#9f6335')+'<path d="M-33 0 A33 33 0 0 1 33 0Z" fill="#4383a8"/>'+path('M-33 0H33 M-9 9H9 M-9 -9H9',c,1.2))+path('M-30 0H-11L-6 5H6L11 0H30','#ffbf60',2.5)
 else art+=many(60,i=>turn(i*6,box(0,-35,i%5?.6:1.4,i%5?3:6,c)))+
 many(12,i=>{const a=i*Math.PI/6;return label(26*Math.sin(a),2-26*Math.cos(a),kind===1?(i?i*3:'N'):i,5.8,c)})+
 label(0,-11,t,4.4)+turn(kind===1?28:kind===3?95:-49,path('M0 8V-29',c,2.2)+path('M-2 -23L0 -31L2 -23',c,1))+round(0,0,3,'#b4b0a1')
 return art+bolt(-62,0)+bolt(62,0)
}
export function face(p){
 const {w,h,type}=p
 const shell=box(0,0,w,h,'#101b22',6)+box(0,-1,w-2,h-3,'#4a565d',5)+box(0,0,w-4,h-6,'#303c43',4)
 if(type==='custom')return shell+box(0,0,w-8,h-8,'#2c514f',3,'stroke="#8fc7bb" stroke-dasharray="5,3"')+label(0,2,p.name,Math.min(10,(w-14)/(p.name.length*.64)), '#dcfff4')
 let art=''
 if(type==='mfd')art=mfd(p.edge==='right'||p.i>0)
 if(type==='ufc')art=box(0,-60,156,40,'#101c21',3)+label(0,-55,'UHF   251.000',14,'#8ef0ac')+
 many(20,i=>at((i%5-2)*32,-24+Math.floor(i/5)*31,box(0,1,28,25,'#13202a',3)+box(0,-.5,26,22,'#475760',3)+label(0,2,['1','2','3','COM','IFF','4','5','6','NAV','TAC','7','8','9','ALT','CLR','*','0','#','SEL','ENT'][i],6.6)))
 const pair={flight:['ADI','HDG',0,1],speed:['KNOTS','TURN',2,3],alt:['ALT','VSI',3,2]}[type]
 if(pair)art=at(0,-49,gauge(pair[0],pair[2]))+at(0,49,gauge(pair[1],pair[3]))
 if(type==='gear'||type==='hook')art=label(0,-29,type==='gear'?'LANDING GEAR':'TAIL HOOK',7)+
 box(0,4,19,48,'#12191d',5)+box(0,5,8,35,'#75848b',2)+box(0,14,39,20,type==='gear'?'#d5d3bf':'#0e171b',8)+label(40,-5,'UP')+label(40,23,'DOWN')+many(3,i=>round(-43+(i-1)*11,i===1?-6:7,4,'#7ad49d','stroke="#131f27" stroke-width="2"'))
 if(type==='rwr')art=label(0,-30,'RADAR WARNING',6)+at(0,9,round(0,0,33,'#101517')+round(0,0,29,'#12322d')+many(3,i=>round(0,0,7+i*9,'none','stroke="#6dcc8b" stroke-width=".7"'))+path('M-27 0H27 M0 -27V27','#5ca576',.6)+label(10,-10,'6',6,'#b4f898')+label(-11,18,'3',5,'#b4f898'))
 if(type==='guard')art=label(0,-30,'JETTISON',7)+round(0,9,20,'#0c151a')+round(0,9,16,'#c3482e')+many(2,i=>box(i?23:-23,9,5,50,'#ffac45',2))
 return shell+art+many(4,i=>bolt((i%2?1:-1)*(h===102?68:88),(i<2?-1:1)*(h===102?33:92)))
}
export const svg=(w,h,body,aspect='xMidYMid meet')=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+[-w/2,-h/2,w,h].join(' ')+'" preserveAspectRatio="'+aspect+'">'+body+'</svg>'
export function monitor(g){
 const {w,h,a}=g
 return box(0,0,w,h,'#424f59',6)+box(0,.4,w-2,h-2,'#141d25',5)+
 '<svg x="'+(-a.w/2)+'" y="'+(-a.h/2)+'" width="'+a.w+'" height="'+a.h+'" viewBox="-500 -281.25 1000 562.5" preserveAspectRatio="xMidYMid slice">'+scenery()+'</svg>'+
 (h-a.h>12?round(w/2-18,(h+a.h)/4,1.65,'#70e5bf'):'')
}
export function drawing(g,s,options={}){
 const {paper,selected,template}=options
 const {width:W,height:H,left:L,right:R,top:U,bottom:B,w,h}=g
 const d=Math.max(W/980,H/580),margin=53*d,c=paper?'#25505e':'#90e2cc',muted=paper?'#59737a':'#7f9ca6'
 let body=g.rails.map(p=>box(p.x,p.y,p.w,p.h,'#637c87',1)+box(p.x,p.y,p.w>p.h?p.w:4,p.h>p.w?p.h:4,'#334b58')).join('')+monitor(g).replace(/(id="|#)(sky|lake|sun)\b/g,paper?'$1sheet-$2':'$1view-$2')
 const outline=(p,title)=>at(p.x,p.y,box(0,0,p.w,p.h,'white',0,'stroke="black" stroke-width=".3"')+label(0,-2,title,Math.min(7,p.w/(title.length*.64)),'#111')+label(0,7,fmt(p.w)+' × '+fmt(p.h)+' mm',Math.min(5,p.w/12),'#111'))
 if(template)body=outline({x:0,y:0,w,h},'Monitor case')+box(0,0,g.a.w,g.a.h,'none',0,'stroke="#666" stroke-dasharray="3 3" stroke-width=".4"')
 for(const p of g.pieces){
  body+=template?outline(p,p.ref+' '+p.name):'<g data-ref="'+p.ref+'" transform="translate('+p.x+' '+p.y+')"><title>'+p.ref+' · '+esc(p.name)+'</title>'+face(p)+(selected===p.ref?box(0,0,p.w+3,p.h+3,'none',6,'stroke="#ffbf69" stroke-width="'+(2.3*d)+'"'):'')+'</g>'
 }
 if(template){
  const ghost=p=>box(p.x,p.y,p.w,p.h,'none',0,'stroke="#597780" stroke-dasharray="4 3" stroke-width=".4"')
  body+=g.rails.map(ghost).join('')
  if(options.tiles)return body
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+(W+20)+'mm" height="'+(H+46)+'mm" viewBox="'+[-L-10,-U-10,W+20,H+46].join(' ')+'">'+body+path('M'+(-L)+' '+(B+10)+'h100m-100 -3v6m100 -6v6','#111',.4)+label(-L+50,B+20,'100 mm check',5,'#111')+label(g.cx,B+30,'SnapPanel · Dashed rails and image · No drill locations',Math.min(5,W/39),'#111')+'</svg>'
 }
 const dim=(x,y,length,str,ang)=>at(x,y,turn(ang,path('M'+(-length/2)+' 0h'+length+'M'+(-length/2)+' '+(-6*d)+'v'+(12*d)+'M'+length/2+' '+(-6*d)+'v'+(12*d),muted,d)+box(0,0,(str.length*10+22)*d,26*d,paper?'white':'#152d3a',6*d)+label(0,5*d,str,15*d,c)))
 body+=dim(g.cx,-U-27*d,W,mm(W),0)+dim(-L-27*d,g.cy,H,mm(H),-90)
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[-L-margin,-U-margin,W+margin*1.35,H+margin*1.42].join(' ')+'" role="img" aria-label="Pilot-facing layout, '+mm(W)+' wide by '+mm(H)+' high">'+body+'</svg>'
}
