import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const sourceRoot = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.argv[2] || path.join(sourceRoot, 'build'));
const originals = ['index.html', 'panels.html', 'desk.html', 'verification.html'];
const hash = name => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, name))).digest('hex');
const hashes = originals.map(hash);
const assetsPath = path.join(sourceRoot, 'assets');
const wordmark = 'data:image/png;base64,' + fs.readFileSync(path.join(assetsPath, 'climavision-logo.png')).toString('base64');
const fontCss = [400, 500, 700].map(weight => `@font-face{font-family:Roboto;font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/ttf;base64,${fs.readFileSync(path.join(assetsPath, `roboto-${weight}.ttf`)).toString('base64')}) format('truetype');}`).join('\n');
const css = fontCss + '\n' + fs.readFileSync(path.join(sourceRoot, 'src/controls.css'), 'utf8');
let script = fs.readFileSync(path.join(sourceRoot, 'src/components.js'), 'utf8');
const navStart = script.indexOf('function nav() {');
const navEnd = script.indexOf('function workspace() {', navStart);
if (navStart < 0 || navEnd < 0) throw new Error('Shared navigation component not found');
script = script.slice(0, navStart) + fs.readFileSync(path.join(sourceRoot, 'src/navigation.js'), 'utf8') + '\n' + script.slice(navEnd);
const replaceOnce = (text, target, replacement) => {
  if (!text.includes(target)) throw new Error(`Example template target not found: ${target}`);
  return text.replace(target, replacement);
};
script = replaceOnce(script, '<nav class="concept-nav" aria-label="Mockup alternatives">${VARIANTS.map(([id,title])=>`<a href="${id}.html" class="${id===variant?\'active\':\'\'}"${id===variant?\' aria-current="page"\':\'\'}>${title}</a>`).join(\'\')}</nav>', '');
script = replaceOnce(script, '<span class="optional">${VARIANTS.find(([id])=>id===variant)[1]}</span>', '');
script = replaceOnce(script, '<span class="badge">Nov 18 · 00Z</span><button class="btn small" data-action="export">', '<span>Comparing against</span><span class="badge">Nov 18, 2026 · 00Z</span><button class="btn small" data-action="export">');
script = replaceOnce(script, '<button data-action="info" class="icon-btn" aria-label="Explain verification">${icon(\'info\')}</button>', '');
script = replaceOnce(script, '${icon(state.dark?\'sun\':\'moon\')}', '${icon(state.dark?\'moon\':\'sun\')}');
script = replaceOnce(script, 'aria-label="Switch to ${state.dark?\'light\':\'dark\'} theme"', 'data-current-theme="${state.dark?\'dark\':\'light\'}" aria-pressed="${state.dark}" aria-label="${state.dark?\'Dark\':\'Light\'} mode; switch to ${state.dark?\'light\':\'dark\'} theme"');

const examples = { panels: 'panel-workspace.html', desk: 'analysis-desk.html', verification: 'verification-board.html' };
for (const [name, filename] of Object.entries(examples)) {
  let html = fs.readFileSync(path.join(root, name + '.html'), 'utf8');
  html = html.replace('</style>', css + '\n</style>');
  const start = html.indexOf('<script>const ASSETS=');
  const end = html.lastIndexOf('</script>');
  const assetEnd = html.indexOf(';\n', start);
  const assets = JSON.parse(html.slice(start + '<script>const ASSETS='.length, assetEnd));
  assets.wordmark = wordmark;
  html = html.slice(0, start) + '<script>const ASSETS=' + JSON.stringify(assets) + ';\n' + script + html.slice(end);
  fs.writeFileSync(path.join(root, filename), html);
  console.log(`Created ${filename}`);
}
let gallery = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
gallery = gallery.replace('</style>', css + '\n</style>');
gallery = gallery.replace(/<img src="[^"]+" alt="Climavision"><strong>Athena<\/strong>/, `<img src="${wordmark}" alt="Climavision">`);
for (const [name, filename] of Object.entries(examples)) gallery = gallery.replaceAll(`href="${name}.html"`, `href="${filename}"`);
gallery = gallery.replace('Local prototypes</span>', 'Examples</span>');
gallery = gallery.replace('src/components.js</code>', 'src/components.js</code> and <code>src/navigation.js</code>');
gallery = gallery.replace('src/styles.css</code>', 'src/styles.css</code> and <code>src/controls.css</code>');
gallery = gallery.replace('node mockups/build.mjs</code>', 'node build-examples.mjs</code>');
fs.writeFileSync(path.join(root, 'examples.html'), gallery);
for (let i = 0; i < originals.length; i++) if (hash(originals[i]) !== hashes[i]) throw new Error(`Original modified: ${originals[i]}`);
console.log('Created examples.html; all base HTML files are unchanged.');
