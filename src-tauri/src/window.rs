use std::ptr::null_mut;
use std::sync::{Arc, LazyLock, Mutex};
use winapi::shared::minwindef::{BOOL, LPARAM, LRESULT, TRUE, UINT, WPARAM};
use winapi::shared::windef::{HWND, RECT};
use winapi::um::processthreadsapi::GetCurrentProcessId;
use winapi::um::winuser::*;

static ORIGINAL_WND_PROC: LazyLock<Arc<Mutex<Option<isize>>>> =
    LazyLock::new(|| Arc::new(Mutex::new(None)));

unsafe extern "system" fn subclass_wnd_proc(
    hwnd: HWND,
    msg: UINT,
    wparam: WPARAM,
    lparam: LPARAM,
) -> LRESULT {
    if msg == WM_SYSCOMMAND {
        let cmd = wparam & 0xFFF0;
        if cmd == SC_MAXIMIZE || cmd == SC_RESTORE {
            return 0;
        }
    }

    if msg == WM_SIZING {
        let rect = lparam as *mut RECT;
        let screen_width = GetSystemMetrics(SM_CXSCREEN);
        let screen_height = GetSystemMetrics(SM_CYSCREEN);
        let min_width = screen_width / 4;
        let min_height = screen_height / 3;

        let width_before = (*rect).right - (*rect).left;
        let height_before = (*rect).bottom - (*rect).top;

        eprintln!(
            "WM_SIZING: before - width={}, height={}, min_width={}, min_height={}, edge={}",
            width_before, height_before, min_width, min_height, wparam
        );

        if width_before < min_width {
            match wparam as u32 {
                WMSZ_LEFT | WMSZ_TOPLEFT | WMSZ_BOTTOMLEFT => {
                    (*rect).left = (*rect).right - min_width;
                }
                WMSZ_RIGHT | WMSZ_TOPRIGHT | WMSZ_BOTTOMRIGHT => {
                    (*rect).right = (*rect).left + min_width;
                }
                _ => {}
            }
        }

        if height_before < min_height {
            match wparam as u32 {
                WMSZ_TOP | WMSZ_TOPLEFT | WMSZ_TOPRIGHT => {
                    (*rect).top = (*rect).bottom - min_height;
                }
                WMSZ_BOTTOM | WMSZ_BOTTOMLEFT | WMSZ_BOTTOMRIGHT => {
                    (*rect).bottom = (*rect).top + min_height;
                }
                _ => {}
            }
        }

        let width_after = (*rect).right - (*rect).left;
        let height_after = (*rect).bottom - (*rect).top;
        eprintln!(
            "WM_SIZING: after - width={}, height={}",
            width_after, height_after
        );

        return TRUE as LRESULT;
    }

    if msg == WM_WINDOWPOSCHANGING {
        let wp = lparam as *mut WINDOWPOS;
        if (*wp).flags & SWP_NOSIZE == 0 {
            let screen_width = GetSystemMetrics(SM_CXSCREEN);
            let screen_height = GetSystemMetrics(SM_CYSCREEN);
            let min_width = screen_width / 4;
            let min_height = screen_height / 3;

            if (*wp).cx < min_width as i32 {
                (*wp).cx = min_width as i32;
            }
            if (*wp).cy < min_height as i32 {
                (*wp).cy = min_height as i32;
            }

            if (*wp).cy >= screen_height - 10 {
                let mut rect: RECT = std::mem::zeroed();
                GetWindowRect(hwnd, &mut rect);
                (*wp).cy = rect.bottom - rect.top;
            }
        }
    }

    let orig_proc = ORIGINAL_WND_PROC.lock().unwrap();
    if let Some(proc) = *orig_proc {
        CallWindowProcW(std::mem::transmute(proc), hwnd, msg, wparam, lparam)
    } else {
        DefWindowProcW(hwnd, msg, wparam, lparam)
    }
}

pub fn disable_maximize(hwnd: HWND) {
    unsafe {
        eprintln!("disable_maximize called, hwnd={}", hwnd as usize);

        // 移除窗口装饰（边框、标题栏）
        let style = GetWindowLongW(hwnd, GWL_STYLE);
        let new_style = (style as u32)
            & !(WS_MAXIMIZEBOX as u32)
            & !(WS_CAPTION as u32)
            & !(WS_THICKFRAME as u32)
            & !(WS_BORDER as u32)
            & !(WS_DLGFRAME as u32)
            & !(WS_SYSMENU as u32)
            & !(WS_MINIMIZEBOX as u32);
        SetWindowLongW(hwnd, GWL_STYLE, new_style as i32);

        // 移除扩展窗口样式
        let ex_style = GetWindowLongW(hwnd, GWL_EXSTYLE);
        let new_ex_style = (ex_style as u32)
            & !(WS_EX_WINDOWEDGE as u32)
            & !(WS_EX_DLGMODALFRAME as u32)
            & !(WS_EX_CLIENTEDGE as u32)
            & !(WS_EX_STATICEDGE as u32);
        SetWindowLongW(hwnd, GWL_EXSTYLE, new_ex_style as i32);

        let old_proc = SetWindowLongW(hwnd, GWLP_WNDPROC, subclass_wnd_proc as isize as i32);
        eprintln!("SetWindowLongW GWLP_WNDPROC returned old_proc={}", old_proc);
        *ORIGINAL_WND_PROC.lock().unwrap() = Some(old_proc as isize);

        SetWindowPos(
            hwnd,
            null_mut(),
            0,
            0,
            0,
            0,
            SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_FRAMECHANGED,
        );

        eprintln!("disable_maximize completed");
    }
}

unsafe extern "system" fn hide_all_taskbar_icons(hwnd: HWND, process_id: LPARAM) -> BOOL {
    let mut pid: u32 = 0;
    GetWindowThreadProcessId(hwnd, &mut pid);

    if pid == process_id as u32 {
        let ex_style = GetWindowLongW(hwnd, GWL_EXSTYLE) as u32;
        if (ex_style & WS_EX_APPWINDOW) != 0 {
            let new_ex_style = (ex_style | WS_EX_TOOLWINDOW) & !WS_EX_APPWINDOW;
            SetWindowLongW(hwnd, GWL_EXSTYLE, new_ex_style as i32);

            SetWindowPos(
                hwnd,
                null_mut() as HWND,
                0,
                0,
                0,
                0,
                SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_FRAMECHANGED,
            );
        }
    }

    TRUE
}

pub fn hide_webview2_taskbar_icon() {
    unsafe {
        let process_id = GetCurrentProcessId();
        EnumWindows(Some(hide_all_taskbar_icons), process_id as LPARAM);
    }
}

pub fn start_drag(hwnd: HWND) {
    unsafe {
        ReleaseCapture();
        SendMessageW(hwnd, WM_NCLBUTTONDOWN, HTCAPTION as usize, 0);
    }
}
