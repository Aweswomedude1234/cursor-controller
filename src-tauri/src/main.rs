// Prevents additional console window on Windows in release mode
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

mod commands;

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::start_backend,
            commands::stop_backend,
        ])
        .setup(|app| {
            let app_handle = app.handle().clone();

            // Start the Python backend on app startup
            tauri::async_runtime::spawn(async move {
                let _ = commands::start_backend(app_handle).await;
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
