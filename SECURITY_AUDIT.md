# OSKY 1.0.0 security review

Scope covers tracked working-tree text, package metadata, Windows release scripts and focused review of desktop behavior. No known unresolved high or critical finding was identified within this scope. This does not establish the absence of vulnerabilities or secrets.

- The lockfile check constrains registry sources, hashes and install hooks. Frozen installation skips lifecycle scripts. npm audit reported zero known vulnerabilities. CI also checks registry signatures.
- scripts/security-check.js checks tracked text for common key formats and unsafe Electron, TLS, shell and evaluation settings. It omits binary data and historical blobs. It cannot detect every secret format. No flagged match remained.
- The package verifier compares application and asset bytes against source and rejects private filenames, links, unexpected build dependencies, local inference resources and missing native libraries.
- Codex sign-in uses the official account flow and checks the browser origin. The pinned connector has size and SHA-512 checks. The app does not request an API key. Existing Codex executables and the user's system remain trust dependencies.
- The bar and review windows use isolated preloads. Microphone packets and activation are now tied to the top-level bar. The model gets a constrained desktop tool and a read-only session with shell tools disabled. Window identity, physical takeover and cancellation checks limit stale input.
- Approval is separate from the command bar. Screen content can still mislead models or people. Do not authorize transactions or instructions copied from sites. The application cannot infer every consequence of a shortcut. Some external navigation accepts arbitrary HTTPS destinations after user interaction. Check the destination before signing in.
- Unsigned Windows executables have no verified publisher identity. SHA-256 checks detect corruption and substitutions against an independently trusted digest. A compromised release account could replace files and checksums together. Automatic installation remains off.

Remaining validation includes real account sign-in, microphone behavior, hardware timing, long-running leak testing and Windows 10. See PRIVACY.md for data flows.
