import { CONVERSION_CATEGORIES, type ConversionCategory } from "../types/conversion";

// --- Base58 alphabet (Bitcoin) ---
const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function encodeBase58(input: string): string {
    const bytes = Buffer.from(input, 'utf-8');
    let num = BigInt('0x' + bytes.toString('hex'));
    if (num === 0n) return BASE58_ALPHABET[0];

    let result = '';
    while (num > 0n) {
        const remainder = Number(num % 58n);
        num = num / 58n;
        result = BASE58_ALPHABET[remainder] + result;
    }

    // Preserve leading zeros
    for (const byte of bytes) {
        if (byte === 0) result = BASE58_ALPHABET[0] + result;
        else break;
    }
    return result;
}

function decodeBase58(input: string): string {
    let num = 0n;
    for (const char of input) {
        const index = BASE58_ALPHABET.indexOf(char);
        if (index === -1) throw new Error(`Invalid Base58 character: ${char}`);
        num = num * 58n + BigInt(index);
    }

    let hex = num.toString(16);
    if (hex.length % 2 !== 0) hex = '0' + hex;

    // Preserve leading zeros
    let leadingZeros = 0;
    for (const char of input) {
        if (char === BASE58_ALPHABET[0]) leadingZeros++;
        else break;
    }
    hex = '00'.repeat(leadingZeros) + hex;

    return Buffer.from(hex, 'hex').toString('utf-8');
}

// --- Temperature ---

function celsiusTo(value: number, target: string): number {
    switch (target) {
        case 'fahrenheit': return (value * 9 / 5) + 32;
        case 'kelvin': return value + 273.15;
        default: return value;
    }
}

function toCelsius(value: number, source: string): number {
    switch (source) {
        case 'fahrenheit': return (value - 32) * 5 / 9;
        case 'kelvin': return value - 273.15;
        default: return value;
    }
}

// --- Length (base unit: meters) ---

const LENGTH_TO_METERS: Record<string, number> = {
    meters: 1,
    kilometers: 1000,
    centimeters: 0.01,
    millimeters: 0.001,
    miles: 1609.344,
    yards: 0.9144,
    feet: 0.3048,
    inches: 0.0254,
};

// --- Weight (base unit: grams) ---

const WEIGHT_TO_GRAMS: Record<string, number> = {
    grams: 1,
    kilograms: 1000,
    milligrams: 0.001,
    pounds: 453.592,
    ounces: 28.3495,
    tonnes: 1_000_000,
};

// --- Data (base unit: bytes) ---

const DATA_TO_BYTES: Record<string, number> = {
    bytes: 1,
    kilobytes: 1000,
    megabytes: 1_000_000,
    gigabytes: 1_000_000_000,
    terabytes: 1_000_000_000_000,
    kibibytes: 1024,
    mebibytes: 1_048_576,
    gibibytes: 1_073_741_824,
};

// --- Color conversions ---

function hexToRgb(hex: string): [number, number, number] {
    const cleaned = hex.replace('#', '');
    const num = parseInt(cleaned, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }

    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
    h /= 360; s /= 100; l /= 100;

    if (s === 0) {
        const val = Math.round(l * 255);
        return [val, val, val];
    }

    function hue2rgb(p: number, q: number, t: number): number {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
    }

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [
        Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
        Math.round(hue2rgb(p, q, h) * 255),
        Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
    ];
}

// --- Main Engine ---

export class ConversionEngine {
    getCategories(): ConversionCategory[] {
        return CONVERSION_CATEGORIES;
    }

    convert(category: string, from: string, to: string, value: string): string {
        if (!value.trim()) return '';

        try {
            switch (category) {
                case 'base-encoding': return this.convertBaseEncoding(from, to, value);
                case 'temperature': return this.convertTemperature(from, to, value);
                case 'length': return this.convertUnit(from, to, value, LENGTH_TO_METERS);
                case 'weight': return this.convertUnit(from, to, value, WEIGHT_TO_GRAMS);
                case 'data': return this.convertUnit(from, to, value, DATA_TO_BYTES);
                case 'timestamp': return this.convertTimestamp(from, to, value);
                case 'color': return this.convertColor(from, to, value);
                default: return 'Unknown category';
            }
        } catch (error) {
            return error instanceof Error ? error.message : 'Conversion error';
        }
    }

