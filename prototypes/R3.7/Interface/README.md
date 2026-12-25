# SnapPanel common panel interface · Draft 0.2

A builder should be able to move a panel to any matching bay with its face, mounting wings, controls, pigtail and plug intact. The rig builder chooses the bracket and supplies the matching receptacle on a supported harness. The two connectors mate by hand. This draft assumes no blind docking.

[Compare MTS, SimFab and desk mounts](https://robgrady.github.io/snappanel/interface.html) · [Workshop sheet](Panel-Interface.pdf) · [Dimensions and pinout](profile.json) · [Try moving the lighting panel](https://robgrady.github.io/snappanel/?rig=mts#view=arrange&lights=right)

## Module build standard

Apply [the module checklist](../Pilot/Replica/Workshop/#the-module-standard) to every aircraft, seat, standalone instrument and compact or replica module. Include fabrication files, a counted BOM, soldered board maps, wiring and plug views, a printable assembly sequence, calibration, simulator assignments and test evidence. Document the physical and screen alternatives separately. Keep unverified work at draft status. The [34 W1 examples](https://robgrady.github.io/snappanel/workshop/) use this interface without changing pin assignments.

## Aircraft-specific geometry

Use the [fidelity and seated fit criteria](../Pilot/Replica/) on side panels, verticals, instruments, sights and displays. Preserve the variant and seat. Where a face crosses a bay boundary, reserve the full footprint, keep its quick disconnects accessible and verify that the supports leave the controls and wiring clear. A free set of rows in the [console planner](https://robgrady.github.io/snappanel/planner/) establishes space on paper only. A compact remote keeps its original label and print files.

## Port selection

[Build a connector list](https://robgrady.github.io/snappanel/interface.html#ports) · [SP24-A internal board](../PCB/) · [Panel wiring](https://robgrady.github.io/snappanel/interface.html#bench) · [Desk carriers](../Desk/)

Use only the ports a panel needs. These are proposed SnapPanel functions. The manufacturer defines the connector hardware. Check actual part markings, conductor specifications and mating compatibility before the first build.

| Port | Panel end | Host end | Contact order or cable |
|---|---|---|---|
| D8 · switches | 231-608 | 231-108/037-000 | Four independent dry-contact pairs, signal then return |
| P2 · power | 231-602 | 231-102/037-000 | Regulated +12 V DC, 0 V. Plan up to 1 A continuous |
| B4 · backlight | 231-604 | 231-104/037-000 | +12 V common, white −, green −, red −. Host dimmer sinks up to 250 mA per channel and 750 mA total |
| A6 · analog | 231-606 | 231-106/037-000 | X +5 V, X wiper, X ground, Y +5 V, Y wiper, Y ground. Two passive 10 kΩ linear pots |
| USB · controller | USB-C device receptacle | Host or powered hub | Factory USB 2.0 data lead. Declare the device class and power draw |
| HDMI · video | HDMI Type A input | Video output | One premade cable per independent image. Record mode, refresh rate and power source |

The A6 assignments follow the dedicated 5 V supplies and returns on the [BU0836X](https://www.leobodnar.com/shop/index.php?cPath=94&main_page=product_info&products_id=180). Do not connect a 5 V signal to a 3.3 V-only input. Use the board's USB lead and never attach potentiometers with USB connected. Use an enclosed adapter on the host for incompatible electronics. A USB-only screen or proprietary controller needs its native lead and driver.

For the four WAGO pairs use the panel male mating face, tool openings up, logical pin 1 at the left. Mirror the mating face on the harness. Label both ends. Verify every pin using a meter with USB and DC disconnected. Require a different mechanical key or guarded recess for every port and rule out partial, offset and wrong mates before applying any voltage. Each 12 V feed requires independent DC protection at its source. The stated load budgets do not specify a fuse. Verify voltage, polarity, current, wiring, inrush and fault protection on an isolated test fixture. Prevent USB backfeed and keep dimmer returns separate.

In **Arrange**, select an installed side module and open **Additional plugs**. The standard example gives RI2 a passive analog stick and RO1–RO3 USB readouts. Change these selections for your hardware. Matching side swaps preserve the selections in the exported wiring list, station map, shared view and saved setup. Catalog reservations have no verified pinout. The 3D harness represents D8 only. All other ports need a physical clearance and fit check.

## What travels with a panel

- The side family uses a 122 mm wide, 3 mm thick face with a 149 mm span across the wings. Choose 8, 10 or 12 rows on a 3/8 in pitch. Use the second stud position from each end. The [reference geometry](../Source/geometry.py) and profile give the design values. The sheet rounds workshop dimensions.
- For a D8 block the panel carries a [WAGO 231-608](https://www.wago.com/global/pluggable-connectors/1-conductor-male-connector/p/231-608) for up to four passive contacts. Number the contact pairs 1/2, 3/4, 5/6 and 7/8. Odd contacts carry the input, even contacts return to the same board. Mark pin 1 on both halves while mated. Publish an end view showing the key and pin 1 and verify continuity with all power disconnected.
- Publish the module ID, revision, size, rear clearance including the cable bend, plug, function of each pair, unused positions and any additional connections. Use physically distinct connectors for separate functions such as lamps, axes, USB, power and displays. A matching plug alone cannot establish compatibility.

## What the host supplies

For a D8 block the host supplies retention, clearance, cable support, the [231-108/037-000](https://www.wago.com/global/pluggable-connectors/1-conductor-female-connector/p/231-108_037-000) harness half and a mapping to its input board. Keep any transition to an existing Phoenix loom here. An MTS extrusion bracket, a SimFab clamp and a fixed desk pod can have different shapes. Front instruments have their own outlines. Their passive switch inputs use D8. Choose the other connections separately.

Use one pair per populated four-input block. The full twin-row layout has 16 side positions. The desk has four. Fixed controls can use up to five more pairs. The original R3.7 guide, STEP files, BOM and standalone viewers preserve the mixed-connector prototype. The live planner and wiring export use this draft.

## How to test interchange

1. Take the same [RI1 four-button panel](../Print/02_Four_inputs.3mf) and two different hosts with 10-row bays. Record the host, bay ID and module revision. Check continuity on all four pairs with the harness disconnected.
2. Fit and remove the panel on each host. Check fastener access, retention, rear clearance, wire bends and nearby controls. Record the smallest measured clearance in mm. Keep the panel intact.
3. Compare each input with the destination wiring export. Report any mismatched pair, interference or required change to the panel. A carrier belongs on the host. An oversized panel needs a larger bay.

[Share the results](https://github.com/robgrady/snappanel/issues/new) with the measurements and photos of both installations. The first two-host physical test is still open. The model checks nominal geometry only.
