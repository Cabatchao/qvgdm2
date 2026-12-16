import React from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { build } from 'esbuild';
import { mkdir, readFile, readdir, writeFile, cp } from 'node:fs/promises';
import path from 'node:path';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import ZioHome from '../components/zio/ZioHome';
import { zioCopy } from '../data/zioCopy';

// Interactive consultation export, permanently closed to application submissions.
// No server config, lead handler or live applicant data enters this export.
async function main() {
const output = process.argv[2];
if (!output || !path.isAbsolute(output)) throw new Error('An absolute, empty export directory is required.');
await mkdir(output, { recursive: true });
if ((await readdir(output)).length) throw new Error('Export directory must be empty.');
await mkdir(path.join(output, 'assets'));
const cssFiles = ['app/globals.css', 'app/motion.css', 'components/zio/fonts.css', 'components/zio/approved.css', 'components/zio/integration.css'];
const css = await Promise.all(cssFiles.map(file => readFile(file, 'utf8')));
const processed = await postcss([tailwindcss, autoprefixer]).process(css.join('\n'), { from: 'app/globals.css' });
await writeFile(path.join(output, 'assets/zio.css'), processed.css);
await build({
  stdin: { contents: "import React from 'react';import{hydrateRoot}from'react-dom/client';import ZioHome from './components/zio/ZioHome';hydrateRoot(document.getElementById('zio-root'),React.createElement(ZioHome,{available:false}));", resolveDir: process.cwd(), sourcefile: 'zio-consultation.tsx', loader: 'tsx' },
  outfile: path.join(output, 'assets/zio.js'), bundle: true, minify: true, platform: 'browser', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }, tsconfig: 'tsconfig.json',
});
const html = renderToString(<ZioHome available={false} />);
const metadata = renderToStaticMarkup(<><title>{zioCopy.title}</title><meta name="description" content={zioCopy.description} /></>);
const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'";
await writeFile(path.join(output, 'index.html'), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#f8f5ed"><meta http-equiv="Content-Security-Policy" content="${policy}">${metadata}<link rel="stylesheet" href="/assets/zio.css"><script src="/assets/zio.js" defer></script></head><body><div id="zio-root">${html}</div></body></html>`);
await cp('public/zio', path.join(output, 'zio'), { recursive: true });
await cp('public/images/zio-network-map.svg', path.join(output, 'zio-network-map.svg'));
await mkdir(path.join(output, 'images'));
await cp('public/images/zio-network-map.svg', path.join(output, 'images/zio-network-map.svg'));
await writeFile(path.join(output, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log(JSON.stringify({ output, intake: false, interactive: true, source: 'components/zio/ZioHome.tsx', legalPages: 'Retain the existing closed-intake legal pages in the destination Site.' }));

}
main().catch(error => { console.error(error); process.exitCode = 1; });

