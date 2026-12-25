# F-4E component workshop R2

[Open the workbench](https://robgrady.github.io/snappanel/front/assembly/) · [Individual kits and full register](https://github.com/robgrady/snappanel/releases/tag/f4e-r2) · [P05 benchmark](https://robgrady.github.io/f4e-pilot-panel/) · [Original OpenPhantom hardware](../open/)

Select a station and type a module ID or a control name. Inspect lists the face openings, bezel controls, service buttons and STEP solids. Expand a control to select its individual layers. Isolate and rotate a part, or choose Explode to see how it relates to the face. Motion demonstrates a test pose. It has no calibrated relationship to the aircraft.

Wiring shows a logical layout. Select an input, then one row to trace its two wires across the same numbered J1 and J2 pads to the WAGO position. The separate driver schedule covers displays, lamps and mechanisms. Check both routes under Build where applicable. The download for each assembly includes a review sheet, BOM, contact map, board files, print files, guide and test records. Choose one file format per part. Confirm quantities for shared controllers across the station. Read Start-here.md before mixing files from earlier revisions.

Feedback saves a local draft by review target when browser storage permits. Save text exports a copy. GitHub opens a draft and requires sign-in and explicit submission. Include the aircraft configuration, part or wire, photo or measurement, expected behavior and observed result. The copied link records the module, preset view, layer, isolation, route and motion. Free orbit and zoom stay local. [Review process](../Review.md)

## Evidence

| Scope | Digital evidence | Still open |
| --- | --- | --- |
| 63 front, 23 side, 49 WSO assemblies | 553 face positions and 68 bracket or service functions linked to contacts or indications | Measure the actual part and confirm aircraft configuration |
| 697 STEP solids | Converted from the existing fit assemblies or side faces. FP-04 uses its dedicated [ADI R1](../../../prototypes/R3.7/Front-Panel/PH-03/ADI/) model instead | Only that ADI has a hardware photo comparison. A cutout, trial grip or breakout does not establish replica fidelity |
| 158 passive PCB copies | 1,074 individual input leads. 458 indication records include both implementation options | Confirm donor pinouts, controller capacity, separation, contact quality and wire lengths |
| 58 pointer studies | Closed STL geometry. 232 slices across STL and 3MF in OrcaSlicer and Bambu Studio, A1 profile with a 0.4 mm nozzle and 0.2 mm layers. [Dimensions](tools/Pointers.csv) and [software results](tools/slice-report.csv) | Test the shaft, balance, strength, tail sweep, adjacent pointers and drive on the bench |

Provisional hardware includes rear service controls, solder lugs, knobs, switch bodies and cable routes. The model shows example states and motion for inspection. Only the parts identified in the kit have fabrication geometry. Pointer trials have a reinforced spine, a 2.2 mm gauge bore and 0.8 mm thickness. Their SVGs preserve the thinner graphic outlines. Slot and lever studies, including the WSO command pull, remain adaptations. Verify each against the source before promoting an assembly. Installed fit, hand travel, sight lines, egress, electrical operation and DCS remain untested.

## Schedule changes

The R2 per-kit CSVs and illustrated review supersede earlier guide illustrations and schedules for these changes. The original archives remain unchanged.

* [FP-02](https://robgrady.github.io/snappanel/front/assembly/#FP-02) and WS-01B use a moving Mach scale around a single speed hand. S01.03 in the pilot station and S01.08 in the WSO station now designate ring mechanisms. Compare the [flight director group](https://f4.manuals.heatblur.se/cockpit/pilot/flight_director_group.html) and [rear instruments](https://f4.manuals.heatblur.se/cockpit/wso/upfront_indicators.html).
* [FP-20](https://robgrady.github.io/snappanel/front/assembly/#FP-20) retains the separate fuselage tape and four internal fuel digits in 10 lb increments. S03.09 is unused. See the [right main panel](https://f4.manuals.heatblur.se/cockpit/pilot/right_main_panel.html).
* [FP-30](https://robgrady.github.io/snappanel/front/assembly/#FP-30) uses S03.22 for elapsed seconds and S03.23 for elapsed minutes. The pusher is at upper right. See the [left sub-panel](https://f4.manuals.heatblur.se/cockpit/pilot/left_sub_panel.html).
* [WS-09](https://robgrady.github.io/snappanel/front/assembly/#WS-09) adds the fourth hand on S05.21 for elapsed minutes. S02.21 tracks elapsed seconds. B03 is the upper right stopwatch button. Its proposed X3 and X4 path uses D8-A positions 3 and 4 to E02 B26 and its return. These addresses are unused elsewhere in the reviewed rear schedules. Verify the existing controller, button bracket, physical travel and timing before wiring. See [WSO upfront indicators](https://f4.manuals.heatblur.se/cockpit/wso/upfront_indicators.html).

Thank you to Biggus (Biggus22), Des (Des-mundo) and the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) working toward fully functional Phantom simulator cockpits. Biggus contributed pilot panels and the X27 board. Des contributed the altimeter and VVI and recommended soldered connections. [Original attribution, MIT license and file provenance](../open/) remain separate from the SnapPanel studies.

## Reproduction

The regular site build uses the checked-in CAD conversion, PCB, pad and schedule snapshots. Run the site build from the site directory. The workshop writes a single offline-capable HTML file to dist/front/assembly. The R2 data contains the reviewed geometry in hundredths of a millimeter for compact transport. User-facing sizes use millimeters rounded for workshop use.

For a new revision work in an empty build directory. Set BASE to the repository root, SITE to its site folder, XF to site/phantom, Q to prototypes/R3.7/Front-Panel/PH-03, TR to prototypes/R3.7/Front-Panel/PH-WSO/Workshop and B to prototypes/R3.7/Pilot/Replica/Workshop. Use absolute paths. Set O to an empty output directory. Set AF to Pilot-03.zip from Q, AS to dist/workshop/SnapPanel-F-4E.zip, AR to [WSO-W2.zip](https://github.com/robgrady/snappanel/releases/download/f4e-wso-02/WSO-W2.zip) and ADI to [FP04-R1.zip](https://github.com/robgrady/snappanel/releases/download/f4e-adi-r1/FP04-R1.zip).

1. Run tools/inputs.py with Python. Install occt-import-js 0.0.23 in the build directory and run tools/convert.cjs with Node. Run tools/merge.py with Python. It validates the pad order and joins the reviewed revisions from tools/revision.py. Rebuild the site and copy the generated index.html to Assembly.html under O.
2. Run hands.mjs with Node and then tools/hands.py with Python, CadQuery, Shapely and trimesh. Re-slice the new STL and 3MF trials in both slicers and write slice-report.csv in the supplied format. Treat earlier results as revision-specific.
3. Set PLAY to the installed Playwright module path. Run tools/exercise.cjs for visibility and connectivity checks and tools/check.cjs with ALL=1 for front, exploded and wiring captures in Chrome. Set FONTDIR to a folder containing Arial.ttf and Arial Bold.ttf. Run tools/sheets.py with ReportLab and Pillow, then tools/pack.py. The packer checks the print sets and archives and writes digests in the register. Inspect the PDFs and verify the published assets separately.
