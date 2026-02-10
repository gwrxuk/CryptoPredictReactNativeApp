/**
 * Must load first - polyfills for Node.js globals used by crypto-browserify, rc, etc.
 * Import this before any other imports in index.ts.
 */
const g =
  typeof globalThis !== 'undefined'
    ? globalThis
    : typeof global !== 'undefined'
      ? global
      : typeof window !== 'undefined'
        ? window
        : {};

if (typeof (g as any).process === 'undefined') {
  (g as any).process = { argv: [], env: {}, versions: { node: '0' } };
} else {
  const p = (g as any).process;
  if (!Array.isArray(p.argv)) {
    p.argv = [];
  }
}
