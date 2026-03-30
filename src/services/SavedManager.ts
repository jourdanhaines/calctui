import { storageManager } from "./StorageManager";
import type { SavedCalculation } from "../types/calculator";

const SAVED_PATH = 'saved.json';

export class SavedManager {
    async loadAll(): Promise<SavedCalculation[]> {
        const saved = await storageManager.read<SavedCalculation[]>(SAVED_PATH);
        return saved ?? [];
    }

    async save(calc: SavedCalculation): Promise<void> {
        const all = await this.loadAll();
        all.unshift(calc);
        await storageManager.write(SAVED_PATH, all);
    }

    async delete(id: string): Promise<void> {
        const all = await this.loadAll();
        const filtered = all.filter(c => c.id !== id);
        await storageManager.write(SAVED_PATH, filtered);
    }

    async update(id: string, updates: Partial<SavedCalculation>): Promise<void> {
        const all = await this.loadAll();
        const updated = all.map(c => c.id === id ? { ...c, ...updates } : c);
        await storageManager.write(SAVED_PATH, updated);
    }

    async saveAll(calculations: SavedCalculation[]): Promise<void> {
        await storageManager.write(SAVED_PATH, calculations);
    }
}

export const savedManager = new SavedManager();
