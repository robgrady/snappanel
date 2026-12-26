# F-4E cockpit models · R3

[Open the pilot panel](https://robgrady.github.io/snappanel/front/phantom/?view=panel) · [Open the WSO panel](https://robgrady.github.io/snappanel/front/phantom/?seat=wso&view=panel) · [Tandem](https://robgrady.github.io/snappanel/tandem/) · [Review files](https://github.com/robgrady/snappanel/releases/tag/f4e-r3)

Choose **Panel** and click an instrument, or pick its ID from the component menu. **Inspect parts** opens that assembly in the workshop. Use **Explode**, choose a layer under **Inspect**, then **Isolate** or **Review selection**. **Feedback** can save a draft with the part, view and reference. Include a straight-on photograph and a dimension with units where possible. GitHub requires a separate submit action.

## What changed

The cockpit, tandem view, component benches, mesh review and workshop now call [one assembly builder](../r2/stack.js) for 63 pilot front pieces, 23 pilot console modules and 49 rear station assemblies. The planner uses this model for its F-4E replica side studies. [P05](https://robgrady.github.io/f4e-pilot-panel/) retains the original model, parts and wiring project. The old compact planner patterns are separate space-planning aids.

The shared models use the existing face openings and fit parts. R3 adds shaped bezels, several independent scales and pointers, instrument-specific relief, optical and scope parts, switches, indicators, guards and rear connections. Some assemblies still use representative switch bodies, knob scales, schematic markings or estimated layouts. A simulated pose does not establish calibrated motion. R3 shares the models across views. Exact geometry and P05-level historical fidelity remain open for individual review.

- The installed renderer merges compatible stationary meshes in local coordinates. It omits the separate logical wiring diagram. The workshop keeps the layers separate for selection and motion.
- DSCG and provisional DMAS use different inserts. **Exchange** swaps alternate rail sets. Selecting a part chooses its set and variant when needed. These sets cannot all be installed together.
- WS-grip, WS-ahc and WS-throt are electrical interface studies. Selecting one shows a separate service bench. WS-07C and WS-07D temporarily hide the centre stick for inspection. WS-command shows a rotating handle. The older pull sensor is an adaptation.
- The MTS and SimFab frames use the same panel geometry. Confirm sight lines, travel, knee space, removal, access and entry on the actual rig. Host placement remains a study.

## Waltham eight-day clock

[FP-30 in the cockpit](https://robgrady.github.io/snappanel/front/phantom/?part=FP-30) · [WS-09 in the cockpit](https://robgrady.github.io/snappanel/front/phantom/?part=WS-09) · [Try the stopwatch](https://robgrady.github.io/snappanel/front/assembly/#FP-30) · [Fit study](https://github.com/robgrady/snappanel/releases/download/f4e-r3/Waltham-R3.zip)

The reference is the luminous Waltham A-13A-1. The exact part number fitted to a particular Phantom remains unconfirmed. The [manufacturer’s specification](https://www.walthamclocks.com/a-13a-1.html) gives a 1 7/8 inch dial, about 47.6 mm. Compare the [1965 USAF example at AeroAntique](https://aeroantique.com/products/clock-aircraft-8-day-type-a-13a-1). The crown, pushpiece, numeral profiles, case, mounting positions and hand outlines are reconstructions. The clock sits on a proposed removable adapter over the larger R2 openings. The actuator paths are illustrative.

In the workshop, choose **Front** and **Start timer** to show local time and elapsed time. **Stop timer** holds elapsed time, **Flyback** returns the counter to zero, and **Reset** restores the sample pose. Selecting a different layer also returns to the review pose. The browser demo has no simulator connection.

The [R2 downloads](../r2/) retain the earlier faces and trial fittings. Use the R3 clock study for an unpowered face and clearance check. The separate hand samples are thickened printing trials. They require a new mechanical stack to work. Keep the soldered SP24-A and WAGO controller assignments for both routes. Report the carrier, view and module ID before changing any hole.

## Sources and credit

Compare Heatblur’s [pilot flight instruments](https://f4.manuals.heatblur.se/cockpit/pilot/flight_director_group.html), [pilot left panel](https://f4.manuals.heatblur.se/cockpit/pilot/left_sub_panel.html), [right panel](https://f4.manuals.heatblur.se/cockpit/pilot/right_main_panel.html), [WSO indicators](https://f4.manuals.heatblur.se/cockpit/wso/upfront_indicators.html) and [radar pedestal](https://f4.manuals.heatblur.se/cockpit/wso/pedestal_group.html). Follow the source link on each component for its own reference. The Waltham artwork was drawn for SnapPanel. No reference photograph is bundled.

The dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) is building fully functional Phantom simulator cockpits. Credit to Biggus (Biggus22) for the pilot panels and shared X27 board, and Des (Des-mundo) for the altimeter and vertical velocity indicator. See the [source register, original license and credits](../open/) and the [independent OpenPhantom models](https://robgrady.github.io/snappanel/front/openphantom/). OpenPhantom hardware and SnapPanel adaptations are identified separately.

## Digital checks

Run the site build first. Set SITE to the site directory and PLAY to the Playwright module. With Chrome installed, run `node phantom/r3/parity.cjs` and `node phantom/r2/tools/exercise.cjs` from site. For the full browser run set ALL=1 and pass the built assembly page URL to `node phantom/r2/tools/check.cjs`.

- 135 neutral assemblies passed the installed versus workshop comparison of triangle counts, bounds, centroid and RMS distance using transformed triangle vertices. This check excludes placement on the host, colors and artwork.
- Workshop selection checks cover 621 features, 697 fit solids, 58 pointers, 1,074 input leads, 458 outputs and 158 board instances. The UI checks cover front, exploded, wiring, feedback links and build options.
- Generate clock samples in a clean directory with [hands.mjs](../r2/hands.mjs), select only CLOCK records in hands.json, run [hands.py](../r2/tools/hands.py), then [fit-clock.py](fit-clock.py). The seven loose parts are an unpowered mock-up. Two sets of four hands are optional samples. Each STL and 3MF was sliced in Bambu Studio and OrcaSlicer with a 0.4 mm nozzle and 0.2 mm layers. No physical print, electrical commissioning, measured cockpit fit or DCS operation has been verified.
