# SnapPanel R3.7 • Integrated simulator cockpit

[Hardware B workshop](https://robgrady.github.io/snappanel/hardware/) · [Fit guide](https://robgrady.github.io/snappanel/hardware/Fit-guide.pdf) · [A-10C II wiring view](https://robgrady.github.io/snappanel/?rig=mts&aircraft=kitHG#view=wire)

Test the 6.9 mm printed wings with the new stud gauge. The SP12-Tray holds up to two digital pairs and one analog pair under a 12-row side panel. Single-pair bays retain the original tray. Confirm fit and retention on actual hardware before use.

[Pilot workshop 02](Pilot/) adds four complete simulator layouts, cockpit instrument cutouts, printable cards and control assignments. [Open the interactive gallery](https://robgrady.github.io/snappanel/pilot/).

[Aircraft print modules](Modules/) add four five-panel layouts, a mixed-aircraft picker and individual download files to the [live planner](https://robgrady.github.io/snappanel/modules/). The sixteen designs use the 12-row outer bays. See the [workshop book](Modules/Workshop.pdf) for the current mounting and wiring proposal.

**[Common panel interface · Draft 0.2](Interface/)** applies to the [live planner](https://robgrady.github.io/snappanel/). The downloadable R3.7 guide, models, BOM and standalone viewers preserve the original mixed Phoenix and WAGO wiring. The draft keeps the same WAGO switch plug on every side panel and specifies separate connectors for power, backlights, analog axes, USB and video. See the [inward-facing desk clamp pair](Desk/) for the updated desktop model. Existing looms need a rig-side transition where the plugs differ.

Open **SnapPanel-R37-Cockpit.html** in a WebGL 2 browser. All data is local. Toggle the outer rows independently, try the auxiliary grip and use Entry to sweep the two decks. Choose Locks to inspect the right or left sector with a seat-side or aisle-side release request. The separate service pin disappears in the release preview. Both handles operate the same local mechanism in the concept. The cable linkage is still to be detailed. The two controls in the viewer illustrate the intended result. They do not actuate real hardware.

**SnapPanel-R37-Guide.pdf** covers the frame, control layout, fit checks, provisional quantities and the solderless bench build. **SnapPanel-R37-Station-Map.html** gives the row and input assignments, including a calculation of added static roll moment under Structure. Its plan is schematic. Use the STEP models for dimensions. The display art and light tints demonstrate placement and color options only.

## My MTS and aircraft starters

[Open My MTS](https://robgrady.github.io/snappanel/?rig=mts&gear=11u10#view=equipment) · [Compare supports with the seat hidden](https://robgrady.github.io/snappanel/?rig=mts&gear=11u10#view=equipment&layer=compare&seat=0) · [Interactive fit sheet](https://robgrady.github.io/snappanel/MTS-Fit.html) · [Printable patterns](https://robgrady.github.io/snappanel/MTS-Fit.pdf)

Choose **MONSTERTECH MTS → My MTS**. The example starts with left and right HOTAS, a desk of unknown size, and the desk-mounted monitor carrier. Measure the desk surface to choose standard (470 × 250 mm) or Big Desk (up to 1,090 × 360 mm). Set each crossarm center independently, measured forward from the bare rear end. The initial 230 mm positions and desk slide setting are examples. **Save my MTS** keeps the equipment in this browser. **Copy view link** shares a snapshot. Local equipment and named profiles use separate browser storage.

**My rig** shows the installed equipment. **+ Supports** overlays the proposed mounts. **+ Cockpit** compares the full build. Orange highlights factory parts with a sampled overlap against custom adapters. For the bare frame use **Mounts → Bare frame**. Select **Clear** under My MTS to remove the installed options. Inspect all positions on the real rig before sizing anything.

**The occupied rig needs different brackets.** Retain the stock desk/monitor stack and HOTAS mounts. The factory desk and SnapPanel front plates compete for the same upright faces. At the example positions, the HOTAS posts and crossarm ends also intersect the rear masts and damper supports. Keep the bare-frame return arms off the equipped rig. Study an independent front bridge and separate outboard control trays. Do not order the illustrated metalwork for this combination.

### Frame and options

- [Base Frame](https://docs.monster.tech/s/manuals/doc/mts-base-frame-DMTADbUgbd), Older versions, 03_2025, dated 24 March 2025. Pages 2 and 5–14 establish the rail sections, 475 mm opening, raised seat frame, 550 mm uprights and braces. Pages 15–21 cover the pedal carrier. Outer width across bare metal is 635 mm. Seat rails are 345 mm on center for the depicted 305 mm ties. Follow page 12 for the forward tie and center joystick.
- [HOTAS](https://docs.monster.tech/s/manuals/doc/mts-hotas-IltYmHrqI9), 09_2023, pp. 2, 7, 14–16. The 230 mm transverse profile joins the two frame levels. The post is 350 mm. [Desk](https://docs.monster.tech/s/manuals/doc/mts-deskbig-desk-qQ5MMrRlJn), 10_2023, pp. 2, 10, 13–19. Two 530 mm arms use the outboard upright faces. The surface slides independently. See [Desk dimensions](https://eu.mtsim.com/product/mts-desk/) and [Big Desk dimensions](https://eu.mtsim.com/product/mts-big-desk/).
- [MTS Monitor](https://docs.monster.tech/s/manuals/doc/mts-monitor-Q8Oydqc4bX), 01_2025, pp. 2, 8–10. Two 650 mm towers carry 555 mm rails and the VESA plate. The desk module provides the supporting structure. The separate TV/Monitor Internal system is outside this configuration. [MIP](https://docs.monster.tech/s/manuals/doc/mts-winctrl-mip-bJEoXe1Sff), 01_2024 p. 18 and 04_2026 p. 19, illustrates the factory upright attachment used as a reference for the bare frame.
- **STEP/MTS_March_2025_reference.step** isolates the stock frame. **STEP/MTS_equipped_reference.step** adds both HOTAS mounts, a standard desk proxy and MTS Monitor carrier. **STEP/MTS_custom_interfaces.step** isolates the proposed metalwork. **STEP/MTS_assembly.step** uses the bare host plus SnapPanel. The viewer is configurable and the STEP files show fixed reference cases.
- **Checks/MTS-equipment.txt** and **Source/gear_hits.json** cover nominal accessory-to-adapter intersections, sampled in 10 mm increments at crossarm settings 160–350 and desk offsets 0–160. These ranges serve the viewer. No real adjustment limits, body clearances or joint ratings are inferred. The separate 181-position lift checks in Motion.txt apply to the generic assembly without factory accessory overlays. Slot mouths, feet, seat, joints, device plates, monitor, swivel hardware, motion and manufacturing details remain approximate.

### Aircraft sources and adaptations

Choose the aircraft starter, use **Arrange** to move modules and set the grip, then change instruments in **Front panel**. Back in Arrange, use **Save as** with a name. **Update** replaces only the selected saved copy after confirmation. **Reset starter** restores built-in settings and leaves personal copies intact. The three aircraft are adapted layouts for the same 16 side bays and fixed five-bay bridge. The displayed grip, screens, module faces and reservations do not produce aircraft-specific CAD or wiring hardware.

- [F-14B pilot](https://robgrady.github.io/snappanel/?rig=mts&aircraft=f14#view=arrange) uses a center stick and right-side lighting. See Heatblur’s [left console](https://f14.manuals.heatblur.se/f14ab/cockpit/pilot/left_console.html), [right console](https://f14.manuals.heatblur.se/f14ab/cockpit/pilot/right_console.html) and [center panel](https://f14.manuals.heatblur.se/f14ab/cockpit/pilot/center_panel.html). The VDI and HSD share one bay. Wing sweep is represented by a separate module.
- [F-16C Block 50](https://robgrady.github.io/snappanel/?rig=mts&aircraft=f16#view=arrange) uses a right stick, exterior lighting on the left and interior lighting on the right. The DED moves to the outside bay. See the [Eagle Dynamics F-16C guide](https://www.digitalcombatsimulator.com/upload/iblock/3dc/5p9ejw7gi488n9zd15csrxxs8os2dflk/DCS_F-16C_Early_Access_Guide_EN.pdf#page=42), pp. 42, 62 and 75.
- [F/A-18C pilot](https://robgrady.github.io/snappanel/?rig=mts&aircraft=fa18#view=arrange) uses a center stick, left engine controls and right electrical and interior lighting panels. The AMPCD moves outboard so the four common lower controls can remain in place. See the [Eagle Dynamics F/A-18C guide](https://www.digitalcombatsimulator.com/upload/iblock/8d7/2s3e89jqknz7xmti8hrhe1bjt2uw1s3e/DCS%20FA-18C%20Early%20Access%20Guide%20EN.pdf#page=39), cockpit overview and console sections.

## Configure a build

Use **Arrange** to swap any of the 16 small control functions between left and right. Try the lighting shortcut. RO4 and RO5 take interior and exterior lights. TACAN and IFF move to LO4 and LO5 from the default arrangement. Select a new side and bay for other designs. In the live planner, match the row count and check rear clearance. Keep the plug and update the destination input mapping. A larger opening needs a carrier or blank. A smaller one cannot take the panel. Review switch, display, axis and power requirements separately. Export a CSV and mark both ends before rewiring. Disconnect USB first.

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
- **Desk_assembly.step** is the archived flat version. It shows a pair of fixed switch pods with four clamps on a 25 mm plane. The thickness slider illustrates pad positions only. Set SNAP_DESK_MM between 18 and 45 when rebuilding the CAD to change the reference top. The offline viewer assumes the distributed 25 mm mesh. Restore the default before packing a viewer.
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
    python Source/mtcheck.py
    python Source/mts_gear.py
    python Source/gear_check.py
    python Source/hosts_check.py
    python Source/screen.py
    python Source/accessory.py
    python Source/proof.py
    python Source/fit.py
    python Source/packview.py

Source/geometry.py, Source/docks.py, Source/wago.py, Front-Panel/bridge.py and Source/deck.py define the assembly. Source/stations.json drives the station assignments. Source/mts.py and Source/mts_gear.py generate the frame and equipment studies. Source/aircraft.js defines the starters. Keep the embedded aircraft tables in the standalone station map synchronized when editing them. The 3D viewer uses Source/scene.js and the included compiled bundle. To edit the JavaScript use Three.js 0.176.0 and esbuild 0.25.5 in the kit folder, then rebuild the bundle and run packview.py after deck.py.

    npm install --no-save three@0.176.0 esbuild@0.25.5
    npx esbuild Source/scene.js --minify --bundle --outfile=Source/bundle.js
    python Source/packview.py

Three.js licensing information is included. Source/Context contains earlier simulated seat and rig references. The slicing and browser checks apply to the distributed files only.
