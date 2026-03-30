import { describe, it, expect } from "vitest";
import { conversionEngine } from "../src/services/ConversionEngine";

describe('ConversionEngine', () => {
    describe('base encoding - numeric', () => {
        it('decimal to hex', () => {
            expect(conversionEngine.convert('base-encoding', 'decimal', 'hex', '255')).toBe('0xFF');
        });

        it('hex to decimal', () => {
            expect(conversionEngine.convert('base-encoding', 'hex', 'decimal', 'FF')).toBe('255');
        });

        it('decimal to binary', () => {
            expect(conversionEngine.convert('base-encoding', 'decimal', 'binary', '10')).toBe('0b1010');
        });

        it('binary to decimal', () => {
            expect(conversionEngine.convert('base-encoding', 'binary', 'decimal', '1010')).toBe('10');
        });

        it('decimal to octal', () => {
            expect(conversionEngine.convert('base-encoding', 'decimal', 'octal', '8')).toBe('0o10');
        });
    });

    describe('base encoding - text', () => {
        it('ascii to base64', () => {
            expect(conversionEngine.convert('base-encoding', 'ascii', 'base64', 'Hello')).toBe('SGVsbG8=');
        });

        it('base64 to ascii', () => {
            expect(conversionEngine.convert('base-encoding', 'base64', 'ascii', 'SGVsbG8=')).toBe('Hello');
        });

        it('ascii to hex', () => {
            expect(conversionEngine.convert('base-encoding', 'ascii', 'hex', 'Hi')).toBe('4869');
        });
    });

    describe('temperature', () => {
        it('celsius to fahrenheit', () => {
            expect(conversionEngine.convert('temperature', 'celsius', 'fahrenheit', '100')).toBe('212');
        });

        it('fahrenheit to celsius', () => {
            expect(conversionEngine.convert('temperature', 'fahrenheit', 'celsius', '32')).toBe('0');
        });

        it('celsius to kelvin', () => {
            expect(conversionEngine.convert('temperature', 'celsius', 'kelvin', '0')).toBe('273.15');
        });

        it('kelvin to celsius', () => {
            expect(conversionEngine.convert('temperature', 'kelvin', 'celsius', '273.15')).toBe('0');
        });
    });

    describe('length', () => {
        it('meters to feet', () => {
            const result = parseFloat(conversionEngine.convert('length', 'meters', 'feet', '1'));
            expect(result).toBeCloseTo(3.28084, 4);
        });

        it('kilometers to miles', () => {
            const result = parseFloat(conversionEngine.convert('length', 'kilometers', 'miles', '1'));
            expect(result).toBeCloseTo(0.621371, 4);
        });

        it('inches to centimeters', () => {
            const result = parseFloat(conversionEngine.convert('length', 'inches', 'centimeters', '1'));
            expect(result).toBeCloseTo(2.54, 2);
        });
    });

    describe('weight', () => {
        it('kilograms to pounds', () => {
            const result = parseFloat(conversionEngine.convert('weight', 'kilograms', 'pounds', '1'));
            expect(result).toBeCloseTo(2.20462, 4);
        });

        it('grams to ounces', () => {
            const result = parseFloat(conversionEngine.convert('weight', 'grams', 'ounces', '100'));
            expect(result).toBeCloseTo(3.5274, 3);
        });
    });

    describe('data size', () => {
        it('gigabytes to megabytes', () => {
            expect(conversionEngine.convert('data', 'gigabytes', 'megabytes', '1')).toBe('1000');
        });

        it('gibibytes to mebibytes', () => {
            expect(conversionEngine.convert('data', 'gibibytes', 'mebibytes', '1')).toBe('1024');
        });
    });

    describe('timestamp', () => {
        it('unix to iso', () => {
            expect(conversionEngine.convert('timestamp', 'unix', 'iso', '0')).toBe('1970-01-01T00:00:00.000Z');
        });

        it('iso to unix', () => {
            expect(conversionEngine.convert('timestamp', 'iso', 'unix', '1970-01-01T00:00:00.000Z')).toBe('0');
        });

        it('unix-ms to unix', () => {
            expect(conversionEngine.convert('timestamp', 'unix-ms', 'unix', '1000')).toBe('1');
        });
    });

    describe('color', () => {
        it('hex to rgb', () => {
            expect(conversionEngine.convert('color', 'hex-color', 'rgb', '#FF0000')).toBe('255, 0, 0');
        });

        it('rgb to hex', () => {
            expect(conversionEngine.convert('color', 'rgb', 'hex-color', '255, 0, 0')).toBe('#ff0000');
        });

        it('rgb to hsl', () => {
            const result = conversionEngine.convert('color', 'rgb', 'hsl', '255, 0, 0');
            expect(result).toBe('0, 100%, 50%');
        });

        it('hsl to rgb', () => {
            expect(conversionEngine.convert('color', 'hsl', 'rgb', '0, 100, 50')).toBe('255, 0, 0');
        });
    });

    describe('edge cases', () => {
        it('empty input returns empty', () => {
            expect(conversionEngine.convert('temperature', 'celsius', 'fahrenheit', '')).toBe('');
        });

        it('invalid number returns error message', () => {
            const result = conversionEngine.convert('temperature', 'celsius', 'fahrenheit', 'abc');
            expect(result).toBe('Invalid number');
        });
    });
});
