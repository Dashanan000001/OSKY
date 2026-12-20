# OSKY 1.0.0 release review

Reviewed the branch delta from 6d58921, repository inventory, dependency graph, packaging, workflows, earlier reports and tests. Focused manual review on the Windows desktop, permissions, authentication, IPC, input, media and release paths. Archived upstream platforms, translations and demonstrations were inventoried, without line-by-line certification.

| Priority | Evidence | Resolution |
|---|---|---|
| High | The previous release workflow named a historical draft and used a commit-message trigger | Only an owner push of the approved version tag matching main may stage a new candidate. Build jobs have read access. The staging job does not execute checked-out code. |
| High | An unsigned fork must not install upstream binaries | OSKY release destination, no automatic installation, manual download and digest verification |
| Medium | Microphone and hide events lacked frame validation | Restrict to the bar main frame and accept only 20 ms audio blocks in the online profile |
| Medium | An overlapping command could replace a live task | Reject new command submissions during work and review. Stop remains independent. |
| Medium | Foreground timer ran even with the bar hidden | Attach on show and detach on hide. Preserve active takeover checks and bounded foreground waits. |
| Medium | Product identity changed from OpenSky Lite | Preserve internal app ID and Codex integration. Separate profile avoids silently migrating secrets. |
| Medium | Non-native NSIS wrapper corrupted quoting | Retain verified native compiler selection and exercise installation on a disposable Windows machine |
| Low | Legacy providers, updater libraries, examples and translations remain | Keep upstream tests and shared code. Desktop policy disables alternative inference. Revisit removing dormant code after separating shared imports. |

The active app uses Electron, Koffi, on-demand OCR and Codex. Multiple renderer and utility processes are expected. No sustained physical laptop profile or full leak study was available. The previous resource readings cannot be attributed to a single component. See PERFORMANCE_REPORT.md, SECURITY_AUDIT.md and TEST_REPORT.md.
