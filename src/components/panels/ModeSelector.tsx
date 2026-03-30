import React from "react";
import { Box, Text } from "ink";
import { useStore } from "../../state/store";
import { CALCULATOR_MODES, MODE_LABELS } from "../../types/ui";

export function ModeSelector() {
    const currentMode = useStore(s => s.mode);
    const focusedPanel = useStore(s => s.focusedPanel);
    const theme = useStore(s => s.theme);

    const isFocused = focusedPanel === 'modes';

    return (
        <Box flexDirection="column">
            {CALCULATOR_MODES.map((mode) => {
                const isSelected = mode === currentMode;

                return (
                    <Box key={mode}>
                        <Text
                            color={isSelected ? theme.colors.selectedItem : undefined}
                            backgroundColor={isSelected && isFocused ? theme.colors.selectedItemBg : undefined}
                            bold={isSelected}
                        >
                            {isSelected ? '> ' : '  '}{MODE_LABELS[mode]}
                        </Text>
                    </Box>
                );
            })}
        </Box>
    );
}
