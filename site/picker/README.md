# SnapPanel build picker

[Start a build](https://robgrady.github.io/snappanel/picker/) · [Try the Sim Team scenarios](https://robgrady.github.io/snappanel/picker/#examples)

Choose what to build today, then select the long-term goal. A single instrument can be an isolated repair, the first step toward a modular cockpit or the start of a dedicated replica study. The goal determines which drawings, interfaces and restrictions apply.

## How to use it

1. Start with a scope or look up a kit ID, module or STL name. A search for [A6-crown](https://robgrady.github.io/snappanel/picker/#item/f4e/FP-30/A6-crown) goes to the F-4E pilot clock. Confirm the assembly revision at the print bench.
2. Choose the exact aircraft and crew station. For a larger build, add individual modules or load a pilot starter into an empty selection. Check the original mounting position next to your intended side. Changing aircraft clears old selections. Undo restores the previous choice.
3. Record equipment you already own. Review restrictions before opening parts, wiring or a build guide. Each kit retains its own bill of materials. Count shared hardware and check alternatives separately.
4. Use the console planner to review supported placements and confirm before replacing an active layout. Unsupported positions and overlaps stay in the picker. Aircraft views show reference configurations. Check each proposed change at the seat.
5. Name and save the plan in this browser. Use **Save a copy** before exploring another layout. **Print / PDF** includes the current selections and restrictions. Reopen the picker for current restrictions before working from an older printout. Private notes are local to the browser and appear on the printout.

## Example routes

| Starting point | What to check |
| --- | --- |
| [F-16C VP-04](https://robgrady.github.io/snappanel/picker/#case/viper) | Use the stud sample, check the single connector tray, then review real switches separately from printed substitutes. |
| [F-14B(U) RIO](https://robgrady.github.io/snappanel/picker/#case/ptid) | Treat the display and auxiliary keys as separate modules. Compare the face with the usable bed. |
| [Reused monitor and bezels](https://robgrady.github.io/snappanel/picker/#case/screen) | The monitor planner takes the screen and template. The 27-inch frame takes the supported host, extrusion, example or measured case and device pair. Check adapters independently. Credit to key contributor Stewmanji. |
| [Equipped MTS](https://robgrady.github.io/snappanel/picker/#case/mts) | Verify factory gear against the March 2025 frame and check entry with the actual equipment. Keep E2 and the integrated R3.7 model separate. |
| [Two-seat Phantom](https://robgrady.github.io/snappanel/picker/#case/tandem) | Keep pilot and WSO inventories separate. Review the rig-specific join and removal order before joining real hardware. |
| [Full-scale Hornet](https://robgrady.github.io/snappanel/picker/#case/full) | Start at the center tub or start smaller at [Fire Test](https://robgrady.github.io/snappanel/picker/#case/fire). Use the reference project's parts and electronics. |

## Replica references

The [OpenHornet community](https://openhornet.com/) builds a full-scale F/A-18C Lot 20 home simulator for personal, noncommercial use. This independent planning route references their [starting sequence](https://openhornet.com/start-here), [structure](https://openhornet.com/features), [hardware v0.3.0 and warnings](https://github.com/jrsteensen/OpenHornet/releases/tag/v0.3.0) and [software documentation](https://docs.openhornet.com/software/). Check the release notes for your own revision. Credit and reuse terms stay with the source project.

The dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) is working toward fully functional Phantom cockpits. Biggus contributed pilot panels and X27 board files. Des contributed the altimeter and vertical velocity indicator. The [reviewed revision](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b) covers selected parts. Validate the aircraft block, crew position, interfaces and permissions for every reference. Neither project is represented as a SnapPanel kit or an approved adapter.

## Maintenance

The site build joins the aircraft library to the active B1/B2 inventory, individual print lists, optional parts, pilot starters and the current quality holds. It rejects wrong-aircraft and wrong-seat joins, missing kits, missing guide or BOM files and unexpected pilot starter counts. Keep the console transfer allowlist aligned with planner stations. The receiving page validates the layout, then requires explicit confirmation.

Run the site build, serve the resulting directory on a loopback port, then run the browser checks with Chrome and Playwright available.

    cd site
    npm run build
    python3 -m http.server 18776 --bind 127.0.0.1 --directory dist

From the site directory in another terminal run the following checks.

    node tests/picker.cjs http://127.0.0.1:18776/
    node tests/navigation.cjs http://127.0.0.1:18776/
    node tests/planner.cjs http://127.0.0.1:18776/planner/
    node tests/aircraft-hub.cjs http://127.0.0.1:18776/

The generated picker HTML also opens from disk. Its catalog is a snapshot. Linked viewers and files need network access. Browser tests establish software behavior only. Physical fit, powered operation and DCS acceptance each need independent evidence.
