import { App, PluginSettingTab, Setting } from 'obsidian';
import type RandomNoteNameGenerator from './main';

export type GeneratorMode = 'custom' | 'nanoid';

export interface RandomNoteNameGeneratorSettings {
	generatorMode: GeneratorMode;
	length: number;
	useUppercase: boolean;
	useLowercase: boolean;
	useNumbers: boolean;
	useSymbols: boolean;
	targetFolder: string;
}

export const DEFAULT_SETTINGS: RandomNoteNameGeneratorSettings = {
	generatorMode: 'custom',
	length: 8,
	useUppercase: true,
	useLowercase: false,
	useNumbers: true,
	useSymbols: false,
	targetFolder: '',
};

export class RandomNoteNameGeneratorSettingTab extends PluginSettingTab {
	plugin: RandomNoteNameGenerator;

	constructor(app: App, plugin: RandomNoteNameGenerator) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName('Target folder')
			.setDesc(
				'Folder where new random notes will be created (leave empty to use Obsidian\'s default location).'
			)
			.addText((text) =>
				text
					.setPlaceholder('e.g. Inbox/Quick notes')
					.setValue(this.plugin.settings.targetFolder)
					.onChange(async (value) => {
						this.plugin.settings.targetFolder = value.trim();
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('Generator mode')
			.setDesc('Choose between custom character sets or URL-safe NanoID.')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('custom', 'Custom character set')
					.addOption('nanoid', 'NanoID')
					.setValue(this.plugin.settings.generatorMode)
					.onChange(async (value) => {
						this.plugin.settings.generatorMode = value as GeneratorMode;
						await this.plugin.saveSettings();
						this.display();
					})
			);

		new Setting(containerEl)
			.setName('Length')
			.setDesc('Number of characters in the generated note name.')
			.addText((text) =>
				text
					.setPlaceholder('8')
					.setValue(String(this.plugin.settings.length))
					.onChange(async (value) => {
						const parsed = parseInt(value, 10);
						if (!Number.isNaN(parsed) && parsed > 0) {
							this.plugin.settings.length = parsed;
							await this.plugin.saveSettings();
						}
					})
			);

		if (this.plugin.settings.generatorMode === 'custom') {
			new Setting(containerEl)
				.setName('Use uppercase')
				.setDesc('Include uppercase letters (A-Z).')
				.addToggle((toggle) =>
					toggle
						.setValue(this.plugin.settings.useUppercase)
						.onChange(async (value) => {
							this.plugin.settings.useUppercase = value;
							await this.plugin.saveSettings();
						})
				);

			new Setting(containerEl)
				.setName('Use lowercase')
				.setDesc('Include lowercase letters (a-z).')
				.addToggle((toggle) =>
					toggle
						.setValue(this.plugin.settings.useLowercase)
						.onChange(async (value) => {
							this.plugin.settings.useLowercase = value;
							await this.plugin.saveSettings();
						})
				);

			new Setting(containerEl)
				.setName('Use numbers')
				.setDesc('Include digits (0-9).')
				.addToggle((toggle) =>
					toggle
						.setValue(this.plugin.settings.useNumbers)
						.onChange(async (value) => {
							this.plugin.settings.useNumbers = value;
							await this.plugin.saveSettings();
						})
				);

			new Setting(containerEl)
				.setName('Use symbols')
				.setDesc('Include safe filename symbols.')
				.addToggle((toggle) =>
					toggle
						.setValue(this.plugin.settings.useSymbols)
						.onChange(async (value) => {
							this.plugin.settings.useSymbols = value;
							await this.plugin.saveSettings();
						})
				);
		}
	}
}
