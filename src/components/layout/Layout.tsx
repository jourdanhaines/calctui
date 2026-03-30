import React, { useEffect, useCallback } from "react";
import { Box } from "ink";
import { Sidebar } from "./Sidebar";
import { MainContent } from "./MainContent";
import { StatusBar } from "./StatusBar";
import { ModalManager } from "../modals/ModalManager";
import { useTerminalSize } from "../../hooks/useTerminalSize";
import { useMouse, type MouseEvent } from "../../hooks/useMouse";
import { useLayoutBounds, hitTestPanel } from "../../hooks/useLayoutBounds";
import { useStore } from "../../state/store";

function setTerminalBackground(color: string) {
    process.stdout.write(`\x1b]11;${color}\x07`);
}

function resetTerminalBackground() {
    process.stdout.write(`\x1b]111\x07`);
}

export function Layout() {
    const showAppBackground = useStore(s => s.config.ui.showAppBackground);
    const appBackground = useStore(s => s.theme.colors.appBackground);
    const setFocusedPanel = useStore(s => s.setFocusedPanel);

    const { columns, rows } = useTerminalSize();
    const bounds = useLayoutBounds(columns, rows);

    const sidebarWidth = Math.max(22, Math.floor(columns * 0.25));
    const contentHeight = rows - 2; // Reserve 2 rows for status bar

    const handleMouseEvent = useCallback((event: MouseEvent) => {
        // Left click: focus the clicked panel
        if (event.type === 'press' && event.button === 0) {
            const panel = hitTestPanel(bounds, event.col, event.row);
            if (panel) {
                setFocusedPanel(panel);
            }
        }
    }, [bounds, setFocusedPanel]);

    useMouse({ isActive: true, onMouseEvent: handleMouseEvent });

    useEffect(() => {
        if (!showAppBackground) {
            resetTerminalBackground();
            return;
        }

        setTerminalBackground(appBackground);

        const onExit = () => resetTerminalBackground();
        process.on('exit', onExit);

        return () => {
            resetTerminalBackground();
            process.removeListener('exit', onExit);
        };
    }, [showAppBackground, appBackground]);

    return (
        <Box flexDirection="column" width={columns} height={rows}>
            <Box flexGrow={1}>
                <Sidebar width={sidebarWidth} height={contentHeight} />
                <MainContent height={contentHeight} />
            </Box>

            <StatusBar />

            <ModalManager />
        </Box>
    );
}
