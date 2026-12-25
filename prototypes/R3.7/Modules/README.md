# SnapPanel flight modules · Print library 01

[Open the 3D planner](https://robgrady.github.io/snappanel/modules/) · [Workshop book](https://robgrady.github.io/snappanel/modules/Workshop.pdf) · [Source and revisions](https://github.com/robgrady/snappanel/tree/main/prototypes/R3.7/Modules)

Use these compact controls in a home simulator. Each face has its own raised legends and bored control pattern. The two mounting wings are common to every face. Hardware shown in the previews represents the intended size of purchased controls.

## Hardware revision B

[View the hardware and choose a bore](https://robgrady.github.io/snappanel/hardware/). Start with **Hardware/Fit-guide.pdf**. The revised grouped plates include two 6.9 mm clearance wings. These are simulator fit parts. Check the separate SP-Stud-Check gauge and one wing before printing a batch. The relief faces the rail. Do not swage a captive cup in the print. The production metal preparation remains separate. To use another bore, print the loose face with two matching wings from the hardware kit.

Print one **Hardware/SP12-Tray** for each 12-row side bay using more than one WAGO pair. The original 06_WAGO_tray stays in single-pair bays. The kit estimates for a face and wings exclude this reusable rig hardware. The tray needs clear access from below or installation before the upper rails. Use the new side route for the trunk and check slack, tie heads and actual lever clearance before lifting the console.

## Pick a five-panel set

| Starter | Radio | TACAN | Approach | Autopilot | Lighting |
|---|---|---|---|---|---|
| [F-4E](https://robgrady.github.io/snappanel/?rig=mts&aircraft=p4e#view=arrange) | PH-01 | PH-02 | PH-06 VOR / ILS | PH-04 | PH-05 |
| [F-4 with naval approach](https://robgrady.github.io/snappanel/?rig=mts&aircraft=p4n#view=arrange) | PH-01 | PH-02 | PH-03 F-4N ACLS | PH-04 | PH-05 |
| [F-14B](https://robgrady.github.io/snappanel/?rig=mts&aircraft=p14#view=arrange) | TC-01 | TC-02 | TC-03 ACLS | TC-04 | TC-05 |
| [F-16C Block 50](https://robgrady.github.io/snappanel/?rig=mts&aircraft=p16#view=arrange) | VP-01 | VP-02 | VP-03 ILS | VP-04 | VP-05 |

These are simulator adaptations. The naval F-4 set combines four F-4E faces with an F-4N approach remote. Choose either PH-03 or PH-06. The Tomcat ACLS face brings together commands from separate pilot controls. The Viper splits the T-ILS functions into two remotes and still uses the ICP for numeric entry. The workshop pages link to the cockpit references and describe omissions. These panels require you to configure your own simulator inputs.

## Build the first bay

1. Use LO1–LO6 or RO1–RO6 on the MTS or SimFab side consoles. Each assembled panel spans 149 mm across and 113.7 mm along the rails. The 8-row and 10-row positions, including the current desk pods, are too short. Select **Arrange** to move a panel to either side. Export the updated wiring plan after moving it.
2. Start with **Print/SP-Fit.3mf**. Use one file format per part. STL units are mm. Keep scale at 100%. Check your controls, 3 mm thread grip and hole shrinkage with this coupon. Buy one sample of each control before ordering a full set. The design assumes threaded bodies without extra tabs. Check the body envelope including terminals, the lever throw and rear cable bends.
3. Print one face flat, lettering up, plus two **SP12-Wing** parts. VP-04 needs just two ON-OFF-ON toggles and one D8-A, making it a good first test. Use 0.2 mm layers, a 0.4 mm nozzle, three walls and no supports for the reference PLA slice. Change color after the 3 mm base or dry-brush the raised letters. The optional **SP-D6** knob fits a trial 6 mm D shaft with a 4.5 mm flat dimension. Print socket up and verify the fit.
4. Rotate one wing 180° in its plane. Face both flared seats toward the rails. Tap the four 2.5 mm pilot holes M3 × 0.5. Test four low-head M3 screws, starting with 6 mm length. Confirm engagement and clearance. The rail pattern uses stud centers about 136.3 mm across, at rows 2 and 11. Match the studs, receptacles and grip to your rail. This is a design fit only.
5. With power disconnected, dry-fit controls and hardware. Use prewired controls, appropriate terminals, coded WAGO 231 pairs and strain relief. Identify D8-A and D8-B at both ends. D8-B uses a second independent controller. A6 carries passive pot connections. SP12-Tray holds D8-A, D8-B and A6. Leave service loops. Check continuity and isolation, test all positions, then verify the full console motion before regular use. Lighting pots control simulator settings. Keep lighting power off switch and axis lines.

## Files

- **Workshop.pdf** has the assembly sequence, connector map and full-size letter-paper templates. Print at actual size. Check the 100 mm bar before using a template.
- **Parts.csv** lists each panel. **Sets.csv** totals one complete five-panel set per starter. Filter by one set before ordering. The two Phantom sets share four faces. A test coupon is extra. **Wiring.csv** assumes the suggested positions. Reserve free digital inputs and axes on the boards shown, including expansion boards.
- **Plates/** contains a single 3MF per module, with the face and both wings separate on one bed. These three parts occupy 181 mm × 113.7 mm with 7 mm gaps. Check placement and build margins in your slicer. Each kit replaces the single face and two wing prints in the BOM. **Plates.csv** reports slice estimates without a color change.
- **Print/** contains the ready-to-slice STL and 3MF files. **STEP/** contains the bored, unlettered CAD blanks and one common wing. **Images/** shows the fitted fronts. The complete ZIP contains every panel. Aircraft ZIPs contain just that family's parts and tables with the same full reference book.
- **checks.json** records dimensions, topology and file hashes. **Slices.csv** and **slices.json** report individual OrcaSlicer 2.4.2 jobs with the A1 0.4 mm nozzle and generic PLA. Times include the reference profile's overhead. The lettering test samples a point on each separate marking region and checks for a nearby top-layer extrusion. It cannot demonstrate legibility on the printed part.
- The digital checks cover models, toolpaths, nominal envelopes and proposed pin assignments. Real printing, rail and component fit, controller operation, cockpit travel and DCS bindings remain unverified. Use the printed parts only for simulator fit trials.

## Edit and regenerate

Use the [repository](https://github.com/robgrady/snappanel) for the editable sources. Keep the adjacent Source/geometry.py for the R3.7 mounting interface. In prototypes/R3.7/Modules edit design.py for control arrangements and strokes.py for lettering. The reference build used Python 3.12, CadQuery 2.7, manifold3d 4, trimesh 5, Shapely 2.2, NumPy 2.5 and SciPy 1.18. The PDF uses Node, Playwright and Chrome.

1. Run `python fabricate.py` and `python art.py`. These produce meshes, CAD, audit records, panel definitions and images.
2. Slice both formats individually with the profile above. Use a separate scratch directory with one subdirectory per part and format such as `PH-01-stl/plate_1.gcode` or `PH-01-3mf/plate_1.gcode`. Run `python verify_slice.py /path/to/scratch`. Use `python plates.py /path/to/plates` for the grouped 3MFs, slice with auto-arrange disabled in the same profile and use folders like `PH-01-Kit-3mf/plate_1.gcode`. Check them with `python verify_plates.py /path/to/scratch`. Keep machine files local.
3. Run `python records.py`, `node guide.cjs` and `python package.py`. Pass an optional output directory to the last command for per-aircraft ZIPs. Recheck actual-size pages, hole locations, marks and connector assignments after changes.
4. Rebuild the site and run the print workflow in site/tests/printed.cjs. The live 3D faces come from the exported STL meshes. The preview switches and knobs are approximate.
