import React, { useEffect } from "react";
import { Box, Text } from "ink";
import { useStore } from "../../state/store";
import { MODE_LABELS, isConverterMode } from "../../types/ui";

export function StatusBar() {
    const focusedPanel = useStore(s => s.focusedPanel);
    const statusMessage = useStore(s => s.statusMessage);
    const setStatusMessage = useStore(s => s.setStatusMessage);
    const mode = useStore(s => s.mode);
    const angleUnit = useStore(s => s.angleUnit);
    const numberBase = useStore(s => s.numberBase);

    useEffect(() => {
        if (!statusMessage) return;

        const timer = setTimeout(() => setStatusMessage(null), 2000);
        return () => clearTimeout(timer);
    }, [statusMessage, setStatusMessage]);

    const hints = getHints(focusedPanel);
    const content = statusMessage ?? hints;

    return (
        <Box height={1} paddingX={1}>
            <Text wrap="truncate-end">
                <Text color="gray">[{MODE_LABELS[mode]}] </Text>

                {!isConverterMode(mode) && (
                    <Text color="gray">
                        [{numberBase.toUpperCase()}] [{angleUnit === 'degrees' ? 'DEG' : 'RAD'}]{' '}
                    </Text>
                )}

                <Text color={statusMessage ? 'green' : 'gray'}>{content}</Text>

                <Text color="gray"> | Tab/S-Tab: panels</Text>
            </Text>
        </Box>
    );
}

function getHints(panel: string): string {
    switch (panel) {
        case 'modes': return 'j/k: navigate  Enter: select  s: settings  ?: help';
        case 'history': return 'j/k: navigate  Enter: recall  ?: help';
        case 'main': return 'type to calculate  Enter: eval  m: mode  ?: help';
        default: return '?: help  q: quit';
    }
}
