# Front Panel · FP 0.1

[Inspect the Tomcat pilot groups](https://robgrady.github.io/snappanel/planner/#left) · [F-16C MISC](https://robgrady.github.io/snappanel/planner/#VP-misc) · [Aircraft review rules](../Pilot/Replica/)

The generic modules below are a reference catalog. Preserve the variant, crew station, instrument grouping, scan order and shape on any aircraft-specific face. Span bays or design a separate carrier if needed. Verify the entire case and sight line against the intact beam, knees, monitor and both entry paths.

[Browse the 40-module catalog](https://robgrady.github.io/snappanel/front/) · [Source list](modules.csv) · [3D review](https://robgrady.github.io/snappanel/#view=front) · [Build guide, page 17](https://robgrady.github.io/snappanel/guide.pdf#page=17)

This subproject owns the fixed bridge, five upper instrument bays and four lower control stations. The cockpit project owns the host uprights, lifting consoles, seat, keyboard, fans and electrical distribution. Its default integrated assemblies use the glass layout. FP 0.1 is an aircraft-neutral simulator fit study. The illustrated dials have no live data or calibrated indications.

**Front panel and RWR** &nbsp; [Phantom in 3D](https://robgrady.github.io/snappanel/front/lab/) · [Universal F3](https://robgrady.github.io/snappanel/front/lab/?mode=std) · [Exploded assembly](https://robgrady.github.io/snappanel/front/lab/?view=parts) · [Printable kit](https://robgrady.github.io/snappanel/front/lab/RW-01-Kit.zip) · [OpenPhantom comparison](https://robgrady.github.io/snappanel/front/lab/?view=op)

See the [RW-01 build and measurements](RWR/) for the two carriers, paper inserts and current gauge clearance limits.

## OpenPhantom Cockpit Project

The dedicated team behind the [OpenPhantom Cockpit Project](https://github.com/Biggus22/OpenPhantom) is working to build fully functional F-4 Phantom simulator cockpits for DCS World. Their goal is to make a complete cockpit practical to build at home.

Thanks to [Biggus (Biggus22)](https://github.com/Biggus22) for the pilot panels and X27 stepper board files, and to [Des (Des-mundo)](https://github.com/Des-mundo) for the altimeter and vertical-speed indicator models we used to check the space behind the front panel. [Contributions and original designs](RWR/CREDITS.md)

**[PH-X2B in 3D](https://robgrady.github.io/snappanel/front/gauges/)** · [Full front](https://robgrady.github.io/snappanel/front/gauges/?view=full) · [Case clearance](https://robgrady.github.io/snappanel/front/gauges/?view=section) · [Remove the panel](https://robgrady.github.io/snappanel/front/gauges/?view=service) · [Bench fit kit](https://robgrady.github.io/snappanel/front/gauges/PH-X2B-Fit.zip)

The new X2 face places Des’s OpenPhantom altimeter and VVI above the intact beam. The cases clear it by 11.7 mm and 24.5 mm in CAD. Physical fit and clamp loads remain unverified. [Fit evidence](PH-X2/)

## Aircraft fascia kits

[Browse the pilot workshop](https://robgrady.github.io/snappanel/pilot/). The aircraft kits apply these bay envelopes to simulator prototypes with mounting holes, instrument cutouts and printed inserts. See the [build notes](../Pilot/) for the proposed backing pattern. G1 is an additional sight card with a separate mount.

## Pick a layout

| Layout | X1 | X2 | X3 | X4 | X5 |
| --- | --- | --- | --- | --- | --- |
| [Glass](FP_glass.step) | MFD | MFD | UFC | MFD | MFD |
| [Hybrid](FP_hybrid.step) | MFD | Airspeed / turn | Attitude / heading | Altitude / VSI | MFD |
| [Steam](FP_steam.step) | RPM / manifold pressure | Airspeed / turn | Attitude / heading | Altitude / VSI | CDI / ADF |

![Hybrid with six primary flight instruments](hybrid.png)

The first instrument in a pair goes above the second. VSI means vertical speed indicator. CDI means course deviation indicator. ADF means automatic direction finder. A blank, radio stack, autopilot, annunciator bank and other alternatives are catalog candidates. Each replacement requires its own measured backplate, cable clearance and electronic interface.

## Interface under review

- Coordinates in millimeters, referenced to the midpoint of the cockpit pivots. X goes right, Y forward and Z up. The 1,214 mm forebeam sits at Y 800 and Z 327. The host post centers are at X ±464, top Z 289. The mounting joint, bolts and supported weight remain open.
- Upper envelope per bay is 194 wide × 204 high × 56 deep before keys or bezels. The centers are X −406, −203, 0, 203 and 406 at Z 350. The bezel fronts face the pilot. The two round gauge centers are at Z 399 and 301. The nominal 88 mm bezels are placeholders. Choose the hole pattern and depth from the selected device drawings.
- Lower envelopes are 181 × 102 × 48 at Z 190 with centers at X −279, −93, 93 and 279. F1 gear, F2 guarded switch, F3 warning display and F4 hook reserve D1–4, D5–8, D9–12 and D13–16 on the fixed board. F5 stays at the seat and reserves D17–20. Reserve D21–32 until actual controls are chosen.
- The original FP 0.1 prototype uses Phoenix. New passive switch blocks follow the [common WAGO contact pairs](../Interface/). Adapt existing wiring on the host. Front instruments retain their own dimensions. Use [the display example](https://robgrady.github.io/snappanel/interface.html?example=four#ports) for HDMI video with USB controls. Document each screen’s power method. P2 is limited to compatible 12 V DC panels within its 1 A continuous budget. Keep factory wiring for other instruments and servos. An MFD bezel alone requires a separate screen if an image is wanted.
- The STEP files contain layout solids. They omit instrument cutouts, host joints, cables, cooling, actuators and readable face markings. The site adds static illustrations. No load or mounting rating is assigned.

## Contribute

Open a layout, choose a bay and use **Give feedback**. Include the module ID, measured width, height and depth, hole pattern, plug exit, cable bend space, mass and controller type. Mark dimensions taken from a drawing separately from measurements. Use a new ID and a stable folder name for each new function. Never rename a function to match its vendor.

### Organization

1. **Function**. Each folder under [modules](modules/) owns a module.json, an individual GitHub brief and a review page. Start with [MFD](modules/mfd/) or [RWR](modules/rwr/). Placement is a suggested location, independent of a builder’s saved layout.
2. **Reference**. Add a maker build, commercial device or driver once in [references.json](references.json). List its ID in every relevant function. Use [the export](reference-index.csv) to compare references. A shared device can serve several roles without increasing the purchase quantity.
3. **Adapter**. Add one object to [adapters.json](adapters.json) for each actual pairing. Include module ID, reference ID, carrier, revision, status and evidence. Use the statuses `proposed`, `modeled`, `bench tested` and `installed`. Record source drawings, measured geometry and the exact check in the evidence field. There are no validated adapters in FP 0.1.
4. **Personal layout**. Choose Arrange in the cockpit. A catalog item placed on a side reserves space only. The underlying carrier, signal paths and cable exits still need design.

Run `python catalog.py` to rebuild the catalog, module pages, side placement options and both CSV exports. Run `python bridge.py` with Python 3.12 and CadQuery 2.7.0 to rebuild the three STEP files. The parent assembly calls the same bridge function. The integrated viewer imports `dials.js`. Use the parent build instructions after changing a modeled layout. Refresh the preview images from the viewer at the same camera position.
