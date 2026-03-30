import { storageManager } from "./StorageManager";
import type { HistoryEntry } from "../types/calculator";

const HISTORY_PATH = 'history.json';

export class HistoryManager {
    private limit: number;

    constructor(limit = 100) {
        this.limit = limit;
    }

    setLimit(limit: number): void {
        this.limit = limit;
    }

    async load(): Promise<HistoryEntry[]> {
        const entries = await storageManager.read<HistoryEntry[]>(HISTORY_PATH);
        return entries ?? [];
    }

    async add(entry: HistoryEntry): Promise<void> {
        const entries = await this.load();
        entries.unshift(entry);
        const capped = entries.slice(0, this.limit);
        storageManager.writeDebounced(HISTORY_PATH, capped);
    }

    async save(entries: HistoryEntry[]): Promise<void> {
        await storageManager.write(HISTORY_PATH, entries);
    }

    async clear(): Promise<void> {
        await storageManager.write(HISTORY_PATH, []);
    }
}

export const historyManager = new HistoryManager();
