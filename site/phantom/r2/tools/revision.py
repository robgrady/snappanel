"""Reviewed deltas to the original per-module schedules. Leave the source archives intact."""
import io,csv
affected={'FP-20','FP-30','FP-02','WS-01B','WS-09'}
def revise(key,n,buf):
 if key not in affected or not n.endswith('.csv'):return buf
 rows=list(csv.reader(io.StringIO(buf.decode('utf-8-sig'))))
 head,*rows=rows
 wso=key=='WS-09'
 if n.startswith('BOM'):
  out=[]
  for row in rows:
   route,qty,item,where,url=row
   if wso:
    if item.startswith('NO momentary'):row[1]='2';row[3]='B01 and B03'
    if item.startswith('Wire sets'):row[1]='7'
    if route=='Physical' and item.startswith(('Pointer,','FEETECH','Polarized servo')):row[1]='7'
    if route=='Physical'and where=='S03':out.append([route,qty,item,'S05',url])
   if key=='FP-20'and route=='Physical':
    if item.startswith('Printed digit'):row[1]='4'
    if item.startswith(('FEETECH','Polarized servo')):row[1]='5'
   if key in ('FP-02','WS-01B')and item.startswith('Pointer,'):
    row[1]=str(int(qty)-1)
    out.append([route,'1','Mach scale ring, bearing and coupling trial','Verify clearance around the fixed airspeed scale',''])
   out.append(row)
  rows=out
 if wso:
  if n=='Pads.csv':
   for j in (1,2):
    assert rows[j+1][2]=='OPEN' and rows[j+1][6]==f'D8-A · {j+2}'
    rows[j+1]=[v.replace('B01','B03').replace('B25','B26').replace('X'+str(j),'X'+str(j+2)).replace('· '+str(j),'· '+str(j+2)) for v in rows[j-1]]
  if n=='Cut-list.csv':
   rows[2:2]=[[v.replace('B01','B03').replace('· '+str(j),'· '+str(j+2))for v in rows[j-1]]for j in(1,2)]
  if n=='Controls.csv':
   rows.append(['B03','Bracket','Stopwatch start and reset','Push NO','Press to start or reset','E02 B26',*rows[-2][6:]])
  if n=='Tests.csv':
   rows.append(['B03 timing','Pending','','R2','','','Both','Check upper right pusher, contact, stopwatch start and reset','','',''])
 if n in ['Outputs.csv','Wiring-Physical.csv','Calibration.csv']:
  out=[]
  for row in rows:
   if key=='FP-20' and 'Total 5' in row:continue
   if key in ('FP-30','WS-09'):
    row=[{'Second':'Elapsed seconds','Seconds':'Elapsed seconds','Elapsed':'Elapsed minutes'}.get(v,v) for v in row]
    if wso and 'Elapsed seconds' in row:
     out.append([x.replace('S02.21','S05.21').replace('Elapsed seconds','Elapsed minutes')for x in row])
   if key in ('FP-02','WS-01B') and 'Mach' in row:
    row=[{'Pointer':'Ring','Mach':'Mach ring'}.get(v,v) for v in row]
   out.append(row)
  rows=out
 if n not in ['Outputs.csv','Wiring-Physical.csv','Calibration.csv','BOM.csv','BOM-Screen.csv','BOM-Physical.csv','Pads.csv','Cut-list.csv','Controls.csv','Tests.csv']:return buf
 stream=io.StringIO()
 csv.writer(stream,lineterminator='\n').writerows([head,*rows])
 return stream.getvalue().encode('utf-8-sig')
