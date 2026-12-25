# PH-03 · F-4E tandem fit study

[Connected MTS](https://robgrady.github.io/snappanel/tandem/?rig=mts) · [SimFab coupling](https://robgrady.github.io/snappanel/tandem/?rig=sf&view=join) · [Rear workshop](../PH-WSO/Workshop/)

Use two independently supported E2 frames on a flat surface. Each seat keeps its own controls, powered harness, display provision and exit. The proposed removable metal links locate the frames near the centreline. No side rail spans the entry. These are custom E2 floor concepts. Neither interface has been confirmed on factory hardware. No load rating, joining method, torque or fastener purchase length is established. Do not use the links to carry, tow or lift either rig. Leave the rigs independent pending mechanical review.

## Simulation geometry

All STEP dimensions are in mm. X is lateral, positive Y forward, Z up. The pilot seat datum is at Y = 0 mm. Run dock.py with CadQuery to regenerate both STEP files and the web meshes. The STEP models include only the connections. Fasteners are envelopes.

| Host | Seat pitch | Overall length | Closed width | Gap between closed station envelopes |
|---|---:|---:|---:|---:|
| March 2025 MTS | 1850 mm | 3425 mm | 1266 mm | 275 mm |
| SimFab | 1400 mm | 2489 mm | 1266 mm | 311 mm |

The gaps are equipment spacing, never walking clearance. The MTS study assumes a compact desk, both HOTAS mounts and the proposed 115 mm monitor rise at each station. SimFab omits screens. Recheck spacing with the actual desks, monitor backs, power plugs, pedals and full seat travel.

## MTS end plates

Replace facing E2 trim caps in the model. Link axes sit 100 mm either side of centre at Z = −524.5 mm. Facing ends at Y = −80 mm and −530 mm leave 450 mm for the two plates and one tube per side. Pin stubs stop at the profile face. Check the actual extrusion section, end access, hole pattern and thread engagement before considering this connection. Do not drill from the model.

## SimFab split clamps

Each link runs 240 mm off centre between cross tubes at Y = −50 mm and −750 mm, Z = −546.5 mm. The top jaw meets the link end. The lower shoe closes around a nominal 50 mm outside diameter tube with a 1 mm split. The lowest head leaves only **4 mm** over the model floor. There is no installed bolt insertion path from below. Check the tube diameter, coating, wall, foot height, floor irregularities and tool access on a separate bench mock-up. Resolve head clearance and clamp retention before use.

## Fit review

1. Mark the seat centres and station footprints on the floor. Start with both independent rigs unoccupied, unpowered and disconnected.
2. Check the facing surfaces against the STEP model with card patterns. Log actual dimensions in mm and photographs for each host. Stop on any mismatch.
3. Compare the pilot seat at full aft travel with the rear display, pedal range and rising console. Check each side and both seats in Entry. The animation shows intended motion only.
4. Keep harnesses on their respective frames. Allow service loops outside the hinge sweep. Test independent exits, reachable latches and retained open positions on each existing rig before adding any connection.
5. Record host revision, seat pitch, first interference, measured gap in mm and photo in [SnapPanel feedback](https://github.com/robgrady/snappanel/issues). Keep physical validation separate from the 3D review.

The WSO station uses the [Heatblur cockpit overview](https://f4.manuals.heatblur.se/cockpit/wso/overview.html) as a layout reference. Late DMAS details remain provisional. Thanks to Brian and Des for design input and to Biggus, Des and the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) working on fully functional Phantom cockpits. The dock is an independent SnapPanel study.
