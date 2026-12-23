import type { CompoundInterestParams, CompoundInterestResult, CompoundYearPoint } from '../types/finagent';

/**
 * Safe recursive-descent AST arithmetic evaluator.
 * Strictly avoids eval() and new Function().
 */
export interface AstNode {
  type: 'number' | 'binary' | 'unary' | 'function';
  value?: number;
  operator?: string;
  name?: string;
  left?: AstNode;
  right?: AstNode;
  operand?: AstNode;
  arg?: AstNode;
}

interface Token {
  type: 'NUMBER' | 'OP' | 'LPAREN' | 'RPAREN' | 'IDENT' | 'EOF';
  value: string;
}

const ALLOWED_FUNCTIONS: Record<string, (x: number) => number> = {
  sqrt: (x) => {
    if (x < 0) throw new Error('Square root of negative number is undefined');
    return Math.sqrt(x);
  },
  abs: (x) => Math.abs(x),
  round: (x) => Math.round(x),
  floor: (x) => Math.floor(x),
  ceil: (x) => Math.ceil(x),
  log: (x) => {
    if (x <= 0) throw new Error('Logarithm argument must be positive');
    return Math.log10(x);
  },
  ln: (x) => {
    if (x <= 0) throw new Error('Natural logarithm argument must be positive');
    return Math.log(x);
  },
};

const ALLOWED_CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const src = expression.replace(/,/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = '';
      let dots = 0;
      while (i < src.length && /[0-9.]/.test(src[i])) {
        if (src[i] === '.') dots += 1;
        if (dots > 1) throw new Error(`Invalid number near "${num}."`);
        num += src[i];
        i += 1;
      }
      tokens.push({ type: 'NUMBER', value: num });
      continue;
    }
    if ('+-*/^%'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i += 1;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: ch });
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ch });
      i += 1;
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) {
        id += src[i];
        i += 1;
      }
      tokens.push({ type: 'IDENT', value: id.toLowerCase() });
      continue;
    }
    throw new Error(`Unsupported character "${ch}" in expression`);
  }

  tokens.push({ type: 'EOF', value: '' });
  return tokens;
}

class AstParser {
  private tokens: Token[];
  private pos = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    const tok = this.tokens[this.pos];
    this.pos += 1;
    return tok;
  }

  public parse(): AstNode {
    const node = this.parseExpression();
    if (this.peek().type !== 'EOF') {
      throw new Error(`Unexpected token "${this.peek().value}"`);
    }
    return node;
  }

  private parseExpression(): AstNode {
    let left = this.parseTerm();
    while (this.peek().type === 'OP' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value;
      const right = this.parseTerm();
      left = { type: 'binary', operator: op, left, right };
    }
    return left;
  }

  private parseTerm(): AstNode {
    let left = this.parsePower();
    while (
      this.peek().type === 'OP' &&
      (this.peek().value === '*' || this.peek().value === '/' || this.peek().value === '%')
    ) {
      const op = this.consume().value;
      const right = this.parsePower();
      left = { type: 'binary', operator: op, left, right };
    }
    return left;
  }

  private parsePower(): AstNode {
    const base = this.parseUnary();
    if (this.peek().type === 'OP' && this.peek().value === '^') {
      this.consume();
      const exponent = this.parsePower();
      return { type: 'binary', operator: '^', left: base, right: exponent };
    }
    return base;
  }

  private parseUnary(): AstNode {
    if (this.peek().type === 'OP' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value;
      return { type: 'unary', operator: op, operand: this.parseUnary() };
    }
    return this.parsePrimary();
  }

  private parsePrimary(): AstNode {
    const tok = this.peek();

    if (tok.type === 'NUMBER') {
      this.consume();
      const parsed = Number(tok.value);
      if (!Number.isFinite(parsed)) throw new Error(`Invalid numeric value "${tok.value}"`);
      return { type: 'number', value: parsed };
    }

    if (tok.type === 'IDENT') {
      this.consume();
      if (tok.value in ALLOWED_CONSTANTS) {
        return { type: 'number', value: ALLOWED_CONSTANTS[tok.value] };
      }
      if (tok.value in ALLOWED_FUNCTIONS) {
        if (this.peek().type !== 'LPAREN') {
          throw new Error(`Expected "(" after function "${tok.value}"`);
        }
        this.consume();
        const arg = this.parseExpression();
        if (this.peek().type !== 'RPAREN') {
          throw new Error(`Expected ")" to close "${tok.value}("`);
        }
        this.consume();
        return { type: 'function', name: tok.value, arg };
      }
      throw new Error(`Disallowed identifier "${tok.value}"`);
    }

    if (tok.type === 'LPAREN') {
      this.consume();
      const inner = this.parseExpression();
      if (this.peek().type !== 'RPAREN') {
        throw new Error('Unmatched opening parenthesis "("');
      }
      this.consume();
      return inner;
    }

    throw new Error(`Unexpected token "${tok.value || 'end of input'}"`);
  }
}

