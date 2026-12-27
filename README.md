# SnapPanel

SnapPanel is an open-source panel system for home flight simulators. Plan a cockpit, print a module and connect it to a matching bay on a MONSTERTECH MTS, SimFab or desk setup.

**[Start a build](https://robgrady.github.io/snappanel/picker/)** · [Try a builder scenario](https://robgrady.github.io/snappanel/picker/#examples) · [Picker guide](site/picker/)

**[Open the 3D cockpit](https://robgrady.github.io/snappanel/)** · [Plan your consoles](https://robgrady.github.io/snappanel/planner/) · [Plan around a monitor](https://robgrady.github.io/snappanel/screen/) · [27″ prototype](https://robgrady.github.io/snappanel/frame/) · [Build a panel](https://robgrady.github.io/snappanel/build/) · [Browse by aircraft](https://robgrady.github.io/snappanel/aircraft/)

**[Builder standard](quality/BUILD-STANDARD.md)** · [Try one strap and bar first](https://robgrady.github.io/snappanel/hardware/#short). Pause the original 06 tray instruction at LI1 and LI2. Use the SP8-A kit on an unpowered R3.7 bench only. Keep E1 and E2 separate from installed R3.7 trays. Recheck F27 adapters with revision 2. The SimFab surround requires bare R3.7 side tubes and excludes the FP 0.1 bridge.

Choose your rig and aircraft in the cockpit. Use **Arrange** to move a panel, **Entry** to see the console lift or **More views** to inspect wiring and mounts.

**These designs are prototypes.** Check fit and wiring on the bench. The lifting frame, locks and fall protection still need physical verification before occupied use. [Report a build test](https://robgrady.github.io/snappanel/roadmap/#test)

**[Check quality and open issues before building](https://robgrady.github.io/snappanel/quality/)** · B2 A-10C II HG-X1, HG-X5, HG-A3 and HG-A4 are on hold for control gaps. Use those files for reference only. The [review procedure](quality/) covers every publication.

## Current digital trials

- [A-10C II pilot · B3](https://robgrady.github.io/snappanel/hog/) covers both MFCDs, the UFC and the CDU. Start with [HG-Q](https://robgrady.github.io/snappanel/hog/HG-Q.zip) and the [Bambu H2C settings](site/hog/H2C.md). The [four kits](site/hog/) are for unpowered fit review. Older cockpit placements and B2 holds remain unchanged.
- [MTS](https://robgrady.github.io/snappanel/entry3/?rig=mts&side=R) · [SimFab](https://robgrady.github.io/snappanel/entry3/?rig=sf&side=L) · In the [E3 study](site/entry3/), lift the console and its beam, then swing the HOTAS. Choose **Fit notes** for the measurement card. Both concepts require a replacement chassis. Fabrication and occupied use remain on hold.

## Inspect a trial set

[Browse the B2 kits](https://github.com/robgrady/snappanel/releases/tag/build-b2) · [B2 coverage and test procedure](site/b2/) · [Check the 20 PTID keys](https://robgrady.github.io/snappanel/bench/?trace=1#rio-ptid)

B2 adds the A-10C II, F-100D, F-16C, F/A-18C and the F-4N ACLS. Counts include alternative fits and 52 shared starter adaptations. Use B2 for the F-14B(U) RIO PTID and auxiliary keypad. Their previous carrier, wiring and drilling patterns are superseded.

[Choose an aircraft and crew station](https://robgrady.github.io/snappanel/bench/) · [B1 kits](https://github.com/robgrady/snappanel/releases/tag/build-b1) · [Build standard and evidence](site/b1/)

Use **Print, Buy, Cut and Assemble** for every module. B1 covers 135 F-4E pilot and WSO designs and 89 F-14B and F-14B(U) pilot and RIO designs. Select an STL to inspect the actual part and report a fit result. Print the supplied 3MF plates once or use the counted STL list. Standard hardware and electronics can be bought. The dial faces and indexed grips belong in the print set. These are passive fit trials. Check the original nested references for wiring and alternative mechanisms.

## Guides and downloads

<details>
<summary><strong>Plan · Cockpit layouts, rigs and entry</strong></summary>

## Integrated cockpit · R3.7

[Open the cockpit](https://robgrady.github.io/snappanel/) · [Play the right console motion](https://robgrady.github.io/snappanel/MTS-Integrated-Entry.mp4) · [See the MTS hardware overlay](https://robgrady.github.io/snappanel/MTS-Fit-Overlay.png) · [Compare equipment in 3D](https://robgrady.github.io/snappanel/?rig=mts&gear=11u11#view=equipment&layer=cockpit&cam=0.64577,0.50615,1,2510,0,472,18)

[![Closed and raised positions of the integrated right console](site/media/MTS-Integrated.png)](https://robgrady.github.io/snappanel/)

The cockpit opens on the March 2025 MTS base frame. Both rows on each side share a frame with the flight controls. The right stick and forearm rest travel with the right console while the front panel stays in place. Choose **Play right entry** in Overview to see the motion.

**Check MTS fit** shows the installed HOTAS mounts, desk and monitor in a static comparison. Orange marks accessory parts that overlap the original supports at the selected settings. **Right HOTAS detail** isolates the connection below the controller. The example uses a standard desk outline pending measurement. Keep the printed R3.9 gauge off this assembly. It belongs to a different bracket study. Verify real fit, load capacity and entry protection before any occupied use.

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

The full rigs share the console geometry. The [desktop setup](prototypes/R3.7/Desk/) has separate left and right clamps. [See the pilot view](https://robgrady.github.io/snappanel/?rig=desk#view=pilot&pods=LR) and move each base to suit your reach. Inspect **Mounts** to see what changes. Each assembly has its own STEP file. The previous [R3.6 study](prototypes/R3.6/) remains available.

Rob and Brian designed this aircraft-neutral cockpit with two independently lifting consoles, optional outboard panel rows and a fixed front bridge for four displays and a UFC.

[![SnapPanel R3.7 cockpit with both rows installed](prototypes/R3.7/SnapPanel-R37-Overview.png)](https://robgrady.github.io/snappanel/)

1. Open the cockpit in your browser. Try **Entry** to raise either console or **Locks** for a close look at the mechanism. No account or installation is needed to explore.
2. Use **Copy view link** to share your setup, or choose **Give feedback** to include it with a public GitHub issue or an email to Rob. Only posting an issue requires a GitHub account.
3. For a bench trial, start with the [fit coupon and four-button panel](prototypes/R3.7/Print/) and pages 7–10 and 13 of the guide. Try one 231-608 and one 231-108/037-000 at RI1 before buying a full set.

[Browse the full prototype](prototypes/R3.7/) · [Download the project ZIP](https://github.com/robgrady/snappanel/archive/refs/heads/main.zip) · [STEP models](prototypes/R3.7/STEP/) · [Editable source](prototypes/R3.7/Source/) · [Check results](prototypes/R3.7/Checks/)

**Open floor in 3D** &nbsp; [MTS](https://robgrady.github.io/snappanel/entry/?rig=mts&side=R) · [SimFab](https://robgrady.github.io/snappanel/entry/?rig=sf&side=L) · [Compare bases](https://robgrady.github.io/snappanel/entry/?view=frame&p=1) · [26-second video](https://robgrady.github.io/snappanel/entry/floor.mp4) · [Geometry and checks](site/entry/)

E2 carries the structure under the seat and at the ends of the opening. Choose **Open + test** to raise both rows and the beam, park the HOTAS and slide a shoe gauge in from the side. Select **E1** to see where the earlier design blocks the gauge. Both E2 bases require custom supports and physical validation. The R3.7 release below retains its original motion.

</details>

<details>
<summary><strong>Build · Step-by-step guides, print files and wiring</strong></summary>

## Cockpit and build guides

**Build your first panel in 3D** &nbsp; [VP-04 autopilot · 44 steps](https://robgrady.github.io/snappanel/build/) · [HG-02 TACAN · 83 steps](https://robgrady.github.io/snappanel/build/HG-02.html) · [Bench guide and offline files](site/bench/)

[VP-04 paper guide](https://robgrady.github.io/snappanel/build/VP-04-Paper.pdf) · [VP-04 print pack](https://robgrady.github.io/snappanel/build/VP-04-Print.zip) · [HG-02 paper guide](https://robgrady.github.io/snappanel/build/HG-02-Paper.pdf) · [HG-02 print pack](https://robgrady.github.io/snappanel/build/HG-02-Print.zip)

[Mount the board in 3D](https://robgrady.github.io/snappanel/pcb/carrier/) · [C1 trial kit](https://robgrady.github.io/snappanel/pcb/carrier/SP24-C1.zip)

[SP24-A solder board](prototypes/R3.7/PCB/) · [Choose a module and print the pad map](https://robgrady.github.io/snappanel/pcb/) · [Full-size trial and build sheet](https://robgrady.github.io/snappanel/pcb/SP24-A.pdf)

[Hardware B workshop](https://robgrady.github.io/snappanel/hardware/) · [Fit guide](https://robgrady.github.io/snappanel/hardware/Fit-guide.pdf) · [A-10C II wiring view](https://robgrady.github.io/snappanel/?rig=mts&aircraft=kitHG#view=wire)

Test the 6.9 mm printed wings with the new stud gauge. The SP12-Tray holds up to two digital pairs and one analog pair under a 12-row side panel. Keep the original single-pair tray for 10 or 12 rows. Use the SP8-A study for paired eight-row trials only. Confirm fit and retention on actual hardware before use.

**[Replica workshop · 81 module guides](https://robgrady.github.io/snappanel/workshop/)** · [723-page PDF](https://robgrady.github.io/snappanel/workshop/SnapPanel-Workshop.pdf) · [All print and wiring kits](https://robgrady.github.io/snappanel/workshop/SnapPanel-Workshop.zip) · [Module standard](prototypes/R3.7/Pilot/Replica/Workshop/#the-module-standard)

Start with [F-14B(U) UHF 1](https://robgrady.github.io/snappanel/workshop/#uhf) or [DFCS](https://robgrady.github.io/snappanel/workshop/#dfcs). W2 includes numbered drawings, point-to-point wiring, board maps, mirrored plug views, BOMs and bench procedures. Choose screen or physical readouts where applicable. The designs await measured hardware, installed fit and simulator testing.

**[Plan both consoles and save a PDF](https://robgrady.github.io/snappanel/planner/)** · [Tomcat master light](https://robgrady.github.io/snappanel/planner/#lights) · [Front instruments](https://robgrady.github.io/snappanel/planner/#left) · [Aircraft design rules and fit patterns](prototypes/R3.7/Pilot/Replica/)

Start with the aircraft panel and use multiple bays or a separate mount where needed. The planner includes 81 provisional reference studies and the existing compact library. It checks row allocation and compares the layout with your own seated measurements. Print the paper patterns first.

## Pilot workshop 02

[Explore all four pilot cockpits](https://robgrady.github.io/snappanel/pilot/) · [Build guide and sources](prototypes/R3.7/Pilot/)

Load an F-4E, F-14B(U), F-100D or A-10C II. Each set fills 16 side stations and the nine front bays and adds a separately supported sight. Choose a module for its STL, STEP, 3MF, controls, wiring and instrument card. All instruments show static illustrations. Physical fit and simulator integration remain to be checked.

## Printable side controls

[Browse the aircraft panel library](https://robgrady.github.io/snappanel/modules/) · [Workshop book](https://robgrady.github.io/snappanel/modules/Workshop.pdf) · [CAD and sources](prototypes/R3.7/Modules/)

Build five controls for the Phantom, Tomcat or Viper. The 16 faces cover radio, TACAN, approach, autopilot and lighting with both naval and shore options for the Phantom. Choose a rig and **Load five in 3D**, or mix aircraft in **Arrange**. Use the 12-row outer positions on either side. Start with the fit coupon and check your hardware on the bench.

## One panel across different rigs

[Compare mounts and plugs](https://robgrady.github.io/snappanel/interface.html) · [Read draft 0.2](prototypes/R3.7/Interface/) · [Download the workshop sheet](https://robgrady.github.io/snappanel/interface.pdf)

The same panel and plug travel together between matching bays. MONSTERTECH MTS, SimFab and desk rigs can each use their own brackets and harnesses. The draft covers three side-panel sizes with separate ports for switches, 12 V power, dimmable lighting, analog controls, USB and HDMI. [Build a connector list](https://robgrady.github.io/snappanel/interface.html#ports). [Try moving the lighting panel to the right](https://robgrady.github.io/snappanel/?rig=mts#view=arrange&lights=right). Only the input board and simulator bindings change. The physical transfer test is still open.

## 🚀 Getting Started

Open a guide, select one module revision and print its test piece. Check the chosen board, connector and pin map against that kit before assembling the panel.

## 🛠 Example Modules

- [F-4E P05 weapons panel](https://robgrady.github.io/f4e-pilot-panel/)
- [Radar warning receiver](https://robgrady.github.io/snappanel/front/lab/)
- [Attitude director indicator](https://robgrady.github.io/snappanel/front/adi/)
- [Four-button switch panel](prototypes/R3.7/Print/)

</details>

<details>
<summary><strong>Aircraft · Panels, 3D models, print files, wiring and guides</strong></summary>

Choose an aircraft, then search for a panel or filter by location. The library keeps aircraft variants and kit editions separate.

| Aircraft | Available in the library |
| --- | --- |
| [F-4E Phantom II](https://robgrady.github.io/snappanel/aircraft/#f4e) | Pilot and WSO assemblies, P05, OpenPhantom references and compact kits |
| [F-4N Phantom II](https://robgrady.github.io/snappanel/aircraft/#f4n) | Naval ACLS adaptation in the mixed F-4 set |
| [F-14B Tomcat](https://robgrady.github.io/snappanel/aircraft/#f14b) | Side kit and starter layout |
| [F-14B(U) Tomcat](https://robgrady.github.io/snappanel/aircraft/#f14bu) | [VDIG-R interactive model and D1 fit kit](https://robgrady.github.io/snappanel/vdi/), replica studies and pilot kit |
| [F-16C Viper](https://robgrady.github.io/snappanel/aircraft/#f16c) | MISC replica, side kit, autopilot walkthrough and starter layout |
| [F/A-18C Hornet](https://robgrady.github.io/snappanel/aircraft/#fa18c) | Starter layout only |
| [F-100D Super Sabre](https://robgrady.github.io/snappanel/aircraft/#f100d) | TACAN replica and pilot kit |
| [A-10C II Thunderbolt II](https://robgrady.github.io/snappanel/aircraft/#a10cii) | TACAN replica, pilot kit and TACAN walkthrough |

### F-4E pilot, WSO and earlier studies

**[F-4E print bench B1 on R4](https://robgrady.github.io/snappanel/front/print/#FP-30)** · [135 mount kits](https://github.com/robgrady/snappanel/releases/tag/f4e-r4) · [Mechanical and electrical interfaces](site/phantom/r4/)

Select **Print & mount** in the cockpit to inspect the face, receiver, rear support and detachable WAGO tail. Open Start-here.pdf before printing. These are unpowered fit studies. The 44 mm side shield gap needs a separate board location.

**[F-4E component workshop R3](https://robgrady.github.io/snappanel/front/assembly/)** · [Download 135 R2 fit kits](https://github.com/robgrady/snappanel/releases/tag/f4e-r2) · [R2 review register](https://github.com/robgrady/snappanel/releases/download/f4e-r2/F-4E-Review.pdf)

[Pilot panel](https://robgrady.github.io/snappanel/front/phantom/?view=panel) · [WSO panel](https://robgrady.github.io/snappanel/front/phantom/?seat=wso&view=panel) · [Waltham clock](https://robgrady.github.io/snappanel/front/assembly/#FP-30) · [R3 files](https://github.com/robgrady/snappanel/releases/tag/f4e-r3)

Pick an instrument in either cockpit and use **Inspect parts**. Both views share the same 135 assemblies. P05 keeps its own workshop. [R3 checks and remaining fidelity work](site/phantom/r3/)

Choose a control and open its layers. Trace individual leads under Wiring. Use Feedback to record the part, measurement or result. [R2 evidence and limits](site/phantom/r2/)

**[F-4E tandem on MTS](https://robgrady.github.io/snappanel/tandem/)** · [SimFab](https://robgrady.github.io/snappanel/tandem/?rig=sf) · [Coupling CAD](prototypes/R3.7/Front-Panel/Tandem/) · [49 WSO workshop kits](prototypes/R3.7/Front-Panel/PH-WSO/W2/)

**[F-4E WSO rear station](https://robgrady.github.io/snappanel/front/phantom/?seat=wso)** · [SimFab DMAS](https://robgrady.github.io/snappanel/front/phantom/?seat=wso&rig=sf&variant=dmas) · [Rear cockpit design notes](prototypes/R3.7/Front-Panel/PH-WSO/)

**[F-4E front assembly in 3D](https://robgrady.github.io/snappanel/front/phantom/)** · [DMAS comparison](https://robgrady.github.io/snappanel/front/phantom/?variant=dmas&view=nav) · [SimFab pilot](https://robgrady.github.io/snappanel/front/phantom/?rig=sf) · [Nine removable clusters and fit notes](prototypes/R3.7/Front-Panel/PH-Deck/)

**[F-4E pilot edition · 48 modules](https://robgrady.github.io/snappanel/workshop/#PH-comm)** · [F-4E manual](https://robgrady.github.io/snappanel/workshop/SnapPanel-F-4E.pdf) · [F-4E kits](https://robgrady.github.io/snappanel/workshop/SnapPanel-F-4E.zip) · [Side planner](https://robgrady.github.io/snappanel/planner/#PH-study) · [Front index](https://robgrady.github.io/snappanel/planner/#PH-director)

**[Review 135 F-4E assemblies in 3D](https://robgrady.github.io/snappanel/front/review/)** · [Instrument atlas](https://robgrady.github.io/snappanel/front/instruments/) · [Download R1 studies](https://github.com/robgrady/snappanel/releases/tag/f4e-instruments-r1)

Pick a station, select an assembly and choose Explode. Click a part to isolate it, then copy the link or open a feedback draft. Only the pilot ADI includes a comparison with a hardware photo. The assemblies remain simulator studies. [Review criteria](site/phantom/Review.md)

**[Real ADI and 3D model](https://robgrady.github.io/snappanel/front/adi/)** · [FP-04 R1 fit trial](prototypes/R3.7/Front-Panel/PH-03/ADI/) · [F-4E rebuild register](prototypes/R3.7/Front-Panel/PH-03/ADI/Rebuild.csv)

**[F-4E pilot component bench](https://robgrady.github.io/snappanel/front/components/)** · [Visual catalog](https://github.com/robgrady/snappanel/releases/download/f4e-pilot-03/Face-Review.pdf) · [All pilot downloads](https://github.com/robgrady/snappanel/releases/tag/f4e-pilot-03) · [63 fit kits and build guides](prototypes/R3.7/Front-Panel/PH-03/) · [P05 workshop](https://robgrady.github.io/f4e-pilot-panel/)

**[F-4E WSO component bench](https://robgrady.github.io/snappanel/front/wso/)** · [Visual catalog](https://github.com/robgrady/snappanel/releases/download/f4e-wso-02/WSO-Review.pdf) · [Rear kits, guides and 3D files](https://github.com/robgrady/snappanel/releases/tag/f4e-wso-02)

**[PH-X2B in 3D](https://robgrady.github.io/snappanel/front/gauges/)** · [Full front](https://robgrady.github.io/snappanel/front/gauges/?view=full) · [Case clearance](https://robgrady.github.io/snappanel/front/gauges/?view=section) · [Remove the panel](https://robgrady.github.io/snappanel/front/gauges/?view=service) · [Bench fit kit](https://robgrady.github.io/snappanel/front/gauges/PH-X2B-Fit.zip)

The new X2 face places Des’s OpenPhantom altimeter and VVI above the intact beam. The cases clear it by 11.7 mm and 24.5 mm in CAD. Physical fit and clamp loads remain unverified. [Review the design](prototypes/R3.7/Front-Panel/PH-X2/)

**Front panel and RWR** &nbsp; [Phantom in 3D](https://robgrady.github.io/snappanel/front/lab/) · [Universal F3](https://robgrady.github.io/snappanel/front/lab/?mode=std) · [Exploded assembly](https://robgrady.github.io/snappanel/front/lab/?view=parts) · [Printable kit](https://robgrady.github.io/snappanel/front/lab/RW-01-Kit.zip) · [OpenPhantom comparison](https://robgrady.github.io/snappanel/front/lab/?view=op)

The RW-01 bezel and back clamp through the existing PH-X4 aperture or a dedicated F3 face. Start with the coupon and a paper target. [Fit evidence and build notes](prototypes/R3.7/Front-Panel/RWR/).

</details>

<details>
<summary><strong>Project · Panel standard, source files and archived mounts</strong></summary>

## Building with SnapPanel

Whether you're building a single desktop module or a full-blown cockpit, SnapPanel is designed to be:

- 🧩 **Modular** – Mix and match panels using standardized dimensions and mounting points.
- 🛠 **DIY-Friendly** – Designed for 3D printing, laser cutting, and hand assembly.
- 💡 **Electronics-Ready** – Compatible with controllers like Leo Bodnar boards, Raspberry Pi Pico, and DCS-BIOS.
- ✈️ **Aircraft-Specific or Generic** – Build panels that replicate real aircraft layouts or create your own functional controls.

[Project memory for contributors and AI assistants](AI_MEMORY.md) · Design decisions, current kits, source files and open checks

## Archived mounting studies

R3.8 and R3.9 moved the panel rows onto separate lift frames. The main viewer uses the integrated R3.7 cockpit. Previous study links still open their own models.

- [R3.8 platform](prototypes/R3.8/) · [3D study](https://robgrady.github.io/snappanel/studies.html?rig=mts&gear=11u11#view=retrofit)
- [R3.9 direct mounts](prototypes/R3.9/) · [3D study](https://robgrady.github.io/snappanel/studies.html?rig=mts&gear=11u11#view=direct) · [Printed gauge](prototypes/R3.9/Right-Bracket/)

Workshop descriptions include units and use whole millimeters or one decimal when needed. Use the unrounded CAD for reference geometry.

## 🔧 What’s Inside

The SnapPanel project repository includes:

- **📄 Documentation** – Design standards, mounting specs, wiring diagrams, and assembly instructions.
- **📦 Modules** – STL files, wiring guides, and BOMs for each panel module (e.g., F-4 Weapons Panel, RHAW Display, ADI).
- **🧠 Ideation** – Early concepts, brainstorms, and community-submitted ideas for future modules.
- **📸 Assets** – Diagrams, sketches, UI concepts, and branding visuals.
- **🖥 Electronics** – Pinouts, microcontroller configuration, and firmware concepts.

## 🧱 Modular Standards

SnapPanel modules conform to a consistent spec for mechanical and electrical integration, including:

- DZUS-style hole spacing and panel width options
- M3/M4 mounting compatibility
- Unified enclosure frame sizes for single and double-height panels
- Designed to fit T-slot extrusion rigs and desk mounts

[Mechanical and electrical specifications](prototypes/R3.7/Interface/)

</details>

<details>
<summary><strong>Contribute · Roadmap, build reports and feedback</strong></summary>

## Design roadmap and build reports

[Explore the roadmap](https://robgrady.github.io/snappanel/roadmap/) · [Report an actual test](https://robgrady.github.io/snappanel/roadmap/#test) · [Compare build reports](https://robgrady.github.io/snappanel/roadmap/#reports)

Start with one supported bay. Check wing clearance, WAGO access and controller mapping, then record the result against the exact part, rig and revision. Keep successes and failures visible. Use a linked retest for a changed part. The [roadmap](ROADMAP.md) gives each feature a trial and a pass condition. The [review guide](FEEDBACK.md) explains how reports lead to fixes.

## 📌 Project Goals

- Create a **community-driven library** of open-source panel modules
- Support high-fidelity **aircraft-specific** replicas and **general-purpose** controls
- Keep costs low and quality high through thoughtful design and easy fabrication
- Encourage **modularity**, **reusability**, and **customization**

## 27-inch monitor surround

**Key contributor · Stewmanji** proposed a modular setup built around a 27-inch display. [Inspect the F27-A frame](https://robgrady.github.io/snappanel/frame/) on a desk, MTS or SimFab, [open the illustrated guide](https://robgrady.github.io/snappanel/frame/F27-Guide.pdf) or [get the unpowered fit kit](https://robgrady.github.io/snappanel/frame/F27-Kit.zip). Keep the screen independently supported. The 4040 reference and alternate sections require physical checks. Commercial devices use measured patterns. See the [design notes](site/frame/).

## 💬 Contributing

We welcome input from flight simmers, hardware tinkerers, 3D designers, and electronics pros.

- Submit new module ideas via [GitHub Issues](https://github.com/robgrady/snappanel/issues)
- Help refine designs or create new STL files
- Share photos of your builds to help others

[How to report a test or suggest a change](FEEDBACK.md)

</details>

## OpenPhantom Cockpit Project

[Explore the original hardware in 3D](https://robgrady.github.io/snappanel/front/openphantom/) · [Credits, revision and review findings](site/phantom/open/) · [Printable review](https://github.com/robgrady/snappanel/releases/tag/openphantom-review-1)

The dedicated team behind the [OpenPhantom Cockpit Project](https://github.com/Biggus22/OpenPhantom) is working to build fully functional F-4 Phantom simulator cockpits for DCS World. Their goal is to make a complete cockpit practical to build at home.

Thanks to [Biggus (Biggus22)](https://github.com/Biggus22) for the pilot panels and X27 stepper board files, and to [Des (Des-mundo)](https://github.com/Des-mundo) for the altimeter and vertical-speed indicator models we used to check the space behind the front panel. [See the team’s designs and our measurements](prototypes/R3.7/Front-Panel/RWR/CREDITS.md)

## 📜 License

This project is licensed under the [MIT License](LICENSE).

## ✉️ Contact

Created by [Rob Grady](https://github.com/robgrady). For questions, open a [GitHub issue](https://github.com/robgrady/snappanel/issues) or email rob@robgrady.com.
