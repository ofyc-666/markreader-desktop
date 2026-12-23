// SPDX-License-Identifier: GPL-3.0-only

import { getConfig } from './config';
import type { MarkReaderApi } from './host';

interface Item {
	label: string;
	id?: string;
	key?: string;
	icon?: string;
	checked?: boolean;
	disabled?: boolean;
	children?: Items;
}

type Items = (Item | null)[];

const icons = {
	file: 'M6 3h8l5 5v13H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM14 3v6h5M9 13h6M9 17h4',
	edit: 'M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5ZM14 6l4 4M4 16l4 4',
	view: 'M4 6h9m4 0h3M4 12h3m4 0h9M4 18h9m4 0h3M17 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM17 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
	help: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9.4 9.4a2.7 2.7 0 1 1 4.3 2.2C12.6 12.3 12 12.7 12 14m0 2.6v.1',
	next: 'm9 6 6 6-6 6',
	check: 'M5 12.5 10 17l9-10',
};

function icon(path: string): SVGSVGElement {
	const ns = 'http://www.w3.org/2000/svg';
	const svg = document.createElementNS(ns, 'svg');
	svg.setAttribute('viewBox', '0 0 24 24');
	svg.setAttribute('aria-hidden', 'true');
	const shape = document.createElementNS(ns, 'path');
	shape.setAttribute('d', path);
	svg.append(shape);
	return svg;
}

function menuItems(api: MarkReaderApi): Items {
	const config = getConfig();
	const has = (name: string) => document.body.classList.contains(name);
	const empty = has('no-document');
	const file = !empty && !document.getElementById('doc-title')!.hasAttribute('disabled');
	const item = (id: string, label: string, key?: string, disabled = false): Item => ({ id, label, key, disabled });
	const toggle = (id: string, label: string, checked: boolean, key?: string): Item => ({ id, label, checked, key });
	return [
		{ label: '文件', icon: icons.file, children: [
			item('open_file', '打开文件…', 'Ctrl+O'),
			item('open_folder', '打开文件夹…', 'Ctrl+Shift+O'),
			null,
			item('file_info', '文件信息', undefined, !file),
			item('reload', '重新加载文档', 'Ctrl+R', !file),
			null,
			item('close_tab', '关闭标签页', 'Ctrl+W', empty),
			item('reopen_closed_tab', '重新打开关闭的标签页', 'Ctrl+Shift+T'),
			null,
			item('close_window', '退出', 'Alt+F4'),
		] },
		{ label: '编辑', icon: icons.edit, children: [
			item('copy', '复制', 'Ctrl+C'),
			item('select_all', '全选', 'Ctrl+A'),
			null,
			item('find', '在文档中查找…', 'Ctrl+F'),
		] },
		{ label: '视图', icon: icons.view, children: [
			toggle('toggle_sidebar', '文件列表', has('has-sidebar'), 'Ctrl+B'),
			toggle('toggle_toc', '大纲', has('has-outline'), 'Ctrl+Shift+B'),
			null,
			item('typography', '阅读排版…'),
			{ label: '主题', children: [
				toggle('theme_system', '跟随系统', config.theme === 'system'),
				toggle('theme_light', '浅色', config.theme === 'light'),
				toggle('theme_dark', '深色', config.theme === 'dark'),
			] },
			item('cycle_theme', '切换明暗', 'Ctrl+K'),
			null,
			toggle('word_wrap', '代码块自动换行', config.wordWrap),
			toggle('math', '数学公式', config.math),
			toggle('mermaid', '流程图与图表', config.mermaid),
			{ label: '文档元数据', children: [
				toggle('front_matter_table', '显示为表格', config.frontMatter === 'table'),
				toggle('front_matter_code', '显示为代码块', config.frontMatter === 'codeBlock'),
				toggle('front_matter_hide', '隐藏', config.frontMatter === 'hide'),
			] },
			null,
			item('zoom_reset', '重置缩放', 'Ctrl+0'),
			item('zoom_in', '放大', 'Ctrl+='),
			item('zoom_out', '缩小', 'Ctrl+−'),
			null,
			item('fullscreen', '切换全屏', 'F11'),
			item('devtools', '开发者工具', 'Ctrl+Shift+I', !api.frame?.devtools),
		] },
		{ label: '帮助', icon: icons.help, children: [
			item('about', '关于 MarkReader'),
			{ label: api.frame?.versions ?? '', disabled: true },
		] },
	];
}

interface Level {
	panel: HTMLElement;
	parent: HTMLElement;
	buttons: HTMLButtonElement[];
}

