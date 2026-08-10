use std::sync::Mutex;
use tauri::{AppHandle, Manager, State};
use tauri_plugin_shell::process::CommandChild;
use tauri_plugin_shell::ShellExt;

#[derive(Default)]
pub struct SidecarState {
    pub backend: Mutex<Option<CommandChild>>,
}

#[tauri::command]
pub async fn start_backend(app: AppHandle) -> Result<String, String> {
    let state: State<SidecarState> = app.state();

    {
        let guard = state.backend.lock().map_err(|e| e.to_string())?;
        if guard.is_some() {
            return Ok("Backend already running".to_string());
        }
    }

    let sidecar = app
        .shell()
        .sidecar("mouse-backend")
        .map_err(|e| format!("Failed to create sidecar: {}", e))?;

    let (_rx, child) = sidecar
        .spawn()
        .map_err(|e| format!("Failed to spawn backend: {}", e))?;

    *state.backend.lock().map_err(|e| e.to_string())? = Some(child);

    Ok("Backend started".to_string())
}

#[tauri::command]
pub async fn stop_backend(app: AppHandle) -> Result<String, String> {
    let state: State<SidecarState> = app.state();
    // Take the child out and release the mutex guard before killing it, so the
    // guard's lifetime doesn't extend past the function's borrow of `state`.
    let child = state.backend.lock().map_err(|e| e.to_string())?.take();
    if let Some(child) = child {
        child.kill().map_err(|e| e.to_string())?;
        Ok("Backend stopped".to_string())
    } else {
        Ok("Backend not running".to_string())
    }
}
