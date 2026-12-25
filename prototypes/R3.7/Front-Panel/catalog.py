"""Build the static module catalog from modules.csv. No external dependencies."""
from pathlib import Path
import csv,html,json
folder=Path(__file__).resolve().parent
from library import build
labels,rows,records=build()
assert len({r[0] for r in rows})==len(rows) and all(len(r)==6 for r in rows)
template='''<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Front panel · SnapPanel</title>
<style>
*{box-sizing:border-box}body{font:15px/1.5 system-ui,sans-serif;color:#122e32;margin:0;background:#f6f7f3}header{background:#112e33;padding:16px 5%;display:flex;align-items:center;gap:20px;flex-wrap:wrap}header a{color:#e5fff5;text-decoration:none;font-weight:620}header a:first-child{margin-right:auto;font-size:19px}main{width:90%;max-width:1210px;margin:30px auto 70px}h1,h2,h3,p{margin:6px 0 10px}h1,h2{letter-spacing:-.03em;line-height:1.14}h1{font-size:clamp(32px,4vw,46px)}h2{font-size:27px}p{max-width:850px;color:#405a59}small{color:#006452;font:700 12px monospace;letter-spacing:1px}a{color:#006654;font-weight:620;text-underline-offset:3px}.options{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin:25px 0}.option{background:white;overflow:hidden;border-radius:10px;border:1px solid #cad9d4}.option div{padding:6px 16px 16px}.option p{font-size:14px}.option img{width:100%;display:block}.option h3{font-size:18px;margin-bottom:0}section{margin:30px 0 20px}.filters{display:flex;gap:8px;flex-wrap:wrap;margin:15px 0}button,select{font:600 14px system-ui;color:#173637;border:1px solid #b9cbc6;background:white;padding:9px 12px;border-radius:6px;cursor:pointer}button[aria-pressed=true]{background:#006552;color:white;border-color:#006552}table{width:100%;border-collapse:collapse;background:white;font-size:14px}td,th{text-align:left;padding:10px 12px}td:first-child,td:nth-child(2){font-weight:650}td:first-child{color:#006351}td:nth-child(2){width:28%}tr:nth-child(even){background:#e8efeb}th{background:#133337;color:white}#total{font-weight:650;color:#155243}.note{padding:13px 17px;border-left:4px solid #b46a29;background:#f7ecdc;margin:20px 0;max-width:none}
@media(max-width:780px){.options{grid-template-columns:1fr}.option img{width:100%}main{width:94%}header{font-size:13px;gap:10px}header a:first-child{font-size:16px}thead{display:none}td,td:nth-child(2){display:block;width:100%;padding:1px 12px}td:first-child{padding-top:12px}td:last-child{padding-bottom:12px}td:nth-child(2){font-size:16px}td:nth-child(n+3):before{content:attr(data-title) "  ";color:#55736e;font-weight:600;font-size:12px}}[hidden]{display:none!important}
</style></head><body><header><a data-layout="" href="../SnapPanel-R37-Cockpit.html">← SnapPanel</a><a href="reference-index.csv">References</a><a href="modules.csv">Module CSV</a><a href="../SnapPanel-R37-Guide.pdf#page=17">Guide</a><a href="https://github.com/robgrady/snappanel/tree/main/prototypes/R3.7/Front-Panel/">CAD ↗</a></header>
<main><small>FRONT PANEL &nbsp; / &nbsp; FP 0.1</small><h1>Choose an instrument by function</h1>
<p>Open a module to compare hardware, maker designs and adapter evidence. Five upper bays share a fixed bridge. A bay can take a display, a keypad or a pair of round gauges. The four smaller panels below can change independently. Open a layout in 3D and use <b>Give feedback</b> to suggest a module by ID.</p>
<p class=note><b>PH-X2B · Des’s gauges</b> &nbsp; <a href="https://robgrady.github.io/snappanel/front/gauges/">See both cases over the beam</a> · <a href="https://robgrady.github.io/snappanel/front/gauges/?view=section">Inspect the side section</a> · <a href="https://robgrady.github.io/snappanel/front/gauges/PH-X2B-Fit.zip">Get the fit kit</a></p>
<p class=note><b>RW-01 fit study</b> &nbsp; <a href="https://robgrady.github.io/snappanel/front/lab/">Explore the Phantom and universal RWR in 3D</a> · <a href="https://robgrady.github.io/snappanel/front/lab/?view=op">Check OpenPhantom gauge depth</a> · <a href="https://robgrady.github.io/snappanel/front/lab/RW-01-Kit.zip">Print the kit</a></p>
<h2>OpenPhantom Cockpit Project</h2><p>The dedicated team behind <a href="https://github.com/Biggus22/OpenPhantom">OpenPhantom</a> is working to build fully functional F-4 Phantom simulator cockpits for DCS World. Their goal is to make a complete cockpit practical to build at home.</p>
<p>Thanks to <a href="https://github.com/Biggus22">Biggus</a> for the pilot panels and X27 board files, and to <a href="https://github.com/Des-mundo">Des</a> for the altimeter and vertical-speed indicator models. <a href="https://github.com/robgrady/snappanel/blob/main/prototypes/R3.7/Front-Panel/RWR/CREDITS.md">Explore the team’s designs ↗</a></p>
<div class=options>'''
for key,title,words in [('glass','Four MFDs and a UFC','Four multifunction displays flank the up-front controller. This is the default cockpit.'),('hybrid','Six gauges and two MFDs','Three pairs of primary flight instruments fill the center. Two displays stay outboard.'),('steam','Ten steam gauges','Two engine gauges on the left and two navigation gauges on the right complete the six-pack.')]:
 template+=f'<article class=option><a data-layout="{key}" href="../SnapPanel-R37-Cockpit.html#view=front&amp;panel={key}"><img src="{key}.png" alt="{title}"></a><div><h3>{title}</h3><p>{words}</p><a data-layout="{key}" href="../SnapPanel-R37-Cockpit.html#view=front&amp;panel={key}">Open in 3D →</a></div></article>'
