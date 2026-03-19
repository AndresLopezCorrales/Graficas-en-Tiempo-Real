import { initCharts } from './js/charts.js';
import { connect, loadEmployees } from './js/socket.js';
import { updateUI } from './js/ui.js';

// Keep the clock ticking every second
setInterval(() => {
  document.getElementById('ts').textContent =
    new Date().toLocaleTimeString('es-MX');
}, 1_000);

// Wire the reconnect button
document.getElementById('reconnect-btn').addEventListener('click', connect);

// Boot
initCharts();
loadEmployees();
connect();

// Initial paint (empty state)
updateUI();
