const VARIANTS = [ ['panels','Panel workspace'], ['desk','Analysis desk'], ['verification','Verification board'] ];
const variant = document.body.dataset.variant;
const periods = [
  {label:'Days 1–5',range:'Nov 18–22',dates:'2026-11-18 to 2026-11-22',heat:[67.6,70.6,-3.0],cool:[2.7,2.7,0],gradeHeat:[-3,-1,2],gradeCool:[0,.1,0],agreement:false},
  {label:'Days 6–10',range:'Nov 23–27',dates:'2026-11-23 to 2026-11-27',heat:[105.7,102.7,3],cool:[1.3,1.7,-.4],gradeHeat:[3,1.6,1.5],gradeCool:[-.4,-.1,.2],agreement:true},
  {label:'Days 11–15',range:'Nov 28–Dec 1 · 4 days',dates:'2026-11-28 to 2026-12-01',heat:[83,80,2.9],cool:[.1,.1,-.1],gradeHeat:[3,1.7,1.3],gradeCool:[-.1,-0,.1],agreement:true}
];
const daily = [
  ['Wed','11/18',15,15.6,-.6,.4,.4,-0], ['Thu','11/19',13.5,13.8,-.3,.6,.6,-0],
  ['Fri','11/20',12.4,12.8,-.5,.6,.6,-0], ['Sat','11/21',12.5,13.3,-.9,.6,.6,0],
  ['Sun','11/22',14.3,15.1,-.8,.6,.5,.1], ['Mon','11/23',17.9,19.4,-1.4,.5,.4,.1],
  ['Tue','11/24',21.5,21.9,-.4,.5,.4,.1], ['Wed','11/25',22.7,21.7,1,.2,.4,-.2],
  ['Thu','11/26',22.1,20,2,0,.2,-.2], ['Fri','11/27',21.5,19.7,1.8,.1,.2,-.2],
  ['Sat','11/28',21.1,19.5,1.6,.1,.1,-.1], ['Sun','11/29',20.8,19.9,.9,0,0,0],
  ['Mon','11/30',20.6,20.1,.5,0,0,0], ['Tue','12/01',20.4,20.5,-.1,0,0,0],
  ['Wed','12/02',20.4,null,null,.1,null,null]
];
const patterns = {
  t2:{label:'2 m temperature · North America',unit:'°F',rows:[[.99,100,.1,.8,.69,92,1.9],[.91,99,-.2,1.3,.64,85,2.3],[.93,100,.2,1.5,.14,66,.7]]},
  h500:{label:'500 mb height · North America',unit:'dam',rows:[[1,100,-.1,.8,.82,95,1.7],[.99,100,.2,1.5,.60,75,1.4],[.93,100,.3,1.8,.69,89,.9]]},
  nh500:{label:'500 mb height · Hemisphere',unit:'dam',rows:[[1,100,.1,.6,.77,92,1.3],[.98,100,.1,1.4,.75,86,1.1],[.95,100,.1,1.6,.72,92,1.0]]}
};
const fields = [ ['t2','2 m temperature anomaly'], ['t2change','2 m temperature change'], ['t850','850 mb temperature anomaly'], ['t850change','850 mb temperature change'], ['h500','500 mb height anomaly'], ['h500change','500 mb height change'], ['nh500','500 mb anomaly · NH'], ['nh500change','500 mb change · NH'] ];
const state = {period:0,metric:'heat',dailyView:variant==='panels'?'table':'chart',skillTab:'grading',pattern:'t2',field:'t2',compare:true,collapsed:false,dark:false,reference:'latest',frame:'period'};
const icons = {
  menu:'M4 6h16M4 12h16M4 18h16',grid:'M3 3h7v7H3zM14 3h7v11h-7zM3 14h7v7H3zM14 18h7v3h-7z',
  cloud:'M7 18a5 5 0 1 1 .8-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8H7',chart:'M4 4v16h16M7 15l4-5 4 3 5-7',
  table:'M3 4h18v16H3zM3 10h18M9 4v16M15 10v10M3 15h18',layers:'m12 3 10 5-10 5L2 8l10-5m-9 9 9 5 9-5M3 17l9 5 9-5',
  globe:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z',
  check:'m5 12 4 4L19 6',chevron:'m9 5 7 7-7 7',sun:'M12 3V1m0 22v-2M3 12H1m22 0h-2M5.6 5.6 1.4 1.4m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  moon:'M20 14a8 8 0 0 1-10-10 8.5 8.5 0 1 0 10 10Z',info:'M12 11v6m0-10v.1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  expand:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M3 3l6 6m12-6-6 6M3 21l6-6m12 6-6-6',close:'m6 6 12 12M6 18 18 6',
  clock:'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1 1-3Z',
  thermometer:'M9 15V5a3 3 0 0 1 6 0v10a5 5 0 1 1-6 0ZM12 9v9',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  shield:'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6l-9-4Zm-5 10 3 3 7-7',pin:'M12 22s8-8 8-13A8 8 0 0 0 4 9c0 5 8 13 8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  back:'m14 6-6 6 6 6',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]||icons.grid}"/></svg>`;
const fmt = value => value == null ? '—' : value.toFixed(1);
const signed = value => value == null ? '—' : `${value<0 || Object.is(value,-0)?'−':'+'}${Math.abs(value).toFixed(1)}`;
const deltaClass = (value, metric=state.metric) => value == null || value===0 ? '' : (metric==='heat'?value>0:value<0)?'positive':'negative';
const delta = (value,metric=state.metric) => `<span class="${deltaClass(value,metric)}">${signed(value)}</span>`;
const checked = value => value?' checked':'';
function segmented(key, options, compact=false) {
  return `<div class="segmented${compact?' compact':''}" role="group" aria-label="${({period:'Forecast period',metric:'Degree day metric',dailyView:'Daily display',reference:'EPS reference'})[key]||key}">${options.map(([value,label])=>`<button type="button" data-action="${key}" data-value="${value}" class="${String(state[key])===String(value)?'active':''}" aria-pressed="${String(state[key])===String(value)}">${label}</button>`).join('')}</div>`;
}
function select(key, options, label) {
  return `<select data-select="${key}" aria-label="${label}">${options.map(([value,text])=>`<option value="${value}"${state[key]===value?' selected':''}>${text}</option>`).join('')}</select>`;
}
function panel({title,subtitle='',symbol='grid',actions='',body='',footer='',className=''}) {
  return `<section class="panel ${className}" aria-label="${title}"><header class="panel-header"><span class="panel-icon">${icon(symbol)}</span><div><h2>${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div><div class="panel-actions">${actions}</div></header><div class="panel-body">${body}</div>${footer?`<footer class="panel-footer">${footer}</footer>`:''}</section>`;
}
function summaryTable() {
  return `<table class="table summary-table"><thead><tr class="grouphead"><th rowspan="2" scope="col">Period</th><th colspan="2" scope="colgroup">GWHDD</th><th colspan="2" scope="colgroup">PWCDD</th></tr><tr class="subhead"><th>Early EC</th><th>Change</th><th>Early EC</th><th>Change</th></tr></thead><tbody>${periods.map((p,i)=>`<tr class="selectable${i===state.period?' selected':''}" data-action="period" data-value="${i}" tabindex="0" aria-label="Select ${p.label}"><td class="period-cell">${p.label}<small>${i===2?'Nov 28–Dec 1 · 4d':p.range}</small></td><td>${fmt(p.heat[0])}<small>EPS ${fmt(p.heat[1])}</small></td><td class="summary-change">${delta(p.heat[2],'heat')}</td><td>${fmt(p.cool[0])}<small>EPS ${fmt(p.cool[1])}</small></td><td class="summary-change">${delta(p.cool[2],'cool')}</td></tr>`).join('')}</tbody></table>`;
}
function summaryPanel() {
  return panel({title:'Degree-day outlook',subtitle:'Change vs latest EPS · Nov 17, 12Z',symbol:'table',body:summaryTable(),className:'summary-panel'});
}
function gradingTable(both=false) {
  const metric = state.metric;
  if (both) return `<table class="table"><thead><tr><th rowspan="2">Period</th><th colspan="3" style="text-align:center">GWHDD</th><th colspan="3" style="text-align:center">PWCDD</th></tr><tr><th>Call</th><th>EPS moved</th><th>Miss</th><th>Call</th><th>EPS moved</th><th>Miss</th></tr></thead><tbody>${periods.map((p,i)=>`<tr class="selectable${i===state.period?' selected':''}" data-action="period" data-value="${i}" tabindex="0"><td><strong>${p.label}</strong></td>${['heat','cool'].map(m=>{const v=m==='heat'?p.gradeHeat:p.gradeCool;return `<td>${delta(v[0],m)}</td><td>${delta(v[1],m)}</td><td>${fmt(v[2])} <span class="good" title="Right direction">✓</span></td>`}).join('')}</tr>`).join('')}</tbody></table>`;
  return `<table class="table"><thead><tr><th>Period</th><th>Call</th><th>EPS move</th><th>Miss</th></tr></thead><tbody>${periods.map((p,i)=>{const v=metric==='heat'?p.gradeHeat:p.gradeCool;return `<tr class="selectable${i===state.period?' selected':''}" data-action="period" data-value="${i}" tabindex="0"><td><strong>${p.label}</strong></td><td>${delta(v[0])}</td><td>${delta(v[1])}</td><td>${fmt(v[2])}</td></tr>`}).join('')}</tbody></table>`;
}
function gradePanel() {
  return panel({title:'Graded against actual EPS',subtitle:'Nov 18, 00Z · same valid days',symbol:'shield',actions:'<span class="badge success">✓ All directions right</span>',body:gradingTable(true),className:'grade-panel'});
}
function patternSelector() { return select('pattern',Object.entries(patterns).map(([k,v])=>[k,v.label]),'Pattern verification field'); }
function skillDetail() {
  const data=patterns[state.pattern], r=data.rows[state.period];
  return `<div class="pattern-context">${patternSelector()}</div><div class="skill-detail"><div class="section-label" style="padding:0">${periods[state.period].label}<span>${data.unit}</span></div>${[['Anomaly match',r[0]*100,r[0].toFixed(2)],['Areas right',r[1],r[1]+'%'],['Change match',r[4]*100,r[4].toFixed(2)],['Direction right',r[5],r[5]+'%']].map(([l,v,t])=>`<div class="skill-metric"><span>${l}</span><div class="skill-bar"><i style="width:${v}%"></i></div><b>${t}</b></div>`).join('')}<div class="detail-grid"><div><span>Regional offset</span><strong>${signed(r[2])} ${data.unit}</strong></div><div><span>RMS difference</span><strong>${fmt(r[3])} ${data.unit}</strong></div><div><span>Change size</span><strong>${fmt(r[6])}×</strong></div><div><span>Pattern match</span><strong>${r[0].toFixed(2)} <span class="muted" style="display:inline;font-size:12px">/ 1.00</span></strong></div></div></div>`;
}
function analysisPanel() {
  const grading = state.skillTab==='grading';
  return panel({title:'Verification',symbol:'shield',actions:segmented('metric',[['heat','GWHDD'],['cool','PWCDD']],true),body:`<div class="skill-tabs" role="group" aria-label="Verification section"><button data-action="skillTab" data-value="grading" class="${grading?'active':''}" aria-pressed="${grading}">Degree days</button><button data-action="skillTab" data-value="pattern" class="${!grading?'active':''}" aria-pressed="${!grading}">Pattern skill</button></div>${grading?`<div class="grade-summary"><div class="grade-score">3<small>/3</small></div><div><strong>Direction correct</strong><p>${state.metric==='heat'?'GWHDD':'PWCDD'} calls graded against<br>Nov 18, 00Z EPS</p></div></div>${gradingTable()}<div class="section-label">Selected period<span>${periods[state.period].label}</span></div><div class="info-inline">${icon('info')}<span>Call and EPS move use the same valid days. Miss is reported by the source.</span></div>`:skillDetail()}`,footer:`<span>Actual EPS: Nov 18, 00Z</span><button data-action="info" class="icon-btn" aria-label="Explain verification">${icon('info')}</button>`,className:'analysis-panel'});
}
function mapSvg(source) {
  return `<svg class="map-image" viewBox="0 0 915 521" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${source==='early'?'Early EC':'Actual EPS'} 2 m temperature anomaly in degrees Fahrenheit, Days 1 to 5; cropped to the supplied screenshot"><svg width="915" height="521" viewBox="${source==='early'?'8 735 915 521':'932 735 915 521'}" overflow="hidden"><image href="${ASSETS.screenshot}" x="0" y="0" width="1860" height="1256"/></svg></svg>`;
}
function mapTile(source) {
  const available=state.period===0&&state.field==='t2'&&state.frame==='period';
  const name=source==='early'?'Early EC':'Actual EPS';
  return `<article class="map-tile"><header class="map-tile-header"><strong>${name}</strong><span class="badge ${source==='early'?'':'neutral'}">Nov 18 · 00Z</span></header>${available?`<button class="map-image-button" data-action="zoom" data-value="${source}" aria-label="Enlarge ${name} map">${mapSvg(source)}<span class="map-enlarge">${icon('expand')}</span></button>`:`<div class="empty-map"><div>${icon('layers')}<strong>No sample map for this selection</strong><p>The supplied image covers Days 1–5, 2 m temperature anomaly only.</p><button class="btn small" data-action="resetMap" style="margin-top:14px">Show available map</button></div></div>`}<footer class="map-caption">${available?'Days 1–5 mean · 2 m temperature anomaly':'Awaiting supplied image'} <span class="muted">${available?'(°F)':''}</span></footer></article>`;
}
function mapsPanel() {
  const options=[['period','Period mean'],['F006','F006'],['F012','F012'],['F024','F024'],['F048','F048'],['F072','F072'],['F120','F120'],['F240','F240'],['F360','F360']];
  const available=state.period===0&&state.field==='t2'&&state.frame==='period';
  return panel({title:'Forecast comparison',subtitle:'North America',symbol:'layers',actions:`<label class="check"><input type="checkbox" data-check="compare"${checked(state.compare)}>${variant==='verification'?'Compare EPS':'Side by side'}</label>`,body:`<div class="map-toolbar">${select('field',fields,'Map variable')}<span class="spacer"></span>${select('frame',options,'Forecast frame')}</div><div class="map-pair${state.compare?'':' single'}">${mapTile('early')}${state.compare?mapTile('eps'):''}</div>`,footer:`${available?'<span class="map-legend"><span>Cooler</span><span class="legend-ramp" aria-hidden="true"></span><span>Warmer · °F</span></span>':'<span>No image supplied for this selection</span>'}<span>Screenshot sample · Days 1–5 only</span>`,className:'maps-panel'}).replace('<div class="panel-body"><div class="map-toolbar">','<div class="panel-body" style="display:flex;flex-direction:column"><div class="map-toolbar">');
}
function dailyTable() {
  const offset=state.metric==='heat'?2:5;
  return `<table class="table daily-table"><thead><tr><th>${state.metric==='heat'?'GWHDD':'PWCDD'}</th>${daily.map((d,i)=>`<th class="${Math.floor(i/5)===state.period?'highlight':Math.floor(i/5)%2===0?'band':''}"><span>${d[0]}</span>${d[1]}</th>`).join('')}</tr></thead><tbody>${['Early EC','EPS 12Z','Change'].map((label,r)=>`<tr><td>${label}</td>${daily.map((d,i)=>`<td class="${Math.floor(i/5)===state.period?'highlight':Math.floor(i/5)%2===0?'band':''}${r===2?' delta':''}" title="${d[0]} ${d[1]}, ${label}">${r===2?delta(d[offset+r]):fmt(d[offset+r])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function dailyChart() {
  const offset=state.metric==='heat'?2:5, lo=state.metric==='heat'?10:0, hi=state.metric==='heat'?25:.8;
  const W=1050,H=170,pad={left:38,right:18,top:10,bottom:30};
  const x=i=>pad.left+i*(W-pad.left-pad.right)/14;
  const y=v=>pad.top+(hi-v)/(hi-lo)*(H-pad.top-pad.bottom);
  const path=series=>daily.flatMap((d,i)=>d[offset+series]===null?[]:[`${i===0?'M':'L'}${x(i).toFixed(1)},${y(d[offset+series]).toFixed(1)}`]).join(' ');
  const start=state.period*5,end=Math.min(start+4,14), sx=Math.max(pad.left,x(start)-20), ex=Math.min(W-pad.right,x(end)+20);
  const levels=state.metric==='heat'?[10,15,20,25]:[0,.2,.4,.6,.8];
  return `<div class="chart-wrap"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Daily ${state.metric==='heat'?'GWHDD':'PWCDD'}: Early EC and EPS, November 18 through December 2"><rect x="${sx}" y="${pad.top}" width="${ex-sx}" height="${H-pad.top-pad.bottom}" fill="var(--primary-soft)"/>${levels.map(v=>`<path class="chart-grid" d="M${pad.left} ${y(v)}H${W-pad.right}"/><text class="chart-label" x="${pad.left-9}" y="${y(v)+4}" text-anchor="end">${state.metric==='heat'?v:v.toFixed(1)}</text>`).join('')}<path class="chart-series eps" d="${path(1)}"/><path class="chart-series" d="${path(0)}"/>${daily.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d[offset])}" r="3" fill="var(--primary)"><title>${d[1]}: Early EC ${fmt(d[offset])}, EPS ${fmt(d[offset+1])}</title></circle>${i%2===0?`<text class="chart-label" x="${x(i)}" y="${H-7}" text-anchor="middle">${d[1]}</text>`:''}`).join('')}</svg><div class="chart-key"><span><i></i>Early EC</span><span class="eps"><i></i>EPS · Nov 17, 12Z</span><span class="highlight-key"><i></i>${periods[state.period].label}</span></div></div>`;
}
function dailyPanel() {
  return panel({title:'Daily degree days',symbol:state.dailyView==='chart'?'chart':'table',actions:`${segmented('metric',[['heat','GWHDD'],['cool','PWCDD']],true)}${segmented('dailyView',[['chart','Chart'],['table','Table']],true)}`,body:state.dailyView==='table'?dailyTable():dailyChart(),footer:`<span>EPS reference: Nov 17, 12Z · Dec 2 EPS unavailable</span><span>Source values preserved</span>`,className:'daily-panel'}).replace('<div class="panel-body">','<div class="panel-body daily-body">');
}
function callCard() {
  const p=periods[state.period], v=p[state.metric], heating=state.metric==='heat', color=deltaClass(v[2]);
  const description=heating?(v[2]<0?'Less heating demand than latest EPS.':v[2]>0?'More heating demand than latest EPS.':'In line with the latest EPS.'):v[2]<0?'Less cooling demand than latest EPS.':v[2]>0?'More cooling demand than latest EPS.':'In line with the latest EPS.';
  return `<section class="panel call-card" aria-label="Selected period call"><span class="eyebrow">${p.label} / ${p.range}</span><h2>${heating?'Heating':'Cooling'} demand ${v[2]===0?'unchanged':v[2]<0?'lower':'higher'}</h2><p>${description}<br>Early EC ${fmt(v[0])} vs EPS ${fmt(v[1])}.</p><div class="call-bottom"><div><span class="call-change ${color}">${signed(v[2])}</span><small>${heating?'GWHDD':'PWCDD'} change</small></div><span class="badge ${p.agreement?'success':'neutral'}">${p.agreement?'Signals agree':'No agreement flag'}</span></div></section>`;
}
function kpis() {
  const p=periods[state.period],v=p[state.metric],g=state.metric==='heat'?p.gradeHeat:p.gradeCool;
  const items=[['Early EC',fmt(v[0]),`${state.metric==='heat'?'GWHDD':'PWCDD'} · ${p.label}`,`EPS ${fmt(v[1])}`],['Change vs latest EPS',signed(v[2]),'Nov 17, 12Z reference',v[2]===0?'Unchanged':state.metric==='heat'?(v[2]>0?'Higher heating demand':'Lower heating demand'):(v[2]>0?'Higher cooling demand':'Lower cooling demand')],['Actual EPS move',signed(g[1]),'Nov 18, 00Z verification','✓ Direction correct']];
  return `<div class="kpi-row">${items.map(([title,value,sub,tag],i)=>`<section class="panel kpi" aria-label="${title}"><div class="kpi-top"><span>${title}</span>${icon(i===0?'thermometer':i===1?'chart':'shield')}</div><div class="kpi-value"><strong class="${i>0?deltaClass(i===1?v[2]:g[1]):''}">${value}</strong><span class="${i===2?'good':'muted'}">${tag}</span></div><small>${sub}</small></section>`).join('')}</div>`;
}
function deskVerification() {
  const data=patterns[state.pattern], r=data.rows[state.period];
  const items=[['Anomaly match',r[0].toFixed(2)],['Areas right',r[1]+'%'],['Offset',signed(r[2])+' '+data.unit],['RMS difference',fmt(r[3])+' '+data.unit],['Change match',r[4].toFixed(2)],['Direction right',r[5]+'%'],['Change size',fmt(r[6])+'×']];
  return panel({title:'Pattern verification',symbol:'shield',actions:'<button class="icon-btn" data-action="info" aria-label="Explain pattern metrics">'+icon('info')+'</button>',body:`<div class="pattern-context">${patternSelector()}</div><div class="compact-skill">${items.map(([name,value])=>`<div><span>${name}</span><strong>${value}</strong></div>`).join('')}<div class="selected-label"><span>Selected period</span><strong>${periods[state.period].label}</strong></div></div>`,footer:'<span>Against Nov 18, 00Z EPS</span>',className:'pattern-panel'});
}
function patternPanel() {
  const d=patterns[state.pattern];
  return panel({title:'Spatial pattern skill',symbol:'globe',actions:'<button data-action="info" class="icon-btn" aria-label="Explain pattern metrics">'+icon('info')+'</button>',body:`<div class="pattern-context">${patternSelector()}<span class="spacer"></span><span class="badge neutral">Actual 00Z EPS</span></div><table class="table pattern-table"><thead><tr class="grouphead"><th rowspan="2">Period</th><th colspan="4">Anomaly pattern</th><th colspan="3">Change pattern</th></tr><tr><th>Match (r)</th><th>Areas right</th><th>Offset (${d.unit})</th><th>RMS (${d.unit})</th><th>Match (r)</th><th>Direction</th><th>Size</th></tr></thead><tbody>${d.rows.map((r,i)=>`<tr class="selectable${i===state.period?' selected':''}" data-action="period" data-value="${i}" tabindex="0"><td><strong>${periods[i].label}</strong></td><td>${r[0].toFixed(2)}</td><td>${r[1]}%</td><td>${signed(r[2])}</td><td>${fmt(r[3])}</td><td>${r[4].toFixed(2)}</td><td>${r[5]}%</td><td>${fmt(r[6])}×</td></tr>`).join('')}</tbody></table><div class="metric-help"><span>Match <strong>1.00</strong> = identical pattern.</span><span>Change size <strong>1.0×</strong> = right magnitude.</span></div>`,className:'pattern-panel'});
}
function toolbar() {
  return `<div class="toolbar" aria-label="Shared forecast controls"><label class="field"><span>Early EC run</span><select aria-label="Early EC run"><option>Nov 18, 2026 · 00Z</option></select></label><label class="field"><span>EPS comparison</span><select aria-label="EPS comparison run"><option>Nov 17, 2026 · 12Z</option></select></label><div class="divider"></div><div class="period-control"><label class="period-label">Forecast period</label>${segmented('period',periods.map((p,i)=>[i,p.label]))}</div><span class="period-range">${periods[state.period].range}</span><span class="spacer"></span>${variant==='desk'?segmented('metric',[['heat','GWHDD'],['cool','PWCDD']]):''}<span class="badge neutral">${icon('expand')} Fit to screen</span><button class="icon-btn" data-action="info" aria-label="About this prototype">${icon('info')}</button></div>`;
}
function nav() {
  const entry=(symbol,label,active=false)=>`<div class="nav-item${active?' active':' passive'}"${active?' aria-current="page"':''} title="${label}">${icon(symbol)}<span class="nav-label">${label}</span></div>`;
  return `<aside class="nav" aria-label="Athena navigation reference"><a href="index.html" class="brand" aria-label="Open mockup gallery"><img src="${ASSETS.logo}" alt="Climavision"><strong>Athena<small>CLIMAVISION</small></strong></a><div class="nav-section">Forecasting</div>${entry('grid','Panel Views')}${entry('layers','Early EC',true)}${entry('thermometer','Weighted Degree Days')}${entry('chart','Meteogram')}<div class="nav-section">Workspace</div>${entry('cloud','Forecast Desk')}${entry('table','Forecast Table')}${entry('pin','Locations')}<div class="nav-footer"><a href="index.html" class="nav-item">${icon('back')}<span class="nav-label">All mockups</span></a><div class="nav-user"><div class="avatar">CV</div><div>Climavision<small>Design preview</small></div></div></div></aside>`;
}
function workspace() {
  if(variant==='panels') return `<div class="workspace panels-grid">${mapsPanel()}<aside class="analysis-rail">${summaryPanel()}${analysisPanel()}</aside>${dailyPanel()}</div>`;
  if(variant==='desk') return `<div class="workspace desk-grid"><aside class="desk-left">${callCard()}${summaryPanel()}${deskVerification()}</aside>${kpis()}${mapsPanel()}${dailyPanel()}</div>`;
  return `<div class="workspace verification-grid">${summaryPanel()}${gradePanel()}${patternPanel()}${mapsPanel()}${dailyPanel()}</div>`;
}
function render() {
  const focus=document.activeElement;
  const focusKey=focus?.dataset?.action?{kind:'action',key:focus.dataset.action,value:focus.dataset.value}:focus?.dataset?.select?{kind:'select',key:focus.dataset.select}:focus?.dataset?.check?{kind:'check',key:focus.dataset.check}:null;
  document.body.classList.toggle('dark',state.dark);
  document.getElementById('app').innerHTML=`<div class="shell${state.collapsed?' collapsed':''}">${nav()}<header class="appbar"><button class="icon-btn" data-action="collapse" aria-label="${state.collapsed?'Expand':'Collapse'} navigation">${icon('menu')}</button><span class="crumb">Forecasting</span><span class="muted">/</span><span class="crumb current">Early EC</span><span class="spacer"></span><nav class="concept-nav" aria-label="Mockup alternatives">${VARIANTS.map(([id,title])=>`<a href="${id}.html" class="${id===variant?'active':''}"${id===variant?' aria-current="page"':''}>${title}</a>`).join('')}</nav><span class="badge neutral">Prototype</span><button class="icon-btn" data-action="theme" aria-label="Switch to ${state.dark?'light':'dark'} theme">${icon(state.dark?'sun':'moon')}</button></header><main class="main"><div class="page-heading"><div class="heading-icon">${icon('layers')}</div><div><h1>Early EC</h1><p>Early call, EPS comparison & verification</p></div><span class="spacer"></span><div class="heading-meta"><span class="optional">${VARIANTS.find(([id])=>id===variant)[1]}</span><span class="badge">Nov 18 · 00Z</span><button class="btn small" data-action="export">${icon('download')} Export data</button></div></div>${toolbar()}${workspace()}<footer class="statusbar"><span>${icon('info')} Static sample · Source: supplied screenshots · No live feed</span><span>Latest EPS: Nov 17, 12Z <b>·</b> Verification: Nov 18, 00Z <b>·</b> All times UTC</span></footer></main></div><dialog class="modal" id="map-dialog" aria-label="Enlarged comparison map"></dialog><dialog class="modal info-modal" id="info-dialog" aria-label="About the mockup"></dialog><div id="toast" role="status" aria-live="polite"></div>`;
  if(focusKey){const selector=focusKey.kind==='action'?`[data-action="${focusKey.key}"]${focusKey.value!==undefined?`[data-value="${focusKey.value}"]`:''}`:`[data-${focusKey.kind}="${focusKey.key}"]`;document.querySelector(selector)?.focus({preventScroll:true});}
}
function showMap(source) {
  const dialog=document.getElementById('map-dialog');
  dialog.innerHTML=`<header class="modal-header"><span class="panel-icon">${icon('layers')}</span><h2>${source==='early'?'Early EC':'Actual EPS'} · 2 m temperature anomaly</h2><span class="spacer"></span><span class="badge neutral">Days 1–5 · Nov 18, 00Z</span><button class="icon-btn" data-action="close" aria-label="Close map">${icon('close')}</button></header><div class="modal-content">${mapSvg(source)}</div><footer class="modal-footer">Source screenshot crop · Geographic extent ends at the screenshot boundary · Units °F</footer>`;
  dialog.showModal();
}
function showInfo() {
  const dialog=document.getElementById('info-dialog');
  dialog.innerHTML=`<header class="modal-header"><h2>Early EC · prototype notes</h2><span class="spacer"></span><button class="icon-btn" data-action="close" aria-label="Close notes">${icon('close')}</button></header><div class="modal-content"><h3>Reading the comparisons</h3><p>The outlook compares Early EC Nov 18, 00Z with the latest EPS Nov 17, 12Z for the same valid days. Verification compares the early call with actual EPS Nov 18, 00Z. Blue and red indicate the source’s heating / cooling change conventions, not success or failure. Green marks a correct direction.</p><h3>Pattern metrics</h3><p>Anomaly match is correlation (1 = identical). Areas right is the share of the materially anomalous area with the same sign. Offset is Early EC minus EPS, averaged over the region. RMS is the typical point difference. Change match measures the call pattern against the EPS move; direction measures the share with the right sign; size compares call magnitude with the move (1.0× = right size).</p><h3>Sample coverage</h3><p>All displayed numbers come from the supplied screenshots. Rounded source differences are preserved. The Days 11–15 outlook includes four comparable days, ending Dec 1; Dec 2 EPS is unavailable. The sole map sample is Days 1–5, 2 m temperature anomaly. Other map choices show a missing-data state.</p><h3>Reusable Athena composition</h3><p>Period, metric, run, and variable selection coordinate independent summary, daily data, pattern verification, and map tiles. This prototype imitates AthenaSurface, StandardWidgetChrome, MudTable, and segmented controls using standalone HTML. It does not load MudBlazor or call an API.</p></div>`;
  dialog.showModal();
}
function exportData() {
  const lines=['day,date,GWHDD Early EC,GWHDD EPS,GWHDD change,PWCDD Early EC,PWCDD EPS,PWCDD change',...daily.map(d=>d.map(v=>v==null?'':typeof v==='number'?v.toFixed(1):v).join(','))];
  const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='early-ec-sample-20261118.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);
  document.getElementById('toast').innerHTML='<div class="toast">Exported the sample daily values</div>';setTimeout(()=>document.getElementById('toast').replaceChildren(),2600);
}
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]');if(!target)return;
  const action=target.dataset.action,value=target.dataset.value;
  if(action==='zoom'){showMap(value);return;}
  if(action==='info'){showInfo();return;}
  if(action==='close'){target.closest('dialog').close();return;}
  if(action==='export'){exportData();return;}
  if(action==='collapse')state.collapsed=!state.collapsed;
  else if(action==='theme')state.dark=!state.dark;
  else if(action==='resetMap'){state.period=0;state.field='t2';state.frame='period';}
  else if(action in state)state[action]=action==='period'?Number(value):value;
  render();
});
document.addEventListener('change',event=>{
  const target=event.target;
  if(target.dataset.select)state[target.dataset.select]=target.value;
  else if(target.dataset.check)state[target.dataset.check]=target.checked;
  else return;
  render();
});
document.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('tr[data-action]')){event.preventDefault();event.target.click();}});
document.addEventListener('click',event=>{if(event.target.matches('dialog')){const r=event.target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.target.close();}});
render();
