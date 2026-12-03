/* ==========================================================================
   Modus bloodwork: biomarker catalog, range flags, and the lab-report
   extraction hook.
   Reference ranges are typical adult-male US lab ranges (TRT-focused) and
   vary by lab, age and sex. Always defer to the range printed on your report.
   "Optimal" ranges are commonly cited optimization targets, not diagnostic.
   ========================================================================== */
const BIOMARKER_CATS = ['Hormones', 'Blood count', 'Prostate & growth', 'Thyroid', 'Lipids', 'Metabolic', 'Liver & kidney'];
const BIOMARKERS = [
  { id: 'tt',   name: 'Total Testosterone', unit: 'ng/dL',      cat: 'Hormones',          ref: [264, 916],   opt: [600, 900] },
  { id: 'ft',   name: 'Free Testosterone',  unit: 'pg/mL',      cat: 'Hormones',          ref: [8.7, 25.1],  opt: [15, 25] },
  { id: 'e2',   name: 'Estradiol (E2)',     unit: 'pg/mL',      cat: 'Hormones',          ref: [7.6, 42.6],  opt: [20, 35] },
  { id: 'shbg', name: 'SHBG',               unit: 'nmol/L',     cat: 'Hormones',          ref: [16.5, 55.9], opt: [20, 40] },
  { id: 'lh',   name: 'LH',                 unit: 'mIU/mL',     cat: 'Hormones',          ref: [1.7, 8.6],   opt: [3, 8] },
  { id: 'fsh',  name: 'FSH',                unit: 'mIU/mL',     cat: 'Hormones',          ref: [1.5, 12.4],  opt: [3, 8] },
  { id: 'hct',  name: 'Hematocrit',         unit: '%',          cat: 'Blood count',       ref: [37.5, 51.0], opt: [42, 50] },
  { id: 'hgb',  name: 'Hemoglobin',         unit: 'g/dL',       cat: 'Blood count',       ref: [13.0, 17.7], opt: [14, 17] },
  { id: 'rbc',  name: 'RBC',                unit: 'x10^6/µL',   cat: 'Blood count',       ref: [4.14, 5.80], opt: [4.5, 5.5] },
  { id: 'psa',  name: 'PSA',                unit: 'ng/mL',      cat: 'Prostate & growth', ref: [0, 4.0],     opt: [0, 2.5] },
  { id: 'igf1', name: 'IGF-1',              unit: 'ng/mL',      cat: 'Prostate & growth', ref: [98, 282],    opt: [150, 250] },
  { id: 'tsh',  name: 'TSH',                unit: 'µIU/mL',     cat: 'Thyroid',           ref: [0.45, 4.5],  opt: [0.5, 2.5] },
  { id: 'ft3',  name: 'Free T3',            unit: 'pg/mL',      cat: 'Thyroid',           ref: [2.0, 4.4],   opt: [3.0, 4.2] },
  { id: 'ft4',  name: 'Free T4',            unit: 'ng/dL',      cat: 'Thyroid',           ref: [0.82, 1.77], opt: [1.0, 1.5] },
  { id: 'tc',   name: 'Total Cholesterol',  unit: 'mg/dL',      cat: 'Lipids',            ref: [100, 199],   opt: [120, 180] },
  { id: 'hdl',  name: 'HDL',                unit: 'mg/dL',      cat: 'Lipids',            ref: [40, null],   opt: [50, 90] },
  { id: 'ldl',  name: 'LDL',                unit: 'mg/dL',      cat: 'Lipids',            ref: [0, 99],      opt: [0, 90] },
  { id: 'tg',   name: 'Triglycerides',      unit: 'mg/dL',      cat: 'Lipids',            ref: [0, 149],     opt: [0, 100] },
  { id: 'glu',  name: 'Fasting Glucose',    unit: 'mg/dL',      cat: 'Metabolic',         ref: [70, 99],     opt: [75, 90] },
  { id: 'a1c',  name: 'HbA1c',              unit: '%',          cat: 'Metabolic',         ref: [4.8, 5.6],   opt: [4.8, 5.3] },
  { id: 'ast',  name: 'AST',                unit: 'IU/L',       cat: 'Liver & kidney',    ref: [0, 40],      opt: [10, 30] },
  { id: 'alt',  name: 'ALT',                unit: 'IU/L',       cat: 'Liver & kidney',    ref: [0, 44],      opt: [10, 30] },
  { id: 'cr',   name: 'Creatinine',         unit: 'mg/dL',      cat: 'Liver & kidney',    ref: [0.76, 1.27], opt: [0.8, 1.2] },
  { id: 'egfr', name: 'eGFR',               unit: 'mL/min/1.73m²', cat: 'Liver & kidney', ref: [60, null],   opt: [90, null] }
];
const BIOMARKER_BY_ID = Object.fromEntries(BIOMARKERS.map(b => [b.id, b]));
const FLAG_META = {
  low:     { label: 'Low',     color: 'var(--orange)' },
  normal:  { label: 'Normal',  color: '#a9aeab' },
  optimal: { label: 'Optimal', color: 'var(--green)' },
  high:    { label: 'High',    color: '#c1666b' }
};
const rangeText = r => r[1] == null ? `≥ ${r[0]}` : r[0] === 0 ? `< ${r[1]}` : `${r[0]}–${r[1]}`;

/* low < ref.lo ; high > ref.hi ; optimal inside opt ; otherwise normal. A result may carry its own lab range (refLo/refHi). */
function flagBiomarker(id, value, override) {
  const b = BIOMARKER_BY_ID[id], v = +value;
  if (!b || !isFinite(v)) return null;
  const lo = override && override.refLo != null ? +override.refLo : b.ref[0];
  const hi = override && override.refHi != null ? +override.refHi : b.ref[1];
  if (lo != null && v < lo) return 'low';
  if (hi != null && v > hi) return 'high';
  const [olo, ohi] = b.opt;
  if ((olo == null || v >= olo) && (ohi == null || v <= ohi)) return 'optimal';
  return 'normal';
}

/* Extraction hook. Today it returns "unavailable". When the cloud backend lands, set
   LabBackend.extract = async (fileMeta) => ({ values: [{ marker: 'tt', value: 612 }, ...], date, provider })
   (for example a Supabase Edge Function doing OCR) and the upload flow pre-fills the review form. */
const LabBackend = { extract: null };
const EXTRACT_PENDING_MSG = 'Auto-extract coming when cloud backend is connected — enter or review values below.';
async function extractLabReport(fileMeta) {
  if (typeof LabBackend.extract === 'function') {
    try {
      const r = await LabBackend.extract(fileMeta) || {};
      const values = (r.values || []).filter(x => BIOMARKER_BY_ID[x.marker] && isFinite(+x.value));
      return { status: 'ok', values, date: r.date || null, provider: r.provider || null, message: 'Values were read from your report. Review each one before saving.' };
    } catch (e) {
      return { status: 'error', values: [], message: 'Auto-extract failed. Enter or review values below.' };
    }
  }
  return { status: 'unavailable', values: [], message: EXTRACT_PENDING_MSG };
}
