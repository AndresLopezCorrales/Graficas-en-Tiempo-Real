import { processEntry } from './processor.js';
import { updateUI }     from './ui.js';
import { state }        from './state.js';

const WS_URL  = 'ws://127.0.0.1:8000/ws/production';
const API_URL = 'http://127.0.0.1:8000';

let ws          = null;
let batchBuffer = [];
let batchTimer  = null;
let uiTimer     = null;

// ── STATUS PILL ──────────────────────────────────────────────────────────────
function setStatus(type, txt) {
  document.getElementById('status-pill').className = 'status-pill ' + type;
  document.getElementById('status-txt').textContent = txt;
}

// ── EVENT LOG ────────────────────────────────────────────────────────────────
export function logEvent(msg, type = 'info') {
  const el  = document.getElementById('event-log');
  const row = document.createElement('div');
  row.className = 'event-row ' + type;
  row.innerHTML = `
    <span class="event-time">${new Date().toLocaleTimeString('es-MX')}</span>
    <span class="event-msg">${msg}</span>`;
  el.insertBefore(row, el.firstChild);
  while (el.children.length > 30) el.lastChild.remove();
}

// ── UI THROTTLE (200 ms) ─────────────────────────────────────────────────────
function scheduleUI() {
  if (uiTimer) return;
  uiTimer = setTimeout(() => { uiTimer = null; updateUI(); }, 200);
}

// ── BATCH FLUSH ──────────────────────────────────────────────────────────────
function flushBatch() {
  batchTimer = null;
  batchBuffer.forEach(processEntry);
  batchBuffer = [];
  scheduleUI();
}

// ── CONNECT ──────────────────────────────────────────────────────────────────
export function connect() {
  if (ws) { try { ws.close(); } catch (_) {} }
  setStatus('connecting', 'Conectando…');
  logEvent('Iniciando conexión WebSocket…', 'info');

  ws = new WebSocket(WS_URL);

  ws.onopen = () => {
    setStatus('connected', 'En vivo');
    logEvent('Conexión establecida ✓', 'ok');
  };

  ws.onmessage = ({ data }) => {
    let msg;
    try { msg = JSON.parse(data); } catch { return; }

    if (msg.type === 'replay_completed') {
      state.replayDone = true;
      setStatus('connected', 'Replay completo');
      logEvent(`Replay completado — ${msg.dispatchedRows} filas emitidas`, 'ok');
      scheduleUI();
      return;
    }

    batchBuffer.push(msg);
    if (!batchTimer) batchTimer = setTimeout(flushBatch, 50);
  };

  ws.onerror = () => {
    setStatus('error', 'Error de conexión');
    logEvent('Error en el WebSocket', 'warn');
  };

  ws.onclose = ({ code }) => {
    if (code !== 1000) {
      setStatus('error', 'Desconectado');
      logEvent(`Conexión cerrada (código ${code})`, 'warn');
    }
  };
}

// ── LOAD EMPLOYEES (REST) ────────────────────────────────────────────────────
export async function loadEmployees() {
  try {
    const res  = await fetch(`${API_URL}/employees`);
    const data = await res.json();
    logEvent(`Empleados cargados: ${data.length} registros`, 'ok');
    return data;
  } catch {
    logEvent('No se pudo cargar /employees', 'warn');
    return [];
  }
}
