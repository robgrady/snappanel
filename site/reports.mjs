// One public issue per attempt, including retests. Never trust user HTML.
export const repo='https://github.com/robgrady/snappanel'
export const endpoint='https://api.github.com/repos/robgrady/snappanel/issues'
export const outcomes=['Works','Partial','Failed','Blocked']
export const stages={Print:'Physical print',Bench:'Bench fit',Inputs:'Electrical / inputs',Rig:'Mounted hardware',DCS:'DCS session',Session:'Pilot use'}
export const hosts=['Bench only','MONSTERTECH MTS','SimFab','Desk','Other']
export const labels={'sp-stop':'Stop use','sp-needs-info':'Needs details','sp-reproduced':'Reproduced','sp-retest':'Retest requested','sp-reviewed':'Reviewed'}
const clean=s=>String(s??'').replace(/[\s\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g,' ').trim()
export function draft(d){
 const outcome=d.outcome
 const title='[Build] '+d.id+' · '+outcome+' · '+clean(d.part).slice(0,72)+(d.stop?' · STOP':'')
 const body=['SnapPanel build report v1','',
  ...Object.entries({Feature:d.id,Outcome:outcome,Stage:d.stage,Rig:d.rig,Part:d.part,Revision:d.revision,Stop:d.stop?'Yes':'No',Retest:d.previous?'#'+d.previous:'Original'}).map(([k,v])=>'- '+k+' — '+clean(v)),
  '', '### Setup and steps',clean(d.setup),'','### Expected',clean(d.expected),'','### Observed',clean(d.observed),
  ...(d.evidence?['','### Measurements or evidence',clean(d.evidence)]:[]),
  ...(d.view?['',d.view.includes('/snappanel/build/')?'### Assembly step':'### Planner view',d.view]:[])].join('\n')
 return {title,body}
}
export function parse(issue,ids){
 if(issue.pull_request||!Number.isSafeInteger(issue.number)||issue.number<1)return null
 const tags=new Set((issue.labels||[]).map(l=>l.name??l))
 if(tags.has('invalid')||tags.has('duplicate'))return null
 const lines=(issue.body||'').replace(/\r/g,'').trim().split('\n')
 if(lines[0]!=='SnapPanel build report v1')return null
 const fields={}
 for(const line of lines.slice(1)){
  if(line.startsWith('### '))break
  const kv=/^- ([A-Za-z]+) — (.+)$/.exec(line)
  if(kv){if(Object.hasOwn(fields,kv[1]))return null;fields[kv[1]]=kv[2].trim()}
 }
 const {Feature:id,Outcome:outcome,Stage:stage,Rig:rig,Part:part,Revision:revision,Stop:stop,Retest:retest}=fields
 if(!ids.has(id)||!outcomes.includes(outcome)||!Object.hasOwn(stages,stage)||!hosts.includes(rig)||!part||!revision||!['Yes','No'].includes(stop))return null
 if(!['Setup and steps','Expected','Observed'].every(h=>{const i=lines.indexOf('### '+h);return i>=0&&lines[i+1]?.trim()&&!lines[i+1].startsWith('###')}))return null
 const previous=/^#[1-9]\d{0,8}$/.test(retest)?Number(retest.slice(1)):null
 const hold=stop==='Yes'||tags.has('sp-stop')
 const status=hold?'Stop use':Object.entries(labels).find(([key])=>tags.has(key))?.[1]||'New'
 return {number:issue.number,id,outcome,stage,rig,part:clean(part).slice(0,85),revision:clean(revision).slice(0,65),hold,previous,status,closed:issue.state==='closed',date:String(issue.created_at||'').slice(0,10)}
}
export async function loadReports(ids,request=fetch){
 const list=[],seen=new Set()
 let skipped=0
 for(let page=1;page<=5;page++){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),10000)
  try{
   const r=await request(endpoint+'?state=all&sort=updated&direction=desc&per_page=100&page='+page,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
   if(!r.ok)throw Error('Unavailable')
   const rows=await r.json()
   if(!Array.isArray(rows))throw Error('Unexpected response')
   for(const row of rows){
    if(seen.has(row.number)||row.pull_request)continue
    seen.add(row.number)
    const report=parse(row,ids)
    if(report)list.push(report)
    else if(row.title?.startsWith('[Build]')&&!(row.labels||[]).some(l=>['invalid','duplicate'].includes(l.name??l)))skipped++
   }
   if(rows.length<100)return {list,skipped,limited:false}
  }finally{clearTimeout(timer)}
 }
 return {list,skipped,limited:true}
}
