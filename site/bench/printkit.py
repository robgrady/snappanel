"""Build a reproducible 3MF and STL subset using the existing validated archives."""
import csv
from hashlib import sha256
from io import StringIO, BytesIO
from pathlib import Path
import struct
import zipfile
from xml.etree import ElementTree as XML

root = Path('dist')
hw = root/'hardware'

def build(code, source, tray):
    hog = code == 'HG-02'
    name = code+'-Print'
    kit = root/source
    files = {}

    def put(path, data):
        if isinstance(data, Path):
            data = data.read_bytes()
        if isinstance(data, str):
            data = data.encode('utf-8')
        assert path not in files
        if path.endswith('.3mf'):
            with zipfile.ZipFile(BytesIO(data)) as z:
                assert z.testzip() is None
                model = XML.fromstring(z.read('3D/3dmodel.model'))
                assert model.get('unit','millimeter') == 'millimeter'
                items = model.findall('.//{*}build/{*}item')
                if path.endswith('-Kit.3mf'):
                    names = {m.get('id'):m.get('name') for m in model.findall('.//{*}object')}
                    assert sorted(names[m.get('objectid')] for m in items) == sorted([code,'SP12-Wing','SP12-Wing'])
                else:
                    assert len(items) == 1
        elif path.endswith('.stl'):
            assert len(data) == 84 + 50 * struct.unpack_from('<I',data,80)[0]
        files[path] = data

    def part(folder, src, stem):
        for filetype in ('3mf','stl'):
            f = stem+'.'+filetype
            put((folder if filetype=='3mf' else 'STL alternatives')+'/'+f,src/f)

    part('01 Fit checks',hw,'SP-Stud-Check')
    part('01 Fit checks',kit/'Print','SP-Fit')
    put('02 Standard plate/'+code+'-Kit.3mf',kit/'Plates'/(code+'-Kit.3mf'))
    part('03 Tray',hw,tray)
    if hog:
        part('04 Optional knobs',kit/'Print','SP-D6')
    part('Loose alternative',kit/'Print',code)
    for size in ['-6.7mm','','-7.1mm']:
        part('Loose alternative',hw,'SP12-Wing'+size)
    for file in ('Parts','Wiring'):
        rows = list(csv.reader((kit/(file+'.csv')).read_text(encoding='utf-8-sig').splitlines()))
        s = StringIO()
        csv.writer(s).writerows([rows[0]]+[r for r in rows[1:] if r and r[0]==code])
        put('Reference/'+code+'-'+file+'.csv',s.getvalue().encode('utf-8-sig'))
    put('01 Fit checks/SP24-A-fit.stl',root/'pcb/SP24-A-fit.stl')
    for filename in ('SP24-C1.pdf','SP24-C1.3mf','SP24-C1.stl','BOM.csv'):
        put('C1 Carrier/'+filename,root/'pcb/carrier'/filename)
    put('Reference/SP24-A.pdf',root/'pcb/SP24-A.pdf')
    for table in ['Pad-map','BOM']:
        rows = list(csv.reader((root/'pcb'/(table+'.csv')).read_text(encoding='utf-8-sig').splitlines()))
        filtered = [r for r in rows[1:] if r[:2]==[source.split('/')[0],code]]
        assert filtered
        s = StringIO()
        csv.writer(s).writerows([rows[0]]+filtered)
        put('Reference/'+code+'-PCB-'+table+'.csv',s.getvalue().encode('utf-8-sig'))
    put('Reference/Hardware-B-BOM.csv',hw/'BOM.csv')
    put('Reference/LICENSE',hw/'LICENSE')
    extra = ('4. Optional HG-02 knobs. Check a single SP-D6 on a 6 mm D shaft with 4.5 mm across the flat. Print four total only if it fits. Otherwise use matching factory knobs within the 19 mm diameter limit.' if hog else '4. Use two prewired center-off toggles. VP-04 needs no printed knobs.')
    url = 'https://robgrady.github.io/snappanel/build/'
    put('START HERE.txt', f"""SnapPanel  /  {code}  /  R3.7  /  Hardware B
One supported 12-row panel for a home simulator.

Choose one printing method. All parts use mm at 100% scale.
The files contain geometry. Select and verify your own printer profile.

1. Print one SP-Stud-Check flat with labels up and one SP-Fit for the controls. Check the actual stud and control hardware. Reference settings for the stud gauge are PLA, 0.4 mm nozzle, 0.2 mm layers, three walls and no supports.

2. For the 6.9 mm trial bore print {code}-Kit.3mf once. It contains one face and two wings. Do not add loose wings. For a 6.7 mm or 7.1 mm bore, skip the standard plate. Use the loose {code} face once and the matching loose wing twice. Keep both wing reliefs down. Use the 6.5 mm gauge hole only as a reference.

3. {"Print SP12-Tray flat with guides up. Clear the movable loom before service. Lift A6 first. Lift each D8 by 4 mm, shift 12 mm toward the center, then lift clear." if hog else "HOLD 06_WAGO_tray. Retained for comparison only. The modeled ties overlap the latch and pin 1 leads. Skip tray printing and installation in both formats."}

{extra}

STL alternative
Use this folder instead of the 3MF prints. Print the two checks once each, one face, two copies of a single wing size and one tray only if cleared in step 3. The unsuffixed SP12-Wing is 6.9 mm. The same knob choice applies.

For the C1 option, print one carrier in either format and one dummy board. Read C1 Carrier/SP24-C1.pdf before changing any screws. Use the longer forward screws only with C1 in place. Count the insulating posts as part of C1.

See Reference/SP24-A.pdf and the PCB pad list and BOM for the soldered internal board trial. This is a design review. Verify mounting before building. The PCB stays with the panel. The WAGO plug releases at the tray.

The parts list and hardware BOM overlap. Count the same screw, wing or connector only once. Do not use plastic wings for structural retention. Support the panel and keep USB and DC disconnected for all fit checks. No physical or powered validation is claimed.

Illustrated paper guide  {url}{code}-Paper.pdf
3D guide  {url}{'HG-02.html' if hog else ''}
""")
    put('Checksums.txt',''.join(sha256(v).hexdigest()+'  '+k+'\n' for k,v in sorted(files.items())))
    with zipfile.ZipFile(root/'build'/(name+'.zip'),'w') as z:
        for k,v in sorted(files.items()):
            entry=zipfile.ZipInfo(name+'/'+k,(2026,12,25,0,0,0))
            entry.external_attr=0o100644<<16
            z.writestr(entry,v,compress_type=zipfile.ZIP_DEFLATED,compresslevel=8)

if __name__=='__main__':
    build('VP-04','modules','06_WAGO_tray')
    build('HG-02','pilot/HG','SP12-Tray')
