import { describe, it, expect } from "vitest";
import { calculatorEngine } from "../src/services/CalculatorEngine";
import type { EvalOptions } from "../src/types/calculator";

const defaultOptions: EvalOptions = {
    angleUnit: 'degrees',
    numberBase: 'dec',
    byteSize: 64,
    precision: 10,
};

function calc(expr: string, options?: Partial<EvalOptions>) {
    return calculatorEngine.evaluate(expr, { ...defaultOptions, ...options });
}

describe('CalculatorEngine', () => {
    describe('basic arithmetic', () => {
        it('addition', () => {
            expect(calc('2+3').value).toBe(5);
        });

        it('subtraction', () => {
            expect(calc('10-3').value).toBe(7);
        });

        it('multiplication', () => {
            expect(calc('4*5').value).toBe(20);
        });

        it('division', () => {
            expect(calc('10/4').value).toBe(2.5);
        });

        it('modulo', () => {
            expect(calc('10%3').value).toBe(1);
        });

        it('negative numbers', () => {
            expect(calc('-5+3').value).toBe(-2);
        });

        it('unary plus', () => {
            expect(calc('+5').value).toBe(5);
        });

        it('decimal numbers', () => {
            expect(calc('1.5+2.5').value).toBe(4);
        });
    });

    describe('operator precedence', () => {
        it('multiplication before addition', () => {
            expect(calc('2+3*4').value).toBe(14);
        });

        it('parentheses override precedence', () => {
            expect(calc('(2+3)*4').value).toBe(20);
        });

        it('nested parentheses', () => {
            expect(calc('((2+3)*4)+1').value).toBe(21);
        });

        it('complex expression', () => {
            expect(calc('2+3*4-6/2').value).toBe(11);
        });
    });

    describe('power', () => {
        it('basic power', () => {
            expect(calc('2^10').value).toBe(1024);
        });

        it('right-associative', () => {
            expect(calc('2^3^2').value).toBe(512); // 2^(3^2) = 2^9
        });
    });

    describe('factorial', () => {
        it('basic factorial', () => {
            expect(calc('5!').value).toBe(120);
        });

        it('zero factorial', () => {
            expect(calc('0!').value).toBe(1);
        });

        it('factorial with expression', () => {
            expect(calc('3!+1').value).toBe(7);
        });
    });

    describe('functions', () => {
        it('sqrt', () => {
            expect(calc('sqrt(4)').value).toBe(2);
        });

        it('abs', () => {
            expect(calc('abs(-5)').value).toBe(5);
        });

        it('floor', () => {
            expect(calc('floor(3.7)').value).toBe(3);
        });

        it('ceil', () => {
            expect(calc('ceil(3.2)').value).toBe(4);
        });

        it('round', () => {
            expect(calc('round(3.5)').value).toBe(4);
        });

        it('log (base 10)', () => {
            expect(calc('log(100)').value).toBe(2);
        });

        it('ln (natural)', () => {
            expect(calc('ln(1)').value).toBe(0);
        });
    });

    describe('trigonometric functions (degrees)', () => {
        it('sin(0)', () => {
            expect(calc('sin(0)').value).toBe(0);
        });

        it('sin(90)', () => {
            expect(calc('sin(90)').value).toBeCloseTo(1);
        });

        it('cos(0)', () => {
            expect(calc('cos(0)').value).toBe(1);
        });

        it('cos(180)', () => {
            expect(calc('cos(180)').value).toBeCloseTo(-1);
        });

        it('tan(45)', () => {
            expect(calc('tan(45)').value).toBeCloseTo(1);
        });
    });

    describe('trigonometric functions (radians)', () => {
        it('sin(pi/2)', () => {
            expect(calc('sin(pi/2)', { angleUnit: 'radians' }).value).toBeCloseTo(1);
        });

        it('cos(pi)', () => {
            expect(calc('cos(pi)', { angleUnit: 'radians' }).value).toBeCloseTo(-1);
        });
    });

    describe('constants', () => {
        it('pi', () => {
            expect(calc('pi').value).toBeCloseTo(Math.PI);
        });

        it('e', () => {
            expect(calc('e').value).toBeCloseTo(Math.E);
        });

        it('constant in expression', () => {
            expect(calc('2*pi').value).toBeCloseTo(2 * Math.PI);
        });
    });

    describe('programmer mode', () => {
        it('hex prefix', () => {
            expect(calc('0xFF').value).toBe(255);
        });

        it('binary prefix', () => {
            expect(calc('0b1010').value).toBe(10);
        });

        it('octal prefix', () => {
            expect(calc('0o17').value).toBe(15);
        });

        it('bitwise AND', () => {
            expect(calc('0b1010 AND 0b1100').value).toBe(8);
        });

        it('bitwise OR', () => {
            expect(calc('0b1010 OR 0b1100').value).toBe(14);
        });

        it('bitwise XOR', () => {
            expect(calc('0b1010 XOR 0b1100').value).toBe(6);
        });

        it('bitwise NOT', () => {
            expect(calc('NOT 0').value).toBe(-1);
        });

        it('left shift', () => {
            expect(calc('1<<8').value).toBe(256);
        });

        it('right shift', () => {
            expect(calc('256>>4').value).toBe(16);
        });

        it('byte-size clamping (8-bit)', () => {
            const result = calc('0xFF+1', { numberBase: 'hex', byteSize: 8 });
            expect(result.value).toBe(0); // 256 clamped to 8-bit signed = 0
        });
    });

    describe('error handling', () => {
        it('division by zero', () => {
            const result = calc('1/0');
            expect(result.error).toBe('Division by zero');
        });

        it('unmatched parentheses', () => {
            const result = calc('(2+3');
            expect(result.error).toBeDefined();
        });

        it('invalid expression', () => {
            const result = calc('2++');
            expect(result.error).toBeDefined();
        });

        it('unknown identifier', () => {
            const result = calc('foo');
            expect(result.error).toBeDefined();
        });

        it('sqrt of negative', () => {
            const result = calc('sqrt(-1)');
            expect(result.error).toBe('Square root of negative number');
        });

        it('empty expression returns 0', () => {
            const result = calc('');
            expect(result.value).toBe(0);
            expect(result.display).toBe('0');
        });
    });

    describe('formatForAllBases', () => {
        it('formats 255 in all bases', () => {
            const bases = calculatorEngine.formatForAllBases(255);
            expect(bases.hex).toBe('0xFF');
            expect(bases.dec).toBe('255');
            expect(bases.oct).toBe('0o377');
            expect(bases.bin).toBe('0b11111111');
        });
    });
});
