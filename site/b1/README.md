# SnapPanel B1 • Module print sets

[Choose a module](https://robgrady.github.io/snappanel/bench/) · [Check the index](data/B1-index.csv) · [Download the kits](https://github.com/robgrady/snappanel/releases/tag/build-b1)

The [B2 extension](../b2/) supersedes the B1 PTID and auxiliary controls. Use the B2 mounting patterns and wiring for both.

## Module standard

The [replica fidelity rules](../../prototypes/R3.7/Pilot/Replica/) and [workshop checklist](../../prototypes/R3.7/Pilot/Replica/Workshop/#the-module-standard) apply to every aircraft, seat, front instrument and console. B1 adds four required lists to a new or revised module. A shared part is counted at every installation, even when a single STL supplies multiple controls. Keep geometry full-size and use multiple bays when necessary.

1. **Print** each replica-specific dial, scale, grip, pointer, cap and mounting part needed by the stated build. Provide a filename, quantity, reference, dimensions in mm, finish and exact placement or marked alternative. Display artwork alone does not satisfy a physical dial. A screen route can use the marked face as a removable trial insert. Preserve the plane, variant, seat and reference ID in the catalog, the assembled view and the individual viewer.
2. **Buy** ordinary hardware and electronics separately. Identify the interface, count, route, installation and open measurements. A purchased encoder still needs its printed replica grip. Avoid ordering the same support, dial or connector twice. Use soldered SP24-A boards inside wired modules and matched, coded WAGO 231 connectors at the service boundary. Separate native video, light and drive paths. Keep optional screen and physical routes distinct.
3. **Cut** list stock size, units, quantity, template and datum. For an installed loom measure actual bends and service travel. Use practical workshop precision. Preserve original filenames, thread callouts and exact manufacturer codes.
4. **Assemble** provide ordered instructions, orientation, tools and relevant diagrams, references, rear support, unpowered checks and failure criteria. Provide a printable guide, BOM and a route back to the exact part for feedback. Account for the selected support, the adjacent controls, cable exit and entry clearance.

A **passive fit trial** can be reviewed and printed before a donor is selected. **Build Ready** requires evidence for a named module, revision, build route, printer, hardware and physical assembly. For a functional claim also show measured donor fit, wired board and pin checks, protected power, travel and calibration. Record simulator version, host profile, indication and reconnect results before claiming simulator compatibility. Keep the result specific to the station and rig tested.

## What B1 covers

| Aircraft | Front seat | Rear seat | Distinct sets per aircraft |
| --- | ---: | ---: | ---: |
| F-4E | 86 pilot | 49 WSO | 135 |
| F-14B | 37 pilot | 33 RIO | 70 |
| F-14B(U) | 35 pilot | 35 RIO | 70 |

Both Tomcats share 30 pilot and 21 RIO designs. This gives **224 distinct sets**. Count each set once and the 452 plates hold 6,757 copies. The 216 new or revised mesh designs include optional pieces. The 26 marked round Tomcat inserts, 9 vertical strips, 100 indexed grips, 32 thumbwheels and 20 counter faces are installed at their corresponding control references. The count describes installations, with shared mesh files where applicable. The revised stack also includes wings, spacers, board carriers, stops and guard hardware.

F-4E updates include the engraved ADI hemispheres, separated cue layers, revised counter heights, extra pointers, bezel clips and matched lens dimensions. The Waltham trial uses the marked static dial. HSD and VDIG-R retain their H1 and D1 printable controls and gain display gauge options. The single knob over a dual control, fixed counter readings, needles on trial pivots and fixed legends are fit representations. Some control interfaces such as the rear stick breakout stop at the interface to a purchased control. A motor, display, live gear train, detent or working dual shaft still needs its own measured implementation. The cockpit shows illustrative wiring, animation and fasteners. Use the individual STL view for fabrication geometry. The SP24-A and WAGO system is unchanged.

The [P05 workshop](https://robgrady.github.io/f4e-pilot-panel/) remains its own build. Biggus, Des and the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) are building fully functional Phantom cockpits. Preserve their separate work, references and license notices. The R4 reference ZIP carries the original Phantom notices. B1 is a SnapPanel trial. The compact starter collections, original W2 drawings and other aircraft have their own release status.

## Using the kit

- Open Guide.pdf and BOM.xlsx first. Use the 3MF plates once **or** the individual STL quantities. Use Placements.csv to locate repeated copies. Check the bed maps at the back of the PDF. The plates contain geometry only. Re-slice at 100% in mm using the actual printer profile.
- Top plates group parts by base thickness. Paint the markings or check the layer preview before a color change. Test one small bore and the finest marked part first. Several faces approach a full 256 mm bed. Check edge exclusions, bed adhesion and support access.
- Positions uses selected assembly datums in mm. Phantom XY is centered with positive Y up. Tomcat XY starts at top left with Y down. Positive Z faces the user. Bed coordinates in Placements use lower left. Use the referenced mount drawing for drilling.
- Each original kit is frozen in Reference. Keep its wiring, original STEP files, artwork, drawings and attribution. Earlier quantities and replaced parts are superseded by B1. The B1 additions are editable in the Python generators and supplied as STL and arranged 3MF. Updated production STEP solids and complete powered mechanisms remain open.
- Select a part and choose **Report fit**. The draft contains the build, reference and part link. Record measurements in mm, a photo, the result and a retest. The builder chooses whether to submit.

## Evidence and limits

The release builder verifies hashes of the source archives, single watertight volumes, non-intersecting plate footprints with at least 4 mm separation, counts after reloading every 3MF and actual toolpath output. All 452 plates ran with an A1 0.4 mm profile, generic PLA, 0.2 mm layers and three walls in OrcaSlicer. No plate warnings were reported. Slicing.csv records results per kit. Geometry checks cover revised positioned Tomcat parts and selected Phantom stacks against their neighboring solids. The 11 lid and frame sizes also cleared one another in 5° samples through 100°. These samples do not check every switch, surrounding part, load, donor or real printed tolerance.

BOM generation reopens each workbook and compares its cells and print counts against the source schedule. The site build checks the active roster, binary assets, replacement meshes, print totals and 3MF copy counts. Browser checks cover all 224 build records and representative cockpit, assembly, mobile and individual download flows. Report a measured print result before promoting this revision. No physical fit, power, aircraft authenticity or DCS validation is claimed.

## Rebuilding

The Pages build uses the checked-in schedules, pooled STL data, PDFs and Excel workbooks. Run the normal site build in a fresh checkout. The four large W2 compilation files are preserved on the B1 release. The older Pages locations forward browser visitors to those files. Refresh their release assets if the W2 source changes.

For a fabrication rebuild, work in a new scratch directory. Set SITE to the checkout's absolute site directory. Extract baseline.zip there to get kits.json. Place the frozen F-4E R4 archives under phantom/ and T1 and H1 archives under tomcat/ with the filenames in each download URL. VDI D1 is already under site/vdi. Set FP04 to the full path of phantom/FP-04-R4.zip. Keep the earlier releases immutable. The geometry scripts use Python 3.12 with trimesh, numpy, shapely, manifold3d, matplotlib, contourpy, Pillow, reportlab and pypdf. The slicer adapter reads the installed macOS OrcaSlicer profiles. The Excel exporter needs Node with @oai/artifact-tool available to the copied script.

Run the following in order. The packaging scripts write the revision data under SITE/b1. Review the affected files and regenerate both the site and the release index before publication.

~~~sh
python3 -B "$SITE/b1/t1.py"
python3 -B "$SITE/b1/globe.py"
python3 -B "$SITE/b1/build.py"
python3 -B "$SITE/b1/verify.py"
python3 -B "$SITE/b1/phantom.py"
python3 -B "$SITE/b1/guard.py"
python3 -B "$SITE/b1/plates.py"
python3 -B "$SITE/b1/check_slice.py"
python3 -B "$SITE/b1/records.py"
cp "$SITE/b1/books.mjs" .
node books.mjs
python3 -B "$SITE/b1/guides.py"
python3 -B "$SITE/b1/pack.py"
python3 -B "$SITE/b1/live.py"
~~~

Compare publish/B1-index.csv with the individual archives and verify every remote digest before making a revision public. Regenerate in a fresh directory for each revision. Keep old build links stable.
