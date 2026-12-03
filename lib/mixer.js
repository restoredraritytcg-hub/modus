/* ==========================================================================
   Modus dosing math: reconstitution / blend mixer, syringes, vial inventory,
   titration & cycle schedules, injection-site rotation.
   Pure functions only (no DOM), so they are easy to test and reuse server-side.
   Reference math only. Every result must be verified by a prescriber or pharmacist.
   ========================================================================== */
const SYRINGES = {
  'U-100': { label: 'U-100 insulin', short: 'U-100', unitsPerMl: 100, caps: [0.3, 0.5, 1], tick: { 0.3: 0.5, 0.5: 1, 1: 2 }, unit: 'units' },
  'U-40':  { label: 'U-40 insulin',  short: 'U-40',  unitsPerMl: 40,  caps: [0.5, 1],      tick: { 0.5: 1, 1: 1 },        unit: 'units' },
  'mL':    { label: 'Plain mL (tuberculin / Luer)', short: 'mL', unitsPerMl: null, caps: [1, 3], tick: { 1: 0.01, 3: 0.1 }, unit: 'mL' }
};
const MASS_MCG = { mg: 1000, mcg: 1 };
const LIMITS = {
  vial: { mass: [1, 100000], iu: [1, 20000] },  // mcg (100 mg) | IU
  bacHard: [0.1, 30], bacTypical: [0.5, 5],     // mL
  minDrawMl: 0.02
};

function normUnit(u) { u = String(u || '').trim().toLowerCase(); return (u === 'µg' || u === 'ug') ? 'mcg' : u; }
function unitLabel(u) { u = normUnit(u); return u === 'iu' ? 'IU' : u; }
/* Converts an amount to its base: mcg for mass, IU for international units. */
function toBase(v, u) {
  u = normUnit(u); v = +v;
  if (u === 'iu') return { v, dim: 'iu' };
  if (u in MASS_MCG) return { v: v * MASS_MCG[u], dim: 'mass' };
  return null;
}
function fmtAmt(base, dim) {
  if (!isFinite(base)) return '—';
  if (dim === 'iu') return `${+base.toFixed(1)} IU`;
  return base >= 1000 ? `${+(base / 1000).toFixed(3)} mg` : `${+base.toFixed(1)} mcg`;
}
const concUnit = dim => (dim === 'iu' ? 'IU/mL' : 'mcg/mL');

function syringeCap(syr, cap) {
  const S = SYRINGES[syr] || SYRINGES['U-100'];
  cap = +cap;
  if (S.caps.includes(cap)) return cap;
  return S.caps.find(c => c >= cap) || S.caps[S.caps.length - 1];
}
/* Reads a volume off a syringe: units on insulin syringes, mL on plain syringes, snapped to the nearest tick. */
function syringeRead(volMl, syr = 'U-100', cap = 1) {
  const S = SYRINGES[syr] ? SYRINGES[syr] : SYRINGES['U-100'];
  syr = SYRINGES[syr] ? syr : 'U-100';
  cap = syringeCap(syr, cap);
  const tick = S.tick[cap];
  const reading = S.unitsPerMl ? volMl * S.unitsPerMl : volMl;
  const capReading = S.unitsPerMl ? cap * S.unitsPerMl : cap;
  const ticks = Math.round(reading / tick);
  const snapped = +(ticks * tick).toFixed(4);
  const snapMl = S.unitsPerMl ? snapped / S.unitsPerMl : snapped;
  return {
    syr, cap, unit: S.unit, reading, capReading, tick, ticks, snapped, snapMl,
    roundErrPct: volMl ? Math.abs(snapMl - volMl) / volMl * 100 : 0,
    over: reading > capReading + 1e-9
  };
}

function checkBac(bac, label, errors, warnings) {
  if (!(bac > 0)) { errors.push(`${label}: add bacteriostatic water (mL).`); return false; }
  if (bac < LIMITS.bacHard[0] || bac > LIMITS.bacHard[1]) { errors.push(`${label}: ${bac} mL of water is outside a workable range (${LIMITS.bacHard[0]}–${LIMITS.bacHard[1]} mL).`); return false; }
  if (bac < LIMITS.bacTypical[0] || bac > LIMITS.bacTypical[1]) warnings.push(`${label}: ${bac} mL of water is outside the usual ${LIMITS.bacTypical[0]}–${LIMITS.bacTypical[1]} mL. Double-check the vial label.`);
  return true;
}

