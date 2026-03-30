import React, { useEffect } from "react";
import { useApp } from "ink";
import { Layout } from "./components/layout/Layout";
import { useKeybindings } from "./hooks/useKeybindings";
import { useStore } from "./state/store";
import { storageManager } from "./services/StorageManager";
import { configManager } from "./services/ConfigManager";
import { themeManager } from "./services/ThemeManager";
import { historyManager } from "./services/HistoryManager";
import { savedManager } from "./services/SavedManager";

export function App() {
    const store = useStore();

    const { exit } = useApp();

    useKeybindings(() => {
        storageManager.flushAll().then(() => exit());
    });

    useEffect(() => {
        async function init() {
            await storageManager.ensureDirectories();
            await themeManager.ensureDirectory();

            const config = await configManager.load();
            store.setConfig(config);
            historyManager.setLimit(config.historyLimit);

            // Load theme
            const theme = await themeManager.loadTheme(config.ui.theme);
            store.setTheme(theme);

            // Set default calculator state from config
            store.setMode(config.defaultMode);
            store.setAngleUnit(config.angleUnit);

            // Load saved calculations and history
            const saved = await savedManager.loadAll();
            store.setSavedCalculations(saved);

            const history = await historyManager.load();
            store.setHistory(history);
        }

        init();
    }, []);

    // Graceful shutdown
    useEffect(() => {
        const cleanup = () => {
            storageManager.flushAll();
        };
        process.on('SIGINT', cleanup);
        process.on('SIGTERM', cleanup);
        return () => {
            process.off('SIGINT', cleanup);
            process.off('SIGTERM', cleanup);
        };
    }, []);

    return <Layout />;
}
