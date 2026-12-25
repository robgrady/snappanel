# PH-02 · F-4E rear cockpit

This page records the standalone PH-02 study. See [W1 for rear fabrication prototypes](Workshop/) and [PH-03 for tandem connections](../Tandem/).

[DSCG on MTS](https://robgrady.github.io/snappanel/front/phantom/?seat=wso&rig=mts) · [DSCG on SimFab](https://robgrady.github.io/snappanel/front/phantom/?seat=wso&rig=sf) · [DMAS on MTS](https://robgrady.github.io/snappanel/front/phantom/?seat=wso&rig=mts&variant=dmas) · [DMAS on SimFab](https://robgrady.github.io/snappanel/front/phantom/?seat=wso&rig=sf&variant=dmas)

Choose **WSO** for the seated eye point, **Scope** for a closer look through the hood and **Left** or **Right** to inspect the consoles. The crew selector loads either pilot or WSO equipment on one simulator frame. Two people would use separate stations. No tandem chassis or simulator connection is represented.

## Rear assembly

The same uncut R3.7 beam carries the stepped instrument frame on both hosts. MTS uses the outer portal, two existing controls mounts, small desk assumption and optional 115 mm screen rise. SimFab uses two inboard posts. The centre flight stick and right antenna grip have separate roles. The left throttle and mounting trays represent simulator hardware. E2 lower frame, grips, fasteners, static indications and rear plug blocks are review geometry.

| ID | Width × height | Group |
|---|---|---|
| 01 | 404 × 154 mm | VVI, altitude, attitude and airspeed |
| 02 | 208 × 154 mm | BDHI, speed and radio readouts |
| 03 | 404 × 154 mm | Tachometers, navigation and optional DMAS data display |
| 04 | 270 × 278 mm | Course, turn and warning tower |
| 05 | 260 × 143 mm | Radar warning, range and identification |
| 06 | 402 × 186 mm | Video, emergency handles, oxygen and identification |
| 07 | 212 × 321 mm | Hooded DSCG and designator controls |
| 08 | 402 × 186 mm | ECM, communications and timing |
| 09 | 155 × 95 mm | Clock and accelerometer |

[rear.json](rear.json) uses the pilot deck convention. Each entry gives name, left, top, width, height, pilotward offset and a reserved face list. Dimensions are in mm. The zero plane is Y 630 mm and Z 432 mm relative to the rig. Positive local Y points upward. The hooded cassette projects 84 mm from that plane. The [viewer](../../../../site/phantom/wso.js) places the individual instruments. Empty reserved lists indicate custom WSO faces.

## Review before fabrication

1. Reproduce the proposed eye height of 709 mm above the rig datum or enter the actual seated value. Verify the course display, mirrors, scope edges and view beyond the upper stack. Check both normal and forward-lean positions.
2. Make a card mock-up of the scope, handle and centre stick. Check knees, full pitch and roll travel, pedal movement, left throttle, antenna grip and exit path. Record the smallest gap in mm.
3. Isolate power and support each case before releasing retainers. Remove the centre stick first for 07. Disconnect the keyed harness before withdrawal. The preview hides the stick for 07 and illustrates 165 mm of travel. Verify actual tool room, clamp strength and cable slack with mock hardware.
4. Check the exact airframe and cockpit photographs. DMAS swaps two right-console studies for a proposed keyer and changes the right instrument group. Its key layout, legends, displaced equipment and display mounting need evidence.
5. [Report the result](https://github.com/robgrady/snappanel/issues/new) with PH-02, seat, rig, variant, cassette, eye height, interference, photo and proposed retest.

The build checks rectangular cassette overlap. This visual proposal has no WSO fabrication release, final hole patterns, switch assignments, PCB maps or wiring verification. Keep the established soldered module board and keyed WAGO connection as design targets. The pilot workshop files do not validate these rear faces.

## Evidence

The [Heatblur WSO overview](https://f4.manuals.heatblur.se/cockpit/wso/overview.html), [upper instruments](https://f4.manuals.heatblur.se/cockpit/wso/upfront_indicators.html), [pedestal](https://f4.manuals.heatblur.se/cockpit/wso/pedestal_group.html), [left](https://f4.manuals.heatblur.se/cockpit/wso/left_sub_panel.html) and [right](https://f4.manuals.heatblur.se/cockpit/wso/right_sub_panel.html) sub-panels informed the groupings. See also [left throttle](https://f4.manuals.heatblur.se/cockpit/wso/left_console/center_section.html) and [right hand control](https://f4.manuals.heatblur.se/cockpit/wso/right_console/front_section.html). A [secondary modeling reference](https://modelingmadness.com/review/viet/brownf4e.bak) suggests the rear display and right-console keyer. It supplies no fabrication dimensions.

Credit to Biggus, Des and the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) working toward fully functional Phantom simulator cockpits. SnapPanel rear geometry is an independent adaptation.
