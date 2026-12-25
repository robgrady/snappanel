# SnapPanel review site

[Open the cockpit](https://robgrady.github.io/snappanel/) or [inspect the station map](https://robgrady.github.io/snappanel/stations.html). Select **Copy view link** to share a camera position and console configuration. **Give feedback** attaches a link to the reviewer's view. The draft stays in the open tab until the reviewer chooses GitHub or an email app. The reviewer finishes submission there.

## R3.9 direct mounts

Full rigs default to [Direct mount](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=direct). Select Frame, Rig joint or Front mounts for the fixed hardware. Links retain the split view and controller removal settings. The previous platform view remains available under Lift retrofit. R3.9 adds its own direct.json inventory to shared R3.7 equipment and R3.8 carrier geometry. The new adapter inventory excludes the old platform, legs and SimFab proxies when rendered. See [model documentation](../prototypes/R3.9/).

After building, run `node tests/direct.cjs http://localhost:8000/` for the direct-mount review and the other browser checks below. The build checks parts descriptions for common missing units and excess decimal places. Apply the same convention to new drawings and guide text.

## R3.8 retrofit

Open Lift retrofit from Direct mount. Use [an equipped MTS](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=retrofit&lift=0,90) or [SimFab](https://robgrady.github.io/snappanel/?rig=simfab#view=retrofit&lift=90,0). The R3.7 assembly is still available at #view=all. The retrofit consumes the same aircraft plan, gear and station data. It adds the [R3.8 CAD inventory](../prototypes/R3.8/Source/) plus lift.html, lift.css and lift.js. Its unknown-desk option reserves the larger outline.

After building and serving dist, run `node tests/lift.cjs http://localhost:8000/` with Playwright and Chrome. This checks both rigs, independent lift, the equipment editor, camera and removal views, feedback draft, shared links and mobile width. Run tests/equipment.cjs and tests/aircraft.cjs against the same URL for regression coverage.

## Run locally

Use a recent Node.js LTS with npm. From this directory, run the following commands and open [the local preview](http://localhost:8000/).

```sh
npm ci --ignore-scripts
npm run build
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

The build reuses the exported geometry and editable viewer in `prototypes/R3.7`. It verifies that the station data matches the exported cockpit before publishing. Regenerate the cockpit export after changing station definitions or CAD. Update the separate station map when the layout changes.

## Publish

The [Pages workflow](../.github/workflows/pages.yml) publishes only the built site on changes to this directory, any R3.7 through R3.9 prototype or the workflow on `main`. For a manual rebuild use **Actions → Publish SnapPanel review → Run workflow** with `main`. The feedback destinations are in `review.js`. There is no server-side collection or automatic issue submission.

To check a deployment, use a signed-out browser. Try the Entry view, adjust the lift, change the light color, then reopen a copied link in a new tab. Check that the view matches. Open **Give feedback** on the cockpit and on the station map. Confirm the draft includes the expected view. A WebGL 2 failure should leave the station map, guide and feedback available.

Use `?rig=simfab`, `?rig=mts` or `?rig=desk`. Add `#view=mount` for the support detail or `#view=wago` for RI1. Copied URLs retain the host, the camera and relevant sliders. The desk uses fixed pods. `parts.html` shows the BOM without Excel.

The Front Panel source lives under `prototypes/R3.7/Front-Panel/`. Add functions in `modules/<slug>/module.json`, reuse entries from `references.json`, then run `python3 catalog.py` there. The builder emits the module briefs, lookup tables, catalog and the option list for Arrange. The station map also embeds those options. The standard upper instrument layout is glass. Each saved side profile stores the destination assignments, host, thickness and instrument layout in the local browser. Shared links omit the saved profile name.

Review the right-side lighting example with `?rig=mts#view=arrange&lights=right`. Confirm RO4 and RO5 are on WAGO, and LO4 and LO5 are on Phoenix. For a catalog module, confirm the placement note is visible. The front reference stays unchanged when reserving a side position.

## Equipment and starter checks

Run the built site on port 18767, or pass its root URL including a trailing slash to each test script. The scripts require Playwright and Chrome locally. They use an isolated browser profile. They do not submit feedback.

    node tests/aircraft.cjs http://127.0.0.1:18767/
    node tests/equipment.cjs http://127.0.0.1:18767/

The My MTS URL carries left and right mount flags, the desk choice, monitor and optional screen, followed by the two crossarm stations and desk offset in millimeters. The example query is `?rig=mts&gear=11u10#view=equipment`. Use `n`, `u`, `s`, or `b` for none, unsure, standard, or Big Desk. Use `aircraft=f14`, `aircraft=f16` or `aircraft=fa18` to select a starter. Named setups stay on the local browser.
