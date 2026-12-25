# SnapPanel PH-02 · F-4E rear workshop W2

[Open tandem](https://robgrady.github.io/snappanel/tandem/?view=wso) · [Get all modules](https://github.com/robgrady/snappanel/releases/download/f4e-wso-02/WSO-W2.zip) · [Station sources and limitations](https://github.com/robgrady/snappanel/tree/main/prototypes/R3.7/Front-Panel/PH-WSO/)

[Inspect the exploded models](https://robgrady.github.io/snappanel/front/wso/) · [Printed guides, first trial and 3D files](https://github.com/robgrady/snappanel/releases/tag/f4e-wso-02)

## What changed

W2 keeps the W1 openings, rail pads and nine frames. All 49 kits now have a loose rear shell, an illustrated assembly chapter, Fit.step and a Fit-parts.csv matched to control identifiers. Use that sheet to supplement the electrical BOM. Count each face and rail pad once. Print either STL or 3MF per listed part. Fit-switch-shield is an optional clearance coupon. See register/Hardware.csv for all assemblies. The first sheet in each guide precedes the electrical sequence.

The variant registers cover 45 DSCG inserts or 44 DMAS inserts, including the three donor interface mockups. L8 and R7 are separate exchanges. Variant totals exclude the exchanges. Keep unused connector channels unassigned and retain original controller numbering when omitting modules. Do not add pilot counts to this harness.

## Start with the scope

1. Open register/DSCG-Index.csv or DMAS-Index.csv to select the baseline. The full library includes alternate panels. W numbers identify WSO modules. E, L and S host numbers refer to the WSO controller pool only. Use separate controller identities for the pilot. Simulator bindings and driven exports remain pending.
2. Read modules/WS-07A/Guide.pdf. Print Face/Template.pdf at actual size and measure the 100 mm bar. Compare the 141 × 118 mm opening with the active image and the panel body. The 196 × 149 mm face uses a 48 mm deep shell. The mask projects 18 mm behind the face. Trial the two side pieces and the two cross rails on a 160 × 108 mm hole pattern with four M3 fasteners. They are measuring aids. Replace them with an independently supported donor bracket. Select one display route. Both scope routes require video. Physical means a dedicated screen here. Mechanical gauges use separate pointer or drum paths.
3. Print a single 3 mm face from STL or 3MF, flat back on the bed. Print shared/Print/Fit-hood with the broad sight line toward the eye. The upper opening shifts up 28 mm over 39 mm of depth. Trial the hood above the screen and check access to WS-07B. A slice is not a support or print quality test.
4. In Frames/Layout.csv, locate 07B, 07A and 07C from the top left. Use card first. Frame-07.dxf and the STEP stock relate to a 6 mm thick trial frame. DXF uses the lower left as origin, positive Y upward. The opening leaves 2 mm of seat around the insert. A removable clamp or independent bezel must retain each insert. Frame files are full size, some larger than desktop beds. Do not use the seat alone to support loaded instruments.
5. Mount the unpowered case on a bench. Check every contact against Pads.csv, the board drawings and the numbered guide. The optional screen and physical paths have separate purchase and wiring files. Use a soldered SP24-A and keyed WAGO connections for panel inputs. Video, illumination and driven outputs have their own circuits. Measure cable lengths after routing. Use no live equipment until power, drivers, current limits, strain relief and protection have been reviewed.
6. Test the view at the actual sitting height. Move the centre grip through its full range. Withdraw it before removing 07. Leave clearance for plugs, hand access and both emergency handles. Record each step in Tests.csv. Repeat with another builder before claiming a fit.

## What to install

All 49 numbered face studies have editable definitions, proposed artwork, an actual-size template, STEP, STL, 3MF, guide, parts, controller and test records. The nine frames use the geometry in Frames/Layout.csv. Substitute 03D for 03C in DMAS. The right keyer replaces R4 and R5 together. R1 and R2 occupy 20 inboard rows. R3, R4 and R5 or the keyer, R6 and R8 use 64 of 72 outboard rows. Left L1 and L4 take 16 inboard rows. L2, L3, L5, L6 and L7 use 68 outboard rows. Fit L8 instead of L6, or R7 instead of R6, or design additional supports. Check real lever reach, plug lengths and panel depth.

For procurement take the variant BOM. Include Core once, add Lighting only if wanted, then pick Screen or Physical per module with outputs. Shared controllers are counted once per distinct controller ID. BOM-Screen and BOM-Physical each include the common parts and optional lighting. Use one list per insert and filter the Set column. Never add the two lists together. The library totals include alternatives. Do not order all rows together.

## Gauge and control stacks

The face front is Z = 0 mm. Fit-parts.csv locates each part by its bounding-box center from the face top left and its rear Z coordinate. The flared hood is centered at its base on the screen. The bounding-box center is 16 mm above that point. Shell depths are 32 mm on gauge faces, 48 mm at the scope and 26 mm elsewhere. The top notch is a trial cable exit. Check plug access and leave room behind the open shell. Printed cases need a separate retention design.

For each dial use the cut disc diameter in Fit-parts.csv. A 1 mm clear disc rests in a 1.4 mm deep pocket with 0.3 mm radial play. The 17 mm barrel sits behind the 3 mm face and a 5 mm bezel sits in front. C-numbered SVGs show a sample state. Use the optional 3 mm trial back to check a shaft through a 7 mm bore and two 3 mm holes on 20 mm centers. A single printed needle is a fit test only. Nested pointers, drums, servos, end stops and calibration require donor-specific design. Omit the shaft back for display trials.

Each pull guide uses a 5 mm stem in a 5.6 mm bore. Check free travel with the matching handle. The command sensor is a simulator input. Verify all shaft adapters, legends, retention and knob clearance before installing on the rig. Set aside the old generic lamp well where a specific baffle is listed.

## Evidence and limitations

The W2 study checks 49 STEP assemblies and 179 printed designs, including the retained W1 faces and fit parts. See register/slice-report.csv for 716 individual slicer records. Scope support strips are assessed empty. The collision checks exclude bought devices, LED strips, looms, host frames and moving travel. The existing SP24-A is a soldered universal breakout. Pads.csv maps each board copy to its keyed disconnect. Use Outputs.csv and the applicable Wiring file for driven devices. Any B-number controls need their own rear or bezel fixtures. Cut-list.csv leaves wire lengths and wire sizes for a measured installation. The guides provide proposed wiring for review. No current budget or installed hardware has been qualified.

## Fit aids and boundaries

- Print one rail-pad per wing location. Use the Hardware B trial interface. Fit-board-strip checks 80 mm spacing, and Fit-cable-stay tests a tie position. The small faces may need a separate board carrier. Insulate and support production electronics independently.
- Match Fit-bezel suffix to nominal dial diameter. Fit-lamp-well is a 27 × 15 mm test pocket. Fit-keycap, Fit-knob, Fit-handle, Fit-encoder-spacer and Fit-switch-shield are one-size samples. Check each shaft and donor before multiplying quantities. The grab mockup uses one Fit-grab and two Fit-grab-foot parts per side. No printed grip, frame, mirror or bracket carries human loads.
- The three grip, throttle and antenna interface plates are bench input breakouts for donor controls. They do not reproduce control mechanisms. The command and pedal inserts simulate inputs. No live aircraft systems are intended.
- Mechanical dial drives, display mounts, final fasteners, optical quality, active electronics, wiring on the bench, software bindings, exact cockpit fidelity, egress, structural capacity and independent tests remain open. The nine cassette drawings describe flat inserts and carriers, not completed housings. Variant-specific key order and panel location need an identified donor.
- [Heatblur WSO manual](https://f4.manuals.heatblur.se/cockpit/wso/overview.html) informs the groupings. The late comparison uses a [secondary modeling reference](https://modelingmadness.com/review/viet/brownf4e.bak). Thanks to Biggus, Des and the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) building fully functional Phantom simulator cockpits. W2 uses independent SnapPanel geometry.

## Regeneration

Use fresh W and STAGE scratch directories. Generate the W1 face set and frames using the adjacent Workshop source. Verify openings against the W2 catalog, then write its panels array to W/data.json. Run hardware.py, art.mjs, schedule.py and the pilot Workshop print.cjs. Run stacks.py. Build the site, put the WSO component HTML at O/Components.html and run photos.cjs in W using Playwright with Chrome. Use cards.py after printing the electrical guides. Supply the actual dual-slicer report in W before release.py. Run the catalog script review.cjs in W for the linked visual index. A changed part requires fresh slices.
