use crate::data::{load_data, save_data, AppData};
use crate::screenshot;
use crate::window;
use auto_launch::AutoLaunchBuilder;
use chrono::Local;
use tauri_plugin_dialog::DialogExt;
use winapi::shared::windef::HWND;

#[tauri::command]
pub fn get_data() -> AppData {
    load_data()
}

#[tauri::command]
pub fn save_app_data(data: AppData) -> Result<(), String> {
    save_data(&data)
}

#[tauri::command]
pub fn hide_window(window: tauri::Window) -> Result<(), String> {
    window.hide().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn show_window(window: tauri::Window) -> Result<(), String> {
    window.show().map_err(|e| e.to_string())?;
    window.set_focus().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn start_window_drag(window: tauri::Window) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        let hwnd_ptr = window.hwnd().map_err(|e| e.to_string())?.0;
        let hwnd = hwnd_ptr as HWND;
        window::start_drag(hwnd);
    }
    Ok(())
}

#[tauri::command]
pub fn set_window_resizable(window: tauri::Window, resizable: bool) -> Result<(), String> {
    window.set_resizable(resizable).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn set_auto_start(enable: bool) -> Result<(), String> {
    let exe_path = std::env::current_exe().map_err(|e| e.to_string())?;

    let auto = AutoLaunchBuilder::new()
        .set_app_name("Desktop Todo")
        .set_app_path(&exe_path.to_string_lossy())
        .build()
        .map_err(|e| e.to_string())?;

    if enable {
        auto.enable().map_err(|e| e.to_string())?;
    } else {
        auto.disable().map_err(|e| e.to_string())?;
    }

    Ok(())
}

#[tauri::command]
pub fn get_auto_start() -> Result<bool, String> {
    let exe_path = std::env::current_exe().map_err(|e| e.to_string())?;

    let auto = AutoLaunchBuilder::new()
        .set_app_name("Desktop Todo")
        .set_app_path(&exe_path.to_string_lossy())
        .build()
        .map_err(|e| e.to_string())?;

    Ok(auto.is_enabled().map_err(|e| e.to_string())?)
}

#[tauri::command]
pub fn save_window_position(window: tauri::Window) -> Result<(i32, i32, u32, u32), String> {
    let position = window.outer_position().map_err(|e| e.to_string())?;
    let size = window.outer_size().map_err(|e| e.to_string())?;

    Ok((position.x, position.y, size.width, size.height))
}

#[tauri::command]
pub fn restore_window_position(
    window: tauri::Window,
    x: i32,
    y: i32,
    width: u32,
    height: u32,
) -> Result<(), String> {
    window
        .set_size(tauri::Size::Physical(tauri::PhysicalSize { width, height }))
        .map_err(|e| e.to_string())?;
    window
        .set_position(tauri::Position::Physical(tauri::PhysicalPosition { x, y }))
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn toggle_split_mode(window: tauri::Window, split_mode: bool) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use winapi::um::winuser::{GetSystemMetrics, SM_CXSCREEN, SM_CYSCREEN};

        unsafe {
            let (screen_width, screen_height) =
                (GetSystemMetrics(SM_CXSCREEN), GetSystemMetrics(SM_CYSCREEN));

            let window_width = if split_mode {
                screen_width * 2 / 5
            } else {
                screen_width / 5
            };
            let window_height = screen_height * 3 / 4;

            window
                .set_size(tauri::Size::Physical(tauri::PhysicalSize {
                    width: window_width as u32,
                    height: window_height as u32,
                }))
                .map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

#[tauri::command]
pub fn toggle_maximize(window: tauri::Window) -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        use winapi::shared::windef::HWND;
        use winapi::um::winuser::{
            GetWindowLongW, ShowWindow, GWL_STYLE, SW_MAXIMIZE, SW_RESTORE, WS_MAXIMIZE,
        };

        let hwnd_ptr = window.hwnd().map_err(|e| e.to_string())?.0;
        let hwnd = hwnd_ptr as HWND;

        unsafe {
            let style = GetWindowLongW(hwnd, GWL_STYLE);
            let is_maximized = (style as u32 & WS_MAXIMIZE) != 0;

            if is_maximized {
                ShowWindow(hwnd, SW_RESTORE);
                Ok(false)
            } else {
                ShowWindow(hwnd, SW_MAXIMIZE);
                Ok(true)
            }
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        let is_maximized = window.is_maximized().map_err(|e| e.to_string())?;
        if is_maximized {
            window.unmaximize().map_err(|e| e.to_string())?;
            Ok(false)
        } else {
            window.maximize().map_err(|e| e.to_string())?;
            Ok(true)
        }
    }
}

#[tauri::command]
pub fn is_maximized(window: tauri::Window) -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        use winapi::shared::windef::HWND;
        use winapi::um::winuser::{GetWindowLongW, GWL_STYLE, WS_MAXIMIZE};

        let hwnd_ptr = window.hwnd().map_err(|e| e.to_string())?.0;
        let hwnd = hwnd_ptr as HWND;

        unsafe {
            let style = GetWindowLongW(hwnd, GWL_STYLE);
            Ok((style as u32 & WS_MAXIMIZE) != 0)
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(window.is_maximized().map_err(|e| e.to_string())?)
    }
}

#[tauri::command]
pub fn save_screenshot(
    app: tauri::AppHandle,
    rgba: Vec<u8>,
    width: u32,
    height: u32,
) -> Result<(), String> {
    let png_bytes = screenshot::encode_png(width, height, &rgba)?;

    let now = Local::now().format("%Y-%m-%d-%H%M%S");
    let default_name = format!("todo-截图-{}.png", now);

    let file = app.dialog()
        .file()
        .add_filter("PNG图片", &["png"])
        .set_file_name(&default_name)
        .blocking_save_file();

    if let Some(path) = file {
        std::fs::write(path.as_path().ok_or("无效的文件路径")?, &png_bytes)
            .map_err(|e| format!("保存文件失败: {}", e))?;
    }

    Ok(())
}
