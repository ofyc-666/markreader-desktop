<p align="center">
  <img src="build/icon.svg" width="88" height="88" alt="MarkReader">
</p>

<h1 align="center">MarkReader · 中文版</h1>

<p align="center">双击打开 Markdown，直接读正文。</p>

<p align="center">
  <strong><a href="https://github.com/ofyc-666/markreader-desktop/releases/download/v0.3.0/MarkReader-0.3.0-zh-Setup.exe">下载 Windows x64 安装包</a></strong>
  · <a href="https://github.com/ofyc-666/markreader-desktop/releases">发行记录与校验值</a>
  · <a href="https://github.com/ofyc-666/markreader-desktop/issues">反馈问题</a>
</p>

MarkReader 是一款只读的桌面 Markdown 阅读器。用它打开一篇笔记、一份 AI 生成的报告或项目里的 README，无需导入资料库，也不会改动原文件。

本中文版基于 [usamaiqb/markreader-desktop](https://github.com/usamaiqb/markreader-desktop) 独立维护，感谢原作者和上游贡献者。

![浅色模式下阅读摄影笔记，左侧显示文档大纲和进度，底部显示路径、编码和字号](metadata/screenshots/zh/reading.png)

## 开始阅读

1. [下载安装包](https://github.com/ofyc-666/markreader-desktop/releases/download/v0.3.0/MarkReader-0.3.0-zh-Setup.exe)，按中文向导安装。开始菜单里显示为 **MarkReader 中文版**。
2. 右键单击 `.md` 文件，选择「打开方式」，将 MarkReader 中文版设为默认应用。以后双击文件就能直接阅读。也可以把文件拖到窗口里。
3. 点击右上角的 **Aa**，选择「紧凑」「微柔」或「舒展」。默认使用微柔、16 px。点击底栏的字号也能调整，偏好会自动保存。

当前提供 Windows x64 安装包，依赖 Microsoft Edge WebView2 运行时。安装包尚未进行代码签名，Windows 可能提示未知发布者。请从本仓库的 [Releases](https://github.com/ofyc-666/markreader-desktop/releases) 下载并核对 SHA-256。

## 一篇长文，或一整个文件夹

- **从资源管理器双击单个文件**，窗口只显示这次打开的文件。重新启动时默认不恢复上次的标签页。
- **想对照几份材料**，用 `Ctrl+O` 在应用内增加标签页，用 `Ctrl+Tab` 切换。打开文件夹后，单击文件预览，双击可保留标签页。
- **读长文**时，阅读器会优先显示开头，再完成全文渲染。左侧大纲跟随滚动，点击标题可以跳转。窄窗口会收起侧栏，给正文留出空间。
- **核对原文**时，点击底栏路径可查看完整文件名、编码和所在目录。用其他编辑器保存文件后，阅读器会自动刷新。

## 公式、代码与图表

支持 KaTeX 数学公式、代码高亮与复制、Mermaid 图表、表格和任务列表。点击右上角的月亮或太阳切换明暗，也可以在「视图 → 主题」里选择跟随系统。

| 数学公式与 Python 代码 | Mermaid 流程图与表格 |
| :---: | :---: |
| [![深色主题下的指数平滑公式与代码](metadata/screenshots/zh/code.png)](metadata/screenshots/zh/code.png) | [![深色主题下的采样流程图和参数表](metadata/screenshots/zh/code-detail.png)](metadata/screenshots/zh/code-detail.png) |

截图来自 Windows 实机。可以下载示例 [《蓝调时刻》](samples/摄影笔记/蓝调时刻.md) 和 [《指数平滑》](samples/数据手记/指数平滑.md)，在本地试读。

<details>
<summary>常用快捷键</summary>

| 操作 | 快捷键 |
| --- | --- |
| 打开文件 / 文件夹 | `Ctrl+O` / `Ctrl+Shift+O` |
| 显示或隐藏文件列表 / 大纲 | `Ctrl+B` / `Ctrl+Shift+B` |
| 查找 / 下一个匹配 / 上一个匹配 | `Ctrl+F` / `Enter` / `Shift+Enter` |
| 切换明暗 | `Ctrl+K` |
| 关闭标签页 / 重新打开 | `Ctrl+W` / `Ctrl+Shift+T` |
| 重新加载 / 切换全屏 | `Ctrl+R` / `F11` |

</details>

## 本地文件与隐私

无需账号。文档在本机渲染，如果文档引用了远程图片或媒体，阅读器会向相应服务器请求这些资源。打开外部链接时会调用系统浏览器。

中文版单独保存偏好和会话数据，目录为 `%APPDATA%\io.github.ofyc-666.markreader.zh`。默认不恢复标签页，但本机会话文件仍可能记录打开过的文件路径。

## 从源码构建

在 Windows x64 上准备 Node.js 24.15 或更高的 24.x 版本、Rust 稳定版、MSVC C++ 构建工具和 WebView2。安装依赖后可以选择运行开发版，或直接构建安装包。

```powershell
git clone https://github.com/ofyc-666/markreader-desktop.git
cd markreader-desktop
git checkout v0.3.0
npm ci
npm run package:win
```

安装包输出到 `src-tauri/target/release/bundle/nsis/`。开发调试用 `npm start`，验证发布版用 `npm run verify:packaged`。更多说明见 [贡献指南](.github/CONTRIBUTING.md) 和 [项目架构](docs/ARCHITECTURE.md)。

## 致谢与许可

感谢 [usamaiqb](https://github.com/usamaiqb)、DigiGate 和 [MarkReader 原项目](https://github.com/usamaiqb/markreader-desktop) 的所有贡献者。原项目提供了独立桌面阅读器、Markdown 渲染、文件监听和标签管理等基础。也感谢 Visual Studio Code、Tauri、markdown-it、KaTeX 和 Mermaid 的开发者。

本仓库是非官方分支，由 [ofyc-666](https://github.com/ofyc-666) 基于上游 [v0.2.2](https://github.com/usamaiqb/markreader-desktop/releases/tag/v0.2.2) 修改。2026 年 12 月 24 日发布的中文版 0.3.0 改动了中文界面、窗口与菜单、阅读排版、大纲导航、文件打开行为和 Windows 打包配置。详见 [更新记录](CHANGELOG.md)。

整体采用 [GPL-3.0-only](LICENSE) 许可，不提供担保。源自 Visual Studio Code 的部分保留 Microsoft 的 MIT 许可，详见 [第三方声明](licenses/NOTICE.md) 和 [MIT 许可全文](licenses/vscode.txt)。
