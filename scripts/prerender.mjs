// Runs after `vite build`. Renders the page to HTML and writes it into dist/index.html, so
// crawlers that don't run JavaScript can read the content. main.tsx then hydrates it.
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const file = new URL('../dist/index.html', import.meta.url);
const placeholder = '<div id="root"></div>';

const vite = await createServer({
  mode: 'production',
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});

try {
  const { render } = await vite.ssrLoadModule('/entry-server.tsx');
  const app = render();
  const html = await readFile(file, 'utf8');

  if (!html.includes(placeholder)) throw new Error(`${placeholder} not found in dist/index.html`);
  if (!app.includes('<h1')) throw new Error('Rendered page has no <h1>');

  await writeFile(file, html.replace(placeholder, () => `<div id="root">${app}</div>`));
  console.log(`Prerendered dist/index.html (${app.length} characters)`);
} finally {
  await vite.close();
}
