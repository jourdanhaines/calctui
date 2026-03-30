import { useMemo } from "react";
import type { PanelId } from "../types/ui";

export interface Bounds {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface LayoutBounds {
    panels: Record<PanelId, Bounds>;
}

export function useLayoutBounds(columns: number, rows: number): LayoutBounds {
    return useMemo(() => {
        const sidebarWidth = Math.max(22, Math.floor(columns * 0.25));
        const contentHeight = rows - 2; // Status bar
        const mainWidth = columns - sidebarWidth;

        const modesHeight = Math.floor(contentHeight * 0.4);
        const historyHeight = contentHeight - modesHeight;

        return {
            panels: {
                modes: { x: 0, y: 0, width: sidebarWidth, height: modesHeight },
                history: { x: 0, y: modesHeight, width: sidebarWidth, height: historyHeight },
                main: { x: sidebarWidth, y: 0, width: mainWidth, height: contentHeight },
            },
        };
    }, [columns, rows]);
}

export function hitTestPanel(bounds: LayoutBounds, col: number, row: number): PanelId | null {
    for (const [id, rect] of Object.entries(bounds.panels) as [PanelId, Bounds][]) {
        if (col >= rect.x && col < rect.x + rect.width &&
            row >= rect.y && row < rect.y + rect.height) {
            return id;
        }
    }
    return null;
}
