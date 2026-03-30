import { factorial, degreesToRadians, clampToByteSize } from "../utils/math";
import { formatWithPrecision, formatNumberForBase } from "../utils/format";
import type { EvalOptions, EvalResult } from "../types/calculator";

// --- Tokenizer ---

type TokenType =
    | 'NUMBER' | 'OPERATOR' | 'LPAREN' | 'RPAREN'
    | 'FUNCTION' | 'CONSTANT' | 'FACTORIAL' | 'POWER'
    | 'BITWISE' | 'SHIFT' | 'COMMA';

interface Token {
    type: TokenType;
    value: string;
}

const FUNCTIONS = new Set([
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
    'log', 'log2', 'log10', 'ln', 'sqrt', 'cbrt',
    'abs', 'floor', 'ceil', 'round',
]);

const CONSTANTS: Record<string, number> = {
    'pi': Math.PI,
    'e': Math.E,
    'tau': Math.PI * 2,
};

function tokenize(expression: string, numberBase: string): Token[] {
    const tokens: Token[] = [];
    let pos = 0;
    const input = expression.trim();

    while (pos < input.length) {
        const char = input[pos];

        // Skip whitespace
        if (/\s/.test(char)) {
            pos++;
            continue;
        }

        // Numbers (with hex/oct/bin prefix support)
        if (/[0-9]/.test(char) || (char === '.' && pos + 1 < input.length && /[0-9]/.test(input[pos + 1]))) {
            let num = '';

            // Check for prefixed numbers
            if (char === '0' && pos + 1 < input.length) {
                const next = input[pos + 1].toLowerCase();
                if (next === 'x') {
                    num = '0x';
                    pos += 2;
                    while (pos < input.length && /[0-9a-fA-F]/.test(input[pos])) {
                        num += input[pos++];
                    }
                    tokens.push({ type: 'NUMBER', value: num });
                    continue;
                }
                if (next === 'o') {
                    num = '0o';
                    pos += 2;
                    while (pos < input.length && /[0-7]/.test(input[pos])) {
                        num += input[pos++];
                    }
                    tokens.push({ type: 'NUMBER', value: num });
                    continue;
                }
                if (next === 'b') {
                    num = '0b';
                    pos += 2;
                    while (pos < input.length && /[01]/.test(input[pos])) {
                        num += input[pos++];
                    }
                    tokens.push({ type: 'NUMBER', value: num });
                    continue;
                }
            }

            // Regular decimal number
            let hasDecimal = false;
            while (pos < input.length) {
                const c = input[pos];
                if (/[0-9]/.test(c)) {
                    num += c;
                    pos++;
                } else if (c === '.' && !hasDecimal) {
                    num += c;
                    pos++;
                    hasDecimal = true;
                } else if (numberBase === 'hex' && /[a-fA-F]/.test(c)) {
                    // In hex mode, allow A-F as part of numbers without prefix
                    num += c;
                    pos++;
                } else {
                    break;
                }
            }
            tokens.push({ type: 'NUMBER', value: num });
            continue;
        }

        // Hex digits in hex mode (when number starts with A-F)
        if (numberBase === 'hex' && /[a-fA-F]/.test(char)) {
            // Check if this could be a function name
            let word = '';
            let lookAhead = pos;
            while (lookAhead < input.length && /[a-zA-Z0-9]/.test(input[lookAhead])) {
                word += input[lookAhead++];
            }
            const wordLower = word.toLowerCase();
            if (FUNCTIONS.has(wordLower) || CONSTANTS[wordLower] !== undefined) {
                // It's a function or constant, handle below
            } else {
                // Treat as hex number
                let num = '';
                while (pos < input.length && /[0-9a-fA-F]/.test(input[pos])) {
                    num += input[pos++];
                }
                tokens.push({ type: 'NUMBER', value: '0x' + num });
                continue;
            }
        }

        // Identifiers (functions and constants)
        if (/[a-zA-Z_]/.test(char)) {
            let word = '';
            while (pos < input.length && /[a-zA-Z0-9_]/.test(input[pos])) {
                word += input[pos++];
            }
            const lower = word.toLowerCase();

            if (FUNCTIONS.has(lower)) {
                tokens.push({ type: 'FUNCTION', value: lower });
            } else if (CONSTANTS[lower] !== undefined) {
                tokens.push({ type: 'CONSTANT', value: lower });
            } else if (lower === 'and') {
                tokens.push({ type: 'BITWISE', value: 'AND' });
            } else if (lower === 'or') {
                tokens.push({ type: 'BITWISE', value: 'OR' });
            } else if (lower === 'xor') {
                tokens.push({ type: 'BITWISE', value: 'XOR' });
            } else if (lower === 'not') {
                tokens.push({ type: 'BITWISE', value: 'NOT' });
            } else if (lower === 'mod') {
                tokens.push({ type: 'OPERATOR', value: '%' });
            } else {
                throw new Error(`Unknown identifier: ${word}`);
            }
            continue;
        }

        // Operators and symbols
        switch (char) {
            case '+': case '-': case '*': case '/': case '%':
                tokens.push({ type: 'OPERATOR', value: char });
                pos++;
                break;
            case '^':
                tokens.push({ type: 'POWER', value: '^' });
                pos++;
                break;
            case '!':
                tokens.push({ type: 'FACTORIAL', value: '!' });
                pos++;
                break;
            case '(':
                tokens.push({ type: 'LPAREN', value: '(' });
                pos++;
                break;
            case ')':
                tokens.push({ type: 'RPAREN', value: ')' });
                pos++;
                break;
            case ',':
                tokens.push({ type: 'COMMA', value: ',' });
                pos++;
                break;
            case '<':
                if (input[pos + 1] === '<') {
                    tokens.push({ type: 'SHIFT', value: '<<' });
                    pos += 2;
                } else {
                    throw new Error(`Unexpected character: ${char}`);
                }
                break;
            case '>':
                if (input[pos + 1] === '>') {
                    tokens.push({ type: 'SHIFT', value: '>>' });
                    pos += 2;
                } else {
                    throw new Error(`Unexpected character: ${char}`);
                }
                break;
            case '&':
                tokens.push({ type: 'BITWISE', value: 'AND' });
                pos++;
                break;
            case '|':
                tokens.push({ type: 'BITWISE', value: 'OR' });
                pos++;
                break;
            case '~':
                tokens.push({ type: 'BITWISE', value: 'NOT' });
                pos++;
                break;
            default:
                throw new Error(`Unexpected character: ${char}`);
        }
    }

    return tokens;
}

