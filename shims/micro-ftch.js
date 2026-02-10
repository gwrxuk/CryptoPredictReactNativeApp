/**
 * React Native shim for micro-ftch - uses Fetch API instead of Node http/https.
 * The original package detects process.versions.node (present in RN) and tries
 * to use Node's http module, which doesn't exist in RN.
 */
'use strict';

const DEFAULT_OPT = Object.freeze({
  redirect: true,
  expectStatusCode: 200,
  headers: {},
  full: false,
  keepAlive: true,
  cors: false,
  referrer: false,
  sslAllowSelfSigned: false,
  _redirectCount: 0,
});

class InvalidCertError extends Error {
  constructor(msg, fingerprint256) {
    super(msg);
    this.fingerprint256 = fingerprint256;
  }
}

class InvalidStatusCodeError extends Error {
  constructor(statusCode) {
    super(`Request Failed. Status Code: ${statusCode}`);
    this.statusCode = statusCode;
  }
}

function detectType(b, type) {
  if (!type || type === 'text' || type === 'json') {
    try {
      const text = new TextDecoder('utf8', { fatal: true }).decode(b);
      if (type === 'text') return text;
      try {
        return JSON.parse(text);
      } catch (err) {
        if (type === 'json') throw err;
        return text;
      }
    } catch (err) {
      if (type === 'text' || type === 'json') throw err;
    }
  }
  return b;
}

const SAFE_HEADERS = new Set(
  ['Accept', 'Accept-Language', 'Content-Language', 'Content-Type'].map((i) =>
    i.toLowerCase()
  )
);
const FORBIDDEN_HEADERS = new Set(
  [
    'Accept-Charset',
    'Accept-Encoding',
    'Access-Control-Request-Headers',
    'Access-Control-Request-Method',
    'Connection',
    'Content-Length',
    'Cookie',
    'Cookie2',
    'Date',
    'DNT',
    'Expect',
    'Host',
    'Keep-Alive',
    'Origin',
    'Referer',
    'TE',
    'Trailer',
    'Transfer-Encoding',
    'Upgrade',
    'Via',
  ].map((i) => i.toLowerCase())
);

async function fetchUrl(url, _options) {
  const options = { ...DEFAULT_OPT, ..._options };
  const headers = new Headers();
  if (options.type === 'json') headers.set('Content-Type', 'application/json');
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    parsed = new URL(url, 'https://localhost/');
  }
  if (parsed.username) {
    const auth = btoa(`${parsed.username}:${parsed.password}`);
    headers.set('Authorization', `Basic ${auth}`);
    parsed.username = '';
    parsed.password = '';
  }
  url = String(parsed);
  for (const k in options.headers) {
    const name = k.toLowerCase();
    if (SAFE_HEADERS.has(name) || (options.cors && !FORBIDDEN_HEADERS.has(name))) {
      headers.set(k, options.headers[k]);
    }
  }
  const opts = { headers, redirect: options.redirect ? 'follow' : 'manual' };
  if (!options.referrer) opts.referrerPolicy = 'no-referrer';
  if (options.cors) opts.mode = 'cors';
  if (options.data) {
    if (!options.method) opts.method = 'POST';
    opts.body =
      options.type === 'json' ? JSON.stringify(options.data) : options.data;
  }
  const res = await fetch(url, opts);
  if (options.expectStatusCode && res.status !== options.expectStatusCode) {
    throw new InvalidStatusCodeError(res.status);
  }
  const body = detectType(new Uint8Array(await res.arrayBuffer()), options.type);
  if (options.full) {
    return { headers: Object.fromEntries(res.headers.entries()), status: res.status, body };
  }
  return body;
}

module.exports = fetchUrl;
module.exports.InvalidCertError = InvalidCertError;
module.exports.InvalidStatusCodeError = InvalidStatusCodeError;
module.exports.default = fetchUrl;
