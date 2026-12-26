# F-4E print bench · R4

[Try the Waltham clock](https://robgrady.github.io/snappanel/front/print/#FP-30) · [Rear clock and accelerometer](https://robgrady.github.io/snappanel/front/print/#WS-09) · [UHF side module](https://robgrady.github.io/snappanel/front/print/#PH-comm) · [Individual and complete kits](https://github.com/robgrady/snappanel/releases/tag/f4e-r4) · [Offline bench](https://github.com/robgrady/snappanel/releases/download/f4e-r4/F-4E-Print-Bench.html)

Select **Print & mount** in either cockpit. The [R3](../r3/) view presents the aircraft. R4 shows the same module's fabrication study. Click a part to inspect or download its exact STL. **Mounted** restores the assembly. **Explode** separates it along its axes. **Rear** shows the selected harness. Select a port to see its populated pins and purchased mating pair. **Save GLB** exports the current 3D view in metres for inspection. Print the separate STLs in mm. To report a problem, choose the file and open **Report this part**. Review the draft and add a photo and measurements before submitting.

## How a module attaches

Each of the 63 pilot front, 23 pilot side and 49 WSO kits includes its own three-page mounting guide, actual-size A4 pattern, hardware supplement, port map, control assignments, STL inventory, hashes, single-part slicer estimates and preserved R2 reference pack. The original documents include the PCB files, device BOM and wiring choices. The new plate and mounting geometry take precedence. The three hand-control interfaces are service breakouts. [P05](https://robgrady.github.io/f4e-pilot-panel/) has its own carrier, harness and [print kit](https://robgrady.github.io/f4e-pilot-panel/P05-Print.zip).

1. Use page 3 and a scrap panel. Check the 50 mm bar. Confirm orientation, access, controls, nearby hardware, supporting structure and hand travel. Keep the beam intact.
2. For 95 through-panel modules, transfer inner apertures and the four M3 holes to a supported 3 mm panel. The printable receiver represents that panel. For 40 rail modules, use four smooth-bore wings plus purchased matching quarter-turn studs and rail sockets. Check their grip length and pitch against the rig. The thin witness strips only check spacing.
3. Use the face screws and four threaded spacers to carry the rear bridge. Threaded standoffs, studs, nuts and device hardware are purchased. The printed IDs restrain and identify the leads. Contacts and latches are always purchased. Follow the [connector standard](../../../prototypes/R3.7/Interface/) and [soldered board procedure](../../../prototypes/R3.7/PCB/). Each coded WAGO 231 panel tail mates by hand with a supported rig harness. Keep external B4, native video, driver power and display wiring separate.
4. Allow 79 mm behind a regular flat mount, 131 mm on the ADI or 179 mm for the 45 edge sleds, before hardware, wire bends and working room. The side shield in the R3 study leaves only 44 mm. Use the remote option in the guide for a shallow bay. Through-bolt the face and secure the bridge on a separate service plate. Confirm slack and independent strain relief.
5. Fit one instrument route at a time. Check donor controls, trim, windows and motion against actual parts. The new clock carriers take the 50.8 mm sleeve through a 51.6 mm opening. Use the R4 static dial or the A4 blank. The original R2 face openings and hands are superseded for the two clocks.

## Scope of testing

135 modules cover 621 component references, 540 fixing axes and 1,074 assigned control leads. The 3,630 STL entries include alternatives, loose detail, test pieces and shared parts. They reference 1,189 distinct mesh files. Each passed watertight single-volume and independent slicing checks with Bambu Studio and OrcaSlicer on a 0.4 mm A1 PLA trial profile. Each part's SHA-256 identifies the same STL across the viewer and archives. No machine G-code is supplied.

The static check in seated.py compares installed face, core detail, receiver or wings, rail witnesses, bridge, PCB gauge, edge bracket and simplified mounting hardware. It includes the clock and ADI seated print studies. It excludes loose options, electrical clearance, cable routing, donor parts, fastener tolerances, full rig geometry and moving sweeps. The displayed loom is schematic. Exact aircraft details, actuation, strength, contact retention, physical clearance, bench continuity and DCS remain open.

## Rebuild

The Pages build reads the committed catalog and binary ZIP banks. Rebuilding geometry uses an empty scratch directory with the 135 unmodified [R2 archives](https://github.com/robgrady/snappanel/releases/tag/f4e-r2) in `packs/` and the contents of the [R3 clock kit](https://github.com/robgrady/snappanel/releases/download/f4e-r3/Waltham-R3.zip) under `Clock/`. Set SITE to the absolute site directory and R4 to its phantom/r4 subdirectory. Run the site build once for the SVG atlas. Use Python 3.12 with NumPy, trimesh, manifold3d, Shapely, Pillow, Matplotlib, contourpy and ReportLab. Use Node and Playwright with Chrome. PLAY can point to the installed Playwright module. The slicer script expects the macOS applications and bundled BBL profiles. Clear the scratch slice cache after changing profiles.

```sh
python3 -B "$R4/base.py"
node "$R4/relief.cjs"
python3 -B "$R4/create.py"
python3 -B "$R4/slice.py"
python3 -B "$R4/check.py"
python3 -B "$R4/seated.py"
python3 -B "$R4/bank.py"
python3 -B "$R4/kits.py"
(cd "$SITE" && npm run build)
python3 -B "$R4/offline.py"
```

Credit to Biggus (Biggus22), Des (Des-mundo) and the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) working to make fully functional Phantom cockpits. SnapPanel's mount studies are independent. Des proposed the soldered common board. See the [upstream register](../open/) and the license files included with each reference pack.
