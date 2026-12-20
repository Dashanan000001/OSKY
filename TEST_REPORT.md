# OSKY 1.0.0 candidate verification

- Linux Node 24 regression run — 1,238 passed, five skipped, zero failures. Four Windows-only cases and a Linux multimedia fixture did not execute here.
- Linux Electron with Xvfb — passed setup, settings, IPC policy rejections, diagnostics and idle media. Isolated profile and no personal credentials.
- Simulations — 17/17 desktop benchmark cases. Windows command routing includes Chrome, new and closed tabs, Calculator, Notepad, typing, TradingView and app switching. Mock drivers exercise save-prompt preservation, wrong-window refusal, approval rejection and cancellation. Synthetic audio, model capability, credential rejection, network and recovery fixtures do not establish real account or microphone behavior.
- Windows build and installation evidence is recorded by [Windows CI](https://github.com/Dashanan000001/OSKY/actions/workflows/lite.yml). Check the version tag run for the exact release. Packaging compares both extracted payloads with the tested app. The lifecycle test launches the portable and installed executables, checks native library loading and checks executable removal after silent uninstall.
- Pending on real hardware — all 20 scenarios in WINDOWS10_TEST_PLAN.md, including actual desktop actions, global shortcuts in other applications, DPI, reboot, network loss and recovery, orphan detection, live sign-in, account quota and multilingual speech. No Windows 10 compatibility certification.

## Release run

[Tag run 50679535458](https://github.com/Dashanan000001/OSKY/actions/runs/50679535458) passed on GitHub-hosted Windows for 4e657d3d8dc4541dc12b240c7c63d5fc62bafaf5. It passed dependency and signature checks, tests, benchmark, Electron smoke, packaging, startup, payload comparisons, portable launch, silent installation, installed launch and silent removal. All four draft asset digests matched the build records before publication. One earlier branch test run failed without a recoverable detailed log. Subsequent branch, main and tag checks passed. These are hosted checks, not Windows 10 hardware measurements.
