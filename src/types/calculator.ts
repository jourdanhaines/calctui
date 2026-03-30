import type { CalculatorMode } from "./ui";

export interface SavedCalculation {
    id: string;
    label: string;
    expression: string;
    result: string;
    mode: CalculatorMode;
    timestamp: number;
}

export interface HistoryEntry {
    id: string;
    expression: string;
    result: string;
    mode: CalculatorMode;
    timestamp: number;
}

export interface EvalOptions {
    angleUnit: 'degrees' | 'radians';
    numberBase: 'hex' | 'dec' | 'oct' | 'bin';
    byteSize: 8 | 16 | 32 | 64;
    precision: number;
}

export interface EvalResult {
    value: number;
    display: string;
    error?: string;
}
