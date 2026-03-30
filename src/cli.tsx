import { VERSION } from './version';

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
    console.log(`
calctui - Terminal Calculator TUI

Usage:
    calctui [options]

Options:
    --help, -h        Show this help message
    --version, -v     Show version

Modes:
    Calculator        Arithmetic, trig, log, powers, hex/oct/bin
    Base Encoding     Hex, decimal, base64, base58, ASCII
    Temperature       Celsius, Fahrenheit, Kelvin
    Length            Meters, feet, miles, inches, etc.
    Weight            Grams, pounds, ounces, etc.
    Data Size         Bytes, KB, MB, GB, KiB, MiB, etc.
    Timestamp         Unix, ISO 8601
    Color             Hex, RGB, HSL

Keybindings:
    0-9, +, -, *, /   Calculator input (when focused)
    Enter              Evaluate expression
    Backspace          Delete last character
    Escape / c         Clear expression
    Tab / Shift+Tab    Cycle panels
    m                  Cycle calculator mode
    s                  Save current result
    h                  Show history
    y                  Copy result to clipboard
    ?                  Show help
    q                  Quit
`);
    process.exit(0);
}

if (args.includes('--version') || args.includes('-v')) {
    console.log(`calctui v${VERSION}`);
    process.exit(0);
}

// Dynamic import to avoid loading React/Ink for --help/--version
const React = await import('react');
const { render } = await import('ink');
const { App } = await import('./app.js');
const { setInkClear } = await import('./inkInstance.js');

// Use alternate screen buffer so TUI output is cleared on exit
const restoreScreen = () => process.stdout.write('\x1b[?1049l');
process.stdout.write('\x1b[?1049h');
process.on('SIGINT', () => { restoreScreen(); process.exit(0); });
process.on('SIGTERM', () => { restoreScreen(); process.exit(0); });

const instance = render(React.createElement(App));
setInkClear(() => instance.clear());
instance.waitUntilExit().then(restoreScreen);
