export function formatWithPrecision(value: number, precision: number): string {
    if (!Number.isFinite(value)) {
        if (value === Infinity) return 'Infinity';
        if (value === -Infinity) return '-Infinity';
        return 'NaN';
    }

    // Remove unnecessary trailing zeros
    const fixed = value.toFixed(precision);
    if (!fixed.includes('.')) return fixed;

    let trimmed = fixed.replace(/0+$/, '');
    if (trimmed.endsWith('.')) {
        trimmed = trimmed.slice(0, -1);
    }
    return trimmed;
}

export function formatScientific(value: number): string {
    if (!Number.isFinite(value)) return String(value);
    return value.toExponential();
}

export function addThousandsSeparators(str: string): string {
    const parts = str.split('.');
    const integerPart = parts[0];
    const decimalPart = parts[1];

    const isNegative = integerPart.startsWith('-');
    const digits = isNegative ? integerPart.slice(1) : integerPart;

    let formatted = '';
    for (let index = 0; index < digits.length; index++) {
        if (index > 0 && (digits.length - index) % 3 === 0) {
            formatted += ',';
        }
        formatted += digits[index];
    }

    if (isNegative) formatted = '-' + formatted;
    if (decimalPart !== undefined) formatted += '.' + decimalPart;
    return formatted;
}

export function formatNumberForBase(value: number, base: number): string {
    const intValue = Math.trunc(value);
    const str = (intValue >>> 0).toString(base).toUpperCase();

    switch (base) {
        case 16: return '0x' + str;
        case 8: return '0o' + str;
        case 2: return '0b' + str;
        default: return String(intValue);
    }
}
