import { create } from "zustand";
import type { StoreState } from "./types";
import { PANEL_ORDER, type PanelId, isConverterMode } from "../types/ui";
import { DEFAULT_CONFIG } from "../types/config";
import { BUILTIN_THEMES, DEFAULT_THEME_NAME } from "../types/theme";
import { CONVERSION_CATEGORIES } from "../types/conversion";

function getConverterDefaults(categoryId: string) {
    const cat = CONVERSION_CATEGORIES.find(c => c.id === categoryId);
    if (!cat) return { converterFrom: '', converterTo: '' };
    return {
        converterFrom: cat.units[0].id,
        converterTo: cat.units.length > 1 ? cat.units[1].id : cat.units[0].id,
    };
}

export const useStore = create<StoreState>((set, get) => ({
    // UI Slice
    focusedPanel: 'main' as PanelId,
    modal: null,
    inputMode: false,
    statusMessage: null,

    setFocusedPanel: (panel) => set({ focusedPanel: panel }),
    nextPanel: () => set(state => {
        const index = PANEL_ORDER.indexOf(state.focusedPanel);
        return { focusedPanel: PANEL_ORDER[(index + 1) % PANEL_ORDER.length] };
    }),
    prevPanel: () => set(state => {
        const index = PANEL_ORDER.indexOf(state.focusedPanel);
        return { focusedPanel: PANEL_ORDER[(index - 1 + PANEL_ORDER.length) % PANEL_ORDER.length] };
    }),
    openModal: (modal) => set({ modal }),
    closeModal: () => set({ modal: null }),
    setInputMode: (active) => set({ inputMode: active }),
    setStatusMessage: (message) => set({ statusMessage: message }),

    // Calculator Slice
    expression: '',
    result: null,
    error: null,
    mode: 'calculator',
    angleUnit: 'degrees',
    numberBase: 'dec',
    byteSize: 64,

    setExpression: (expression) => set({ expression }),
    setResult: (result) => set({ result, error: null }),
    setError: (error) => set({ error, result: null }),
    setMode: (mode) => {
        if (isConverterMode(mode)) {
            const defaults = getConverterDefaults(mode);
            set({
                mode,
                converterCategory: mode,
                converterFrom: defaults.converterFrom,
                converterTo: defaults.converterTo,
                converterInput: '',
                converterResult: '',
            });
        } else {
            set({ mode });
        }
    },
    setAngleUnit: (unit) => set({ angleUnit: unit }),
    setNumberBase: (base) => set({ numberBase: base }),
    setByteSize: (size) => set({ byteSize: size }),
    clearCalculator: () => set({ expression: '', result: null, error: null }),

    // Converter Slice
    converterCategory: 'base-encoding',
    converterFrom: 'hex',
    converterTo: 'decimal',
    converterInput: '',
    converterResult: '',

    setConverterCategory: (category) => {
        const cat = CONVERSION_CATEGORIES.find(c => c.id === category);
        if (!cat) return;
        set({
            converterCategory: category,
            converterFrom: cat.units[0].id,
            converterTo: cat.units.length > 1 ? cat.units[1].id : cat.units[0].id,
            converterInput: '',
            converterResult: '',
        });
    },
    setConverterFrom: (unit) => set({ converterFrom: unit }),
    setConverterTo: (unit) => set({ converterTo: unit }),
    setConverterInput: (input) => set({ converterInput: input }),
    setConverterResult: (result) => set({ converterResult: result }),

    // Saved Slice
    savedCalculations: [],

    setSavedCalculations: (saved) => set({ savedCalculations: saved }),
    addSavedCalculation: (calc) => set(state => ({
        savedCalculations: [calc, ...state.savedCalculations],
    })),
    deleteSavedCalculation: (id) => set(state => ({
        savedCalculations: state.savedCalculations.filter(c => c.id !== id),
    })),
    updateSavedCalculation: (id, updates) => set(state => ({
        savedCalculations: state.savedCalculations.map(c =>
            c.id === id ? { ...c, ...updates } : c
        ),
    })),

    // History Slice
    history: [],

    setHistory: (history) => set({ history }),
    addHistoryEntry: (entry) => set(state => {
        const limit = get().config.historyLimit;
        const updated = [entry, ...state.history].slice(0, limit);
        return { history: updated };
    }),
    clearHistory: () => set({ history: [] }),

    // Config Slice
    config: DEFAULT_CONFIG,

    setConfig: (config) => set({ config }),
    updateConfig: (updates) => set(state => ({
        config: { ...state.config, ...updates },
    })),

    // Theme Slice
    theme: BUILTIN_THEMES[DEFAULT_THEME_NAME],

    setTheme: (theme) => set({ theme }),
}));