export function setupMenu(api: MarkReaderApi): void {
	const trigger = document.getElementById('btn-menu')!;
	const container = document.getElementById('app-menu')!;
	const levels: Level[] = [];
	let timer = 0;
	let previousFocus: HTMLElement | null = null;

	function closeFrom(depth: number): void {
		window.clearTimeout(timer);
		for (const level of levels.splice(depth)) {
			level.parent.setAttribute('aria-expanded', 'false');
			level.panel.remove();
		}
		if (!depth) {
			container.hidden = true;
		}
	}

	function dismiss(): void {
		const restore = container.contains(document.activeElement);
		closeFrom(0);
		if (restore) {
			previousFocus?.focus({ preventScroll: true });
		}
	}

	function execute(id: string): void {
		dismiss();
		if (id === 'copy') {
			document.execCommand('copy');
		} else if (id === 'select_all') {
			if (document.activeElement instanceof HTMLInputElement) {
				document.activeElement.select();
			} else {
				const target = document.getElementById('content')!;
				window.getSelection()?.selectAllChildren(target);
			}
		} else {
			void api.menuAction?.(id);
		}
	}

	function open(items: Items, parent: HTMLElement, depth: number, keyboard: boolean): void {
		window.clearTimeout(timer);
		if (levels[depth]?.parent === parent) {
			if (keyboard) {
				levels[depth].buttons[0]?.focus();
			}
			return;
		}
		closeFrom(depth);
		container.hidden = false;
		parent.setAttribute('aria-expanded', 'true');
		const panel = document.createElement('div');
		panel.className = 'menu-panel';
		panel.setAttribute('role', 'menu');
		panel.setAttribute('aria-label', parent.getAttribute('aria-label')!);
		const buttons: HTMLButtonElement[] = [];
		levels.push({ panel, parent, buttons });
		panel.onpointerenter = () => window.clearTimeout(timer);
		panel.onscroll = () => {
			if (levels[depth]?.panel === panel && levels[depth + 1]) {
				closeFrom(depth + 1);
			}
		};
		for (const item of items) {
			if (!item) {
				const divider = document.createElement('div');
				divider.setAttribute('role', 'separator');
				panel.append(divider);
				continue;
			}
			const button = document.createElement('button');
			button.tabIndex = -1;
			button.disabled = !!item.disabled;
			button.setAttribute('role', item.checked === undefined ? 'menuitem' : 'menuitemcheckbox');
			button.setAttribute('aria-label', item.label);
			if (item.id) {
				button.dataset.command = item.id;
			}
			if (item.checked !== undefined) {
				button.setAttribute('aria-checked', String(item.checked));
			}
			if (item.icon || item.checked) {
				button.append(icon(item.icon ?? icons.check));
			}
			const label = document.createElement('span');
			label.textContent = item.label;
			button.append(label);
			const submenu = item.children;
			if (submenu) {
				button.setAttribute('aria-haspopup', 'menu');
				button.setAttribute('aria-expanded', 'false');
				button.append(icon(icons.next));
			} else if (item.key) {
				const shortcut = document.createElement('span');
				shortcut.textContent = item.key;
				button.append(shortcut);
			} else if (!item.id) {
				button.className = 'menu-note';
			}
			const expand = (focus: boolean) => {
				if (submenu) {
					open(submenu, button, depth + 1, focus);
				} else {
					closeFrom(depth + 1);
				}
			};
			button.onpointerenter = event => {
				if (event.pointerType === 'mouse') {
					window.clearTimeout(timer);
					timer = window.setTimeout(() => expand(false), levels[depth + 1] ? 210 : 115);
				}
			};
			button.onpointerleave = () => window.clearTimeout(timer);
			button.onclick = event => {
				if (submenu) {
					expand(event.detail === 0);
				} else if (item.id) {
					execute(item.id);
				}
			};
			if (!button.disabled) {
				buttons.push(button);
			}
			panel.append(button);
		}
		container.append(panel);
		const rect = parent.getBoundingClientRect();
		const width = panel.offsetWidth;
		const height = panel.offsetHeight;
		let left = depth ? levels[depth - 1].panel.getBoundingClientRect().right + 4 : rect.left;
		if (depth && left + width > innerWidth - 8) {
			left = levels[depth - 1].panel.getBoundingClientRect().left - width - 4;
		}
		panel.style.left = Math.max(8, Math.min(left, innerWidth - width - 8)) + 'px';
		panel.style.top = Math.max(8, Math.min(depth ? rect.top - 7 : rect.bottom + 6, innerHeight - height - 8)) + 'px';
		if (keyboard) {
			buttons[0]?.focus({ preventScroll: true });
		}
	}

	function show(keyboard: boolean): void {
		previousFocus = document.activeElement as HTMLElement | null;
		open(menuItems(api), trigger, 0, keyboard);
	}

	trigger.onclick = event => container.hidden ? show(event.detail === 0) : dismiss();
	// Keep the document selection and the focused input intact for Copy and Select All.
	container.onmousedown = event => event.preventDefault();
	document.addEventListener('pointerdown', event => {
		const target = event.target as Node;
		if (!container.hidden && !container.contains(target) && !trigger.contains(target)) {
			dismiss();
		}
	});
	window.addEventListener('blur', dismiss);
	window.addEventListener('resize', dismiss);
	window.addEventListener('keydown', event => {
		if (container.hidden) {
			if (event.target === trigger && event.key === 'ArrowDown') {
				event.preventDefault();
				show(true);
			}
			return;
		}
		const depth = levels.length - 1;
		const { parent, buttons } = levels[depth];
		const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
		window.clearTimeout(timer);
		switch (event.key) {
			case 'Escape':
			case 'ArrowLeft':
				if (depth > 0) {
					closeFrom(depth);
					parent.focus({ preventScroll: true });
				} else {
					dismiss();
				}
				break;
			case 'ArrowDown':
			case 'ArrowUp':
			case 'Home':
			case 'End': {
				const down = event.key === 'ArrowDown';
				const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
					: index < 0 ? (down ? 0 : buttons.length - 1)
						: (index + (down ? 1 : -1) + buttons.length) % buttons.length;
				buttons[next]?.focus();
				break;
			}
			case 'ArrowRight':
			case 'Enter':
			case ' ': {
				const target = buttons[index] ?? buttons[0];
				if (target && (event.key !== 'ArrowRight' || target.hasAttribute('aria-haspopup'))) {
					target.click();
				}
				break;
			}
			default:
				dismiss();
				return;
		}
		event.preventDefault();
		event.stopImmediatePropagation();
	}, true);
}
