// Prevents additional console window on Windows in release mode
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Emitter;
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

mod commands;

use commands::SidecarState;

fn main() {
    // Global "turn MOUSE on/off" shortcut. We register both Cmd+Shift+M and
    // Ctrl+Shift+M so it works across macOS, Windows and Linux. When fired we
    // emit `toggle-mouse` to the webview, which pauses/resumes the backend.
    let cmd_toggle = Shortcut::new(Some(Modifiers::SUPER | Modifiers::SHIFT), Code::KeyM);
    let ctrl_toggle = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::SHIFT), Code::KeyM);

    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(move |app, _shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        let _ = app.emit("toggle-mouse", ());
                    }
                })
                .build(),
        )
        .manage(SidecarState::default())
        .invoke_handler(tauri::generate_handler![
            commands::sidecar::start_backend,
            commands::sidecar::stop_backend,
        ])
        .setup(move |app| {
            let app_handle = app.handle().clone();

            // Start the Python backend on app startup
            tauri::async_runtime::spawn(async move {
                let _ = commands::start_backend(app_handle).await;
            });

            // Register the global turn-off shortcut(s). Ignore errors (e.g. if
            // the OS already has the combo reserved) so startup never fails.
            let gs = app.global_shortcut();
            let _ = gs.register(cmd_toggle);
            let _ = gs.register(ctrl_toggle);

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
