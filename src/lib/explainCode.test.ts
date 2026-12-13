import { describe, expect, it } from 'vitest';
import { explainCode } from './explainCode';

const explanationOf = (line: string, lang: 'en' | 'es' = 'en') =>
  explainCode(line, lang).lines[0].explanation;

describe('explainCode', () => {
  it('describes arrow functions as functions', () => {
    expect(explanationOf('const square = (n) => n * n;')).toBe(
      'Defines an arrow function named "square" with parameters: n.',
    );
    expect(explanationOf('const double = x => x * 2;')).toBe(
      'Defines an arrow function named "double" with parameters: x.',
    );
    expect(explanationOf('const square = (n) => n * n;', 'es')).toBe(
      'Define una función flecha llamada "square" con los parámetros: n.',
    );
  });

  it('still describes a value that uses an arrow function as a variable', () => {
    expect(explanationOf('const total = nums.reduce((a, b) => a + b, 0);')).toBe(
      'Declares a constant "total" and assigns it the value nums.reduce((a, b) => a + b, 0).',
    );
  });

  it('describes for...of and for...in loops', () => {
    expect(explanationOf('for (const fruit of fruits) {')).toBe(
      'Loops through each item "fruit" of fruits.',
    );
    expect(explanationOf('for (const key in person) {', 'es')).toBe(
      'Recorre cada clave "key" de person.',
    );
    expect(explanationOf('for (let i = 0; i < 3; i++) {')).toBe(
      'Starts a for loop with: let i = 0; i < 3; i++.',
    );
  });

  it('detects the code language and writes the summary in the chosen language', () => {
    const python = 'def greet(name):\n    print(name)';
    expect(explainCode(python).language).toBe('Python');
    expect(explainCode(python, 'es').summary).toMatch(/^Este es un fragmento de Python con 2 líneas/);
    expect(explainCode('hello world', 'es').summary).toBe('Este es un fragmento de código con 1 línea.');
  });
});
