# PH-X2B · Raised Phantom instruments

[3D comparison](https://robgrady.github.io/snappanel/front/gauges/) · [Pilot panel](https://robgrady.github.io/snappanel/front/gauges/?view=full) · [Side section](https://robgrady.github.io/snappanel/front/gauges/?view=section) · [Service view](https://robgrady.github.io/snappanel/front/gauges/?view=service) · [Bench notes and cards](PH-X2B-Guide.pdf) · [Fit kit](https://robgrady.github.io/snappanel/front/gauges/PH-X2B-Fit.zip)

The dedicated team behind the [OpenPhantom Cockpit Project](https://github.com/Biggus22/OpenPhantom) is working toward fully functional F-4 Phantom simulator cockpits that people can build at home for DCS World. Thanks to **[Des](https://github.com/Des-mundo)** for the altimeter and vertical-speed indicator (VVI) designs shown here and **[Biggus](https://github.com/Biggus22)** for sharing the pilot panels and X27 board files.

SnapPanel’s optional carrier replaces the X2 display body, 66 mm four-gauge face and card as a unit. The new plate occupies one bay. The other eight front positions, the removable RWR and the R3.7 support tube stay in place. The original PH-X2 remains in the pilot pack. This is a simulator layout adaptation with static indications.

## What changed

- Retain the 194 mm width, original lower edge, centerline and front mounting plane. The 6 mm thick face is 216 mm tall. Its upper edge rises 12 mm. Check the view over that edge from your seat.
- Put the VVI at upper left and the altimeter at upper right. The shallow airspeed and standby attitude cards fill the lower row. The marker window stays below them. The two full-depth cases now pass over the beam. Their front flanges rest on the pilot side of the plate.
- Replace the solid backer with two split clamps. The front jaws carry top seats, and the rear plates close around the tube. Each pair takes two concept fasteners, one above and one below. No cut, notch, hole, weld or relocation of the beam is proposed.
- The four separate face screws let the carrier come out toward the pilot with both gauges attached. The viewer illustrates 165 mm of service travel. Disconnect wiring and support the assembly first. Face screws are shown pulled clear for visibility.

## Fit dimensions

The original X2 center is the drawing datum, at simulator X −203 mm, Y 716 mm and Z 350 mm. Looking from the pilot, positive horizontal is right, positive vertical is up. The beam top sits 15 mm above datum. For the exact hole pattern use the STEP files. The small holes follow the measured gauge axes.

| Feature | Horizontal | Vertical | Mounting detail |
| --- | ---: | ---: | --- |
| Altimeter | +38 mm | +68 mm | 84 mm square with 15 mm clipped corners. Four 3.5 mm holes on about 74.6 mm square centers. |
| VVI | −44 mm | +68 mm | 58.2 mm opening. Four 3.5 mm holes on about 46.7 mm square centers. |
| Airspeed / standby attitude | −43 mm / +43 mm | −32 mm | Two 66 mm windows. Use the two 72 mm cards. |
| Marker | 0 mm | −86 mm | 78 × 12 mm window. Use the 82 × 16 mm card. |
| Face attachment | ±88 mm | −2 mm and −48 mm | Four 4.5 mm clearance holes into separate jaws. |

| Measured model | Total depth from bezel | Behind face | Above beam | Smallest nominal cutout gap |
| --- | ---: | ---: | ---: | ---: |
| Altimeter with base | 126 mm | 116 mm | 11.7 mm | 0.7 mm |
| VVI with end cap | 94 mm | 84 mm | 24.5 mm | 0.6 mm |

The roughly 10 mm deep front flanges sit proud of the plate. The earlier 90 mm VVI estimate ended at the chassis. This check includes the additional 4 mm end cap. Gaps above the beam refer to case bodies, independent of flange seating, wire routing and load deflection. The nearest modeled MTS monitor image plane is about 112 mm beyond the altimeter base. Check actual connectors and bends separately.

## What to make first

1. Print **Check-ALT** and **Check-VVI** flat in millimeters. Try one STL or 3MF per part at 100%. Confirm the case fits, the flange seats and the four holes align. Measure all gaps on the actual print.
2. If both pass, print **PH-X2B-Face** for a bench trial. The trial used PLA, 0.2 mm layers, a 0.4 mm nozzle and three walls. Print the paper cards on page 3 of the guide at actual size.
3. Check access to fasteners, knobs and electronics on a restrained fixture. [Trial parts list](BOM.csv). Test with dummy loads. Keep electronics disconnected. Des’s gauge hardware and controllers are separate. No DCS export or powered instrument test is claimed.
4. Inspect the [STEP study](parts/PH-X2B-Assembly.step) for the load path. It includes the full hollow beam and conservative instrument volumes. The metal clamp studies are for review only. Do not use printed clamps for service. Thread pilots, grip, retention, tube bearing, allowable torque, cable routing, vibration and slip need physical and engineering validation. No load rating or occupied-use approval is implied.
5. [Report under SP-12](https://robgrady.github.io/snappanel/roadmap/#test=SP-12&part=PH-X2B&stage=Bench). Record rig, gauge revision, flange contact, actual gaps, plug and cable room, service travel, sight line and any interference.

## Evidence and limits

- [Carrier generator](carrier.py) creates the STEP assembly, three printable parts, and the face, jaw, cap and beam meshes. The assembly imported as 27 solids. All 351 pairs passed nominal checks, with bounding-box rejection followed by solid intersections where needed. The original hollow 1,214 × 56 × 76 mm beam uses 3 mm walls. Threads and clamping forces are outside this check.
- [Instrument review](review.py) verifies pinned file identities and compares four closed body meshes with the full outer volume of the beam. Both cases intersect at the old centers and clear in PH-X2B. It measures the flange hole centers from sections. The altimeter top chassis imported as a non-closed mesh, so the flange still needs a real fit check. [Results](fit.json).
- [Host check](check_hosts.py) uses the SnapPanel E2 inventory. The straight withdrawal envelope clears adjacent modules and modeled fixed hardware. The fitted carrier cleared 364 sampled positions per configuration across [MTS](https://robgrady.github.io/snappanel/entry/?rig=mts&front=des&view=front) with either desk and [SimFab](https://robgrady.github.io/snappanel/entry/?rig=sf&front=des&view=front). These are geometric checks with simplified equipment. Hands, tools, wiring and the occupant are excluded. [Results](host-checks.json).
- [12 slicer checks](slice-report.csv) cover three pieces, two formats and two slicers. No physical builds are verified.

## Sources and reuse

The browser shows compressed geometry from Des’s [altimeter](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/Altitude%20Indicator) and [VVI](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/Vertical%20Velocity%20Indicator). OpenPhantom © 2025 Biggus22, [MIT license](OpenPhantom-LICENSE.txt). See the [file list and revision](gauge-sources.json). We recentered the VVI, positioned the pointers and lettering for display, colored the cases for comparison and omitted internal mechanisms. Original build files remain upstream. The browser includes Three.js and [fflate](fflate-LICENSE.txt) with their MIT notices. The face, clamps, cards and integration are SnapPanel work.

In the [SnapPanel repository](https://github.com/robgrady/snappanel/tree/main/prototypes/R3.7/Front-Panel/PH-X2), use Python with CadQuery 2.7, NumPy, trimesh and manifold3d. Run `python carrier.py`, `python review.py PATH_TO_PINNED_OPENPHANTOM` and `python check_hosts.py` from this directory. The host check requires the adjacent repository files. Browser source lives in [site/gauges](https://github.com/robgrady/snappanel/tree/main/site/gauges).
