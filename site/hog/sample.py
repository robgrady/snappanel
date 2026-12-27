"""Single row of the same bores as the B3 faces, with a 3 mm web."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'phantom/r4'))
from solids import binary,disc,rect,up
def gauge():
    face=rect(80,30,r=3)
    for x,d in [(-26,6.6),(0,8.2),(26,7.4)]:
        face-=disc(d/2,x,0)
    # Index notch marks the rocker end even when the coupon is upside down.
    face-=disc(2.5,-40,0)
    return binary(up(face,3))
if __name__=='__main__':
    Path('FirstFit').mkdir(exist_ok=True)
    Path('FirstFit/HG-Q.stl').write_bytes(gauge())
