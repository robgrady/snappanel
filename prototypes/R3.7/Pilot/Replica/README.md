# Aircraft modules · Replica studies 01

[Open the planner](https://robgrady.github.io/snappanel/planner/) · [Tomcat front index](https://robgrady.github.io/snappanel/planner/#left) · [Print patterns](SnapPanel-Templates.pdf) · [CAD and artwork](SnapPanel-Patterns.zip) · [Design register](https://robgrady.github.io/snappanel/planner/Review.csv)

A simulator builder should recognize the aircraft before seeing the title. A reference study preserves the aircraft’s control grouping and explores a way to mount it. The existing **compact** files deliberately move or combine controls. Both are useful. Only claim replica dimensions for features backed by measurements.

## Module build files

Follow the [build standard](Workshop/#the-module-standard) with the fidelity checks below. The [workshop](https://robgrady.github.io/snappanel/workshop/) starts with the F-14B(U) and includes individual guided builds, board maps, WAGO pinouts, BOMs and test sheets for all 81 patterns. There are separate physical and screen schedules for 44 readout designs. The original pattern ZIP remains a geometry reference.

## Acceptance rules for every aircraft and seat

| Review | Evidence to record with each revision |
| --- | --- |
| Identity | Aircraft, block or upgrade, crew position, era, equipment option, side, adjacent panels, source link and figure. Identify any conflict between a museum restoration and the simulator. |
| Geometry | Check a straight-on image against a dimensioned drawing or known part. Record the datums, scale in both axes, perimeter, chamfers, fastener centers, control centers, bezel and case sizes. Flag inferred dimensions. |
| Appearance | Compare a straight-on view beside the reference. Check spelling, type size, grouping lines, shape and color of knobs, guards, lamps, wheels, pointers and flags. Record substitutions, including simulated displays. |
| Control feel | Verify lever direction, gate, detents, lock, pull, momentary return, stacked shafts, guard and glove clearance. Check by touch with the pilot looking ahead. Keep grip functions on the correct grip. |
| Mount | Let the natural shape span multiple bays. Put rig differences behind the face. A support must preserve adjacent panels, rear cases, the fixed front beam, sight line, service path, harness, access and console lift. |
| Front | Keep the instrument group, scan order, sight, warning lights and display relationships. Compare angular position at the seated eye point, case depth and sight rake with a measured reference. Make an adapter for a different display. |
| Pilot fit | Record the seat, pedal position, monitor or headset, grip travel, knees and both entry paths. Verify reach separately on every rail with shoulders resting on the seat. Flag personal departures from original placement. |
| Validation | Keep scale checks, fabrication, installed tests, electrical checks, DCS behavior and independent builder review separate. Publish known deviations. Link the evidence before changing a status. |

**Current status.** All 170 legacy catalog entries remain compact. The register preserves collection IDs, including duplicate Phantom IDs. There are 81 new studies. Thirty are F-14B(U) pilot patterns, with 15 side and 15 forward or vertical groups. The F-4E pilot has 23 side and 25 forward or vertical studies. The other designs are the F-100D and A-10C II TACAN panels and F-16C MISC. The latter keeps autopilot at the bottom of the left forward panel. Each pattern is provisional. No complete aircraft has been measured or qualified as a one-to-one replica.

## F-4E pilot study

Use [Load layout](https://robgrady.github.io/snappanel/planner/#PH-study) and choose F-4E Study for 17 modules. Six additional wall and side studies need swaps or auxiliary supports. Inspect the [front index](https://robgrady.github.io/snappanel/planner/#PH-director) and [Phantom workshop notes](Workshop/#f-4e-pilot-edition) before selecting a case or actuator. The UHF and oxygen masks need multiple image zones. The raised OpenPhantom carrier remains separate from the trial face.

## Plan and test

1. Open **Load layout**. Start with empty rails, the 14-piece Tomcat review layout, or a compact starter. The sample layout makes room for simulator controls and does not reproduce every station or place every item where Grumman did.
2. Choose **Side panels**. Filter by aircraft, choose a card and add it to a rail. Click a placed module to change the start row, move it or remove it. Dragging is optional. **Front panels** opens reference views. On the Tomcat select a group on the front index to see its face. This exploded index is for identification. It has no calibrated relationship to the beam.
3. Check the available rows. Each outer rail offers six 12-row bays. The inner front of the left console offers two 8-row bays and the right two 10-row bays. Leave the rest of the inner areas for HOTAS. The planner keeps compact kits in matching bays. New side patterns can span boundaries, using the R3.7 row pitch. Real supports and trays may interrupt the space below.
4. Set the normal seat and pedals. Mark where you can operate a control at each rail edge with your head facing forward and your shoulders supported. In **Seated fit**, enter the intersection of those comfortable ranges for each lane in mm from the forward edge toward the seat. Mark the projected hand and grip sweep in each affected lane. The screen flags whole panel spans conservatively. A blank band is unmeasured. These one-dimensional checks cannot see lateral or vertical interference.
5. Print the patterns at actual size. Confirm the 100 mm line. For an oversized sheet, use its A4 landscape pair at the back. Overlap the artwork, then tape it. Try the paper mockups and temporary control shapes first. Check glare and readability in normal and dim light, full pedal travel, throttle and stick extremes, rest positions, keyboard access, cable slack, sight line and exit on both sides. Retest after any layout change.
6. **My plans** saves named snapshots in the browser and transfers editable JSON between devices. The active draft also saves locally where browser storage is available. **Save PDF** creates the side elevation map, inventory, measured bands, warnings, notes and fit checklist. The PDF has no drilling scale. It does not change the existing rig viewer or its saved plans.

## First unpowered fit

Try the DFCS face on paper first. Print one matching 3MF or STL face and four copies of rail-pad. Use the 3 mm thick pad as a dry-fit adapter. Each pad is 22.5 mm by 13 mm. A single pad works on both sides by turning it 180° in the plane of the face. Use one pad behind each scallop, with the relief toward the rail. Confirm the 6.9 mm stud trial bore against the [Hardware B gauge](../../Hardware/) before trying a fastener. Four proposed M3 clearance holes take trial low-head screws into tapped 2.5 mm pilot holes. Check tap depth, screw length, rear protrusion, stud engagement, retention and rotation first on a spare. The installed width with pads is 149 mm. These pads are positioning samples. Support the face independently during tests. Do not rely on a printed trial pad to retain equipment on a moving console.

The proposed face width is 146 mm. Its length uses the required row count less 0.6 mm of joint allowance. For instance, the master light occupies 21 rows with a 199.4 mm face. A single rear tray and wiring map from a compact kit cannot be assumed to fit these controls. Keep the SP24-A soldered board inside a wired panel and keyed WAGO 231 plugs at the interface. Check board count, contact count, shaft depth, termination, bend room and service access again after choosing actual controls. Use the separate W2 schedules for the electrical draft. Live electronics, mechanisms, mounted fit and simulator profiles need validation.

For front groups, trace and support the mockups separately. There are no drilled rig attachment holes in these front studies. Trial instrument bores and the HUD opening are placeholders until actual hardware is selected. Do not cut the beam. Retain the established [OpenPhantom integration](../../Front-Panel/PH-X2/) for the specific Des gauge cases. Credit to Biggus, Des and the dedicated OpenPhantom team building fully functional Phantom simulator cockpits.

## Source and uncertainty

- Heatblur’s [F-14B(U) pilot left console](https://f14.manuals.heatblur.se/f14bu/cockpit/pilot/left_console.html), [right console](https://f14.manuals.heatblur.se/f14bu/cockpit/pilot/right_console.html), [left vertical](https://f14.manuals.heatblur.se/f14bu/cockpit/pilot/left_vertical_console.html), [right vertical](https://f14.manuals.heatblur.se/f14bu/cockpit/pilot/right_vertical_console.html) and [center panel](https://f14.manuals.heatblur.se/f14bu/cockpit/pilot/center_panel.html) informed the grouping and appearance. Each drawing links to the corresponding manual section in the planner and Inventory.csv. These are original diagrams, with illustrative instrument scales, annunciator wording, markings, colors and switch positions. Perspective and hidden details limit accuracy.
- The B(U) DFCS replaces the older AFCS arrangement. The combined compact ACLS remote is split between DFCS, PDCP and grip functions. AP REF belongs on the stick and PLM on the throttle. Wing sweep, speed brake and the throttle quadrant need separate mechanical studies. The legacy TC series covers an earlier F-14B configuration.
- PCFlights lists [master light](https://pcflights.com/f14-tomcat-master-light-control-panel-flight-sim-parts/), [inlet ramps](https://pcflights.com/f-14-tomcat-inlet-ramps-throttle-control-panel/) and other simulator reproduction envelopes. These constrain rough sizes only. The linked products may represent a different variant. The manual controls take priority. No manufacturer drawing, surveyed flight article, simulator texture or game mesh is bundled.
- Other pilot references include [Heatblur F-4E](https://f4.manuals.heatblur.se/cockpit/pilot/right_console/front_section.html), [Grinnelli F-100D](https://grinnellidesigns.github.io/f-100d-manual/ARN-72%20TACAN/tacan.html), [Eagle Dynamics A-10C II](https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-warthog_2_flight_manual_en/) figure 129 on page 198 and [F-16C](https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-viper_early_access_manual_en/) page 47.

## Rebuild and report

Use the R3.7 Modules Python environment with CadQuery, trimesh, manifold3d and Shapely. Run `python -B make.py --test` to check hole spacing, containment and pad clearance. Run `python -B make.py` to regenerate data.json, kit solids and CSVs. From site run `node replica/patterns.mjs` with PLAY pointing to Playwright and Chrome available. Use `npm run build` in site to write the register, verify the matching slice report, run `python package.py` here, then rebuild the site for Pages. Rebuild the solids from the full source repository so the Modules and Source dependencies are available. The browser test in site/tests/planner.cjs uses a disposable browser profile and writes exports in its temporary folder.

Verification.csv checks the STEP solid and volume plus watertight, single-body STL and 3MF with matching hole topology. The recorded 328 slices cover 82 geometries in two formats in OrcaSlicer and Bambu Studio. A1 profile, generic PLA, 0.4 mm nozzle, 0.2 mm layer height and three walls. These tests do not verify print quality, plate strength, operating hardware or physical fit. Larger parts approach the build area. Check margins on the selected printer.

[Report a finding](../../../../FEEDBACK.md) with the collection, pattern key, revision, variant, seat, rig, actual measurement in mm, reference angle, observation and suggested change. Include a photograph with a ruler in the same plane if available. For reach issues, record the seat setting and affected rail. Mark the test as paper, printed, installed or in-sim.
