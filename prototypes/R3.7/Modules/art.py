"""Orthographic drawings use the same geometry as the printed parts."""
from pathlib import Path
from shapely import get_parts
from fabricate import face,root,PANELS,SCREWS
from math import sin,cos,pi
import json
def path(geo):
 return ''.join('M '+' '.join(f'{x:.2f},{-y:.2f}' for x,y in ring.coords[:-1])+'Z' for poly in get_parts(geo) for ring in [poly.exterior,*poly.interiors])
def control(c):
 x,y,k=c['x'],-c['y'],c['type']
 tag=f'<g transform="translate({x} {y})">'
 def circ(r,color,y=0):
  return f'<circle cy="{y}" r="{r}" fill="{color}"/>'
 if k in 'EP':
  tag+=circ(9.7,'#060b0c',.45)+circ(9.48,'url(#rim)')+circ(9.1,'#1a2123')
  for i in range(0,360,15):tag+=f'<path transform="rotate({i})" d="M0 -9.1 V-7.8" stroke="#566369" stroke-width=".45"/>'
  tag+=circ(7.85,'url(#knob)')+circ(7.32,'#252c2e')
  if k=='P':tag+='<path transform="rotate(-45)" d="M0 -8.3 V-1" stroke="#f8f6db" stroke-width="1.35"/>'
  else:tag+=circ(4.8,'url(#knob)')+circ(4.37,'#20272a')
 elif k=='B':
  tag+=circ(8.3,'#0c1114',.42)+circ(8.09,'url(#rim)')+circ(7.15,'#141e23')+circ(6,'url(#button)')+circ(5.42,'#b99354' if c['label'] in ('LOAD','COUPLER','WARN LT','PLM') else '#515f63')
 else:
  tag+=circ(6.45,'#101518',.45)
  tag+='<path d="M-6.2 0L-3.1 -5.37H3.1L6.2 0L3.1 5.37H-3.1Z" fill="url(#rim)" stroke="#282f32" stroke-width=".35"/>'
  tag+=circ(4.18,'#516166')+circ(3.7,'#12181a')+circ(2.8,'#293238')
  d=0 if k=='S' else 5
  tag+=f'<path d="M-2 0 L-2.32 {d} H2.32 L2 0Z" fill="url(#metal)"/>'+circ(2.36,'url(#rim)',d)+circ(1.74,'#abb4b5',d)
 return tag+'</g>'
def svg(p):
 a,b,_=face(p)
 s="""<svg xmlns="http://www.w3.org/2000/svg" width="149mm" height="113.7mm" viewBox="-74.5 -56.85 149 113.7"><defs>
 <linearGradient id="rim" x2=".78" y2=".83"><stop stop-color="#e3e8e8"/><stop offset=".6" stop-color="#788689"/><stop offset="1" stop-color="#485256"/></linearGradient>
 <linearGradient id="metal"><stop stop-color="#788386"/><stop offset=".38" stop-color="#e4e9e4"/><stop offset="1" stop-color="#364248"/></linearGradient>
 <linearGradient id="knob" x2=".1" y2="1"><stop stop-color="#5c666b"/><stop offset="1" stop-color="#101518"/></linearGradient>
 <linearGradient id="button" x2="0" y2="1"><stop stop-color="#a9b7b9"/><stop offset="1" stop-color="#192123"/></linearGradient>
 <linearGradient id="skin" x2=".35" y2="1"><stop stop-color="#30383b"/><stop offset="1" stop-color="#1d2528"/></linearGradient>
 </defs>"""
 for x in [-74.5,52]:
  s+=f'<rect x="{x}" y="-56.85" width="22.5" height="113.7" rx=".9" fill="#46545a"/>'
 s+='<path fill-rule="evenodd" fill="url(#skin)" d="'+path(a)+'"/><path fill-rule="evenodd" fill="#f4f3dc" d="'+path(b)+'"/>'
 for j in (-1,1):
  for y in (-42.8625,42.8625):
   for x,r in [(j*68.135,4.826),(j*57,2.85)]:
    s+=f'<g transform="translate({x} {y})"><circle r="{r}" fill="url(#rim)" stroke="#142224" stroke-width=".4"/><path d="M-{r*.8} 0H{r*.8}" stroke="#202c30" stroke-width="{r*.25}" transform="rotate({0 if r>3 else -38})"/></g>'
 return s+''.join(control(c) for c in p['controls'])+'</svg>'
if __name__=='__main__':
 d=root/'Images';d.mkdir(exist_ok=True)
 for p in PANELS:
  (d/(p['code']+'.svg')).write_text(svg(p))
