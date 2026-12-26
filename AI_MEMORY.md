# SnapPanel project memory

**26 December 2026** · [Design baseline 51f9bdb](https://github.com/robgrady/snappanel/commit/51f9bdb469d74874e18026bfef712dc9a9667dda) · Integrated R3.7 · Interface draft 0.2 · Hardware B

[Open the cockpit](https://robgrady.github.io/snappanel/) · [Browse by aircraft](https://robgrady.github.io/snappanel/aircraft/) · [Compare pilot kits](https://robgrady.github.io/snappanel/pilot/) · [Inspect the wings and tray](https://robgrady.github.io/snappanel/hardware/) · [Read the interface](https://robgrady.github.io/snappanel/interface.html)

Rob and Brian are designing an open standard that lets a simulator builder move a panel, its controls and its plugs between matching bays on different rigs without rebuilding it.

## Shared project memory

- Active design — Use integrated R3.7 with interface draft 0.2 and Hardware B. R3.8 and R3.9 are separate lift studies. Keep each side continuous and the front bridge fixed.
- Entry study — E2 moves the base rails under the seat and keeps the E1 deck lift and HOTAS swing. The floor test clears the modeled approach on both sides. Both rigs require replacement supports. Check stability, interlocks, seat height and personal fit.
- Interchange — The panel, wings and keyed plug travel together. MTS, SimFab and desk rigs supply their own mounts and harnesses. The user chooses the side and can save a personal layout.
- Aircraft fidelity — Preserve each variant and crew position on every side and front panel. Keep real groupings, allow multiple bays and adapt the support. Check reach, sight lines, HOTAS travel and entry. Use the Aircraft menu to find a panel by variant, seat and collection. Keep compact kits, replica studies and layout bays distinct. Repeated panel IDs can have different wiring. For the F-14B(U) pilot VDI use the unpowered D1 fit kit and its own template. The W2 hole pattern is incompatible.
- Console planner — Plan either side and save a PDF with the rail map, inventory and seated fit checks. The 81 face patterns and shared pad are provisional. The 328 slices do not establish installed fit. The monitor planner places fixed FP 0.1 modules around an estimated or measured flat case. My MTS can preview it. Key contributor Stewmanji proposed the 27-inch surround. F27-A uses a separate 4040 frame with alternate cuts. All 13 print designs sliced. Support the screen independently. Check the desk, MTS or SimFab attachment, travel and cables before use.
- Replica workshop — Require Print, Buy, Cut and Assemble for every module. Keep dials and grips printable, list stock parts separately and preserve soldered PCB maps, wiring, BOMs, illustrated steps and tests. B1 covers 135 Phantom and 89 Tomcat designs. B1 groups 6757 pieces on 452 sliced plates. B2 adds 140 entries for the A-10C II, F-100D, F-16C, F/A-18C and F-4N ACLS, including 52 starter adaptations. With two replacement PTID kits, B2 has 1954 pieces on 424 sliced plates. W2 remains a separate reference. Verify donor fit, power, egress and DCS before upgrading status.
- Phantom deck — PH-01 pilot and PH-02 WSO support DSCG and provisional DMAS. PH-03 joins two E2 frames at 1850 mm MTS or 1400 mm SimFab pitch. Check the 115 mm MTS screen rise, 5 mm reticle margin and egress. Keep P05 separate. R4 adds print kits, four M3 fixings and WAGO tails to the 135 R3 assemblies. Use B1 trial quantities, BOMs and guides. Keep the R4 mounting drawings in Reference. Use the Waltham study for FP-30 and WS-09. The 44 mm side shield gap needs a remote board. All 1189 distinct STLs sliced. Fit, authenticity, electrical and DCS checks remain open.
- Phantom workshop — The DSCG pilot edition includes 48 draft kits, 23 side and 25 forward or vertical. The sample layout uses 17. Keep Des’s raised gauge carrier separate from the shallow altimeter mask. Verify physical fit, electrical loads and DCS support.
- Pilot kits — F-4E has 39 designs, F-14B(U) has 36, F-100D has 32 and A-10C II has 47. Each starter fits 26 positions. F-16C has a five-panel set. The detailed B(U) pilot uses D1 VDI above H1 HSD. The B uses analog VDI. Include both RIO seats, with round TID on B and PTID on B(U). The 89 distinct Tomcat designs are unpowered fit studies. For the B(U) RIO use B2 for all 20 PTID keys and the three auxiliary buttons. Use the separate PTID-1, PTID-2 and AUX-1 logical banks. Browser input checks do not verify actual wiring or DCS actions. Keep the static compact BU-X3 card and its files distinct.
- A-10C II — Hold both B2 MFCDs, the UFC and CDU for missing positions and the incorrect CDU page actuator. Do not print or order from those four kits. The 21 alternatives include the UFC at X3 and CDU at X5. Keeping the displaced instruments requires extra supports.
- Hardware — Printed wing trials use a 6.9 mm bore. Keep the original tray for D8-A alone. One SP12-Tray can hold D8-A, D8-B and A6 in a 12-row side bay.
- Module PCB — Use the same passive SP24-A solder board inside wired panels. Secure the control leads and plug tails separately. Keep keyed WAGO 231 service plugs and the existing rig controller. Repeat the board for large panels. Check fit and fatigue before release.
- PCB carrier — SP24-C1 uses the forward wing screws on VP-04 and HG-02. The seated CAD and four slices support a dummy board trial. Check the 1 mm head gap, wire bends and service access on real hardware.
- Verification — Review all content before pushing. Use independent sources, compare actual files, record evidence and publish Pages only for a reviewed main revision. Of 364 current B1 and B2 kits, four A-10C II designs are on hold and 360 await independent reference review. The 450 pilot and 44 Hardware B slice checks leave bench fit, latch motion, retention, electrical operation, rig loads and DCS behavior open.
- Next test — Measure one stud and printed wing pair, then compare VP-04 with HG-02 TACAN at RO5. Check all three connector pairs, latch access and wiring clearance before power.
- Roadmap — Prove panel fit, WAGO service access, input transfer and equipped MTS clearances first. Collect hands-on results separately by host, revision and stage. Link fixes to retests before changing compatibility claims.
- Build guides — Start with the 44-step VP-04 autopilot or the 83-step HG-02 TACAN. Both cover unpowered bench assembly and service. Use Print for the paper guide, individual steps and separate STL and 3MF packs. Link test reports to steps.
- Front panel — RW-01 uses the 67 mm PH-X4 opening or the C03-F3 plate. It takes a paper target. Four new parts passed 16 slicer checks. The OpenPhantom gauges clash at the original PH-X2 centers. Bench and DCS tests remain open.
- Raised instruments — PH-X2B is an optional replacement for PH-X2. Des’s altimeter and VVI sit above the unchanged beam. The new face adds 12 mm at the top. The clamps and physical fit still need bench validation.
- Phantom credits — Lead with the dedicated OpenPhantom team working toward fully functional F-4 Phantom simulator cockpits for home builders. Credit Biggus for pilot panels and X27 board files and Des for gauge models and the suggestion to use soldered boards in SnapPanel. Review source revision 1e88154 separately for the two gauges, three pilot panels and four PCB packages. The WSO mappings, missing VVI font and loose gear positions need verification.

## Start a new session

> Read this handoff and the relevant source files on the current branch. Compare the work since the design baseline with the latest request. Preserve the agreed interfaces, name any conflicts and distinguish what was modeled, sliced, physically tested and flown in DCS. Continue from the first unresolved check relevant to the request.

In a checkout, start with `git status -sb`, `git log -5 --oneline` and `git diff --stat 51f9bdb..HEAD` when that history is available. Check local edits before regenerating files. If you only have a browser, use [this document on main](https://github.com/robgrady/snappanel/blob/main/AI_MEMORY.md) and the linked project files. A newer explicit project decision can supersede this snapshot. A reference document or archived prototype alone cannot.

## Decisions to preserve

See [publication QA](quality/) and the [evidence register](https://robgrady.github.io/snappanel/quality/) before changing published content.

- **Keep the cockpit visually continuous.** Each full-length console should be removable and lift as one assembly for entry. The fixed front bridge stays aligned. The separate lift sections looked disconnected and bulky. [R3.7](prototypes/R3.7/) remains active by design. R3.8, R3.9 and the R3.9 right-bracket gauge are [archived studies](https://github.com/robgrady/snappanel/commit/99bd2f06d0c4bdb26c73b56d724cfe9dc2c6fd3c). A higher revision number does not make one the current build.
- **Keep the panel portable.** The face, wings, controls, pigtail and coded plug go together. Each host supplies its brackets, retention, harness support, controller allocation and bindings. Users choose either side, swap matching sizes and save a personal layout. Treat a size mismatch or a catalog reservation as a design request. Export the revised wiring after a move.
- **Design around the seated pilot.** Keep hinges discreet, the Thrustmaster Warthog throttle flush on the left and the right side available for an F-16-style stick. Allow a center stick and optional left auxiliary grip. Preserve the option for a second outboard row. The [desk carriers](prototypes/R3.7/Desk/) face the pilot and work independently on the left and right.
- **Keep the front separate.** [Front Panel FP 0.1](prototypes/R3.7/Front-Panel/) owns the bridge and instrument bays. The glass layout places the UFC between two pairs of displays. Group references by function such as MFD, RWR or round instrument, then by product or community implementation. A product reference still needs measured backing and fit evidence.
- **Work collaboratively.** Incorporate Brian's contributions in the common design. Use a pilot's-eye or assembled view to judge alignment. Share a reproducible Pages view with **Copy view link** and use **Give feedback** for review. Show units on every workshop dimension, including thickness. Use whole millimeters or one decimal where practical. Preserve exact CAD values and connector part numbers.

## Find the correct design

| Question | Start here |
| --- | --- |
| What fits and what plugs into it? | [Interface profile](prototypes/R3.7/Interface/profile.json), [pin conventions](prototypes/R3.7/Interface/) and [reference geometry](prototypes/R3.7/Source/geometry.py) |
| Which wing or tray should I print? | [Hardware B source](prototypes/R3.7/Hardware/), [fit guide](https://robgrady.github.io/snappanel/hardware/Fit-guide.pdf) and [clearance records](https://robgrady.github.io/snappanel/hardware/Clearance.csv) |
| Which files belong to one pilot station? | [Pilot packs and generators](prototypes/R3.7/Pilot/). Inside each ZIP, use `Manifest.csv` for fitted versus alternate parts, `Shopping.csv` for the starter, `Wiring.csv`, `Front-Wiring.csv` and `Channels.csv` for connections. |
| Where are the original five-panel sets? | [Modules](prototypes/R3.7/Modules/) contains 16 designs across the Phantom, Tomcat and Viper. Some identifiers recur in Pilot. Identify a part by collection, aircraft, ID and revision. |
| What generates the shared 3D view? | [Site build](site/build.mjs), [site guide](site/README.md), [tests](site/tests/) and [Pages workflow](.github/workflows/pages.yml). The standalone R3.7 viewer, guide and BOM retain older mixed Phoenix/WAGO wiring. Use the current interface and kit files for new panels. |

### Aircraft library · 26 December 2026

The [Aircraft menu](site/header.html) uses the [same eight variants](site/aircraft/fleet.mjs) as the [library](https://robgrady.github.io/snappanel/aircraft/). The [catalog](site/aircraft/build.mjs) lists 483 model and reference entries plus 78 starter bays for the F-14B, F-16C and F/A-18C. The Viper and Hornet each have 26 printable starter adaptations in B2. The single F-4N entry is the naval ACLS adaptation. The [Tomcat station selector](site/vdi/cockpit.js) distinguishes the analog F-14B pilot from the B(U) upgrade. Each variant has its own RIO view. The 561 catalog entries count shared modules under each applicable aircraft.

Use the collection-specific link, for example [pilot PH-01](https://robgrady.github.io/snappanel/aircraft/#f4e/pilot-PH-01) or [side kit PH-01](https://robgrady.github.io/snappanel/aircraft/#f4e/modules-PH-01). The [schedule exporter](site/aircraft/schedules.py) separates parts and wiring by collection and preserves the W2 physical and screen options. The [library checks](site/tests/aircraft-hub.cjs) cover 561 entries, including 101 for F-14B and 106 for F-14B(U). The [Pages deployment](https://github.com/robgrady/snappanel/actions/runs/51886583799) published the [instrument workshop](site/flight/README.md) and updated the cockpit views. Existing hardware and DCS verification limits still apply.

### Aircraft coverage at this baseline

Each pilot starter occupies 26 positions, with 16 side panels, five upper instruments, four lower controls and one separately supported G1 sight. The totals below include alternatives that share a bay.

| Pilot kit | Planner ID | Designs | In starter | Swaps |
| --- | --- | ---: | ---: | ---: |
| [F-4E](https://robgrady.github.io/snappanel/pilot/#PH) | `kitPH` | 39 | 26 | 13 |
| [F-14B(U)](https://robgrady.github.io/snappanel/pilot/#BU) | `kitBU` | 36 | 26 | 10 |
| [F-100D](https://robgrady.github.io/snappanel/pilot/#HU) | `kitHU` | 32 | 26 | 6 |
| [A-10C II](https://robgrady.github.io/snappanel/pilot/#HG) | `kitHG` | 47 | 26 | 21 |

**A-10C II hold · 26 December 2026.** Use HG-X1, HG-X5, HG-A3 and HG-A4 for comparison only. The [145-position reference check](https://robgrady.github.io/snappanel/quality/Reference.csv) found 23 missing positions and one incorrect actuator. Each MFCD lacks five rockers and a selector. The UFC lacks six radio positions. The CDU lacks three rockers and two blanks, and PG needs a two-way rocker. Verify inactive positions and simulator functions separately. The [commercial CDU option](quality/#current-control-holds) still needs mounting, wiring and key mapping checks.

**Archived A-10C II layout.** [HG-A3 UFC](https://robgrady.github.io/snappanel/pilot/#HG-A3) takes X3 from the flight reference. [HG-A4 CDU](https://robgrady.github.io/snappanel/pilot/#HG-A4) takes X5 from the right MFCD. Keeping all four faces visible requires extra supports. The [starter manifest](https://robgrady.github.io/snappanel/pilot/HG/Manifest.csv) is the inventory to check before quoting a count.

[27-inch prototype](https://robgrady.github.io/snappanel/frame/) · [Monitor planner](https://robgrady.github.io/snappanel/screen/) · [Plan the rails](https://robgrady.github.io/snappanel/planner/) · [Review aircraft evidence](prototypes/R3.7/Pilot/Replica/) · [Front study](https://robgrady.github.io/snappanel/planner/#pdcp)

[B1 print sets](https://robgrady.github.io/snappanel/bench/) · [Module standard, release boundaries and reconstruction](site/b1/) · [Index and file hashes](site/b1/data/B1-index.csv). Use B1 for passive trial quantities except for the two B(U) RIO PTID kits replaced by B2. Re-slice locally. Report the exact part, hardware and measured fit. The 51 designs shared by both Tomcats count once. Pilot and RIO views, the Phantom pilot and WSO, the standalone P05 project and the OpenPhantom reference library retain their distinct scopes.

**B2 print sets · 26 December 2026.** The [published build](https://github.com/robgrady/snappanel/actions/runs/51959815260) uses [shared STL assemblies](site/b2/model.js) for the viewer and matching cockpit placements. The [B2 index](site/b2/data/B2-index.csv) adds 48 A-10C II, 33 F-100D, 32 F-16C, 26 F/A-18C and one F-4N ACLS entry. These counts include alternates and 52 simplified starter positions. The [B2 evidence](site/b2/) covers 1,954 pieces on 424 OrcaSlicer plates including two replacement PTID kits. Measure actual hardware, service clearance and egress before installation.

**F-14B(U) RIO · 26 December 2026.** Use only the [B2 patterns and wiring](https://github.com/robgrady/snappanel/releases/tag/build-b2) for the [PTID](https://robgrady.github.io/snappanel/bench/?trace=1#rio-ptid) and [auxiliary keypad](https://robgrady.github.io/snappanel/bench/?trace=1#rio-ptidaux). From the front, PB01–07 descend the right edge, PB08–13 run right to left and PB14–20 climb the left edge. PTID-1 assigns 20 keys through D8-A to D8-E. PTID-2 reserves 16 inputs for the upper controls. AUX-1 assigns three momentary keys on a separate board and plug. These are logical channels. Check the actual switch in the 8.2 mm trial bore. The browser CSV records input cycles only. Test continuity, powered behavior and seat-specific DCS bindings separately. Keep the F-14B round TID unchanged.

[Workshop W2](prototypes/R3.7/Pilot/Replica/Workshop/) starts with the F-14B(U). Use the [module guide and pad maps](https://robgrady.github.io/snappanel/workshop/) for the 81 replica designs. They use 105 SP24-A copies. Keep the host allocation separate from compact kits. Check the physical gauge linkage, screen case, supports and host software before claiming operation. Update the archive with the documented build whenever its inputs change.

The [F-4E pilot workshop](https://robgrady.github.io/snappanel/workshop/#PH-comm) includes 264 face features, 59 boards and 504 connected paths. Check the two image zones on the radio. Keep any unavailable simulator functions unassigned. The 192 Phantom slices are software checks only. See the [forward map](https://robgrady.github.io/snappanel/planner/#PH-director).

**F-14B(U) VDIG-R · 25 December 2026.** The [integrated cockpit](https://robgrady.github.io/snappanel/?rig=mts&aircraft=kitBU#view=front&detail=vdi), [VDI viewer](https://robgrady.github.io/snappanel/vdi/), aircraft library and planner share the [D1 geometry](site/vdi/). The old F-14B D1 deep link opens the B(U) upgrade preview. The [VDI BOM](site/vdi/VDI-D1-BOM.xlsx) covers one unpowered instrument. H1 now replaces the earlier cropped HSD. The fascia and extension supports are concepts. The 206 × 157 mm trial envelope remains provisional. Use the [D1 template](site/vdi/Template.pdf) and four M3 bench points. Keep the W2 pattern and compact BU-X3 layout separate. The [kit](site/vdi/VDI-D1.zip) covers 26 pieces from 16 STL designs. All 16 generated OrcaSlicer toolpaths. The 378 CAD comparisons include two gauges and exclude fasteners, motion and the illustrated loom. The [map](site/vdi/Connections.csv) leaves BARO SET and VDI CONT unassigned. Display selection, second key indications, physical fit, powered operation and DCS checks remain open.

**Instrument workshop · 25 December 2026.** The [three-aircraft index](site/flight/data/Instrument-index.csv) links 224 design packages, including [H1](https://robgrady.github.io/snappanel/flight/#hsd), [B RIO](https://robgrady.github.io/snappanel/flight/?variant=B#rio-tid) and [B(U) RIO](https://robgrady.github.io/snappanel/flight/#rio-ptid). See [scope and evidence](site/flight/), [browser checks](site/tests/flight.cjs) and [downloads](https://github.com/robgrady/snappanel/releases/tag/flightdeck-h1). Both Tomcats use the same models for assembled and expanded views. B has 37 pilot and 33 RIO placements. B(U) has 35 per station. The [H1 HSD guide](site/flight/data/HSD-Guide.pdf) covers 22 pieces from 17 designs for a 189 mm × 167 mm carrier. The 87 T1 studies use 3,010 pieces from 470 shapes. All 487 H1 and T1 designs generated OrcaSlicer toolpaths. Use the current kit templates for openings. Arrange still edits the compact layout. Extra side rails require new structure and exit checks. Donor fit, new control bindings, bench operation and DCS remain open. Use the dedicated F-4E station views for detailed Phantom models, including the three separate WSO service assemblies. P05 and the upstream OpenPhantom designs retain their own files.

Keep combined landing controls and wing-sweep remotes in the compact catalog. Study keys and compact IDs are separate. A study changes neither an old kit’s wiring nor the integrated rig planner’s saved positions. The new planner records free row layouts and seated checks. A row allocation still needs a physical support, rear clearance and harness review.

These are compact simulator adaptations. Instruments use static inserts. Some functions are combined or remain in DCS. Live instruments, firmware, exports and bindings need separate work. The F-16C [five-panel set](https://robgrady.github.io/snappanel/modules/) and W2 MISC remain separate from its B2 starter layout. Both F-16C and F/A-18C use adapted starter kits. Neither has a full Pilot pack at this baseline.

Use PH-06 VOR/ILS for the F-4E. PH-03 represents an F-4N naval alternative. The first Tomcat ACLS remote combines controls. The Viper uses ILS. Keep these distinctions when extending the library.

## Side entry studies E1 and E2

[Try MTS](https://robgrady.github.io/snappanel/entry/) · [Try SimFab](https://robgrady.github.io/snappanel/entry/?rig=sf&side=L) · [Motion and limits](site/entry/) · [Test SP-08](https://robgrady.github.io/snappanel/roadmap/#SP-08)

Keep R3.7 as the comparison. E1 moves both rows, the full beam and the armrest up first. The separate HOTAS tray stays level, swings outward and must return before the beam descends. The proposed upper swivel retains the MTS lower mast and assumes a raised plate and 160 mm forward desk adjustment. SimFab has a separate side tube clamp. The sampled model leaves about 380 mm front to back beside the seat, narrowing to about 320 mm low on SimFab. Both retain low obstacles. These projections do not establish personal clearance. Confirm release access, cable slack, independent fall protection, positive locks, motion sequence and load capacity on a restrained fixture before occupied trials.

E2 is the default [floor comparison](https://robgrady.github.io/snappanel/entry/?view=frame&p=1). Select E1 for the blocked control. Both versions retain the two-stage motion. E2 repositions the MTS long members, changes the lower HOTAS interface and uses a new SimFab tube base with risers. The projected 360 mm lane and the shoe sweep stop at the seat edge. The center structure is still present. The SimFab floor changes with the proposed cradle. Do not infer step height or personal access from a comparison between rigs. Check [assumptions and results](site/entry/README.md) before any hardware work.

## Front panel and RWR

**Monitor surround · 26 December 2026.** Key contributor Stewmanji proposed the 27-inch setup. The [monitor planner](site/screen/) places fixed-size modules around the measured case and exports a cardboard template. My MTS previews the layout. Use the separate [F27-A guide](site/frame/F27-Guide.pdf) and [BOM](site/frame/F27-BOM.csv) for the prototype. Its 4040 baseline puts three modules above the display for desk clearance. The 1515, 3030 and 2020 cuts preserve the panel centers. Match slot hardware to the section.

The [fit kit](site/frame/F27-Kit.zip) contains separate desk, MTS and SimFab STEP assemblies. Start with P6, P1, P3 and four P5 spacers. The seven-position trial uses 43 printed pieces including the coupon. The [digital review](https://github.com/robgrady/snappanel/blob/a5722b962e39e3aebe4a842917ea03183f14352d/quality/review.json) records 30 frame configurations and 13 sliced designs. Keep the display independently supported. Measure the clamp, tower slots, SimFab tube and actual device hole patterns before selecting metal hardware. Physical fit, capacity, electrical and DCS checks remain open.

[OpenPhantom review](https://robgrady.github.io/snappanel/front/openphantom/) uses attributed derivatives. Retain the [source inventory and MIT license](site/phantom/open/) with releases. Do not substitute the source hardware or firmware for SnapPanel fit kits without an adapter check.

[Open the R3 workshop](https://robgrady.github.io/snappanel/front/assembly/) with [shared model checks](site/phantom/r3/) and [R2 evidence](site/phantom/r2/). Keep the pilot and WSO host maps independent. Verify WS-09 B03 at E02 B26 and the stopwatch minute drive at S05.21. The FP-20 fuel counter uses four digits and leaves S03.09 unassigned.

[Review F-4E assemblies](https://robgrady.github.io/snappanel/front/review/) and [93 indications](https://robgrady.github.io/snappanel/front/instruments/). Follow the [review criteria](site/phantom/Review.md). Preserve the original build archives as earlier fit studies. Check feedback by assembly and revision before changing hardware.

[R4 print bench](https://robgrady.github.io/snappanel/front/print/) · [Mount data and checks](site/phantom/r4/) · [135 print kits](https://github.com/robgrady/snappanel/releases/tag/f4e-r4). Retain the R4 reference drawings, 95 host receivers and 40 rail interfaces with each kit’s existing wiring assignments. Use [B1 trial parts](site/b1/) for the revised ADI hemispheres, cue layers, pointers, clips and printed dial quantities. Keep WAGO 231 mates removable and SP24-A soldered. Check depth before selecting the 45 edge sleds.

[FP-04 R1](prototypes/R3.7/Front-Panel/PH-03/ADI/) replaces the generic pilot ADI in the live models. Compare one instrument at a time with real hardware and retain [the rebuild register](prototypes/R3.7/Front-Panel/PH-03/ADI/Rebuild.csv). The ARU-11/A listing identifies a USAF Phantom, exact block unknown. Check the proposed 127 mm flange on the 146 mm adapter, the 12.5 mm forward shift and trim access. Both screen and mechanical routes remain open. The 13 printable designs were sliced. Gimbals, retention, power and simulator function remain untested. Keep other modules at fit-study status until separately evidenced.

[Use P05 for pilot cluster 05](site/phantom/P05.md). Retire the original stores and interval faces in this layout. [Pilot layout 03](prototypes/R3.7/Front-Panel/PH-03/) in both viewers puts the full-size P05 left of the ADI and HSI. [Layout 03 downloads](https://github.com/robgrady/snappanel/releases/tag/f4e-pilot-03) include the visual index, first-fit kit, printable templates, guides and four tandem models. Check the 54 mm higher sight shelf and 95 mm main group offset before revising any kit. Earlier fabrication files remain unchanged.

[PH-03 dock and fit review](prototypes/R3.7/Front-Panel/Tandem/) · [WSO W2 workshop](prototypes/R3.7/Front-Panel/PH-WSO/W2/) · [Rear component bench](https://robgrady.github.io/snappanel/front/wso/)

[WSO W2 review files](https://github.com/robgrady/snappanel/releases/tag/f4e-wso-02) retain the W1 faces and frames. The library has 49 fit assemblies, 179 printable designs, 480 guide pages and a separate controller pool. Choose 45 inserts for DSCG or 44 for DMAS. Both schedules allocate 55 SP24-A boards. L8 and R7 are exchanges. Grip, throttle and antenna plates are input breakouts. STEP reimport and STL/3MF slicing passed. Check the WS-07A mask and hood first. Display fit, wiring, retention, late key layout, physical tests and DCS bindings remain open.

[PH-02 rear cockpit](https://robgrady.github.io/snappanel/front/phantom/?seat=wso) is a separate station configuration. [Review the rear support layout and nine cassettes](prototypes/R3.7/Front-Panel/PH-WSO/). The seat selector preserves rig and variant. Keep visual studies separate from released workshop kits.

[PH-01 pilot view](https://robgrady.github.io/snappanel/front/phantom/) uses the [shared deck study](prototypes/R3.7/Front-Panel/PH-Deck/). Compare the original and raised screen positions at the seated eye. Keep the full beam, independent host posts and the separate PH-X2B deep gauge study. The browser model is a fit proposal.

[Review RW-01 in 3D](https://robgrady.github.io/snappanel/front/lab/) or see the [parts, fit evidence and OpenPhantom measurements](prototypes/R3.7/Front-Panel/RWR/). PH-X4 retains the pilot F3 controls. The universal alternative occupies F3. The scope has a 52 mm sight and a paper target. Its browser pattern is synthetic. No physical panel, display, driver or DCS export has been validated for this insert. Use SP-12 for results.

Keep [OpenPhantom credits and original sources](prototypes/R3.7/Front-Panel/RWR/CREDITS.md) with the viewer and print kit. The gauge comparison uses measurements from OpenPhantom. RW-01 is a SnapPanel design.

[PH-X2B study](prototypes/R3.7/Front-Panel/PH-X2/) · [3D review](https://robgrady.github.io/snappanel/front/gauges/). The replacement carrier uses an open back and two split clamp pairs. The 94 mm VVI estimate includes its end cap. Both seated cases clear the original beam. Check the fit coupons, cable exit, field of view and mount strength before considering occupied use. Keep the original pilot archive intact.

## Hardware and evidence

- The side-panel grid uses 8, 10 or 12 rows on a 3/8 in pitch. Faces are 122 mm wide and 3 mm thick, with a 149 mm span across the wings. Outer positions take 12 rows. Match the shorter inner and desk bays individually. A grouped side 3MF already includes both wings.
- Hardware B increased the printed DZUS-style bore to 6.9 mm to allow for print variation. Start with `SP-Stud-Check`. Loose wings also come in 6.7 mm and 7.1 mm variants. The trial bore only checks clearance. Keep the metal fastener preparation separate. Never swage a cup into a print or rely on printed parts for structural retention.
- See the [C1 model](https://robgrady.github.io/snappanel/pcb/carrier/) and [carrier study](prototypes/R3.7/PCB/Carrier/). The other 116 side panels have a plan check only. Front support is open.
- Use the [SP24-A board](prototypes/R3.7/PCB/) and [pad maps](https://robgrady.github.io/snappanel/pcb/) for soldered internal connections. This supersedes the all-solderless preference inside modules. Keep clamps serviceable and leave solderless breadboards on the development bench. One WAGO 231 D8 pair carries four dry contacts. D8-B needs separate inputs. A6 carries analog axes. Power P2, lighting B4, USB and HDMI remain separate. The early magnetic docking and shared data bus ideas are outside the current hand-mated draft.
- Keep `06_WAGO_tray` for D8-A alone. A multi-port 12-row side bay gets one `SP12-Tray` with D8-A, optional D8-B and optional reversed A6. The A-10C II starter uses 12 multi-port and four single trays. The 132 new ties cover multi-port trays only. Front connector support is separate.
- The release recorded 450 Pilot slice checks and 44 Hardware B slice checks. The closed model showed 5.8 mm between housings, 2.2 mm to the side loom and at least 9.6 mm above a keeper. These exclude latch motion, tie heads and real cable bends. Browser checks covered panel moves, wiring exports and tray changes on MTS and SimFab. Physical, electrical and DCS validation remain open.

## Build along

[VP-04 single pair](https://robgrady.github.io/snappanel/build/) · [HG-02 three pairs](https://robgrady.github.io/snappanel/build/HG-02.html) · [Source and regeneration](site/bench/)

[VP-04 paper guide](https://robgrady.github.io/snappanel/build/VP-04-Paper.pdf) · [VP-04 print pack](https://robgrady.github.io/snappanel/build/VP-04-Print.zip) · [HG-02 paper guide](https://robgrady.github.io/snappanel/build/HG-02-Paper.pdf) · [HG-02 print pack](https://robgrady.github.io/snappanel/build/HG-02-Print.zip)

Each step links to an illustrated page and a test draft. The guide assumes supported hardware, matching host rails and disconnected USB and DC. Pin charts use the male mating face. The wire entry view is reversed. Moving parts and a completed walkthrough are illustrations. Check real hardware separately.

## Roadmap and field evidence

[Feature order and pass conditions](ROADMAP.md) · [Live build reports](https://robgrady.github.io/snappanel/roadmap/#reports) · [Review process](FEEDBACK.md)

The proposed priorities use stable SP identifiers. Look for a matching hardware revision and a follow-up attempt before describing a defect as fixed. Report counts, a closed issue and a CAD pass cannot establish physical suitability. Preserve negative findings and stop flags. Keep the public summary free of personal builder details.

## Next evidence to collect

1. **Bench fit.** Record the actual stud, receptacle, printed holes, material and printer profile. Try one wing pair and a supported panel. Compare a simple VP-04 single-pair bay with [HG-02 TACAN](https://robgrady.github.io/snappanel/pilot/#HG-02) at RO5 for all three pairs. Check latch access, strain relief, clearance and service removal with USB and DC disconnected. Verify pin identity, continuity and isolation before powered testing.
2. **Equipped MTS.** The [March 2025 frame study](prototypes/R3.7/README.md#my-mts-and-aircraft-starters) retains both factory HOTAS mounts, desk and crossbar monitor. Desk size, slide and crossarm positions need measurement. The sample overlay shows conflicts at the uprights, rear masts and damper supports. Resolve those interfaces on the integrated cockpit before specifying metalwork. Verify SimFab independently.
3. **Entry and loading.** Verify torsional stiffness under outboard load, cross-bracing, damping, independent fall protection, open and closed locks, access from seat and aisle, viewing angle, cable travel and emergency exit before occupied use. Treat the animation as a motion study. Keep white, green and red flood lighting, pilot and equipment fan clearance and keyboard, mouse and cupholder access in the review.
4. **Controls.** Reconcile controller capacity and actual inputs with the chosen layout. Record the aircraft variant, module IDs, bindings, expected indications and observed results for a simulator test.

## Keeping this useful

**Publication review · 26 December 2026.** The [QA release](https://github.com/robgrady/snappanel/actions/runs/51966552833) added the [quality register](https://robgrady.github.io/snappanel/quality/) and hold notices without changing the hardware. The [review record](quality/review.json) reports 13 automated tests, browser checks and comparisons of 364 current kit archives. The 366 matching GitHub asset digests include two superseded B1 kits. These checks leave independent reference review, bench measurements, electrical tests and DCS verification open.

The [Pages workflow](.github/workflows/pages.yml) checks pushes to main and pull requests. Deployment requires a manual run with the exact reviewed main commit. Follow the [release procedure](quality/#release-procedure) and verify the live pages and downloads separately.

For a design change, follow the relevant generator instructions above. Regenerate affected print files, BOMs, guides, wiring and archives together, then rebuild the site. From `site/`, run `npm ci --ignore-scripts`, `npm run build` and `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Run the relevant tests with Playwright and Chrome, for example `node tests/trays.cjs http://127.0.0.1:8000/`. Use a scratch directory for screenshot output. Compare published downloads with the validated archives before claiming a live release.

When a decision or result changes, update the affected section, date, evidence link and next open check. Keep the reason for superseded decisions. Keep private workspace details out of the public repository. This document stands on its own. The maintainer’s scheduled Codex task reviews changes on main and synchronizes **Shared project memory** with the corresponding Notion Work memory. Only that section is shared in both directions. Keep private context outside it in Notion.

Use one plain bullet per topic in the form `- Topic — Public text.` Keep the topic name stable. Put links, tables and detailed evidence elsewhere in this file. The [merge helper](tools/memory_sync.py) compares each topic with the last synchronized revision. Independent changes merge together. Conflicting edits, removed topics or unsafe content need review. The task updates the Notion checkpoint after verifying GitHub. It leaves unchanged records alone.
