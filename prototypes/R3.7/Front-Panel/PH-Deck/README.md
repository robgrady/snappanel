# PH-01 · F-4E pilot front assembly

[March 2025 MTS](https://robgrady.github.io/snappanel/front/phantom/?rig=mts) · [Original screen height](https://robgrady.github.io/snappanel/front/phantom/?rig=mts&screen=stock) · [SimFab](https://robgrady.github.io/snappanel/front/phantom/?rig=sf) · [Service](https://robgrady.github.io/snappanel/front/phantom/?view=service)

This simulator study brings the 25 forward and vertical [Phantom workshop designs](../../Pilot/Replica/) into one DSCG pilot station. Nine cassettes carry 23 groups. The bow carries the other two. The glare shield, angled combiner, projector, deck returns and removable surround are new concept geometry. The centre uses the lower 55 mm of the sight pattern for the controls. Its original flat sight window gives way to a raised optical head. The displays and reticle are static illustrations.

## Interfaces

Keep the R3.7 forebeam continuous. The concept uses four split collars, short returns, a transverse rail and framed openings. The front panels share a plane 142 mm toward the seat from the nearest beam surface. Allocate 6 mm for the face support and 40 mm for a shallow electronics case. The orange blocks indicate disconnect locations only. Keep the soldered module PCB, keyed WAGO harness and strain relief from each module design. Route service loops behind each opening, clear of the clamps and the gear and hook levers. Deep instruments need separate body, plug and cable checks.

- March 2025 MTS uses the outer portal feet. The desk, two HOTAS mounts and crossbar monitor stay independent. The small desk envelope is assumed. The optional 115 mm screen rise is a proposed extension. Do not assume stock rail adjustment, load capacity or VESA fit.
- SimFab uses the inboard front posts on the host rails. The view assumes no monitor. The floor in both scenes is the E2 study.
- The pilot camera uses a proposed eye at X 0 mm, Y −90 mm and Z 709 mm relative to the R3.7 origin. Positive Y points forward. The sight view projects a ray from that eye through the reticle centre to the screen plane at Y 944 mm. The nominal intersection is about 705 mm high. The original active image ends at 673 mm and the raised one at 788 mm. This tests the centre ray only. Check the entire glass and field of view at your seated height.

## Service and fit review

| Cassette | Face support | Contents |
|---|---|---|
| 01 | 414 × 258 mm | Airspeed, radar altitude, standby, angle of attack, ADI, HSI, altitude and VVI |
| 02 | 200 × 284 mm | Sight controls and DSCG |
| 03 | 444 × 258 mm | RWR, line of sight, twin engine stacks, fuel and fire |
| 04 | 414 × 187 mm | Gear, trim, clock, pressure and reset |
| 05 | 200 × 143 mm | Stores |
| 06 | 444 × 187 mm | Hook and caution lights |
| 07 | 164 × 207 mm | Navigation and source |
| 08 | 198 × 222 mm | Interval and pressure pedestal |
| 09 | 188 × 186 mm | Remote and status |

1. Mock up the 1,062 mm wide main face in card. Its top centre reaches 610 mm above the rig datum before the hood. The three lower cassettes project 88 mm toward the seat. Check both knees through full pedal travel, hands on the controls, the full gear and hook sweep, desk travel and both entry paths.
2. With power isolated and the assembly supported, remove the lower pod before pulling 04 or 06. Remove the optical head before 02. Keep the beam and hood in place.
3. Support the case, release its corner retainers, unplug at the rear and pull straight toward the seat. The viewer shows 165 mm of travel. Check cable access and tool room on a mock-up. Reverse the order to refit.
4. Record the rig, screen size, eye coordinates, cluster, observed interference and minimum measured gap in mm. [Report a fit observation](https://github.com/robgrady/snappanel/issues/new).

The build checks that each rectangular face fits its assigned cassette without overlap and that all 25 groups are accounted for. Browser review covers the two hosts and withdrawal illustrations. This is a layout adaptation. The face supports, illustrative fasteners, collars, riser, service movements and rear cases need detailed CAD, structural review and bench trials. No verified aircraft dimensions, optical collimation, DCS integration or print release for the assembly.

[deck.json](deck.json) records name, left, top, width, height, pilotward offset and face list in mm. The origin is at rig Y 630 mm, Z 432 mm. Positive local Y points up. Each face uses its key, left, top and optional top crop. [Viewer source](../../../../site/phantom/) builds the surroundings and uses the shared R3.7 inventory. Run npm ci and npm run build in site.

## References and credit

The [Heatblur flight director guide](https://f4.manuals.heatblur.se/cockpit/pilot/flight_director_group.html), [DSCG controls](https://f4.manuals.heatblur.se/cockpit/pilot/dscg_controls.html) and [right main panel](https://f4.manuals.heatblur.se/cockpit/pilot/right_main_panel.html) inform the instrument groupings. SnapPanel positions and dimensions are design proposals.

The dedicated [OpenPhantom Cockpit Project team](https://github.com/Biggus22/OpenPhantom) is working toward fully functional F-4 Phantom simulator cockpits. Thanks to Biggus for the pilot panel and controller work and Des for the altimeter and VVI. The [deep instrument study](../PH-X2/) remains separate. This shallow layout does not establish clearance for those cases.

## DMAS pilot comparison

[DMAS on MTS](https://robgrady.github.io/snappanel/front/phantom/?variant=dmas&rig=mts) · [DMAS on SimFab](https://robgrady.github.io/snappanel/front/phantom/?variant=dmas&rig=sf) · [Compare navigation controls](https://robgrady.github.io/snappanel/front/phantom/?variant=dmas&view=nav)

The selector switches between the earlier DSCG-equipped station and a late DMAS pilot study. DSCG denotes display equipment. DMAS denotes an avionics configuration. The scope remains in place for the comparison.

- Cassette 07 keeps its 148 × 69 mm navigation envelope. The mode switch gains separate CMPTR NAV and APR positions, with the bearing selector beside it. See [T.O. 1F-4E-1, figure 1-16](https://www.usaf-sig.org/index.php/references/downloads/4-technical-orders/38-type-specific/51-f-4-phantom-ii-mcdonnell-douglas?download=504%3At-o-1f-4e-1-flight-manual-f-4e-01-04-1990#page=16).
- Cassette 04 gains a provisional 70 × 98 mm course selector below the reset control. The proposed face runs from X −179 mm to −109 mm and Y −186 mm to −284 mm in deck coordinates. It includes course and navigation point switches, a rotary and two indicator windows. See [T.O. 1F-4E-1, page 1-43](https://www.usaf-sig.org/index.php/references/downloads/4-technical-orders/38-type-specific/51-f-4-phantom-ii-mcdonnell-douglas?download=504%3At-o-1f-4e-1-flight-manual-f-4e-01-04-1990#page=23).
- Use Navigation to compare the controls without changing the camera. The overlay travels with the selected cassette. Check actual course panel location, switch throw, hand access over the projecting pod, legends, display changes and airframe-specific equipment against a documented aircraft before releasing a replica. The two variations are visual overlays only. Existing workshop wiring, hole patterns and PCB maps do not validate DMAS. The WSO station is outside this pilot review.
