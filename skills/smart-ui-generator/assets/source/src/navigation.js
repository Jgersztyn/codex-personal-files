function navigationIcon(name) {
  const paths = {
    insights: '<path d="m3 17 5-5 4 3 7-8M16 7h3v3M5 4v4M3 6h4M14 2v4M12 4h4"/>',
    panels: '<path d="M3 5h18v14H3zM3 10h18M10 5v14"/>',
    layers: '<path d="m12 3 10 5-10 5L2 8l10-5m-9 9 9 5 9-5M3 17l9 5 9-5"/>',
    dashboard: '<path fill="currentColor" stroke="none" d="M3 3h8v8H3zm10 0h8v5h-8zm0 7h8v11h-8zM3 13h8v8H3z"/>',
    cloud: '<path fill="currentColor" stroke="none" d="M6 19a5 5 0 0 1-.7-10 6.8 6.8 0 0 1 13-1A5.5 5.5 0 0 1 18.5 19Z"/>',
    storm: '<path fill="currentColor" stroke="none" d="M6 14a4 4 0 0 1-.4-8 5.7 5.7 0 0 1 10.9-1 4.5 4.5 0 0 1 .5 9Z"/><path d="m7 17-2 3h3l-2 3m8-6-2 3h3l-2 3"/>',
    line: '<path d="m3 18 6-6 4 3 8-9"/>',
    table: '<path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/>',
    thermometer: '<path d="M10 15V5a2 2 0 0 1 4 0v10a4 4 0 1 1-4 0Z"/><path fill="currentColor" stroke="none" d="M11 9h2v9h-2zm4 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>',
    trend: '<path d="m3 18 6-6 4 3 8-9m-5 0h5v5"/>'
  };
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}

function nav() {
  const entry = (symbol, label, active = false) => `<div class="nav-item${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''} title="${label}">${navigationIcon(symbol)}<span class="nav-label">${label}</span></div>`;
  const section = (title, items) => `<div class="nav-section">${title}</div>${items.map(([symbol, label, active]) => entry(symbol, label, active)).join('')}`;
  return `<aside class="nav" aria-label="Athena navigation reference">
    <a href="examples.html" class="brand" aria-label="Climavision — open mockup gallery">
      <img class="brand-full" src="${ASSETS.wordmark}" alt="Climavision">
      <img class="brand-mark" src="${ASSETS.logo}" alt="Climavision">
    </a>
    <div class="nav-content">
      ${section('Forecasting', [['insights', 'Forecast Desk'], ['panels', 'Panel Views'], ['layers', 'Early EC', true]])}
      ${section('General', [['dashboard', 'Evaluations Dashboard'], ['cloud', 'NWP Forecasting'], ['storm', 'ImpactZone'], ['line', 'Climatology Line Chart'], ['table', 'Comparison Heatmap']])}
      ${section('Energy', [['thermometer', 'Weighted Degree Days'], ['thermometer', 'Meteogram'], ['trend', 'Forecast Trend Table'], ['table', 'Forecast Table']])}
    </div>
    <div class="nav-footer"><a href="examples.html" class="nav-item">${icon('back')}<span class="nav-label">All mockups</span></a></div>
  </aside>`;
}
