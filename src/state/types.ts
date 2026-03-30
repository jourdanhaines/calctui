import type { PanelId, CalculatorMode, AngleUnit, NumberBase, ByteSize, ModalState } from "../types/ui";
import type { SavedCalculation, HistoryEntry } from "../types/calculator";
import type { GlobalConfig } from "../types/config";
import type { Theme } from "../types/theme";

export interface UISlice {
    focusedPanel: PanelId;
    modal: ModalState | null;
    inputMode: boolean;
    statusMessage: string | null;
    setFocusedPanel: (panel: PanelId) => void;
    nextPanel: () => void;
    prevPanel: () => void;
    openModal: (modal: ModalState) => void;
    closeModal: () => void;
    setInputMode: (active: boolean) => void;
    setStatusMessage: (message: string | null) => void;
}

export interface CalculatorSlice {
    expression: string;
    result: string | null;
    error: string | null;
    mode: CalculatorMode;
    angleUnit: AngleUnit;
    numberBase: NumberBase;
    byteSize: ByteSize;
    setExpression: (expression: string) => void;
    setResult: (result: string | null) => void;
    setError: (error: string | null) => void;
    setMode: (mode: CalculatorMode) => void;
    setAngleUnit: (unit: AngleUnit) => void;
    setNumberBase: (base: NumberBase) => void;
    setByteSize: (size: ByteSize) => void;
    clearCalculator: () => void;
}

export interface ConverterSlice {
    converterCategory: string;
    converterFrom: string;
    converterTo: string;
    converterInput: string;
    converterResult: string;
    setConverterCategory: (category: string) => void;
    setConverterFrom: (unit: string) => void;
    setConverterTo: (unit: string) => void;
    setConverterInput: (input: string) => void;
    setConverterResult: (result: string) => void;
}

export interface SavedSlice {
    savedCalculations: SavedCalculation[];
    setSavedCalculations: (saved: SavedCalculation[]) => void;
    addSavedCalculation: (calc: SavedCalculation) => void;
    deleteSavedCalculation: (id: string) => void;
    updateSavedCalculation: (id: string, updates: Partial<SavedCalculation>) => void;
}

export interface HistorySlice {
    history: HistoryEntry[];
    setHistory: (history: HistoryEntry[]) => void;
    addHistoryEntry: (entry: HistoryEntry) => void;
    clearHistory: () => void;
}

export interface ConfigSlice {
    config: GlobalConfig;
    setConfig: (config: GlobalConfig) => void;
    updateConfig: (updates: Partial<GlobalConfig>) => void;
}

export interface ThemeSlice {
    theme: Theme;
    setTheme: (theme: Theme) => void;
}

export type StoreState =
    UISlice &
    CalculatorSlice &
    ConverterSlice &
    SavedSlice &
    HistorySlice &
    ConfigSlice &
    ThemeSlice;
