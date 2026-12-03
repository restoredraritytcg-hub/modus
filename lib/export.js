/* ==========================================================================
   Modus data export: full JSON backup and per-dataset CSV.
   Pure functions over a state object, so the same code can run server-side.
   ========================================================================== */
const CSV_KINDS = [
  ['doses', 'Doses'], ['workouts', 'Workouts'], ['meals', 'Meals'],
  ['hydration', 'Hydration'], ['checkins', 'Check-ins'], ['bloodwork', 'Bloodwork']
];
function csvCell(v) { if (v == null) return ''; const s = String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function toCSV(header, rows) { return [header, ...rows].map(r => r.map(csvCell).join(',')).join('\n') + '\n'; }

/* Every day's meals / hydration: archived days from state.dayLog plus the live day. */
function allDays(state) {
  const days = Object.keys(state.dayLog || {}).sort().map(d => ({ d, ...state.dayLog[d] }));
  if (state.day && !(state.dayLog || {})[state.day]) days.push({ d: state.day, meals: state.meals || [], hyd: (state.hyd || {}).log || [] });
  return days;
}

function exportCSV(state, kind) {
  switch (kind) {
    case 'doses': {
      const items = Object.fromEntries((state.items || []).map(i => [i.id, i]));
      const vials = Object.fromEntries((state.vials || []).map(v => [v.id, v]));
      const rows = [...(state.logs || [])].sort((a, b) => (a.ts < b.ts ? -1 : 1)).map(l => {
        const it = items[l.item] || {};
        return [l.date, (l.ts || '').slice(11, 16), it.name || l.item, it.kind || '', l.dose || it.dose || '', l.site || '', l.vialId ? (vials[l.vialId] || {}).name || l.vialId : '', l.ml != null ? l.ml : '', l.note || ''];
      });
      return toCSV(['date', 'time_utc', 'compound', 'type', 'dose', 'site', 'vial', 'ml_drawn', 'note'], rows);
    }
    case 'workouts': {
      const rows = [];
      [...(state.workoutHistory || [])].sort((a, b) => (a.date < b.date ? -1 : 1)).forEach(w =>
        w.ex.forEach(e => e.sets.forEach((s, i) => rows.push([w.date, w.name, w.mins, e.name, i + 1, s.w, s.r]))));
      return toCSV(['date', 'workout', 'minutes', 'exercise', 'set', 'weight_lb', 'reps'], rows);
    }
    case 'meals': {
      const rows = [];
      allDays(state).forEach(day => (day.meals || []).forEach(m => rows.push([day.d, m.t || '', m.name, m.cal, m.p, m.c, m.f, m.eaten ? 'yes' : 'no'])));
      return toCSV(['date', 'time', 'meal', 'calories', 'protein_g', 'carbs_g', 'fat_g', 'eaten'], rows);
    }
    case 'hydration': {
      const rows = [];
      allDays(state).forEach(day => (day.hyd || []).forEach(h => rows.push([day.d, h.t || '', h.oz, Math.round(h.oz * 29.5735)])));
      return toCSV(['date', 'time', 'oz', 'ml'], rows);
    }
    case 'checkins': {
      const M = state.metrics || {}, by = {};
      ['weight', 'bf', 'sleep'].forEach(k => (M[k] || []).forEach(x => { (by[x.d] = by[x.d] || {})[k] = x.v; }));
      const rows = Object.keys(by).sort().map(d => [d, by[d].weight ?? '', by[d].bf ?? '', by[d].sleep ?? '']);
      return toCSV(['date', 'weight_lb', 'body_fat_pct', 'sleep_hours'], rows);
    }
    case 'bloodwork': {
      const L = state.labs || { reports: [], results: [] };
      const reps = Object.fromEntries(L.reports.map(r => [r.id, r]));
      const rows = [...L.results].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).map(r => {
        const b = BIOMARKER_BY_ID[r.marker] || { name: r.marker, unit: '', ref: [null, null], opt: [null, null] }, rp = reps[r.reportId] || {};
        const f = flagBiomarker(r.marker, r.value, r);
        return [r.date, b.name, r.value, b.unit, f ? FLAG_META[f].label : '', r.refLo ?? b.ref[0] ?? '', r.refHi ?? b.ref[1] ?? '', b.opt[0] ?? '', b.opt[1] ?? '', rp.name || '', rp.provider || ''];
      });
      return toCSV(['date', 'biomarker', 'value', 'unit', 'flag', 'ref_low', 'ref_high', 'optimal_low', 'optimal_high', 'report', 'lab_provider'], rows);
    }
  }
  throw new Error('Unknown export: ' + kind);
}
function exportAllCSV(state) { return Object.fromEntries(CSV_KINDS.map(([k]) => [k, exportCSV(state, k)])); }

function exportJSON(state, now = new Date()) {
  return JSON.stringify({
    app: 'Modus', schema: state.v, exportedAt: now.toISOString(),
    note: 'Full backup of Modus data. Bloodwork files (photos/PDFs) stay on this device and are not embedded; their metadata is included under state.labs.reports.',
    state
  }, null, 2);
}
