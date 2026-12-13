import type { CodeExplanation, Language } from '../types/content';

export type { CodeExplanation };

// ── Language detection ──────────────────────────────────────────────

const JS_MARKERS = [
  /\b(let|const|var)\s+\w+/,
  /\bfunction\s+\w+/,
  /=>/,
  /console\.\w+/,
  /document\.\w+/,
  /===|!==|typeof /,
  /\bwindow\b/,
  /\bnew\s+(Array|Object|Map|Set|Promise)\b/,
];

const PY_MARKERS = [
  /\bdef\s+\w+\s*\(/,
  /\bprint\s*\(/,
  /\bimport\s+\w+/,
  /\bfrom\s+\w+\s+import\b/,
  /\bclass\s+\w+.*:/,
  /\belif\b/,
  /:\s*$/m,
  /\bself\b/,
  /\bTrue\b|\bFalse\b|\bNone\b/,
];

function detectLanguage(code: string): string {
  let jsScore = 0;
  let pyScore = 0;
  for (const re of JS_MARKERS) if (re.test(code)) jsScore++;
  for (const re of PY_MARKERS) if (re.test(code)) pyScore++;
  if (jsScore === 0 && pyScore === 0) return 'Unknown';
  return pyScore > jsScore ? 'Python' : 'JavaScript';
}

// ── Concept detection ───────────────────────────────────────────────

interface ConceptRule {
  id: string;
  label: Record<Language, string>;
  pattern: RegExp;
}

const CONCEPT_RULES: ConceptRule[] = [
  { id: 'variables',           label: { en: 'variables',           es: 'variables' },                    pattern: /\b(let|const|var)\s+\w+|^\s*\w+\s*=/m },
  { id: 'functions',           label: { en: 'functions',           es: 'funciones' },                    pattern: /\bfunction\s+\w+|\bdef\s+\w+/ },
  { id: 'arrow-functions',     label: { en: 'arrow functions',     es: 'funciones flecha' },             pattern: /=>/ },
  { id: 'conditionals',        label: { en: 'conditionals',        es: 'condicionales' },                pattern: /\bif\s*[\s(]|\belif\b|\belse\b/ },
  { id: 'for-loops',           label: { en: 'for loops',           es: 'bucles for' },                   pattern: /\bfor\s*[\s(]/ },
  { id: 'while-loops',         label: { en: 'while loops',         es: 'bucles while' },                 pattern: /\bwhile\s*[\s(]/ },
  { id: 'arrays',              label: { en: 'arrays / lists',      es: 'arreglos / listas' },            pattern: /\[.*,.*\]|\.(push|pop|shift|map|filter|forEach|find|reduce)\s*\(|\.append\s*\(/ },
  { id: 'objects',             label: { en: 'objects / dicts',     es: 'objetos / diccionarios' },       pattern: /\{[^}]*:\s*[^}]+\}/ },
  { id: 'console-output',      label: { en: 'console output',      es: 'salida en consola' },            pattern: /console\.(log|warn|error|info)\s*\(/ },
  { id: 'print-output',        label: { en: 'print output',        es: 'salida con print' },             pattern: /\bprint\s*\(/ },
  { id: 'string-templates',    label: { en: 'string templates',    es: 'plantillas de texto' },          pattern: /`[^`]*\$\{|f"[^"]*\{|f'[^']*\{/ },
  { id: 'classes',             label: { en: 'classes',             es: 'clases' },                       pattern: /\bclass\s+\w+/ },
  { id: 'imports',             label: { en: 'imports',             es: 'importaciones' },                pattern: /\bimport\s+|\bfrom\s+\w+\s+import\b|\brequire\s*\(/ },
  { id: 'return',              label: { en: 'return statements',   es: 'sentencias return' },            pattern: /\breturn\s/ },
  { id: 'error-handling',      label: { en: 'error handling',      es: 'manejo de errores' },            pattern: /\btry\s*[{:]|\bcatch\s*\(|\bexcept\s/ },
  { id: 'list-comprehensions', label: { en: 'list comprehensions', es: 'comprensiones de listas' },      pattern: /\[\s*\w+.*\bfor\s+\w+\s+in\b.*\]/ },
  { id: 'dom',                 label: { en: 'DOM manipulation',    es: 'manipulación del DOM' },         pattern: /document\.(getElementById|querySelector|createElement)/ },
  { id: 'array-methods',       label: { en: 'array methods',       es: 'métodos de arreglos' },          pattern: /\.(map|filter|reduce|forEach|find|some|every)\s*\(/ },
  { id: 'spread-rest',         label: { en: 'spread / rest',       es: 'spread / rest' },                pattern: /\.{3}\w+/ },
  { id: 'destructuring',       label: { en: 'destructuring',       es: 'desestructuración' },            pattern: /(?:const|let|var)\s*[[{]/ },
];

function detectConcepts(code: string): ConceptRule[] {
  return CONCEPT_RULES.filter((rule) => rule.pattern.test(code));
}

// ── Line-by-line explanation ────────────────────────────────────────

/** Picks the English or Spanish text for the current language. */
function t(lang: Language, en: string, es: string): string {
  return lang === 'es' ? es : en;
}

interface LinePattern {
  pattern: RegExp;
  explain: (match: RegExpMatchArray, lang: Language) => string;
}

const LINE_PATTERNS: LinePattern[] = [
  // Arrow function. Checked before plain variables so it is not described as a value.
  {
    pattern: /^\s*(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?(?:\(([^)]*)\)|(\w+))\s*=>/,
    explain: (m, lang) => {
      const params = (m[2] ?? m[3] ?? '').trim();
      return t(lang,
        `Defines an arrow function named "${m[1]}"${params ? ` with parameters: ${params}` : ''}.`,
        `Define una función flecha llamada "${m[1]}"${params ? ` con los parámetros: ${params}` : ''}.`);
    },
  },
  // Variable declarations (JS)
  {
    pattern: /^\s*(let|const|var)\s+(\w+)\s*=\s*(.+?)\s*;?\s*$/,
    explain: (m, lang) => t(lang,
      `Declares a ${m[1] === 'const' ? 'constant' : 'variable'} "${m[2]}" and assigns it the value ${m[3].trim()}.`,
      `Declara una ${m[1] === 'const' ? 'constante' : 'variable'} "${m[2]}" y le asigna el valor ${m[3].trim()}.`),
  },
  // Python assignment
  {
    pattern: /^\s*(\w+)\s*=\s*(.+?)\s*$/,
    explain: (m, lang) => t(lang,
      `Assigns the value ${m[2].trim()} to the variable "${m[1]}".`,
      `Asigna el valor ${m[2].trim()} a la variable "${m[1]}".`),
  },
  // Function declaration (JS)
  {
    pattern: /^\s*function\s+(\w+)\s*\(([^)]*)\)\s*\{?\s*$/,
    explain: (m, lang) => t(lang,
      `Defines a function named "${m[1]}"${m[2].trim() ? ` that takes parameters: ${m[2].trim()}` : ' with no parameters'}.`,
      `Define una función llamada "${m[1]}"${m[2].trim() ? ` que recibe los parámetros: ${m[2].trim()}` : ' sin parámetros'}.`),
  },
  // Python def
  {
    pattern: /^\s*def\s+(\w+)\s*\(([^)]*)\)\s*:/,
    explain: (m, lang) => t(lang,
      `Defines a function named "${m[1]}"${m[2].trim() ? ` that takes parameters: ${m[2].trim()}` : ' with no parameters'}.`,
      `Define una función llamada "${m[1]}"${m[2].trim() ? ` que recibe los parámetros: ${m[2].trim()}` : ' sin parámetros'}.`),
  },
  // Python class
  {
    pattern: /^\s*class\s+(\w+)(?:\(([^)]*)\))?\s*:/,
    explain: (m, lang) => t(lang,
      `Defines a class named "${m[1]}"${m[2] ? ` that inherits from ${m[2]}` : ''}.`,
      `Define una clase llamada "${m[1]}"${m[2] ? ` que hereda de ${m[2]}` : ''}.`),
  },
  // JS class
  {
    pattern: /^\s*class\s+(\w+)(?:\s+extends\s+(\w+))?\s*\{?\s*$/,
    explain: (m, lang) => t(lang,
      `Defines a class named "${m[1]}"${m[2] ? ` that extends ${m[2]}` : ''}.`,
      `Define una clase llamada "${m[1]}"${m[2] ? ` que extiende ${m[2]}` : ''}.`),
  },
  // console.log
  {
    pattern: /^\s*console\.(log|warn|error|info)\s*\((.+)\)\s*;?\s*$/,
    explain: (m, lang) => t(lang,
      `Outputs ${m[2].trim()} to the console${m[1] !== 'log' ? ` as a ${m[1]} message` : ''}.`,
      `Muestra ${m[2].trim()} en la consola${m[1] !== 'log' ? ` como mensaje de tipo ${m[1]}` : ''}.`),
  },
  // print
  {
    pattern: /^\s*print\s*\((.+)\)\s*$/,
    explain: (m, lang) => t(lang,
      `Prints ${m[1].trim()} to the output.`,
      `Imprime ${m[1].trim()} en la salida.`),
  },
  // return
  {
    pattern: /^\s*return\s+(.+?)\s*;?\s*$/,
    explain: (m, lang) => t(lang,
      `Returns the value ${m[1].trim()} from the function.`,
      `Devuelve el valor ${m[1].trim()} desde la función.`),
  },
  // if (JS)
  {
    pattern: /^\s*if\s*\((.+)\)\s*\{?\s*$/,
    explain: (m, lang) => t(lang,
      `Checks if the condition ${m[1].trim()} is true.`,
      `Revisa si la condición ${m[1].trim()} es verdadera.`),
  },
  // if (Python)
  {
    pattern: /^\s*if\s+(.+)\s*:\s*$/,
    explain: (m, lang) => t(lang,
      `Checks if the condition ${m[1].trim()} is true.`,
      `Revisa si la condición ${m[1].trim()} es verdadera.`),
  },
  // else if / elif
  {
    pattern: /^\s*(?:}\s*)?else\s+if\s*\((.+)\)\s*\{?\s*$|^\s*elif\s+(.+)\s*:\s*$/,
    explain: (m, lang) => t(lang,
      `Otherwise, checks if ${(m[1] || m[2]).trim()} is true.`,
      `Si no, revisa si ${(m[1] || m[2]).trim()} es verdadera.`),
  },
  // else
  {
    pattern: /^\s*(?:}\s*)?else\s*[:{]?\s*$/,
    explain: (_m, lang) => t(lang,
      `Runs this block if none of the previous conditions were true.`,
      `Ejecuta este bloque si ninguna de las condiciones anteriores fue verdadera.`),
  },
  // for...of / for...in (JS). Checked before the general for loop.
  {
    pattern: /^\s*for\s*\(\s*(?:let|const|var)\s+(\w+)\s+(of|in)\s+(.+?)\s*\)\s*\{?\s*$/,
    explain: (m, lang) => t(lang,
      `Loops through each item "${m[1]}" ${m[2]} ${m[3].trim()}.`,
      `Recorre cada ${m[2] === 'of' ? 'elemento' : 'clave'} "${m[1]}" de ${m[3].trim()}.`),
  },
  // for (JS)
  {
    pattern: /^\s*for\s*\((.+)\)\s*\{?\s*$/,
    explain: (m, lang) => t(lang,
      `Starts a for loop with: ${m[1].trim()}.`,
      `Empieza un bucle for con: ${m[1].trim()}.`),
  },
  // for (Python)
  {
    pattern: /^\s*for\s+(\w+)\s+in\s+(.+)\s*:\s*$/,
    explain: (m, lang) => t(lang,
      `Loops through each "${m[1]}" in ${m[2].trim()}.`,
      `Recorre cada "${m[1]}" en ${m[2].trim()}.`),
  },
  // while (JS)
  {
    pattern: /^\s*while\s*\((.+)\)\s*\{?\s*$/,
    explain: (m, lang) => t(lang,
      `Repeats the following block while ${m[1].trim()} is true.`,
      `Repite el siguiente bloque mientras ${m[1].trim()} sea verdadera.`),
  },
  // while (Python)
  {
    pattern: /^\s*while\s+(.+)\s*:\s*$/,
    explain: (m, lang) => t(lang,
      `Repeats the following block while ${m[1].trim()} is true.`,
      `Repite el siguiente bloque mientras ${m[1].trim()} sea verdadera.`),
  },
  // import (JS)
  {
    pattern: /^\s*import\s+(.+)/,
    explain: (m, lang) => t(lang,
      `Imports ${m[1].replace(/;?\s*$/, '').trim()}.`,
      `Importa ${m[1].replace(/;?\s*$/, '').trim()}.`),
  },
  // import (Python)
  {
    pattern: /^\s*from\s+(\w+)\s+import\s+(.+)\s*$/,
    explain: (m, lang) => t(lang,
      `Imports ${m[2].trim()} from the ${m[1]} module.`,
      `Importa ${m[2].trim()} desde el módulo ${m[1]}.`),
  },
  // try/catch
  {
    pattern: /^\s*try\s*[:{]\s*$/,
    explain: (_m, lang) => t(lang,
      `Begins a try block - the code inside will be tested for errors.`,
      `Empieza un bloque try. El código de adentro se revisa por si hay errores.`),
  },
  {
    pattern: /^\s*(?:}\s*)?catch\s*\((\w+)\)\s*\{?\s*$/,
    explain: (m, lang) => t(lang,
      `Catches any error (stored in "${m[1]}") thrown by the try block.`,
      `Atrapa cualquier error (guardado en "${m[1]}") que lance el bloque try.`),
  },
  {
    pattern: /^\s*except\s*(?:(\w+))?.*:\s*$/,
    explain: (m, lang) => t(lang,
      `Catches${m[1] ? ` ${m[1]}` : ''} errors from the try block.`,
      `Atrapa los errores${m[1] ? ` de tipo ${m[1]}` : ''} del bloque try.`),
  },
  // closing brace
  {
    pattern: /^\s*\}\s*;?\s*$/,
    explain: (_m, lang) => t(lang, `End of code block.`, `Fin del bloque de código.`),
  },
];

function explainLine(line: string, lang: Language): string {
  const trimmed = line.trim();

  if (!trimmed) return '';
  if (/^\s*(\/\/|#)\s*/.test(trimmed)) {
    const comment = trimmed.replace(/^\s*(\/\/|#)\s*/, '').trim();
    return t(lang, `This is a comment: ${comment}`, `Este es un comentario: ${comment}`);
  }
  if (/^\s*\/\*/.test(trimmed)) return t(lang, 'Start of a multi-line comment.', 'Inicio de un comentario de varias líneas.');
  if (/^\s*\*\//.test(trimmed)) return t(lang, 'End of a multi-line comment.', 'Fin de un comentario de varias líneas.');

  for (const lp of LINE_PATTERNS) {
    const match = line.match(lp.pattern);
    if (match) return lp.explain(match, lang);
  }

  return t(lang, `Executes: ${trimmed}`, `Ejecuta: ${trimmed}`);
}

// ── Summary generation ──────────────────────────────────────────────

function generateSummary(
  concepts: ConceptRule[],
  codeLanguage: string,
  lineCount: number,
  lang: Language,
): string {
  const ids = concepts.map((c) => c.id);
  const labels = concepts.map((c) => c.label[lang]);
  const plural = lineCount !== 1;
  const spanishSnippet = codeLanguage === 'Desconocido' ? 'código' : codeLanguage;

  let first = t(lang,
    `This is a ${codeLanguage} snippet with ${lineCount} line${plural ? 's' : ''}`,
    `Este es un fragmento de ${spanishSnippet} con ${lineCount} línea${plural ? 's' : ''}`);

  if (labels.length > 0) {
    const listed = labels.length <= 3
      ? labels.join(t(lang, ' and ', ' y '))
      : labels.slice(0, 3).join(', ') + t(lang, ', and more', ' y más');
    first += t(lang, ` that uses ${listed}.`, ` que usa ${listed}.`);
  } else {
    first += '.';
  }

  const parts = [first];
  if (ids.includes('functions') || ids.includes('arrow-functions')) {
    parts.push(t(lang, 'It defines reusable function(s).', 'Define funciones que se pueden reutilizar.'));
  }
  if (ids.includes('for-loops') || ids.includes('while-loops')) {
    parts.push(t(lang, 'It includes loop(s) for repetition.', 'Incluye bucles para repetir código.'));
  }
  if (ids.includes('conditionals')) {
    parts.push(t(lang, 'It makes decisions using conditional logic.', 'Toma decisiones con lógica condicional.'));
  }
  if (ids.includes('classes')) {
    parts.push(t(lang, 'It defines a class for object-oriented programming.', 'Define una clase para programación orientada a objetos.'));
  }

  return parts.join(' ');
}

// ── Main export ─────────────────────────────────────────────────────

/** Explains a code snippet. `lang` is the language of the explanation text. */
export function explainCode(code: string, lang: Language = 'en'): CodeExplanation {
  const unknown = t(lang, 'Unknown', 'Desconocido');

  if (!code || !code.trim()) {
    return {
      language: unknown,
      summary: t(lang,
        'No code provided. Paste a code snippet to get an explanation.',
        'No hay código. Pega un fragmento de código para recibir una explicación.'),
      concepts: [],
      lines: [],
    };
  }

  const detected = detectLanguage(code);
  const codeLanguage = detected === 'Unknown' ? unknown : detected;
  const concepts = detectConcepts(code);
  const rawLines = code.split('\n');

  const lines = rawLines.map((rawLine) => ({
    line: rawLine,
    explanation: explainLine(rawLine, lang),
  }));

  const nonEmptyCount = rawLines.filter(l => l.trim()).length;
  const summary = generateSummary(concepts, codeLanguage, nonEmptyCount, lang);

  return { language: codeLanguage, summary, concepts: concepts.map((c) => c.label[lang]), lines };
}
