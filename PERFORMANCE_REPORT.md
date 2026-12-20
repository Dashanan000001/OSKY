# OSKY 1.0.0 performance report

## Baseline and audit
The supplied Dell observations are 84–89% active CPU, 460–485 MB RAM and 9–16 processes. No idle trace was supplied. This Linux host cannot attribute that CPU to individual Windows processes.

The v0.9.7 tag dfc048e missed 8 of 18 English local routes. On Linux Node 24.22.3 using synthetic Windows parsing, 18,000 warm parses took 29.50 ms wall time, 37.74 ms user CPU and 11.56 ms system CPU. This measures classification alone. The missing routes can incur a screen read and Codex turn. The fork starts from upstream b44bc84 for later Windows focus, key release, pixel mapping and UI Automation fixes.

* Main and Codex. Typing prewarms a CLI child. Completed tasks retain it for 90 seconds. A turn can wait indefinitely for completion after turn/start. Avoid speculative starts and bound the lifetime.
* Renderer. Voice opens a 24 fps display stream in advance. Audio sends 20 ms blocks over IPC and direct voice stays armed between turns. Keep silence detection and echo cancellation, release the mic at submission and defer capture until a frame is requested.
* Input polling in arm is active during work and guards against takeover. Keep it. Windows access uses an idle-reaped helper. Native launch verification can wait six times for 200 ms. Check immediately for a newly foregrounded app.
* Electron owns multiple sandbox, GPU and renderer processes. Keep isolation. Process count alone does not establish a leak. Retain on-demand OCR for control location.

## Matched comparison

Seven alternating runs per version, each in a fresh Node 24.22.3 process on this Linux host. Both ran the same 18 English inputs, simulated Windows routing, 100 warmup rounds and 1,000 measured rounds. Timings are medians of seven runs. To reproduce, run `node scripts/lite-bench.js` and repeat with the path to the tagged release's app directory as the argument.

| Metric | v0.9.7 | Lite |
|---|---:|---:|
| Matched local routes | 10/18 | 18/18 |
| 18,000 parses, wall ms | 30.79 | 26.71 |
| 18,000 parses, process CPU ms | 46.95 | 43.25 |
| Dell idle CPU, goal below 3–5% | Unknown | Pending |
| Dell active CPU, goal below 30% | 84–89% reported | Pending |
| RAM, goal below 400 MB | 460–485 MB reported | Pending |
| Process count | 9–16 reported | Pending |
| Typed execution below 500 ms apart from startup | Unknown | Pending |
| Account latency, voice quality, no orphan processes | Unknown | Pending |

Timing differences are small and sensitive to scheduling. The useful change is avoiding AI for eight additional phrases. A local match says nothing about input delivery. Approval time, launch, screenshots, recognition and network waits are outside the routing benchmark.

## Changes and trade-offs

- Each Windows image request releases the stream after sampling. Reopening may add latency to multi-step tasks. No idle listening. Silence detection still runs during an explicit microphone session, with a 45-second session deadline and a 30-second clip cap.
- No Codex prewarm on typing. Reuse ends after 12 idle seconds. No speculative accessibility warmup on opening the bar. The main Windows UIA helper now expires after 30 seconds instead of 10 minutes. A cold helper may add about a second and may lack initial focus data. Safety checks still poll input during actions. The OSKY foreground watcher runs only while the bar is visible.
- Existing Codex RPCs have a 30-second deadline. Lite adds an overall deadline for ordinary commands and cloud turns. No new action retries. Settings favor an audio-capable model when available, otherwise upstream quick-model order and the account catalog. No automatic paid priority tier.
- Diagnostics are on demand. Electron CPU samples need a prior reading. Working set sums can count shared pages twice. Electron metrics omit external processes such as Codex. Timings represent entire tasks, including approvals. Five timestamped entries and the last error category stay in memory. No prompts, raw errors, credentials, images or recordings are added to these logs.

## Historical Lite evidence and limits

Linux checks used fake input, synthetic PCM and simulated providers. The full Node run passed 1,238 tests with five skipped (four native Windows checks and one Linux multimedia test). The 17 simulated desktop cases passed with zero wrong actions and zero false pauses. The original smoke script stopped at its expected local voice screen. The replacement Lite smoke passed in actual sandboxed Electron windows under Xvfb, checking setup, blocked settings and provider requests, diagnostics and idle media state. The original suite remains available as `npm run smoke:upstream` for the unmodified product flow.

The lockfile check, frozen install, dependency tree and npm vulnerability audit passed. Registry signature verification could not download the Sigstore trust metadata (HTTP 403 from this environment). The connector's Windows x64 registry SHA-512 matched the pinned value. No live authentication or real audio was used.

Windows packages were cross-built on Linux using the checksum-verified Electron 45.7.0 runtime and locked Windows x64 Koffi 3.5.0. Wine could not run the intermediate uninstaller builder. The build used electron-builder's UninstallerReader to extract the embedded NSIS uninstaller instead. The ZIP passed integrity testing. The extracted installer, ZIP and unpacked build contained identical application files, including x64 executable and native library, without local inference servers. Both packages are unsigned. The installer, uninstaller, PowerShell sampler and Windows CI have not run on Windows. See [manual validation](WINDOWS10_TEST_PLAN.md).

## OSKY candidate

The new Linux routing run matched all 18 commands in 21.80 ms for 18,000 warm classifications. The synthetic 17-case benchmark reported median 0.30 ms and p95 8.26 ms, zero wrong actions and zero false pauses. Simulated clocks and input exclude real Windows delivery. Do not extrapolate CPU, RAM, recognition or Windows response times from these values. The candidate is built natively in Windows CI. See TEST_REPORT.md.
