import { describe, expect, it } from 'vitest';
import { explainError } from './explainError';

// Real error messages students paste, and the explanation each should find.
const REAL_ERRORS: [message: string, expectedId: string][] = [
  ["ReferenceError: total is not defined", 'js-not-defined'],
  ['TypeError: user.getName is not a function', 'js-not-a-function'],
  ["TypeError: Cannot read properties of undefined (reading 'name')", 'js-cannot-read-properties'],
  ["SyntaxError: Unexpected token '}'", 'js-unexpected-token'],
  ['SyntaxError: Unexpected end of input', 'js-unexpected-end'],
  ['RangeError: Maximum call stack size exceeded', 'js-max-call-stack'],
  ['IndentationError: expected an indented block', 'py-indentation-error'],
  ["NameError: name 'total' is not defined", 'py-name-error'],
  ['IndexError: list index out of range', 'py-index-error'],
  ['SyntaxError: invalid syntax', 'py-syntax-error'],
  ['TypeError: can only concatenate str (not "int") to str', 'py-type-error'],
  ["ValueError: invalid literal for int() with base 10: 'abc'", 'py-value-error'],
  ["KeyError: 'age'", 'py-key-error'],
  ["AttributeError: 'list' object has no attribute 'push'", 'py-attribute-error'],
  ["ModuleNotFoundError: No module named 'requests'", 'py-import-error'],
  ['ZeroDivisionError: division by zero', 'py-zero-division'],
  ["FileNotFoundError: [Errno 2] No such file or directory: 'data.txt'", 'py-file-not-found'],
  ['RecursionError: maximum recursion depth exceeded', 'py-recursion-error'],
];

describe('explainError', () => {
  for (const language of ['en', 'es'] as const) {
    it.each(REAL_ERRORS)(`[${language}] "%s" finds %s`, (message, expectedId) => {
      expect(explainError(message, language)?.id).toBe(expectedId);
    });
  }

  it('returns null for text that is not an error', () => {
    expect(explainError('hello there')).toBeNull();
    expect(explainError('   ')).toBeNull();
  });
});
