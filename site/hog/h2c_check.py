#!/usr/bin/env python3
"""Check trusted, local SnapPanel geometry with BambuStudio on macOS.
Example: python3 h2c_check.py --out test.json selected/*.3mf
Requires numpy, shapely 2, trimesh with XML support (lxml) and installed BambuStudio.app.
Uses included H2C templates, temporary files and isolated --datadir. Never sends jobs.
Use original SnapPanel filenames for automatic settings, or pass explicit overrides.
"""

import argparse
import csv
import hashlib
import json
import math
import os
import re
import subprocess
import tempfile
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import shapely as sh
import trimesh

app = Path(os.environ.get("APP", "/Applications/BambuStudio.app")) / "Contents"
slicer = app / "MacOS/BambuStudio"


def configure(home, support, walls):
    def bbl(t, n):
        cfg = json.loads(
            (app / "Resources/profiles/BBL" / t / (n + ".json")).read_text()
        )
        for incl in cfg.pop("include", []):
            cfg.update(
                {
                    k: v
                    for k, v in bbl(t, incl).items()
                    if k not in ("name", "instantiation", "type", "from")
                }
            )
        return {**(bbl(t, cfg.pop("inherits")) if "inherits" in cfg else {}), **cfg}

    for cat, name in [
        ("machine", "Bambu Lab H2C 0.4 nozzle"),
        ("process", "0.20mm Standard @BBL H2C"),
        ("filament", "Generic PLA @BBL H2C 0.4 nozzle"),
    ]:
        cfg = bbl(cat, name)
        if cat == "process":
            cfg["wall_generator"] = walls
            if support:
                cfg.update(
                    enable_support="1",
                    support_type="normal(auto)",
                    support_on_build_plate_only="1",
                )
        (home / (cat + ".json")).write_text(json.dumps(cfg))


def slice_cmd(home, src):
    return [
        str(slicer),
        "--datadir",
        str(home / "data"),
        "--load-settings",
        str(home / "machine.json") + ";" + str(home / "process.json"),
        "--load-filaments",
        str(home / "filament.json"),
        "--arrange",
        "0" if src.suffix == ".3mf" else "1",
        "--orient",
        "0",
        "--slice",
        "0",
        "--outputdir",
        str(home),
        str(src.resolve()),
    ]


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def meta(p, h):
    raw = (h / "plate_1.gcode").read_text()
    hdr = raw[:2000]
    r = json.loads((h / "result.json").read_text())
    assert r["return_code"] == 0 and len(r["sliced_plates"]) == 1

    settings = dict(re.findall(r"^; ([a-z0-9_]+) = (.*)$", raw, re.MULTILINE))
    assert settings["machine_start_gcode"].startswith(";===== machine: H2C")
    assert settings["printer_settings_id"] == "Bambu Lab H2C 0.4 nozzle"
    assert (
        settings["filament_settings_id"].strip('"') == "Generic PLA @BBL H2C 0.4 nozzle"
    )
    assert settings["print_settings_id"] == "0.20mm Standard @BBL H2C"
    assert (
        settings["layer_height"] == "0.2"
        and settings["wall_loops"] == "2"
        and settings["sparse_infill_density"] == "15%"
    )
    assert settings["curr_bed_type"] == "Cool Plate"
    supported = settings["enable_support"] == "1"
    assert not supported or (
        settings["support_type"] == "normal(auto)"
        and settings["support_on_build_plate_only"] == "1"
    )
    flags = (h / "log").read_text().splitlines()
    diagnostics = " ".join(
        re.findall(r"Invalid T command \((T\d+)\)", (h / "log").read_text())
    )
    assert all(
        re.search(r"Invalid T command \(T(1001|65535|65279)\)", line) for line in flags
    ), flags
    return {
        "sha256": sha(p),
        "time": re.search("total estimated time: (.+)", hdr)[1],
        "grams": float(re.search(r"filament weight \[g\] : ([.0-9]+)", hdr)[1]),
        "wall_generator": settings["wall_generator"].title(),
        "support": "Normal (auto), build plate only" if supported else "Off",
        "warnings": r["sliced_plates"][0]["warning_message"],
        "template_diagnostics": diagnostics,
        "engine": re.search(r"^; (BambuStudio .+)", hdr, re.MULTILINE)[1],
        "printer": settings["printer_settings_id"],
        "process": settings["print_settings_id"],
        "filament": settings["filament_settings_id"].strip('"'),
        "bed": settings["curr_bed_type"],
    }


