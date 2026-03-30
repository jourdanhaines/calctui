import type { AngleUnit, CalculatorMode } from "./ui";

export interface UIConfig {
    sidebarWidth: number;
    theme: string;
    showAppBackground: boolean;
}

export interface GlobalConfig {
    version: string;
    defaultMode: CalculatorMode;
    precision: number;
    angleUnit: AngleUnit;
    historyLimit: number;
    debugMode: boolean;
    ui: UIConfig;
}

export const DEFAULT_CONFIG: GlobalConfig = {
    version: '1.0.0',
    defaultMode: 'calculator',
    precision: 10,
    angleUnit: 'degrees',
    historyLimit: 100,
    debugMode: false,
    ui: {
        sidebarWidth: 30,
        theme: 'default',
        showAppBackground: false,
    },
};
