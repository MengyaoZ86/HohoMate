import type { Tool } from './Tool.js';

export class Calculator implements Tool<string, string> {
  name = 'Calculator';

  execute(input: string) {
    if (!/^[\d\s+\-*/().%]+$/.test(input)) return 'Calculator only accepts arithmetic expressions.';
    try {
      const result = Function(`"use strict"; return (${input})`)();
      return String(result);
    } catch {
      return 'Invalid expression.';
    }
  }
}
