import { storageManager } from "./StorageManager";
import { DEFAULT_CONFIG, type GlobalConfig } from "../types/config";
import { CALCULATOR_MODES } from "../types/ui";

const CONFIG_PATH = 'config.json';

export class ConfigManager {
    async load(): Promise<GlobalConfig> {
        const stored = await storageManager.read<Partial<GlobalConfig>>(CONFIG_PATH);
        if (!stored) {
            await this.save(DEFAULT_CONFIG);
            return DEFAULT_CONFIG;
        }
        const merged = { ...DEFAULT_CONFIG, ...stored, ui: { ...DEFAULT_CONFIG.ui, ...(stored.ui ?? {}) } };

        // Validate defaultMode against current valid modes (handles config from older versions)
        if (!CALCULATOR_MODES.includes(merged.defaultMode)) {
            merged.defaultMode = DEFAULT_CONFIG.defaultMode;
        }

        return merged;
    }

    async save(config: GlobalConfig): Promise<void> {
        await storageManager.write(CONFIG_PATH, config);
    }

    async update(updates: Partial<GlobalConfig>): Promise<GlobalConfig> {
        const current = await this.load();
        const updated = { ...current, ...updates };
        await this.save(updated);
        return updated;
    }
}

export const configManager = new ConfigManager();
