# E3 · Connected console lift

**Digital design review only. Fabrication, rig installation and occupied use are on hold.** E3 keeps the [E2 replacement chassis](../entry/). Both hosts require new lower interfaces. The original R3.7 installation, E1 and E2 stay unchanged. Avoid applying these results to an equipped E1 or E2.

[March 2025 MTS](https://robgrady.github.io/snappanel/entry3/?rig=mts&side=R) · [SimFab](https://robgrady.github.io/snappanel/entry3/?rig=sf&side=L) · [Tray inspection](https://robgrady.github.io/snappanel/entry3/?view=trays) · [Side opening](https://robgrady.github.io/snappanel/entry3/?view=side&p=1)

## Review the assembly

1. In **Flight**, check the continuous top alongside the fixed front bridge. The green 760 mm support runs from the rear axle to the forward saddle. Select **Trays** to expose the R3.7 hardware. This resets the model to flight. Hiding the tops removes the faces, covers and strip hardware from view. All remain in the motion checks.
2. Select **Lifted**. Both rows, service trays, armrest, transverse members and full beam rotate 90° together on each selected side. The stick and throttle stay level. **Pivot** shows the two axes.
3. Select **Parked**. The inboard HOTAS rotates outward 90°. **Side** shows the projected opening between the control tray and forward saddle. Closing reverses the sequence. The program enforces the order. A physical sequence interlock remains unresolved.
4. Select **Base**, then **Test**. The 300 × 120 × 110 mm gauge travels 530 mm sideways toward the seat, with its 300 mm length aimed at the pedals. The marked strip occupies 360 mm front to back. Use **Fit notes → Print card / PDF** to record the stationary host geometry. Report only observed physical measurements under SP-08. Identify the unmodified host, revision, side and obstructions. Keep simulated results out of physical test records.

## What changed

[Model](model.py) · [Motion checks](check.py) · [Independent STL readback](solids.py) · [Existing Hardware B and SP8-A](../../prototypes/R3.7/Hardware/)

All dimensions use the R3.7 frame in mm, with X right, Y forward and Z up.

| Interface | E3 proposal and limits |
| --- | --- |
| Moving frame | The axle moves down 38 mm to Z 6 mm. Beam, saddle, housing and posts follow it. Five transverse ties per side land on the beam, clear of the inner bridges. The inner bridges now end at the beam. Open wall sections replace the filled spine envelope. The LI2 filler rib moves aft 4 mm. |
| Panel support | Each row has 154 mm between the two 6 mm walls. Each 150 × 10 × 3 mm transverse bar has 2 mm clearance per end and rests on two 5 mm wide seats with 3 mm nominal bearing. Strip lips support the outer row. The inner wing lands leave 14 mm windows around the studs. Receiver retention, fasteners and inverted bar capture need engineering. |
| 12 outer bays | Each carries a 146 × 110 mm SP12-Tray with the two digital pairs, analog pair, leads and bands from Hardware B. This intentionally fills all 12 outer stations for packaging review. It does not assign those connections to individual panels. |
| Four inner bays | LI1 and LI2 use the 86 × 72 mm SP8-A. RI1 and RI2 also trial this carrier, centered in their longer 10-row bays. All four carry a single digital pair with unmirrored terminals. This experiment does not authorize a carrier substitution in any kit. **The 06 tray remains on hold.** |
| Loom | A 9 × 7 mm moving trunk envelope runs on three tabs per side. It has 2.3 mm nominal vertical clearance to the adjacent band and strip. No service loops, downlinks, soldered boards, loose wires, actual tie heads or device-specific harnesses are included. |

MTS retains the modeled HOTAS mast locations, crossbar monitor and both desk alternatives. The E2 concept assumes 160 mm forward adjustment and revised handed lower brackets. Confirm travel, remaining engagement and actual accessory locations on the March 2025 rig. SimFab uses a replacement tube cradle and new supports. Measure the specific seat, pedal and mount revision. The simplified floor-to-seat height differs from E1 by about 245 mm and the pedal assembly is incomplete. The [host assumptions and sources](../entry/README.md) still apply. Neither configuration includes the F27 frame.

## Evidence

- The independent print-file check compares 16 installed tray solids, 32 bar witnesses and 16 short-tray band loops with the listed support envelopes. It finds no positive intersection above the numerical threshold. Reintroducing E2 gives about 23,964 mm³ of intersection at the RO1 beam, 2,382 mm³ per LO1 side rail and 94 mm³ at the LI2 filler. The E2 cross tie also crosses the RO2 loom-tie envelope.
- The box check compares each packed component with the lifting frame and adjacent loads. It separates the inner studs by station, checks 64 bar seats and excludes intended seating contact from minimum gap reports. It uses the largest separating axis of each pair of boxes. The smallest screened separation is 2 mm at the bar ends. LI2 clears the filler by about 3.6 mm. The bottom of a wrap sits 8 mm above the cross ties. Allowing 5 mm of additional vertical depth would leave 3 mm. Real head position and access are unknown.
- For both MTS desk variants and SimFab, each side is sampled in 1° increments including both endpoints. The lift checks against the fixed groups and home HOTAS. The swing checks against the fixed groups and upright deck. No unintended intersections appeared in these samples. Reversing the sequence hits the wall on every run. The nominal reach from center is about 651 mm for the throttle and 650 mm for the stick.
- The [interval check](intervals.py) also tests the full 0–90° range of each sequential rotation on these boxes. It projects a pair onto four rectangle axes after separating on the pivot axis. Substituting the tangent of the half angle turns each signed overlap into a quadratic after positive scaling. Subdivision bounds the overlap on each interval, with a numerical contact threshold of one millionth of a millimeter. Unresolved intervals fail the check. The test also checks that each moving side stays on its own side of the center plane. A deliberate narrow synthetic intersection and swinging the HOTAS first both trigger the failure path.
- The parked Y projection spans 378 mm from tray to saddle, evaluated 240–680 mm from the centerline and from Z −240 mm to +350 mm. The swept floor gauge and the strip at Y 120–480 mm, 240–890 mm from center, up to 1,600 mm above each modeled floor, are free of parked box incursions. The approach ends beside the seat.
- Checks exclude the through-axle joint, fixed-to-fixed fit, most same-assembly internals, simultaneous lift and swing on one side, manufacturing variation, deformation, actual device travel and people. Results do not establish serviceability, electrical operation, stability or safe entry. Positive locks at both stops, releases on either side, damping, independent fall arrest, HOTAS detents and physical sequencing still need design. Obtain independent structural review before any restrained, unoccupied motion trial. Stop at contact, loose parts or uncertain retention.

## Reproduce

From the repository root, run the geometry checks with Python 3, NumPy, trimesh and manifold3d. The website build itself uses standard library Python and the existing site dependencies. The HTML embeds its geometry, rendering code and license. The feedback and reference links require network access.

```sh
python3 -B site/entry3/check.py
python3 -B site/entry3/solids.py
python3 -B site/entry3/intervals.py
cd site
npm ci --ignore-scripts --no-audit --no-fund
node --input-type=module -e "import {buildEntry3} from './entry3/build.mjs'; buildEntry3()"
```
