# SnapPanel review site

[Build picker](picker/) · [Aircraft library](https://robgrady.github.io/snappanel/aircraft/) · [Hardware B workshop](https://robgrady.github.io/snappanel/hardware/) · [Fit guide](https://robgrady.github.io/snappanel/hardware/Fit-guide.pdf) · [A-10C II wiring view](https://robgrady.github.io/snappanel/?rig=mts&aircraft=kitHG#view=wire)

Test the 6.9 mm printed wings with the new stud gauge. The SP12-Tray holds up to two digital pairs and one analog pair under a 12-row side panel. Single-pair bays retain the original tray. Confirm fit and retention on actual hardware before use.

[Open the cockpit](https://robgrady.github.io/snappanel/) or [inspect the station map](https://robgrady.github.io/snappanel/stations.html). Select **Copy view link** to share a camera position and console configuration. **Give feedback** attaches a link to the reviewer's view. The draft stays in the open tab until the reviewer chooses GitHub or an email app. The reviewer finishes submission there.

## Aircraft library

The Aircraft menu and [aircraft library](https://robgrady.github.io/snappanel/aircraft/) use `aircraft/fleet.mjs`. Each entry has a stable link, for example [WSO clock](https://robgrady.github.io/snappanel/aircraft/#f4e/WS-09). The build indexes the released kits, replica studies, cockpit assemblies and starter layouts. It checks local file paths and reads existing schedules into per-panel CSVs. Shared panel codes have collection-specific links. Starter bays are labeled separately from printable parts.

Run `node tests/aircraft-hub.cjs http://127.0.0.1:18765/` against a local build with Chrome and Playwright. Set `SWEEP=1` to check every preview.

## Pilot workshop

[Open the pilot library](https://robgrady.github.io/snappanel/pilot/). Use kitPH, kitBU, kitHU or kitHG in the aircraft query to install all 16 side modules and the corresponding bridge. Front layout options include interchangeable panels. The fixed G1 sight needs independent support. The generated faces remain illustrative. Use the separate front wiring file for additional input blocks.

The Python site step unpacks the four archives from prototypes/R3.7/Pilot. The side meshes are packed from the STL files and fetched only when selected. The ten front faces use dimensioned SVG previews with control proxies. Test with `node tests/pilot.cjs http://localhost:8000/` using Chrome and Playwright.

## Printable aircraft controls

[Print library](https://robgrady.github.io/snappanel/modules/) · [Module source](../prototypes/R3.7/Modules/)

Use `?rig=mts&aircraft=p16#view=arrange` to start with the five Viper faces. Other print set IDs are `p4e`, `p4n` and `p14`. Use `rig=simfab` for the other cockpit. Legacy starter IDs and saved views remain separate. Use `modules/#VP-04` for a specific part. The rail positions use the same codes as the regular planner.

The site packs the STL face meshes, adds approximate switch hardware, copies the master download and builds three aircraft ZIPs with Python's standard library. Regenerate the master download and records from the module sources when you change geometry or assignments. Run `node tests/printed.cjs http://localhost:8000/` to test the gallery, each starter, moves, CSV and station map.

## Integrated view

The main page uses the integrated R3.7 cockpit with the [draft 0.2 panel interface](../prototypes/R3.7/Interface/). It starts on MTS, with both inner and outer rows connected. **Play right entry** moves the right console with its stick and armrest. **Check MTS fit** opens a static comparison with the factory mounts, desk and monitor. **Right HOTAS detail** shows the rear attachment conflicts. Returning to Overview keeps the equipment settings and clears the overlay. The motion view represents the base frame alone.

After a build, run `node tests/integrated.cjs http://localhost:8000/` with Playwright and Chrome. The equipment and aircraft tests cover saved setups and sharing. The motion clip and fit illustrations in `media/` use the integrated model.

## Panel interchange

Open [the illustrated standard](https://robgrady.github.io/snappanel/interface.html) and switch hosts. The panel and connector pair stay in place. The live planner and station map use the same profile and fit rules from `prototypes/R3.7/Interface/`. The build uses `wiring.mjs` to adapt the original wiring meshes for the live viewer. It preserves the original standalone snapshots.

Run `node tests/standard.cjs http://localhost:8000/` against the built site with Playwright and Chrome. It checks the host selector, common plug inventory, desk subset, side swaps, row mismatches, catalog reservations, station map and CSV export.

Run `node tests/ports.cjs http://localhost:8000/` for the solderless port selector, component counts, contact order, CSV, station map, desk cameras, independent spacing, module swaps and saved setup checks. The added ports travel with the module ID in `io`. The selected carriers and offsets travel in the view fragment. The desktop HTML, CSS and behavior come from the desk files in this folder. The STEP models and geometry are built together by `prototypes/R3.7/Desk/desk.py`.

## Archive

Explicit links with `#view=direct` or `#view=retrofit` open `studies.html` with the original query and hash. This page holds the separate lift hardware and controls. Its downloads and the R3.9 printed gauge remain available for reference. The archived mount studies use different parts from the main assembly. Run tests/direct.cjs, tests/lift.cjs and tests/bracket.cjs against the same server to check the old links.

## Run locally

Use a recent Node.js LTS with npm and Python 3. Set PYTHON if your interpreter has a different name from python3. From this directory, run the following commands and open [the local preview](http://localhost:8000/).

```sh
npm ci --ignore-scripts
npm run build
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

The build reuses the exported geometry and editable viewer in `prototypes/R3.7`. It verifies that the station data matches the exported cockpit before publishing. Regenerate the cockpit export after changing station definitions or CAD. Update the separate station map when the layout changes.

## Publish

The [Pages workflow](../.github/workflows/pages.yml) publishes only the built site on changes to this directory, any R3.7 through R3.9 prototype or the workflow on `main`. For a manual rebuild use **Actions → Publish SnapPanel review → Run workflow** with `main`. The feedback destinations are in `review.js`. There is no server-side collection or automatic issue submission.

To check a deployment, use a signed-out browser. Try the Entry view, adjust the lift, change the light color, then reopen a copied link in a new tab. Check that the view matches. Open **Give feedback** on the cockpit and on the station map. Confirm the draft includes the expected view. A WebGL 2 failure should leave the station map, guide and feedback available.

Use `?rig=simfab`, `?rig=mts` or `?rig=desk`. Add `#view=mount` for the support detail or `#view=wago` for RI1. Copied URLs retain the host, the camera and relevant sliders. Each side of the desk mounts independently. Try `?rig=desk#view=pilot&pods=LR&pos=344,344`. Change pods to L or R to view one side. `parts.html` shows the BOM without Excel.

The Front Panel source lives under `prototypes/R3.7/Front-Panel/`. Add functions in `modules/<slug>/module.json`, reuse entries from `references.json`, then run `python3 catalog.py` there. The builder emits the module briefs, lookup tables, catalog and the option list for Arrange. The station map also embeds those options. The standard upper instrument layout is glass. Each saved side profile stores the destination assignments, host, thickness and instrument layout in the local browser. Shared links omit the saved profile name.

Review the right-side lighting example with `?rig=mts#view=arrange&lights=right`. Confirm LO4, LO5, RO4 and RO5 keep the same WAGO pair and use the destination input board. For a catalog module, confirm the placement note is visible. The front reference stays unchanged when reserving a side position.

## Equipment and starter checks

Run the built site on port 18767, or pass its root URL including a trailing slash to each test script. The scripts require Playwright and Chrome locally. They use an isolated browser profile. They do not submit feedback.

    node tests/aircraft.cjs http://127.0.0.1:18767/
    node tests/equipment.cjs http://127.0.0.1:18767/

The My MTS URL carries left and right mount flags, the desk choice, monitor and optional screen, followed by the two crossarm stations and desk offset in millimeters. The example query is `?rig=mts&gear=11u10#view=equipment`. Use `n`, `u`, `s`, or `b` for none, unsure, standard, or Big Desk. Use `aircraft=f14`, `aircraft=f16` or `aircraft=fa18` to select a starter. Named setups stay on the local browser.

## Roadmap and build reports

The [public roadmap](https://robgrady.github.io/snappanel/roadmap/) and [GitHub document](../ROADMAP.md) use the same entries in roadmap-data.mjs. Run `node roadmap-build.mjs --write` after editing features. The site build checks that the document matches, every reference exists and dependencies precede the features that need them. Keep feature IDs stable.

The report form creates a reviewable issue or private email draft. See [the review protocol](../FEEDBACK.md). From site, run `node tests/reports.mjs` for the parser and `node tests/roadmap.cjs http://127.0.0.1:8000/` for local browser checks with Playwright and Chrome. The checks keep synthetic reports local.
