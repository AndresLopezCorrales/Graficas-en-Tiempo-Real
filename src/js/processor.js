import { state }          from './state.js';
import { hhmm, hhmmss }   from './utils.js';
import { updateLastEntry } from './ui.js';

/**
 * Process one ProductionEntry object into shared state.
 * Does NOT trigger a UI repaint — callers decide when to flush.
 */
export function processEntry(entry) {
  const d = new Date(entry.registeredOn);

  state.total++;
  state.rateWindow.push(Date.now());

  // per-line
  const line = entry.productionLine || '?';
  state.perLine[line] = (state.perLine[line] || 0) + 1;
  state.allLines.add(line);

  // per-packer
  const packer = entry.packer || '?';
  state.perPacker[packer] = (state.perPacker[packer] || 0) + 1;
  state.allPackers.add(packer);

  // per-presentation
  const pres = entry.presentation || '?';
  state.perPres[pres] = (state.perPres[pres] || 0) + 1;
  state.allPres.add(pres);

  // throughput bucket (grouped by HH:MM)
  const bucket = hhmm(d);
  state.lastMinuteBuckets[bucket] = (state.lastMinuteBuckets[bucket] || 0) + 1;

  // live feed (newest first, capped at 200)
  state.recentFeed.unshift({
    time:     hhmmss(d),
    terminal: entry.terminal   || '—',
    line,
    packer,
    pres,
  });
  if (state.recentFeed.length > 200) state.recentFeed.pop();

  state.eventCount++;

  // update the "last entry" KPI immediately (cheap DOM write)
  updateLastEntry(entry);
}