    private convertBaseEncoding(from: string, to: string, value: string): string {
        // First convert to a common intermediate (bytes/string or number)
        let intermediate: string;

        // For numeric bases, convert through decimal
        const numericBases = ['hex', 'decimal', 'octal', 'binary'];
        if (numericBases.includes(from) && numericBases.includes(to)) {
            let num: number;
            switch (from) {
                case 'hex': num = parseInt(value.replace(/^0x/i, ''), 16); break;
                case 'decimal': num = parseInt(value, 10); break;
                case 'octal': num = parseInt(value.replace(/^0o/i, ''), 8); break;
                case 'binary': num = parseInt(value.replace(/^0b/i, ''), 2); break;
                default: throw new Error('Invalid base');
            }
            if (isNaN(num)) throw new Error('Invalid number');
            switch (to) {
                case 'hex': return '0x' + num.toString(16).toUpperCase();
                case 'decimal': return num.toString(10);
                case 'octal': return '0o' + num.toString(8);
                case 'binary': return '0b' + num.toString(2);
                default: throw new Error('Invalid base');
            }
        }

        // For text-based encodings, convert through UTF-8 string
        switch (from) {
            case 'ascii': intermediate = value; break;
            case 'hex': {
                const cleaned = value.replace(/^0x/i, '').replace(/\s/g, '');
                intermediate = Buffer.from(cleaned, 'hex').toString('utf-8');
                break;
            }
            case 'base64': intermediate = Buffer.from(value, 'base64').toString('utf-8'); break;
            case 'base58': intermediate = decodeBase58(value); break;
            case 'decimal': intermediate = String.fromCharCode(parseInt(value, 10)); break;
            case 'octal': intermediate = String.fromCharCode(parseInt(value, 8)); break;
            case 'binary': intermediate = String.fromCharCode(parseInt(value, 2)); break;
            default: throw new Error(`Cannot convert from ${from}`);
        }

        switch (to) {
            case 'ascii': return intermediate;
            case 'hex': return Buffer.from(intermediate, 'utf-8').toString('hex').toUpperCase();
            case 'base64': return Buffer.from(intermediate, 'utf-8').toString('base64');
            case 'base58': return encodeBase58(intermediate);
            case 'decimal': return [...intermediate].map(c => c.charCodeAt(0)).join(' ');
            case 'octal': return [...intermediate].map(c => c.charCodeAt(0).toString(8)).join(' ');
            case 'binary': return [...intermediate].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
            default: throw new Error(`Cannot convert to ${to}`);
        }
    }

    private convertTemperature(from: string, to: string, value: string): string {
        const num = parseFloat(value);
        if (isNaN(num)) throw new Error('Invalid number');
        const celsius = toCelsius(num, from);
        const result = celsiusTo(celsius, to);
        return result.toFixed(4).replace(/\.?0+$/, '');
    }

    private convertUnit(from: string, to: string, value: string, factors: Record<string, number>): string {
        const num = parseFloat(value);
        if (isNaN(num)) throw new Error('Invalid number');
        const fromFactor = factors[from];
        const toFactor = factors[to];
        if (fromFactor === undefined || toFactor === undefined) throw new Error('Unknown unit');
        const result = num * fromFactor / toFactor;
        return result.toPrecision(12).replace(/\.?0+$/, '');
    }

    private convertTimestamp(from: string, to: string, value: string): string {
        let dateMs: number;

        switch (from) {
            case 'unix': {
                const num = parseFloat(value);
                if (isNaN(num)) throw new Error('Invalid timestamp');
                dateMs = num * 1000;
                break;
            }
            case 'unix-ms': {
                const num = parseFloat(value);
                if (isNaN(num)) throw new Error('Invalid timestamp');
                dateMs = num;
                break;
            }
            case 'iso': {
                const date = new Date(value);
                if (isNaN(date.getTime())) throw new Error('Invalid date');
                dateMs = date.getTime();
                break;
            }
            default: throw new Error('Unknown timestamp format');
        }

        switch (to) {
            case 'unix': return String(Math.floor(dateMs / 1000));
            case 'unix-ms': return String(Math.floor(dateMs));
            case 'iso': return new Date(dateMs).toISOString();
            default: throw new Error('Unknown timestamp format');
        }
    }

    private convertColor(from: string, to: string, value: string): string {
        let r: number, g: number, b: number;

        switch (from) {
            case 'hex-color': {
                [r, g, b] = hexToRgb(value);
                break;
            }
            case 'rgb': {
                const match = value.match(/(\d+)\s*[,\s]\s*(\d+)\s*[,\s]\s*(\d+)/);
                if (!match) throw new Error('Invalid RGB format (use: r, g, b)');
                r = parseInt(match[1]); g = parseInt(match[2]); b = parseInt(match[3]);
                break;
            }
            case 'hsl': {
                const match = value.match(/(\d+)\s*[,\s]\s*(\d+)\s*[,\s]\s*(\d+)/);
                if (!match) throw new Error('Invalid HSL format (use: h, s, l)');
                [r, g, b] = hslToRgb(parseInt(match[1]), parseInt(match[2]), parseInt(match[3]));
                break;
            }
            default: throw new Error('Unknown color format');
        }

        switch (to) {
            case 'hex-color': return rgbToHex(r, g, b);
            case 'rgb': return `${r}, ${g}, ${b}`;
            case 'hsl': {
                const [h, s, l] = rgbToHsl(r, g, b);
                return `${h}, ${s}%, ${l}%`;
            }
            default: throw new Error('Unknown color format');
        }
    }
}

export const conversionEngine = new ConversionEngine();
