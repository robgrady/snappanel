# OpenPhantom Cockpit Project

The dedicated team behind the [OpenPhantom Cockpit Project](https://github.com/Biggus22/OpenPhantom) is working to build fully functional F-4 Phantom simulator cockpits for DCS World. Their goal is to make a complete cockpit practical to build at home.

Thank you to the whole team, especially [Biggus (Biggus22)](https://github.com/Biggus22) and [Des (Des-mundo)](https://github.com/Des-mundo), for sharing your work with other builders. SnapPanel uses your panel designs as references and your instrument dimensions to check how much room the gauges need behind the front panel.

## Biggus · Biggus22

[Biggus](https://github.com/Biggus22) contributed the OpenPhantom pilot panels and shared X27 stepper board files. SnapPanel links these as design references.

- [pilot AFCS](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Pilot/AFCS) · PH-04
- [pilot VOR-ILS controls](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Pilot/VOR-ILS) · PH-06
- [pilot transponder](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Pilot/Transponder) · PH-12
- [X27 stepper board](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/PCB%20Gerbers/Microcontroller-agnostic/X27%20stepper%20board) · gauge driver reference

## Des · Des-mundo

[Des](https://github.com/Des-mundo) contributed the [Altitude Indicator](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/Altitude%20Indicator) and [Vertical Velocity Indicator](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/Vertical%20Velocity%20Indicator) files. We measured the gauge models to check the PH-X2 openings and the space behind the front panel. See the [measurements](openphantom-extents.csv) and [3D comparison](https://robgrady.github.io/snappanel/front/lab/?view=op).

Des also recommended soldering the connections on a common board inside each SnapPanel module. The [SP24-A design](https://robgrady.github.io/snappanel/pcb/) follows that recommendation and keeps the removable WAGO harness.

## Source and scope

[Reviewed OpenPhantom revision](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b) · [Biggus’s contributions](https://github.com/Biggus22/OpenPhantom/commits/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/?author=Biggus22) · [Des’s contributions](https://github.com/Biggus22/OpenPhantom/commits/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/?author=Des-mundo) · [OpenPhantom MIT license](https://github.com/Biggus22/OpenPhantom/blob/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/LICENSE)

OpenPhantom copyright © 2025 Biggus22. The links above lead to the original design files. The SnapPanel kit includes measurements. The 3D viewer uses them to show the space each gauge occupies. The RW-01 bezel, rear plate, coupon, C03-F3 carrier and simulator test patterns are SnapPanel designs. The RW-01 kit does not bundle OpenPhantom hardware files. The separate [OpenPhantom review](../../../../site/phantom/open/) now includes credited 3D derivatives and Gerber previews with the original license.
