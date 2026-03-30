import React from "react";
import { Box, Text } from "ink";
import { useStore } from "../../state/store";

interface Props {
    height: number;
}

export function HistoryList({ height }: Props) {
    const history = useStore(s => s.history);
    const theme = useStore(s => s.theme);

    if (history.length === 0) {
        return (
            <Box>
                <Text color={theme.colors.modalHintText}>No history</Text>
            </Box>
        );
    }

    const visibleItems = Math.max(1, height - 4);

    return (
        <Box flexDirection="column">
            {history.slice(0, visibleItems).map((entry, index) => (
                <Box key={entry.id}>
                    <Text wrap="truncate-end">
                        <Text color={theme.colors.expressionColor}>{entry.expression}</Text>
                        <Text color={theme.colors.resultColor}> = {entry.result}</Text>
                    </Text>
                </Box>
            ))}

            {history.length > visibleItems && (
                <Text color={theme.colors.modalHintText}>... {history.length - visibleItems} more</Text>
            )}
        </Box>
    );
}
