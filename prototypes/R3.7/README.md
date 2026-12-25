# SnapPanel R3.7 • Integrated simulator cockpit

Open **SnapPanel-R37-Cockpit.html** in a WebGL 2 browser. All data is local. Toggle the outer rows independently, try the auxiliary grip and use Entry to sweep the two decks. Choose Locks to inspect the right or left sector with a seat-side or aisle-side release request. The separate service pin disappears in the release preview. Both handles operate the same local mechanism in the concept. The cable linkage is still to be detailed. The two controls in the viewer illustrate the intended result. They do not actuate real hardware.

**SnapPanel-R37-Guide.pdf** covers the frame, control layout, fit checks, provisional quantities and the solderless bench build. **SnapPanel-R37-Station-Map.html** gives the row and input assignments, including a calculation of added static roll moment under Structure. Its plan is schematic. Use the STEP models for dimensions. The display art and light tints demonstrate placement and color options only.

## Configure a build

Use **Arrange** to swap any of the 16 small control functions between left and right. Try the lighting shortcut. RO4 and RO5 take interior and exterior lights. TACAN and IFF move to LO4 and LO5 from the default arrangement. Select a new side and bay for other designs. Treat a different row count as a new face design and a change of side as a connector and input reassignment. Review switch, display, axis and power requirements separately. Export a CSV and mark both ends before rewiring. Disconnect USB first.

Profiles are local to one browser. Copy a view link on [the live site](https://robgrady.github.io/snappanel/) to share your arrangement. The default STEP files, guide, workbook and 34-station baseline stay unchanged. A front module placed on a side appears as a reservation. Its real device may span multiple bays or require a separate support.

**SnapPanel-R37-Parts.html** and **SnapPanel-R37-BOM.xlsx** separate RI1, the inner row and the full right-side quantities. Select a single mounting option. The [Front Panel](Front-Panel/) subproject maintains separate functions, hardware references, adapter evidence and three alternative bridge models.

## Start on the bench

1. Use the paper checks in Gauges at actual size to compare your hardware. Verify the 540 mm support spacing, new 121 mm face height above the rear pivot and real seating position. The Type D and Warthog drawings are carried over solely for checking the original footprints.
2. Print 01_Fit first. Try a single 30 mm button and verify the clips at 3 mm thickness. The 02_Four_inputs trial face fits the front 10-row RI1 bay. Print 06_WAGO_tray for one 231-608 and 231-108/037-000 pair. See pages 7–10 and 13 for parts and wiring. The pattern on page 9 is actual size on US Letter landscape.
3. Use 03_Blank_8 for LI1 and LI2. Use 04_Blank_10 for RI2 or as an alternative to the RI1 test face. Use 05_Blank_12 for the six outer stations on each side. Fit actual switch cutouts to the selected parts. Only RI1 has defined button holes. 3MF and STL are alternatives, with one copy of each shape and no machine commands.
4. Each small side panel uses two separate metal wings plus quarter-turn hardware. See page 5 for counts. The panel face fastens to its wings with four screws. The throttle, both grip bridges and the forearm pad mount to metal structure. A blank for the large auxiliary grip bay requires separate design.
5. Check each switch pair with a continuity meter while disconnected from the controller. Never connect powered loads to these eight-pin switch inputs. A fitted board on each moving frame minimizes the harness crossing its pivot. All crossing cables need disconnection and secure stowage before lifting.

## Mechanical files

- **SimFab_assembly.step** uses tube references. **MTS_assembly.step** uses a March 2025 base-frame study with custom mast, lower eye and front supports. Both use the glass front layout. The seat is context in the browser. Host dimensions and anchor assumptions require measurements.
- **Desk_assembly.step** shows a pair of fixed switch pods with four clamps on a 25 mm plane. The thickness slider illustrates pad positions only. Set SNAP_DESK_MM between 18 and 45 when rebuilding the CAD to change the reference top. The offline viewer assumes the distributed 25 mm mesh. Restore the default before packing a viewer.
- **Front-Panel/FP_glass.step**, **FP_hybrid.step** and **FP_steam.step** isolate the bridge and four lower stations. See pages 17–18.
- L_Frame and R_Frame isolate the structural studies and tray interfaces. L_Upright and R_Upright show each complete side at 90 degrees in the same coordinates. The sector is inboard, the hydraulic link outboard. Upright and level restraints are represented separately.
- Coordinates are in mm. The centerline between the rear pivots is the origin. X runs right, Y forward, Z up. Rear pivots are at X ±344. Beam depth is 60. The 50 mm change in face height requires a seated mock-up. Moving the supports also changes the damper geometry. Recheck the full travel if changed.
- The model shows proposed areas for an independent bolt, removable pin and external damper. Grip, boot, front, termination and electronic hardware are envelopes. The holes in the metal wings are tap drill references. Hardware, cable bend radii, final device mounting holes, welds, fastener details and tolerances need workshop review.
- Open Checks for nominal geometric results. The project does not establish a working load, lifting speed, reliable latching, physical user access, stiffness, fatigue life or fit on an actual rig. Before lifting, provide independent support, positive stops, guards, mid-travel fall protection and an engineered method for accessing and removing the separate restraints. A supplier and mechanical engineer must verify these details before occupied use. Only the files in Print are intended for 3D printing.

## Rebuild in a copy of this folder

Use Python 3.12 with a virtual environment. These commands overwrite generated STEP, HTML, mesh, check and print files in the working copy. The PDF and separate station map remain review snapshots.

    python -m pip install -r Source/requirements.txt
    python Front-Panel/catalog.py
    python Front-Panel/bridge.py
    python Source/deck.py
    python Source/wago.py
    python Source/hosts_check.py
    python Source/screen.py
    python Source/accessory.py
    python Source/proof.py
    python Source/fit.py
    python Source/packview.py

Source/geometry.py, Source/docks.py, Source/wago.py, Front-Panel/bridge.py and Source/deck.py define the assembly. Source/stations.json drives the station assignments. The 3D viewer uses Source/scene.js and the included compiled bundle. To edit the JavaScript use Three.js 0.176.0 and esbuild 0.25.5 in the kit folder, then rebuild the bundle and run packview.py after deck.py.

    npm install --no-save three@0.176.0 esbuild@0.25.5
    npx esbuild Source/scene.js --minify --bundle --outfile=Source/bundle.js
    python Source/packview.py

Three.js licensing information is included. Source/Context contains earlier simulated seat and rig references. The slicing and browser checks apply to the distributed files only.
