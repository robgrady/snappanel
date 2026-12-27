"""Adapt SnapPanel B3 geometry-only 3MFs with 128 mm origins for the H2C.
Requires numpy. Call h2c_layout(source_path, destination_path) once on the original.
Changes only item XY offsets. Leaves mesh, scale, rotation and Z untouched.
"""

import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

import numpy as np


def center(p, out):
    out.parent.mkdir(exist_ok=True, parents=True)

    def moved(m):
        vals = m[1].split()
        assert len(vals) == 12
        vals[9] = f"{float(vals[9]) + 47:.5f}"
        vals[10] = f"{float(vals[10]) + 32:.5f}"
        return 'transform="' + " ".join(vals) + '"'

    with (
        zipfile.ZipFile(p) as src,
        zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as dest,
    ):
        for k in src.namelist():
            b = src.read(k)
            if k == "3D/3dmodel.model":
                xml, n = re.subn(r'transform="([^"]+)"', moved, b.decode())
                assert n and n == xml.count("<item ")
                b = xml.encode()
            dest.writestr(
                zipfile.ZipInfo(k),
                b,
                compress_type=zipfile.ZIP_DEFLATED,
                compresslevel=9,
            )


def repack(p, out):
    out.parent.mkdir(exist_ok=True, parents=True)
    with (
        zipfile.ZipFile(p) as src,
        zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as dest,
    ):
        for k in src.namelist():
            b = src.read(k)
            if k == "3D/3dmodel.model":
                root = ET.fromstring(b)
                meshes = {}
                for o in root.findall(".//{*}object"):
                    v = np.asarray(
                        [[v.get(c) for c in "xyz"] for v in o.findall(".//{*}vertex")],
                        float,
                    )
                    meshes[o.get("id")] = v
                rows = []
                width = 0
                gap = 12
                for item in root.findall(".//{*}item"):
                    m = np.asarray(item.get("transform").split(), float).reshape((4, 3))
                    v = meshes[item.get("objectid")] @ m[:3, :]
                    x, y = np.ptp(v, axis=0)[:2]
                    if not rows or width + x > 264:
                        rows.append([])
                        width = 0
                    rows[-1].append((width, x, y, v.min(axis=0), m))
                    width += x + gap
                hh = [max(v[2] for v in row) for row in rows]
                total = sum(hh) + gap * (len(rows) - 1)
                assert total < 280
                yy = 160 - total / 2
                tx = []
                for row, h in zip(rows, hh):
                    xx = 175 - (row[-1][0] + row[-1][1]) / 2
                    for dx, x, y, lo, m in row:
                        m[3, :2] = np.array([xx + dx, yy + (h - y) / 2]) - lo[:2]
                        tx.append(m[3, :2].tolist())
                    yy += h + gap

                def move(m, tx=tx):
                    v = m[1].split()
                    v[9:11] = [f"{a:.5f}" for a in tx.pop(0)]
                    return 'transform="' + " ".join(v) + '"'

                xml, n = re.subn(r'transform="([^"]+)"', move, b.decode())
                assert n and n == xml.count("<item ") and not tx
                b = xml.encode()
            dest.writestr(
                zipfile.ZipInfo(k),
                b,
                compress_type=zipfile.ZIP_DEFLATED,
                compresslevel=9,
            )


def h2c_layout(src, dst):
    p, out = Path(src), Path(dst)
    if p.resolve() == out.resolve():
        raise ValueError("Preserve the source file")
    if "Top-8p5" in p.name:
        repack(p, out)
    else:
        center(p, out)


if __name__ == "__main__":
    for q in sys.argv[1:]:
        h2c_layout(q, Path("selected") / Path(q).name)
