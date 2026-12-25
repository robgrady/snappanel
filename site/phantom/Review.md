# F-4E component review · R1

[Open the review bench](https://robgrady.github.io/snappanel/front/review/) · [Instrument atlas](https://robgrady.github.io/snappanel/front/instruments/) · [Rebuild register](../../prototypes/R3.7/Front-Panel/PH-03/ADI/Rebuild.csv) · [P05 benchmark](https://robgrady.github.io/f4e-pilot-panel/)

1. Choose pilot front, pilot side or WSO. Search for a panel, instrument or control. The 135 entries are study assemblies. P05 remains a separate workshop.
2. Use Front to compare proportions, Angle to see depth and Rear to inspect the available support geometry. Select Explode or move the slider to separate groups. Expansion and separation only illustrate modeled layers.
3. Click a visible piece or choose a review target. C identifies a control, L a layer and P a mesh within this revision. A mesh can be a legend, pointer or fastener. Mesh count is unrelated to the number of manufactured parts. Isolate the selection and use Whole assembly to restore context.
4. Copy the link to share the assembly, target, preset view, separation and isolation. Free orbit and zoom are local. Draft notes are stored by target in the current browser when available. Avoid confidential data.
5. Check Review history first. Record the seat, aircraft configuration, what you observed and the change you recommend. Include units for measurements. Review on GitHub prepares a public issue and requires GitHub sign-in to submit. Attach an image you have permission to share or include a source link. Save note exports a text file without posting.
6. Reproduce a reported difference before editing. Record the relevant source, change, revision and retest result in the issue. Keep unresolved reports open and link the corrected assembly on closure. Recheck copied mesh links when geometry changes.

## Evidence needed for each assembly

- **Reference.** Record the actual instrument model and cockpit version, a front and oblique photo, opening, flange, fastener pattern, rear depth and scale landmarks. Resolve contradictions with the simulator manual explicitly.
- **Model.** Check individual controls, lettering, scale spacing, stops, flags, trim, optical depth and support clearance against that evidence. Mark adaptations and give them enough bays.
- **Build.** Export each fabricated part, include an exploded sequence, part IDs, fit checks, hardware list, soldered PCB map, WAGO harness and test points. Separate screen and mechanical options where relevant. Keep the P05 harness independent.
- **Validation.** Record slicer, printed dimensions, assembly, full travel, electrical continuity, firmware and DCS results separately. Check seated sight lines, stick sweep and exit on each rig.

## Scope

The atlas indexes 50 pilot and 43 WSO indications from the current catalogs, including embedded windows. It excludes individual warning lamps, which can be reviewed in their parent modules. The proposed aperture sizes, scales, example readings and adaptation of shared carriers are provisional. Some control bodies and rear mounts are envelopes. The 3D exports are visual models, not manufacturing meshes. The legacy kits and pin maps predate these visual changes.

The [pilot ADI](https://robgrady.github.io/snappanel/front/adi/) has a separate photo comparison and trial parts. The reference is a USAF Phantom instrument with an unidentified block. The other instruments need individual hardware references. DMAS remains especially uncertain. Credit to the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom), including Biggus and Des, for their work toward fully functional Phantom simulator cockpits. See [P05 provenance](P05.md) and the per-assembly sources in the register.
