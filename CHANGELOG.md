# Changelog

All notable changes to this project are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com) and this project
adheres to [Semantic Versioning](https://semver.org).

## [0.3.0](https://github.com/ofyc-666/markreader-desktop/releases/tag/v0.3.0) · 中文版 · 2026-12-24

这是由 [ofyc-666](https://github.com/ofyc-666) 维护的非官方分支，基于 [usamaiqb/markreader-desktop v0.2.2](https://github.com/usamaiqb/markreader-desktop/releases/tag/v0.2.2) 修改。以下历史版本属于上游项目。

- 为 Windows x64 提供简体中文界面、菜单和安装程序，使用独立的应用标识及设置目录。
- 合并标题栏与工具栏，左侧显示文件列表、大纲和阅读进度，底栏显示文件路径、编码和字号。
- 增加紧凑、微柔和舒展三种排版，支持字号调整和深浅主题。
- 从资源管理器打开单个文件时只显示当前文件。保留应用内多标签阅读和重新打开关闭标签页的快捷键。
- 打开长文时优先显示开头，减少空状态闪现并改善大纲跟随滚动的效率。

## [0.2.2] - 2026-12-06

### Changed
- New app icon: a stack of three documents on a green tile replaces the M and arrow.

### Fixed
- The tab strip's scrollbar looks like VS Code's again: a thin 3px bar that shows only while the
  pointer is over the tabs. It had become a native scrollbar with arrow buttons, a white track
  in the dark theme, and 11px taken from the tabs.

## [0.2.1] - 2026-12-04

### Changed
- Find keeps your place while you type. Typing a query highlights and counts every match and
  marks the nearest one, but no longer jumps to the first match in the document. Enter and
  next / previous move between matches, starting from where you are reading.
- Mermaid subgraphs are drawn with an outline on the page background, so nested subgraphs no
  longer disappear, and their titles move clear of edges that would cross them, as in VS
  Code's preview.
- Headings no longer show a `#` link on hover, as in VS Code's preview. Links to a heading
  (`[text](#section)`) and the outline still work.
- In a narrow window, the document's side margin is 16px instead of 32px.
- The icon's arrow is green, to match MarkReader for Android.
- Linux: the AppStream ID is now `io.github.usamaiqb.markreader-desktop`.

### Fixed
- Find no longer fails on a query with very many matches, such as a single letter in a large
  document.
- Local images written as HTML (`<img>` and `<picture>`, as most READMEs do) now load, the same
  as Markdown images.
- A live reload right after a tab is restored no longer resets its scroll position, and
  switching tabs saves the right position.

## [0.2.0] - 2026-11-05

### Added
- Tabs: open several documents in one window. Clicking a file in the sidebar or following a
  link opens a preview tab (shown in italics) that the next one replaces; double-click a tab
  to pin it. Tabs with the same file name show their folder.
- Tab shortcuts: Ctrl+W closes the tab, Ctrl+Shift+T reopens the last closed one, Ctrl+Tab
  switches by most recent use, Ctrl+PgUp/PgDn move left and right, and Ctrl+1–9 jump to a
  tab. Middle-click closes a tab, and Ctrl+click or middle-click on a link opens it in a
  background tab. On macOS, Cmd+W closes a tab and Close Window moves to Cmd+Shift+W.
- Each tab keeps its own scroll position.
- Open several files at once from the command line, the Open dialog, or drag and drop. A
  second launch hands all of its files to the window already open.
- The tabs from the last session are reopened on launch: their order, pinned state, scroll
  positions and the active tab. Files deleted since then are skipped without an error. Set
  `"restoreSession": false` in `settings.json` to turn this off.

### Changed
- Documents opened from the sidebar or a link now also appear in the system's recent
  documents list.

### Fixed
- A mermaid diagram that fails to parse no longer leaves mermaid's "Syntax error in text"
  graphic in the document.

## [0.1.0] - 2026-10-13

### Added
- MarkReader, a standalone Markdown reader built from VS Code's Markdown preview
- Markdown rendering with syntax highlighting (55 languages), math (KaTeX), and diagram support (mermaid)
- Encoding detection on read: UTF-8, UTF-8 with a BOM, and UTF-16 with or without one
- Open documents from inside the app, drag-and-drop, the command line, or by double-clicking a `.md` file
- Folder browsing with a Markdown file sidebar
- File watching with live reload
- Settings persisted to `settings.json` in the platform config directory, hand-editable and the only way to set `fontSize`, `lineHeight`, `fontFamily` and the KaTeX `mathMacros` table
- Cross-platform shell (Tauri) with installers for Windows (NSIS) and Linux (deb, AppImage)
