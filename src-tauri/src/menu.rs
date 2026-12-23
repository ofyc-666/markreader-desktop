// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 DigiGate

/*---------------------------------------------------------------------------------------------
 *  Application menu. View-state items just message the renderer,
 *  which owns that state, so the item ids below double as the IPC channel names.
 *--------------------------------------------------------------------------------------------*/

use tauri::menu::{Menu, MenuBuilder, MenuItemBuilder, SubmenuBuilder};
use tauri::{AppHandle, Emitter, Manager, Runtime};

use crate::{commands, AppState, WINDOW_LABEL};

/// Zoom step — a factor of 1.2 per press.
const ZOOM_STEP: f64 = 1.2;
const ZOOM_MIN: f64 = 0.25;
const ZOOM_MAX: f64 = 5.0;

pub fn versions() -> String {
	format!(
		"应用框架 {} · 浏览器内核 {}",
		tauri::VERSION,
		tauri::webview_version().unwrap_or_else(|_| "未知".into())
	)
}

pub fn build<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<Menu<R>> {
	let item = |id: &str, label: &str, accelerator: Option<&str>| {
		let mut builder = MenuItemBuilder::with_id(id, label);
		if let Some(accelerator) = accelerator {
			builder = builder.accelerator(accelerator);
		}
		builder.build(app)
	};

	let file = SubmenuBuilder::new(app, "文件")
		.item(&item("open_file", "打开文件…", Some("CmdOrCtrl+O"))?)
		.item(&item("open_folder", "打开文件夹…", Some("CmdOrCtrl+Shift+O"))?)
		.separator()
		.item(&item("file_info", "文件信息", None)?)
		.item(&item("reload", "重新加载文档", Some("CmdOrCtrl+R"))?)
		.separator()
		.item(&item("close_tab", "关闭标签页", Some("CmdOrCtrl+W"))?)
		.item(&item("reopen_closed_tab", "重新打开关闭的标签页", Some("CmdOrCtrl+Shift+T"))?)
		.separator();
	// Cmd+W closes a tab now, as it does in every tabbed Mac app, so closing the window moves to
	// Cmd+Shift+W. The predefined item cannot be rebound, hence one of our own.
	let file = if cfg!(target_os = "macos") {
		file.item(&item("close_window", "关闭窗口", Some("CmdOrCtrl+Shift+W"))?)
	} else {
		file.quit_with_text("退出")
	}
	.build()?;

	let edit = SubmenuBuilder::new(app, "编辑")
		.copy_with_text("复制")
		.select_all_with_text("全选")
		.separator()
		.item(&item("find", "在文档中查找…", Some("CmdOrCtrl+F"))?)
		.build()?;

	let theme = SubmenuBuilder::new(app, "主题")
		.item(&item("theme_system", "跟随系统", None)?)
		.item(&item("theme_light", "浅色", None)?)
		.item(&item("theme_dark", "深色", None)?)
		.build()?;

	let front_matter = SubmenuBuilder::new(app, "文档元数据")
		.item(&item("front_matter_table", "显示为表格", None)?)
		.item(&item("front_matter_code", "显示为代码块", None)?)
		.item(&item("front_matter_hide", "隐藏", None)?)
		.build()?;

	let view = SubmenuBuilder::new(app, "视图")
		.item(&item("toggle_sidebar", "显示或隐藏文件列表", Some("CmdOrCtrl+B"))?)
		.item(&item("toggle_toc", "显示或隐藏大纲", Some("CmdOrCtrl+Shift+B"))?)
		.separator()
		.item(&item("typography", "阅读排版…", None)?)
		.item(&theme)
		.item(&item("cycle_theme", "切换浅色与深色模式", Some("CmdOrCtrl+K"))?)
		.separator()
		.item(&item("word_wrap", "代码块自动换行", None)?)
		.item(&item("math", "数学公式", None)?)
		.item(&item("mermaid", "流程图与图表", None)?)
		.item(&front_matter)
		.separator()
		.item(&item("zoom_reset", "重置缩放", Some("CmdOrCtrl+0"))?)
		.item(&item("zoom_in", "放大", Some("CmdOrCtrl+="))?)
		.item(&item("zoom_out", "缩小", Some("CmdOrCtrl+-"))?)
		.separator()
		.item(&item("fullscreen", "切换全屏", Some("F11"))?)
		.item(&item("devtools", "显示或隐藏开发者工具", Some("CmdOrCtrl+Shift+I"))?)
		.build()?;

	let versions = versions();
	let help = SubmenuBuilder::new(app, "帮助")
		.item(&item("about", "关于 MarkReader", None)?)
		.item(
			&MenuItemBuilder::with_id("versions", versions)
				.enabled(false)
				.build(app)?,
		)
		.build()?;

	let mut menu = MenuBuilder::new(app);
	if cfg!(target_os = "macos") {
		// The standard macOS application menu.
		let app_menu = SubmenuBuilder::new(app, "MarkReader")
			.about(None)
			.separator()
			.services()
			.separator()
			.hide()
			.hide_others()
			.show_all()
			.separator()
			.quit_with_text("退出")
			.build()?;
		menu = menu.item(&app_menu);
	}

	menu.items(&[&file, &edit, &view, &help]).build()
}

