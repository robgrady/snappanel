"""Bundle all R4 viewer assets into a single locally usable HTML file after the site build."""
from pathlib import Path
import os,json,base64
root=Path(__file__).resolve().parents[2]/'dist'
dest=Path(os.getenv('O','release'))
dest.mkdir(exist_ok=True)
page=(root/'front/print/index.html').read_text()
bank={p.stem:base64.b64encode(p.read_bytes()).decode()for p in sorted((root/'front/print/bank').glob('*.zip'))}
assert len(bank)==136
bank['B1']=base64.b64encode((root/'bench/parts.zip').read_bytes()).decode()
page=page.replace('../../icon.svg','data:image/svg+xml;base64,'+base64.b64encode((root/'icon.svg').read_bytes()).decode())
page=page.replace('<script>','<script>window.STL_ARCHIVES='+json.dumps(bank)+'</script><script>',1)
page=page.replace('href="../../"','href="https://robgrady.github.io/snappanel/"').replace('href="../phantom/', 'href="https://robgrady.github.io/snappanel/front/phantom/')
page=page.replace('../assembly/#','https://robgrady.github.io/snappanel/front/assembly/#')
(dest/'F-4E-Print-Bench.html').write_text(page)
