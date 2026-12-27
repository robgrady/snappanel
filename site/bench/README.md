# SnapPanel bench guides

[VP-04 autopilot](https://robgrady.github.io/snappanel/build/) · [HG-02 TACAN](https://robgrady.github.io/snappanel/build/HG-02.html)

[VP-04 paper guide](https://robgrady.github.io/snappanel/build/VP-04-Paper.pdf) · [VP-04 print pack](https://robgrady.github.io/snappanel/build/VP-04-Print.zip) · [HG-02 paper guide](https://robgrady.github.io/snappanel/build/HG-02-Paper.pdf) · [HG-02 print pack](https://robgrady.github.io/snappanel/build/HG-02-Print.zip)

For a supported PCB trial, follow the [six-step C1 carrier guide](https://robgrady.github.io/snappanel/pcb/carrier/#step=1) after the four-screw dry fit. Start with the dummy board. The separate C1 view shows the longer screws and the bolt stacks.

Before wiring, use the [SP24-A bench sheet](https://robgrady.github.io/snappanel/pcb/SP24-A.pdf) and [panel pad map](https://robgrady.github.io/snappanel/pcb/). Check the plastic gauge, support, tie access and lead bends first. The 3D view shows the WAGO end of each lead. The board stays inside the removable panel. Find its draft BOM, map and sheet in the Reference folder of each print pack.

Choose **Print** to print the current step, open the monochrome PDF or save a kit of STL and 3MF parts. The paper guides use US Letter pages at 100% scale. Measure the 100 mm line before using the full-size face or tray reference. Keep the two templates flat. The last sheet records a test. The QR codes on assembly pages open the first step on that page.

**VP-04 tray on hold.** Use the supported face and detached harness only. Skip the 06 tray steps. Modeled bar ties cross both latch ears and the end loops cross pin 1 leads. This warning takes precedence over the archived files. HG-02 uses three mated pairs in the same 12-row format. Both guides run from the clearance gauge through removal and a report. Each assumes an independently supported panel and a secured host with compatible metal rails and two transverse bars. They cover disconnected bench checks. Retention, powered operation, console mounting, loads and DCS remain separate tests.

- Open **Parts & files** before printing. Pick one bore. The grouped plate contains the face and two 6.9 mm wings. Loose wings and faces are an alternative. The tray, test coupons and optional knobs print separately.
- Select **Play** or scrub the slider to see the placement. **Whole step** widens the view. Drag to rotate and pinch to zoom. The orange ring marks a location. Control bodies, fasteners and harness routes are simplified. Colors are illustrative.
- Use the image to inspect the current printed instruction. The pin chart uses logical male mating-face order. Wire entry is shown from the other side. Follow the actual connector drawing, label pin 1 and verify every path with a meter.
- Bookmark a step or use **Copy step link**. **Report this test** opens the project form with the step attached. A public issue requires review and submission. Stop on a hazard. Never repeat an unsafe test for a photo.
- Download each offline HTML from **Parts & files**. Keep both HTML files alongside one another for offline switching. Each contains its own illustrations, 3MF downloads, parts and wiring extracts, PDF and 3D viewer. Reporting and external references use the internet.

## Updating the guides

Run commands from the site directory. The normal site build reads the published kit geometry and checks illustration fingerprints. For a changed kit, let the site build unpack the new files into dist. It stops at the bench stage if the checked-in sheets need regeneration. Install Playwright and Chrome separately for rendering and testing. PLAY may point to a local Playwright package.

1. Reconcile controls, station, pin assignments and measurements in guide.mjs against the chosen release. Keep old links working. Update the accepted step range in roadmap.js if the count changes.
2. Run `node bench/illustrations.mjs` followed by `node bench/manuals.mjs` and `node bench/paper.mjs`. The paper edition needs ReportLab 4 in the Python environment selected by PYTHON. The build uses the checked-in PDFs and Python’s standard library to assemble both ZIPs. Recheck full-size dimensions against the applicable CAD and release metadata when changing geometry. Inspect the JPEGs, the PDF pages and the printed step links before committing the updated art directory.
3. Run `npm run build`. Serve dist locally, then run `node tests/bench.cjs http://127.0.0.1:18797/` with the correct local port. Run `node tests/paper.cjs http://127.0.0.1:18797/` from a scratch folder using the absolute script path for the print and download checks. Run the roadmap and hardware regressions as well.

The viewer uses the Hardware B model, R3.7 support geometry, released face and tray meshes, optional SP-D6 print and the installed control records. Disconnected subassemblies may be isolated in the viewer for visibility. For HG-02 service, remove the loose loom from the path and lift A6 out first. Clear the ribs by lifting each D8 pair 4 mm before shifting it 12 mm toward center. Stop if the loom is fixed or any lead pulls tight. Verify tie length, housing support and head clearance on actual hardware. The guides do not change the print geometry, component specifications or board allocations.
