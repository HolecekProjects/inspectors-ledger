import { defineConfig } from 'astro/config';
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

/** Po buildu vygeneruje dist/sw.js s precache seznamem všech souborů (offline režim). */
function serviceWorker() {
  let base = '/';
  return {
    name: 'inspectors-ledger-service-worker',
    hooks: {
      'astro:config:done': ({ config }) => { base = config.base.endsWith('/') ? config.base : config.base + '/'; },
      'astro:build:done': ({ dir }) => {
        const root = fileURLToPath(dir);
        const files = [];
        const walk = (d) => readdirSync(d).forEach((f) => {
          const p = join(d, f);
          if (statSync(p).isDirectory()) walk(p);
          else if (f !== 'sw.js') files.push(p);
        });
        walk(root);
        const hash = createHash('sha1');
        const urls = files.map((p) => {
          hash.update(readFileSync(p));
          const rel = relative(root, p).split('\\').join('/');
          return base + rel.replace(/(^|\/)index\.html$/, '$1');
        }).sort();
        const sw = readFileSync(new URL('./src/sw-template.js', import.meta.url), 'utf8')
          .replace('__VERSION__', hash.digest('hex').slice(0, 10))
          .replace('__URLS__', JSON.stringify(urls));
        writeFileSync(join(root, 'sw.js'), sw);
      },
    },
  };
}

export default defineConfig({
  trailingSlash: 'ignore',
  // čeština na /, angličtina na /en/ (Astro.currentLocale v komponentách)
  i18n: { defaultLocale: 'cs', locales: ['cs', 'en'], routing: { prefixDefaultLocale: false } },
  build: { format: 'directory', inlineStylesheets: 'always' },
  compressHTML: true,
  integrations: [serviceWorker()],
});