function evaluateAst(node: AstNode): number {
  switch (node.type) {
    case 'number':
      return node.value ?? 0;
    case 'unary': {
      const val = evaluateAst(node.operand!);
      return node.operator === '-' ? -val : val;
    }
    case 'function': {
      const fn = ALLOWED_FUNCTIONS[node.name!];
      return fn(evaluateAst(node.arg!));
    }
    case 'binary': {
      const l = evaluateAst(node.left!);
      const r = evaluateAst(node.right!);
      switch (node.operator) {
        case '+':
          return l + r;
        case '-':
          return l - r;
        case '*':
          return l * r;
        case '/':
          if (r === 0) throw new Error('Division by zero');
          return l / r;
        case '%':
          return l % r;
        case '^':
          return Math.pow(l, r);
        default:
          throw new Error(`Unknown operator "${node.operator}"`);
      }
    }
  }
}

export function formatAstSummary(node: AstNode): string {
  switch (node.type) {
    case 'number':
      return `Num(${Number(node.value?.toFixed(4))})`;
    case 'unary':
      return `Unary(${node.operator}, ${formatAstSummary(node.operand!)})`;
    case 'function':
      return `Call(${node.name}, ${formatAstSummary(node.arg!)})`;
    case 'binary':
      return `BinOp(${node.operator}, ${formatAstSummary(node.left!)}, ${formatAstSummary(node.right!)})`;
  }
}

export function safeEvaluateMath(expression: string): {
  expression: string;
  value: number;
  astString: string;
} {
  const tokens = tokenize(expression);
  const ast = new AstParser(tokens).parse();
  const value = evaluateAst(ast);
  if (!Number.isFinite(value)) {
    throw new Error('Calculation produced a non-finite result');
  }
  return {
    expression: expression.trim(),
    value,
    astString: formatAstSummary(ast),
  };
}

/**
 * Custom Compound Interest Engine with optional monthly contributions.
 */
export function calculateCompoundInterest(params: CompoundInterestParams): CompoundInterestResult {
  const principal = Math.max(0, params.principal);
  const rate = Math.max(0, params.annualRate) / 100;
  const years = Math.max(1, Math.min(40, Math.round(params.years)));
  const monthlyContribution = Math.max(0, params.monthlyContribution);
  const n = params.compoundsPerYear;

  const schedule: CompoundYearPoint[] = [];
  let balance = principal;
  let contributed = principal;
  let cumulativeInterest = 0;

  for (let y = 1; y <= years; y += 1) {
    const yearStartBalance = balance;
    const yearStartContrib = contributed;

    // Simulate month-by-month for accurate compounding + monthly contributions
    for (let m = 1; m <= 12; m += 1) {
      balance += monthlyContribution;
      contributed += monthlyContribution;

      if (n === 12) {
        balance *= 1 + rate / 12;
      } else if (n === 4 && m % 3 === 0) {
        balance *= 1 + rate / 4;
      } else if (n === 1 && m === 12) {
        balance *= 1 + rate;
      }
    }

    const totalInterestAtYear = balance - contributed;
    const yearlyInterest = balance - yearStartBalance - (contributed - yearStartContrib);
    cumulativeInterest = totalInterestAtYear;

    schedule.push({
      year: y,
      balance,
      principalTotal: contributed,
      interestTotal: totalInterestAtYear,
      yearlyInterest,
    });
  }

  const effectiveYieldPct = (Math.pow(1 + rate / n, n) - 1) * 100;
  const roiPct = contributed > 0 ? (cumulativeInterest / contributed) * 100 : 0;

  return {
    finalBalance: balance,
    totalPrincipal: contributed,
    totalInterest: cumulativeInterest,
    effectiveYieldPct,
    roiPct,
    schedule,
  };
}

export function formatCurrency(amount: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatCompactCurrency(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (amount >= 10_000) {
    return `$${(amount / 1_000).toFixed(1)}k`;
  }
  return formatCurrency(amount, 0);
}
