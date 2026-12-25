# RW-01 · front radar warning receiver

[Open the 3D study](https://robgrady.github.io/snappanel/front/lab/) · [Exploded view](https://robgrady.github.io/snappanel/front/lab/?view=parts) · [Build guide](RW-01-Guide.pdf) · [Actual-size targets](RW-01-Targets.pdf) · [Parts list](BOM.csv)

This removable simulator insert lets a builder test the viewing angle, graphics, bezel and rear access before choosing a screen. The paper target and the browser's synthetic test pattern are independent. No aircraft data, receiver electronics, driver or DCS export is included. [Heatblur's F-4E manual](https://f4.manuals.heatblur.se/systems/defensive_systems/radar_warning_receiver.html) is the cockpit reference. The compact round bezel is a SnapPanel design.

The dedicated team behind the [OpenPhantom Cockpit Project](https://github.com/Biggus22/OpenPhantom) is working to build fully functional F-4 Phantom simulator cockpits for DCS World. Their goal is to make a complete cockpit practical to build at home.

Thanks to [Biggus (Biggus22)](https://github.com/Biggus22) for the pilot panels and X27 stepper board files, and to [Des (Des-mundo)](https://github.com/Des-mundo) for the altimeter and vertical-speed indicator models we used to check the space behind the front panel. [Contributions and original designs](CREDITS.md)

## Start small

1. Print **RW-01-Coupon**, **RW-01-Bezel** and **RW-01-Back** from parts. Choose one format per part, in millimeters at 100%. Put the bezel's smooth front on the bed, the back pocket up and the coupon's raised features up. Inspect the narrow outer lip in the slicer. The trial used PLA, a 0.4 mm nozzle and 0.2 mm layers.
2. Print page 1 of the targets at actual size on US Letter paper. Check the 50 mm line with a ruler. Cut one 55 mm disc and seat it facing the pilot in the 55.6 mm rear pocket. Keep the paper and any adhesive within the 0.4 mm recess.
3. Try the 66 mm register in the 67 mm opening with the screw pattern diagonal. Fit four M2.5 × 14 mm pan heads through the 3 mm holes on a 60 mm pitch circle. Fit plain nuts behind the back and gently tighten in a cross pattern. The screws pass through the open center of the host plate. Stop if the narrow land is missing, the parts rock, the card buckles or the plastic distorts.
4. Check the 52 mm sight from the seated position, then use the selected full-size plate. Verify screw projection, nut access, visibility, the adjacent markings and full seating before mounting. Bridge hardware and structural support are separate.
5. [Report the result under SP-12](https://robgrady.github.io/snappanel/roadmap/#test=SP-12). Include plate ID, opening and printed register measurements in mm, material, slicer settings, head and nut dimensions, clipping and a side photo. Record any failed check as well as successful ones.

## Choose one position

| Carrier | Position and dimensions | Trade-off |
| --- | --- | --- |
| [Phantom PH-X4](https://robgrady.github.io/snappanel/front/lab/?mode=ph) | Existing 194 × 204 × 3 mm plate. Scope center 42 mm left and 47 mm below center, under the radar and left of the fuel gauge. | Retains PH-F3 below. Use the pilot plate in the kit or your existing PH-X4. Cut a 73 mm clearance circle in the **paper** on page 2. Leave the plastic intact. |
| [Universal C03-F3](https://robgrady.github.io/snappanel/front/lab/?mode=std) | New 181 × 102 × 3 mm lower plate with the opening 9 mm below center. Four 6.6 mm holes remain free for host fasteners. | Replaces the existing F3 module. Keep the other stations. The STEP stack omits the target and screws. |

The [MTS](https://robgrady.github.io/snappanel/entry/?rig=mts&front=ph&view=front) and [SimFab](https://robgrady.github.io/snappanel/entry/?rig=sf&front=ph&view=front) views share this fixed front geometry. Host brackets, nearby equipment, reach and sight lines still need real measurements.

## Evidence and next display decision

- [CAD checks](parts/fit.json) used the original PH-X4 mesh, the new F3 and the coupon. For each, six solid pairs covering plate, rim, back and simplified fasteners had no nominal intersection. A 75 mm trial rim interfered with PH-X4. The selected 72 mm rim leaves about 0.6 mm at the closest caution border on the centered coupon. The nominal 0.5 mm radial play can consume most of that margin. Center by hand and check before tightening.
- [Slice report](slice-report.csv) covers four new parts × two formats × two slicers. The estimated times and masses apply to the recorded profiles. All 16 sliced. No physical prints, host fits or live simulator results are claimed.
- To rebuild the new plastics, run `python build.py` in the [source directory](https://github.com/robgrady/snappanel/tree/main/prototypes/R3.7/Front-Panel/RWR) with the existing R3.7 Pilot archive and dependencies listed at the top of the script. STEP is for editing. The kit also contains the unmodified PH-X4 plate in the Pilot folder.
- For a powered trial, select a display after measuring the lit area, button access, board outline, depth, cable exit and connector bend. A centered circular image needs at least 52 mm of usable width and height for full coverage. A new back and possibly a new face will be necessary. Prototype a native video path and vendor power separately. Keep the soldered SP24-A and WAGO interface for compatible panel controls. F D9–12 remains reserved for controls. No display power or video belongs on those contacts. Test image alignment, dimming and a documented DCS export after restart before recording a working device.

## OpenPhantom options

[The reviewed OpenPhantom revision](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b) has promising instrument and control designs. I found no RWR assembly there. This kit includes measurements and links only. The original designs and license are upstream.

[See the depth comparison](https://robgrady.github.io/snappanel/front/lab/?view=op) · [Measured STL extents and blob IDs](openphantom-extents.csv)

Use the original mesh coordinates as millimeters with the front at zero. Center the gauges at the existing PH-X2 right-column holes. The face at Y 716 mm and forward beam starting at Y 772 mm leave 56 mm where their footprints overlap. Compare the estimated envelopes against the beam height of 289–365 mm. This is a first bounding-box screen. It excludes fasteners, wiring, manufacturing variation and air gaps.

| Candidate | Finding | Next prototype |
| --- | --- | --- |
| [Altitude Indicator](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/Altitude%20Indicator) | About 84 mm square at the top, with the base 126 mm behind the face. The lower edge of the envelope reaches the beam band. About 70 mm more depth is needed there. One top mesh was not a closed solid in the import. | Check the source assembly and try a raised instrument pod or a different bay before cutting a face. |
| [Vertical Velocity Indicator](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/Vertical%20Velocity%20Indicator) | About 60 mm square on a 66 mm opening with the chassis about 90 mm deep. About 34 mm more depth is needed. | Try a supporting adapter in a bay clear of the beam. Check flange support and access for the stepper and its leads. |

Keep the beam intact. Evaluate the [X27 board](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/PCB%20Gerbers/Microcontroller-agnostic/X27%20stepper%20board) separately. The [pilot controls](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Pilot) also give comparison points for PH-04 AFCS, PH-06 VOR-ILS and PH-12 transponder. The catalog links these to the related functions. Mounting, connectors and simulator integration remain unverified.
