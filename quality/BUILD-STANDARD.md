# SnapPanel builder standard

A builder should be able to test one difficult fit, reuse parts between aircraft and hand the kit to another builder who can repeat the result. Apply this standard to new designs and revisions. Earlier kits retain the evidence and restrictions recorded in the [register](https://robgrady.github.io/snappanel/quality/).

## Start with the smallest useful test

1. **Name the exact job.** Record the aircraft, variant, station, panel ID, design revision, host, neighboring bays and route. Separate passive fit, physical movement, working display and purchased device routes. A gauge can apply to several kits. Say what it covers.
2. **Print a sample first.** Isolate the tightest bore, shaft, clip, slot or stack. Provide a part ID, STL, orientation, units, reference dimensions, mating part and clear stop condition. Include print settings and a picture or drawing. A generic cube cannot check a latch.
3. **Keep a shared parts list.** Reuse the [interface](https://robgrady.github.io/snappanel/interface.html) and the parts below before introducing a new fastener or connector. Identify a substitution and retest it. Keep the aircraft-specific grip, scale, dial and legend printable.
4. **Test the complete movement.** Check adjacent hardware, reach from the seat, feel by touch, full throw, release, cable slack, removal, replacement and egress. Begin on a supported, unpowered fixture. A clear static model cannot establish occupied safety.
5. **Hand off a repeatable kit.** Provide Print, Buy, Cut and Assemble, an illustrated paper guide, actual per-route quantities, wiring, actuator and output inventory, and a result form. Each critical step needs an observable outcome and a recovery step. Keep supplier options separate from the printable design.
6. **Require a second build before claiming repeatability.** Record printer, nozzle, material, profile, measured sizes and any cleanup. A second builder uses the same revision and reports independently. Repeat a sample after a change of printer, material, batch or process. Record failures even when rework helps. A community print service would need a documented qualification process.

## Shared parts and first checks

| ID | Where it belongs | First trial and stop condition |
| --- | --- | --- |
| [SP-Stud-Check](https://robgrady.github.io/snappanel/hardware/) | Wing hardware | Measure the actual stud and trial bore. Stop on binding, damage or uncertain retention. |
| [SP8-Q and SP8-A](https://robgrady.github.io/snappanel/hardware/#short) | LI1 and LI2 on a disconnected R3.7 bench | Try the coupon, strap and bar first. Check both trays at 76.2 mm pitch. Stop on blocked slots or disturbed neighbors. |
| 06_WAGO_tray | One D8-A pair in 10 or 12 rows | Hold this tray installation. Centered ties cross the modeled latch and leads on VP-04. Check the supported face separately. |
| [SP12-Tray](https://robgrady.github.io/snappanel/hardware/) | Several ports in 12 rows | Trial the extra digital pair and A6 routing. Stop if releases, bends or tool paths conflict. |
| [SP24-A](https://robgrady.github.io/snappanel/pcb/) and WAGO 231 | Passive DIY controls | Solder leads to the internal board. Keep the removable keyed connector. Verify the actual host terminal and isolated return for every role before power. A channel name is insufficient. |
| [P6 and one P1 assembly](https://robgrady.github.io/snappanel/frame/) | F27-A revision 2 | Start with a screw coupon and dummy carrier. Recheck the whole support, both rail directions and desk travel. Keep the monitor independently supported. |

Use [VP-04](https://robgrady.github.io/snappanel/build/) as the first panel exercise. Follow with [HG-02](https://robgrady.github.io/snappanel/build/HG-02.html) to try more connections. Keep W2 HG-tacan and its mounting hold distinct. Follow the archived kit, updated notice and revision history together. A hold overrides earlier instructions.

## Record what the evidence supports

Keep CAD, mesh, slicing, actual print, unpowered assembly, electrical operation and DCS observations separate. Use the [trial report](https://robgrady.github.io/snappanel/roadmap/#test) with the part, revision, rig, stage, expected and measured results, evidence and retest. Identify duplicated reports. A second digital review cannot count as a second physical build. Apply the [release checks](README.md) before publishing.

## Design influences

AuthentiKit demonstrates [interchangeable controls and a shared hub](https://authentikit.org/what-is-it/), [fit calibration](https://authentikit.org/printing-advice/), [a reusable parts directory](https://authentikit.org/parts-directory/) and [community quality checks](https://authentikit.org/caps/). SnapPanel adopts these workflow principles. We keep our own tolerances, separate host mounts, soldered internal boards, keyed WAGO service plugs and native OEM interfaces. No mechanical or electrical interchange with AuthentiKit is claimed.
