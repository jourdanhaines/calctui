import { useInput } from "ink";
import { useStore } from "../state/store";
import { calculatorEngine } from "../services/CalculatorEngine";
import { conversionEngine } from "../services/ConversionEngine";
import { historyManager } from "../services/HistoryManager";
import { copyToClipboard } from "../utils/clipboard";
import { historyId } from "../utils/id";
import { CALCULATOR_MODES, isConverterMode } from "../types/ui";
import { CONVERSION_CATEGORIES } from "../types/conversion";

const CALC_CHARS = new Set('0123456789.+-*/^%!()');
const HEX_CHARS = new Set('abcdefABCDEF');

export function useKeybindings(onQuit: () => void) {
    const store = useStore();

    useInput((input, key) => {
        const { modal, focusedPanel, mode } = store;

        // When modal is open, skip all bindings
        if (modal) return;

        // Global: Tab/Shift+Tab cycle panels
        if (key.tab && !key.shift) { store.nextPanel(); return; }
        if (key.tab && key.shift) { store.prevPanel(); return; }

        // Global: help
        if (input === '?') {
            store.openModal({ type: 'help' });
            return;
        }

        // Ctrl+C always quits
        if (key.ctrl && input === 'c') {
            onQuit();
            return;
        }

        // Global: Escape always clears
        if (key.escape) {
            if (isConverterMode(mode)) {
                store.setConverterInput('');
                store.setConverterResult('');
            } else {
                store.clearCalculator();
            }
            store.setFocusedPanel('main');
            return;
        }

        // --- Sidebar-only keys (only when sidebar is focused) ---
        if (focusedPanel === 'modes') {
            if (input === 'j' || input === 'k' || key.downArrow || key.upArrow) {
                handleModesNavigation(input, key, store);
                return;
            }
            if (key.return) {
                store.setFocusedPanel('main');
                return;
            }
            if (input === 's') {
                store.openModal({ type: 'settings' });
                return;
            }
        }

        if (focusedPanel === 'history') {
            if ((input === 'j' || input === 'k' || key.downArrow || key.upArrow) && store.history.length > 0) {
                return;
            }
            if (key.return && store.history.length > 0) {
                const expr = store.history[0].expression;
                store.setExpression(expr);
                store.setFocusedPanel('main');
                liveEvaluate(expr);
                return;
            }
        }

        // --- Smart passthrough: calculator/converter keys from ANY panel ---
        if (isConverterMode(mode)) {
            if (handleConverterKey(input, key, store, onQuit)) return;
        } else {
            if (handleCalculatorKey(input, key, store, onQuit)) return;
        }

        // 'q': quit (fallback)
        if (input === 'q') {
            onQuit();
            return;
        }
    });
}

// --- Calculator mode key handling (works from any panel) ---

function handleCalculatorKey(
    input: string,
    key: any,
    store: ReturnType<typeof useStore.getState>,
    onQuit: () => void
): boolean {
    const { expression, numberBase } = store;

    // Paste: multi-character input (bracketed paste from terminal)
    if (input.length > 1) {
        store.setFocusedPanel('main');
        const newExpr = expression + input;
        store.setExpression(newExpr);
        liveEvaluate(newExpr);
        return true;
    }

    // Enter: commit to history
    if (key.return) {
        store.setFocusedPanel('main');
        commitExpression();
        return true;
    }

    // Backspace: delete last char
    if (key.backspace || key.delete) {
        store.setFocusedPanel('main');
        const newExpr = expression.slice(0, -1);
        store.setExpression(newExpr);
        liveEvaluate(newExpr);
        return true;
    }

    // Digit and operator input
    if (CALC_CHARS.has(input)) {
        store.setFocusedPanel('main');
        const newExpr = expression + input;
        store.setExpression(newExpr);
        liveEvaluate(newExpr);
        return true;
    }

    // Hex digits when in hex base
    if (numberBase === 'hex' && HEX_CHARS.has(input)) {
        store.setFocusedPanel('main');
        const newExpr = expression + input.toUpperCase();
        store.setExpression(newExpr);
        liveEvaluate(newExpr);
        return true;
    }

    // Space for readability in non-decimal modes
    if (numberBase !== 'dec' && input === ' ') {
        store.setFocusedPanel('main');
        const newExpr = expression + ' ';
        store.setExpression(newExpr);
        liveEvaluate(newExpr);
        return true;
    }

    // 'c' or 'C': clear
    if (input === 'c' || input === 'C') {
        store.clearCalculator();
        store.setFocusedPanel('main');
        return true;
    }

    // 'm': cycle mode (only when expression empty)
    if (input === 'm' && !expression) {
        cycleMode(store);
        return true;
    }

    // 's': save current result (only from main panel)
    if (input === 's' && store.focusedPanel === 'main') {
        saveCurrentResult(store);
        return true;
    }

    // 'h': show history modal
    if (input === 'h' && !expression) {
        store.openModal({ type: 'history' });
        return true;
    }

    // 'y': copy result to clipboard
    if (input === 'y') {
        const result = store.result;
        if (result && copyToClipboard(result)) {
            store.setStatusMessage('Copied to clipboard');
        }
        return true;
    }

    // 'd': toggle angle unit
    if (input === 'd' && !expression) {
        const newUnit = store.angleUnit === 'degrees' ? 'radians' : 'degrees';
        store.setAngleUnit(newUnit);
        store.setStatusMessage(`Angle unit: ${newUnit}`);
        return true;
    }

    // Arrow keys: cycle number base (only from main panel)
    if ((key.leftArrow || key.rightArrow) && store.focusedPanel === 'main') {
        const bases: readonly ('hex' | 'dec' | 'oct' | 'bin')[] = ['hex', 'dec', 'oct', 'bin'];
        const baseIdx = bases.indexOf(store.numberBase);
        if (key.leftArrow) {
            store.setNumberBase(bases[(baseIdx - 1 + bases.length) % bases.length]);
        } else {
            store.setNumberBase(bases[(baseIdx + 1) % bases.length]);
        }
        return true;
    }

    return false;
}

