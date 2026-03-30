import React from "react";
import { Box, Text } from "ink";
import { Modal } from "./Modal";
import { useStore } from "../../state/store";

interface Props {
    onClose: () => void;
}

const KEYBINDINGS = [
    { section: 'Global', keys: [
        ['Tab / Shift+Tab', 'Cycle panels'],
        ['m', 'Cycle calculator mode'],
        ['?', 'This help'],
        ['q / Ctrl+C', 'Quit'],
        ['Escape', 'Clear input'],
    ]},
    { section: 'Calculator (type from any panel)', keys: [
        ['0-9', 'Input digit'],
        ['+ - * / %', 'Operators'],
        ['^', 'Power'],
        ['!', 'Factorial'],
        ['( )', 'Parentheses'],
        ['.', 'Decimal point'],
        ['Enter', 'Evaluate'],
        ['Backspace', 'Delete last'],
        ['c', 'Clear'],
        ['d', 'Toggle DEG/RAD'],
        ['Left/Right', 'Switch base (HEX/DEC/OCT/BIN)'],
        ['A-F', 'Hex digits (in HEX base)'],
    ]},
    { section: 'Results', keys: [
        ['s', 'Save result'],
        ['h', 'Show history'],
        ['y', 'Copy to clipboard'],
    ]},
    { section: 'Converter (all keys are text input)', keys: [
        ['Up/Down', 'Cycle from unit'],
        ['Left/Right', 'Cycle to unit'],
        ['Ctrl+f', 'Select from unit'],
        ['Ctrl+t', 'Select to unit'],
        ['Ctrl+s', 'Swap from/to'],
        ['Ctrl+y', 'Copy result'],
        ['Escape', 'Clear input'],
    ]},
    { section: 'Sidebar', keys: [
        ['j/k', 'Navigate modes / history'],
        ['Enter', 'Select mode / Recall history'],
        ['s', 'Settings (modes panel)'],
    ]},
];

export function HelpModal({ onClose }: Props) {
    const theme = useStore(s => s.theme);

    return (
        <Modal title="Help - Keybindings" width={50}>
            <Box flexDirection="column">
                {KEYBINDINGS.map((section) => (
                    <Box key={section.section} flexDirection="column" marginBottom={1}>
                        <Text bold color={theme.colors.modalTitleText}>{section.section}</Text>

                        {section.keys.map(([key, description]) => (
                            <Box key={key}>
                                <Box width={22}>
                                    <Text color={theme.colors.activeItem}>{key}</Text>
                                </Box>
                                <Text color={theme.colors.modalText}>{description}</Text>
                            </Box>
                        ))}
                    </Box>
                ))}

                <Text color={theme.colors.modalHintText}>Press Escape to close</Text>
            </Box>
        </Modal>
    );
}
