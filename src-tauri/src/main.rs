#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod data;
mod hotkey;
mod screenshot;
mod tray;
mod window;

use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            tray::create_tray(&app.handle()).unwrap();
            hotkey::register_hotkeys(&app.handle()).unwrap();

            let window = app.get_webview_window("main").unwrap();

            #[cfg(target_os = "windows")]
            {
                use winapi::shared::windef::HWND;
                use winapi::um::winuser::{GetSystemMetrics, SM_CXSCREEN, SM_CYSCREEN};

                let hwnd_ptr = window.hwnd().unwrap().0;
                let hwnd = hwnd_ptr as HWND;

                window::disable_maximize(hwnd);

                unsafe {
                    let (screen_width, screen_height) =
                        (GetSystemMetrics(SM_CXSCREEN), GetSystemMetrics(SM_CYSCREEN));
                    let window_width = screen_width / 4;
                    let window_height = screen_height * 4 / 5;

                    window
                        .set_size(tauri::Size::Physical(tauri::PhysicalSize {
                            width: window_width as u32,
                            height: window_height as u32,
                        }))
                        .unwrap();
                }
            }

            let data = data::load_data();
            if data.settings.window_x > 0 {
                window
                    .set_position(tauri::Position::Physical(tauri::PhysicalPosition {
                        x: data.settings.window_x,
                        y: data.settings.window_y,
                    }))
                    .unwrap();
            }

            #[cfg(target_os = "windows")]
            {
                window::hide_webview2_taskbar_icon();
            }

            window.show().unwrap();

            #[cfg(target_os = "windows")]
            {
                use winapi::shared::windef::HWND;
                use winapi::um::winuser::{
                    GetWindowLongW, SetWindowLongW, SetWindowPos, GWL_EXSTYLE, SWP_FRAMECHANGED,
                    SWP_NOMOVE, SWP_NOSIZE, SWP_NOZORDER, WS_EX_APPWINDOW, WS_EX_TOOLWINDOW,
                };

                let hwnd_ptr = window.hwnd().unwrap().0;
                let hwnd = hwnd_ptr as HWND;

                unsafe {
                    let ex_style = GetWindowLongW(hwnd, GWL_EXSTYLE);

                    if (ex_style as u32 & WS_EX_APPWINDOW) != 0 {
                        let new_ex_style = (ex_style as u32 | WS_EX_TOOLWINDOW) & !WS_EX_APPWINDOW;
                        SetWindowLongW(hwnd, GWL_EXSTYLE, new_ex_style as i32);
                        SetWindowPos(
                            hwnd,
                            std::ptr::null_mut(),
                            0,
                            0,
                            0,
                            0,
                            SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_FRAMECHANGED,
                        );
                    }
                }
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_data,
            commands::save_app_data,
            commands::hide_window,
            commands::show_window,
            commands::start_window_drag,
            commands::set_window_resizable,
            commands::set_auto_start,
            commands::get_auto_start,
            commands::save_window_position,
            commands::restore_window_position,
            commands::toggle_split_mode,
            commands::toggle_maximize,
            commands::is_maximized,
            commands::save_screenshot,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
