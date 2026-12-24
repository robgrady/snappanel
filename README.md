# SnapPanel

**SnapPanel** is an open-source, modular panel system for flight simulators — built to empower creators, DIYers, and virtual pilots with customizable, snap-together components that replicate real-world avionics and control panels.

Whether you're building a single desktop module or a full-blown cockpit, SnapPanel is designed to be:

- 🧩 **Modular** – Mix and match panels using standardized dimensions and mounting points.
- 🛠 **DIY-Friendly** – Designed for 3D printing, laser cutting, and hand assembly.
- 💡 **Electronics-Ready** – Compatible with controllers like Leo Bodnar boards, Raspberry Pi Pico, and DCS-BIOS.
- ✈️ **Aircraft-Specific or Generic** – Build panels that replicate real aircraft layouts or create your own functional controls.

## R3.6 integrated cockpit prototype

Rob and Brian designed this aircraft-neutral cockpit with two independently lifting consoles, optional outboard panel rows and a fixed front bridge for four displays and a UFC.

[![SnapPanel R3.6 cockpit with both rows installed](prototypes/R3.6/SnapPanel-R36-Overview.png)](prototypes/R3.6/)

[Download the project ZIP](https://github.com/robgrady/snappanel/archive/refs/heads/main.zip) · [Read the build guide](prototypes/R3.6/SnapPanel-R36-Guide.pdf) · [Browse the prototype](prototypes/R3.6/)

1. Extract the ZIP and open `prototypes/R3.6/SnapPanel-R36-Cockpit.html` locally in a WebGL 2 browser. Use **Entry** to raise a console or **Locks** to inspect the release positions.
2. Open `SnapPanel-R36-Station-Map.html` in the same folder to review the switch assignments and panel positions.
3. For a bench trial, start with the [fit coupon and four-button panel](prototypes/R3.6/Print/) and pages 7–10 of the guide. The [STEP models](prototypes/R3.6/STEP/), [editable source](prototypes/R3.6/Source/) and [check results](prototypes/R3.6/Checks/) are available for review.

**Prototype status** — The printed faces and fit coupon are for bench testing. The lifting frame, locks and fall protection still require physical verification before occupied use.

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
