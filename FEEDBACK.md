# How we learn from builds

[Roadmap](https://robgrady.github.io/snappanel/roadmap/) · [Report a test](https://robgrady.github.io/snappanel/roadmap/#test) · [Compare attempts](https://robgrady.github.io/snappanel/roadmap/#reports) · [Print a bench card](https://robgrady.github.io/snappanel/roadmap/test-card.pdf) · [All issues](https://github.com/robgrady/snappanel/issues?q=is%3Aissue)

A result belongs to a **part, revision, host and test stage**. A WAGO plug may fit in a printed tray yet be impossible to release under the installed panel. Report these as separate attempts. A result on MTS does not establish SimFab fit.

## Builders

1. Pick a feature. Open its trial and pass condition. Record the file version or commit, part ID, host model and relevant dimensions in mm. For DCS, include the aircraft, simulator version, controller and binding.
2. Run only a test appropriate to your equipment and experience. If anything drops, binds, overheats, pinches or loses retention, stop and flag the hazard. Never repeat a hazardous failure to gather evidence. Keep load and entry trials unoccupied and independently restrained pending qualified review.
3. Select the actual stage and outcome. Include what you tried, what you expected and what happened. Report uneventful successes too. For an idea or a 3D-only observation, use the cockpit’s **Give feedback** note instead.
4. Review the draft. Choose **Continue on GitHub**, sign in, attach any redacted photos and submit the issue. Keep the generated headings and metadata intact. For long drafts, use **Copy report** and paste it into the body. If a report does not appear after refreshing, check the issue and its formatting before resubmitting.
5. To share privately, use the email option. The public board cannot read email. Maintainers should obtain permission before sharing an anonymized result. Do not include addresses, private links, serial numbers or credentials in a public issue.
6. For a corrected part, choose **Report retest** on the previous report and give the new revision. Keep the first attempt intact. A follow-up comment can clarify an observation, but it does not add a new test result.

| Outcome | Use when |
| --- | --- |
| Works | The stated check passed for this setup without a workaround. |
| Partial | Only some functions passed, or a workaround was required. Describe the workaround. |
| Failed | The attempt completed and the expected behavior was absent. |
| Blocked | A missing part, unsafe condition or other obstacle prevented completion. Explain what would unblock it. |

## Maintainer review

**Proposed cadence.** Check new issues weekly and before releasing a changed part. Escalate any safety flag immediately on discovery. The affected configuration stays on hold until reviewed. Use [GitHub’s repository notification controls](https://docs.github.com/en/account-and-profile/managing-subscriptions-and-notifications-on-github/setting-up-notifications/configuring-notifications) to follow issues directly. The public dashboard updates on load or Refresh.

| Action | Maintainer responsibility | Issue label |
| --- | --- | --- |
| Triage | Link the feature ID and correct setup. Ask for missing reproduction steps or measurements. | `sp-needs-info` |
| Stop | Isolate a suspected hazard. Flag the affected revision and document what must be resolved. | `sp-stop` |
| Reproduce | Record an independent attempt, including conditions where the issue does not appear. | `sp-reproduced` |
| Change | Assign an accepting contributor, link the fix and affected print files, identify the new revision and request a repeat on the same setup. | `sp-retest` |
| Review | Link the new report in the original issue. Record who checked the evidence and which configurations passed or remain open. | `sp-reviewed` |

Use one review label at a time. Retain a stop label until qualified review records the disposition. The builder's original safety flag stays visible in the history. Closing an issue preserves its result. Use `duplicate` for repeat posts of the **same** attempt and `invalid` for unrelated or unusable entries. Distinct failed attempts remain valuable.

**Decision rule for the roadmap.** A credible safety concern or a blocked core interface takes precedence over expansion. Reproduce other failures before changing the standard. Two independent builders encountering the same problem on the same revision warrant a priority review. Promote a specific claim to independently repeated only after two independent successful builds on matching revisions, with evidence linked and no unresolved blocker. Verify each claimed host and stage separately. No number of reports constitutes structural, electrical or safety approval.

**Close the loop.** Record a brief disposition in the issue with the affected versions, cause, correction or deferral, linked change and retest result. For a repaired issue, link both reports and the new build files before closing as fixed. If the retest still fails, keep the defect open. Update the feature and the shared memory only for a durable, reviewed change. Keep the reason for any reordering.

## What the board counts

The board reads [public repository issues](https://docs.github.com/en/rest/issues/issues#list-repository-issues) in most-recently-updated order, including open and closed attempts. Only complete SnapPanel build report v1 bodies with a known feature ID and a hands-on stage enter the totals. Browser checks, CAD studies, feature requests, comments and pull requests are separate. The dashboard counts attempts, including retests, rather than unique builders. Compare by feature, stage, rig and revision before drawing conclusions. A blank history means no qualifying evidence yet.

The board checks up to 500 recent entries and identifies a capped view. When GitHub cannot be reached, it hides the counts and links to the issue tracker. No tokens are embedded in the site. Dashboard filters work in the browser. [GitHub's draft URLs](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-an-issue#creating-an-issue-from-a-url-query) and email links open a draft for the builder to submit.

The [report formatter and reader](site/reports.mjs) share one format. Keep old field names and feature IDs readable across releases. Test with synthetic reports only on a local server. Never seed the public board with invented builds.