/// Routes a menu click. Anything the renderer owns is forwarded on the channel it already
/// listens to; the rest is window work the backend has to do itself.
pub fn handle_event(app: &AppHandle, id: &str) {
	match id {
		"open_file" => commands::pick_file(app, WINDOW_LABEL),
		"open_folder" => commands::pick_folder(app, WINDOW_LABEL),
		"file_info" => emit(app, "command:fileInfo", ()),
		"typography" => emit(app, "command:typography", ()),
		"reload" => emit(app, "command:reloadDocument", ()),
		"close_tab" => emit(app, "command:closeTab", ()),
		"reopen_closed_tab" => emit(app, "command:reopenClosedTab", ()),
		"close_window" => {
			if let Some(window) = app.get_webview_window(WINDOW_LABEL) {
				let _ = window.close();
			}
		}
		"find" => emit(app, "command:find", ()),
		"toggle_sidebar" => emit(app, "command:toggleSidebar", ()),
		"toggle_toc" => emit(app, "command:toggleToc", ()),
		"cycle_theme" => emit(app, "command:cycleTheme", ()),
		"theme_system" => emit(app, "command:setTheme", "system"),
		"theme_light" => emit(app, "command:setTheme", "light"),
		"theme_dark" => emit(app, "command:setTheme", "dark"),
		"word_wrap" => emit(app, "command:toggleWordWrap", ()),
		"math" => emit(app, "command:toggleMath", ()),
		"mermaid" => emit(app, "command:toggleMermaid", ()),
		"front_matter_table" => emit(app, "command:setFrontMatter", "table"),
		"front_matter_code" => emit(app, "command:setFrontMatter", "codeBlock"),
		"front_matter_hide" => emit(app, "command:setFrontMatter", "hide"),
		"about" => emit(app, "command:about", ()),
		"zoom_reset" => zoom(app, None),
		"zoom_in" => zoom(app, Some(ZOOM_STEP)),
		"zoom_out" => zoom(app, Some(1.0 / ZOOM_STEP)),
		"fullscreen" => toggle_fullscreen(app),
		"devtools" => toggle_devtools(app),
		_ => {}
	}
}

fn emit<P: serde::Serialize + Clone>(app: &AppHandle, channel: &str, payload: P) {
	let _ = app.emit(channel, payload);
}

/// `factor: None` resets, otherwise the current zoom is multiplied by it.
fn zoom(app: &AppHandle, factor: Option<f64>) {
	let Some(state) = app.try_state::<AppState>() else {
		return;
	};
	let Ok(mut current) = state.zoom.lock() else {
		return;
	};

	*current = match factor {
		None => 1.0,
		Some(factor) => (*current * factor).clamp(ZOOM_MIN, ZOOM_MAX),
	};

	if let Some(window) = app.get_webview_window(WINDOW_LABEL) {
		let _ = window.set_zoom(*current);
	}
}

fn toggle_fullscreen(app: &AppHandle) {
	if let Some(window) = app.get_webview_window(WINDOW_LABEL) {
		let is_fullscreen = window.is_fullscreen().unwrap_or(false);
		let _ = window.set_fullscreen(!is_fullscreen);
	}
}

fn toggle_devtools(app: &AppHandle) {
	#[cfg(any(debug_assertions, feature = "devtools"))]
	if let Some(window) = app.get_webview_window(WINDOW_LABEL) {
		if window.is_devtools_open() {
			window.close_devtools();
		} else {
			window.open_devtools();
		}
	}
	#[cfg(not(any(debug_assertions, feature = "devtools")))]
	let _ = app;
}
