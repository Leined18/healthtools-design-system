// Comprueba que las parejas de color de tokens.css cumplen WCAG 2.2 AA.
// Todas las parejas son de texto normal: 4,5:1 (el caso más exigente).
// Uso: node scripts/check-contrast.mjs  (sale con código 1 si alguna pareja no llega)
import { readdirSync, readFileSync } from 'node:fs';

// Cada tema (css/themes/*.css) sobrescribe valores de tokens.css: se comprueban todos.
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const parse = (css) =>
  Object.fromEntries(
    [...css.matchAll(/(--ht-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
  );
const base = parse(read('../css/tokens.css'));
const themes = [['tokens.css (claro)', base]];
for (const file of readdirSync(new URL('../css/themes/', import.meta.url)).filter((f) => f.endsWith('.css'))) {
  themes.push([`themes/${file}`, { ...base, ...parse(read(`../css/themes/${file}`)) }]);
}
let vars = base;

export function resolve(name, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Referencia circular en ${name}`);
  const value = vars[name];
  if (!value) throw new Error(`No existe el token ${name}`);
  const ref = value.match(/^var\((--ht-[\w-]+)\)$/);
  return ref ? resolve(ref[1], new Set([...seen, name])) : value;
}

function luminance(hex) {
  const n = hex.replace('#', '');
  const full = n.length === 3 ? [...n].map((c) => c + c).join('') : n;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const TEXT = 4.5;
const pairs = [
  ['text', 'bg', TEXT],
  ['text', 'surface', TEXT],
  ['text', 'surface-muted', TEXT],
  ['text-muted', 'bg', TEXT],
  ['text-muted', 'surface', TEXT],
  ['text-muted', 'surface-muted', TEXT],
  ['text-on-primary', 'primary', TEXT],
  ['text-on-primary', 'primary-strong', TEXT],
  ['text-on-primary', 'brand-deep', TEXT],
  ['text-on-primary', 'danger', TEXT],
  ['primary', 'surface', TEXT],
  ['primary', 'bg', TEXT],
  ['primary-strong', 'primary-soft', TEXT],
  ['text', 'primary-soft', TEXT],
  ['text-muted', 'primary-soft', TEXT],
  ['text-on-accent', 'accent', TEXT],
  ['text-on-accent', 'accent-strong', TEXT],
  ['danger', 'surface', TEXT],
  ['danger', 'danger-soft', TEXT],
  ['warning', 'warning-soft', TEXT],
  ['success', 'success-soft', TEXT],
];

let failed = 0;
for (const [label, themeVars] of themes) {
  vars = themeVars;
  console.log(`\n${label}`);
  for (const [fg, bg, min] of pairs) {
    const ratio = contrast(resolve(`--ht-color-${fg}`), resolve(`--ht-color-${bg}`));
    const ok = ratio >= min;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FALLA'} ${fg} sobre ${bg}: ${ratio.toFixed(2)}:1 (mínimo ${min}:1)`);
  }
}
if (failed) {
  console.error(`\n${failed} pareja(s) no cumplen WCAG 2.2 AA.`);
  process.exit(1);
}
