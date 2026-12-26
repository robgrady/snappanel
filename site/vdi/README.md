# VDIG-R · Vertical display indicator D1

[Inspect the instrument](https://robgrady.github.io/snappanel/vdi/) · [Installed VDI](https://robgrady.github.io/snappanel/?rig=mts&aircraft=kitBU#view=front&detail=vdi) · [D1 BOM](VDI-D1-BOM.xlsx) · [Build guide](Guide.pdf) · [D1 trial kit](VDI-D1.zip) · [Full-size template and lens artwork](Template.pdf)

The F-14B(U) pilot VDI is the instrument between the ACM panel and the HSD. The [Heatblur center panel](https://f14.manuals.heatblur.se/f14bu/cockpit/pilot/center_panel.html#vertical-display-indicator-vdi) and [VDIG-R description](https://f14.manuals.heatblur.se/f14bu/systems/vdig_r/vertical_display_indicator_group_replacement.html) informed the grouping and sample display. The artwork and solids are original simulator approximations. The illustrated pilot view suggests the two banks have 11 and 5 positions. The AUTO THRO position, spare windows, ALT LOW treatment and overall scale need corroboration. Lamp test previews all printed legends including inactive ones.

D1 retains the earlier 206 × 157 mm envelope and changes the holes, locations and construction. Use only D1 parts together. The outer rings, second key legends and display hardware need separate engineering. The passive board mapping in Connections.csv carries forward the earlier W2 signals by function. The rear loom illustrates the two D8 groups. Verify the donor switches, PCB supports, loom, retention, service clearance, real panel and rig before use. No powered build or DCS operation has been demonstrated.

## Installed view and bill of materials

Select **Inspect VDI** on the main cockpit to frame the full-size D1 carrier. Use **Lamp test** to see the proposed legend positions. Both [MTS](https://robgrady.github.io/snappanel/?rig=mts&aircraft=kitBU#view=front&detail=vdi) and [SimFab](https://robgrady.github.io/snappanel/?rig=simfab&aircraft=kitBU#view=front&detail=vdi) use the same instrument. The F-14B starter labels this as a B(U) upgrade preview. Its original version remains available under Instrument layout. For the 194 mm × 204 mm combined card, select [compact BU-X3](https://robgrady.github.io/snappanel/?rig=mts&aircraft=kitBU#view=front&panel=kitBUcompact).

The new X3 arrangement keeps the 206 mm × 157 mm VDI above the HSD and moves the B(U) sight up 56 mm. In the nominal model, the neighboring faces start 106 mm from center and the VDI extends 103 mm to either side. This leaves 3 mm on each side. The support returns stop 12 mm behind the carrier with separate mounting posts. These are visual proposals. The fasteners, wire bends, access, viewing angles and sight support still need physical checks. The existing beam is unchanged.

The [workbook](VDI-D1-BOM.xlsx) covers one VDI bench trial. The HSD, sight, support frame and working electronics are outside its purchase list. Use [Materials.csv](Materials.csv) and [Parts.csv](Parts.csv) for the original kit tables. Run `python3 site/vdi/bom.py` with XlsxWriter 3 to refresh the workbook from the kit and its slicer estimates.

## Fabrication and checks

Start with the first article in Guide.pdf. The plate takes four M3 supports on a separate test stand. The included step drawing uses a 121 × 122 × 8 mm display gauge. Use the [SP24-A package](https://robgrady.github.io/snappanel/pcb/) for the separate board gauge. The kit contains 16 STL files, 16 bed-oriented 3MF files, 16 STEP parts in assembly coordinates, an assembly STEP including both gauges, a parts list, a materials list, maps, slicer estimates, a test log and the editable CAD generator.

Run `cad.py` from an empty scratch directory with Python 3.12, CadQuery 2.7, NumPy and trimesh 5. It checks closed single-body solids and all 378 pairs of 26 printed pieces plus two gauges before exporting the assembly and mesh bank. Only printed solids and those two gauges are included in the clearance test. The schematic loom, legends, hardware, external supports, electronics, fastener tools and motion remain outside that test. The 16 standalone STL designs generated OrcaSlicer toolpaths on the A1 0.4 mm profile using 0.2 mm layers and Generic PLA. The 3MF files passed a geometry round trip. No physical trial has been recorded.

The integrated cockpit, aircraft library, planner and standalone viewer share `model.js` and the generated `mesh.json`. When geometry changes, refresh the bank, front image, guide, drawings, archive and evidence together. Preserve the original W2 workshop archives and compact BU-X3 layout.