// --- Converter mode key handling (works from any panel) ---
// All printable characters go to converter input. Commands use Ctrl+ or arrow keys.
//   Up/Down arrows: cycle from unit
//   Ctrl+Up/Ctrl+Down or Left/Right arrows: cycle to unit
//   Ctrl+f: select from unit modal
//   Ctrl+t: select to unit modal
//   Ctrl+s: swap from/to
//   Ctrl+y: copy result
//   Escape: clear input
//   Backspace: delete last char
//   m: cycle mode (only when input is empty)
//   q: quit (only when input is empty)

function handleConverterKey(
    input: string,
    key: any,
    store: ReturnType<typeof useStore.getState>,
    onQuit: () => void
): boolean {
    // Paste: multi-character input (bracketed paste from terminal)
    if (input.length > 1 && !key.ctrl && !key.meta) {
        store.setFocusedPanel('main');
        const newInput = store.converterInput + input;
        store.setConverterInput(newInput);
        liveConvert(newInput);
        return true;
    }

    // Enter: no-op (conversion is live)
    if (key.return) {
        store.setFocusedPanel('main');
        return true;
    }

    // Backspace: delete last char of converter input
    if (key.backspace || key.delete) {
        store.setFocusedPanel('main');
        const newInput = store.converterInput.slice(0, -1);
        store.setConverterInput(newInput);
        liveConvert(newInput);
        return true;
    }

    // --- Ctrl+ commands (never conflict with text input) ---

    if (key.ctrl) {
        // Ctrl+f: select from unit modal
        if (input === 'f') {
            openUnitSelectModal('from');
            return true;
        }

        // Ctrl+t: select to unit modal
        if (input === 't') {
            openUnitSelectModal('to');
            return true;
        }

        // Ctrl+s: swap from/to
        if (input === 's') {
            store.setFocusedPanel('main');
            const s = useStore.getState();
            const from = s.converterFrom;
            const to = s.converterTo;
            s.setConverterFrom(to);
            s.setConverterTo(from);
            const after = useStore.getState();
            const result = conversionEngine.convert(after.converterCategory, after.converterFrom, after.converterTo, after.converterInput);
            after.setConverterResult(result);
            return true;
        }

        // Ctrl+y: copy result
        if (input === 'y' && store.converterResult) {
            if (copyToClipboard(store.converterResult)) {
                store.setStatusMessage('Copied to clipboard');
            }
            return true;
        }

        return false;
    }

    // --- Arrow key commands (non-printable, never conflict) ---

    // Up/Down: cycle from unit
    if (key.upArrow || key.downArrow) {
        if (store.focusedPanel === 'modes' || store.focusedPanel === 'history') {
            return false; // Let sidebar handle
        }
        store.setFocusedPanel('main');
        cycleFromUnit(key.downArrow ? 1 : -1);
        return true;
    }

    // Left/Right: cycle to unit
    if (key.leftArrow || key.rightArrow) {
        if (store.focusedPanel === 'modes' || store.focusedPanel === 'history') {
            return false;
        }
        store.setFocusedPanel('main');
        cycleToUnit(key.rightArrow ? 1 : -1);
        return true;
    }

    // --- Keys that only work when converter input is empty ---

    if (!store.converterInput) {
        // 'm': cycle mode
        if (input === 'm') {
            cycleMode(store);
            return true;
        }
    }

    // --- All printable characters go to converter input ---
    if (input && input.length === 1 && !key.meta) {
        store.setFocusedPanel('main');
        const newInput = store.converterInput + input;
        store.setConverterInput(newInput);
        liveConvert(newInput);
        return true;
    }

    return false;
}

// --- Live evaluation: uses the new value directly, not stale store ---

