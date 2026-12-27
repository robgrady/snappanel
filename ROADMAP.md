# SnapPanel design roadmap

[Open the roadmap](https://robgrady.github.io/snappanel/roadmap/) · [See build reports](https://robgrady.github.io/snappanel/roadmap/#reports) · [Report a test](https://robgrady.github.io/snappanel/roadmap/#test) · [How to review results](FEEDBACK.md)

Proposed priorities for the integrated R3.7 cockpit, interface draft 0.2 and Hardware B. The phases express order and dependencies. There are no promised dates or assigned individuals. Each discipline identifies the reviewer we need. A design status describes the starting evidence. Only a versioned test can establish a physical result.

The first milestone is a removable panel that fits, connects, transfers between compatible bays and generates the expected input. Collect successful attempts alongside failures. Pause affected tests on any safety concern.

## Now · Prove the first bay

Remove the fit and wiring risks shared by every aircraft.

### SP-01 · Wing and fastener fit

Make one panel fit the rails without binding or bowing.

**Mechanical** · Sliced · Can start independently

- **Trial** — Compare SP-Stud-Check with the actual stud. Record printer, material, measured hole and hardware diameters in mm. Fit a supported VP-04 with two 6.9 mm trial wings.
- **Pass condition** — All four fasteners turn and release freely. The face lies flat and its neighbor can be removed. Record retention separately. The printed gauge checks clearance only.
- [Reference](https://robgrady.github.io/snappanel/hardware/Fit-guide.pdf) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-01)

### SP-02 · Single and triple WAGO trays

Make a panel serviceable without trapping wires or blocking a latch.

**Electrical** · Modeled · Follows SP-01

- **Trial** — Trial C1 with the dummy board. Check the inner screw heads under the face. Hold the VP-04 tray because ties cross the latch and leads. Check HG-02 at RO5 on SP12-Tray. Clear the loose loom and lift A6 out first. Raise each D8 by 4 mm before shifting it 12 mm inward. With USB and DC disconnected, check D8-A, D8-B and reversed A6. Record actual overhead, side gap and cable bends in mm.
- **Pass condition** — All required pairs fit. The secured loom clears controls and tie heads. A builder can remove the center pair first and release the plugs off the tray without pulling on wires.
- [Reference](https://robgrady.github.io/snappanel/hardware/) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-02)

### SP-03 · Inputs and panel swaps

Move a control with its soldered SP24-A and keyed plug while keeping the rig controller in place.

**Electrical** · PCB draft · Follows SP-02

- **Trial** — Start with the VP-04 gauge. Record the support height, cable clearance, controller, port keys, continuity and isolation with power disconnected. Flex the supported loom gently, remate it and note cycles and intermittent readings. After electrical review, compare actual input events with the wiring export before and after moving HG-02 from RO5 to LO4.
- **Pass condition** — The joints stay unloaded and readings stay stable. Every contact and axis reaches its intended input on both sides. Spare inputs, returns, center positions and expansion channels are accounted for. Save both exports.
- [Reference](https://robgrady.github.io/snappanel/pcb/) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-03)

### SP-04 · Equipped MTS clearances

Keep both factory HOTAS mounts, desk and crossbar monitor.

**Mechanical** · Known conflict · Can start independently

- **Trial** — On the March 2025 base, record the desk dimensions, slide range, crossarm centers and occupied slots in mm. Compare stationary clearances at the uprights, rear masts and damper supports with the overlay.
- **Pass condition** — A revised bracket template clears the measured equipment and preserves desk travel. Document the exact configuration. Keep the archived R3.9 gauge out of this trial.
- [Reference](https://robgrady.github.io/snappanel/MTS-Fit.html) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-04)

## Next · Fit the cockpit

Check the supporting structure and each host independently.

### SP-05 · SimFab mounting points

Fit the same panel assembly to a second host with different brackets.

**Mechanical** · Modeled · Follows SP-01

- **Trial** — Identify the SimFab model and plate revision. Record bolt spacing, keep-out areas, rear cable room and access to the fasteners on both sides in mm.
- **Pass condition** — A supported mock-up aligns with the fixed bridge, clears the controls and takes the same wings and plugs. Publish the measured template for that host.
- [Reference](https://robgrady.github.io/snappanel/?rig=simfab#view=mount) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-05)

### SP-06 · Pilot-facing desk clamps

Make each short pod useful on its own or as a left and right pair.

**Mechanical** · Modeled · Follows SP-01, SP-02

- **Trial** — Record desk thickness, lip and underside clearance in mm. Check both short bay sizes, connector access, reach and knee clearance in each position.
- **Pass condition** — Both pods face the user. The panel and plug transfer intact to a matching rig bay. Record any slip, marks or unreachable controls.
- [Reference](https://robgrady.github.io/snappanel/?rig=desk#view=pilot&pods=LR) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-06)

### SP-07 · Console stiffness and HOTAS

Keep the twin rows aligned with a flush left throttle and a clear stick path.

**Structure** · Concept · Follows SP-01, SP-02

- **Trial** — Use an independently supported mock-up. Compare single and outboard rows. Record rail deflection and twist under a reviewed load case. Map Warthog travel, left auxiliary grip, center stick and right side stick clearances.
- **Pass condition** — The braced assembly meets documented engineering limits. Controls clear the structure and each other. Record separate results for MTS and SimFab after their respective mounting checks.
- [Reference](https://robgrady.github.io/snappanel/#view=frame) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-07)

### SP-08 · Entry locks and damping

Raise each complete console and keep the front fixed without exposing a pilot to a falling panel.

**Structure** · Motion study · Follows SP-07

- **Trial** — Use qualified review and a restrained, unoccupied fixture only. Document independent fall protection, damping, open and closed locks, seat and aisle releases, viewing adjustment, cable travel and exit clearance. For E2, measure seat height, toe room and the complete approach. Check stability and load paths after changing the base.
- **Pass condition** — A competent reviewer records the load and fault tests and accepts the safeguards for the specific host before occupied use. Stop for any drop, latch fault, pinch or strain. A community vote cannot clear this item.
- [Reference](https://robgrady.github.io/snappanel/entry/) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-08)

### SP-09 · Fixed bridge and sight

Fit four displays and a UFC or a mixed steam-gauge layout without forcing a swap.

**Front panel** · Modeled · Follows SP-01

- **Trial** — Check X1–X5, F1–F4 and the separately supported G1. Measure sight lines and monitor clearance. Try extra A-10C II backers for HG-A3 and HG-A4 while retaining X3 and X5.
- **Pass condition** — The selected backers clear the monitor, controls and cables. The original flight reference and right MFCD stay visible in the expanded A-10C II trial.
- [Reference](https://robgrady.github.io/snappanel/pilot/#HG) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-09)

### SP-10 · DCS control checks

Confirm each pilot kit commands the right cockpit controls.

**Simulator** · Needs tests · Follows SP-03

- **Trial** — Start with one radio, TACAN, approach, autopilot and lighting set. Record DCS version, aircraft variant, binding, detent or axis, expected indication and observed response. Repeat after reload.
- **Pass condition** — Every tested input works in both directions without stray commands. Mark untested controls and variant exceptions. Keep F-4E VOR/ILS separate from the naval ACLS alternative.
- [Reference](https://robgrady.github.io/snappanel/pilot/) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-10)

## Later · Expand the system

Add powered features and new layouts on a proven interface.

### SP-11 · Power, lighting and cooling

Support powered panels, dimmable white, green and red lighting, and pilot and equipment fans.

**Electrical** · Draft · Follows SP-03

- **Trial** — Document P2 and B4 keys, the protected supply, current budget and cooling paths. Use an electrically reviewed fixture. Record readings with units, thermal observations and any input noise.
- **Pass condition** — Power and dimmer returns stay isolated from contacts and axes. The reviewed limits hold through startup and operation. No connector can mate to the wrong port.
- [Reference](https://robgrady.github.io/snappanel/interface.html#ports) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-11)

### SP-12 · Live gauges and displays

Replace one static card at a time with a documented working instrument.

**Front panel** · RWR fit study · Follows SP-09, SP-10

- **Trial** — Check the RW-01 paper target on PH-X4 or C03-F3, then select a display and measure the complete stack. Record product or community build, adapter, clearance, native USB or video cable, driver and DCS export configuration.
- **Pass condition** — A second builder reproduces the installation and the indication follows a documented simulator event after restart. Keep each adapter tied to its measured device.
- [Reference](https://robgrady.github.io/snappanel/front/lab/) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-12)

### SP-13 · Reach and everyday use

Keep secondary controls and accessories reachable without blocking entry.

**Ergonomics** · Concept · Follows SP-08, SP-09

- **Trial** — On an independently cleared installation, record session length, missed controls, glare and reach. Check the keyboard, mouse pad, right cupholder, simulator-only ejection handle and arming switch.
- **Pass condition** — Record both seated and exit observations. No accessory obstructs travel or places liquids over electronics. Resolve pinch and unintended-control reports before further use.
- [Reference](https://robgrady.github.io/snappanel/#view=pilot) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-13)

### SP-14 · More aircraft and adapters

Turn the most requested gaps into reproducible kits and rig adapters.

**Community** · Proposed · Follows SP-06, SP-10

- **Trial** — Compare requests for F-16C and F/A-18C expansion, additional control families and other hosts. Ask for a measured mounting pattern, reference source and independent builder.
- **Pass condition** — A second builder can reproduce each candidate with the published CAD, prints, BOM, pin map, known omissions and rig-specific evidence. Keep placement previews distinct from complete pilot kits.
- [Reference](https://robgrady.github.io/snappanel/modules/) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-14)

### SP-15 · Publish the first stable standard

Give outside builders a versioned panel interface they can implement independently.

**Maintainers** · Draft 0.2 · Follows SP-03, SP-05, SP-06, SP-10

- **Trial** — Compare the same panel and pigtail across two compatible hosts. Review the mechanical envelope, keying, pin order, change policy and compatibility matrix. Document which optional ports remain experimental.
- **Pass condition** — Independent builds reproduce the core transfer on the exact revisions claimed. Resolve blocking reports, publish exceptions and provide a migration guide. Structural acceptance remains host-specific.
- [Reference](https://robgrady.github.io/snappanel/interface.html) · [Report a result](https://robgrady.github.io/snappanel/roadmap/#test=SP-15)

---

Update the source in [site/roadmap-data.mjs](site/roadmap-data.mjs). From site, run `node roadmap-build.mjs --write` to refresh this document. Keep IDs stable across phases.
