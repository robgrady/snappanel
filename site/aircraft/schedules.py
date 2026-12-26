"""Expose existing per-panel schedules without changing any source kit."""
import csv
import json
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

out = Path('dist/aircraft/files')
out.mkdir(parents=True, exist_ok=True)
sheets = defaultdict(list)

# The pilot and first-generation kits reuse some PH numbers. Always scope by source.
for folder in [Path('dist/modules'), *Path('dist/pilot').glob('??')]:
    if not folder.is_dir():
        continue
    family = 'modules' if folder.name == 'modules' else 'pilot'
    for file in ('Parts', 'Front-Parts', 'Wiring', 'Front-Wiring'):
        path = folder / (file + '.csv')
        if not path.exists():
            continue
        with path.open(encoding='utf-8-sig', newline='') as src:
            rows = csv.reader(src)
            header = next(rows)
            grouped = defaultdict(list)
            for row in rows:
                if row:
                    grouped[row[0]].append(row)
        for code, values in grouped.items():
            key = family + '-' + code
            name = file.removeprefix('Front-')
            assert name not in sheets[key], (key, name)
            with (out / f'{key}-{name}.csv').open('w', encoding='utf-8-sig', newline='') as dst:
                writer = csv.writer(dst)
                writer.writerow(header)
                writer.writerows(values)
            sheets[key].append(name)

with Path('dist/workshop/Index.csv').open(encoding='utf-8-sig', newline='') as src:
    for entry in csv.DictReader(src):
        key = entry['Key']
        with ZipFile(f'dist/workshop/{key}.zip') as kit:
            for name in ['Pads', 'Wiring-Physical', 'Wiring-Screen', 'BOM']:
                if name + '.csv' not in kit.namelist():
                    continue
                content = kit.read(name + '.csv')
                if len(content.strip().splitlines()) > 1:
                    (out / f'w2-{key}-{name}.csv').write_bytes(content)
                    sheets[key].append(name)

print(json.dumps(sheets))