// --- AST ---

export type ASTNode =
    | { type: 'number'; value: number }
    | { type: 'binary'; op: string; left: ASTNode; right: ASTNode }
    | { type: 'unary'; op: string; operand: ASTNode }
    | { type: 'call'; name: string; arg: ASTNode }
    | { type: 'constant'; name: string }
    | { type: 'factorial'; operand: ASTNode };

// --- Parser (recursive descent) ---

class Parser {
    private tokens: Token[];
    private pos = 0;
    private numberBase: string;

    constructor(tokens: Token[], numberBase: string) {
        this.tokens = tokens;
        this.numberBase = numberBase;
    }

    private peek(): Token | null {
        return this.pos < this.tokens.length ? this.tokens[this.pos] : null;
    }

    private consume(): Token {
        if (this.pos >= this.tokens.length) {
            throw new Error('Unexpected end of expression');
        }
        return this.tokens[this.pos++];
    }

    private expect(type: TokenType): Token {
        const token = this.consume();
        if (token.type !== type) {
            throw new Error(`Expected ${type} but got ${token.type}`);
        }
        return token;
    }

    parse(): ASTNode {
        const result = this.parseBitwiseOr();
        if (this.pos < this.tokens.length) {
            throw new Error(`Unexpected token: ${this.tokens[this.pos].value}`);
        }
        return result;
    }

