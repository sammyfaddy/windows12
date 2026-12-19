use std::process::{Command, Stdio};
use std::sync::Mutex;
use tauri::Manager;

/// Handle to the spawned Python backend so it can be terminated on shutdown.
struct BackendHandle {
    child: Option<std::process::Child>,
}

impl BackendHandle {
    fn new() -> Self {
        Self { child: None }
    }
}

fn spawn_python_backend(app: &tauri::AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    // Locate backend/main.py relative to the executable/resources.
    let backend_path = if cfg!(debug_assertions) {
        // Dev: run from apps/windows-12/backend/main.py
        std::env::current_exe()
            .ok()
            .and_then(|p| p.parent().map(|p| p.to_path_buf()))
            .unwrap_or_default()
            .join("../../backend/main.py")
    } else {
        // Prod: embedded alongside the executable
        std::env::current_exe()
            .ok()
            .and_then(|p| p.parent().map(|p| p.to_path_buf()))
            .unwrap_or_default()
            .join("backend/main.py")
    };

    if !backend_path.exists() {
        eprintln!("[win12] backend not found at {:?}; running frontend-only", backend_path);
        return Ok(());
    }

    let mut cmd = Command::new("python");
    cmd.arg(backend_path)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());

    // Hide the console window on Windows (CREATE_NO_WINDOW = 0x08000000)
    if cfg!(target_os = "windows") {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x08000000);
    }

    let child = cmd.spawn()?;

    let state = app.state::<Mutex<BackendHandle>>();
    *state.lock().unwrap() = BackendHandle { child: Some(child) };

    Ok(())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // Manage backend handle in Tauri state
            app.manage(Mutex::new(BackendHandle::new()));

            // Spawn Python backend silently
            if let Err(e) = spawn_python_backend(app.handle()) {
                eprintln!("[win12] failed to spawn Python backend: {e}");
            }

            // Health-check polling is done by the frontend backendClient.
            Ok(())
        })
        .on_window_event(|_window, event| {
            if matches!(event, tauri::WindowEvent::Destroyed) {
                // Cleanly terminate the Python backend on window shutdown
                let app = _window.app_handle();
                if let Some(state) = app.try_state::<Mutex<BackendHandle>>() {
                    if let Some(mut child) = state.lock().unwrap().child.take() {
                        let _ = child.kill();
                        let _ = child.wait();
                    }
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running Windows 12 application");
}