/* One compound: concentration per mL plus its requested dose, both in base units. */
function compoundRow(c, bac, errors, warnings) {
  const name = (c.name || 'Compound').trim() || 'Compound';
  const amt = toBase(c.amt, c.unit);
  if (!amt) { errors.push(`${name}: choose mg, mcg or IU for the vial.`); return null; }
  const [lo, hi] = LIMITS.vial[amt.dim];
  if (!(amt.v > 0)) { errors.push(`${name}: enter the vial amount.`); return null; }
  if (amt.v < lo || amt.v > hi) { errors.push(`${name}: ${fmtAmt(amt.v, amt.dim)} is outside the supported vial range (${fmtAmt(lo, amt.dim)}–${fmtAmt(hi, amt.dim)}).`); return null; }
  const row = { name, dim: amt.dim, amt: amt.v, conc: bac > 0 ? amt.v / bac : 0, bac, dose: null, volMl: 0, dosesPerVial: 0 };
  if (c.dose != null && c.dose !== '') {
    const ds = toBase(c.dose, c.doseUnit || (amt.dim === 'iu' ? 'iu' : 'mcg'));
    if (!ds) { errors.push(`${name}: choose a dose unit.`); return row; }
    if (ds.dim !== amt.dim) { errors.push(`${name}: unit mismatch. A vial in ${amt.dim === 'iu' ? 'IU' : 'mg/mcg'} needs a dose in ${amt.dim === 'iu' ? 'IU' : 'mg or mcg'}.`); return row; }
    if (!(ds.v > 0)) { errors.push(`${name}: enter a dose above zero.`); return row; }
    if (ds.v > amt.v) { errors.push(`${name}: the dose (${fmtAmt(ds.v, ds.dim)}) is more than the whole vial (${fmtAmt(amt.v, amt.dim)}).`); return row; }
    row.dose = ds.v;
    row.volMl = row.conc > 0 ? ds.v / row.conc : 0;
    row.dosesPerVial = Math.floor(amt.v / ds.v + 1e-9);
  }
  return row;
}

/* mixCalc
   mode 'single'  : one compound in one vial
   mode 'blend'   : 2+ compounds reconstituted together in one vial; the draw is sized by the `target` compound,
                    every other compound's per-draw dose follows from its concentration
   mode 'syringe' : 2+ separate vials (each with its own `bac`) drawn into one syringe; volumes add up
*/
function mixCalc(o) {
  const mode = o.mode || 'single', errors = [], warnings = [], rows = [];
  const syr = SYRINGES[o.syr] ? o.syr : 'U-100', cap = syringeCap(syr, o.cap || 1);
  const list = (o.compounds || []).filter(Boolean);
  if (!list.length) errors.push('Add at least one compound.');
  if (mode !== 'single' && list.length < 2) warnings.push('Add a second compound to build a blend.');
  let volMl = 0;
  if (mode === 'syringe') {
    list.forEach((c, i) => {
      const nm = c.name || `Compound ${i + 1}`;
      if (!checkBac(+c.bac, nm, errors, warnings)) return;
      const r = compoundRow(c, +c.bac, errors, warnings);
      if (r) { rows.push(r); volMl += r.volMl; }
    });
  } else {
    const bac = +o.bac;
    if (checkBac(bac, 'Vial', errors, warnings)) {
      const src = mode === 'single' ? list.slice(0, 1) : list;
      const t = mode === 'single' ? 0 : Math.min(Math.max(0, o.target | 0), src.length - 1);
      src.forEach((c, i) => { const r = compoundRow(i === t ? c : { ...c, dose: null }, bac, errors, warnings); if (r) rows.push(r); });
      const tr = rows[t];
      if (tr && tr.dose != null) {
        volMl = tr.volMl;
        rows.forEach((r, i) => {
          if (i === t) return;
          r.dose = r.conc * volMl; r.volMl = volMl; r.derived = true;
          r.dosesPerVial = r.dose > 0 ? Math.floor(r.amt / r.dose + 1e-9) : 0;
        });
        if (mode === 'blend') rows.forEach(r => { r.dosesPerVial = tr.dosesPerVial; });
      }
    }
  }
  const read = syringeRead(volMl, syr, cap);
  if (!errors.length && volMl > 0) {
    if (read.over) warnings.push(`That's more than your ${cap} mL syringe holds (${+read.capReading.toFixed(2)}${read.unit === 'mL' ? ' mL' : 'u'} max). Use a larger syringe, a more concentrated mix, or split the dose.`);
    if (volMl < LIMITS.minDrawMl || read.ticks < 2) warnings.push('Very small draw: hard to measure accurately. Consider more water for a weaker mix, or a finer syringe.');
    if (read.roundErrPct > 5) warnings.push(`The nearest mark on this syringe is about ${read.roundErrPct.toFixed(0)}% off the exact volume.`);
  }
  const dosesPerVial = rows.length ? Math.min(...rows.map(r => r.dosesPerVial || 0)) : 0;
  return { ok: !errors.length && volMl > 0, mode, errors, warnings, rows, volMl, read, syr, cap, dosesPerVial };
}

