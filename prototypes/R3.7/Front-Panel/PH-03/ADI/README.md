# FP-04 R1 · Pilot attitude director

[Compare with the instrument](https://robgrady.github.io/snappanel/front/adi/) · [Prototype downloads](https://github.com/robgrady/snappanel/releases/tag/f4e-adi-r1) · [F-4E rebuild register](Rebuild.csv)

This is an individual simulator fit study for the pilot on both Phantom layouts. The rear attitude instrument in WS-01B needs separate evidence. Retain P05 unchanged. The comparison uses a source-hosted photograph by AeroAntique. The photo requires a connection, or select a local image. The 3D geometry uses original shapes and artwork. No museum photograph is used as a model texture.

## Evidence

- [AeroAntique, Lear 4060P ARU-11/A](https://aeroantique.com/products/attitude-indicator-type-aru-11-a-usaf-f4-phantom-ii), part 139001-01-04. Nominal 5-inch square face and approximately 8.5-inch depth. The listing identifies USAF Phantom service. Its precise airframe, block and modifications are unknown.
- [Second Lear specimen](https://www.rrauction.com/auctions/lot-detail/348544406914425-mcdonnell-douglas-f-4-phantom-ii-attitude-indicator/) carries a different part number and different listed dimensions. Do not average them.
- [T.O. 1F-4E-1, figure 1-12](https://www.f4phantom.com/docs/F4Manual-1979-T-O-1F-4E-1-Flight-Manual-USAF-Series-F-4E-Aircraft.pdf#page=52) identifies the pilot indications. [Heatblur flight director group](https://f4.manuals.heatblur.se/systems/nav_com/flight_director_group.html) is a simulator cross-check. [Ken Shirriff’s teardown](https://www.righto.com/2024/09/f4-attitude-indicator.html) documents the mechanism and its complexity.
- Thanks to Biggus, Des and the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) working toward fully functional Phantom cockpits. This design is independent. No donor compatibility is claimed.

## Geometry and limits

The photographic landmarks are estimates from the front view, including 112 mm fastener pitch, 85 mm sphere diameter and trim at 45 mm right and 44 mm below center. The angular pose is approximate. Use a caliper survey or dimensioned drawing before finalizing. The 6 mm flange, 146 mm adapter and 12.5 mm installed projection are simulator design choices. The original FP-04 134 mm opening, generic knob bracket and output list do not apply. The former pilot ZIP remains a historical fit study.

The common CAD includes the lens envelope and trim envelope. Screen STEP adds a circular image envelope and alignment seat. Mechanical STEP adds a pair of globe blanks, index mask, two saddle samples and one spindle. Only this neutral mockup is checked for solid intersections. Standalone case contours, connector details, three-axis movement, markings, command bars, slip bead and flags are visual studies. The housing is a size reference and is excluded from the installed rig. Keep both hardware paths open. Real retention, gearing, encoder fit, optics, electrical loads, firmware, DCS exports and motion clearances await validation.

## Source workflow

Run build.py with W set to a fresh scratch folder and Python with CadQuery, NumPy and trimesh. This creates the two STEP stacks and exports 13 unique printable trials. The checked parts.json feeds site/phantom/adi. Build from site with npm run build. Use the reference pose and level view separately. Fit samples 12 and 17 need four and two copies respectively. Keep the PCB and controls isolated during fit checks. Record observations per module and rig with measurements, photo and revision in [SnapPanel issues](https://github.com/robgrady/snappanel/issues/new).
