# SnapPanel quality review

[Check a design](https://robgrady.github.io/snappanel/quality/) · [Current kits](https://robgrady.github.io/snappanel/quality/Catalog.csv) · [A-10C II reference comparison](https://robgrady.github.io/snappanel/quality/Reference.csv) · [Release record](review.json)

This process covers the website, cockpit and standalone models, rig studies, kits, electrical designs, supplier suggestions, build guides, downloads, videos, screenshots, project documentation and release notes. Keep unfinished work local. Public GitHub branches and public pull requests are already visible.

## Builder workflow

Use the [builder standard and shared parts list](BUILD-STANDARD.md) before review. The [first short-bay trial](https://robgrady.github.io/snappanel/hardware/#short) uses a gauge, one strap and one bar. Preserve the four A-10C II design holds below. Separate installation restrictions apply to the 06 tray in 39 kits (modeled ties cross the VP-04 latch and pin 1 leads), LI1/LI2, E1/E2 and F27. Hold the mounting purchase for W2 HG-tacan and HU-tacan until the two wings and legacy pads are reconciled. See the [current restrictions](https://robgrady.github.io/snappanel/quality/).

## What a builder can rely on

| Status | Evidence required | Permitted use |
| --- | --- | --- |
| Internal draft | Named scope, sources, revision, owner and gaps | Local review |
| On hold | A known missing item, wrong revision or conflicting evidence | Identify an existing version. Pause the affected build and purchase recommendations |
| Reference reviewed | Independent source inventory, matched variant and seat, correct disposition for every control and output, visual comparison in both views | Evaluate appearance and coverage |
| Digital fit study | Reference review plus a complete checked kit for its stated route, release checks and documented adaptations | Trial print, unpowered only |
| Bench verified | Named hardware and rig, physical assembly, critical dimensions, travel, sight line, entry, removal and measured clearances | Reproduce the tested configuration only |
| Electrical verified | Board revision, terminal and polarity checks, isolation, load and power evidence, full switch travel, light and display tests | Reproduce the measured electrical configuration |
| DCS verified | Simulator version, aircraft, station, host profile, action and indication per control, release and reconnect results | Use that simulator configuration |

The pre-existing B1/B2 collection has digital file checks. It has **no blanket reference, bench, electrical or simulator approval**. Counts include alternatives and shared designs. Review pending is a backlog status. An on-hold notice takes precedence over older PDFs, ZIPs, pilot packs and screenshots.

## Before a model or kit leaves the workshop

1. Build an expected inventory from independent evidence first. Identify the correct aircraft block, seat, hardware revision, source page or photo, functions, indications, inactive positions and rights or credits. Compare the proposed list to the source in both directions. Check function, action and shape even if the total count matches. An unimplemented simulator action still has a physical position.
2. Check each control in its real grouping. Compare labels, dimensions in mm, contours, switch travel, hands, dials, indicators, holes and connectors against references. Show adaptations and extra bays. Compare the same revision in the assembled rig and expanded viewer. Check sight lines, hand clearance, HOTAS, cable bends and entry for each claimed rig.
3. Reconcile each item to Print, Buy, Cut and Assemble. Check STL solids, scale, quantities, print bed positions, slicing and supports. Open a clean copy of the kit. Match BOMs, guides, templates and printed legends. Confirm every route and alternative separately. Inspect representative rendered pages and small screens for overflows or clipped units.
4. Trace both throws, returns, encoder channels, push contacts, analog reference and wiper, lamps, backlight and data. Use the SP24-A and keyed WAGO service interface for DIY contacts. Verify port and board capacities. Independently check the display or movement, power and driver choices. Track spares and unsupported functions explicitly. A supplier option needs a source, setup limits, mounting caveats and a date checked.
5. Stop on missing parts, undocumented substitutions, swapped contacts, broken resources, conflicting revisions or unsupported claims. State what is affected. Record a reproducible failure, owner, correction and retest with the same input. Keep the last known version traceable. Never transfer a pass between variants or hardware revisions without evidence.

For prose, images and site changes, verify claims, credit, licensing, units, dates, working links, audience and public suitability. Check desktop and mobile rendering as applicable. Inspect actual PDFs, workbook ranges, downloads and media. Confirm archive and current routes are clear. Mark a step inapplicable with a reason in the review. A successful build cannot validate a cockpit, prose, a photograph or a supplier claim.

## Current control holds

The [Eagle Dynamics A-10C II manual](https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-warthog_2_flight_manual_en/) shows the MFCD, CDU and UFC in figures 82, 134 and 205. Cross-check the later radio positions against the [ARC-210 supplement, page 9](https://forum.dcs.world/applications/core/interface/file/attachment.php?id=325310&key=c91d66f4e446c1c3c9fb7839e4f0f532#page=9). The [independent list](a10cii-controls.json) records identifiers and actuator types from the [DCS-Skunkworks A-10C module at 23d07a4](https://github.com/DCS-Skunkworks/dcs-bios/blob/23d07a46764a5ec481c17eb3238414c4d342dfe4/Scripts/DCS-BIOS/lib/modules/aircraft_modules/A-10C.lua). It excludes telemetry and output lines. An identifier alone does not establish support in a specific DCS build.

| B2 item | Expected positions | B2 positions | Open issues |
| --- | ---: | ---: | --- |
| HG-X1 and HG-X5 | 26 each | 20 each | Each lacks ADJ, CON, DSP, BRT, SYM and the three-position selector |
| HG-A3 | 30 | 24 | Six radio keys missing. Verify the travel of the five retained three-position switches and applicability of the radio functions |
| HG-A4 | 63 | 58 | Missing brightness, scroll, data and two blanks. Replace the single PG pushbutton with a two-way rocker |

The 145-position comparison flags 23 missing positions and one wrong actuator. These figures describe physical coverage. They do not count independent working simulator actions. The [community WINCTRL bridge](https://github.com/landre-cerp/WCtrlDcsBiosBridge/wiki/A-10C) is a separate commercial CDU route to evaluate. Use the device's own interface. Verify direct and forwarded bindings separately to prevent duplicate inputs. No mounting or electrical compatibility is established.

## Parallel digital reviews

The [four unpowered B3 trials](../site/hog/) restore the omitted positions and CDU PG rocker. The register retains the earlier kits and holds. The [H2C checks](../site/hog/H2C.md) cover the separate HG-Q exercise and 17 plates. Record physical measurements separately. No live electronics, donor, cockpit fit or DCS evidence has been accepted.

The [E3 lift study](../site/entry3/) carries the trays and bars on redesigned MTS and SimFab frames. Its clearance results apply to the indicated boxes and motion order. Keep fabrication and occupied use on hold.

## Release procedure

1. Work locally. Review the staged changes and run `python3 -B -m unittest discover -s tools`. In `site/`, run `npm ci --ignore-scripts --no-audit --no-fund` and `npm run build`. This builds the register. From the repository root, run `python3 -B tools/review.py --remote` to check published B1/B2 digests. Add `--kits /path/to/B1 /path/to/B2` to inspect the current release archives against the site. For a new release, inspect the proposed files locally first, keep uploads in draft and verify the actual asset digests before making the release public. Extend the parser and tests when adding a release format.
2. Review the changed pages in a browser, inspect both positive and failure cases, verify references and record the results. The [review record](review.json) must describe exactly what is being published, who checked it, any limits and how to recover. A correction notice can ship with a design still on hold. Check for personal data and preserve contributor credits. For a revised module, attach the independent control comparison and evidence for the claimed level. Do not simply refresh the fingerprint.
3. Stage the intended files. Run `python3 -B tools/release_gate.py --staged --fingerprint`, enter the result in the review record after checking the evidence, stage that file, then run `python3 -B tools/release_gate.py --staged` and `git diff --cached --check`. The fingerprint covers tracked paths, modes and contents apart from the record itself and the separately validated scheduled memory handoff. It detects stale reviews. It does not authenticate reviewers or judge the evidence.
4. Commit and push the reviewed revision. The optional [pre-push hook](../tools/pre-push) runs locally when installed as the executable .git/hooks/pre-push in a checkout with no existing hook. Main pushes run checks. PRs run tests and a site build. Neither publishes Pages. After CI passes, run **SnapPanel quality and Pages** manually on main with the full reviewed commit ID. The dispatch rechecks the revision, build and release hashes. Only a passing dispatch can deploy in this workflow.
5. Test the live page, downloads and feedback route. Record the URL and commit. If a release fails, retain the previous site, correct the problem and repeat review. If a defect has shipped, warn builders on the affected paths, publish a reviewed correction or revert, and link the retest.

The workflow governs Pages. A person with repository write access can still publish source or a GitHub Release directly. Local hooks are per checkout. The [feedback form](https://robgrady.github.io/snappanel/roadmap/#test) is for observed results. Include variant, seat, version, host, expected and observed action, dimensions and evidence.
