# OpenSky Lite performance report

## Baseline and audit
The supplied Dell observations are 84–89% active CPU, 460–485 MB RAM and 9–16 processes. No idle trace was supplied. This Linux host cannot attribute that CPU to individual Windows processes.

The v0.9.7 tag dfc048e missed 8 of 18 English local routes. On Linux Node 24.22.3 using synthetic Windows parsing, 18,000 warm parses took 29.50 ms wall time, 37.74 ms user CPU and 11.56 ms system CPU. This measures classification alone. The missing routes can incur a screen read and Codex turn. The fork starts from upstream b44bc84 for later Windows focus, key release, pixel mapping and UI Automation fixes.

* Main and Codex. Typing prewarms a CLI child. Completed tasks retain it for 90 seconds. A turn can wait indefinitely for completion after turn/start. Avoid speculative starts and bound the lifetime.
* Renderer. Voice opens a 24 fps display stream in advance. Audio sends 20 ms blocks over IPC and direct voice stays armed between turns. Keep silence detection and echo cancellation, release the mic at submission and defer capture until a frame is requested.
* Input polling in arm is active during work and guards against takeover. Keep it. Windows access uses an idle-reaped helper. Native launch verification can wait six times for 200 ms. Check immediately for a newly foregrounded app.
* Electron owns multiple sandbox, GPU and renderer processes. Keep isolation. Process count alone does not establish a leak. Retain on-demand OCR for control location.
