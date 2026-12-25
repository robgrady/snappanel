# SnapPanel · Replica workshop W2

[Choose a module](https://robgrady.github.io/snappanel/workshop/) · [All guides](https://robgrady.github.io/snappanel/workshop/SnapPanel-Workshop.pdf) · [All print and wiring kits](https://robgrady.github.io/snappanel/workshop/SnapPanel-Workshop.zip) · [Parts index](https://robgrady.github.io/snappanel/workshop/Index.csv) · [File a test](https://robgrady.github.io/snappanel/roadmap/#test=SP-03)

**Home simulator engineering drafts.** The 81 studies cover 48 F-4E and 30 F-14B(U) pilot groups plus F-100D TACAN, A-10C II TACAN and F-16C MISC. W2 is a documentation revision of the integrated R3.7 system. Its wiring follows interface draft 0.2. The older compact designs have separate wiring maps.

## F-4E pilot edition

[Open the workshop](https://robgrady.github.io/snappanel/workshop/#PH-comm) · [416-page manual](https://robgrady.github.io/snappanel/workshop/SnapPanel-F-4E.pdf) · [F-4E kit](https://robgrady.github.io/snappanel/workshop/SnapPanel-F-4E.zip) · [Side layout](https://robgrady.github.io/snappanel/planner/#PH-study) · [Forward index](https://robgrady.github.io/snappanel/planner/#PH-director)

The [dedicated OpenPhantom team](https://github.com/Biggus22/OpenPhantom) is working toward fully functional Phantom simulator cockpits. Thanks to Biggus for the pilot work and X27 board designs and Des for the altimeter, VVI and common soldered board recommendation. SnapPanel’s W2 masks are independent provisional designs. The [PH-X2B installation](https://robgrady.github.io/snappanel/front/gauges/) is a separate carrier option for Des’s full-depth instruments above the intact beam. Do not fit those bodies to the new 3 mm PH-alt mask.

Use PH-afcs first to test five switch signals with one SP24-A and two D8 plugs. Then try PH-vor for analog levels and dual rotary input. PH-comm needs three boards and seven signal plugs. Verify room for the cases, connectors, selector bodies, labeling and light baffles with a cardboard stack before cutting a carrier. The UHF command lamps follow seat ownership. Its two image zones clear the nominal bores. Check the complete monitor frames. PH-tacan retains a push substitute for the actual outer band ring and places the test lamp above the button.

The pilot edition includes 23 rail studies and 25 forward or vertical studies. A 17-piece example leaves the throttle and stick areas free. Use auxiliary mounts for wall equipment or exchange panels. The front diagram is an exploded index. These trial boundaries, legends, detents and scale graphics still need reference photographs and measured dimensions. The WSO station, separate HOTAS assemblies, live circuits for circuit breakers, pneumatic equipment, the DCU-94A and complete ejection systems are outside this panel collection. The printed faces do not establish full cockpit coverage.

The 48 kits cover 264 pilot-view features and 504 connected signal paths across 59 board copies. Among them, 23 offer alternate output schedules. The 192 F-4E slice records cover both file types in both slicers. The Phantom folder in the F-4E download contains the combined parts and wiring registers for that aircraft. Host identifiers follow the full catalog. Count each shared device once, then recalculate the installed load.

## The module standard

Apply this checklist to every new or revised module, across aircraft and rigs. Use the actual aircraft boundary, allowing several bays. A drawing can be shared for feedback at any stage. State which release requirements are still open.

1. **Design record.** Identify the aircraft, variant, crew station, region, revision, sources, opening datum, clearances, dimensions in workshop units and neighboring controls. Preserve authentic layout, touch, action and sight lines. Identify every substitute. Include all [fidelity checks](https://github.com/robgrady/snappanel/tree/main/prototypes/R3.7/Pilot/Replica).
2. **Fabrication.** Package editable definitions, face artwork, millimeter STL, 3MF and STEP solids, template and slicer record. Include required guards, grips, shafts, spacers, cases, board supports and rig-specific mounts as designs or verified purchased parts. Record actual bed, material, print orientation, measured fit and revision. Mark dummy or unfinished mechanisms.
3. **Electrics.** Trace every control, indicator, bezel and readout to a numbered feature. Include a schematic or point-to-point drawing, pad map for every board copy, plug views, open pins, color and cut list, host allocation, protected power plan and service path. Use the soldered SP24-A inside wired modules, repeat copies as needed and keep keyed WAGO 231 connections removable. Protect and strain-relieve both ends. Record explicit unpopulated, passive or native connections.
4. **Purchasing and assembly.** Supply a counted BOM with supplier references, substitutions and fit constraints. Give each supported technology a separate list and wiring schedule. Include an illustrated, printable sequence, tools, first article, polarity, unpowered checks, first power, calibration, fault response and acceptance criteria.
5. **Simulator and human factors.** Map every input and indication to the installed simulator version. Supply the tested profile, firmware and export settings where used. Verify position on startup and after disconnect. Document readability, arm reach, hand travel, glare, knees, HOTAS motion, fixed beam, service access and both exit paths on the chosen rig.
6. **Evidence.** Separate file checks, slicer results, physical trials, electrical test, simulator test and independent review. Attach results by revision, exact part and step. Link defects to fixes and repeat tests. Only promote a build after required evidence is present. A simulator build has no aircraft use.

## Use the kit

Open **Guide.pdf** in the selected module folder. Print the guide on A4. For a dimensioned mockup use **shared/SnapPanel-Templates.pdf** at actual size instead. Its oversized patterns have tiled sheets. The kit's **Face** directory includes one design in three formats plus artwork. Shared files include the passive board, its fit gauge and the rail pad. Choose a single part format. The rail pad is for alignment and cannot support a loaded panel. Secure every panel separately.

Start with **R01 UHF 1** to exercise digital and analog inputs, or **R02 DFCS** for a dry-contact first test. The UHF uses three boards, five D8 plugs and one A6. DFCS uses two boards and three D8 plugs. No old single-bay tray or SP24-C1 carrier fit is assumed. The printed samples need a separate measured backplate, bracket, enclosure and cable clearance test.

- **BOM.csv** lists all options. On an instrument, use **BOM-Screen.csv** or **BOM-Physical.csv** for a single configuration. Lighting is optional. Count each shared controller and supply once by ID. Supplier links are candidates. Verify the shaft, travel, rating, key, current budget and stock before ordering.
- **Controls.csv** indexes the openings and simulator functions. C identifies the front features. B identifies a custom bezel or rear bracket. Twelve otherwise passive designs have a rear-only IDENT button for panel continuity and host identification. It has no aircraft binding. Do not drill a new face hole for it.
- **Pads.csv** includes every J1 and J2 position. **Cut-list.csv** leaves actual lengths and gauge for measurement on the equipped rig. **Lighting.csv** is the optional B4 circuit. Keep the sealed P2 position unpopulated. Every lighting color uses an independently switched negative return. Never attach 12 V to any SP24-A path.
- **Wiring-Screen.csv** and **Wiring-Physical.csv** add the chosen output harness to the common pad and lighting maps. **Outputs.csv** lists both routes with front-view origins. Screen spans are minimum image rectangles. Check the larger bezel, display board, connectors and viewing angle. The physical branch uses moving elements or individual lights where applicable. HSD, VDI and RWR graphics still need a video source. The HUD is a passive geometry study or a monitor mockup.
- **Calibration.csv** records servo limits. The physical option uses remote linkages, sector scales, sliding digits, flags or tapes. The controller allocation is an electrical design. Movement CAD, full-rotation and rapid-wrap mechanisms, masks, link ratios, safe limits and depth need proof. A panel with no servos has no calibration rows.
- **Tests.csv** starts pending. Record the builder, serial numbers, substitutions, meter readings, software build, symptom, photograph and retest. The browser checklist is local to the device. Use the test form to share an observation deliberately.

## Host conventions

The register is an example rig-wide allocation across every design. An E number identifies a [BU0836X](https://www.leobodnar.com/products/BU0836X/BU0836X.pdf). Each D8 reserves four consecutive contact positions and each A6 reserves two axes. B01–B32 identify digital inputs, AX1–AX8 identify analog input order. Every encoder uses an odd/even pair configured with the manufacturer's utility. Verify pulse count per detent. Toggling a two-state switch closes the first state. For center positions use neither input. Use momentary switches where specified. Test center and release in the simulator. Each E controller needs its own USB data connection. Isolate USB before connecting potentiometers. Keep grounds with their assigned inputs.

L numbers refer to [PhidgetLED-64 Advanced](https://www.phidgets.com/docs/1032_User_Guide) outputs. S numbers refer to [Mini Maestro 24](https://www.pololu.com/docs/0J40/1.b) signal channels. Indices after the dot start at zero. Power [FS0307 servos](https://www.pololu.com/file/0J1429/FS0307-specs.pdf) from separately protected external distribution. Confirm the complete group load and size wiring, overcurrent protection and supply for the installation. Keep native supplies separate and check every signal reference. The current sum on a sheet applies only to that module. USB hub power, display outputs, host driver support and panel-to-host reach need installation checks.

For one module, reuse existing devices with sufficient free inputs. Translate the E, S and L IDs to your own host serial numbers. Reissue the schedule before wiring if a bank moves. Never order one full host set for every guide. Two copies of a panel need different channel allocations. Do not merge this schedule with a compact kit's live assignments.

## Evidence and boundaries

The W2 generator checks 474 face features, bracket controls, trial image bounds against openings, 105 board copies, all 2,520 pad positions, 954 wired paths, 1,566 open paths and distinct controller endpoints. Of the 81 designs, 44 carry both screen and physical output schedules.

No fitted hardware, current or heat measurements, physical panel tests, powered mechanism tests or DCS validation are claimed. The reference links and functional targets do not establish that a simulator exports a value or exposes a particular binding. Record unsupported features explicitly. Separate custom movements, carriers, actuator parts, fully costed orders and tested host profiles are still required for construction release.

Des proposed the common internal soldered board. Brian contributed the assembly, access and workshop dimension feedback. For Phantom builders, the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) works toward fully functional F-4 simulator cockpits. Credit Biggus and Des for their respective pilot panels, X27 work and gauge designs. W2 routes are independent SnapPanel proposals.

## Rebuild from the repository

From the Workshop source folder, run `python3 generate.py`, `node print.cjs`, then `python3 package.py`. Point PLAY to Playwright and optionally CHROME to an installed Chrome channel. Python packaging uses pypdf and ReportLab. The default intermediate directory is _stage. Set STAGE for an alternate path. The site build checks source hashes and uses the checked-in kit. It needs Python 3 and Node, without local CAD or PDF dependencies.
