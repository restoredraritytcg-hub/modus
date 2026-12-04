/* Modus demo dataset — a fully populated, realistic sample profile for the hosted demo.
 *
 * buildDemoState(st, now) takes a freshly seeded state and returns it enriched with:
 * a filled-in profile, five protocol compounds (incl. an IU compound, a titration and an on/off cycle),
 * saved vials whose remaining volume comes from the logged draws, 30 days of dose logs with rotating
 * injection sites, 30 days of meals / hydration / cardio / steps, three bloodwork panels (Low, Normal,
 * Optimal and High flags, with trends) and an "uploaded" PDF report entry. Dates are relative to `now`,
 * so the demo always looks current. Pure logic: no DOM. Used by ?demo=1, "Try the demo" and
 * "Load demo data"; the normal first launch never touches it.
 */
const DEMO_LAB_PDF_ID = 'demo_lab_pdf';
const demoKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const demoRand = (k, i) => { const x = Math.sin(k * 12.9898 + i * 78.233) * 43758.5453; return Math.abs(x - Math.floor(x)); };

const DEMO_MEALS = [
  { name: 'Greek yogurt, berries & granola', sh: [.24, .2, .26, .2] },
  { name: 'Three eggs, oats & banana', sh: [.26, .22, .3, .26] },
  { name: 'Chicken, rice & greens', sh: [.34, .38, .32, .26] },
  { name: 'Chipotle chicken burrito bowl', sh: [.32, .3, .3, .34] },
  { name: 'Steak & sweet potato', sh: [.34, .36, .28, .34] },
  { name: 'Salmon, quinoa & asparagus', sh: [.3, .28, .26, .34] },
  { name: 'Turkey chili', sh: [.28, .3, .3, .2] },
  { name: 'Whey shake & almonds', sh: [.16, .2, .06, .16] }
];

