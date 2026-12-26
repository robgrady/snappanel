# SnapPanel instrument workshop

Start with the [HSD](https://robgrady.github.io/snappanel/flight/#hsd), [F-14B pilot](https://robgrady.github.io/snappanel/flight/?variant=B#b-vdi), [F-14B RIO](https://robgrady.github.io/snappanel/flight/?variant=B#rio-tid), [F-14B(U) RIO](https://robgrady.github.io/snappanel/flight/#rio-ptid) or [F-4E pilot and WSO](https://robgrady.github.io/snappanel/aircraft/#f4e). Use the aircraft and seat selectors to change stations. An instrument can appear in both Tomcats. A single assembly can hold several gauges.

## Choose a kit

[Instrument-index.csv](https://robgrady.github.io/snappanel/flight/Instrument-index.csv) links 224 designs to their 3D views and ZIPs. The digest covers the individual ZIP. [Instrument-BOMs.zip](https://github.com/robgrady/snappanel/releases/download/flightdeck-h1/Instrument-BOMs.zip) holds Excel and CSV schedules by aircraft. For the combined downloads, extract the ZIP for the chosen station and module first.

| Family | Contents | Use first |
| --- | --- | --- |
| H1 | HSD shared by the two Tomcat pilots. Full-size 189 mm × 167 mm simulator envelope | Guide.pdf, H1-hsd.xlsx and Assembly.step |
| D1 | F-14B(U) VDIG-R with its own carrier and keys | [VDI guide](https://robgrady.github.io/snappanel/vdi/Guide.pdf) and the D1 template |
| T1 | 87 original removable fit studies, including the F-14B analog VDI and both RIO configurations | Guide.pdf, Printed.csv, Assembly.csv and Legends.pdf |
| Phantom R4 | 135 previously released pilot and WSO assembly kits. Original R4 archives preserved | Start-here.pdf, Parts.csv, Mount-BOM.csv and Port-map.csv |

The pilot weapon panel [P05](https://robgrady.github.io/f4e-pilot-panel/) remains a separate project with its own controller and files. Use the [OpenPhantom reference library](https://robgrady.github.io/snappanel/front/openphantom/) to review the work of Biggus, Des and the dedicated OpenPhantom team developing fully functional Phantom cockpits. The [upstream project](https://github.com/Biggus22/OpenPhantom) provides its own designs and terms. The 224 records exclude those separate projects and superseded compact kits.

## Before you print

1. Use the matching revision throughout. W2 and compact BU-X3 patterns cannot substitute for D1, H1 or T1. The free-layout planner retains previous W2 allocation drawings. Use the current guide for openings. The main cockpit shows fixed study positions. Arrange edits the earlier compact layout.
2. Print the bench pattern at 100% with scaling off. Measure the scale bar and compare a paper mock-up with the adjacent modules. Some patterns need larger paper or tiling. Check the build area and brim margin before slicing.
3. Print one format per piece. Start with a carrier and one small mating part. T1 uses the same file for repeated shapes. Read each row in Printed.csv once. Assembly.csv gives the STEP placement relative to the crew-facing top left. The STL and 3MF files are translated to the bed. Use the separate trim sheet for scale faces, button markings and legends.
4. Dry-fit the fastener stack, moving parts and optical mask with electronics removed. Keep loose pieces supported. Measure thread engagement, control travel and access to all fasteners. Printed stems, backers and grips are passive samples. Working instruments require actual switches or actuators, suitable retention and display mounting.
5. For H1, use a 124 mm × 138 mm × 8 mm dummy screen with 15 mm corner radii. The 116 mm × 130 mm mask and the case are independent checks. A video image is still needed with physical controls. The white BIT witness and TEST plunger are separate. A switch, return and optical solution remain to be fitted.
6. For Phantom instruments, use the R4 viewer to see the STL geometry. The expanded R3 illustration also shows operating details and candidate hardware. Check R4 before ordering. Its alternatives are mutually exclusive. The Waltham studies are FP-30 and WS-09. The WSO grip, antenna controller and throttle interface boards are service-bench assemblies.
7. For wired panels, trace each named contact through its designated SP24-A copy, J1 to matching J2, keyed WAGO 231 plug and host. Meter the disconnected harness. Keep open pins empty. Resolve proposed host names before connecting. The rear view illustrates the first board where there is space. Additional boards and the keyed plug bodies need separate verified support and strain relief. Native video, driver outputs and lighting are separate from passive contacts. Use a single display route for each readout.
8. Compare seated sight lines, shoulder reach, throttle and stick travel, connector access and both exits. The full Tomcat inventory needs an extra outer support row. The fascia and outboard extensions illustrate space requirements. They have no validated structure, lifting load or lock rating. The kit checks do not qualify a rig for use.
9. Open **Give feedback** on the model and attach the part ID, rig, version, measurement, expected result, photo and retest. The browser opens a draft for you to review.

## Scope and evidence

These are original home simulator prototypes. [Heatblur's cockpit manuals](https://f14.manuals.heatblur.se/) guide identification, arrangement and variant decisions. Each Tomcat entry links to its relevant section. Shared studies can link to the B(U) view. Legend art and sample readings are original approximations. There is no claim of measured one-to-one accuracy, an exhaustive aircraft equipment audit or working avionics. Some controls use standardized sample bodies and grouped displays.

The B has 37 pilot and 33 RIO placements. The B(U) has 35 at each station. Across the two stations and variants there are 89 distinct Tomcat modules including D1. H1 has 22 printed pieces from 17 designs. T1 has 3,010 printed pieces from 470 shapes. Nominal interference checks cover the printed stacks for each module, with board and screen gauges included for H1. Slicing used a Bambu Lab A1 profile with a 0.4 mm nozzle and 0.2 mm PLA layers. Results are digital. Physical printing, fit, electrical performance, control loading and DCS operation remain unverified.

## Rebuilding

The website uses checked-in data. Run the normal site build from a clean checkout. The offline fabrication tools use a separate empty working directory and Python with CadQuery 2.7, trimesh, manifold3d, Shapely, NumPy, ReportLab and XlsxWriter.

- Run parts.py and run hsd.py from a subdirectory named hsd. Run slice.py from the working directory to check both sets with OrcaSlicer on macOS. Keep the generated mesh, slices, hsd/kit and hsd/mesh.json together.
- Run decals.cjs with Node, Playwright and Chrome available. Pass the original directory of individual R4 ZIPs to kit.py. It validates each archived print checksum. Save the GitHub f4e-r4 release assets as a JSON array of name and digest pairs in r4-digests.json. Run package.py to rebuild the downloads and web data.
- The source is in [site/flight](https://github.com/robgrady/snappanel/tree/main/site/flight). After serving the built site, use tests/flight.cjs with its base URL, then the Phantom parity, VDI, planner and Aircraft checks. Rebuilding the website alone does not change published release assets.
