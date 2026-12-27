# A-10C II pilot controls · B3

**Unpowered fit review only.** [Open the 3D viewer](https://robgrady.github.io/snappanel/hog/) · [Get the five HG-Q samples](kits/HG-Q.zip) · [Read the H2C settings](H2C.md) · [Report a print](https://robgrady.github.io/snappanel/roadmap/#test=SP-14&build=B3&stage=Print&part=HG-Q)

Start with **Start-HG-Q.pdf**. The strip has a 3 mm web, with a rocker, key and MFCD selector trial. Keep the five sample pieces separate from Print. Test the key and rocker for all four designs. Add the shaft and grip for the MFCDs. Stop on binding, excess play, web distortion, broken markings or unresolved slicer warnings. Record sizes before and after cleanup, material, nozzle, plate, profile and retest in Trial.csv. A second builder should repeat the same revision independently.

| Design and archive | Face | Positions | Proposed inputs | D8 pairs | SP24-A | Copies | Plates |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [HG-X1 · Left MFCD](kits/B3-pilot-HG-X1.zip) | 194 × 204 mm | 26 | 32 | 8 | 3 | 39 | 5 |
| [HG-X5 · Right MFCD](kits/B3-pilot-HG-X5.zip) | 194 × 204 mm | 26 | 32 | 8 | 3 | 39 | 5 |
| [HG-A3 · UFC](kits/B3-pilot-HG-A3.zip) | 246 × 66 mm | 30 | 35 | 9 | 3 | 40 | 3 |
| [HG-A4 · CDU](kits/B3-pilot-HG-A4.zip) | 194 × 204 mm | 63 | 67 | 17 | 6 | 84 | 4 |

The main cockpit and the 364-kit register still describe the older layouts. [Hold the four B2 designs](../../quality/). B3 uses a separate mounting pattern and wiring. It restores the 23 omitted positions and makes CDU PG a rocker. The UFC needs its own wide support. The CDU is a scaled control study on an independent right-side support above the AAP. Leave X5 for the right MFCD. Neither support is included or verified. Check full-size card outlines, adjacent controls, removal, reach and sightlines before considering hardware. The E3 lift checks do not include these four faces.

## Review a module

1. Open **Face** or **Exploded**. Compare the aircraft grouping, holes and lettering with the face map and Controls. The static display inserts carry sample artwork. Use the paper guide and workbook from the same ZIP. Print from plates or individual STLs once.
2. Choose **Rear wiring** and select a control. The view spreads paths for inspection. Use Wiring for all 336 plug pins and Pads for all 360 through connections. Each active group has a separate common. Insulate OPEN positions. Each board is soldered inside the planned module, with keyed WAGO service pairs going to the rig. Verify the actual mating orientation, coding, grip and controller return before specifying a harness.
3. Inspect **Board supports** separately. The remote backboards are independent service fixtures. No installed cable length or clearance is implied. The trial caps do not actuate switches. Keep the two blank keys, inactive functions and configuration-dependent positions unbound as directed by Reference and Checks. The MFCD selector has OFF, center NT and DAY. Never switch supply power through it.
4. **Check controller input** accepts one previously configured gamepad bank of up to 32 buttons at a time. Start in neutral. Press and release only one contact. Overlap invalidates the cycle. Save the CSV before switching modules. The 166 channels include 19 left unbound in DCS. Browser events cannot verify physical wiring, center sensing, the unlit master caution, display electronics or simulator response.
5. Use the feedback link for the tested stage. Include a photo or measured result, observed interference and the change to retest. Keep procurement, powered use, fabricated rig attachments and replica claims on hold.

The [Eagle Dynamics manual](https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-warthog_2_flight_manual_en/) figures 82, 134 and 205, the ARC-210 supplement and [DCS-Skunkworks identifiers](../../quality/a10cii-controls.json) informed this adaptation. [Reference details and B2 differences](../../quality/). For a commercial CDU see the [community WINCTRL bridge](https://github.com/landre-cerp/WCtrlDcsBiosBridge/wiki/A-10C) and the separate option in the CDU guide. A commercial device uses its own interface. No donor fit or software compatibility has been demonstrated.

## Reproduce

The site build runs [audit.py](audit.py) using standard Python. It checks the ZIPs, part and placement counts, slice hashes, terminal maps and control inventory. The browser uses the exact same archives. Run the browser regression with Playwright and Chrome using `node site/tests/hog.cjs http://127.0.0.1:19321/hog/` against the served build.

For geometry regeneration, start at the repository root with a built site. Use Python 3.12 with NumPy, manifold3d, trimesh, lxml, contourpy, matplotlib, Pillow, resvg_py, Shapely 2, reportlab, pypdf and openpyxl. The slicer check uses Bambu Studio on macOS. These commands write into a new temporary directory. Review outputs before replacing any committed archives.

```sh
export SITE="$PWD/site"
export PRE="$SITE/dist"
export SNAP_BEDS=beds SNAP_RECORDS=data
scratch=$(mktemp -d)
cd "$scratch" || exit 1
python3 "$SITE/hog/generate.py"
python3 "$SITE/hog/firstfit.py"
python3 "$SITE/hog/prepare.py"
python3 "$SITE/hog/h2c_check.py" --out run.json beds/*/*.3mf FirstFit/*.stl
python3 "$SITE/hog/prepare.py" run.json
python3 "$SITE/hog/firstfit.py"
python3 "$SITE/hog/notes.py"
python3 "$SITE/hog/notes.py" pack
```

Use the H2C runner with a fresh CSV output for the public comparison. Inspect per-object extrusion, support, bed clearance, fine legends and diagnostics. Recheck the final PDFs, data, links and browser downloads independently before publication.
