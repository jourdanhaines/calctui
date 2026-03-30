import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { TextInput } from "@inkjs/ui";
import { Modal } from "./Modal";
import { useStore } from "../../state/store";
import { savedManager } from "../../services/SavedManager";
import { savedId } from "../../utils/id";
import type { CalculatorMode } from "../../types/ui";

interface SaveData {
    expression: string;
    result: string;
    mode: CalculatorMode;
}

interface Props {
    data: SaveData;
    onClose: () => void;
}

export function SaveModal({ data, onClose }: Props) {
    const theme = useStore(s => s.theme);
    const store = useStore();
    const [label, setLabel] = useState(data.expression);

    useInput((_input, key) => {
        if (key.escape) {
            onClose();
            return;
        }
        if (key.return) {
            const calc = {
                id: savedId(),
                label: label.trim() || data.expression,
                expression: data.expression,
                result: data.result,
                mode: data.mode,
                timestamp: Date.now(),
            };
            store.addSavedCalculation(calc);
            savedManager.save(calc);
            store.setStatusMessage(`Saved: ${calc.label}`);
            onClose();
        }
    });

    return (
        <Modal title="Save Calculation">
            <Box flexDirection="column">
                <Text color={theme.colors.modalText}>
                    Expression: {data.expression}
                </Text>
                <Text color={theme.colors.resultColor}>
                    Result: {data.result}
                </Text>

                <Box marginTop={1}>
                    <Text color={theme.colors.modalText}>Label: </Text>
                    <TextInput defaultValue={label} onChange={setLabel} />
                </Box>

                <Box marginTop={1}>
                    <Text color={theme.colors.modalHintText}>Enter: save  Esc: cancel</Text>
                </Box>
            </Box>
        </Modal>
    );
}
