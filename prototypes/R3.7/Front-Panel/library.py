"""One source per function. Product references can serve several functions."""
from pathlib import Path
import json,html,csv,re
from urllib.parse import urlencode
folder=Path(__file__).resolve().parent
labels=['ID','Group','Module','Proposed bay','Interface to check','Status']
keys=('id','group','name','bay','interface','layout')
e=html.escape
def read(p):return json.loads(p.read_text())
def build():
 refs=read(folder/'references.json')
 adapters=read(folder/'adapters.json')
 mods=sorted((read(p) for p in (folder/'modules').glob('*/module.json')),key=lambda v:v['id'])
 assert len(mods)==len({m['id'] for m in mods})==len({m['slug'] for m in mods})
 lookup={m['id']:m for m in mods}
 for a in adapters:
    assert a['reference'] in lookup[a['module']]['references']
    assert a['status'] in ['proposed','modeled','bench tested','installed']
    assert a['evidence'] and a['carrier'] and a['revision']
 for ref in refs.values():assert ref['url'].startswith('https://')
 rows=[[m[k] for k in keys] for m in mods]
 with (folder/'modules.csv').open('w',newline='') as f:
    w=csv.writer(f,lineterminator='\n');w.writerow(labels);w.writerows(rows)
 with (folder/'reference-index.csv').open('w',newline='') as f:
    w=csv.writer(f,lineterminator='\n');w.writerow(['Module ID','Function','Reference ID','Kind','Name','Source','Review note'])
    for m in mods:
        for k in m['references']:
            a=refs[k];w.writerow([m['id'],m['name'],k,a['kind'],a['name'],a['url'],a['note']])
 for m in mods:
    mid=m['id'];slug=m['slug']
    assert re.fullmatch('[a-z0-9-]+',slug)
    dest=folder/'modules'/slug
    assert read(dest/'module.json')==m
    assert len(m['references'])==len(set(m['references']))
    name=m['name']
    heading=mid+' · '+name
    path='https://robgrady.github.io/snappanel/front/'+slug+'/'
    propose='https://github.com/robgrady/snappanel/issues/new?'+urlencode({'title':mid+' · '+name+' — hardware reference','body':path+'\n\nMaker, model and revision\n\nOriginal link and reuse license\n\nIntended side, bay and carrier\n\nMeasured dimensions, hole pattern, mass and cable exit\n\nPower, data and simulator\n\nAdapter revision, checks and evidence\n'})
    summary=m['group']+' · '+m['bay']+' · '+m['layout']
    md=['# '+heading,summary,'**Interface**  '+m['interface'],'**Fit check**  '+m['review'],'[Review in browser]('+path+') · [Propose a reference]('+propose+')','## References']
    cards=''
    if any(k.startswith('op-') or k=='rw-01' for k in m['references']):
        cards+='<p>The dedicated <a href="https://github.com/Biggus22/OpenPhantom">OpenPhantom</a> team is working toward fully functional F-4 Phantom simulator cockpits for home builders. Thanks to <a href="https://github.com/Biggus22">Biggus</a> for the pilot panels and <a href="https://github.com/Des-mundo">Des</a> for the gauge models. <a href="https://github.com/robgrady/snappanel/blob/main/prototypes/R3.7/Front-Panel/RWR/CREDITS.md">Credits ↗</a></p>'
        md.append('The dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) is working toward fully functional F-4 Phantom simulator cockpits for home builders. Thanks to Biggus for the pilot panels and Des for the gauge models. [Contributions and sources](../../RWR/CREDITS.md)')
    for k in m['references']:
        a=refs[k];source=a['url']
        cards+='<article><small>'+e(a['kind'])+'</small><h3><a href="'+e(source)+'" target="_blank" rel="noopener">'+e(a['name'])+' ↗</a></h3><p>'+e(a['note'])+'</p></article>'
        md.append('['+a['name']+']('+source+') · '+a['kind']+'\n\n'+a['note'])
    if not cards:
        cards='<p>No external reference has been added yet. Suggest a design with its original link.</p>';md.append('Open for a first hardware or community reference.')
    evidence=[a for a in adapters if a['module']==mid]
    status='No adapter has verified fit. A product listing or a community build alone cannot establish compatibility.'
    if evidence:status=' • '.join(' / '.join(str(a[k]) for k in ['reference','carrier','revision','status','evidence']) for a in evidence)
    md+=['## Adapter evidence',status,'Edit [module.json](module.json) for this function. Reuse the [reference library](../../references.json) and record each tested combination in the [adapter log](../../adapters.json).']
    (dest/'README.md').write_text('\n\n'.join(md)+'\n')
    webpage=f"""<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>{e(heading)} · SnapPanel</title><style>
body{{margin:0;background:#f6f7f3;font:16px/1.55 system-ui;color:#163437}}main{{width:90%;max-width:920px;margin:32px auto 80px}}header{{background:#112e33;padding:15px 5%;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}}a{{font-weight:650;color:#006251;text-underline-offset:3px}}header a{{color:white;text-decoration:none}}h1,h2,h3,p{{margin:6px 0 12px}}h1{{font-size:clamp(28px,4vw,43px);letter-spacing:-1px;line-height:1.15}}h2{{font-size:23px;margin-top:24px}}small{{font:700 12px monospace;letter-spacing:1px;text-transform:uppercase;color:#096453}}article{{margin:11px 0;background:#fff;padding:15px 19px;border:1px solid #cbd9d5;border-radius:8px}}p{{color:#405756}}.fit{{background:#e1efe9;border-left:4px solid #09735c;padding:13px 18px}}.action{{display:inline-block;padding:10px 16px;color:white;background:#006552;text-decoration:none;border-radius:5px}}
</style></head><body>
<header><a id=back href="../../index.html">← All modules</a><a href="https://github.com/robgrady/snappanel/tree/main/prototypes/R3.7/Front-Panel/modules/{slug}">Project files ↗</a></header>
<main><small>{e(mid)} &nbsp; / &nbsp; {e(m['group'])}</small><h1>{e(name)}</h1>
<p>Reference position &nbsp; <b>{e(m['bay'])}</b> · {e(m['layout'])}<br>Interface &nbsp; <b>{e(m['interface'])}</b></p>
<p class=fit>{e(m['review'])}</p>
<a class=action id=place href="../../../SnapPanel-R37-Cockpit.html#view=arrange&amp;pick={mid}">Plan a side location</a>
<h2>Hardware and design references</h2>{cards}
<h2>Adapter checks</h2><p>{e(status)}</p><a href="{e(propose)}" rel="noopener" target="_blank">Suggest a reference or adapter on GitHub ↗</a>
<p>Share a model, revision, source and measurements. Review the draft before posting. Third-party designs remain subject to their owners’ licenses.</p>
</main><script>for(const a of document.querySelectorAll('#back,#place')){{let u=new URL(a.href);u.search=location.search;a.href=u.href}}</script></body></html>"""
    (dest/'index.html').write_text(webpage)
 side={m['id']:{k:m[k] for k in ['name','group','interface']} for m in mods}
 (folder/'options.json').write_text(json.dumps(side,ensure_ascii=False,indent=2)+'\n')
 return labels,rows,{m['id']:m for m in mods}
