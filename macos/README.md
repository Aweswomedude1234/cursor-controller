# macOS

Build wrapper for the macOS (Apple Silicon) build of MOUSE. This folder does not
duplicate the app; it drives the shared source in [`../shared`](../shared).

## Build

```bash
./build.sh
```

Requirements: macOS 11 or later, Xcode command line tools, Rust, Node 20, and
Python 3.11. Output is a `.dmg` under
`../shared/src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/`.

Official builds are produced in CI and published to
[Releases](https://github.com/Aweswomedude1234/cursor-controller/releases).
