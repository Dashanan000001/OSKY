# OSKY · Windows Online Edition

![MIT](https://img.shields.io/badge/license-MIT-blue) ![Candidate](https://img.shields.io/badge/v1.0.0-candidate-orange) [![Windows CI](https://github.com/Dashanan000001/OSKY/actions/workflows/lite.yml/badge.svg?branch=main)](https://github.com/Dashanan000001/OSKY/actions/workflows/lite.yml)

A lightweight desktop assistant for Windows x64. Open the command bar, type a shortcut or use a single voice clip. Built-in Windows actions use native input. Complex requests use ChatGPT through Codex.

## Downloads · [v1.0.0 candidate](https://github.com/Dashanan000001/OSKY/releases/tag/v1.0.0)

| Platform | Install | Portable | Integrity | Build |
|---|---|---|---|---|
| Windows x64 | [Setup (.exe)](https://github.com/Dashanan000001/OSKY/releases/download/v1.0.0/OSKY-v1.0.0-Windows-x64-Setup.exe) | [Portable ZIP](https://github.com/Dashanan000001/OSKY/releases/download/v1.0.0/OSKY-v1.0.0-Windows-x64-Portable.zip) | [SHA-256](https://github.com/Dashanan000001/OSKY/releases/download/v1.0.0/SHA256SUMS.txt) | [Build info](https://github.com/Dashanan000001/OSKY/releases/download/v1.0.0/BUILD_INFO.txt) |

See [GitHub Releases](https://github.com/Dashanan000001/OSKY/releases) for published builds. **Windows 10 validation is pending.** The release candidate is unsigned.

## Requirements

Target system is a Dell Latitude 7480 with Windows 10 Pro 22H2 x64, Core i5-6300U, 8 GB RAM, Intel HD Graphics 520 and SSD. Allow at least 1 GB free for extraction and connector installation. No dedicated GPU is required. Use a supported, patched Windows installation. A modern Windows CI runner cannot certify older Windows builds.

## Install and connect

1. Exit other OSKY or Opensky copies from the tray to release Ctrl+Space. Keep the original installation for comparison.
2. Compare the SHA-256 of the chosen download with the accompanying checksums using PowerShell, for example `Get-FileHash .\OSKY-v1.0.0-Windows-x64-Portable.zip`. These files are unsigned. Only use a trusted copy. Leave Defender and Windows security protections enabled.
3. Run the per-user Setup EXE or extract the entire ZIP to a writable folder and launch **OSKY.exe** as a standard user. The ZIP still uses your Windows profile for preferences. No Node installation is needed for either package.
4. Choose **Use ChatGPT** and complete the official browser sign-in. The app reuses Codex or offers to download its pinned connector. No separate API key is required. Model access, supported audio, quotas and costs depend on the account. Plus does not guarantee audio. Choose **Decide later** for built-in text commands.
5. Focus the intended application first. Press **Ctrl+Space** or use the tray. Enter a command. Try **Ctrl+Alt+O** if the primary shortcut is occupied. Change the binding in Settings. Press **Escape** during a task or use Stop in the bar or tray.

## Use

Try `open chrome`, `open a new tab`, `close tab`, `open calculator`, `open notepad`, `type hello`, `close notepad`, `open tradingview`, `open downloads`, `scroll down`, `switch apps`, `volume up`, `maximize window`, `minimize window` or `press ctrl+s`. TradingView opens the public website. Close Notepad only targets the foreground Notepad window. Approve the close and handle any save prompt yourself. Browser tab and volume commands ask you to check the result.

Tap the microphone once, speak and pause. Each activation sends at most one clip. The selected ChatGPT model must advertise audio and image input. Choose English, Hindi or Marathi in Voice settings where supported. This is direct model audio, without a separate transcript preview. Type when you need to review wording first.

AI requests can include **screen images and audio**. Close sensitive windows before use. Treat pages and model responses as untrusted. Supervise every step. Do not use this build for trading, transfers, passwords or unattended activity. AI clicks, typing and sensitive keys require review. Review cannot determine every possible consequence. Stop cannot undo input already delivered.

## Troubleshooting

- **No shortcut** — quit the other copy, check IME conflicts and choose different keys from the tray. Escape may also be claimed by another program.
- **No voice** — check Windows microphone privacy and Settings → Your AI → More models. Select a model marked Voice and text if available. Otherwise type. No Whisper, Ollama or local model is required.
- **Signed out or offline** — reconnect and repeat ChatGPT sign-in. Allow the official Codex sign-in flow and npm registry for connector installation. Respect usage limits. Local shortcuts remain usable.
- **Working or wrong focus** — stop and inspect the target before retrying. Match normal application privilege levels. The default task deadline is 90 seconds. Set the Windows user variable `OPENSKY_TIMEOUT_SECONDS` to 15–600 before launching to change it.
- **High resource use** — type `diagnostics` for an on-demand report and see [performance notes](PERFORMANCE_REPORT.md). Upstream automatic updates are disabled. Update manually from trusted OSKY builds. Verify downloads with `.\scripts\verify-update.ps1 -File .\OSKY-v1.0.0-Windows-x64-Portable.zip`.

## Build and verify

On a clean Windows x64 machine with Node 24, npm and PowerShell 7, run from the repository root. Keep the included .npmrc. The build does not publish or request signing credentials.

```powershell
node scripts/check-lockfile.js
npm ci --ignore-scripts
npm run audit:deps
npm run check
npm run bench:desktop
npm run smoke
npm run dist -- --config.win.signExecutable=false
$env:RUNNER_TEMP = [IO.Path]::GetTempPath()
./scripts/test-windows-launch.ps1 -Root (Resolve-Path ./dist/win-unpacked).Path
```

Use `npm start` for development. The [Windows workflow](.github/workflows/lite.yml) builds both artifacts in dist. See the [Windows test plan](WINDOWS10_TEST_PLAN.md), [change log](CHANGELOG.md), [MIT license](LICENSE) and [upstream documentation](UPSTREAM_README.md). Upstream downloads, translations, local model tools and provider guides describe the original edition.

## Performance and architecture

The fixed English benchmark matched 18 of 18 local commands against 10 of 18 in upstream v0.9.7. The simulated desktop benchmark passed 17 of 17 cases. Laptop CPU, RAM and response-time targets remain unverified. See [test evidence](TEST_REPORT.md).

- **app/** contains the Electron main process, sandboxed windows, Win32 driver, input guard, cloud connector and command routing.
- **scripts/** contains build, integrity, smoke, security and sampling tools. **test/** contains automated regression fixtures.
- **.github/workflows/lite.yml** builds Windows x64 and stages the approved tag. See the [build guide](BUILD_GUIDE.md).
- **Privacy** — review [data flows](PRIVACY.md), [security](SECURITY.md) and the [audit](SECURITY_AUDIT.md). The extracted edition writes settings to %APPDATA%\OSKY. Keep the earlier profile separate.
- **Roadmap** — measure idle and active resource use on the target laptop, test multilingual audio with real accounts and evaluate signed releases.

Maintained by **Aniket Ram Thore (Mr. Dashanan)** · Dashanan000001. Based on [Opensky](https://github.com/saadkamal/opensky) by Saad Kamal and contributors. Distributed under the [MIT license](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.txt).