/* ---------- vial inventory ---------- */
function mxKey(d) { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; }
function mxDate(k) { return k instanceof Date ? k : new Date(k + 'T12:00:00'); }
function addDaysKey(from, days) { const d = mxDate(from); return mxKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)); }
function vialConcs(v) { return (v.compounds || []).map(c => { const b = toBase(c.amt, c.unit); return { name: c.name, dim: b ? b.dim : null, conc: b && v.bac > 0 ? b.v / v.bac : 0 }; }); }
/* mL for one dose given as a string like "250 mcg" (falls back to the vial's saved per-dose amount). */
function vialDrawMl(v, doseStr) {
  const cs = vialConcs(v);
  const tryDose = (amt, unit) => { const b = toBase(amt, unit); if (!b || !(b.v > 0)) return 0; const c = cs.find(x => x.dim === b.dim && x.conc > 0); return c ? b.v / c.conc : 0; };
  if (doseStr) { const m = /([\d.]+)\s*(mg|mcg|µg|ug|iu)\b/i.exec(doseStr); if (m) { const ml = tryDose(+m[1], m[2]); if (ml > 0) return ml; } }
  return tryDose(v.doseAmt, v.doseUnit);
}
function vialStatus(v, dosesPerWeek, today = new Date()) {
  const doseMl = vialDrawMl(v);
  const totalDoses = doseMl ? Math.floor(v.bac / doseMl + 1e-9) : 0;
  const remainingDoses = doseMl ? Math.floor(v.remainingMl / doseMl + 1e-9) : 0;
  let depletion = null, reorder = null;
  if (dosesPerWeek > 0 && doseMl) {
    const days = Math.ceil(remainingDoses / dosesPerWeek * 7);
    depletion = addDaysKey(today, days);
    reorder = addDaysKey(today, Math.max(0, days - (v.leadDays == null ? 7 : v.leadDays)));
  }
  const useBy = v.useWithinDays && v.reconDate ? addDaysKey(v.reconDate, v.useWithinDays) : null;
  const tk = mxKey(today);
  return {
    doseMl, totalDoses, remainingDoses, pct: v.bac ? Math.max(0, Math.min(1, v.remainingMl / v.bac)) : 0,
    depletion, reorder, useBy,
    reorderNow: !!reorder && reorder <= tk, expired: !!useBy && useBy < tk, empty: v.remainingMl <= 1e-6 || (doseMl > 0 && remainingDoses === 0)
  };
}
/* Takes `ml` out of a vial; returns how much was actually removed. */
function decrementVial(v, ml) {
  const before = v.remainingMl;
  v.remainingMl = Math.max(0, +(v.remainingMl - ml).toFixed(4));
  if (v.remainingMl <= 1e-6) v.status = 'empty';
  return +(before - v.remainingMl).toFixed(4);
}

/* ---------- titration & cycles ---------- */
function dayIndex(x) { const d = mxDate(x); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
function weeksSince(startKey, date) { return Math.floor((dayIndex(date) - dayIndex(startKey)) / 7); }
/* Titration: [{weeks, dose}] phases from `start`; the last phase is maintenance and continues. */
function titrationDose(it, date = new Date()) {
  const t = it.titration;
  if (!t || !t.phases || !t.phases.length || !t.start) return { dose: it.dose, phase: 0 };
  const w = weeksSince(t.start, date), n = t.phases.length;
  if (w < 0) return { dose: t.phases[0].dose, phase: 1, of: n, before: true, weekInPhase: 0 };
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const p = t.phases[i]; acc += +p.weeks || 0;
    if (w < acc) return { dose: p.dose, phase: i + 1, of: n, weekInPhase: w - (acc - p.weeks) + 1, weeks: +p.weeks };
  }
  return { dose: t.phases[n - 1].dose, phase: n, of: n, maint: true };
}
/* Cycle: {on, off, start} in weeks. Off weeks pause the schedule. */
function cycleState(it, date = new Date()) {
  const c = it.cycle;
  if (!c || !(c.on > 0) || !c.start) return { on: true, none: true };
  const w = weeksSince(c.start, date);
  if (w < 0) return { on: false, before: true, startsIn: -w };
  const len = c.on + (+c.off || 0), pos = w % len;
  return pos < c.on ? { on: true, week: pos + 1, of: c.on } : { on: false, week: pos - c.on + 1, of: +c.off, resumes: addDaysKey(c.start, (w - pos + len) * 7) };
}
function scheduledOn(it, date) { const d = mxDate(date); return (it.days || []).includes(d.getDay()) && cycleState(it, d).on; }

/* ---------- injection-site rotation (least recently used first) ---------- */
function siteRotation(sites, logs) {
  const last = {};
  (logs || []).forEach(l => { if (l.site && (!last[l.site] || l.ts > last[l.site])) last[l.site] = l.ts; });
  const ranked = sites.map((site, i) => ({ site, last: last[site] || null, i }))
    .sort((a, b) => (a.last ? 1 : 0) - (b.last ? 1 : 0) || (a.last && b.last ? (a.last < b.last ? -1 : a.last > b.last ? 1 : 0) : 0) || a.i - b.i);
  return { next: ranked.length ? ranked[0].site : null, ranked, last };
}
