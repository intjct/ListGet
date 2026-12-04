use tauri_plugin_autostart::ManagerExt as _;
use tauri_plugin_window_state::{AppHandleExt, StateFlags};

use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, WebviewUrl, WebviewWindowBuilder,
};

const WINDOW_STATE_FLAGS: StateFlags = StateFlags::SIZE.union(StateFlags::POSITION);

fn toggle_main(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            let _ = window.show();
            let _ = window.set_focus();
        }
    }
}

fn open_settings_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("settings") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
        return;
    }
    let _ = WebviewWindowBuilder::new(app, "settings", WebviewUrl::App("index.html?view=settings".into()))
        .title("ตั้งค่า ListGet")
        .inner_size(680.0, 620.0)
        .min_inner_size(480.0, 480.0)
        .resizable(true)
        .center()
        .build();
}

#[tauri::command]
async fn open_settings(app: AppHandle) {
    open_settings_window(&app);
}

// "Show desktop" (Win+D) leaves windows owned by the desktop on screen, so owning
// the widget by the desktop window keeps it visible there, much like Rainmeter.
#[cfg(windows)]
mod desktop {
    use std::ptr::{null, null_mut};
    use windows_sys::Win32::Foundation::{BOOL, FALSE, HWND, LPARAM, TRUE};
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        EnumWindows, FindWindowExW, GWLP_HWNDPARENT, HWND_BOTTOM, SWP_NOACTIVATE, SWP_NOMOVE,
        SWP_NOSIZE, SetWindowLongPtrW, SetWindowPos,
    };

    // The icon view lives under either Progman or a WorkerW, so look through them all.
    unsafe extern "system" fn find_host(hwnd: HWND, out: LPARAM) -> BOOL {
        let class: Vec<u16> = "SHELLDLL_DefView\0".encode_utf16().collect();
        unsafe {
            if FindWindowExW(hwnd, null_mut(), class.as_ptr(), null()).is_null() {
                return TRUE;
            }
            *(out as *mut HWND) = hwnd;
        }
        FALSE
    }

    pub fn set_attached(hwnd: HWND, attached: bool) -> Result<(), String> {
        let mut host: HWND = null_mut();
        if attached {
            unsafe { EnumWindows(Some(find_host), &mut host as *mut HWND as LPARAM) };
            if host.is_null() {
                return Err("desktop window not found".into());
            }
        }
        unsafe {
            SetWindowLongPtrW(hwnd, GWLP_HWNDPARENT, host as isize);
            if attached {
                let flags = SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE;
                SetWindowPos(hwnd, HWND_BOTTOM, 0, 0, 0, 0, flags);
            }
        }
        Ok(())
    }
}

#[tauri::command]
fn set_desktop_mode(window: tauri::WebviewWindow, enabled: bool) -> Result<(), String> {
    #[cfg(windows)]
    {
        let hwnd = window.hwnd().map_err(|e| e.to_string())?;
        desktop::set_attached(hwnd.0 as _, enabled)?;
        // Changing the owner can bring the taskbar button back.
        window.set_skip_taskbar(true).map_err(|e| e.to_string())?;
    }
    #[cfg(not(windows))]
    let _ = (window, enabled);
    Ok(())
}

// The update installer ends the process without the normal exit event.
#[tauri::command]
fn save_window_state(app: AppHandle) -> Result<(), String> {
    app.save_window_state(WINDOW_STATE_FLAGS).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(WINDOW_STATE_FLAGS)
                .with_denylist(&["settings"])
                .build(),
        )
        .setup(|app| {
            // Launch at Windows sign-in (registers the Run key; re-applied on every start).
            let _ = app.autolaunch().enable();

            let toggle_i = MenuItem::with_id(app, "toggle", "แสดง/ซ่อนวิดเจ็ต", true, None::<&str>)?;
            let settings_i = MenuItem::with_id(app, "settings", "ตั้งค่า…", true, None::<&str>)?;
            let sep = PredefinedMenuItem::separator(app)?;
            let quit_i = MenuItem::with_id(app, "quit", "ออกจากโปรแกรม", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&toggle_i, &settings_i, &sep, &quit_i])?;

            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("ListGet")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "toggle" => toggle_main(app),
                    "settings" => open_settings_window(app),
                    "quit" => {
                        let _ = app.save_window_state(WINDOW_STATE_FLAGS);
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_main(tray.app_handle());
                    }
                })
                .build(app)?;

            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == "main" {
                if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                    let _ = window.hide();
                    api.prevent_close();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![open_settings, set_desktop_mode, save_window_state])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
