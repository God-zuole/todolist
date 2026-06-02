use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Project {
    pub id: String,
    pub name: String,
    pub color: String,
    pub icon: String,
    pub created_at: String,
    pub last_opened_at: String,
    #[serde(default = "default_max_content_length")]
    pub max_content_length: u32,
    #[serde(default)]
    pub selected_tags: Vec<String>,
}

fn default_max_content_length() -> u32 {
    500
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Task {
    pub id: String,
    pub content: String,
    pub priority: String,
    pub tags: Vec<String>,
    pub completed: bool,
    pub created_at: String,
    pub completed_at: Option<String>,
    #[serde(default)]
    pub order: i64,
    pub project_id: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Tag {
    pub id: String,
    pub name: String,
    pub color: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub window_x: i32,
    pub window_y: i32,
    pub window_width: u32,
    pub window_height: u32,
    pub auto_start: bool,
    pub hotkey_add: String,
    pub hotkey_toggle: String,
    pub show_completed: bool,
    #[serde(default)]
    pub is_locked: bool,
    #[serde(default = "default_opacity")]
    pub opacity: f64,
    #[serde(default = "default_bg_color")]
    pub background_color: String,
    #[serde(default = "default_font_color")]
    pub font_color: String,
    #[serde(default = "default_font_scale")]
    pub font_scale: f64,
    #[serde(default = "default_delete_confirm")]
    pub delete_confirm: bool,
    #[serde(default)]
    pub split_mode: bool,
    #[serde(default = "default_font_family")]
    pub font_family: String,
    #[serde(default)]
    pub last_project_id: Option<String>,
}

fn default_opacity() -> f64 {
    0.85
}
fn default_bg_color() -> String {
    "#1e1e1e".to_string()
}
fn default_font_color() -> String {
    "#ffffff".to_string()
}
fn default_font_scale() -> f64 {
    1.0
}
fn default_delete_confirm() -> bool {
    true
}
fn default_font_family() -> String {
    "Microsoft YaHei, sans-serif".to_string()
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppData {
    #[serde(default)]
    pub projects: Vec<Project>,
    pub tasks: Vec<Task>,
    pub tags: Vec<Tag>,
    pub settings: AppSettings,
}

fn get_data_path() -> PathBuf {
    let app_data = std::env::var("APPDATA").unwrap_or_else(|_| ".".to_string());
    PathBuf::from(app_data)
        .join("desktop-todo")
        .join("data.json")
}

fn get_now() -> String {
    chrono::Local::now().to_rfc3339()
}

pub fn load_data() -> AppData {
    let path = get_data_path();

    if path.exists() {
        let content = fs::read_to_string(&path).unwrap_or_else(|_| "{}".to_string());
        let mut data: AppData = serde_json::from_str(&content).unwrap_or_else(|_| default_data());

        if data.projects.is_empty() {
            let now = get_now();
            data.projects.push(Project {
                id: "default".to_string(),
                name: "默认项目".to_string(),
                color: "#64b4ff".to_string(),
                icon: "📋".to_string(),
                created_at: now.clone(),
                last_opened_at: now.clone(),
                max_content_length: 500,
                selected_tags: vec!["work".to_string(), "life".to_string(), "study".to_string()],
            });

            for task in &mut data.tasks {
                if task.project_id.is_empty() {
                    task.project_id = "default".to_string();
                }
                if task.order == 0 {
                    task.order = chrono::Local::now().timestamp_millis();
                }
            }

            data.settings.last_project_id = Some("default".to_string());

            save_data(&data).unwrap_or_else(|e| eprintln!("Migration save error: {}", e));
        }

        data
    } else {
        default_data()
    }
}

pub fn save_data(data: &AppData) -> Result<(), String> {
    let path = get_data_path();

    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }

    let content = serde_json::to_string_pretty(data).map_err(|e| e.to_string())?;
    fs::write(&path, content).map_err(|e| e.to_string())?;

    Ok(())
}

fn default_data() -> AppData {
    let now = get_now();
    AppData {
        projects: vec![Project {
            id: "default".to_string(),
            name: "默认项目".to_string(),
            color: "#64b4ff".to_string(),
            icon: "📋".to_string(),
            created_at: now.clone(),
            last_opened_at: now.clone(),
            max_content_length: 500,
            selected_tags: vec!["work".to_string(), "life".to_string(), "study".to_string()],
        }],
        tasks: Vec::new(),
        tags: vec![
            Tag {
                id: "work".to_string(),
                name: "工作".to_string(),
                color: "#64b4ff".to_string(),
            },
            Tag {
                id: "life".to_string(),
                name: "生活".to_string(),
                color: "#ffa500".to_string(),
            },
            Tag {
                id: "study".to_string(),
                name: "学习".to_string(),
                color: "#c084fc".to_string(),
            },
        ],
        settings: AppSettings {
            window_x: 100,
            window_y: 100,
            window_width: 0,
            window_height: 0,
            auto_start: false,
            hotkey_add: "".to_string(),
            hotkey_toggle: "Ctrl+Shift+T".to_string(),
            show_completed: false,
            is_locked: false,
            opacity: 0.85,
            background_color: "#1e1e1e".to_string(),
            font_color: "#ffffff".to_string(),
            font_scale: 1.0,
            delete_confirm: true,
            split_mode: false,
            font_family: "Microsoft YaHei, sans-serif".to_string(),
            last_project_id: Some("default".to_string()),
        },
    }
}
