# SP24-C1 · Removable board carrier

[Open the model](https://robgrady.github.io/snappanel/pcb/carrier/) · [Six assembly steps](https://robgrady.github.io/snappanel/pcb/carrier/#step=1) · [Printable guide](parts/SP24-C1.pdf) · [Complete kit](https://robgrady.github.io/snappanel/pcb/carrier/SP24-C1.zip)

**Unpowered bench prototype.** The carrier stays on the removable panel. One printed 124 mm × 12 mm crossbar connects the two forward screws of the existing tapped SP12 wings to the SP24-A mounting holes. Its two integral posts replace the two loose stand-offs in the generic PCB BOM. No changes to the face, wings, rail pitch, plug coding, tray, controller or rig are required for the modeled trial.

## On the bench

1. Open index.html from the extracted kit or the [live guide](https://robgrady.github.io/snappanel/pcb/carrier/). Disconnect USB, DC and controllers. Provide independent panel support. Start with the VP-04 and the original single tray. Repeat with the HG-02 and SP12-Tray.
2. Print **one** SP24-C1.3mf or SP24-C1.stl and the SP24-A-fit.stl dummy. Use mm at 100%, with the posts up. Do not print either Fit.step assembly as one piece. Refer to [BOM.csv](parts/BOM.csv) and the actual-size pattern on page 1.
3. Work on the bench. Install two M3 × 16 mm screws through the inner holes from the flat side. Fit the dummy on the posts with insulating washers and nuts. Hold the heads while assembling. Keep heads within 6 mm diameter and 2 mm height.
4. Keep M3 × 6 mm screws at the rear. Replace only the forward pair with M3 × 14 mm low heads for C1. Fit the carrier over the projections with its flat side against the wings. Hold the heads while fitting the outer washers and nuts. Verify grip and tip clearance. Never substitute longer forward screws without the carrier.
5. Test wire slack, latch access, removal and clearance before any board order. Unscrew the two outer nuts to release the carrier. Take it off before undoing either board nut. Use the [SP24-A instructions](../README.md) for the electrical review. Prepare soldered leads on a loose board away from printed parts. J1 points toward the controls, J2 toward the forward edge and the labeled side faces the tray. Leave enough slack to assemble and service the module. Secure both wire bundles. Keep clamp ends untinned.
6. [Record a trial](https://robgrady.github.io/snappanel/roadmap/#test=SP-02&part=SP24-C1&stage=Bench). Note printer, material, measured head height, smallest gap, swap count and first interference. Stop for contact, deformation, cracked plastic, loose hardware or intermittent readings.

## What the checks cover

- [Plan screen](parts/Screen.csv) compares the centered board envelope at the forward screw line to all 118 side designs. The remaining 116 designs have only this two-dimensional screen. No front support is implied.
- The two seated STEP studies use the original face blanks, wings, stud positions, supported trays and simplified controls. The viewer uses actual raised face meshes. Rails are continuous clearance envelopes without the stud holes. Stud overlap with those envelopes and screw engagement with tapped pilots are intentional. The scripts check the added carrier, full board, fasteners and their contact with existing parts. Wires, insulation, ties, solder tails and motion are outside the solid model.
- Positive CAD gaps rounded down to 0.1 mm include 1 mm to the face above the inner heads, 2.2 mm to the rail envelope, 2.8 mm to the stud, 25.8 mm to VP-04 controls and 3.8 mm to HG-02 controls. The lowest added screw tip is 15.7 mm above the highest modeled plug. The 6 mm stand-off leaves 4 mm after a trial 2 mm solder projection. No tolerance or load allowance has been deducted.
- [Four slices](parts/Slices.csv) cover both formats in OrcaSlicer and Bambu Studio with A1, PLA, 0.4 mm nozzle, 0.2 mm layers and three walls. The check examines all 50 toolpath layers. The bore estimate excludes the first layer and uses the nominal wall line width. Process variation, tool access, actual fits, cycle life, fastener retention, electrical operation and DCS behavior remain unverified. These parts are unsuitable for carrying a structural or overhead load.

## Reproduction

Use the complete source checkout and the R3.7 Hardware CAD environment. Build the site to populate dist. Run `python3 -B carrier.py` here. Slice both print formats separately in scratch space. Use `python3 -B slice_check.py SCRATCH` with jobs under `{orca,bambu}/slicer/SP24-C1-{stl,3mf}/plate_1.gcode` and Bambu result.json. Keep G-code local. From site, run `node --input-type=module -e 'import {carrier} from "./carrier/build.mjs";carrier("dist/pcb/carrier",true)'` to refresh the viewer. Capture the six HG-02 step views using the carrier browser test with PROOF=1 from scratch space. Run `python3 guide.py SCRATCH` here with ReportLab and rebuild the site. Publication uses the checked models and PDFs.