    // Precedence 1: Bitwise OR, XOR
    private parseBitwiseOr(): ASTNode {
        let left = this.parseBitwiseAnd();
        while (this.peek()?.type === 'BITWISE' && (this.peek()!.value === 'OR' || this.peek()!.value === 'XOR')) {
            const op = this.consume().value;
            const right = this.parseBitwiseAnd();
            left = { type: 'binary', op, left, right };
        }
        return left;
    }

    // Precedence 2: Bitwise AND
    private parseBitwiseAnd(): ASTNode {
        let left = this.parseShift();
        while (this.peek()?.type === 'BITWISE' && this.peek()!.value === 'AND') {
            this.consume();
            const right = this.parseShift();
            left = { type: 'binary', op: 'AND', left, right };
        }
        return left;
    }

    // Precedence 3: Shifts
    private parseShift(): ASTNode {
        let left = this.parseAddition();
        while (this.peek()?.type === 'SHIFT') {
            const op = this.consume().value;
            const right = this.parseAddition();
            left = { type: 'binary', op, left, right };
        }
        return left;
    }

    // Precedence 4: Addition/subtraction
    private parseAddition(): ASTNode {
        let left = this.parseMultiplication();
        while (this.peek()?.type === 'OPERATOR' && (this.peek()!.value === '+' || this.peek()!.value === '-')) {
            const op = this.consume().value;
            const right = this.parseMultiplication();
            left = { type: 'binary', op, left, right };
        }
        return left;
    }

    // Precedence 5: Multiplication/division/modulo
    private parseMultiplication(): ASTNode {
        let left = this.parseUnary();
        while (this.peek()?.type === 'OPERATOR' && (this.peek()!.value === '*' || this.peek()!.value === '/' || this.peek()!.value === '%')) {
            const op = this.consume().value;
            const right = this.parseUnary();
            left = { type: 'binary', op, left, right };
        }
        return left;
    }

    // Precedence 6: Unary minus, bitwise NOT
    private parseUnary(): ASTNode {
        if (this.peek()?.type === 'OPERATOR' && this.peek()!.value === '-') {
            this.consume();
            const operand = this.parseUnary();
            return { type: 'unary', op: '-', operand };
        }
        if (this.peek()?.type === 'OPERATOR' && this.peek()!.value === '+') {
            this.consume();
            return this.parseUnary();
        }
        if (this.peek()?.type === 'BITWISE' && this.peek()!.value === 'NOT') {
            this.consume();
            const operand = this.parseUnary();
            return { type: 'unary', op: 'NOT', operand };
        }
        return this.parsePower();
    }

    // Precedence 7: Exponentiation (right-associative)
    private parsePower(): ASTNode {
        const base = this.parsePostfix();
        if (this.peek()?.type === 'POWER') {
            this.consume();
            const exponent = this.parseUnary(); // Right-associative
            return { type: 'binary', op: '^', left: base, right: exponent };
        }
        return base;
    }

    // Precedence 8: Postfix (factorial)
    private parsePostfix(): ASTNode {
        let operand = this.parsePrimary();
        while (this.peek()?.type === 'FACTORIAL') {
            this.consume();
            operand = { type: 'factorial', operand };
        }
        return operand;
    }

