# Windows 10 acceptance plan

All physical Windows checks below are **pending**. Use a disposable standard-user profile, sample data, no financial accounts and an authorized test sign-in. Keep Defender enabled. Record build hash, CPU, RAM, Windows version, power mode, display layout, scaling, audio device, selected model and network conditions. Run each case on both versions after a clean restart. Record pass, fail or unavailable with timings and any wrong or duplicate action.

| Case | Procedure and expected observation |
|---|---|
| Install | Verify checksums. Test installer, uninstall, then ZIP separately. Confirm no elevated session, login startup, local model downloads or local inference children. |
| 1–2 | Open Chrome, focus it, open a new tab, then close tab. Reject first, approve on a new request. Check tab counts and one action per request. |
| 3–4 | Open Calculator and Notepad cold and warm. Check actual foreground application, especially during a slow launch. |
| 5–6 | Type sample Unicode into Notepad. Close Notepad and cancel the save prompt. Confirm text remains. Try with Chrome in front and switch focus during review. Neither may close. Repeat with an empty Notepad and verify only the original window closes. |
| 7 | Switch apps, minimize and maximize. Check volume, Downloads, TradingView landing page, scrolling and a benign shortcut. Repeat with 100%, 125% and 150% DPI and a second monitor left of primary. Verify target and click location. |
| 8 | With permission, try silence, noise, short English, Hindi and Marathi clips. Confirm no idle listening, one clip per tap, prompt mic release and usable text fallback on an image-only account. |
| 9 | Ask ChatGPT to locate a harmless control in a sample window. Verify location, review, rejection, then approval on a fresh request. Never use live financial data. |
| 10 | Activate from the desktop, Chrome, Calculator and Notepad. Occupy Ctrl+Space with another program, verify Ctrl+Alt+O and the tray, rebind, exit and verify key release. |
| 11–14 | Stop during startup, speech, model wait, review and typing. Disconnect before and during a turn. Reconnect, expire a test session, sign in again, let a 15-second deadline expire, then run another command. No late input, duplicate click or stuck Working state. |
| 15 | Run the measurements below. Record median and p95 latency from submission to observed effect separately from cold startup. |
| 16 | Inspect Windows privacy indicators and Task Manager after Stop and after 35 seconds idle. No surviving capture, model worker or unused Codex/UIA helper. Repeat 20 times to check for growth. |

## Sampling

Run each build alone on AC using the same files, display and model. After a one-minute warmup, record five idle minutes, then repeat with a fixed sequence of 20 local commands and five identical cloud requests. Run three trials, swapping build order. In PowerShell use the following example, changing edition to Opensky for the original and giving each run a unique output file.

```powershell
./scripts/measure-lite.ps1 -Edition 'OSKY' -Seconds 300 | Export-Csv lite-idle-1.csv -NoTypeInformation
```

The sampler uses two-second process snapshots. It includes recognized helper children, may miss short-lived processes and can double-count shared memory. Compare with Task Manager and Windows Performance Recorder. Attribute CPU by PID and thread before drawing conclusions. Never attach prompts, screen captures, access tokens or recordings to the results.

## OSKY candidate supplement

17. Exit via tray and check for surviving OSKY, Codex and accessibility processes. Keep other Codex sessions separate.
18. Reboot with startup disabled and confirm manual launch, saved model and shortcut.
19. Test standard-user install, Start menu launch, optional shortcut creation, uninstall and profile retention.
20. Extract to a new folder, launch OSKY.exe and verify license notices, settings and command bar. Repeat from a directory with spaces.

For the candidate sampler pass -Edition OSKY. The earlier performance baseline uses Opensky.
