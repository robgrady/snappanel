# Independent desk carriers · Draft 0.2

[View both from the seat](https://robgrady.github.io/snappanel/?rig=desk#view=pilot&pods=LR) · [Left only](https://robgrady.github.io/snappanel/?rig=desk#view=all&pods=L) · [Right only](https://robgrady.github.io/snappanel/?rig=desk#view=all&pods=R) · [Inspect the jaws](https://robgrady.github.io/snappanel/?rig=desk#view=mount&pods=LR)

![Left and right independent desk carriers](../../../site/media/desk-pilot.jpg)

The base on each side uses two padded jaws at the front edge. The supports hold a 20-position rail pair at 60° above the desk and turn the face 15° toward the seat. There is no hinge, shared crossbar or connection between the two bases. The angle is fixed in this draft. The position sliders show how to move the complete bases before clamping.

| CAD study | Contents |
|---|---|
| [Desk-Left.step](Desk-Left.step) | Left base, two 8-row control modules and one removable four-row blank |
| [Desk-Right.step](Desk-Right.step) | Right base, two 10-row control modules |
| [Desk-Pair.step](Desk-Pair.step) | Both assemblies in the same coordinate system with a 25 mm thick reference desktop |

The plates are 208 mm wide, 280 mm deep and 6 mm thick. The example centerlines are 344 mm each side of the pilot, leaving 480 mm between the plates. The host plate stays square to the desk edge. The clamp screw centers sit 112 mm apart and 44 mm in from the front edge. Check underneath for obstructions, including the full handwheel and hand clearance. The 18–45 mm preview only moves the lower pads, screws and wheels.

## Wiring

Use independent harnesses. Route the leads to the upper exit on each carrier, away from the jaws. The web model shows the D8 contacts and a controller envelope. For an analog stick use the separate A6 connector for the two axes and D8 for the push switch. Review the [other interfaces](../Interface/) and measure cable bend, strain relief and plug access for the actual parts. The STEP study omits wiring. Only the viewer shows a keyboard for scale.

## Checks and limitations

Run `python Desk/desk.py` from R3.7 with the Source CAD dependencies. The script rebuilds the STEP files and the mesh data, checks selected intersections at the supports, rails, wings and studs, checks the nominal clamp travel at 18 mm, 25 mm and 45 mm, and reimports each STEP. The central desk is a reference solid. The two single files retain their positions relative to the seat centerline.

This is an envelope study for home simulators. Threads, joints, retention hardware, clamping strength, torsion, cable clearance and desk suitability require engineering and bench validation. The angle supports illustrate the proposed bearing surfaces. Select rated clamps for the measured desk and load. Independent HOTAS mounts carry flight-control loads.
