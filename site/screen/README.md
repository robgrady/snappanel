# Monitor planner

[Try the planner](https://robgrady.github.io/snappanel/screen/) · [Front library](https://robgrady.github.io/snappanel/front/)

Stewmanji suggested planning a modular surround for a 27-inch monitor. The planner starts there. It works with a flat screen, standard front module envelopes and measured devices on any of the four edges. It proposes a layout for a cardboard trial. It makes no structural, electrical or aircraft fidelity claim.

## At the workbench

1. Pick the **actual active diagonal** in inches and the pixel aspect ratio of the whole panel. For example, 3440 × 1440 reduces to 43:18. Display marketing sizes may be rounded.
2. Measure the housing without its stand. Enter the case width, height and depth in mm. Check the chin and side bezels on the real device. The image in the diagram is centered.
3. Choose a gap and enter the free width and height. These limits apply to the smallest outside rectangle. For a fixed screen center compare each edge distance separately.
4. Start with a preset or empty frame. Choose an edge to add, remove or move modules. Use Custom device for a measured unit. Up and down change list order, which runs left to right on horizontal rows. Changing the preset replaces the entire surround.
5. Save the JSON plan or copy a link. A link includes device names in plain recoverable form. Avoid personal information. My MTS opens the installed equipment study, adding the monitor kit and a desk frame if required. Use its monitor link to return. Save the monitor plan separately from named console layouts.
6. Print the summary for the bench. For a full-size template choose Letter or A4, use the orientation shown, set scale to 100%, disable headers and measure the 100 mm ruler. Trim one sheet of each pair, overlap by 10 mm and align both crosses on the seam. The SVG is an alternative for large paper. Solid outlines mark cases and modules. Dashed outlines mark the active area and frame.
7. Tape the mock-up to cardboard and check seated sight line, hand and knee travel, entry, desk motion and the path for plugs and cables. Record actual dimensions and the tightest measured clearance in a [fit report](https://github.com/robgrady/snappanel/issues/new). A photograph and saved layout help reproduce the result.

## Dimensions and source data

- For diagonal D and ratio u:v, active width and height equal (u,v) multiplied by 25.4 mm/in × D divided by the length of (u,v). Until measured, the case adds a provisional 18 mm overall horizontally and 25 mm vertically. The depth input starts at 44 mm. The initial gap is 8 mm.
- The [FP 0.1 bridge](../../prototypes/R3.7/Front-Panel/bridge.py) supplies upper bodies of 194 × 204 × 56 mm, lower bodies of 181 × 102 × 48 mm and the 1214 mm span between X −607 mm and +607 mm. [Module IDs](../../prototypes/R3.7/Front-Panel/modules.csv) identify reference functions. The generated faces illustrate space and grouping. No aircraft kit geometry, controls, PCB or pin assignments change here.
- Left and right stacks center vertically against the case. Top and bottom rows clear the tallest stack or the case, whichever is taller. The four **proposed** 20 × 20 mm rails sit behind the deepest body. Two full-width horizontal rails cap two uprights. Nominal lengths omit joints and hardware allowances. The model shows stand-off space only. The screen needs its own mount. Support the surround independently and resolve actual brackets, overhangs, fasteners, loads, cooling and cable bend clearance before fabrication.
- The [March base study](../../prototypes/R3.7/Source/mts.py) sets TOP to −484.5 mm. The [equipment study](../../prototypes/R3.7/Source/mts_gear.py) puts the monitor plate center 485 mm above the desk frame datum and the worktop 117 mm above it. My MTS centers the back of the case at the plate front, Y 991 mm and Z 470.5 mm. The 368 mm difference gives a height comparison only. The adapter contact table excludes the new layout. A lower edge below desk height may still clear the worktop in depth. Verify on the actual rig.
- Inputs and reports use mm to one decimal place. The geometry retains full precision. Rear depth includes the nominal rail and excludes protruding controls, stand, mounts, connectors and cable bends. Curvature and off-center mounting require a separate study.

## Verification

From `site/`, run `node screen/check.mjs` and `npm run build`. Serve `dist/` at a local web root. Run `node tests/screen.cjs http://127.0.0.1:8918/` with Playwright and Chrome installed, substituting your server address. The generated `dist/screen/index.html` also opens offline. Copy link, My MTS, front library and issue reporting point to the published site when opened from disk.

Check both print modes in Chrome. Verify the overlap cross centers and the scale ruler before using a physical print. A browser check cannot verify a printer or rig.