    // Precedence 9: Primary (numbers, constants, function calls, parentheses)
    private parsePrimary(): ASTNode {
        const token = this.peek();
        if (!token) throw new Error('Unexpected end of expression');

        // Function call
        if (token.type === 'FUNCTION') {
            const name = this.consume().value;
            this.expect('LPAREN');
            const arg = this.parseBitwiseOr();
            this.expect('RPAREN');
            return { type: 'call', name, arg };
        }

        // Constant
        if (token.type === 'CONSTANT') {
            this.consume();
            return { type: 'constant', name: token.value };
        }

        // Number
        if (token.type === 'NUMBER') {
            this.consume();
            let value: number;
            if (token.value.startsWith('0x') || token.value.startsWith('0X')) {
                value = parseInt(token.value, 16);
            } else if (token.value.startsWith('0o') || token.value.startsWith('0O')) {
                value = parseInt(token.value.slice(2), 8);
            } else if (token.value.startsWith('0b') || token.value.startsWith('0B')) {
                value = parseInt(token.value.slice(2), 2);
            } else if (this.numberBase === 'hex' && !token.value.includes('.')) {
                value = parseInt(token.value, 16);
            } else if (this.numberBase === 'oct' && !token.value.includes('.')) {
                value = parseInt(token.value, 8);
            } else if (this.numberBase === 'bin' && !token.value.includes('.')) {
                value = parseInt(token.value, 2);
            } else {
                value = parseFloat(token.value);
            }
            if (isNaN(value)) throw new Error(`Invalid number: ${token.value}`);
            return { type: 'number', value };
        }

        // Parenthesized expression
        if (token.type === 'LPAREN') {
            this.consume();
            const expr = this.parseBitwiseOr();
            this.expect('RPAREN');
            return expr;
        }

        throw new Error(`Unexpected token: ${token.value}`);
    }
}

// --- Evaluator ---

function evaluate(node: ASTNode, angleUnit: string): number {
    switch (node.type) {
        case 'number':
            return node.value;

        case 'constant':
            return CONSTANTS[node.name]!;

        case 'unary': {
            const operand = evaluate(node.operand, angleUnit);
            if (node.op === '-') return -operand;
            if (node.op === 'NOT') return ~Math.trunc(operand);
            throw new Error(`Unknown unary operator: ${node.op}`);
        }

        case 'binary': {
            const left = evaluate(node.left, angleUnit);
            const right = evaluate(node.right, angleUnit);

            switch (node.op) {
                case '+': return left + right;
                case '-': return left - right;
                case '*': return left * right;
                case '/':
                    if (right === 0) throw new Error('Division by zero');
                    return left / right;
                case '%':
                    if (right === 0) throw new Error('Modulo by zero');
                    return left % right;
                case '^': return Math.pow(left, right);
                case 'AND': return Math.trunc(left) & Math.trunc(right);
                case 'OR': return Math.trunc(left) | Math.trunc(right);
                case 'XOR': return Math.trunc(left) ^ Math.trunc(right);
                case '<<': return Math.trunc(left) << Math.trunc(right);
                case '>>': return Math.trunc(left) >> Math.trunc(right);
                default: throw new Error(`Unknown operator: ${node.op}`);
            }
        }

        case 'call': {
            const arg = evaluate(node.arg, angleUnit);

            switch (node.name) {
                case 'sin': return Math.sin(angleUnit === 'degrees' ? degreesToRadians(arg) : arg);
                case 'cos': return Math.cos(angleUnit === 'degrees' ? degreesToRadians(arg) : arg);
                case 'tan': return Math.tan(angleUnit === 'degrees' ? degreesToRadians(arg) : arg);
                case 'asin': {
                    const result = Math.asin(arg);
                    return angleUnit === 'degrees' ? result * (180 / Math.PI) : result;
                }
                case 'acos': {
                    const result = Math.acos(arg);
                    return angleUnit === 'degrees' ? result * (180 / Math.PI) : result;
                }
                case 'atan': {
                    const result = Math.atan(arg);
                    return angleUnit === 'degrees' ? result * (180 / Math.PI) : result;
                }
                case 'log': return Math.log10(arg);
                case 'log2': return Math.log2(arg);
                case 'log10': return Math.log10(arg);
                case 'ln': return Math.log(arg);
                case 'sqrt':
                    if (arg < 0) throw new Error('Square root of negative number');
                    return Math.sqrt(arg);
                case 'cbrt': return Math.cbrt(arg);
                case 'abs': return Math.abs(arg);
                case 'floor': return Math.floor(arg);
                case 'ceil': return Math.ceil(arg);
                case 'round': return Math.round(arg);
                default: throw new Error(`Unknown function: ${node.name}`);
            }
        }

        case 'factorial': {
            const operand = evaluate(node.operand, angleUnit);
            return factorial(operand);
        }
    }
}

