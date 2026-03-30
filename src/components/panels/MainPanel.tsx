import React from "react";
import { Box, Text } from "ink";
import { useStore } from "../../state/store";
import { calculatorEngine } from "../../services/CalculatorEngine";
import { isConverterMode, BASE_LABELS, BYTE_SIZES } from "../../types/ui";
import { CONVERSION_CATEGORIES } from "../../types/conversion";

interface Props {
    height: number;
}

export function MainPanel({ height }: Props) {
    const mode = useStore(s => s.mode);

    if (isConverterMode(mode)) {
        return <ConverterView height={height} />;
    }

    return <CalculatorView height={height} />;
}

function CalculatorView({ height }: { height: number }) {
    const expression = useStore(s => s.expression);
    const result = useStore(s => s.result);
    const error = useStore(s => s.error);
    const numberBase = useStore(s => s.numberBase);
    const byteSize = useStore(s => s.byteSize);
    const angleUnit = useStore(s => s.angleUnit);
    const theme = useStore(s => s.theme);
    const debugMode = useStore(s => s.config.debugMode);

    const isNonDecimal = numberBase !== 'dec';

    const debugInfo = debugMode && expression.trim()
        ? calculatorEngine.debugInfo(expression, numberBase)
        : null;

    return (
        <Box flexDirection="column" flexGrow={1}>
            {/* Info bar: base, angle, bits */}
            <Box>
                <Text color={theme.colors.modalHintText}>
                    Base: <Text color={theme.colors.activeItem} bold>{BASE_LABELS[numberBase]}</Text>
                </Text>

                <Text color={theme.colors.modalHintText}>
                    {'  '}Angle: <Text color={theme.colors.activeItem} bold>{angleUnit === 'degrees' ? 'DEG' : 'RAD'}</Text>
                </Text>

                {isNonDecimal && (
                    <Text color={theme.colors.modalHintText}>
                        {'  '}Bits: {BYTE_SIZES.map((size, index) => (
                            <Text
                                key={size}
                                color={size === byteSize ? theme.colors.activeItem : theme.colors.modalHintText}
                                bold={size === byteSize}
                            >
                                {index > 0 ? ' ' : ''}{size}
                            </Text>
                        ))}
                    </Text>
                )}
            </Box>

            {/* Expression + result area */}
            <Box flexDirection="column" flexGrow={1} justifyContent="flex-end">
                {/* Debug AST view */}
                {debugInfo && (
                    <Box flexDirection="column" marginBottom={1}>
                        <Text color={theme.colors.modalHintText} bold>Tokens:</Text>
                        <Text color={theme.colors.operatorColor} wrap="truncate-end">
                            {debugInfo.tokens || '(none)'}
                        </Text>

                        {debugInfo.ast && (
                            <Box flexDirection="column" marginTop={1}>
                                <Text color={theme.colors.modalHintText} bold>AST:</Text>
                                {debugInfo.ast.split('\n').map((line, index) => (
                                    <Text key={index} color={theme.colors.operatorColor}>{line}</Text>
                                ))}
                            </Box>
                        )}

                        {debugInfo.error && (
                            <Text color={theme.colors.errorColor}>Parse: {debugInfo.error}</Text>
                        )}
                    </Box>
                )}

                <Box>
                    <Text color={theme.colors.expressionColor} wrap="truncate-end">
                        {expression || ' '}
                    </Text>
                </Box>

                <Box>
                    {error && (
                        <Text color={theme.colors.errorColor}>{error}</Text>
                    )}

                    {!error && result !== null && (
                        <Text color={theme.colors.resultColor} bold>= {result}</Text>
                    )}

                    {!error && result === null && (
                        <Text color={theme.colors.modalHintText}>= 0</Text>
                    )}
                </Box>

                {/* Multi-base display when non-decimal */}
                {isNonDecimal && result !== null && !error && (
                    <Box flexDirection="column" marginTop={1}>
                        {Object.entries(calculatorEngine.formatForAllBases(parseFloat(result) || 0)).map(([base, formatted]) => (
                            <Box key={base}>
                                <Text color={base === numberBase ? theme.colors.activeItem : theme.colors.modalHintText}>
                                    {base.toUpperCase().padEnd(4)} {formatted}
                                </Text>
                            </Box>
                        ))}
                    </Box>
                )}
            </Box>
        </Box>
    );
}

function ConverterView({ height }: { height: number }) {
    const converterCategory = useStore(s => s.converterCategory);
    const converterFrom = useStore(s => s.converterFrom);
    const converterTo = useStore(s => s.converterTo);
    const converterInput = useStore(s => s.converterInput);
    const converterResult = useStore(s => s.converterResult);
    const theme = useStore(s => s.theme);

    const category = CONVERSION_CATEGORIES.find(c => c.id === converterCategory);
    const fromUnit = category?.units.find(u => u.id === converterFrom);
    const toUnit = category?.units.find(u => u.id === converterTo);

    return (
        <Box flexDirection="column" flexGrow={1}>
            <Box flexDirection="column">
                <Box>
                    <Text color={theme.colors.modalHintText}>From: </Text>
                    <Text color={theme.colors.activeItem} bold>{fromUnit?.label ?? converterFrom}</Text>
                    <Text color={theme.colors.modalHintText}> ({fromUnit?.symbol})</Text>
                </Box>

                <Box>
                    <Text color={theme.colors.expressionColor}>
                        {'> '}{converterInput || '(type a value)'}
                    </Text>
                </Box>

                <Box marginTop={1}>
                    <Text color={theme.colors.modalHintText}>To: </Text>
                    <Text color={theme.colors.activeItem} bold>{toUnit?.label ?? converterTo}</Text>
                    <Text color={theme.colors.modalHintText}> ({toUnit?.symbol})</Text>
                </Box>

                <Box>
                    <Text color={theme.colors.resultColor} bold>
                        {'= '}{converterResult || '--'}
                    </Text>
                </Box>
            </Box>

            <Box marginTop={1}>
                <Text color={theme.colors.modalHintText}>
                    Up/Dn: from unit  Lt/Rt: to unit  C-f/C-t: select  C-s: swap  C-y: copy
                </Text>
            </Box>
        </Box>
    );
}