def tops(scene, raw, zs):
    """Proximity check of distinct upward-facing regions, without claiming legibility."""
    groups = {}
    for mesh in scene.dump():
        hi = mesh.bounds[1, 2]
        tri = mesh.triangles[mesh.triangles[:, :, 2].min(axis=1) > hi - 0.0001, :, :2]
        if len(tri):
            z = min(zs, key=lambda v: abs(v - hi))
            groups.setdefault(z, []).extend(
                sh.get_parts(sh.union_all(sh.polygons(tri)))
            )
    issues = []
    total = 0
    for z, regs in groups.items():
        s = (
            raw.split(f"; Z_HEIGHT: {z:g}\n")[1]
            .split("; Z_HEIGHT: ")[0]
            .split("; FEATURE: Custom")[0]
        )
        path = np.array(
            re.findall(r"^G[123] X([.0-9]+) Y([.0-9]+).* E[.0-9]", s, re.MULTILINE),
            float,
        )
        tree = sh.STRtree(sh.points(path))
        for poly in regs:
            total += 1
            if not len(tree.query(poly, predicate="dwithin", distance=0.1)):
                issues.append((z, np.round(poly.bounds, 2).tolist()))
    assert not issues, ("missing top facets", len(issues), issues[:3])
    return total


def audit(p, h):
    report = meta(p, h)
    scene = trimesh.load_scene(p)
    meshes = scene.dump()
    n = len(meshes)
    solids = all(
        x.is_volume and x.is_watertight and x.is_winding_consistent for x in meshes
    )
    foot = [
        x.area_faces[
            (x.triangles[:, :, 2].max(axis=1) < 1e-4) & (x.face_normals[:, 2] < -0.999)
        ].sum()
        for x in meshes
    ]
    assert (
        solids and min(foot) > 0 and all(abs(x.bounds[0, 2]) < 1e-4 for x in meshes)
    ), p
    raw = (h / "plate_1.gcode").read_text()
    assert "M83 ; use relative distances for extrusion" in raw
    assert (
        "extruder_printable_area = 0x0,325x0,325x320,0x320#25x0,330x0,330x320,25x320"
        in raw
    )
    coords = re.compile(r" ([XYIJE])([-.0-9]+)")
    x = y = z = None
    zsets = defaultdict(set)
    mcount = scount = arcs = 0
    xmin = ymin = float("inf")
    xmax = ymax = -float("inf")
    obj = ft = None
    for line in raw[raw.index("; Z_HEIGHT:") :].splitlines():
        if line.startswith("; FEATURE:"):
            ft = line.split(": ", 1)[1]
            if ft == "Custom":
                break
        elif line.startswith("; Z_HEIGHT:"):
            z = float(line.split(": ")[1])
        elif line.startswith("; OBJECT_ID:"):
            obj = int(line.split(": ")[1])
        elif line.startswith(("G1 ", "G0 ", "G2 ", "G3 ")) and (
            "X" in line or "Y" in line
        ):
            vals = dict(coords.findall(line.split(";", 1)[0]))
            ox, oy = x, y
            x, y = float(vals.get("X", x)), float(vals.get("Y", y))
            if float(vals.get("E", "0")) <= 0:
                continue
            assert ft and obj and z and ox is not None and oy is not None
            xmin, ymin, xmax, ymax = (
                min(xmin, x, ox),
                min(ymin, y, oy),
                max(xmax, x, ox),
                max(ymax, y, oy),
            )
            if line.startswith(("G2 ", "G3 ")):
                arcs += 1
                cx, cy = ox + float(vals["I"]), oy + float(vals["J"])
                r = math.hypot(ox - cx, oy - cy)
                start, end = math.atan2(oy - cy, ox - cx), math.atan2(y - cy, x - cx)
                if line[1] == "2":
                    start, end = end, start
                for angle, dx, dy in [
                    (0, r, 0),
                    (math.pi / 2, 0, r),
                    (math.pi, -r, 0),
                    (-math.pi / 2, 0, -r),
                ]:
                    if (angle - start) % math.tau <= (
                        end - start
                    ) % math.tau + 1e-7 or (ox == x and oy == y):
                        xmin, ymin, xmax, ymax = (
                            min(xmin, cx + dx),
                            min(ymin, cy + dy),
                            max(xmax, cx + dx),
                            max(ymax, cy + dy),
                        )
            if ft.startswith("Support"):
                scount += 1
            elif ft not in ["Skirt", "Brim", "Skirt/Brim", "Prime tower"]:
                mcount += 1
                zsets[obj].add(z)
    top = sorted(max(a) for a in zsets.values())
    expected = sorted(float(x.bounds[1, 2]) for x in meshes)
    assert len(zsets) == n and all(0.2 in a for a in zsets.values()), (
        p.name,
        n,
        len(zsets),
        [min(a) for a in zsets.values()],
    )
    shortfall = max(abs(a - b) for a, b in zip(top, expected))
    assert shortfall <= 0.201, (p.name, "missing top layers", shortfall)
    report["max_z_difference_mm"] = round(shortfall, 2)
    assert bool(scount) == (report["support"] != "Off"), p.name
    d = min(xmin - 25, 325 - xmax, ymin, 320 - ymax)
    body = (
        min(
            scene.bounds[0, 0] - 25,
            325 - scene.bounds[1, 0],
            scene.bounds[0, 1],
            320 - scene.bounds[1, 1],
        )
        if p.suffix == ".3mf"
        else None
    )
    report.update(
        copies=n,
        first_layer_copies=len(zsets),
        min_footprint_mm2=round(float(min(foot)), 2),
        mesh_z_mm=round(max(expected), 2),
        path_z_mm=round(max(top), 2),
        part_moves=mcount,
        support_moves=scount,
        arcs=arcs,
        path_xy_mm=" ".join(f"{x:.1f}" for x in (xmin, ymin, xmax, ymax)),
        path_margin_mm=round(d, 1),
        mesh_margin_mm=round(float(body), 1) if body is not None else "",
    )
    assert d > 0 and (body is None or body > 0), (
        p.name,
        "outside shared reach",
        d,
        body,
    )
    report["top_regions"] = tops(scene, raw, top) if p.suffix == ".3mf" else ""
    return report


