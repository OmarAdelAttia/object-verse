import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

type Headers = Readonly<Record<string, string>>;

const INLINE_SCRIPT = /<script>(.*?)<\/script>/s;

/** The name of a file in `assets` contains a hash of its content, so the file never changes. */
const FOREVER: Headers = { 'Cache-Control': 'public, max-age=31536000, immutable' };

const sha256 = (text: string) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

/** Response headers that every host of this app should send. */
function securityHeaders(indexHtml: string): Headers {
  const inlineScript = INLINE_SCRIPT.exec(indexHtml)?.[1];
  if (!inlineScript) throw new Error('index.html has no inline script to allow');
  return {
    'Content-Security-Policy': [
      "default-src 'self'",
      // Only the script that applies the saved theme may be inline.
      `script-src 'self' ${sha256(inlineScript)}`,
      // An empty style element, and no other. Motion adds one while an object leaves the stage and
      // fills it through the CSSOM, which the policy does not restrict, so the others can move up.
      `style-src 'self' ${sha256('')}`,
      "img-src 'self' data:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };
}

/**
 * Sends the security headers from the preview server, so that the end-to-end tests run under them,
 * and writes them to `_headers`, a format that several static hosts read.
 */
export function responseHeadersPlugin(indexHtmlPath: string): Plugin {
  const headers = securityHeaders(readFileSync(indexHtmlPath, 'utf8'));
  return {
    name: 'objectverse:response-headers',
    config: () => ({ preview: { headers } }),
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: '_headers',
        source: [rule('/*', headers), rule('/assets/*', FOREVER), ''].join('\n'),
      });
    },
  };
}

const rule = (path: string, headers: Headers): string =>
  [path, ...Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`)].join('\n');
