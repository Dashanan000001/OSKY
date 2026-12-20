# OSKY 1.0.0 — Windows Online Edition (candidate)

OSKY branding, isolated profile, restricted media IPC, visibility-based foreground tracking, Windows installation tests, source provenance and tag-based release staging.

# 1.0.0-custom

- Forked upstream b44bc84 after v0.9.7. Retained the MIT notices, Electron command bar, Codex sign-in, UI Automation, DPI-aware input, tray and separate approval window.
- Restricted the desktop app to ChatGPT. Disabled local inference, automatic listening, automatic updates and speculative Codex startup. Excluded Whisper and llama binaries and weights from Windows releases.
- Added single-clip audio, on-demand Windows screen reads, shorter idle lifetimes and a task deadline. Reduced setup animation.
- Added verified window state changes, foreground-only Notepad close, browser tab close, TradingView and volume shortcuts, Ctrl+Alt+O fallback and on-demand diagnostics.
- Added synthetic tests, a Lite Electron smoke test, unsigned Windows build workflow, performance sampling script and manual acceptance plan.
