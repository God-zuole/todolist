# Desktop Todo

一个基于 Tauri + React + TypeScript 构建的桌面待办事项应用。

## 功能特性

- ✅ 任务管理（创建、编辑、删除、完成）
- 📁 项目分类管理
- 🏷️ 标签系统
- 🔍 任务筛选和搜索
- ⚙️ 个性化设置
- ⌨️ 全局快捷键支持
- 📸 截图功能
- 🖥️ 系统托盘支持

## 技术栈

- **前端**: React 18 + TypeScript + Vite
- **后端**: Tauri (Rust)
- **样式**: CSS

## 开发环境

### 前置要求

- Node.js >= 16
- Rust >= 1.70
- Tauri CLI

### 安装依赖

```bash
# 安装前端依赖
npm install

# 安装 Tauri CLI（如果未安装）
npm install -g @tauri-apps/cli
```

### 开发模式

```bash
npm run dev
```

### 构建应用

```bash
npm run build
```

## 项目结构

```
├── src/                    # 前端源码
│   ├── components/         # React 组件
│   ├── hooks/              # 自定义 Hooks
│   ├── types/              # TypeScript 类型定义
│   └── styles/             # 样式文件
├── src-tauri/              # Tauri 后端源码
│   ├── src/                # Rust 源码
│   ├── icons/              # 应用图标
│   └── capabilities/       # Tauri 权限配置
├── index.html              # HTML 入口
├── vite.config.ts          # Vite 配置
└── package.json            # 项目配置
```

## 许可证

MIT License