function buildDemoState(st, now) {
  now = now || new Date();
  const y = now.getFullYear(), mo = now.getMonth(), dd = now.getDate();
  const dayAt = (n, h = 0, m = 0) => new Date(y, mo, dd - n, h, m);
  const ago = n => demoKey(dayAt(n));
  const sites = (typeof SITES !== 'undefined') ? SITES : { hormone: ['Left glute', 'Right glute', 'Left delt', 'Right delt', 'Left quad', 'Right quad'], peptide: ['Abdomen left', 'Abdomen right', 'Thigh left', 'Thigh right'] };

  st.onboarded = true;
  st.consent = { accepted: false, at: null }; // the not-medical-advice notice still shows once
  st.demo = true;
  st.startDate = ago(30);
  st.manual = {};

  /* ---------- targets (mirrored into the legacy goal fields the screens read) ---------- */
  const T = { cal: 2400, p: 190, c: 230, f: 75, steps: 12000, water: 120, sleep: 8, cardio: 30, trainDays: 4 };
  st.goals = { cal: T.cal, p: T.p, c: T.c, f: T.f };
  st.steps = { count: 9860, goal: T.steps };
  st.hyd.goal = T.water; st.cardioGoal = T.cardio;

  /* ---------- protocol ---------- */
  st.items = [
    { id: 'trt', name: 'TRT (Testosterone Cypionate)', kind: 'hormone', dose: '100 mg', days: [1, 4], time: '09:00' },
    { id: 'hcg', name: 'HCG', kind: 'hormone', dose: '250 IU', days: [2, 4, 6], time: '09:00' },
    { id: 'bpc', name: 'BPC-157', kind: 'peptide', dose: '250 mcg', days: [0, 1, 2, 3, 4, 5, 6], time: '08:00', cycle: { on: 8, off: 2, start: ago(28) } },
    { id: 'tb5', name: 'TB-500', kind: 'peptide', dose: '2 mg', days: [1, 4], time: '20:00', titration: { start: ago(21), phases: [{ weeks: 2, dose: '1 mg' }, { weeks: 2, dose: '2 mg' }, { weeks: 4, dose: '2.5 mg' }] } },
    { id: 'ipa', name: 'CJC-1295 + Ipamorelin', kind: 'peptide', dose: '100 mcg', days: [1, 2, 3, 4, 5], time: '21:30' }
  ];

  /* ---------- vials (remaining volume is worked out from the logged draws below) ---------- */
  const mkVial = (o) => ({ perWeek: null, status: 'active', sample: false, useWithinDays: 28, leadDays: 7, ...o });
  const vials = [
    mkVial({ id: 'v_trt', name: 'Test Cyp 200 mg/mL · 10 mL', itemId: 'trt', compounds: [{ name: 'Testosterone Cypionate', amt: 2000, unit: 'mg' }], bac: 10, reconDate: ago(30), doseAmt: 100, doseUnit: 'mg', useWithinDays: null }),
    mkVial({ id: 'v_hcg', name: 'HCG 5,000 IU', itemId: 'hcg', compounds: [{ name: 'HCG', amt: 5000, unit: 'iu' }], bac: 5, reconDate: ago(21), doseAmt: 250, doseUnit: 'iu' }),
    mkVial({ id: 'v_bpc', name: 'BPC-157 5 mg', itemId: 'bpc', compounds: [{ name: 'BPC-157', amt: 5, unit: 'mg' }], bac: 2, reconDate: ago(8), doseAmt: 250, doseUnit: 'mcg' }),
    mkVial({ id: 'v_tb5', name: 'TB-500 10 mg', itemId: 'tb5', compounds: [{ name: 'TB-500', amt: 10, unit: 'mg' }], bac: 4, reconDate: ago(18), doseAmt: 2, doseUnit: 'mg' }),
    mkVial({ id: 'v_ipa', name: 'CJC-1295 / Ipamorelin 2 mg + 2 mg', itemId: 'ipa', compounds: [{ name: 'CJC-1295 (no DAC)', amt: 2, unit: 'mg' }, { name: 'Ipamorelin', amt: 2, unit: 'mg' }], bac: 2, reconDate: ago(10), doseAmt: 100, doseUnit: 'mcg' })
  ];

  /* ---------- 30 days of dose logs, rotating injection sites, vial draws ---------- */
  const logs = [], cnt = {}, used = {};
  let n = 0;
  for (let k = 30; k >= 0; k--) {
    const d = dayAt(k);
    st.items.forEach((it, ix) => {
      if (!scheduledOn(it, d)) return;
      const [h, m] = it.time.split(':').map(Number);
      if (k === 0 && h >= 12) return;                        // today: the morning doses are done, the evening ones are still to come
      if (k > 0 && demoRand(k, ix + 1) < 0.08) return;       // a realistic missed dose now and then
      const dose = titrationDose(it, d).dose;
      const s = sites[it.kind]; cnt[it.id] = cnt[it.id] || 0;
      const lg = { id: 'l' + (n++), item: it.id, date: demoKey(d), ts: new Date(y, mo, dd - k, h, m + Math.round(demoRand(k, ix) * 12)).toISOString(), site: s[cnt[it.id]++ % s.length], note: '', dose };
      const v = vials.find(x => x.itemId === it.id);
      if (v && lg.date >= v.reconDate) {
        const ml = +vialDrawMl(v, dose).toFixed(4);
        if (ml > 0) { lg.vialId = v.id; lg.ml = ml; used[v.id] = (used[v.id] || 0) + ml; }
      }
      logs.push(lg);
    });
  }
  vials.forEach(v => { v.remainingMl = Math.max(0, +(v.bac - (used[v.id] || 0)).toFixed(3)); });
  st.logs = logs;
  st.vials = vials;

  /* ---------- profile ---------- */
  st.profile = {
    name: 'Alex Morgan', dob: demoKey(new Date(y - 38, 5, 14)), sex: 'male', heightIn: 71, activity: 'moderate',
    startWeight: st.metrics.weight[0].v, goalWeight: 195, startBf: st.metrics.bf[0].v, goalBf: 12,
    targets: { ...T },
    medical: { prescriber: 'Dr. Priya Raman', clinic: 'Lakeshore Men’s Health', goals: 'Lean mass, recovery and energy; keep hematocrit and estradiol in range.', allergies: 'None known', notes: 'Trough labs every ~12 weeks. Rotate injection sites; no NSAIDs in the 2 hours before a draw.' },
    prefs: { units: 'imperial', syringe: 'U-100', foodApiProxyUrl: '', reminders: { doses: true, water: true, checkin: true, labs: true } }
  };

  /* ---------- 30 days of meals, hydration, cardio, steps ---------- */
  const wd = new Set(st.workoutHistory.map(w => w.date));
  const cardioTypes = [['Incline walk', 3.5, 9], ['Bike', 14, 8], ['Run', 6, 11], ['Walk', 3.2, 5]];
  const dayLog = {};
  for (let k = 30; k >= 1; k--) {
    const key = ago(k), r = i => demoRand(k, i + 40);
    const cal = Math.round(T.cal * (0.8 + r(1) * 0.3));
    const picks = [1 + Math.floor(r(2) * 2) - 1, 2 + Math.floor(r(3) * 4), 2 + Math.floor(r(4) * 6)].map(i => DEMO_MEALS[i % DEMO_MEALS.length]);
    const sh = [.3, .4, .3];
    const meals = picks.map((m, i) => ({ id: 'dm' + k + 'x' + i, name: m.name, cal: Math.round(cal * sh[i]), p: Math.round(T.p * sh[i] * (.85 + r(5 + i) * .25)), c: Math.round(T.c * sh[i] * (.8 + r(8 + i) * .3)), f: Math.round(T.f * sh[i] * (.8 + r(11 + i) * .35)), t: ['8:15 AM', '1:10 PM', '7:30 PM'][i], eaten: true }));
    const oz = Math.round(T.water * (0.7 + r(14) * 0.4) / 8) * 8;
    const cm = r(15) > 0.4 ? 30 : r(15) > 0.2 ? 20 : 0, ct = cardioTypes[Math.floor(r(16) * cardioTypes.length)];
    dayLog[key] = {
      meals, hyd: [{ oz: Math.round(oz * .4), t: '9:30 AM' }, { oz: Math.round(oz * .35), t: '2:00 PM' }, { oz: oz - Math.round(oz * .4) - Math.round(oz * .35), t: '6:45 PM' }],
      cardio: cm ? [{ type: ct[0], mins: cm, mi: +(cm * ct[1] / 60).toFixed(1), cal: cm * ct[2] }] : [],
      supps: { done: r(17) > 0.25 ? 7 : 5, total: 7 }, steps: (st.metrics.steps.find(x => x.d === key) || { v: Math.round(8800 + r(18) * 3500) }).v, workout: wd.has(key),
      goals: { cal: T.cal, water: T.water, cardio: T.cardio }
    };
  }
  st.dayLog = dayLog;

  /* ---------- today ---------- */
  st.meals = [
    { id: 'tm1', name: 'Three eggs, oats & banana', cal: 640, p: 46, c: 72, f: 20, t: '8:15 AM', eaten: true, col: 0 },
    { id: 'tm2', name: 'Chipotle chicken burrito bowl', cal: 745, p: 52, c: 76, f: 24, t: '1:10 PM', eaten: true, col: 1 },
    { id: 'tm3', name: 'Salmon, quinoa & asparagus', cal: 720, p: 55, c: 52, f: 31, t: '7:30 PM', eaten: false, col: 2 }
  ];
  st.hyd.log = [{ oz: 20, t: '7:50 AM' }, { oz: 24, t: '10:15 AM' }, { oz: 24, t: '12:40 PM' }, { oz: 16, t: '3:30 PM' }, { oz: 16, t: '5:05 PM' }];
  st.cardio = [{ type: 'Incline walk', mins: 30, mi: 2.1, cal: 310 }];

  /* ---------- bloodwork: three panels, newest has Low / Normal / Optimal / High ---------- */
  const panels = [
    { id: 'lr_d1', age: 118, name: 'Baseline panel', provider: 'Quest Diagnostics', notes: 'Before starting the protocol', v: { tt: 245, ft: 6.4, e2: 19, shbg: 44, lh: 4.2, fsh: 5.1, hct: 44.6, hgb: 14.8, rbc: 4.9, psa: 0.8, igf1: 128, tsh: 2.4, ft3: 2.9, ft4: 1.15, tc: 205, hdl: 38, ldl: 128, tg: 168, glu: 98, a1c: 5.5, ast: 24, alt: 31, cr: 1.0, egfr: 96 } },
    { id: 'lr_d2', age: 62, name: '8-week follow-up', provider: 'Labcorp', notes: 'Trough draw', v: { tt: 640, ft: 17.1, e2: 33, shbg: 36, lh: 0.9, fsh: 0.9, hct: 48.8, hgb: 16.1, rbc: 5.3, psa: 0.9, igf1: 191, tsh: 2.0, ft3: 3.3, ft4: 1.2, tc: 188, hdl: 45, ldl: 112, tg: 124, glu: 92, a1c: 5.4, ast: 27, alt: 32, cr: 1.08, egfr: 91 } },
    { id: 'lr_d3', age: 12, name: 'Quarterly panel (PDF)', provider: 'Labcorp', notes: 'Trough draw · uploaded report', v: { tt: 948, ft: 24.8, e2: 46, shbg: 28, lh: 0.3, fsh: 0.4, hct: 52.1, hgb: 17.2, rbc: 5.8, psa: 1.1, igf1: 236, tsh: 1.8, ft3: 3.6, ft4: 1.3, tc: 176, hdl: 52, ldl: 98, tg: 92, glu: 89, a1c: 5.2, ast: 26, alt: 27, cr: 1.12, egfr: 88 } }
  ];
  const reports = [], results = [];
  panels.forEach(p => {
    const up = p.id === 'lr_d3';
    reports.push({ id: p.id, fileId: up ? DEMO_LAB_PDF_ID : null, name: up ? 'Labcorp_Quarterly_Panel.pdf' : p.name, mime: up ? 'application/pdf' : '', size: up ? demoLabPdfText().length : 0, date: ago(p.age), provider: p.provider, notes: p.notes, addedAt: new Date(y, mo, dd - p.age, 18, 0).toISOString(), extract: up ? { status: 'unavailable', message: (typeof EXTRACT_PENDING_MSG !== 'undefined' ? EXTRACT_PENDING_MSG : '') } : null });
    Object.keys(p.v).forEach(m => results.push({ id: p.id + '_' + m, marker: m, value: p.v[m], date: ago(p.age), reportId: p.id }));
  });
  st.labs = { reports, results };
  return st;
}

