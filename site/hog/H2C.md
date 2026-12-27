# H2C digital slice review

Bambu Studio **02.09.02.65** generated extrusion paths for all 17 A-10C II B3 plates and five first-fit STLs. The [slice results](H2C-slices.csv) identify the exact geometry. Print each plate once or use the individual STL quantities. The five sample prints are a separate exercise.

**Review before printing.** All selected files returned success and empty plate warnings. On every run the local parser logged invalid tool commands T1001, T65535 and T65279 from the bundled H2C start and end sequences. These remain unresolved. Only the geometry and sliced paths were checked. No printer was contacted and no machine instructions are supplied. Use the current H2C profile in your own Studio, select your installed nozzle, filament and actual plate, then re-slice and inspect Preview. Resolve any machine or tool warning before printing. Fit, adhesion, strength, supports, label readability and motion still need physical checks.

## Reproduce the comparison

Use **Bambu Lab H2C 0.4 nozzle**, **0.20mm Standard @BBL H2C** and **Generic PLA @BBL H2C 0.4 nozzle**. The command line selected Cool Plate. These are test assumptions. The comparison used 0.2 mm first and regular layers, two walls, 15% sparse infill and automatic brim. Keep the supplied orientation and 100% scale. Preserve 3MF positions. Let Studio arrange each loose STL.

| Files | Wall generator | Support |
|---|---|---|
| B3 Top-8p5, all four modules | Arachne | Normal (auto), build plate only |
| Other B3 Top plates | Arachne | Off |
| B3 A4-Fit-1, Key-C01.stl, Rocker-C21.stl | Classic | Normal (auto), build plate only |
| All other reviewed files | Classic | Off |

Start with the loose samples. Inspect support under the cap shoulders and check the center stem after removal. For A4, inspect the slash key at the last two layers. Check a single legend and a single cap on the actual printer before committing to a full set.

## A-10C II estimates

| Module | Plates | Copies | PLA | Studio time |
|---|---:|---:|---:|---:|
| HG-A3 | 3 | 40 | 88 g | 3 h 38 min |
| HG-A4 | 4 | 84 | 190 g | 7 h 30 min |
| HG-X1 | 5 | 39 | 147 g | 5 h 23 min |
| HG-X5 | 5 | 39 | 147 g | 5 h 23 min |
| All B3 plates | 17 | 202 | 570 g | 21 h 55 min |

Individual module guides round up to the next gram. The combined estimate uses the original plate values. First-fit samples are separate. Real elapsed time and material can vary.

## Why the positions and settings changed

Eight original B3 plates reached outside the two nozzles’ common area. The revised plates center on X 175 mm and Y 160 mm. Five plates reported floating cantilevers without supports. Enabling normal supports on the original spacing caused toolpath conflicts on the A3 and A4 cap plates. All four Top-8p5 plates now use rows with 12 mm gaps. Classic walls also omitted the A4 Key-C30 raised slash. The Arachne pass restored that top feature. The hash in the CSV identifies exactly which revision was checked.

## What the script verifies

- Every reviewed copy had a closed, consistently wound solid, positive horizontal contact area at Z 0 mm and model extrusion at Z 0.2 mm.
- Every selected object produced model paths. Comparing sorted object heights to the mesh gave a maximum discrepancy of 0.1 mm. Each of the 533 separate horizontal top regions on the 12 B3 Top plates had a positive extrusion endpoint within 0.1 mm. This proximity check cannot establish stroke quality.
- The common area derived from the installed extruder profiles is X 25–325 mm and Y 0–320 mm. Positive layer extrusion centerlines, including support and circular arcs, remained at least 14.8 mm inside this area on B3. The CSV lists X minimum, Y minimum, X maximum and Y maximum in that order. Margins exclude line width, machine startup, travel, toolhead clearance and clips. Loose STL placement is checked after arrangement.
- A second local slice reproduced the selected settings, model counts and absence of plate warnings. Fine changes in move counts and estimated seconds can occur between runs.

### Retest an edited part

Run the companion h2c_check.py on macOS with BambuStudio installed and Python 3.11 or later with numpy, trimesh, lxml and Shapely 2. Keep the filenames for automatic settings. For renamed parts, specify the options in the second example. Choose a new output file on each run.

```sh
python3 h2c_check.py --out check.csv HG-Q.stl
python3 h2c_check.py --walls arachne --support on --out check.json revised-caps.3mf
```

The runner creates a temporary local slicer folder per file and keeps only the requested report. Use h2c_layout.py only when converting original B3 plates centered at X 128 mm and Y 128 mm. Applying the translation to an already converted plate would move parts off center.