def check(p, opts):
    plate = p.name.startswith("B3-") and p.suffix == ".3mf"
    walls = (
        ("arachne" if plate and "-Top-" in p.name else "classic")
        if opts.walls == "auto"
        else opts.walls
    )
    support = (
        (
            (plate and ("-Top-8p5-" in p.name or "-A4-Fit-1." in p.name))
            or p.name in ("Key-C01.stl", "Rocker-C21.stl")
        )
        if opts.support == "auto"
        else opts.support == "on"
    )
    with tempfile.TemporaryDirectory(prefix="h2c-") as td:
        h = Path(td).resolve()
        configure(h, support, walls)
        with (h / "log").open("w") as stream:
            result = subprocess.run(
                slice_cmd(h, p.resolve()),
                cwd=h,
                check=False,
                stdout=stream,
                stderr=subprocess.STDOUT,
                timeout=240,
            )
        if result.returncode:
            raise RuntimeError(
                f"{p.name} exited {result.returncode}. "
                + (h / "log").read_text()[-1000:]
            )
        r = audit(p, h)
        assert (
            r["wall_generator"].lower() == walls and (r["support"] != "Off") == support
        )
        print(
            p.name,
            r["time"],
            r["grams"],
            "g",
            r["warnings"] or "no plate warnings",
            "template diagnostics",
            r["template_diagnostics"] or "none",
            flush=True,
        )
        return p.name, r


def report_csv(path, results):
    with path.open("w", newline="") as fp:
        writer = csv.DictWriter(
            fp, fieldnames=["file"] + list(next(iter(results.values())))
        )
        writer.writeheader()
        for k, r in results.items():
            writer.writerow({"file": k, **r})


def main():
    if not __debug__:
        raise SystemExit("Do not disable Python assertions")
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("parts", type=Path, nargs="+")
    cli.add_argument("--out", type=Path, required=True, help="New .csv or .json report")
    cli.add_argument("--support", choices=["on", "off", "auto"], default="auto")
    cli.add_argument("--walls", choices=["classic", "arachne", "auto"], default="auto")
    cli.add_argument("--jobs", type=int, default=2)
    opts = cli.parse_args()
    files = {}
    if opts.out.exists() or opts.out.suffix not in (".json", ".csv"):
        cli.error("Choose a new .json or .csv name")
    for p in opts.parts:
        if p.suffix not in (".stl", ".3mf") or not p.is_file():
            cli.error(f"Expected .stl or .3mf, got {p}")
        if p.name in files and sha(p) != sha(files[p.name]):
            cli.error(f"Conflicting files named {p.name}")
        files[p.name] = p
    with ThreadPoolExecutor(opts.jobs) as pool:
        results = dict(pool.map(lambda p: check(p, opts), files.values()))
    if opts.out.suffix == ".csv":
        report_csv(opts.out, results)
    else:
        opts.out.write_text(json.dumps(results, indent=2) + "\n")
    if any(r["warnings"] for r in results.values()):
        raise SystemExit("Review reported plate warnings")


if __name__ == "__main__":
    main()
