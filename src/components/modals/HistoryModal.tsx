import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { Modal } from "./Modal";
import { useStore } from "../../state/store";
import { historyManager } from "../../services/HistoryManager";

interface Props {
    onClose: () => void;
}

export function HistoryModal({ onClose }: Props) {
    const theme = useStore(s => s.theme);
    const history = useStore(s => s.history);
    const store = useStore();
    const [selectedIndex, setSelectedIndex] = useState(0);

    useInput((input, key) => {
        if (key.escape) { onClose(); return; }

        if (input === 'j' || key.downArrow) {
            setSelectedIndex(prev => Math.min(prev + 1, history.length - 1));
            return;
        }
        if (input === 'k' || key.upArrow) {
            setSelectedIndex(prev => Math.max(prev - 1, 0));
            return;
        }

        // Enter: recall into expression
        if (key.return && history.length > 0) {
            const entry = history[selectedIndex];
            store.setExpression(entry.expression);
            store.setResult(entry.result);
            onClose();
            return;
        }

        // 'c': clear all history
        if (input === 'c') {
            store.clearHistory();
            historyManager.clear();
            store.setStatusMessage('History cleared');
            onClose();
            return;
        }
    });

    return (
        <Modal title="Calculation History" width={55}>
            <Box flexDirection="column">
                {history.length === 0 && (
                    <Text color={theme.colors.modalHintText}>No history yet</Text>
                )}

                {history.slice(0, 15).map((entry, index) => {
                    const isSelected = index === selectedIndex;
                    const date = new Date(entry.timestamp);
                    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                    return (
                        <Box key={entry.id}>
                            <Text
                                color={isSelected ? theme.colors.selectedItem : theme.colors.modalText}
                                backgroundColor={isSelected ? theme.colors.selectedItemBg : undefined}
                                wrap="truncate-end"
                            >
                                {isSelected ? '▸ ' : '  '}
                                <Text color={theme.colors.expressionColor}>{entry.expression}</Text>
                                <Text color={theme.colors.resultColor}> = {entry.result}</Text>
                                <Text color={theme.colors.modalHintText}> ({timeStr})</Text>
                            </Text>
                        </Box>
                    );
                })}

                {history.length > 15 && (
                    <Text color={theme.colors.modalHintText}>... {history.length - 15} more</Text>
                )}

                <Box marginTop={1}>
                    <Text color={theme.colors.modalHintText}>Enter: recall  c: clear all  Esc: close</Text>
                </Box>
            </Box>
        </Modal>
    );
}
