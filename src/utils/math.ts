export function factorial(n: number): number {
    if (n < 0) throw new Error('Factorial of negative number');
    if (!Number.isInteger(n)) throw new Error('Factorial requires integer');
    if (n > 170) return Infinity;
    let result = 1;
    for (let index = 2; index <= n; index++) {
        result *= index;
    }
    return result;
}

export function degreesToRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
}

export function radiansToDegrees(radians: number): number {
    return radians * (180 / Math.PI);
}

export function clampToByteSize(value: number, byteSize: 8 | 16 | 32 | 64): number {
    const intValue = Math.trunc(value);

    switch (byteSize) {
        case 8:
            return new Int8Array([intValue])[0];
        case 16:
            return new Int16Array([intValue])[0];
        case 32:
            return new Int32Array([intValue])[0];
        case 64:
            // JavaScript doesn't have Int64Array, use BigInt for clamping
            if (intValue > Number.MAX_SAFE_INTEGER || intValue < Number.MIN_SAFE_INTEGER) {
                return intValue;
            }
            return intValue;
        default:
            return intValue;
    }
}
