# Linux

Build wrapper for the Linux (x86_64) build of MOUSE. This folder does not
duplicate the app; it drives the shared source in [`../shared`](../shared).

## Build

```bash
./build.sh
```

Requirements: Node 20, Rust, Python 3.11, and the GTK/WebKit dev packages listed
by the script. Output is an `.AppImage` (and `.deb`) under
`../shared/src-tauri/target/x86_64-unknown-linux-gnu/release/bundle/`.

Official builds are produced in CI and published to
[Releases](https://github.com/Aweswomedude1234/cursor-controller/releases).
