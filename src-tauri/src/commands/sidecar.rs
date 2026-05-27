use tauri::AppHandle;
use std::sync::Mutex;
use std::process::Child;
use tokio::time::{sleep, Duration};

pub struct SidecarState {
    pub backend: Mutex<Option<Child>>,
}

#[tauri::command]
pub async fn start_backend(app: AppHandle) -> Result<String, String> {
    use tauri::Manager;

    let shell = app
        .shell()
        .sidecar("cursor-backend")
        .map_err(|e| format!("Failed to create sidecar: {}", e))?;

    let child = shell
        .spawn()
        .map_err(|e| format!("Failed to spawn backend: {}", e))?;

    // Store the child process
    let sidecar_state = SidecarState {
        backend: Mutex::new(Some(child)),
    };
    app.manage(sidecar_state);

    // Give backend time to start
    sleep(Duration::from_secs(2)).await;

    Ok("Backend starting...".to_string())
}

#[tauri::command]
pub async fn stop_backend(_app: AppHandle) -> Result<String, String> {
    Ok("Backend stop command queued".to_string())
}
