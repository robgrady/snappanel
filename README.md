# SnapPanel

**SnapPanel** is an open-source, modular panel system for flight simulators — built to empower creators, DIYers, and virtual pilots with customizable, snap-together components that replicate real-world avionics and control panels.

Whether you're building a single desktop module or a full-blown cockpit, SnapPanel is designed to be:

- 🧩 **Modular** – Mix and match panels using standardized dimensions and mounting points.
- 🛠 **DIY-Friendly** – Designed for 3D printing, laser cutting, and hand assembly.
- 💡 **Electronics-Ready** – Compatible with controllers like Leo Bodnar boards, Raspberry Pi Pico, and DCS-BIOS.
- ✈️ **Aircraft-Specific or Generic** – Build panels that replicate real aircraft layouts or create your own functional controls.

## R3.9 · Direct mounts for MTS and SimFab

**MTS right rear bracket** · [Rotate the printed parts](https://robgrady.github.io/snappanel/bracket.html) · [Illustrated guide and 1:1 template](https://robgrady.github.io/snappanel/right-bracket.pdf) · [First print](https://robgrady.github.io/snappanel/first-fit.3mf) · [Complete fit kit](https://robgrady.github.io/snappanel/right-bracket.zip)

[Your MTS with both HOTAS, desk and monitor](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=direct&lift=0,90) · [SimFab #13](https://robgrady.github.io/snappanel/?rig=simfab#view=direct&lift=90,0) · [Mounting details](prototypes/R3.9/) · [Fit guide and full-size plate check](https://robgrady.github.io/snappanel/direct.pdf) · [BOM](https://robgrady.github.io/snappanel/direct.csv) · [STEP files](https://robgrady.github.io/snappanel/direct-step.zip)

**Direct mount** is the default view on both full rigs. Each side row lifts independently. The fixed front bridge and both rows connect to six posts using the same flanges. The MTS uses the lower frame slots. SimFab uses split clamps on the #13 side assemblies. Inspect **Rig joint** and **Front mounts** for the attachment details. Real mounting dimensions, entry clearance, stability and load capacity require validation.

Workshop descriptions include units and use nominal whole millimeters or one decimal where useful. Preserve the unrounded CAD and exact master rail pitch for templates.

## R3.8 · Freestanding alternative

[Try MTS with both HOTAS, desk and monitor](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=retrofit&lift=0,90) · [Try SimFab](https://robgrady.github.io/snappanel/?rig=simfab#view=retrofit&lift=90,0) · [Mounting study](prototypes/R3.8/) · [Fit guide](https://robgrady.github.io/snappanel/lift.pdf) · [Parts list](https://robgrady.github.io/snappanel/lift.csv) · [STEP files](https://robgrady.github.io/snappanel/lift-step.zip)

The new shared platform supports two independent lifting rows and a fixed front bridge. Each side keeps eight switch bays. The rig carries the flight controls. **Lift retrofit** allows for the Big Desk until you confirm the size. Raise a side and preview the control assembly removed to see what remains in the opening. Check the actual seat, release path, reach, anchoring and anti-drop protection before considering an occupied system. The model is for fit review.

## Configure your MTS rig

[My MTS](https://robgrady.github.io/snappanel/?rig=mts&gear=11u10#view=equipment) · [Check the occupied slots](https://robgrady.github.io/snappanel/?rig=mts&gear=11u10#view=equipment&layer=compare&seat=0) · [March 2025 frame](https://robgrady.github.io/snappanel/?rig=mts#view=mount&fit=base) · [Fit sheet](https://robgrady.github.io/snappanel/MTS-Fit.html)

Add left and right HOTAS mounts independently, select the desk size and add the desk-mounted MTS Monitor. The sample uses an unconfirmed desk size. Set crossarm positions and desk travel, then use **+ Supports** to inspect conflicts. The example hardware occupies the proposed mounting locations. Keep the stock hardware in place. See [compatibility notes and source drawings](prototypes/R3.7/#my-mts-and-aircraft-starters).

## Build your own layout

[F-14B](https://robgrady.github.io/snappanel/?rig=mts&aircraft=f14#view=arrange) · [F-16C](https://robgrady.github.io/snappanel/?rig=mts&aircraft=f16#view=arrange) · [F/A-18C](https://robgrady.github.io/snappanel/?rig=mts&aircraft=fa18#view=arrange)

Each aircraft adapts the same bays to a different pilot layout. Use **Save as** in Arrange to keep personal copies. The 3D center stick is a placement preview. The STEP files remain the generic assembly.

[Arrange your side panels](https://robgrady.github.io/snappanel/#view=arrange) · [Try right-side lighting](https://robgrady.github.io/snappanel/?rig=mts#view=arrange&lights=right) · [Front panel subproject](prototypes/R3.7/Front-Panel/) · [Browse all modules](https://robgrady.github.io/snappanel/front/)

Choose a module, a side and a bay. Two side functions trade places. A catalog item reserves space for a proposed adapter. Save setups in your browser, copy a review link or export the wiring list. The plug family and input block remain with the physical bay.

Each instrument type has its own folder. For example, [MFD](https://robgrady.github.io/snappanel/front/mfd/) and [RWR](https://robgrady.github.io/snappanel/front/rwr/) separate product references, community builds and adapter evidence. Open the [hybrid layout](https://robgrady.github.io/snappanel/#view=front&panel=hybrid) to compare primary round instruments and displays.

## R3.7 · Three mounting options and a removable right-side harness

**[Open the R3.7 cockpit](https://robgrady.github.io/snappanel/#view=all)** · [Station map](https://robgrady.github.io/snappanel/stations.html) · [Build guide](https://robgrady.github.io/snappanel/guide.pdf)

[SimFab](https://robgrady.github.io/snappanel/?rig=simfab#view=all) · [MONSTERTECH MTS supports](https://robgrady.github.io/snappanel/?rig=mts#view=mount) · [Desk clamps](https://robgrady.github.io/snappanel/?rig=desk) · [Explore the WAGO 231 pair](https://robgrady.github.io/snappanel/#view=wago) · [Compare parts](https://robgrady.github.io/snappanel/parts.html)

The full rigs share the console geometry. The compact desk version reuses four stations across two fixed plates. Inspect **Mounts** to see what changes. Each assembly has its own STEP file. The previous [R3.6 study](prototypes/R3.6/) remains available.

Rob and Brian designed this aircraft-neutral cockpit with two independently lifting consoles, optional outboard panel rows and a fixed front bridge for four displays and a UFC.

[![SnapPanel R3.7 cockpit with both rows installed](prototypes/R3.7/SnapPanel-R37-Overview.png)](https://robgrady.github.io/snappanel/)

1. Open the cockpit in your browser. Try **Entry** to raise either console or **Locks** for a close look at the mechanism. No account or installation is needed to explore.
2. Use **Copy view link** to share your setup, or choose **Give feedback** to include it with a public GitHub issue or an email to Rob. Only posting an issue requires a GitHub account.
3. For a bench trial, start with the [fit coupon and four-button panel](prototypes/R3.7/Print/) and pages 7–10 and 13 of the guide. Try one 231-608 and one 231-108/037-000 at RI1 before buying a full set.

[Browse the full prototype](prototypes/R3.7/) · [Download the project ZIP](https://github.com/robgrady/snappanel/archive/refs/heads/main.zip) · [STEP models](prototypes/R3.7/STEP/) · [Editable source](prototypes/R3.7/Source/) · [Check results](prototypes/R3.7/Checks/)

**Prototype status** — The faces, tray and fit coupon are for bench testing. The lifting frame, locks and fall protection still require physical verification before occupied use.

---

## 🔧 What’s Inside

The SnapPanel project repository includes:

- **📄 Documentation** – Design standards, mounting specs, wiring diagrams, and assembly instructions.
- **📦 Modules** – STL files, wiring guides, and BOMs for each panel module (e.g., F-4 Weapons Panel, RHAW Display, ADI).
- **🧠 Ideation** – Early concepts, brainstorms, and community-submitted ideas for future modules.
- **📸 Assets** – Diagrams, sketches, UI concepts, and branding visuals.
- **🖥 Electronics** – Pinouts, microcontroller configuration, and firmware concepts.

---

## 🧱 Modular Standards

SnapPanel modules conform to a consistent spec for mechanical and electrical integration, including:

- DZUS-style hole spacing and panel width options
- M3/M4 mounting compatibility
- Unified enclosure frame sizes for single and double-height panels
- Designed to fit T-slot extrusion rigs and desk mounts

👉 Full specs: [docs/architecture.md](docs/architecture.md)

---

## 🚀 Getting Started

1. Browse the `modules/` directory and pick a panel you'd like to build.
2. Print or machine the STL files in the `/STL` subfolder.
3. Follow the included `wiring.pdf` and `BOM.csv` to complete your module.
4. Connect to your preferred USB controller (Leo Bodnar, Raspberry Pi Pico, etc.)
5. Launch your sim and configure bindings.

---

## 🛠 Example Modules

- ✅ F-4E Weapons Panel (backlit, engraved, rotary selectors)
- 🚧 RHAW Display (2.8" USB screen)
- 🔜 ADI Gauge (in development)
- 🔜 Custom Generic Switch Box

---

## 📌 Project Goals

- Create a **community-driven library** of open-source panel modules
- Support high-fidelity **aircraft-specific** replicas and **general-purpose** controls
- Keep costs low and quality high through thoughtful design and easy fabrication
- Encourage **modularity**, **reusability**, and **customization**

---

## 💬 Contributing

We welcome input from flight simmers, hardware tinkerers, 3D designers, and electronics pros.

- Submit new module ideas via [GitHub Issues](https://github.com/robgrady/snappanel/issues)
- Help refine designs or create new STL files
- Share photos of your builds to help others

See: [docs/how-to-contribute.md](docs/how-to-contribute.md)

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).

---

## ✉️ Contact

Created by [Rob Grady](https://github.com/robgrady)  
For questions, reach out via GitHub or email: rob@robgrady.com
