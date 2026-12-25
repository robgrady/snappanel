# SnapPanel R3.9 · Direct mounts for MTS and SimFab

**MTS right rear bracket** · [Rotate the printed parts](https://robgrady.github.io/snappanel/bracket.html) · [Illustrated guide and 1:1 template](https://robgrady.github.io/snappanel/right-bracket.pdf) · [First print](https://robgrady.github.io/snappanel/first-fit.3mf) · [Complete fit kit](https://robgrady.github.io/snappanel/right-bracket.zip)

[Equipped MTS](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=direct&lift=0,90) · [SimFab #13](https://robgrady.github.io/snappanel/?rig=simfab#view=direct&lift=90,0) · [Pilot view](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=direct&look=eye) · [Six-page fit guide](Fit-guide.pdf) · [Parts list](Parts.csv) · [STEP download](https://robgrady.github.io/snappanel/direct-step.zip)

![Direct MTS installation with right console raised](Overview.png)

Both side consoles and the fixed instrument bridge mount to the cockpit. The R3.8 freestanding platform and floor anchor plates are removed. A rear pivot and a front receiver support each lifting row. Two taller posts support the instrument bridge. Six pairs of removable flanges connect these upper parts to the rig-specific adapters.

This is a simulator fit study. The new brackets transfer bending and twisting loads to the host. Load capacity, clamp slip, frame stability and the entry system require engineering review and physical validation before use. Keep moving test fixtures unoccupied.

## Which parts to use

The [parts list](Parts.csv) covers both sides and one bridge. Include the common D, S, L and F groups, then choose M for MTS or T for SimFab. H items describe existing equipment or a tray allowance. Do not combine the two adapter sets. Mounts and control bodies are examples. Check weight, center of gravity, cable exits and fastener access on the actual rig.

**MONSTERTECH.** [Inspect the rear connection](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=direct&look=attach&split=1) or [the forward pair](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=direct&look=tower). Three shoes on each outside face engage the lower rail slots. The rear arm turns aft below the HOTAS mount. The two forward plates separately support the landing post and the bridge. Retain both stock HOTAS units, desk rails and monitor carrier. The sample screen is 724 × 424 mm. Start with Big Desk clearance until the surface is identified.

| Side plate | Center from bare rail rear | Occupied length from rear |
| --- | ---: | ---: |
| Pivot support | 100 mm | 22–178 mm |
| Console receiver | 700 mm | 622–778 mm |
| Instrument bridge | 885 mm | 807–963 mm |

The trial plate is 156 × 76 mm and 10 mm thick. Page 5 of the fit guide is a paper check for the two slot rows. Print it at actual size and check the 100 mm line. Confirm the slot cross section, nut insertion path, internal joiners and tool access before specifying fasteners. The CAD heads end at the face of the rail. T-nuts, threads and engagement are unresolved. No drilling of factory parts is proposed.

**SimFab.** [Inspect the clamps](https://robgrady.github.io/snappanel/?rig=simfab#view=direct&look=attach) and [full support structure](https://robgrady.github.io/snappanel/?rig=simfab#view=direct&look=paths). This study assumes a #13 kit on each side. Each lower beam connects to the main rail and both T-extensions through four split clamps per side. The factory control brackets remain separate. The 32 mm and 30 mm square openings, coupler positions and tube height are provisional. The model uses a revised lower frame with the tube axes 72 mm above an assumed floor. The lowest clamp bolts extend 38 mm below those axes. Check clearance, wall strength, coupler spacing and the forward overhang. The low side beam remains in the step.

**Common connection.** Each post meets its adapter at two 120 × 144 mm plates, each 8 mm thick. Four nominal M10 bolts pass through an 88 × 100 mm pattern. The separated view offsets the right-side parts for inspection only. Locate the upper assembly from the seat centerline. Both bridge posts stay 665 mm from center. Each console pivot is 665 mm from center for Big Desk and 580 mm for standard MTS or SimFab. The front receiver is 782 mm ahead of the pivot.

## Entry and cockpit layout

- Use **Direct mount** to lift either or both eight-panel rows. **Frame**, **Rig joint** and **Front mounts** isolate the lower supports. **My MTS** lets you change the factory hardware. Choose **Try direct mounts with my equipment** to return. **Lift retrofit** opens the previous freestanding alternative. The R3.7 support comparison refers only to the earlier brackets.
- The [R3.8 bay mapping](../R3.8/README.md#panel-transfer-and-removal), 888 mm carriers, WAGO 231 and Phoenix local connectors remain. The displays flank the center instruments. The UFC and four function panels sit over the desk. Check keyboard and knuckle clearance at both ends of desk travel.
- The panel swings up independently of the HOTAS. At 90°, the optional removal view shows one possible end state after separating a controller assembly. The actual release boundary, tool space, swivel arc, cable loop and removal path depend on the installed hardware. The simulator seat and users are outside the motion model except for a static seat envelope.
- Verify a stationary entry and exit mockup first. Use metal hardware, independent support and a guarded fixture for subsequent bench evaluation by a qualified builder. Engineer the stops, positive retention open and closed, release from both sides, independent anti-drop arrest and secondary exit. Damping alone cannot prevent a fall. Use printed material only for nonstructural fit aids, covers and labels.

## Dimensions and checks

Use explicit units in descriptions, for example **6 mm thick**. Use whole millimeters for nominal workshop lengths and one decimal when fit requires it. These are rounded planning values. They carry no tolerance. For fasteners and repeating patterns, use the unrounded CAD or a verified rail template. The master stud pitch is 3/8 in. Chaining a rounded 9.5 mm spacing across 91 intervals would shift the last hole by about 2.3 mm.

The [geometry log](Checks/Motion.txt) documents the three host configurations, contact checks and 181 poses per side. [STEP readback](Checks/STEP.txt) covers three complete installations and three right-hand adapter sets. Mirror the adapter geometry about the cockpit center plane for the left. A contact path establishes geometric adjacency only. The assembled simulations omit thread engagement, welds, stress, deflection, actual actuator behavior and human clearance. See [machine guarding principles](https://www.osha.gov/etools/machine-guarding/introduction).

## Rebuild

Use Python 3.12 with [the modeling dependencies](../R3.7/Source/requirements.txt). Keep sibling R3.7 and R3.8 sources and their viewer inventories. Run from this directory.

```sh
python Source/direct.py
python Source/check.py
python -m zipfile -c SnapPanel-R39-STEP.zip STEP
```

The exported STEP files use the same origin as the viewer. X is right, Y is forward and Z is up. The rear of the MTS lower rail is at Y −80 mm, and the illustrative floor is at Z −600.5 mm. Use the [site build](../../site/README.md) to republish after changes.

## Manufacturer references

- [MTS base frame](https://docs.monster.tech/s/manuals/doc/mts-base-frame-DMTADbUgbd), Older versions, March 2025, pp. 2 and 5–14. [MTS HOTAS](https://docs.monster.tech/s/manuals/doc/mts-hotas-IltYmHrqI9), pp. 14–18. [Right-side swivel and quick release](https://www.mtsim.com/product/mts-hotas-right/).
- [Desk assembly](https://docs.monster.tech/s/manuals/doc/mts-deskbig-desk-qQ5MMrRlJn), [standard surface](https://eu.mtsim.com/product/mts-desk/), [Big Desk surface](https://eu.mtsim.com/product/mts-big-desk/) and [MTS Monitor](https://docs.monster.tech/s/manuals/doc/mts-monitor-Q8Oydqc4bX).
- [SimFab #13 manual](https://manuals.simfab.com/flight-sim-13/flight-sim-13.pdf), pp. 6–12. Confirm the location of both T-extensions and four-way couplers. See also [DCS cockpit manual](https://manuals.simfab.com/dcs-flight-sim-modular-cockpit/).

The adapter geometry and selected fasteners are SnapPanel proposals. Manufacturer approval has not been established.