function liveEvaluate(expression: string) {
    const s = useStore.getState();

    if (!expression.trim()) {
        s.setResult(null);
        s.setError(null);
        return;
    }

    const result = calculatorEngine.evaluate(expression, {
        angleUnit: s.angleUnit,
        numberBase: s.numberBase,
        byteSize: s.byteSize,
        precision: s.config.precision,
    });

    if (result.error) {
        // Show error but don't clear result — keep last good result visible
        s.setError(result.error);
    } else {
        s.setResult(result.display);
    }
}

function liveConvert(inputValue: string) {
    const s = useStore.getState();
    const result = conversionEngine.convert(s.converterCategory, s.converterFrom, s.converterTo, inputValue);
    s.setConverterResult(result);
}

// --- Commit: adds to history (on Enter) ---

function commitExpression() {
    const s = useStore.getState();
    const { expression, angleUnit, numberBase, byteSize, config, mode } = s;

    if (!expression.trim()) return;

    const result = calculatorEngine.evaluate(expression, {
        angleUnit,
        numberBase,
        byteSize,
        precision: config.precision,
    });

    if (result.error) {
        s.setError(result.error);
        return;
    }

    s.setResult(result.display);

    const entry = {
        id: historyId(),
        expression,
        result: result.display,
        mode,
        timestamp: Date.now(),
    };
    s.addHistoryEntry(entry);
    historyManager.add(entry);
}

// --- Helpers ---

function openUnitSelectModal(which: 'from' | 'to') {
    const s = useStore.getState();
    const category = CONVERSION_CATEGORIES.find(c => c.id === s.converterCategory);
    if (!category) return;

    const currentUnit = which === 'from' ? s.converterFrom : s.converterTo;
    const options = category.units.map(u => u.label);
    const defaultValue = category.units.find(u => u.id === currentUnit)?.label ?? options[0];

    s.openModal({
        type: 'select',
        data: {
            title: which === 'from' ? 'Select From Unit' : 'Select To Unit',
            options,
            defaultValue,
            onSelect: (label: string) => {
                const unit = category.units.find(u => u.label === label);
                if (!unit) return;
                const store = useStore.getState();
                if (which === 'from') {
                    store.setConverterFrom(unit.id);
                } else {
                    store.setConverterTo(unit.id);
                }
                const after = useStore.getState();
                const result = conversionEngine.convert(after.converterCategory, after.converterFrom, after.converterTo, after.converterInput);
                after.setConverterResult(result);
            },
        },
    });
}

function cycleFromUnit(direction: number) {
    const s = useStore.getState();
    const category = CONVERSION_CATEGORIES.find(c => c.id === s.converterCategory);
    if (!category) return;
    const fromIdx = category.units.findIndex(u => u.id === s.converterFrom);
    const newIdx = (fromIdx + direction + category.units.length) % category.units.length;
    s.setConverterFrom(category.units[newIdx].id);
    // Re-read fresh state for conversion
    const after = useStore.getState();
    const result = conversionEngine.convert(after.converterCategory, after.converterFrom, after.converterTo, after.converterInput);
    after.setConverterResult(result);
}

function cycleToUnit(direction: number) {
    const s = useStore.getState();
    const category = CONVERSION_CATEGORIES.find(c => c.id === s.converterCategory);
    if (!category) return;
    const toIdx = category.units.findIndex(u => u.id === s.converterTo);
    const newIdx = (toIdx + direction + category.units.length) % category.units.length;
    s.setConverterTo(category.units[newIdx].id);
    const after = useStore.getState();
    const result = conversionEngine.convert(after.converterCategory, after.converterFrom, after.converterTo, after.converterInput);
    after.setConverterResult(result);
}

function handleModesNavigation(input: string, key: any, store: ReturnType<typeof useStore.getState>) {
    const modes = CALCULATOR_MODES;
    const currentIdx = modes.indexOf(store.mode);

    if (input === 'j' || key.downArrow) {
        const nextIdx = Math.min(currentIdx + 1, modes.length - 1);
        store.setMode(modes[nextIdx]);
    } else if (input === 'k' || key.upArrow) {
        const nextIdx = Math.max(currentIdx - 1, 0);
        store.setMode(modes[nextIdx]);
    }
}

function cycleMode(store: ReturnType<typeof useStore.getState>) {
    const modes = CALCULATOR_MODES;
    const currentIdx = modes.indexOf(store.mode);
    const nextIdx = (currentIdx + 1) % modes.length;
    store.setMode(modes[nextIdx]);
    store.setStatusMessage(`Mode: ${modes[nextIdx]}`);
}

function saveCurrentResult(store: ReturnType<typeof useStore.getState>) {
    const { result, expression, mode } = store;
    if (!result) {
        store.setStatusMessage('No result to save');
        return;
    }

    store.openModal({
        type: 'save',
        data: { expression, result, mode },
    });
}
