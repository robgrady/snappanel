# E2 · open floor

[Open MTS](https://robgrady.github.io/snappanel/entry/?rig=mts&side=R) · [Open SimFab](https://robgrady.github.io/snappanel/entry/?rig=sf&side=L) · [Base only](https://robgrady.github.io/snappanel/entry/?view=frame&p=1) · [Compare in 26 seconds](https://robgrady.github.io/snappanel/entry/floor.mp4) · [Report SP-08](https://robgrady.github.io/snappanel/roadmap/#test=SP-08&part=E2%20floor)

Select **Open + test**. The E1 console and beam rise, the control swings out and a gauge slides sideways along the floor to the edge of the seat. Choose **Base only** and **Test**, then switch from **E2** to **E1** to see exactly which earlier part stops the gauge. The base comparison swaps whole designs. The rails stay fixed during operation. Only the gauge moves in Base only playback.

### Where the load path goes

E2 is a proposed **replacement lower chassis** for each host. Both seat supports sit on central runners. The rear crosspiece supports the console hinge and the control mast. Each forward stop sits on a short arm from a post ahead of the approach. The low crosspieces and feet stay at the ends of the opening. The floor stripe is a graphic. No raised deck, ramp, folding sill or loose threshold spans it. The front bridge stays separately supported. The upper E1 motion, WAGO interface and soldered panel boards remain unchanged.

| Host | Proposed change | What still needs measurement |
| --- | --- | --- |
| March 2025 MTS | Shift the two 1,400 mm profiles under the seat to X ±110 mm. New front runners take the existing pedal and tower positions. Use transverse plates, rear arms and seat pickups. The proposed handed lower HOTAS arrangement places the crossarm behind the mast. | Confirm the new joint geometry and fastener engagement. The original lower brackets may need replacement. Check the existing mast, both plate heights, pedal and seat travel, desk adjustment and monitor moment. |
| SimFab | Support the seat on two proposed 50 mm diameter tubes at X ±130 mm. Add risers and transverse tubes at Y −50 mm and 650 mm. Mount the HOTAS posts at the rear and support the forward bridge from the front tube. | Measure the actual base, seat risers, tube sizes, pedal support and attachment pattern. The context model omits the full pedal assembly. The E2 seat-to-floor distance is about 245 mm greater than in the shallow E1 reference. Neither model establishes the user's seat height. |

The reference profiles come from the [March 2025 MTS base manual, pp. 2 and 5](https://www.monster.tech/manuals/mtsim_mts_base_frame_manual_from_03_2025.pdf#page=2) and the [R3.7 source](../../prototypes/R3.7/Source/mts.py). The [SimFab assembly index](https://manuals.simfab.com/dcs-flight-sim-modular-cockpit/) identifies the host modules. All proposed replacements and placements here are SnapPanel concepts. No manufacturer fit or load approval is implied.

### Floor check

[Scene data](floor.py) · [Independent geometry check](floor_check.py) · [Shoe visualization](walk.js)

The gauge is an illustrative **300 mm long × 120 mm wide × 110 mm high** rectangular envelope. It faces the pedals and translates sideways by 530 mm at constant floor height. The center moves from 830 mm to 300 mm from centerline at Y 300 mm. Its inner face finishes at X ±240 mm beside the seat. The test takes the union of all positions along that straight path. No shoe angle, lift, ankle or body motion is assumed.

| Parked geometry | Gauge result on both sides | Front-to-back interval at gauge height |
| --- | --- | --- |
| E1 MTS | Base profile blocks the gauge | Interrupted |
| E1 SimFab | Front tee crosses the toe envelope | Interrupted |
| E2 MTS, both desks | Reaches seat edge | About 640 mm between plates |
| E2 SimFab | Reaches seat edge | About 540 mm from mast foot to front pad |

**The narrowest modeled span remains about 380 mm** between tray and saddle. The wider low intervals are only for the bottom 110 mm. We separately screened a 360 mm wide rectangular strip from Y 120 mm to 480 mm, X 240–890 mm on each side, from the model floor up to 1,600 mm. There were no parked-part box overlaps in that strip on E2. E1 is a negative control. The MTS floor uses the bottom of the pads, including in the E1 comparison. Each SimFab floor uses the lowest modeled hardware for that variant.

The motion check below also runs on both editions. It samples 1° increments. These results describe the modeled hardware only. The floor test ends beside the seat. Turning, reaching the pedals, transfers, exiting under load, cables, personal clearance and compatibility with add-ons remain open. Keep cable runs out of the path. Before occupied use, independently review both load paths and verify overturning resistance, torsion, fasteners, floor contact, positive locks, fall protection and access on a restrained, unoccupied fixture. Do not cut the existing rails or use this scene for fabrication.

## E1 · original motion and blocked floor reference

[Run MTS](https://robgrady.github.io/snappanel/entry/?base=E1&rig=mts&side=R) · [Run SimFab](https://robgrady.github.io/snappanel/entry/?base=E1&rig=sf&side=L) · [Overhead, both sides parked](https://robgrady.github.io/snappanel/entry/?base=E1&rig=mts&side=both&view=top&p=1) · [Video](https://robgrady.github.io/snappanel/entry/motion.mp4) · [Report SP-08](https://robgrady.github.io/snappanel/roadmap/#test=SP-08)

This is a proposed mechanism for the [integrated R3.7 cockpit](../../prototypes/R3.7/). Original kits, the shared panel interface, WAGO service plugs, soldered panel board and release BOM stay unchanged. Do not use E1 as a drilling template or load specification.

## Review from outside the rig

1. Select the rig and the entry side. Use **Side** to inspect the front saddle, rear axle and low frame. **Pivot** looks under the panels.
2. Stop at **Lifted**. The two panel rows, aft rest, cross ties and 760 mm beam rotate together 90° around the rear transverse axle. The beam leaves the saddle. The upright has no diagonal support across the opening. The HOTAS is still in the flight position.
3. Use **Top**. Move the slider to **Parked**. The inboard tray and control rotate outward 90° about a vertical bearing above the post. The tray stays level. In the Side view, the turquoise projection marks the front-to-back interval between parked hardware and the saddle. Orange at the bottom of the SimFab model identifies the lower intrusion.
4. Select **Close for flight**. The control returns before the deck comes down. Compare both sides with the fixed instrument bridge. Set **Labels** off for an unobstructed view. The address bar records the base, host, desk, side, camera preset and slider position on Pages.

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
python3 -B site/entry/floor_check.py
cd site
npm ci --ignore-scripts --no-audit --no-fund
npm run build
```

The site build uses standard-library Python to generate the scene. Three.js, geometry and controls are embedded in `dist/entry/index.html` for offline use with WebGL 2. The video and feedback links use the published site.
