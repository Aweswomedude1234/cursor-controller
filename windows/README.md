# Windows

Build wrapper for the Windows (x64) build of MOUSE. This folder does not
duplicate the app; it drives the shared source in [`../shared`](../shared).

## Build

```powershell
./build.ps1
```

Requirements: Windows 10 or later, Rust (MSVC toolchain), Node 20, and
Python 3.11. Output is an `.exe` installer under
`..\shared\src-tauri\target\x86_64-pc-windows-msvc\release\bundle\nsis\`.

Official builds are produced in CI and published to
[Releases](https://github.com/Aweswomedude1234/cursor-controller/releases).
