// SPDX-License-Identifier: GPL-3.0-only

import { defaultConfig, getConfig, onConfigChanged, parseConfig, setConfig, type MarkReaderConfig } from './config';
import { setupMenu } from './menu';
import type { DocumentView } from './document';
import type { MarkReaderApi } from './host';

type Style = MarkReaderConfig['readingStyle'];
const presets = {
	compact: { size: 15, leading: 1.78 },
	soft: { size: 16, leading: 1.85 },
	open: { size: 16, leading: 2.12 },
};

const byId = (id: string) => document.getElementById(id)!;

function typography(readingStyle: Style, fontSize = presets[readingStyle].size) {
	const lineHeight = Math.round(presets[readingStyle].leading * fontSize * 100) / 100;
	return { readingStyle, fontSize, lineHeight };
}

function setupReading(settings: unknown): void {
	const saved = parseConfig(settings);
	// Upgrade the old desktop defaults without overwriting a custom size or spacing.
	const legacy = !saved.readingStyle && (saved.fontSize ?? 14) === 14 && (saved.lineHeight ?? 22) === 22;
	setConfig(legacy ? { ...saved, ...typography('soft') } : saved);
	const panel = byId('typography');
	const choices = panel.querySelectorAll<HTMLButtonElement>('button[data-style]');
	const smaller = byId('smaller') as HTMLButtonElement;
	const larger = byId('larger') as HTMLButtonElement;
	function apply({ readingStyle, fontSize, fontFamily, lineHeight }: MarkReaderConfig): void {
		const body = document.body;
		body.dataset.style = readingStyle;
		body.style.setProperty('--size', fontSize + 'px');
		body.style.setProperty('--leading', String(lineHeight / fontSize));
		if (fontFamily !== defaultConfig.fontFamily) {
			body.style.setProperty('--reading-font', fontFamily);
		}
		for (const choice of choices) {
			choice.setAttribute('aria-pressed', String(choice.dataset.style === readingStyle));
		}
		byId('status-font').textContent = byId('size-value').textContent = fontSize + ' px';
		smaller.disabled = fontSize <= 13;
		larger.disabled = fontSize >= 21;
	}
	for (const choice of choices) {
		choice.onclick = () => setConfig(typography(choice.dataset.style as Style));
	}
	smaller.onclick = () => setConfig(typography(getConfig().readingStyle, getConfig().fontSize - 1));
	larger.onclick = () => setConfig(typography(getConfig().readingStyle, getConfig().fontSize + 1));
	apply(getConfig());
	onConfigChanged(apply);
}

function setupFrame(api: MarkReaderApi): void {
	const action = api.windowAction;
	if (!action) {
		return;
	}
	document.body.classList.add('custom-frame');
	const toolbar = byId('toolbar');
	const maximize = byId('btn-maximize');
	const sync = (maximized: boolean) => {
		maximize.classList.toggle('restore', maximized);
		maximize.title = maximized ? '向下还原' : '最大化';
	};
	setupMenu(api);
	byId('btn-minimize').onclick = () => void action('minimize');
	byId('btn-close').onclick = () => void action('close');
	maximize.onclick = () => void action('maximize').then(sync);
	toolbar.addEventListener('mousedown', event => {
		if (event.button !== 0 || (event.target as Element).closest('button, .tab')) {
			return;
		}
		event.preventDefault();
		void action(event.detail === 2 ? 'maximize' : 'drag').then(sync);
	});
	window.addEventListener('resize', () => void action('state').then(sync));
	void action('state').then(sync);
}

export function setupChrome(view: DocumentView, api: MarkReaderApi): void {
	setupReading(api.settings);
	setupFrame(api);
	const viewer = byId('viewer');
	const info = byId('info');
	const typographyPanel = byId('typography');
	const top = byId('btn-type');
	const bottom = byId('status-font');
	const path = byId('doc-title');
	let anchor: HTMLElement | undefined;

	function dismiss(): void {
		if (!anchor) {
			return;
		}
		if (info.contains(document.activeElement) || typographyPanel.contains(document.activeElement)) {
			viewer.focus({ preventScroll: true });
		}
		info.hidden = typographyPanel.hidden = true;
		anchor.setAttribute('aria-expanded', 'false');
		anchor = undefined;
	}

	function toggle(button: HTMLElement): void {
		const close = anchor === button;
		dismiss();
		if (close || (button === path && !view.currentDocument?.encoding)) {
			return;
		}
		anchor = button;
		button.setAttribute('aria-expanded', 'true');
		const panel = button === path ? info : typographyPanel;
		panel.hidden = false;
		panel.classList.toggle('bottom', button !== top);
		const rect = button.getBoundingClientRect();
		panel.style.left = Math.max(8, Math.min(innerWidth - panel.offsetWidth - 8,
			button === path ? rect.left : rect.right - panel.offsetWidth / 2)) + 'px';
		panel.querySelector<HTMLElement>(button === path ? '#reveal' : 'button[aria-pressed=true]')?.focus({ preventScroll: true });
	}

	for (const button of [top, bottom, path]) {
		button.onclick = () => toggle(button);
		button.setAttribute('aria-expanded', 'false');
		button.setAttribute('aria-controls', button === path ? 'info' : 'typography');
	}
	api.onCommand('command:typography', () => toggle(top));
	api.onCommand('command:fileInfo', () => toggle(path));
	window.addEventListener('resize', dismiss);
	document.addEventListener('pointerdown', event => {
		const target = event.target as Node;
		if (!info.contains(target) && !typographyPanel.contains(target) && !anchor?.contains(target)) {
			dismiss();
		}
	});
	window.addEventListener('keydown', event => {
		if (anchor && event.key === 'Escape') {
			event.stopImmediatePropagation();
			dismiss();
		}
	});
	byId('reveal').onclick = () => {
		dismiss();
		const doc = view.currentDocument;
		if (doc?.encoding) {
			void api.showInFolder?.(doc.path);
		}
	};

	const percent = byId('percent');
	const track = byId('track');
	function updateProgress(): void {
		const range = viewer.scrollHeight - viewer.clientHeight;
		const value = range <= 1 ? 100 : Math.min(100, Math.max(0, Math.round(viewer.scrollTop * 100 / range)));
		if (percent.textContent !== value + '%') {
			percent.textContent = track.style.width = value + '%';
		}
	}
	const observer = new ResizeObserver(updateProgress);
	observer.observe(viewer);
	observer.observe(byId('content'));
	viewer.addEventListener('scroll', updateProgress, { passive: true });
	view.on('document', doc => {
		dismiss();
		path.toggleAttribute('disabled', !doc?.encoding);
		byId('encoding').textContent = doc?.encoding ?? '';
		byId('info-path').textContent = doc?.path ?? '';
		byId('info-format').textContent = doc?.encoding ? 'Markdown　·　' + doc.encoding : '';
		byId('reveal').hidden = !api.showInFolder;
		requestAnimationFrame(updateProgress);
	});
}
