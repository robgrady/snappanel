# Working on SnapPanel

Read [AI_MEMORY.md](AI_MEMORY.md) for the design decisions, source map, aircraft coverage and outstanding checks. Compare its dated baseline with the current branch and the latest request before acting.

- Apply the [builder standard](quality/BUILD-STANDARD.md) to new and revised components. Start with a part-specific fit sample and reusable parts, verify the installed neighbors, document failure recovery and keep independent physical replication separate from digital review.
- Follow [publication QA](quality/) for all content before pushing to a public repository or publishing releases. Keep drafts local. Verify claims against an independent inventory, inspect the actual deliverables, record limitations, check the staged release fingerprint and verify live behavior separately. A passing build alone does not authorize publication. Keep known holds visible at the point of download.
- Use the integrated R3.7 cockpit for current work. R3.8 and R3.9 are archived lift studies.
- Apply the [aircraft fidelity criteria](prototypes/R3.7/Pilot/Replica/) to every aircraft side, front, sight and instrument module. Use the correct variant and seat. Preserve geometry across multiple bays and label adaptations accurately. Check seated reach, visibility, hand travel and exit before claiming fit.
- Apply the [module build standard](prototypes/R3.7/Pilot/Replica/Workshop/#the-module-standard) to all new or revised modules. Keep PCB maps, per-option parts and wiring, print files, guides and test evidence together. Rebuild the workshop and verify in the browser when a replica source changes.
- Use [Print, Buy, Cut and Assemble](site/b1/#module-standard) across every aircraft, including all front panels, consoles, individual instruments and crew stations. Keep replica dials, scales and grips printable. Check actual part quantities against plate placements and links against released files. Report fit, powered and simulator evidence separately.
- Preserve the shared panel and connector interface across rig-specific mounts. Check the relevant generator and manifest before changing a published kit.
- Separate CAD, slicer, browser, bench and simulator evidence in handoffs. Record units with workshop dimensions.
- When a durable decision changes, keep the project memory current and link the evidence. Do not put private notes, credentials or local paths in the public repository.

The scheduled memory sync reviews changes on main. Keep the public summary under **Shared project memory** in sync with substantive engineering changes. Use the existing bullet format and stable topic names. The rest of the GitHub handoff remains the place for technical details. Never paste personal Notion notes here. See [the sync notes](AI_MEMORY.md#keeping-this-useful).
