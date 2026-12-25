"""Source for a standalone KiCad passive solder board. Millimetres. No plots for fabrication."""
from pathlib import Path
import uuid,sys
NAME="SP24-A"
BANKS=dict(X=10,Y=35.25,Z=60.5)
SLOTS=(7,29.75,33,55,58.25,81)
def uid(label):
    return uuid.uuid5(uuid.NAMESPACE_URL,'https://robgrady.github.io/snappanel/pcb/'+label)
def build():
    nodes=['''(kicad_pcb (version 20221018) (generator snappanel)
 (general (thickness 1.6))
 (paper "A4")
 (layers
  (0 "F.Cu" signal)
  (31 "B.Cu" signal)
  (35 "F.Paste" user "F.Paste")
  (34 "B.Paste" user "B.Paste")
  (36 "B.SilkS" user "B.Silkscreen")
  (37 "F.SilkS" user "F.Silkscreen")
  (38 "B.Mask" user)
  (39 "F.Mask" user)
  (44 "Edge.Cuts" user)
  (46 "B.CrtYd" user "B.Courtyard")
  (47 "F.CrtYd" user "F.Courtyard")
  (48 "B.Fab" user)
  (49 "F.Fab" user))
 (setup (pad_to_mask_clearance 0))
 (net 0 "")''']
    ox,oy=100,85
    points=[(bank+str(i+1),x+i*2.5) for bank,x in BANKS.items() for i in range(8)]
    for j,(pad,x) in enumerate(points,1):
        nodes.append(f' (net {j} "{pad}")')
    def footprint(ref,title,y):
        nodes.append(f''' (footprint "{title}" (layer "F.Cu") (tstamp {uid(ref)})
  (at {ox} {oy+y}) (attr through_hole)
  (fp_text reference "{ref}" (at 44 0) (layer "F.Fab") hide (effects (font (size 1 1) (thickness 0.15))) (tstamp {uid(ref+'r')}))
  (fp_text value "{title}" (at 44 2) (layer "F.Fab") hide (effects (font (size 1 1) (thickness 0.15))) (tstamp {uid(ref+'v')}))''')
    for ref,title,y in [('J1','SP24-Control',7.5),('J2','SP24-Plug',14.5)]:
        footprint(ref,title,y)
        for j,(pad,x) in enumerate(points,1):
            shape='rect' if pad.endswith('1') else 'circle'
            nodes.append(f'  (pad "{pad}" thru_hole {shape} (at {x} 0) (size 2 2) (drill 1.1) (layers "*.Cu" "*.Mask") (net {j} "{pad}") (tstamp {uid(ref+pad)}))')
        nodes.append(' )')
    footprint('H1','SP24-Mechanical',0)
    for x in (4,84):
        nodes.append(f'  (pad "" np_thru_hole circle (at {x} 11) (size 3.2 3.2) (drill 3.2) (layers "*.Cu" "*.Mask") (tstamp {uid("mount"+str(x))}))')
    for x in SLOTS:
        for y in (3,19):
            nodes.append(f'  (pad "" np_thru_hole oval (at {x} {y}) (size 2 3.2) (drill oval 2 3.2) (layers "*.Cu" "*.Mask") (tstamp {uid("tie"+str((x,y)))}))')
    nodes.append(' )')
    def label(x,y,txt,size=1,back=False):
        layer='B.SilkS' if back else 'F.SilkS'
        side='(justify mirror)' if back else ''
        nodes.append(f' (gr_text "{txt}" (at {ox+x} {oy+y}) (layer "{layer}") (tstamp {uid(layer+str((x,y)))}) (effects (font (size {size} {size}) (thickness 0.15)) {side}))')
    for j,(pad,x) in enumerate(points,1):
        nodes.append(f' (segment (start {ox+x} {oy+7.5}) (end {ox+x} {oy+14.5}) (width 0.5) (layer "F.Cu") (net {j}) (tstamp {uid("track"+pad)}))')
        label(x,11,pad,.85)
    for k,x in BANKS.items():
        label(x+8.75,3,'J1  '+k+'  CONTROL',1)
        label(x+8.75,19,'J2  '+k+'  PLUG',1)
    label(44,11,'SP24-A    /    PASSIVE    /    NO 12V',1.1,True)
    label(44,3,'J1 CONTROL',1,True)
    label(44,19,'J2 PLUG',1,True)
    label(18.75,3,'SNAPPANEL',1,True)
    label(69.25,3,'COPY ____',1,True)
    nodes.append(f' (gr_rect (start {ox} {oy}) (end {ox+88} {oy+22}) (layer "Edge.Cuts") (width 0.1) (fill none) (tstamp {uid("edge")}))')
    nodes.append(')')
    return '\n'.join(nodes)+'\n'
if __name__=='__main__':
    Path(sys.argv[1] if len(sys.argv)>1 else NAME+'.kicad_pcb').write_text(build())
