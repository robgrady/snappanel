# E1 · side entry

[Run MTS](https://robgrady.github.io/snappanel/entry/?rig=mts&side=R) · [Run SimFab](https://robgrady.github.io/snappanel/entry/?rig=sf&side=L) · [Overhead, both sides parked](https://robgrady.github.io/snappanel/entry/?rig=mts&side=both&view=top&p=1) · [Video](https://robgrady.github.io/snappanel/entry/motion.mp4) · [Report SP-08](https://robgrady.github.io/snappanel/roadmap/#test=SP-08)

This is a proposed mechanism for the [integrated R3.7 cockpit](../../prototypes/R3.7/). Original kits, the shared panel interface, WAGO service plugs, soldered panel board and release BOM stay unchanged. Do not use E1 as a drilling template or load specification.

## Review from outside the rig

1. Select the rig and the entry side. Use **Side** to inspect the front saddle, rear axle and low frame. **Pivot** looks under the panels.
2. Stop at **Console up**. The two panel rows, aft rest, cross ties and 760 mm beam rotate together 90° around the rear transverse axle. The beam leaves the saddle. The upright has no diagonal support across the opening. The HOTAS is still in the flight position.
3. Use **Top**. Move the slider to **Parked**. The inboard tray and control rotate outward 90° about a vertical bearing above the post. The tray stays level. The turquoise projection marks the front-to-back interval between parked hardware and the saddle. Orange at the bottom of the SimFab model identifies the lower intrusion.
4. Select **Close for flight**. The control returns before the deck comes down. Compare both sides with the fixed instrument bridge. Set **Labels** off for an unobstructed view. The address bar records the host, desk, side, camera preset and slider position on Pages.

The left throttle and right grip are size proxies. Both are recessed in the surrounding console in flight. The inboard panel pockets ride on cross ties carried by the outboard beam. The front vent trim stays with the instrument bridge. The keyboard drawer, cup holder, auxiliary grip, wire routing, individual PCBs and loose accessories are outside this study.

## Proposed mounting changes

| Host | Fixed structure | Motion interface and assumptions |
| --- | --- | --- |
| March 2025 MONSTERTECH MTS | Base, lower HOTAS mounts, masts, desk frame, monitor, separately supported front bridge | Model the crossarm station 230 mm from the rear of the base. Add an upper yaw bearing and raise the arm and device plate about 140 mm. Keep the lower swivels fixed. Move the slider and worktop 160 mm forward on both desk variants. Confirm the real travel and clamp engagement. |
| SimFab | Simplified side tube, low cross fittings, seat support and forward posts | Replace the modeled upper brackets with a short clamped HOTAS post. Use separate tube saddles for the rear hinge and forward landing post. Confirm the actual tube, ties, feet and available clamp space for the particular cockpit. |

The E1 deck is positioned 108 mm aft of the R3.7 reference. The inboard controls move 24 mm outboard. The two rear axes are at X ±550 mm, Y −214 mm, Z 44 mm. The swivel axes are at X ±368 mm, Y 40 mm. Coordinates follow the released CAD frame with +Y forward, +X right and +Z up. The design uses a compact rotary assist envelope at the axle. No assist torque, release force, pin size, damping rate or fastener specification has been established.

## What the model measures

The **parked** projection spans X 240–680 mm from the centerline on either side. The test finds the nearest projected obstruction ahead of and behind Y 250 mm. These are axis-aligned projections in two height bands, independent of a particular person's reach, body width or step height. Z refers to the model datum, not the floor.

| Host | Z −240 mm to +350 mm | Z −300 mm to +350 mm | Lower members still present |
| --- | --- | --- | --- |
| MTS · either desk | about 380 mm | about 380 mm | HOTAS base, low pickups and base rails |
| SimFab | about 380 mm | about 320 mm | Forward tee, side tube and clamped feet |

The upper span runs from Y 115 mm at the tray to Y 493 mm at the landing saddle. The SimFab tee begins at about Y 433 mm. The control sweep reaches approximately 650 mm from center on each side. This is an extent from the centerline, not a required aisle width. The upright beam tip reaches about 800 mm above the CAD datum. Measure the full swept envelope on the intended installation, including wiring, hands, nearby furniture and obstructions above and behind the seat.

## Evidence and open work

The [geometry generator](geometry.py) reads the packed meshes in the R3.7 viewer. [The sweep check](sweep.py) tests both sides for each modeled desk and SimFab. It uses enclosing boxes for component groups, splitting the two tees and frame caps, with separating-axis tests at 1° intervals including the endpoints. First it tests the deck against the fixed model and home control. It then tests the tray against the fixed model and parked deck. Opposite sides remain in separate half spaces. Reversing the motion retraces those poses.

The E1 check found no unexpected positive-volume box intersections in those samples. A negative control detects a tray stiffener crossing the side rail when the control turns with the deck down. This rules out free sequencing in the proposed design. The axle through the hub and beam is an intended joint and is excluded. Face contact, intra-assembly overlaps, fixed-to-fixed packaging, movement between samples, actual fastener heads, tolerances, flex, people and cables are outside that result.

**Before an occupied trial**, develop and independently review a physical sequencing interlock, open and closed positive locks, a positive HOTAS detent at each end, releases reachable from either side, controlled descent and an independent fall arrest. Route separate strain-relieved service loops at the two axes. Check snag, pinch, drop, overturning and blocked-exit cases. Use a restrained, unoccupied fixture to validate clearance and loads first. The animation enforces sequence in software only. Record host model, measured obstructions and results under SP-08.

## Reproduce

From the repository root, use Python 3 with NumPy for the optional geometry checks.

```sh
python3 -B site/entry/sweep.py
cd site
npm ci --ignore-scripts --no-audit --no-fund
npm run build
```

The site build uses standard-library Python to generate the scene. Three.js, geometry and controls are embedded in `dist/entry/index.html` for offline use with WebGL 2. The video and feedback links use the published site.
