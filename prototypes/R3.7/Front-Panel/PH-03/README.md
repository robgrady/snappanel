# F-4E pilot panel · layout 03

[Open the assembly bench](https://robgrady.github.io/snappanel/front/components/) · [Pilot and WSO](https://robgrady.github.io/snappanel/tandem/) · [Download the kit](https://raw.githubusercontent.com/robgrady/snappanel/main/prototypes/R3.7/Front-Panel/PH-03/Pilot-03.zip)

Use this simulator prototype for fit trials. Select register/DSCG/Index.csv for 61 modules or register/DMAS/Index.csv for 62. Both include 60 common modules. FP-10 and FP-11 share a station. Fit FP-12 with FP-11 only. Add the [P05 weapons assembly](https://robgrady.github.io/f4e-pilot-panel/) separately with its own wiring. FP-05 is a different item. Retire the older stores and interval faces for this layout.

## [Review files and offline viewers](https://github.com/robgrady/snappanel/releases/tag/f4e-pilot-03)

- [Review all 63 faces](https://github.com/robgrady/snappanel/releases/download/f4e-pilot-03/Face-Review.pdf) · 7 pages
- [Try the FP-04 attitude director](https://github.com/robgrady/snappanel/releases/download/f4e-pilot-03/FP-04-First-Fit.zip) · First-fit ZIP
- [Print full-size templates](https://github.com/robgrady/snappanel/releases/download/f4e-pilot-03/Pilot-03-Templates.pdf) · 63 pages
- [Read the build guides](https://github.com/robgrady/snappanel/releases/download/f4e-pilot-03/Pilot-03-Guides.pdf) · 547 pages
- [Download the four 3D models](https://github.com/robgrady/snappanel/releases/download/f4e-pilot-03/Tandem-03.zip) · GLB ZIP

Open Components.html, Pilot.html or Tandem.html in a WebGL browser after downloading. External references and feedback links require an internet connection.

## First fit

1. Start with FP-04. Print Face/Template.pdf at actual size. Measure its 100 mm line in both your printing workflow and the paper copy before using any outlines. Compare the 146 mm square and 134 mm aperture to your device. Use Placement.csv with the main flight group origin, X right, Y down and Z toward the seat. These coordinates are estimates. Use paper outlines to verify sight line, monitor, hand and knee clearance with P05 installed.
2. Read Guide.pdf and open Fit.step. The STEP file locates printed structural parts. It omits bought parts, wiring, dial graphics and most loose samples. Select one print format per part. Find the face in Face and the matching parts from Fit-parts.csv in shared/Print. Hardware.csv expands the mechanical fit items. Count the core face once. PCBrail, Standoff and LoomStay are optional samples. Disregard the earlier PivotCheek coupon.
3. For a round gauge, align the lip, 3 mm face, 1 mm clear insert and 18 mm barrel. Retain the loose insert temporarily. Check the dial SVG against the aperture. It illustrates one indication. Separate moving artwork before making physical dials. Test the optional 3 mm drive plate with the actual shaft or design a separate display bracket. Verify the four 3.5 mm bores, fastener reach and clearance before tightening. The 7 mm center bore and two 3 mm holes on 20 mm centers are trials.
4. For switch panels, dry-fit devices before installing the open rear case. Confirm terminal depth, rotation and caps. FP-21 requires lower support in addition to its two upper fasteners. For FP-31 and FP-38, seat the yoke on the pivot plate with flush heads, slide the 6 mm lever between the cheeks, pin through the bore 12 mm from the heel and fit the grip on the side. Check free movement by hand. The bare lever was checked at 5° steps from −20° to +20° against face, case, yoke and plate. Pins, stops, switch linkages, return loads and grip clearance remain open. FP-52 needs free space outside the face for the crank. FP-62 is a passive outline for clear stock.
5. Use BOM.csv plus one applicable physical or screen option and matching wiring schedule. Keep SP24-A on an insulated rear carrier where the face is too small. Solder the internal connections, use the WAGO 231 disconnect and verify the key, continuity and polarity unplugged. Check the controller channel budget before combining modules. Do not combine alternative output schedules. Use the test and calibration sheets for the selected devices.
6. [Report a fit result](https://github.com/robgrady/snappanel/issues/new) with module, variant, rig, device, photo, print settings, expected and measured dimensions in mm and the failing guide step.

## Evidence and limits

The slice report covers STL and 3MF in OrcaSlicer and Bambu Studio with an A1 profile, 0.4 mm nozzle and 0.2 mm layers. Physical fit, legends, scale calibration, variant-specific positions, firmware, moving mechanisms, optical system, electrical operation, supports and DCS integration remain unverified. Keep the support beam intact. Check the full sight image at the seated eye point. The modeled MTS reticle center has only 5 mm of top margin with the 115 mm rise.

The [Heatblur pilot manual](https://f4.manuals.heatblur.se/cockpit/pilot/overview.html) informed functions and grouping. Each Placement row links its reference. These are original trial dimensions. Credit to Biggus, Des and the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) working toward fully functional Phantom cockpits. Check donor envelopes independently. This package does not certify interchangeability or include their assemblies.
