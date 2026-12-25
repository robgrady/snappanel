import gerbonara as g,glob,json,os
meta={}
for f in glob.glob('op/**/*.zip',recursive=True):
 k=next(x for x in ['X27','Thumbwheel','RP2350','VORILS'] if x in f)
 a=g.layers.LayerStack.open(f)
 (x,y),(u,v)=a.board_bounds()
 meta[k]=[round(u-x,1),round(v-y,1)]
 for side in ('top','bottom'):
  svg=str(a.to_pretty_svg(side=side,use=False))
  if k=='X27':
   import re
   svg=re.sub(r'<path id="outline-path"[^>]+>', '<circle cx="0" cy="0" r="24.25" fill="white"/>',svg)
  open(k+side+'.svg','w').write(svg)
 print(k,meta[k])
json.dump(meta,open('boards.json','w'))
