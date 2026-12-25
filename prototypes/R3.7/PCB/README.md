# SP24-A · Internal panel board

[Choose a module](https://robgrady.github.io/snappanel/pcb/) · [Fit sheet and bench procedure](SP24-A.pdf) · [Review pack](https://robgrady.github.io/snappanel/pcb/SP24-A.zip) · [Record a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-03&part=SP24-A&stage=Inputs)

**Draft for home simulator bench review.** Keep the WAGO 231 loom and existing host controller. The panel carries a passive board with two rows of through-hole solder lands. Each connection runs from a control lead at J1 to a plug tail at the matching J2 position. Use factory leads or insulated solder lugs. A preassembled board and loom can save the builder the solder work. Solderless breadboards and loose jumper leads are for development only.

**Design credit** &nbsp; [Des (Des-mundo)](https://github.com/Des-mundo) recommended a common board with soldered connections inside each module to avoid loose breadboard contacts over time. SP24-A keeps the external harness removable.

![Top view of routed board](SP24-A.png)

## Replica modules

The [replica workshop](https://robgrady.github.io/snappanel/workshop/) provides a separate pad and harness map for each of the 81 W2 designs. Use its board numbers and host allocations only with the matching replica face. The counts below describe the compact library. Eighteen W2 designs use multiple boards. Repeat the X and Y digital banks and the Z analog bank on side panels. Front banks are all digital. External lighting, video and movement controllers have separate schedules.

## Use the same board across panel layouts

| Position | Side modules | Front modules |
|---|---|---|
| X1–X8 | D8-A pins 1–8 | First D8 in each group |
| Y1–Y8 | D8-B pins 1–8 where assigned | Second D8 |
| Z1–Z8 | A6 pins 1–6 where assigned. Always leave Z7 and Z8 empty on A6 | Third D8 |

The board contains 24 isolated straight-through paths. No common bus, regulator, USB device, input expansion or signal conversion. Use the same pad number on both rows. The square pad starts each bank. Keep every OPEN position empty at both ends, including spare returns. A shared switch or encoder common goes only to its assigned return. A6 uses reference, wiper and return from the same compatible host axis. Keep 12 V, P2, B4, native display wiring, USB and HDMI separate. No connector may serve two purposes. Code each mating pair and label the board copy, port and module.

The [module list](https://robgrady.github.io/snappanel/pcb/Modules.csv), [BOM](https://robgrady.github.io/snappanel/pcb/BOM.csv) and [pad table](https://robgrady.github.io/snappanel/pcb/Pad-map.csv) use collection plus module as the key. The mapping follows the default bay. Recheck controller inputs after moving a module. Count only the selected layout and avoid counting existing leads or pairs twice. Existing parts lists cover controls and panel hardware. The PCB BOM adds the internal assembly and identifies reused WAGO pairs.

- Each of 118 side designs and 16 front designs takes one board electrically. Another 32 static front inserts have no controls.
- A-10C II front modules HG-X1 and HG-X5 take two copies each, HG-A3 takes three and HG-A4 takes five. Group front ports A–C, D–F, G–I, J–L and M–O. Each copy has independent leads. Label copies before wiring. A five-board CDU needs separate mounting and loom review.
- Start with the [VP-04 autopilot](https://robgrady.github.io/snappanel/pcb/#modules-VP-04) and then the [HG-02 TACAN](https://robgrady.github.io/snappanel/pcb/#pilot-HG-02). On VP-04, ROLL up goes to J1.X1. Solder a separate tail to J2.X1 and clamp its untinned free end in D8-A pin 1. ROLL common uses X2, down uses X3 and X4 stays empty.

## Carrier option for the two bench panels

Use the [C1 carrier](https://robgrady.github.io/snappanel/pcb/carrier/) for VP-04 and HG-02 trials. The two integral posts replace the two loose stand-offs. Follow the [carrier guide](https://robgrady.github.io/snappanel/pcb/carrier/SP24-C1.pdf) before changing any screws. The physical fit remains open.

## Assumptions to test

1. Print [the dummy](SP24-A-fit.stl) flat at actual size or check the 100 mm scale on the sheet. The [STEP](SP24-A.step) and STL model an 88 mm × 22 mm × 1.6 mm finished envelope. Two Ø3.2 mm holes on 80 mm centers take trial insulated M3 supports. Use an independent carrier. Current panel prints have no dedicated PCB posts. Do not drill the face or load the solder joints.
2. Trial the board centered across the back of the side face with 3 mm from its forward edge. Plan clearance to the specified control envelopes is at least 3.8 mm, rounded down. This excludes cable bends, tool access, posts, solder tails, ties, rail hardware and tray motion. Measure with those parts in place. Front fit is open. The existing animations show connector tails only.
3. Review the fabricator's stack and rules first. The proposed two-layer FR-4 board has 0.5 mm wide tracks on the front, Ø2 mm lands at 2.5 mm pitch within each bank and nominal Ø1.1 mm plated holes. Confirm finished hole, conductor, insulation, routing of the non-plated slots, clearances and inspection access before fabrication. No production files or electrical ratings have been released.
4. Work unplugged with eye protection and [solder fume extraction](https://www.hse.gov.uk/asthma/solderers.htm). Use the procedure on page 2. Support both bundles with low-profile insulating ties through the paired 2 mm × 3.2 mm slots. Check actual tie head and tail clearance. Wire ends in WAGO springs stay untinned. Check exact wire range, strip length, operator and mating details for [231-608](https://www.wago.com/global/pluggable-connectors/1-conductor-male-connector/p/231-608), [231-108/037-000](https://www.wago.com/global/pluggable-connectors/1-conductor-female-connector/p/231-108_037-000), [231-606](https://www.wago.com/global/pluggable-connectors/1-conductor-male-connector/p/231-606) and [231-106/037-000](https://www.wago.com/global/pluggable-connectors/1-conductor-female-connector/p/231-106_037-000).
5. Log the minimum gap, support height, tie and wire choices, meter readings at rest and while moving the loom, swap count and first failure. Stop for a short, incorrect path, intermittent reading or mechanical contact. Inspect solder joints and repeat the checks after handling. Fatigue life, retention, power and simulator operation remain unverified.

## Source and checks

[KiCad layout](SP24-A.kicad_pcb) · [Native DRC](drc.rpt) · [KiCad CLI](https://docs.kicad.org/10.0/en/cli/cli.html)

KiCad 10.0.9 standalone layout check found zero violations and zero unconnected pads using default rules. See the ignored checks in the report. There is no schematic comparison or manufacturer review. The separate verifier checks the board against the intended topology and the exported pad list against the released wiring tables. The fit STL passed mesh checks and an OrcaSlicer trial using a 0.4 mm nozzle, 0.2 mm layers and three walls. Printed small holes may close. Never use the dummy as an electrical assembly or as a finished-hole tolerance test.

From the site directory run `npm run build` to generate the maps, ZIP and bench kits. The build checks the board source against the committed layout. From this folder in the repository use the following commands for optional regeneration. Use Python with sexpdata for verification, CadQuery for the fit models and ReportLab for the paper guide.

```sh
python3 board.py
kicad-cli pcb drc -o drc.rpt SP24-A.kicad_pcb
kicad-cli pcb export step --board-only --user-origin 144x96mm -o core.step SP24-A.kicad_pcb
python3 gauge.py core.step
kicad-cli pcb render -w 2100 -h 760 --quality high --zoom 2.50 --rotate 23,0,-4 --background transparent -o SP24-A.png SP24-A.kicad_pcb
python3 sheet.py ../../../site/dist/pcb
python3 verify.py ../../../site/dist ../../../site/dist/pcb
```

The gauge generator extrudes the exported core outline and all 62 openings to the nominal finished thickness. Review the printed maps after any changes to wiring, board or guide, then rebuild the site.
