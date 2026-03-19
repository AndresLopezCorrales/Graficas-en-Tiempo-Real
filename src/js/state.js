export const state = {
  total:             0,
  lastMinuteBuckets: {},   // "HH:MM" → count
  perLine:           {},
  perPacker:         {},
  perPres:           {},
  recentFeed:        [],
  allLines:          new Set(),
  allPackers:        new Set(),
  allPres:           new Set(),
  eventCount:        0,
  rateWindow:        [],   // timestamps for last-60s rate calc
  replayDone:        false,
};
