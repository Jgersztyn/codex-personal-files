import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sourceRoot = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.argv[2] || path.join(sourceRoot, 'build'));
fs.mkdirSync(root, { recursive: true });
const assetsPath = path.join(sourceRoot, 'assets');
const assets = {
  screenshot: 'data:image/png;base64,' + fs.readFileSync(path.join(assetsPath, 'sample-map.png')).toString('base64'),
  logo: 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(assetsPath, 'mark.svg')).toString('base64')
};
const css = fs.readFileSync(path.join(sourceRoot, 'src/styles.css'), 'utf8');
const script = fs.readFileSync(path.join(sourceRoot, 'src/components.js'), 'utf8');
const variants = [
  ['panels', 'Panel workspace', 'Map-first comparison with an inspectable analysis rail.'],
  ['desk', 'Analysis desk', 'A balanced view of the call, the evidence, and the daily progression.'],
  ['verification', 'Verification board', 'Table-first review of forecast changes and pattern skill.']
];
for (const [id, title] of variants) {
  const html = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Early EC · ${title}</title><style>${css}</style></head><body data-variant="${id}"><div id="app"></div><script>const ASSETS=${JSON.stringify(assets)};\n${script}</script></body></html>`;
  fs.writeFileSync(path.join(root, `${id}.html`), html);
  console.log(`Built ${id}.html (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
}
const cards = variants.map(([id, title, description], i) => `<a class="concept" href="${id}.html"><div class="wire ${id}"><div class="wire-toolbar"></div><div class="wire-body"><i></i><i></i><i></i><i></i><i></i></div></div><div class="concept-copy"><span class="eyebrow">${['MAPS FIRST', 'BALANCED WORKSPACE', 'TABLES FIRST'][i]}</span><h2>${title}</h2><p>${description}</p><span class="open-label">Open mockup</span></div></a>`).join('');
fs.writeFileSync(path.join(root, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Early EC · Athena design studies</title><style>${css}</style></head><body class="gallery"><header class="gallery-header"><img src="${assets.logo}" alt="Climavision"><strong>Athena</strong><span>Design studies / Early EC</span><span class="badge">Local prototypes</span></header><main class="gallery-main"><span class="eyebrow">FORECASTING / EARLY EC</span><h1>One dataset. Three ways to work.</h1><p class="intro">Explore the early call, compare it with EPS, and review how it performed.<br>Three desktop compositions using Athena’s existing design language.</p><div class="concepts">${cards}</div><div class="gallery-notes"><section><h3>Try the interactions</h3><p>Select a five-day period, change GWHDD / PWCDD, switch between daily tables and charts, enlarge either map, collapse navigation, and toggle the light or dark theme.</p></section><section><h3>Designed for a single monitor</h3><p>Layouts fit a 1920 × 1080 desktop viewport, with headroom for browser chrome. Each mockup is a self-contained HTML file and works offline. Mobile layouts are a later step.</p></section><section><h3>Grounded in Athena</h3><p>Panel Views and ForecastMapGrid; Forecast Desk; Weighted Degree Days; Meteogram; comparison and forecast tables; AthenaSurface, StandardWidgetChrome, and segmented controls.</p></section></div><details class="design-notes"><summary>Data and implementation notes</summary><p>All numbers are transcribed from the two supplied screenshots. Signed changes, including the source’s rounded differences, are preserved. Missing EPS values remain unavailable. Maps show only the available Days 1–5 / 2 m temperature anomaly screenshot crop; other map states explicitly show unavailable data rather than reuse the wrong map. The screenshot ends mid-map, so a complete geographic extent is not available.</p><p>These are static HTML prototypes, not a running Blazor application. Athena’s source is the visual reference: its #0A6EBD blue, slate navigation, #F8FAFC workspace, 8 px panels, 4 px controls, dense tables, shared page selection, and fit-to-screen panel grids. Shared HTML rendering functions are in <code>src/components.js</code>; theme and layout tokens are in <code>src/styles.css</code>. Regenerate the standalone files with <code>node mockups/build.mjs</code> from the ticket folder.</p><p>Implementation candidates: shared period, run, and variable state; a degree-day summary widget; daily table / chart widget; verification widget; pattern-skill widget; and comparison-map tiles. The other team’s eventual data contract should supply the values and map URLs; no API schema has been assumed.</p></details></main></body></html>`);
