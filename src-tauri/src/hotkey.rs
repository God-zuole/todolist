use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};

pub fn register_hotkeys(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let shortcut_toggle: Shortcut = "ctrl+shift+t".parse()?;
    let shortcut_add: Shortcut = "ctrl+shift+r".parse()?;

    app.global_shortcut()
        .on_shortcut(shortcut_toggle, |app, _shortcut, event| {
            if event.state == ShortcutState::Pressed {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                    let _ = window.set_always_on_top(true);
                    let _ = window.set_always_on_top(false);
                }
            }
        })?;

    app.global_shortcut()
        .on_shortcut(shortcut_add, |app, _shortcut, event| {
            if event.state == ShortcutState::Pressed {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                    let _ = window.set_always_on_top(true);
                    let _ = window.set_always_on_top(false);
                    let _ = app.emit("quick-add-task", ());
                }
            }
        })?;

    Ok(())
}
