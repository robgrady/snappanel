# SnapPanel review site

[Open the cockpit](https://robgrady.github.io/snappanel/) or [inspect the station map](https://robgrady.github.io/snappanel/stations.html). Select **Copy view link** to share a camera position and console configuration. **Give feedback** attaches a link to the reviewer's view. The draft stays in the open tab until the reviewer chooses GitHub or an email app. The reviewer finishes submission there.

## Run locally

Use a recent Node.js LTS with npm. From this directory, run the following commands and open [the local preview](http://localhost:8000/).

```sh
npm ci --ignore-scripts
npm run build
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

The build reuses the exported geometry and editable viewer in `prototypes/R3.7`. It verifies that the station data matches the exported cockpit before publishing. Regenerate the cockpit export after changing station definitions or CAD. Update the separate station map when the layout changes.

## Publish

The [Pages workflow](../.github/workflows/pages.yml) publishes only the built site on changes to this directory, the R3.7 prototype or the workflow on `main`. For a manual rebuild use **Actions → Publish SnapPanel review → Run workflow** with `main`. The feedback destinations are in `review.js`. There is no server-side collection or automatic issue submission.

To check a deployment, use a signed-out browser. Try the Entry view, adjust the lift, change the light color, then reopen a copied link in a new tab. Check that the view matches. Open **Give feedback** on the cockpit and on the station map. Confirm the draft includes the expected view. A WebGL 2 failure should leave the station map, guide and feedback available.

Use `?rig=simfab`, `?rig=mts` or `?rig=desk`. Add `#view=mount` for the support detail or `#view=wago` for RI1. Copied URLs retain the host, the camera and relevant sliders. The desk uses fixed pods. `parts.html` shows the BOM without Excel.

The Front Panel source lives under `prototypes/R3.7/Front-Panel/`. Add functions in `modules/<slug>/module.json`, reuse entries from `references.json`, then run `python3 catalog.py` there. The builder emits the module briefs, lookup tables, catalog and the option list for Arrange. The station map also embeds those options. The standard upper instrument layout is glass. Each saved side profile stores the destination assignments, host, thickness and instrument layout in the local browser. Shared links omit the saved profile name.

Review the right-side lighting example with `?rig=mts#view=arrange&lights=right`. Confirm RO4 and RO5 are on WAGO, and LO4 and LO5 are on Phoenix. For a catalog module, confirm the placement note is visible. The front reference stays unchanged when reserving a side position.
