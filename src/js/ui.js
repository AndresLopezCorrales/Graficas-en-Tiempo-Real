import { state }                              from './state.js';
import { fmt, hhmmss, truncate, flashEl, PRES_COLORS } from './utils.js';
import { chartThroughput, chartLines, throughputLabels, throughputData } from './charts.js';

const BUCKETS = throughputLabels.length;

// ── KPIs ──────────────────────────────────────────────────────────────────────
function updateKPIs() {
  const totalEl = document.getElementById('kpi-total');
  totalEl.textContent = fmt(state.total);
  flashEl(totalEl);

  const now = Date.now();
  state.rateWindow = state.rateWindow.filter(t => now - t < 60_000);
  document.getElementById('kpi-rate').textContent      = state.rateWindow.length + ' unid/min';
  document.getElementById('kpi-lines').textContent     = Object.keys(state.perLine).length;
  document.getElementById('kpi-lines-sub').textContent = 'de ' + state.allLines.size + ' detectadas';
  document.getElementById('kpi-packers').textContent   = Object.keys(state.perPacker).length;
  document.getElementById('kpi-pres').textContent      = Object.keys(state.perPres).length;
}

// ── FEED ──────────────────────────────────────────────────────────────────────
function updateFeed() {
  const el   = document.getElementById('feed');
  const rows = state.recentFeed.slice(0, 50);
  el.innerHTML = rows.map((r, i) => `
    <div class="feed-row ${i === 0 ? 'new' : ''}">
      <span class="feed-time">${r.time}</span>
      <span>${truncate(r.terminal, 8)}</span>
      <span>${truncate(r.line, 8)}</span>
      <span>${truncate(r.packer, 10)}</span>
      <span>${truncate(r.pres, 8)}</span>
    </div>`).join('');

  document.getElementById('badge-feed').textContent = state.eventCount + ' eventos';
}

// ── THROUGHPUT CHART ──────────────────────────────────────────────────────────
function updateThroughputChart() {
  const sorted = Object.keys(state.lastMinuteBuckets).sort();
  const recent = sorted.slice(-BUCKETS);
  for (let i = 0; i < BUCKETS; i++) {
    const key = recent[i];
    throughputLabels[i] = key  || '';
    throughputData[i]   = key  ? state.lastMinuteBuckets[key] : 0;
  }
  chartThroughput.update('none');
}

// ── LINES CHART ───────────────────────────────────────────────────────────────
function updateLineChart() {
  const entries = Object.entries(state.perLine).sort((a, b) => b[1] - a[1]).slice(0, 12);
  chartLines.data.labels            = entries.map(([k])    => k);
  chartLines.data.datasets[0].data  = entries.map(([, v]) => v);
  chartLines.update('none');
}

// ── PACKERS ───────────────────────────────────────────────────────────────────
function updatePackers() {
  const sorted = Object.entries(state.perPacker).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const max    = sorted[0]?.[1] || 1;

  document.getElementById('badge-top').textContent   = sorted[0]?.[0] || '—';
  document.getElementById('packer-list').innerHTML   = sorted.map(([name, val]) => `
    <div class="packer-row">
      <div class="packer-name">${truncate(name, 14)}</div>
      <div class="packer-bar-wrap">
        <div class="packer-bar" style="width:${Math.round(val / max * 100)}%"></div>
      </div>
      <div class="packer-val">${fmt(val)}</div>
    </div>`).join('');
}

// ── PRESENTATIONS ─────────────────────────────────────────────────────────────
function updatePres() {
  const sorted = Object.entries(state.perPres).sort((a, b) => b[1] - a[1]).slice(0, 8);
  document.getElementById('pres-list').innerHTML = sorted.map(([name, val], i) => `
    <div class="pres-item">
      <div class="pres-dot" style="background:${PRES_COLORS[i % PRES_COLORS.length]}"></div>
      <div class="pres-name">${truncate(name, 16)}</div>
      <div class="pres-count">${fmt(val)}</div>
    </div>`).join('');
}

// ── LAST ENTRY KPI ────────────────────────────────────────────────────────────
export function updateLastEntry(entry) {
  const d = new Date(entry.registeredOn);
  document.getElementById('kpi-last-n').textContent = entry.uniqueN != null ? entry.uniqueN : '—';
  document.getElementById('kpi-last-t').textContent = hhmmss(d);
}

// ── MASTER UPDATE (throttled externally) ─────────────────────────────────────
export function updateUI() {
  document.getElementById('ts').textContent = new Date().toLocaleTimeString('es-MX');
  updateKPIs();
  updateFeed();
  updateThroughputChart();
  updateLineChart();
  updatePackers();
  updatePres();
}