template+='''</div><p class=note><b>Fit study only.</b> The full cockpit uses SimFab or MTS supports. The desk pods have no front bridge. Upper bays allow 194 × 204 mm on 203 mm centers. The 88 mm rings show gauge bezels. Measure the selected devices before defining holes or depth.</p>
<section><h2>Module catalog</h2><p>“All” covers the three previews. Candidate bays are alternatives for review. A display or gauge needs its own data and power path. The F board handles passive switches only.</p>
<div class=filters><input id=search type=search aria-label="Search modules or makers" placeholder="Search modules or makers" style="font:inherit;border:1px solid #abc7bc;border-radius:6px;padding:7px 10px;max-width:100%"><select id=group aria-label="Module group"><option value="">All groups</option>'''
for g in dict.fromkeys(r[1] for r in rows):template+='<option>'+html.escape(g)+'</option>'
template+='''</select><button data-list="all" aria-pressed=true>All modules</button><button data-list="modeled">In the previews</button><button data-list="future">Candidates</button></div>
<p id=total aria-live=polite></p><table><thead><tr><th>ID</th><th>Module</th><th>Bay</th><th>Interface</th><th>Layout</th></tr></thead><tbody>'''
refs=json.loads((folder/'references.json').read_text())
for row in rows:
 template+='<tr data-makers="'+html.escape(' '.join(refs[k]['name'] for k in records[row[0]]['references']))+'" data-group="'+html.escape(row[1])+'" data-type="'+('future' if row[5]=='Candidate' else 'modeled')+'">'+''.join('<td data-title="'+html.escape(labels[i])+'">'+(('<a class="module" href="modules/'+records[row[0]]['slug']+'/index.html">'+html.escape(row[i])+'</a>') if i==2 else html.escape(row[i]))+'</td>' for i in [0,2,3,4,5])+'</tr>'
template+='''</tbody></table></section><p>Use the <a href="https://github.com/robgrady/snappanel/issues/new?title=Front%20panel%20module%20proposal">module proposal form</a> to share a device, its measured face and depth, desired bay, mounting pattern, cable exit and controller. Posting a public issue requires GitHub sign-in.</p>
<script>
const group=document.getElementById('group'),items=[...document.querySelectorAll('[data-type]')],buttons=[...document.querySelectorAll('[data-list]')]
const search=document.querySelector('#search');search.oninput=()=>filter();let list='all'
function filter(){let n=0;for(const r of items){r.hidden=!!(!(r.textContent+' '+r.dataset.group+' '+r.dataset.makers).toLowerCase().includes(search.value.trim().toLowerCase())||group.value&&group.value!==r.dataset.group||list!=='all'&&list!==r.dataset.type);if(!r.hidden)n++}
document.getElementById('total').textContent=n+' of '+items.length+' modules'+(n?'':' · Change a filter to see more')
buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.list===list))}
buttons.forEach(b=>b.onclick=()=>{list=b.dataset.list;filter()});group.onchange=filter;filter()
const host=new URLSearchParams(location.search).get('rig')
for(const a of document.querySelectorAll('.module')){let u=new URL(a.href);u.search=location.search;a.href=u.href}
for(const a of document.querySelectorAll('[data-layout]')){
 let u=new URL(a.href);u.search=location.search;u.searchParams.set('rig',host==='mts'?'mts':host==='desk'&&!a.dataset.layout?'desk':'simfab');a.href=u.href
}
</script></main></body></html>'''
(folder/'index.html').write_text(template)
print(len(rows),'modules',sum(r[5]!='Candidate' for r in rows),'modeled')
