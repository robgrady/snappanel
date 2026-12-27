# SnapPanel · Hardware B

**Eight-row correction** · Pause the original 06 tray step in LI1 and LI2. Keep both 150 × 10 × 3 mm bars transverse per bay. The older tray blocks four lead openings when rotated, or overlaps its neighbor by 1.8 mm inline. [Inspect SP8-A](https://robgrady.github.io/snappanel/hardware/#short) or [download the paired trial](SP8-A.zip). Use SP8-Q before printing two trays. The six STL and 3MF files produced toolpaths. Both tray solids and all 24 straight tie passages cleared in the simplified bench study. Check actual straps, head access, latches, service travel and removal. No installation approval. Exclude E1 and E2. The earlier Hardware B ZIP remains a separate reference.


[3D workshop](https://robgrady.github.io/snappanel/hardware/) · [Fit guide](https://robgrady.github.io/snappanel/hardware/Fit-guide.pdf) · [Complete hardware](https://robgrady.github.io/snappanel/hardware/SnapPanel-Hardware-B.zip)

Print **SP-Stud-Check** first and try your simulator's actual fasteners. SP8-Wing, SP10-Wing and SP12-Wing use 6.9 mm clearance holes in 3 mm thick printed wings. An alternate bore is identified in its filename. Keep the rail-side relief down. Retain the metal D5 preparation for hardware installation. The gauge tests clearance only. Do not swage the cup into plastic or rely on a print to hold an overhead or moving load.

For each **12-row side bay** with more than one plug pair fit **SP12-Tray**. For a single digital pair in 10 or 12 rows use the original **06_WAGO_tray** and its hardware. Read Fit-guide.pdf before routing cables. BOM.csv covers one bay. Pilot Shopping.csv and the first collection Parts.csv give layout quantities. Front avionics, USB, separate power and backlighting need their own supports. The tray creates no new controller inputs.

## Contents and limits

- Choose 3MF or STL at 100% scale. The plain STEP solids omit recessed markings. SP12-Fit.step is a reference assembly with a sample PH-01 face, simplified contacts, lead direction and keeper bands. Never print the assembly as one part.
- geometry.json records the print checksums, gauge holes, ribs and slots. In the centered top view Y points forward. model.json contains the display meshes. Positive Z is up. The first collection and pilot kits share some panel identifiers. Clearance.csv covers 102 records for the 12-row bays, including repeated designs.
- Slices.csv records separate OrcaSlicer and Bambu Studio checks of the 11 revised parts in each format on an A1 profile, PLA, 0.4 mm nozzle, 0.2 mm layers, three walls. The measured path envelopes predict bore clearance. Verify on actual equipment. The legacy single tray is included for convenience.
- Latch motion, flexing, wire bends, tie heads, physical termination and fastener retention remain bench tests. Stop if the connectors cannot be serviced or strain the wiring. Report the measured stud and hole diameters, printer, material, kit code and tray photo in a [fit report](https://github.com/robgrady/snappanel/issues/new?title=Hardware+B+fit+report).

## Rebuild from the source repository

Use the Modules CAD environment in the R3.7 tree. From Hardware, run `python hardware.py build` and `python assembly.py build build/PH build/BU build/HU build/HG` with the four extracted pilot kits at those paths. Only their side.json files are read. Run `python check.py build jobs` against separate local jobs under jobs/{orca,bambu}/slicer/part-format/plate_1.gcode and Bambu result.json. Keep G-code local.

From site/, use hardwarePage from hardware-build.mjs to render build/index.html with the new model. Use tests/hardware.cjs from the parent of build/ to capture the loaded, gauge and top figures. With Playwright and Chrome, run `node guide.cjs .` in Hardware, then `python pack_hardware.py build`. Rebuild Modules/package.py and Pilot/release.py after the hardware archive. The site takes its files from the same archive.
