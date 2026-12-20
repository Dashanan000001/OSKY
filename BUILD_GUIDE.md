# Reproducing OSKY

Use a clean Windows x64 runner, Node 24 and PowerShell 7. Check out the release tag and retain .npmrc. Run the commands in README.md. For the CI packaging layout use these commands from the project root after the tests.

```powershell
./scripts/package-ci.ps1 dir
./scripts/package-ci.ps1 zip
./scripts/package-ci.ps1 nsis
Get-FileHash dist/*.exe,dist/*.zip -Algorithm SHA256
```

The Windows workflow verifies packaged source, native startup and binary payload equivalence. Its disposable runner also tests silent install and uninstall. Do not run lifecycle tests on a personal installation. BUILD_INFO.txt records the exact commit and runner. Timestamps and compiler inputs can change binary hashes across builds.

Only a maintainer-approved release tag matching main can stage the versioned release. Review the draft and compare GitHub asset digests with the build annotations before publishing. Leave the prerelease flag enabled pending actual Windows 10 validation.
