# SnapPanel R3.8 · Independent lift retrofit

[March 2025 MTS with both HOTAS, desk and monitor](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=retrofit&lift=0,90) · [SimFab #13 reference](https://robgrady.github.io/snappanel/?rig=simfab#view=retrofit&lift=90,0) · [Pilot view](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=retrofit&look=eye) · [Fit guide](Fit-guide.pdf) · [Parts list](Parts.csv) · [Five STEP files](https://robgrady.github.io/snappanel/lift-step.zip)

![MTS with a fixed bridge, both factory HOTAS mounts and the right switch row raised](Overview.png)

## What changes

The R3.7 custom rear mast, damper foot and front returns compete with occupied factory mounting space. R3.8 removes them. The host sits on the same 1,680 × 1,800 mm platform as four side posts and two bridge posts. The proposed deck must restrain the host and support the six posts through engineered backing. The host still carries its own HOTAS, desk and monitor. There is no proposed drilling into either factory rig.

The same assemblies move between hosts. Choose one pair of side centerlines. The independent front bridge remains at X ±665 mm. The initial unknown-desk view reserves the Big Desk envelope. **My MTS** retains the older standard-desk preview for the **R3.7** hardware comparison. Choose **Try R3.8 with my equipment** to return.

| Reference | Pivot centers (mm) | Lateral separation in model (mm) |
| --- | ---: | ---: |
| MTS with Big Desk or unknown surface | 1,330 | 19 |
| MTS with standard desk | 1,160 | 40 |
| SimFab #13 allowance | 1,160 | 14 |

Dimensions in mm. Separation measures the difference between the maximum host half-width including example controllers and the minimum absolute X of the lift assembly including the withdrawn index bolt. It excludes hand clearance, cables, tolerances and dynamic deflection. Page 2 of the guide locates all six feet.

## What to try in the viewer

1. Select **Lift retrofit**. Raise either or both sides. Inspect the pivot, bridge and pilot views. Select **Mounts only** to hide the modules and see their supports.
2. With a side upright, select **Show raised-side control assembly removed**. This hypothetical end state leaves the lower MTS crossarm and swivel reference, or the SimFab side supports. The actual release boundary depends on the installed hardware. Verify the removal or swivel path separately. No automatic retraction is implied.
3. Set your controls, crossarm locations, desk and monitor in **My MTS**. In **Arrange**, choose an aircraft starter, change assignments or save a personal layout. Return to **Lift retrofit** to see the switch bays with those assignments. Physical controller proxies show a left throttle and right grip. A center stick, second grip, extra accessories, fans, auxiliary trays and the original outer row are outside this retrofit.
4. Use **Copy view link** or **Give feedback**. Include the rig version, seat and controller positions, desk travel and the smallest measured gap. No feedback is sent until you submit it.

## Panel transfer and removal

The 888 mm carrier has one 92-position rail pair. The center spacing is about 136.3 mm. Use the 3/8 in master pitch from CAD. Do not chain rounded positions. Verify the exact fastener, receptacle and rail stack on a coupon. The existing bay IDs and input numbers stay with the bays. Rows count from the front. Physical locations in the R3.7 station map are superseded in this view.

| Bay | R3.8 positions |
| --- | --- |
| LI1 and LI2 | 1–8 and 9–16 |
| Left filler | 17–20 |
| RI1 and RI2 | 1–10 and 11–20 |
| LO1–LO6 and RO1–RO6 | Six 12-position bays from 21 to 92 |

WAGO 231 remains on the right and Phoenix on the left. Design new restrained home runs with service disconnects and protected bending space. The model retains local plugs only. Use the [R3.7 parts reference](../R3.7/SnapPanel-R37-Parts.html) for the bench connector trial. Its old carrier, host brackets, lengths, routing and hardware quantities do not apply.

On a restrained, unoccupied fixture, independently support the carrier and isolate wiring and all stored energy before evaluating removal. The separation interfaces are the loom disconnect, damper eye, nose retention, index and rear pivot. The posts and instrument bridge stay on the platform. Develop tool access, a support jig, captive retention and safe service procedures before physical disassembly.

## Evidence and scope

- [Motion log](Checks/Motion.txt) records 181 positions per side plus pin extraction. The front check bounds each moving group at display height. [STEP log](Checks/STEP.txt) records export and reimport. The STEP files show the MTS Big Desk closed, MTS standard desk left up, SimFab right up, and standalone right and front assemblies. The seat is a browser reference. The SimFab frame, controller, screen, mount dimensions and hardware interfaces are proxies.
- The modeled 524 mm longitudinal gap between added parts is a projection. The desk, throttle, stick, support tubes and body can still obstruct access. Start with an inert full-size mockup. Check reach at the wide setting and both exit paths. Do not occupy a moving prototype.
- Structural sizing, platform retention, device brackets, guarded linkage, load-rated mechanical arrest independent of damping, end stops, cable paths and emergency release are open design work. No purchase, fabrication or safety release is implied. See [guarding principles](https://www.osha.gov/etools/machine-guarding/introduction). A damper alone cannot serve as a lock. Use printed parts only for cosmetic trim and non-load-bearing fit trials.
- Factory references include the [March 2025 MTS frame under Older versions](https://docs.monster.tech/s/manuals/doc/mts-base-frame-DMTADbUgbd), [HOTAS pp. 14–18](https://docs.monster.tech/s/manuals/doc/mts-hotas-IltYmHrqI9), [desk pp. 10–19](https://docs.monster.tech/s/manuals/doc/mts-deskbig-desk-qQ5MMrRlJn), [monitor pp. 8–10](https://docs.monster.tech/s/manuals/doc/mts-monitor-Q8Oydqc4bX), [standard desk](https://eu.mtsim.com/product/mts-desk/), [Big Desk](https://eu.mtsim.com/product/mts-big-desk/), [MTS right HOTAS](https://www.mtsim.com/product/mts-hotas-right/) and [SimFab #13](https://simfab.com/product/simfab-right-side-advanced-modular-side-mount-configuration-13/). Measure the actual installed kit. The SnapPanel dimensions are design proposals.

## Reproduce the models

Use Python 3.12 and the [R3.7 dependencies](../R3.7/Source/requirements.txt). Run from this folder with the sibling R3.7 sources, Front-Panel folder and cockpit HTML present.

```sh
python Source/build.py
python Source/verify.py
python -m zipfile -c SnapPanel-R38-STEP.zip STEP
```

The generator rebuilds the five STEP exports and the lift mesh inventory used by the Pages viewer. The verifier reads the two web inventories. Run the [site build and browser checks](../../site/README.md) after changing either release. Update the guide and BOM when geometry changes.
