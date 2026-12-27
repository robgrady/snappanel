import {execFileSync} from 'node:child_process'
import {buildSync} from 'esbuild'
import {mkdirSync, readdirSync, readFileSync, writeFileSync, statSync} from 'node:fs'
import {resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {reference} from '../flight/reference.mjs'
import {fleet} from './fleet.mjs'
import {aircraftControls, instruments, starters} from '../../prototypes/R3.7/Source/aircraft.js'
import {pairs} from '../../prototypes/R3.7/Front-Panel/dials.js'

const assemblyLimits=new Map(JSON.parse(readFileSync('../quality/assembly-limits.json','utf8')).flatMap(g=>g.ids.map(id=>[id,g.message])))
const holds=JSON.parse(readFileSync('../quality/holds.json','utf8'))
const base='../prototypes/R3.7/'
const read=file=>readFileSync(file,'utf8')
const json=file=>JSON.parse(read(file))
const bays='LI1 LI2 LO1 LO2 LO3 LO4 LO5 LO6 RI1 RI2 RO1 RO2 RO3 RO4 RO5 RO6'.split(' ')
const side=id=>id.startsWith('L')?'Left console':'Right console'
const zone=id=>['L','R'].includes(id)?side(id):'Front panel'
const cockpit=(type,view)=>'../?rig=RIG&aircraft='+type+'#view='+view
const downloads='https://github.com/robgrady/snappanel/releases/download/'
const release=downloads+'f4e-r4/'
const pilot='https://robgrady.github.io/f4e-pilot-panel/'
const main='../front/phantom/?seat='
const seat=(who,key,variant)=>main+who+'&rig=HOST'+(key?'&part='+key:'')+(variant==='DMAS'?'&variant=dmas':'')
const terms=p=>[p.face,p.footer,p.dial,...(p.codes||[]),...(p.controls||[]).map(c=>c.label||c.n),...(p.windows||[]).map(w=>w.name)].filter(Boolean).join(' ')
const labels={model:'3D models',print:'Print files',wire:'Wiring',guide:'Build guides',extra:'Reference'}
const directory='dist/aircraft/'

// Each action is [resource type, label, destination]. A blank file is never a download.
function check(href){
 if(href.startsWith('https://'))return
 const file=resolve(directory,href.split(/[?#]/)[0])+(/\/$/.test(href.split(/[?#]/)[0])?'/index.html':'')
 assert(file.startsWith(resolve('dist')+'/')&&statSync(file).size>0,href)
}
function compact(a,p,group,boards,sheets,index){
 const {code,station,kind: name,rows}=p
 const source=group?'pilot':'modules'
 const id=source+'-'+code
 const dir=group?'../pilot/'+group.k+'/':'../modules/'
 const stl=dir+(rows?'Print/':'Front/')+code+'.stl'
 const type=group?'kit'+group.k:a.first
 let url=cockpit(type,rows?'arrange':'front')
 if(rows){
   if(group){
     const plan=bays.map(b=>b===station?p.id:group.data.find(x=>x.station===b&&x.active).id)
     url=url.replace('#','&plan='+plan.join('.')+'#')
   }
   url+='&pick='+p.id+'&bay='+station
 }else if(!p.active)url=url.replace('#','&panel='+type+code.slice(3)+'#')
 if(code.startsWith('BU-')&&p.active&&!rows)url+='&panel=kitBUcompact'
 const actions=[['model','In cockpit',url],
   ['print','STL',stl],['print','3MF',dir+(group?p.file:'Plates/'+code+'-Kit.3mf')],
   ['print',group?'STEP':'Blank STEP',dir+'STEP/'+code+(group?'':'-Blank')+'.step']]
 if(code==='BU-X3')actions.push(['model','D1 upgrade',cockpit(type,'front&detail=vdi')],
     ['extra','D1 model and BOM','../vdi/'])
 const wired=boards.get(id)?.circuits.length
 assert.equal(sheets[id].includes('Wiring'),!!wired,id)
 if(wired)actions.push(['wire','PCB map','../pcb/#'+id],['wire','Panel CSV','files/'+id+'-Wiring.csv'])
 if(id==='modules-VP-04'||id==='pilot-HG-02'){
   actions.push(['guide','Step by step','../build/'+(code==='HG-02'?'HG-02.html':'')],
     ['guide','Paper PDF','../build/'+code+'-Paper.pdf'],['print','Print pack','../build/'+code+'-Print.zip'],
     ['wire','Carrier','../pcb/carrier/#kit='+code+'&step=1'])
 }
 actions.push(['guide','Set PDF',dir+'Workshop.pdf'],['extra','Panel details','../'+source+'/#'+code],
   ['extra','Parts CSV','files/'+id+'-Parts.csv'])
 if(group){
   actions.push(['print','Template',dir+'Templates.pdf#page='+(index+1)])
   if(p.windows?.length) actions.push(['print','Inserts',dir+'Inserts.pdf'])
 }
 return {id,code,name,station,seat:a.id==='f4e'?'Pilot':undefined,area:rows?side(station):'Front panel',collection:group?'Pilot kit':'Side kit',
   note:(p.note||'')+(!wired?' No wired controls are listed for this face.':''),terms:terms(p),actions,stl}
}

function layout(a){
 const {layout}=a,spec=instruments[layout],plan=starters[layout].code.split('.')
 const titles=new Map(json(base+'Source/stations.json').map(p=>[p.id,p.title]))
 for(const [i,title] of spec.titles.entries())titles.set('X'+(i+1),title||pairs[i].join(' / '))
 for(const [i,id] of bays.entries())titles.set(id,aircraftControls[plan[i]]?.name||titles.get(plan[i]))
 for(const code of [...bays,'X1','X2','X3','X4','X5','F1','F2','F3','F4','F5']){
   const i=bays.indexOf(code),front=i===-1
   const compact=layout==='f14'?'&panel=f14classic':''
   const view=front?'front':'arrange&pick='+plan[i]+'&bay='+code
   a.items.push({id:'bay-'+code,code,name:titles.get(code),area:front?'Front panel':side(code),collection:'Starter layout',
     note:layout==='f14'&&code==='X3'?'Compact F-14B starter. The detailed analog VDI is listed separately.':front?spec.note:starters[layout].note,layout:true,
     actions:[['model',front?'Front panel':'Arrange bay',cockpit(layout,view+compact)],['model','Pilot view',cockpit(layout,'pilot'+compact)],
       ['extra','Station map','../stations.html?rig=RIG&aircraft='+layout+'#map=wire&station='+code]]})
 }
}

function phantom(a,replicas,sheets){
 a.views.push(['Pilot cockpit',seat('pilot')],['WSO cockpit',seat('wso')],['Tandem cockpit','../tandem/?rig=HOST'])
 a.links.push(['Print bench','../front/print/'],['Parts and wiring','../front/assembly/'],
   ['All R4 print kits (ZIP)',release+'F-4E-STL-R4.zip'],['OpenPhantom','../front/openphantom/'],['P05 workshop',pilot],
   ['Panel connections (PDF)',release+'Panel-Connections.pdf'],['Instrument atlas','../front/instruments/'],
   ['Pilot fit guides (PDF)',downloads+'f4e-pilot-03/Pilot-03-Guides.pdf'],
   ['WSO fit guides (PDF)',downloads+'f4e-wso-02/WSO-Guides.pdf'])
 const catalog=json('phantom/r4/catalog.json').modules
 for(const p of json('phantom/r2/assemblies.json')){
   const {key:id,name,region,variant}=p
   const rear=id.startsWith('WS-'),info=catalog[id],other=replicas.get(id)
   check('../front/print/bank/'+id+'.zip')
   assert(info.parts.length&&info.ports)
   const detail='../front/assembly/#'+id
   const actions=[['model','Assembly',detail],['guide','R4 guide PDF','../flight/guides/'+id+'.pdf'],['guide','R4 BOM · Excel','../flight/bom/'+id+'.xlsx']]
   if(!['WS-grip','WS-ahc','WS-throt'].includes(id))actions.push(['model','In cockpit',seat(rear?'wso':'pilot',id,variant)])
   actions.push(['print','Browse STLs','../front/print/#'+id],['print','R4 ZIP',release+id+'-R4.zip'],
     ['wire','Parts and wiring',detail+'~wiring'],['guide','Assembly steps',detail+'~build'],
     ['extra','Review & feedback',detail+'~feedback'])
   if(['FP-30','WS-09','PH-comm'].includes(id))actions.push(['guide','Mount PDF',release+id+'-Mount.pdf'])
   if(['FP-30','WS-09'].includes(id))actions.push(['guide','Waltham PDF',downloads+'f4e-r3/Waltham-Guide.pdf'])
   if(id==='FP-04')actions.push(['extra','ADI comparison','../front/adi/'])
   if(other){
     actions.push(['extra','W2 pads','files/w2-'+id+'-Pads.csv'],['extra','W2 BOM','files/w2-'+id+'-BOM.csv'])
     if(sheets[id].includes('Wiring-Screen'))actions.push(['extra','W2 physical','files/w2-'+id+'-Wiring-Physical.csv'],['extra','W2 screen','files/w2-'+id+'-Wiring-Screen.csv'])
     actions.push(['extra','W2 kit','../workshop/'+id+'.zip'],['extra','W2 guide','../workshop/'+id+'.pdf'],['extra','Planner','../planner/#'+id])
     replicas.delete(id)
   }
   const area=['WS-grip','WS-ahc','WS-throt'].includes(id)?'Controls':zone(region)
   a.items.push({id,code:id,name:id==='FP-30'?'Waltham eight-day clock':name,area,seat:rear?'WSO':'Pilot',collection:'R4 assembly',r4:true,
     variant:variant==='Both'?undefined:variant,terms:terms(p)+(['FP-30','WS-09'].includes(id)?' Waltham A-13A-1 8 day clock':''),
     actions,note:[info.parts.length+' print entries',...info.ports].join(' · ')})
 }
 a.items.push({id:'P05',code:'P05',name:'Weapons control panel',area:'Front panel',seat:'Pilot',collection:'P05',
   note:'Use the P05 harness and controller together. Keep this wiring separate from the WSO and WAGO circuits.',terms:'stores interval lower centre armament',
   actions:[['model','In cockpit','../tandem/?rig=HOST&view=p05'],['model','Parts viewer',pilot],
     ['print','Print ZIP',pilot+'P05-Print.zip'],['wire','Wires CSV',pilot+'P05/Electrical/Wires.csv'],
     ['guide','Build PDF',pilot+'P05/Build%20guide.pdf'],['extra','BOM',pilot+'P05/P05%20BOM.csv']]})
 for(const p of json('phantom/open/catalog.json')){
   const {key:id,name,source,variant}=p
   const actions=[['model','Inspect in 3D','../front/openphantom/#'+id],['extra','Original project ↗',source],['extra','Review PDF',downloads+'openphantom-review-1/OpenPhantom.pdf']]
   if(p.rows&&/STL files/.test(p.note))actions.push(['print','Source STLs ↗',source])
   for(const [file,url] of Object.entries(p.links)){
     if(/schematic/i.test(file))actions.push(['wire','Schematic ↗',url])
     if(/\.step$/i.test(file))actions.push(['model','STEP ↗',url])
     if(/^gerber/i.test(file))actions.push(['wire',/thumbwheel/i.test(file)?'Thumbwheel Gerbers ↗':'Gerbers ↗',url])
     if(/^bom/i.test(file))actions.push(['extra','BOM ↗',url])
     if(/\.ino$/i.test(file))actions.push(['extra','Arduino sketch ↗',url])
     if(/^(readme|vvi)\.md$/i.test(file))actions.push(['extra','Project notes ↗',url])
   }
   a.items.push({id,code:id,name,area:variant,collection:'OpenPhantom',op:true,actions,note:p.note})
 }
}

export function publishAircraft(){
 const sheets=JSON.parse(execFileSync(process.env.PYTHON||'python3',['-B','aircraft/schedules.py'],{encoding:'utf8'}))
 const groups=json('dist/pilot/library.json'),first=json('dist/modules/panels.json')
 const boards=new Map(json('dist/pcb/allocations.json').map(b=>[b.key,b]))
 const replicas=new Map(json(base+'Pilot/Replica/data.json').map(p=>[p.key,p]))
 const releases=new Map(json('b1/data/list.json').map(m=>[m.id,m]))
 const b2=new Map(json('b2/data/list.json').map(m=>[m.id,m]))
 const used=new Set()
 const planes=fleet.map(config=>{
   const a={...config,items:[],views:[],links:[]}
   const group=groups[a.kit]
   if(a.id==='f4e')phantom(a,replicas,sheets)
   else {
     const type=a.layout|| (group?'kit'+a.kit:a.first)
     a.views.push([a.id==='f4n'?'Mixed F-4 cockpit':'3D cockpit',cockpit(type,'pilot')])
     if(a.id!=='f4n')a.views.push(['Front panel',cockpit(type,'front')])
     a.views.push(['Side consoles',cockpit(type,'arrange')])
   }
   for(const [id,p] of replicas){
     if(p.air!==(a.id==='f16c'?'VP':a.kit))continue
     if(id==='vdi'){
       a.items.push({id,code:'VDI · D1',name:p.name,area:zone(p.region),seat:'Pilot',collection:'Replica workshop',
         replica:p,terms:terms(p)+' BARO SET VDI CONT contrast dual rotaries vertical display indicator',
         note:'D1 uses a new carrier and cut pattern. The rear loom is illustrative. Keep W2 hardware and files separate.',
         actions:[['model','Interactive VDI','../vdi/'],['model','In cockpit',cockpit('kitBU','front&detail=vdi')],['model','Planner','../planner/#vdi'],
           ['print','D1 STL, 3MF & STEP','../vdi/VDI-D1.zip'],['print','Template','../vdi/Template.pdf'],
           ['wire','D1 connections','../vdi/Connections.csv'],['guide','D1 guide','../vdi/Guide.pdf'],
           ['guide','D1 BOM · Excel','../vdi/VDI-D1-BOM.xlsx'],['extra','Materials CSV','../vdi/Materials.csv'],
           ['extra','D1 parts list','../vdi/Parts.csv'],['extra','Cockpit reference ↗',p.source],
           ['extra','W2 workshop','../workshop/#vdi'],['extra','W2 archive','../workshop/vdi.zip']]})
       replicas.delete(id)
       continue
     }
     const retired=['PH-stores','PH-interval'].includes(id)
     const note=retired?'Earlier layout. Use P05 for the current pilot weapons panel.':p.note
     const guide='../workshop/#'+id
     const wiring=sheets[id].filter(x=>x!=='BOM').map(x=>['wire',({Pads:'PCB pads','Wiring-Physical':'Physical CSV','Wiring-Screen':'Screen CSV'})[x],'files/w2-'+id+'-'+x+'.csv'])
     a.items.push({id,code:id,name:p.name,area:zone(p.region),collection:'Replica workshop',seat:'Pilot',
       replica:p,note,terms:terms(p),actions:[
         ['model','Planner','../planner/#'+id],['print','STL & 3MF kit','../workshop/'+id+'.zip'],
         ...wiring,['guide','Step by step',guide],['guide','Guide PDF','../workshop/'+id+'.pdf'],['extra','BOM CSV','files/w2-'+id+'-BOM.csv']]})
     replicas.delete(id)
   }
   if(['f14b','f14bu'].includes(a.id)){
     const v=a.id==='f14b'?'B':'BU',type=v==='B'?'f14':'kitBU'
     a.views.splice(2,0,['RIO station',cockpit(type,'front&panel=kit'+v+'Rio')])
     a.links.unshift(['All instrument BOMs',downloads+'flightdeck-h1/Instrument-BOMs.zip'])
     for(const p of json('flight/data/list.json').filter(m=>m.use.includes(v))){
       if(p.key==='vdi')continue
       const id=p.key,prior=a.items.find(m=>m.id===id)
       const dest='../flight/?variant='+v
       const panel=p.station==='RIO'?'kit'+v+'Rio':type
       const actions=[
        ['model','Expanded model',dest+'#'+id],
        ['model','In cockpit',cockpit(type,'front&panel='+panel+'&detail='+id)],
        ['print','STL, 3MF & STEP',p.url],
        ['wire','Wiring and pin map',dest+'&sheet=Wiring#'+id],
        ['guide','Build PDF',id==='hsd'?'../flight/HSD-Guide.pdf':'../flight/guides/'+id+'.pdf'],
        ['guide','BOM · Excel',id==='hsd'?'../flight/H1-hsd.xlsx':'../flight/bom/'+id+'.xlsx'],
        ['extra','Cockpit reference ↗',reference(p,v)]]
       if(prior){
        for(const [cat,label,link] of prior.actions){
          if(id==='hsd'&&label!=='Planner')continue
          if(label==='Planner'||['PCB pads','Physical CSV','Screen CSV','Guide PDF'].includes(label))actions.push(['extra',label,link])
        }
       }
       const m=prior||{id,name:p.name,area:zone(p.region),seat:p.station,terms:p.name}
       Object.assign(m,{code:p.id,name:p.name,collection:'Instrument workshop',flight:true,actions,
        note:'Unpowered fit study · '+Math.round(p.w*10)/10+' × '+Math.round(p.h*10)/10+' mm. '+(prior?'Use the current kit for the printed parts. The planner and older reference sheets use W2.':'Verify hardware, labels and wiring against the selected station.')})
       if(!prior)a.items.push(m)
     }
   }
   if(group){
     group.data.forEach((p,i)=>a.items.push(compact(a,p,group,boards,sheets,i)))
     a.links.push(['Pilot kit ZIP',downloads+'build-b2/'+group.zip],['Kit parts list','../pilot/'+a.kit+'/Shopping.csv'],
       ['Kit wiring view',cockpit('kit'+a.kit,'wire')])
   }
   const small=first.filter(p=>a.name.startsWith(p.family+' '))
   for(const p of small)a.items.push(compact(a,p,null,boards,sheets))
   if(small.length){
     const f4=a.id.startsWith('f4')
     a.links.push([f4?'Mixed F-4 side kit ZIP':'Side kit ZIP','../modules/SnapPanel-'+(f4?'F-4':small[0].family)+'.zip'])
   }
   if(a.layout)layout(a)
   if(['f14b','f14bu','f4e'].includes(a.id)){
     const variant=a.id==='f14b'?'B':a.id==='f14bu'?'BU':''
     const path='../bench/'+(variant?'?variant='+variant:'')+'#'
     a.links=a.links.filter(([title])=>title!=='All instrument BOMs')
     a.links.unshift(['B1 print sets',path+(variant?'hsd':'FP-04')],['B1 BOMs · check superseded parts','../bench/#standard'])
     for(const m of a.items){
       if(!m.r4&&!m.flight&&m.id!=='vdi')continue
       const row=releases.get(m.id)
       assert(row,'Missing B1 '+m.id)
       m.actions=m.actions.filter(([type,title])=>!(type==='guide'&&/BOM|R4 guide|Build PDF|D1 guide/.test(title)||type==='print'&&/ZIP|3MF/.test(title)))
       m.actions.unshift(['print','Browse B1 parts',path+m.id],['print','B1 fit kit ZIP',row.kit],
        ['guide','B1 build PDF','../bench/guides/'+m.id+'.pdf'],['guide','B1 BOM · Excel','../bench/bom/'+m.id+'.xlsx'])
       m.note='B1 · '+row.count+' pieces on '+row.plates+' plates. '+m.note.replace(/^\d+ print entries · /,'')
     }
   }
   for(const p of a.items){
    const id=(p.layout?a.id+'-':'')+p.id,q=b2.get(id)
    if(!q)continue
    used.add(id);p.b2=id
    const path='../bench/#'+id
    p.note='B2 · '+q.count+' pieces on '+q.plates+' plates. '+(q.rev==='Layout'?'Starter adaptation. ':q.rev==='PTID'?(id==='rio-ptid'?'20 buttons and separate selector inputs. ':'Three momentary inputs. ')+'Replaces the earlier fit pattern. ':'')+p.note.replace(/^B1 · .*?plates\. /,'')
    p.actions=p.actions.filter(([t,n])=>!n.startsWith('B1')&&!n.includes('Browse B1')&&!['STL','3MF'].includes(n))
    p.actions.unshift(['model','B2 assembly',path],['print','Browse STLs',path],['print','B2 fit kit ZIP',q.kit],['guide','B2 build PDF','../bench/guides/'+id+'.pdf'],['guide','B2 BOM · Excel','../bench/bom/'+id+'.xlsx'])
    if(assemblyLimits.has(id)){
      p.note=assemblyLimits.get(id)+(assemblyLimits.get(id).startsWith('Hold 06 tray')?' Skip older tray steps and any plate containing the tray. ':' ')+p.note
      p.actions=p.actions.filter(([,label])=>!['B2 build PDF','B2 fit kit ZIP'].includes(label))
      p.actions.unshift(['guide','Assembly restriction','../quality/#'+id])
    }
    if(id==='pilot-HG-02'||id==='modules-VP-04'){
      p.actions=p.actions.filter(([,label])=>label!=='B2 build PDF')
      p.actions.push(['guide',id==='modules-VP-04'?'Face review PDF':'Bench guide PDF','../build/'+id.slice(-5)+'-Build.pdf'])
    }
    if(holds[id]){
      p.hold=holds[id]
      p.note='Archived B2 layout. Use this version for visual comparison only.'
      p.actions=p.actions.filter(([kind])=>kind==='model')
      p.actions.unshift(['extra','Archived files and limitations','../bench/#'+id])
    }
    if(q.ports&&!holds[id])p.actions.unshift(['wire','Trace inputs','../bench/?trace=1#'+id])
   }
   if(a.items.some(m=>m.b2))a.links.unshift(['B2 print sets','../bench/#'+a.items.find(m=>m.b2).b2],['B2 BOMs · check holds','../bench/#standard'])
   assert(a.items.length&&a.items.every(p=>p.name&&p.area))
   assert.equal(new Set(a.items.map(p=>p.id)).size,a.items.length)
   if(a.featured)assert(a.items.some(p=>p.id===a.featured))
   for(const p of a.items)if(['LI1','LI2'].includes(p.station)||['bay-LI1','bay-LI2'].includes(p.id)){
    p.note='Hold the 06 tray installation in paired eight-row bays. '+p.note
    p.actions.push(['extra','Short tray correction','../hardware/#short'])
   }
   for(const p of a.items)for(const [kind,,href] of p.actions){assert(labels[kind]);check(href)}
   for(const [,href] of [...a.views,...a.links])check(href)
   return a
 })
 assert.equal(replicas.size,0)
 assert.deepEqual([...b2.keys()].filter(k=>!used.has(k)),[])
 assert.equal(planes.flatMap(a=>a.items).filter(p=>p.stl).length,boards.size)
 const models=readdirSync('dist/front').find(f=>/^models-[a-f0-9]+\.js$/.test(f))
 assert(models)
 mkdirSync(directory,{recursive:true})
 // Reuse the existing assembly bank. Load P05 and the OpenPhantom sources only on selection.
 writeFileSync(directory+'p05.bin',gzipSync(read('phantom/p05.json')))
 const js=buildSync({entryPoints:['aircraft/preview.js'],bundle:true,format:'esm',minify:true,write:false,target:'es2020'}).outputFiles[0].text
 writeFileSync(directory+'preview.js',js)
 const html=read('aircraft/index.html')
   .replace('@@STYLE@@',()=>read('aircraft/style.css'))
   .replace('@@DATA@@',()=>JSON.stringify({planes,labels,models}).replaceAll('<','\\u003c'))
   .replace('@@APP@@',()=>read('aircraft/app.js'))
   .replace('@@LICENSE@@',()=>[base+'Source/Three-license.txt',base+'Front-Panel/PH-X2/fflate-LICENSE.txt','phantom/open/LICENSE'].map(read).join('\n'))
 writeFileSync(directory+'index.html',html)
 console.log('Aircraft library',planes.map(a=>a.id+' '+a.items.length).join(', '))
 return planes
}