// --- Public API ---

export class CalculatorEngine {
    evaluate(expression: string, options: EvalOptions): EvalResult {
        try {
            if (!expression.trim()) {
                return { value: 0, display: '0' };
            }

            const tokens = tokenize(expression, options.numberBase);
            const parser = new Parser(tokens, options.numberBase);
            const ast = parser.parse();
            let value = evaluate(ast, options.angleUnit);

            // Apply byte-size clamping in programmer mode
            if (options.numberBase !== 'dec') {
                value = clampToByteSize(value, options.byteSize);
            }

            const display = this.formatResult(value, options);
            return { value, display };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Evaluation error';
            return { value: 0, display: '', error: message };
        }
    }

    formatResult(value: number, options: EvalOptions): string {
        if (options.numberBase !== 'dec') {
            return formatNumberForBase(value, { hex: 16, oct: 8, bin: 2, dec: 10 }[options.numberBase]);
        }
        return formatWithPrecision(value, options.precision);
    }

    formatForAllBases(value: number): Record<string, string> {
        const intValue = Math.trunc(value);
        return {
            hex: '0x' + (intValue >>> 0).toString(16).toUpperCase(),
            dec: String(intValue),
            oct: '0o' + (intValue >>> 0).toString(8),
            bin: '0b' + (intValue >>> 0).toString(2),
        };
    }

    parseNumber(input: string, base: string): number {
        switch (base) {
            case 'hex': return parseInt(input.replace(/^0x/i, ''), 16);
            case 'oct': return parseInt(input.replace(/^0o/i, ''), 8);
            case 'bin': return parseInt(input.replace(/^0b/i, ''), 2);
            default: return parseFloat(input);
        }
    }

    debugInfo(expression: string, numberBase: string): { tokens: string; ast: string; error?: string } {
        try {
            if (!expression.trim()) {
                return { tokens: '', ast: '' };
            }

            const tokens = tokenize(expression, numberBase);
            const tokensStr = tokens.map(t => `${t.type}(${t.value})`).join(' ');

            const parser = new Parser(tokens, numberBase);
            const ast = parser.parse();
            const astStr = formatAstNode(ast, 0);

            return { tokens: tokensStr, ast: astStr };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Parse error';
            try {
                const tokens = tokenize(expression, numberBase);
                const tokensStr = tokens.map(t => `${t.type}(${t.value})`).join(' ');
                return { tokens: tokensStr, ast: '', error: message };
            } catch {
                return { tokens: '', ast: '', error: message };
            }
        }
    }
}

function formatAstNode(node: ASTNode, depth: number): string {
    const indent = '  '.repeat(depth);

    switch (node.type) {
        case 'number':
            return `${indent}NUM ${node.value}`;
        case 'constant':
            return `${indent}CONST ${node.name}`;
        case 'unary':
            return `${indent}UNARY ${node.op}\n${formatAstNode(node.operand, depth + 1)}`;
        case 'binary':
            return `${indent}BIN ${node.op}\n${formatAstNode(node.left, depth + 1)}\n${formatAstNode(node.right, depth + 1)}`;
        case 'call':
            return `${indent}CALL ${node.name}\n${formatAstNode(node.arg, depth + 1)}`;
        case 'factorial':
            return `${indent}FACTORIAL\n${formatAstNode(node.operand, depth + 1)}`;
    }
}

export const calculatorEngine = new CalculatorEngine();
