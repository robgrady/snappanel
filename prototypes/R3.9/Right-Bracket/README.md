# SnapPanel R3.9 · MTS right rear bracket

[Interactive assembly](https://robgrady.github.io/snappanel/bracket.html) · [Illustrated guide](Right-Bracket.pdf) · [Full-size paper template](Template-1to1.pdf) · [First 3MF](Print/AB-First-fit.3mf) · [All print files, STEP and source](https://robgrady.github.io/snappanel/right-bracket.zip) · [Rig location](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=direct&look=attach)

Use this lightweight mockup to check one adapter for the right rear console pivot on a March 2025 MTS frame. It ends at the fixed flange. Keep the existing HOTAS mounts, desk and monitor in place. Leave the seat empty, switch off power and unplug the rig. Support all parts by hand. Remove the mockup before moving the controls or using the simulator. **No hinge, console, device, body weight or other load may be applied.**

## First test

1. Print the template at 100% on landscape US Letter paper. Check the 100 mm bar. Only the template is life size.
2. Print `Print/AB-First-fit.3mf` as oriented, or use A and B from `STL` at 100% in millimeters. The 3MF contains geometry only. Choose your own printer profile. The example uses PLA, a 0.4 mm nozzle, 0.2 mm layers, three walls, four top and bottom layers, 8% gyroid and no supports. This first job needs about 49 g of PLA on the example profile.
3. Facing the outside of the right lower frame rail, put the left edge of the 22 mm gauge at the rear end of the aluminum, excluding the cap. Place A against its right edge, smooth back against the rail, lettering out and FWD toward the pedals. Use low-tack tape to hold the plate while checking. Remove B.
4. Check the 2 mm reveal above and below A. Look through all four Ø9 mm openings. Their centers sit 44 mm and 156 mm forward of the aluminum end, on two rows 40 mm apart. Confirm each slot is accessible. Check for internal joiners, hardware, cable and tool conflicts.
5. If the plate rocks or the holes miss a slot, stop. Record the actual dimensions on page 6. Do not drill or modify the rig. An optional hardware check with the plate alone is described on page 4. No fastener purchase is required to start.

## Optional full-size assembly

Each row is one print job. The AB pair goes first. Then choose **one** C length. Print D1, D2, E and F once each. See pages 5–6 for the joint orientations.

| Print | Nominal dimensions | Fit check |
| --- | --- | --- |
| AB | A is 156 mm × 76 mm × 10 mm. B is 22 mm × 50 mm × 5 mm. | Align A with the slots. Set B aside. |
| C-Wide | 60 mm square, 126.6 mm long | Big Desk or unknown. F ends 309.5 mm outboard of the rail. |
| C-Standard | 60 mm square, 41.6 mm long | Standard desk. F ends 224.5 mm outboard of the rail. |
| D1 and D2 | Each 166.5 mm × 182 mm × 30 mm | Tape smooth faces together. Butt the long leg against C. |
| E | 60 mm square, 193.5 mm tall | Attach to the short leg with the bottoms flush. Pockets face inboard. |
| F | 120 mm × 144 mm × 8 mm | Center on E with the tops flush. Four Ø11 mm holes stay empty. |

Tape only around the edges. A helper must carry the weight while C seats 1.6 mm into the printed pocket on A. The upright center falls 82 mm behind the rear aluminum end. Record actual clearances, especially to the right HOTAS and release lever. [Report the fit](https://github.com/robgrady/snappanel/issues/new?title=MTS+right+rear+fit+report) with the desk size, measured slot pitch, nut access, clearances and two photos with a ruler.

## Boundaries and sources

The rail pattern, rear offset and desk clearances are SnapPanel trial dimensions. Verify on the actual installation. The [MTS frame manual](https://docs.monster.tech/s/manuals/doc/mts-base-frame-DMTADbUgbd) under Older versions, March 2025, pp. 2 and 5–14, shows the base profiles and frame hardware. See [MTSIM parts](https://us.mtsim.com/product-category/parts/) and [right HOTAS](https://www.mtsim.com/product/mts-hotas-right/). The screw and T-nut illustration is schematic. Confirm nut type, thread, insertion, allowable engagement and screw length with the rig maker. No capacity or torque is specified.

The ZIP includes seven 3MF jobs, eight STL parts and two assembled STEP references. The print design preserves the principal R3.9 installed dimensions with lightening pockets, engraved labels, a split elbow and a shallow locating recess. These CAD models represent the printed fit aids. No real hinge, threaded connection, lifting mechanism or strength model is included.

## Rebuild the geometry

Use Python 3.12 with the packages in `Source/requirements.txt`. Run `python Source/build.py` in a working copy. It writes `Print`, `STL`, `Reference` and the geometry log. Lettering may vary with installed fonts. The STEP models are in millimeters in the R3.9 cockpit coordinates. The origin on the installed rail plate is at X = 317.5 mm, Y = 20 mm and Z = −524.5 mm. The STL files use print coordinates.

[Mesh and STEP checks](Checks/Geometry.txt) · [Slicing estimates](Checks/Slicing.txt) · [Comparison to R3.9](Checks/Reference.txt). Physical fit, control travel, structural capacity and safe entry remain unverified.
