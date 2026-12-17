import { Notice, Plugin, TFolder, normalizePath } from 'obsidian';
import {
	DEFAULT_SETTINGS,
	RandomNoteNameGeneratorSettingTab,
	RandomNoteNameGeneratorSettings,
} from './settings';

const NANOID_ALPHABET =
	'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict';

export default class RandomNoteNameGenerator extends Plugin {
	settings: RandomNoteNameGeneratorSettings;

	async onload(): Promise<void> {
		await this.loadSettings();

		this.addCommand({
			id: 'generate-random-note',
			name: 'Generate random note',
			callback: () => {
				void this.generateRandomNoteName();
			},
		});

		this.addSettingTab(new RandomNoteNameGeneratorSettingTab(this.app, this));

		this.addRibbonIcon('infinity', 'New random note', () => {
			void this.generateRandomNoteName();
		});
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	async generateRandomNoteName(): Promise<void> {
		const randomString = this.generateRandomString();
		if (!randomString) {
			new Notice('Please enable at least one character set in settings.');
			return;
		}

		try {
			const folderPath = await this.resolveTargetFolder();
			const filePath = normalizePath(
				folderPath ? `${folderPath}/${randomString}.md` : `${randomString}.md`
			);
			const file = await this.app.vault.create(filePath, '');
			const leaf = this.app.workspace.getLeaf();
			await leaf.openFile(file);
			new Notice(`Created new note: ${file.name}`);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			new Notice(`Error creating new note: ${message}`);
		}
	}

	private async resolveTargetFolder(): Promise<string> {
		const configured = this.settings.targetFolder.trim();
		if (!configured) {
			const parent = this.app.fileManager.getNewFileParent('');
			return parent.isRoot() ? '' : parent.path;
		}

		const normalized = normalizePath(configured);
		const existing = this.app.vault.getAbstractFileByPath(normalized);
		if (!existing) {
			await this.app.vault.createFolder(normalized);
		} else if (!(existing instanceof TFolder)) {
			throw new Error(`Target path "${normalized}" is a file, not a folder.`);
		}
		return normalized;
	}

	generateRandomString(): string {
		const length = Math.max(1, Math.floor(this.settings.length || 8));

		if (this.settings.generatorMode === 'nanoid') {
			return this.generateNanoId(length);
		}

		let charSet = '';
		if (this.settings.useUppercase) charSet += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
		if (this.settings.useLowercase) charSet += 'abcdefghijklmnopqrstuvwxyz';
		if (this.settings.useNumbers) charSet += '0123456789';
		if (this.settings.useSymbols) charSet += '!@#$%^&()-_[]{}+=';

		if (!charSet) return '';

		const bytes = new Uint32Array(length);
		crypto.getRandomValues(bytes);
		let result = '';
		for (let i = 0; i < length; i++) {
			result += charSet.charAt(bytes[i] % charSet.length);
		}
		return result;
	}

	private generateNanoId(size: number): string {
		const bytes = new Uint8Array(size);
		crypto.getRandomValues(bytes);
		let id = '';
		for (let i = 0; i < size; i++) {
			id += NANOID_ALPHABET[bytes[i] & 63];
		}
		return id;
	}
}
