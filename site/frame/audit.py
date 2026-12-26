"""Standard-library check for both the local and published F27 download."""
import csv,sys,hashlib,struct,zipfile,json,io
from pathlib import Path
source=Path(sys.argv[1])
with zipfile.ZipFile(source) as z:
 assert not z.testzip()
 assert len(set(z.namelist()))==len(z.namelist())
 def rows(name):return list(csv.reader(io.StringIO(z.read('Lists/'+name+'.csv').decode())))
 prints=rows('Print')[1:]
 slices={r[0]:r for r in rows('Slices')[1:]}
 bom=rows('BOM')[1:]
 assert {r[0] for r in prints}==set(slices) and len(slices)==13
 assert sum(int(r[2]) for r in prints)==43
 assert set(r[1] for r in prints)=={Path(f).name for f in z.namelist() if f.endswith('.stl')}
 for k,f,n,w,h,t,triangles,sha,title in prints:
  data=z.read('Print/'+f)
  assert sha==hashlib.sha256(data).hexdigest()==slices[k][-1]
  assert slices[k][-2]=='none' and slices[k][1]==n
  assert abs(float(t)-float(slices[k][4]))<.11
  assert len(data)==84+50*int(triangles) and struct.unpack_from('<I',data,80)[0]==int(triangles)
  assert z.read('STEP/'+k+'.step').startswith(b'ISO-10303')
  if int(n):assert any(r[:3]==['Print',k,n] for r in bom)
 for name in ('Desk','MTS','SimFab'):
  assert len(z.read('STEP/F27-'+name+'-4040.step'))>200000
 for name in ('F27-Guide','Face-cards'):
  data=z.read(name+'.pdf');assert data.startswith(b'%PDF') and b'%%EOF' in data[-1024:]
 for f in ('P1','P2','P3','P4','S1','S2','A5-rail','A8-rail','A8-post'):
  assert b'CIRCLE' in z.read('Cut/'+f+'.dxf')
 for key,d in [('4040',40),('1515',38.1),('3030',30),('2020',20)]:
  lengths=[(int(r[3]),float(r[4])) for r in rows('Cut-list')[1:] if r[0]==key and not r[-1].startswith('Host only')]
  assert lengths==[(2,1160),(1,760),(4,428-d),(2,210-d)]
 assert source.with_name('F27-Guide.pdf').read_bytes()==z.read('F27-Guide.pdf')
 assert source.with_name('F27-BOM.csv').read_bytes()==z.read('Lists/BOM.csv')
 assert 'Stewmanji' in z.read('README.md').decode()
 print('F27 package verified · 13 print designs, 43 reference pieces, three hosts, alternate cuts, guide and BOM')
