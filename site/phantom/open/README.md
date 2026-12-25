# OpenPhantom hardware in SnapPanel

The dedicated [OpenPhantom Cockpit Project](https://github.com/Biggus22/OpenPhantom) team is working toward fully functional, home-built F-4 Phantom simulator cockpits for DCS. Thank you to [Biggus (Biggus22)](https://github.com/Biggus22) for the pilot panels and shared X27 board and [Des (Des-mundo)](https://github.com/Des-mundo) for the altimeter and vertical velocity indicator. Des also recommended soldered connections on the SnapPanel module board.

[Open the interactive review](https://robgrady.github.io/snappanel/front/openphantom/) · [Printable review and downloads](https://github.com/robgrady/snappanel/releases/tag/openphantom-review-1) · [Original repository at 1e88154](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b) · [68 source files with hashes](files.json) · [Original MIT license](LICENSE)

Copyright © 2025 Biggus22. The design files, electronics and sketches originate with OpenPhantom. SnapPanel converted the source files for inspection and added colors, illustrative positioning, cockpit cross-references and review tools. These modifications are independent. Issues opened here belong to SnapPanel. This review does not imply upstream approval.

| OpenPhantom design | Source model and related files | SnapPanel comparison |
| --- | --- | --- |
| [Des’s altimeter](https://robgrady.github.io/snappanel/front/openphantom/#OP-ALT) | 24 STLs, gear diagram, schematic, BOM, sketch and fonts | FP-07 and WS-01A C02 |
| [Des’s VVI](https://robgrady.github.io/snappanel/front/openphantom/#OP-VVI) | 11 STLs, proposed schematic and sketch | FP-08 and WS-01A C01 |
| [Biggus’s AFCS](https://robgrady.github.io/snappanel/front/openphantom/#OP-AFCS) | Revised STEP, 177 solids | PH-afcs |
| [Biggus’s VOR / ILS](https://robgrady.github.io/snappanel/front/openphantom/#OP-VOR) | STEP, 212 solids, parts list and [PCB](https://robgrady.github.io/snappanel/front/openphantom/#OP-NAV) | PH-vor |
| [Biggus’s transponder](https://robgrady.github.io/snappanel/front/openphantom/#OP-Transponder) | STEP, 877 solids, [main board](https://robgrady.github.io/snappanel/front/openphantom/#OP-IFF) and [thumbwheel board](https://robgrady.github.io/snappanel/front/openphantom/#OP-THUMB) | PH-iff |
| [Biggus’s X27.168 board](https://robgrady.github.io/snappanel/front/openphantom/#OP-X27) | Gerbers and BOM with optical or Hall sensing options | Separate driver candidate |

## Findings for builders

- The WSO folder has a readme only. Both shared gauge sketches use WSO signals. The altitude display and VVI share the second Nano according to the sketch and BOM. Confirm the interconnect and display assignments before wiring. The VVI references Fonts/MS33.h, absent in this snapshot. The two altimeter font files have different names.
- The altimeter gear pair shares an origin and its joint pair is offset by 120 mm. The review places these four pieces to the right. It centers the VVI, offsets pointer and lettering layers for visibility, and separates parts by depth. Colors, group names, distances and empty openings are illustrative. The original STEP files supply unlettered surfaces. Use the unmodified files to measure.
- Compare the optional [X2B carrier](https://robgrady.github.io/snappanel/front/gauges/) before adapting either seat. Neither the pilot openings nor the rear carrier are a proven drop-in fit. Verify the WAGO adapter, power, cooling, shaft travel, actuator alignment and controls independently. Firmware was inspected, not compiled or run.
- The four PCB archives passed ZIP integrity checks. Review images are generated from the source Gerbers. The round X27 preview uses a corrected circular mask outline. Inspect the source layers and drills in a CAM viewer before fabrication. No routing, electrical or manufacturing approval is implied.
- The tachometer and fuel flow specifications, panel dimensions and four other reference PDFs remain linked as documentation. This revision has no corresponding tachometer or fuel flow instrument CAD.

## Regeneration

The site builds from catalog.json. To regenerate the source review, use a separate working directory with the pinned checkout in op. Use mesh.py with ALT, VVI, AFCS and VOR in turn with CadQuery 2.7 and trimesh. Use import.cjs with Transponder and occt-import-js 0.0.23, creating wasm first and moving the result up one directory. Use boards.py with Gerbonara and gerber.cjs with PLAY set to the installed Playwright package and Chrome available. Run catalog.py last. Compare the counts above and verify the source hash list. Mesh coordinates are quantized for viewing. Keep the original models unchanged.
