# Candidate A: macOS recovery validation

Status: **preparation only, not release acceptance**. Candidate A is Beta
`2026.12.12.0122` UTC. Its exact build commit, Actions run, artifact ID, size,
SHA-256 and signing evidence must accompany the handoff. No public release,
published download links or update-feed changes are authorized by this plan.

This preparation supersedes A `2026.12.12.0108`: its macOS job passed but the
Windows job failed a test assertion that assumed POSIX path separators. The
test now checks the staging parent with the platform's path API; no updater
behavior changed. Retain that failed run and its artifacts as superseded
evidence, not as an accepted candidate. This is still A, not validation target B.

## Included source

- `2fcaaca`: prepare and verify a complete same-volume staging bundle before replacement.
- `09d74e4`: distinguish unchanged/restored/incomplete recovery; retain the exact
  backup path and never automatically open an unconfirmed recovery destination.
- `20a02d6`: separate Chat/Your turn overlap fix, retained in history.
- `d2b009b`: controlled concurrent Dock-launch release gate.

Build through **Desktop installers**, explicitly with `notarized=true`. Both
macOS and Windows jobs, plus source verification, must pass for this exact
commit. Do not invoke **Publish verified Desktop artifacts**: it publishes the
draft at its final step and has no draft-only mode. Actions artifacts are
authenticated downloads in a public repository, not confidential storage.
They expire; record their immutable run/artifact IDs and retention date.

## Prerequisites and transport blockers

Use a disposable Apple Silicon test Mac or an explicitly designated isolated
environment. A second account alone does **not** isolate `/Applications` or
system Gatekeeper state. Do not overwrite the affected user's app, copy their
workflow data, create accounts or install virtualization infrastructure.

The shipping updater discovers public official GitHub releases, rejects drafts,
and cannot use Actions artifacts. A can be bootstrapped from an authenticated
browser download, but **A→B through the actual UI is blocked** until an approved
official delivery path for B exists. Do not inject a fake release, redirect the
feed, remove digest validation or publish B under this preparation authority.

## Bootstrap A — must pass before preparing B

1. Record test environment, OS/architecture and empty synthetic data locations.
   Confirm no updater or other Hyperion installation is running there.
2. Download the exact successful Actions artifact in a browser, extract its DMG
   normally and record URL, artifact/run IDs, source commit, SHA-256 and size.
   Check actual quarantine metadata; an agent CLI download is not evidence of
   a browser/quarantined first launch. If extraction does not preserve it,
   record a blocked browser gate; do not manufacture evidence or strip attributes.
3. Run `hdiutil verify`; mount read-only and verify bundled public CalVer,
   `codesign --verify --deep --strict`, Developer ID/Team ID, `stapler validate`
   and `spctl --assess --type execute`. Compare packaged updater files against
   the candidate commit. These checks alone do not establish launch success.
4. In the isolated test environment only, copy A to `/Applications/Hyperion.app`
   using the normal installation path; launch normally through Finder. Capture
   Gatekeeper outcome and actual signed public CalVer. Do not force opening.
5. Confirm usable canvas and theme persistence with synthetic workflow/draft
   data. Preserve evidence and report bootstrap pass/fail. Stop on rejection.

## A→B — only after bootstrap and new delivery authorization

Prepare a distinct later UTC CalVer B through the same official signed workflow.
A must already contain the new helper: updating from an older installed Beta
does not test this replacement implementation. Verify B's exact official asset
and digest/provenance before the test; the real UI must discover it normally.

On the isolated Mac, choose **Update and restart** in A with explicit consent.
Record download, verification, staging, backup/commit, launch and startup
confirmation timestamps. Attempt an ordinary Dock launch while progress is
visible, including the staging interval and the two-move boundary. Correlate
the actual timing afterward; a click outside that interval does not pass the
concurrency test. Verify no partial/rejected bundle executes and no false
installed/restored message appears. Record any denied/misdirected launch.

Require automatic relaunch, B's signed public CalVer, usable canvas and unchanged
synthetic data/theme. Preserve helper status, targeted Gatekeeper events and any
backup. Two renames are not an atomic exchange: the absent-path/crash window is
still a limitation, not a certified transactional recovery mechanism.

## Controlled negative cases — not certified by mocks

The current automated tests inject filesystem/command failures; they do not
prove a native Gatekeeper race. Deterministic native tests need an approved
test-only synchronization/fault harness on the isolated Mac. That harness is
not supplied by this candidate. Do not alter the shipped app's signature,
disable Gatekeeper or add test hooks to production as a shortcut.

- Pause at final destination verification after committing a complete test
  bundle. In the disposable fixture only, deliberately invalidate a sealed
  resource, then run the **real** strict signature verifier. Require rejection,
  successful backup restoration, honest `restored` status and no execution of
  the rejected bundle.
- Repeat with a separately approved filesystem fault preventing destination
  removal or backup restoration. Require `phase=recovery`,
  `recoveryState=incomplete`, preserved old bundle at the recorded exact path,
  durable result retained after inspection, and **no automatic open** of either
  destination or backup. Capture the actual OS error, not a fabricated receipt.
- Exercise commit-rename failure and a controlled process stop between renames;
  preserve all copies. Distinguish handled rollback from unsupported crash-gap
  reconciliation. No successful startup/installation may be inferred.

Approval/design of that isolated fault harness and the official B transport are
explicit prerequisites, not completed work. Human results, including browser
Gatekeeper, concurrent launch and recovery, remain required for release acceptance.
