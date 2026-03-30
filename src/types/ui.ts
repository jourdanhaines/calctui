import type React from "react";

export type PanelId = 'modes' | 'history' | 'main';

export const PANEL_ORDER: PanelId[] = ['modes', 'history', 'main'];

export type CalculatorMode =
    | 'calculator'
    | 'base-encoding'
    | 'temperature'
    | 'length'
    | 'weight'
    | 'data'
    | 'timestamp'
    | 'color';

export const CALCULATOR_MODES: CalculatorMode[] = [
    'calculator',
    'base-encoding',
    'temperature',
    'length',
    'weight',
    'data',
    'timestamp',
    'color',
];

export const MODE_LABELS: Record<CalculatorMode, string> = {
    calculator: 'Calculator',
    'base-encoding': 'Base Encoding',
    temperature: 'Temperature',
    length: 'Length',
    weight: 'Weight',
    data: 'Data Size',
    timestamp: 'Timestamp',
    color: 'Color',
};

export function isConverterMode(mode: CalculatorMode): boolean {
    return mode !== 'calculator';
}

export type AngleUnit = 'degrees' | 'radians';

export type NumberBase = 'hex' | 'dec' | 'oct' | 'bin';

export const NUMBER_BASES: NumberBase[] = ['hex', 'dec', 'oct', 'bin'];

export const BASE_LABELS: Record<NumberBase, string> = {
    hex: 'HEX',
    dec: 'DEC',
    oct: 'OCT',
    bin: 'BIN',
};

export const BASE_RADIX: Record<NumberBase, number> = {
    hex: 16,
    dec: 10,
    oct: 8,
    bin: 2,
};

export type ByteSize = 8 | 16 | 32 | 64;

export const BYTE_SIZES: ByteSize[] = [8, 16, 32, 64];

export type ModalType = 'help' | 'settings' | 'save' | 'history' | 'confirm' | 'select';

export interface SelectModalData {
    title: string;
    options: string[];
    defaultValue?: string;
    onSelect: (value: string) => void;
    onCancel?: () => void;
    onHighlight?: (value: string) => void;
    renderItem?: (option: string, isSelected: boolean) => React.ReactNode;
}

export interface ModalState {
    type: ModalType;
    data?: unknown;
}