/* A tiny valid one-page PDF, so the demo's "uploaded report" has a real file that opens. */
function demoLabPdfText() {
  const lines = ['Modus demo lab report (sample data, not a real result)', 'Labcorp - Quarterly panel', 'Total Testosterone 948 ng/dL   Estradiol 46 pg/mL   Hematocrit 52.1 %'];
  const stream = 'BT /F1 13 Tf 50 740 Td 18 TL ' + lines.map(l => '(' + l.replace(/[()\\]/g, '') + ') Tj T*').join(' ') + ' ET';
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let out = '%PDF-1.4\n'; const off = [];
  objs.forEach((o, i) => { off.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  const xr = out.length;
  out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF\n';
  return out;
}
/* Stores the demo PDF in the BlobStore (memory fallback in Node). Safe to call more than once. */
async function putDemoBlobs(blobs) {
  try {
    if (typeof Blob === 'undefined' || !blobs) return false;
    if (await blobs.has(DEMO_LAB_PDF_ID)) return true;
    const txt = demoLabPdfText();
    await blobs.put(DEMO_LAB_PDF_ID, new Blob([txt], { type: 'application/pdf' }), { name: 'Labcorp_Quarterly_Panel.pdf', type: 'application/pdf', size: txt.length });
    return true;
  } catch (e) { return false; }
}
