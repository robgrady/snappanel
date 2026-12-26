# B2 • Print sets and input checks

**On hold for reference review.** A-10C II HG-X1, HG-X5, HG-A3 and HG-A4 omit control positions. The CDU also uses the wrong PG actuator. [Check the register](https://robgrady.github.io/snappanel/quality/) before printing or ordering. This notice supersedes the archived build directions for these four kits.

[Choose a module](https://robgrady.github.io/snappanel/bench/) · [Trace the PTID](https://robgrady.github.io/snappanel/bench/?trace=1#rio-ptid) · [Kit index with checksums](data/B2-index.csv) · [B2 release](https://github.com/robgrady/snappanel/releases/tag/build-b2)

B2 applies the [module build standard](../b1/#module-standard) to 140 additional entries. It also replaces the two F-14B(U) RIO PTID assemblies. Use only the B2 mounting patterns, actuator references and input maps for these two assemblies. The F-14B RIO retains its round TID.

| Aircraft | Designs | Coverage |
| --- | ---: | --- |
| A-10C II | 48 | 47 pilot designs and the separate W2 TACAN |
| F-100D | 33 | 32 pilot designs and the separate W2 TACAN |
| F-16C | 32 | 26 starter bays, five compact panels and W2 MISC |
| F/A-18C | 26 | 16 side and 10 forward or lower starter positions |
| F-4N | 1 | Naval ACLS in the mixed Phantom set |
| F-14B(U) | 2 | RIO PTID and auxiliary keypad |

Counts include alternate designs for the same space. The 52 starter positions are simplified R3.7 adaptations. W2 keeps its own support geometry. The five aircraft do not have full-scale replica coverage. A moved module requires a compatible bay and reassigned host channels. The build ledger covers one module at a time.

## PTID bench sequence

Heatblur documents the 20 pushbuttons in the [PTID systems chapter](https://f14.manuals.heatblur.se/f14bu/systems/ptid/programmable_tactical_information_display.html) and the upper and auxiliary controls on the [RIO center console](https://f14.manuals.heatblur.se/f14bu/cockpit/rio/center_console.html). Dimensions, switch hardware, controller banks, the control legends and the static sample image are SnapPanel design choices.

1. Open the [main assembly](https://robgrady.github.io/snappanel/bench/#rio-ptid). Face the display. PB01–07 run down the right edge, PB08–13 run right to left and PB14–20 run up the left edge. Try the 8.2 mm button bore with one switch before printing the full face. Use the actual switch actuator on a working build. The printed dummy keys are static.
2. Choose **Rear wiring**, then select a key. Check both leads against the wiring table. The diagram spreads the service parts out for clarity. Read the contact numbers from the connector markings. The apparent left-to-right order changes when viewed from behind.
3. Check normally open and common with the harness disconnected. The five bezel D8 pairs A–E carry PB01–04, 05–08, 09–12, 13–16 and 17–20 respectively. Each plug carries four consecutive signal and return pairs, 1/2 through 7/8. PB20 uses board 2, Y7 and Y8, D8-E pins 7 and 8. Verify open, press, release and adjacent contacts at the rig end.
4. PTID-1 reserves 20 logical inputs for the keys. PTID-2 reserves 16 for six navigation positions, two brightness encoders, one contrast encoder and four simulated power positions. The [auxiliary panel](https://robgrady.github.io/snappanel/bench/?trace=1#rio-ptidaux) uses a separate board and plug with AUX-1 inputs 1–3. Keep these port names local to each module. Verify shared returns, encoder support, actual controller pins and host configuration separately. The screen, lighting and signal drivers require separate hardware.
5. For an already configured controller that appears as a browser gamepad, map buttons in the order shown and choose **Test controller**. Use one press and release at a time. Check the reported label against the physical key. A 20-button check requires at least 20 reported buttons on the selected input device. **Save check CSV** records the observed cycles locally and leaves continuity and DCS columns pending. Test the simulator bindings in the correct seat. A browser press cannot confirm a DCS action.

## Evidence and reproduction

The 142 sets contain 1,954 placed copies across 424 3MF plates. Mesh checks cover single closed positive-volume solids, nominal intersections within each print assembly and placed quantities. The service board area has a separate origin. OrcaSlicer emitted extrusion paths for every plate using an A1 profile, 0.4 mm nozzle, 0.2 mm layers, generic PLA and three walls. Inspect overhangs and bridges, bed margins and optional supports on the intended printer. Thin graphics and small actuator features need a first article. The PTID face spans 253 mm. No physical fit, powered operation or DCS acceptance is implied.

Use a clean scratch directory, Python 3.12 with the R4 geometry and PDF dependencies plus resvg_py, and the R3.7 checkout. Set SITE to the site directory, R to prototypes/R3.7, PRE to a built reference site with the original four pilot ZIPs, and OUT to the desired local collection folder. Capture the exported starters, aircraftControls and instruments from R3.7 Source/aircraft.js as layouts.json. From scratch run b2/make.py with Python -B, inspect any FAILED lines, then run b1/check_slice.py with OrcaSlicer installed. The latter can also check standalone meshes. Run b2/ledger.py, b2/books.mjs with @oai/artifact-tool, b2/guides.py and b2/pack.py in order. Use an empty destination for each release. Keep generated machine instructions local.

The Pages build validates the committed pool, schedules, assignments, checksums in the release index and links. Compare the uploaded bytes to release asset digests before publication. The integrated cockpit uses the same STL assembly for matched placements. Generic or reassigned controls can retain the layout study when the exact bay is unavailable. Separate W2 parts remain accessible through the aircraft library.
