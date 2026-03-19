const BUCKETS = 20;

export const throughputLabels = Array(BUCKETS).fill('');
export const throughputData   = Array(BUCKETS).fill(0);

function buildThroughputChart() {
  const ctx = document.getElementById('chartThroughput');
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels:   throughputLabels,
      datasets: [{
        label:           'unid/min',
        data:            throughputData,
        borderColor:     '#00e5a0',
        backgroundColor: 'rgba(0,229,160,.08)',
        borderWidth:     1.5,
        fill:            true,
        tension:         0.4,
        pointRadius:     0,
        pointHoverRadius: 4,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation:  { duration: 300 },
      plugins: {
        legend:  { display: false },
        tooltip: {
          mode: 'index', intersect: false,
          backgroundColor: '#181c22',
          borderColor: 'rgba(255,255,255,.1)', borderWidth: 1,
          titleFont: { family: 'IBM Plex Mono', size: 11 },
          bodyFont:  { family: 'IBM Plex Mono', size: 11 },
          titleColor: '#7a8290', bodyColor: '#e8eaf0',
        },
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,.04)' }, ticks: { color: '#4a5060', font: { family: 'IBM Plex Mono', size: 10 }, maxRotation: 0 } },
        y: { grid: { color: 'rgba(255,255,255,.04)' }, ticks: { color: '#4a5060', font: { family: 'IBM Plex Mono', size: 10 } }, beginAtZero: true },
      },
    },
  });
}

function buildLinesChart() {
  const ctx = document.getElementById('chartLines');
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels:   [],
      datasets: [{
        label:           'unidades',
        data:            [],
        backgroundColor: '#00b8ff33',
        borderColor:     '#00b8ff',
        borderWidth:     1,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation:  { duration: 400 },
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#4a5060', font: { family: 'IBM Plex Mono', size: 10 } } },
        y: { grid: { color: 'rgba(255,255,255,.04)' }, ticks: { color: '#4a5060', font: { family: 'IBM Plex Mono', size: 10 } }, beginAtZero: true },
      },
    },
  });
}

export let chartThroughput;
export let chartLines;

export function initCharts() {
  chartThroughput = buildThroughputChart();
  chartLines      = buildLinesChart();
}
