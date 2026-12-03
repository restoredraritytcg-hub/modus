// Headless smoke test for Modus. No dependencies: stubs the few browser APIs the
// app touches, loads lib/*.js + app.js exactly as index.html does, then renders
// every screen and exercises the main actions and the dosing / lab / export math.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const els = {};
const mkEl = () => ({
  innerHTML: '', hidden: false, scrollTop: 0, value: '', dataset: {}, textContent: '',
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {}, contains() { return true; }, setAttribute() {}, querySelector() { return null; },
  parentElement: { querySelectorAll: () => [] },
});
global.document = {
  querySelector: (s) => els[s] || (els[s] = mkEl()),
  getElementById: (id) => els['#' + id] || (els['#' + id] = mkEl()),
  addEventListener() {},
};
const lsData = new Map();
global.localStorage = {
  getItem: (k) => (lsData.has(k) ? lsData.get(k) : null),
  setItem: (k, v) => lsData.set(k, String(v)),
  removeItem: (k) => lsData.delete(k),
};
global.setInterval = () => 0;
global.setTimeout = () => 0;

// Same order as the <script> tags in index.html.
const FILES = ['lib/storage.js', 'lib/mixer.js', 'lib/biomarkers.js', 'lib/export.js', 'app.js'];
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const workflow = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
const appSrc = FILES.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');

async function TESTS() {
const results = [];
const check = (name, cond) => { results.push([name, !!cond]); };
const fake = (a, d = {}) => act(a, { dataset: d, parentElement: { querySelectorAll: () => [] } }, { target: {} });
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const setv = (id, v) => { document.getElementById(id).value = v; };
const scr = () => $('#screen').innerHTML;
const sheet = () => $('#sheet').innerHTML;

// ---------------- original 34 checks ----------------
// First launch shows setup, with no tab bar
check('first launch shows setup', !S.onboarded);
render(true);
check('welcome screen renders', $('#screen').innerHTML.includes('WELCOME'));
check('tab bar hidden during setup', $('#tabs').innerHTML === '');

// Not-medical-advice consent on first launch
check('consent modal shows on first launch', ui.sheet && ui.sheet.type === 'consent' && sheet().includes('not medical advice'));
fake('closesheet', { force: '1' });
check('consent cannot be dismissed without acknowledging', ui.sheet && ui.sheet.type === 'consent');
fake('consentok');
check('consent acknowledgement saved', S.consent.accepted === true && !!S.consent.at && !ui.sheet);

// Walk through setup
fake('obnext');
document.getElementById('f_ob_name').value = 'Test Peptide';
document.getElementById('f_ob_dose').value = '250 mcg';
document.getElementById('f_ob_time').value = '07:00';
fake('obadd');
check('compound added in setup', ui.ob.items.length === 1);
fake('obnext');
document.getElementById('f_ob_cal').value = '2500';
document.getElementById('f_ob_p').value = '190';
document.getElementById('f_ob_c').value = '200';
document.getElementById('f_ob_f').value = '80';
document.getElementById('f_ob_water').value = '100';
document.getElementById('f_ob_cardio').value = '20';
document.getElementById('f_ob_steps').value = '12000';
document.getElementById('f_ob_sleep').value = '7.5';
document.getElementById('f_ob_uname').value = 'Sam';
fake('obnext');
fake('obfinish');
check('setup completes', S.onboarded);
check('goals applied', S.goals.cal === 2500 && S.hyd.goal === 100 && S.steps.goal === 12000);
check('compound replaces sample protocol', S.items.length === 1 && S.items[0].name === 'Test Peptide');
check('onboarding goals land in profile', S.profile.targets.cal === 2500 && S.profile.targets.sleep === 7.5 && S.profile.name === 'Sam');

// Every screen renders
const subs = {
  today: [null],
  protocol: ['schedule', 'supps', 'calc', 'vials', 'sites', 'history', 'calendar'],
  training: ['workout', 'cardio', 'steps', 'history'],
  nutrition: ['track', 'meals', 'macros'],
  progress: ['overview', 'trends', 'labs', 'history'],
};
for (const t of Object.keys(subs)) {
  for (const s of subs[t]) {
    ui.tab = t; if (s) ui.sub[t] = s; ui.view = null; render(true);
    check('renders ' + t + (s ? '/' + s : ''), $('#screen').innerHTML.length > 0);
  }
}
ui.view = 'hydration'; render(true);
check('renders hydration', $('#screen').innerHTML.includes('Hydration') || $('#head').innerHTML.includes('Hydration'));
ui.view = 'profile'; render(true);
check('renders profile', scr().includes('Demographics'));
ui.view = null;

// Today: manual completion
ui.tab = 'today'; render(true);
check('six completion circles on Today', ($('#screen').innerHTML.match(/data-a="mantoggle"/g) || []).length === 6);
fake('mantoggle', { k: 'nut' });
check('manual check applies', S.manual.nut === true);
fake('mantoggle', { k: 'nut' });
check('manual check clears', !S.manual.nut);

// Workout flow and history
const histBefore = S.workoutHistory.length;
ui.tab = 'training'; ui.sub.training = 'workout';
fake('neww'); fake('startw', { n: 'Push' });
fake('setdone', { ei: 0, si: 0 });
fake('finishw');
check('finished workout saved to history', S.workoutHistory.length === histBefore + 1);

// Reconstitution calculator: 5 mg vial + 2 mL water, 250 mcg dose -> 0.1 mL -> 10 units
ui.recon = { vial: 5, vu: 'mg', bac: 2, dose: 250, du: 'mcg', cap: 1 };
ui.tab = 'protocol'; ui.sub.protocol = 'calc'; render(true);
check('calculator concentration 2500 mcg/mL', $('#screen').innerHTML.includes('2500.0'));
check('calculator draws 10 units', $('#screen').innerHTML.includes('10.0'));

// Food reference
ui.tab = 'nutrition'; ui.sub.nutrition = 'track';
openSheet({ type: 'meal' });
document.getElementById('f_food').value = 'chicken breast';
fake('fooduse');
check('food reference fills calories', document.getElementById('f_cal').value === 280);
closeSheet();

// Hydration
const oz = water();
fake('water', { oz: 16 });
check('hydration adds ounces', water() === oz + 16);

// Re-run setup, then skip
fake('reonboard');
check('redo setup returns to welcome', S.onboarded === false);
fake('obskip');
check('skip enters app', S.onboarded === true);

// ---------------- storage adapter & migration ----------------
check('default StorageAdapter is localStorage', Store.kind === 'local' && Store.key === 'modus-proto-v1');
check('state persists under modus-proto-v1 as schema v3', lsData.has('modus-proto-v1') && JSON.parse(lsData.get('modus-proto-v1')).v === 3);
const v2 = { v: 2, day: todayKey(), startDate: todayKey(), onboarded: true, items: [], logs: [], supps: [], workout: { status: 'none' }, workoutHistory: [], cardio: [], cardioGoal: 30,
  steps: { count: 0, goal: 10000 }, goals: { cal: 2000, p: 150, c: 200, f: 60 }, meals: [], hyd: { goal: 100, log: [] },
  metrics: { weight: [{ d: todayKey(), v: 200 }], bf: [], sleep: [], steps: [] }, adh: { workouts: 87, cardio: 91 } };
const m3 = migrate(JSON.parse(JSON.stringify(v2)));
check('migrates a v2 save to v3', m3 && m3.v === 3 && m3.profile.targets.cal === 2000 && m3.profile.targets.water === 100 && m3.profile.startWeight === 200 && Array.isArray(m3.vials) && m3.labs.results.length === 0 && m3.consent.accepted === false);
check('migration drops hardcoded adherence', m3.adh === undefined && S.adh === undefined);
check('ignores unknown schema versions', migrate({ v: 99 }) === null && migrate(null) === null);
const memA = createMemoryAdapter(); memA.save({ v: 3, a: 1 });
check('memory StorageAdapter round-trips', memA.load().a === 1);

// ---------------- mixer math ----------------
const r1 = mixCalc({ mode: 'single', syr: 'U-100', cap: 1, bac: 2, compounds: [{ name: 'BPC', amt: 5, unit: 'mg', dose: 250, doseUnit: 'mcg' }] });
check('single vial: 5 mg + 2 mL, 250 mcg = 0.1 mL = 10 units U-100', r1.ok && near(r1.rows[0].conc, 2500) && near(r1.volMl, 0.1) && near(r1.read.reading, 10));
check('single vial: 20 doses per vial', r1.dosesPerVial === 20);
const r2 = mixCalc({ mode: 'single', syr: 'U-100', cap: 1, bac: 5, compounds: [{ name: 'HCG', amt: 5000, unit: 'iu', dose: 250, doseUnit: 'iu' }] });
check('IU (HCG): 5000 IU + 5 mL, 250 IU = 0.25 mL = 25 units U-100', r2.ok && near(r2.rows[0].conc, 1000) && near(r2.volMl, 0.25) && near(r2.read.reading, 25));
const r3 = mixCalc({ mode: 'single', syr: 'U-40', cap: 1, bac: 5, compounds: [{ name: 'HCG', amt: 5000, unit: 'iu', dose: 250, doseUnit: 'iu' }] });
check('U-40 syringe: 0.25 mL reads 10 units, 40u capacity', near(r3.read.reading, 10) && r3.read.capReading === 40);
const r4 = mixCalc({ mode: 'single', syr: 'U-40', cap: 0.5, bac: 2, compounds: [{ amt: 5, unit: 'mg', dose: 250, doseUnit: 'mcg' }] });
check('U-40 syringe: 0.1 mL reads 4 units', near(r4.read.reading, 4) && r4.read.ticks === 4);
const r5 = mixCalc({ mode: 'single', syr: 'mL', cap: 1, bac: 3, compounds: [{ amt: 10, unit: 'mg', dose: 2, doseUnit: 'mg' }] });
check('plain mL syringe: 10 mg + 3 mL, 2 mg = 0.60 mL, 60 ticks of 0.01 mL', near(r5.volMl, 0.6) && near(r5.read.reading, 0.6) && r5.read.unit === 'mL' && r5.read.ticks === 60);
const r6 = mixCalc({ mode: 'single', syr: 'U-100', cap: 0.3, bac: 2, compounds: [{ amt: 5, unit: 'mg', dose: 2, doseUnit: 'mg' }] });
check('syringe overflow warning (80u into a 30u syringe)', r6.read.over && r6.read.capReading === 30 && r6.warnings.some((w) => w.includes('more than your 0.3 mL syringe')));
const r7 = mixCalc({ mode: 'single', bac: 2, compounds: [{ amt: 5, unit: 'mg', dose: 250, doseUnit: 'iu' }] });
check('guardrail: IU dose against a mg vial is rejected', !r7.ok && r7.errors.some((e) => e.includes('unit mismatch')));
const r8 = mixCalc({ mode: 'single', bac: 2, compounds: [{ amt: 5, unit: 'mg', dose: 6, doseUnit: 'mg' }] });
check('guardrail: dose larger than the vial is rejected', !r8.ok && r8.errors.some((e) => e.includes('more than the whole vial')));
const r9 = mixCalc({ mode: 'single', bac: 0, compounds: [{ amt: 5, unit: 'mg', dose: 250, doseUnit: 'mcg' }] });
const r10 = mixCalc({ mode: 'single', bac: 8, compounds: [{ amt: 5, unit: 'mg', dose: 250, doseUnit: 'mcg' }] });
const r11 = mixCalc({ mode: 'single', bac: 2, compounds: [{ amt: 500, unit: 'mg', dose: 250, doseUnit: 'mcg' }] });
check('guardrail: range checks on water and vial amount', !r9.ok && r10.ok && r10.warnings.some((w) => w.includes('outside the usual')) && !r11.ok);
const b1 = mixCalc({ mode: 'blend', syr: 'U-100', cap: 1, bac: 2, target: 0, compounds: [{ name: 'BPC-157', amt: 10, unit: 'mg', dose: 500, doseUnit: 'mcg' }, { name: 'TB-500', amt: 5, unit: 'mg' }] });
check('blend vial: BPC 10 mg + TB-500 5 mg in 2 mL, 500 mcg BPC = 0.1 mL = 10 units', b1.ok && near(b1.volMl, 0.1) && near(b1.read.reading, 10));
check('blend vial: TB-500 follows at 2500 mcg/mL, 250 mcg per draw', b1.rows[1].derived && near(b1.rows[1].conc, 2500) && near(b1.rows[1].dose, 250) && b1.dosesPerVial === 20);
const b2 = mixCalc({ mode: 'syringe', syr: 'U-100', cap: 0.3, compounds: [{ name: 'BPC', amt: 5, unit: 'mg', dose: 250, doseUnit: 'mcg', bac: 2 }, { name: 'HCG', amt: 5000, unit: 'iu', dose: 250, doseUnit: 'iu', bac: 5 }] });
check('syringe mix: 0.10 + 0.25 mL = 35 units, overflows a 0.3 mL syringe', near(b2.volMl, 0.35) && near(b2.read.reading, 35) && b2.read.over);

// calculator UI: IU fill (old bug), syringe types, blend mode, verification
const tp = S.items.find((i) => i.name === 'Test Peptide');
S.items.push({ id: 'hcgT', name: 'HCG', kind: 'hormone', dose: '250 IU', days: [1, 3, 5], time: '09:00' });
ui.tab = 'protocol'; ui.sub.protocol = 'calc'; ui.view = null;
ui.recon = { mode: 'single', vial: 5, vu: 'mg', bac: 5, dose: 250, du: 'mcg', cap: 1, syr: 'U-100', name: '', itemId: null, verified: false };
fake('rfill', { id: 'hcgT' });
check('IU protocol dose fills the calculator (HCG no longer rejected)', ui.recon.du === 'iu' && ui.recon.vu === 'iu' && ui.recon.dose === 250 && ui.recon.vial === 5000);
render(true);
check('calculator renders IU/mL and 25.0 units', scr().includes('1000.0 IU/mL') && scr().includes('25.0'));
fake('rsyr', { v: 'U-40' }); render(true);
check('calculator U-40 reads 10.0 units', ui.recon.syr === 'U-40' && scr().includes('10.0') && scr().includes('U-40 · 1 mL'));
fake('rsyr', { v: 'mL' }); render(true);
check('calculator plain mL reads 0.25 mL', scr().includes('0.25') && scr().includes('Plain mL'));
fake('rsyr', { v: 'U-100' });
fake('rmode', { v: 'blend' }); render(true);
check('blend mode renders compounds', scr().includes('TB-500') && scr().includes('sizes the draw'));
fake('rmode', { v: 'syringe' }); render(true);
check('syringe-mix mode renders', scr().includes('volumes add up'));
fake('rmode', { v: 'single' }); render(true);
check('verification banner on calculated doses', scr().includes('Verify before you draw') && scr().includes('prescriber or pharmacist'));
fake('rsave');
check('saving a mix requires verification', !ui.sheet || ui.sheet.type !== 'vial');

// ---------------- vial inventory ----------------
fake('rfill', { id: tp.id }); ui.recon.bac = 2;
check('fill switches IU back to mass', ui.recon.vu === 'mg' && ui.recon.vial === 5 && ui.recon.du === 'mcg');
fake('rverify');
check('verification toggle', ui.recon.verified === true);
fake('rsave');
check('save-as-vial sheet opens linked to the compound', ui.sheet && ui.sheet.type === 'vial' && ui.vdraft.itemId === tp.id);
const nV = S.vials.length;
fake('savevial');
const vial = S.vials[S.vials.length - 1];
check('vial saved with inventory fields', S.vials.length === nV + 1 && vial.bac === 2 && vial.remainingMl === 2 && vial.reconDate === todayKey() && vial.itemId === tp.id && vial.doseUnit === 'mcg');
let vs = vialStatus(vial, 7);
check('vial: 20 doses of 0.1 mL', vs.totalDoses === 20 && vs.remainingDoses === 20 && near(vs.doseMl, 0.1));
check('vial: depletion and reorder dates', vs.depletion === addDaysKey(new Date(), 20) && vs.reorder === addDaysKey(new Date(), 13) && vs.useBy === addDaysKey(new Date(), 28));
fake('dose', { id: tp.id });
check('dose sheet offers the linked vial', ui.pick.vial === vial.id && sheet().includes('Draw from vial'));
fake('savedose', { id: tp.id });
check('logging a dose decrements the vial', near(vial.remainingMl, 1.9) && vialStatus(vial, 7).remainingDoses === 19);
const lg = S.logs[S.logs.length - 1];
check('dose log records vial and volume', lg.vialId === vial.id && near(lg.ml, 0.1) && lg.dose === '250 mcg');
fake('vialdraw', { id: vial.id });
check('manual "log draw" decrements the vial', near(vial.remainingMl, 1.8));
fake('undodose', { id: tp.id });
check('undoing a dose restores the vial', near(vial.remainingMl, 1.9));
ui.tab = 'protocol'; ui.sub.protocol = 'vials'; render(true);
check('vials tab shows inventory', scr().includes('Doses left') && scr().includes('Reorder by') && scr().includes('19 of 20'));
fake('vialedit', { id: vial.id }); setv('f_v_rem', '0'); fake('savevial'); setv('f_v_rem', '');
check('editing remaining to 0 marks the vial empty', S.vials.find((v) => v.id === vial.id).status === 'empty');

// ---------------- titration, cycles, site rotation ----------------
const ago = (n) => addDaysKey(new Date(), -n);
const tz = { id: 'tz', name: 'Tz', kind: 'peptide', dose: '2.5 mg', days: [0, 1, 2, 3, 4, 5, 6], time: '08:00', titration: { start: ago(21), phases: [{ weeks: 2, dose: '2.5 mg' }, { weeks: 4, dose: '5 mg' }] } };
check('titration: week 4 is phase 2 at 5 mg', titrationDose(tz).dose === '5 mg' && titrationDose(tz).phase === 2);
check('titration: last phase continues as maintenance', titrationDose(tz, addDaysKey(new Date(), 60)).maint === true);
const cy = { id: 'cy', name: 'Cy', kind: 'peptide', dose: '1 mg', days: [0, 1, 2, 3, 4, 5, 6], time: '08:00', cycle: { on: 2, off: 1, start: ago(14) } };
check('cycle: week 3 of 2-on/1-off is off', cycleState(cy).on === false && !scheduledOn(cy, new Date()));
check('cycle: back on the following week', scheduledOn(cy, addDaysKey(new Date(), 7)));
fake('sched', { id: tp.id });
setv('f_tp_w', '2'); setv('f_tp_d', '250 mcg'); fake('tpadd');
setv('f_tp_w', '4'); setv('f_tp_d', '500 mcg'); fake('tpadd');
setv('f_tp_start', ago(14)); setv('f_cy_on', ''); setv('f_cy_off', ''); setv('f_cy_start', '');
fake('savesched', { id: tp.id });
check('titration saved from the schedule sheet', tp.titration && tp.titration.phases.length === 2 && curDose(tp) === '500 mcg');
ui.sub.protocol = 'schedule'; render(true);
check('schedule shows titration phase', scr().includes('Titration 2/2'));
const rot = siteRotation(['A', 'B', 'C'], [{ site: 'A', ts: '2026-01-02T09:00:00Z' }, { site: 'B', ts: '2026-01-01T09:00:00Z' }]);
const rot2 = siteRotation(['A', 'B'], [{ site: 'A', ts: '2026-01-02T09:00:00Z' }, { site: 'B', ts: '2026-01-01T09:00:00Z' }]);
check('site rotation: never-used first, then least recently used', rot.next === 'C' && rot2.next === 'B');
ui.sub.protocol = 'sites'; render(true);
check('sites tab renders the body map', scr().includes('Injection site map') && scr().includes('Next site'));

// ---------------- profile ----------------
fake('profile');
check('profile opens from navigation', ui.view === 'profile' && scr().includes('Daily targets') && scr().includes('Medical') && scr().includes('Preferences'));
setv('pf_name', 'Scott'); setv('pf_cal', '2600'); setv('pf_p', '200'); setv('pf_c', '250'); setv('pf_f', '75'); setv('pf_steps', '9000');
setv('pf_water', '110'); setv('pf_sleep', '8'); setv('pf_cardio', '25'); setv('pf_train', '5'); setv('pf_sw', '210'); setv('pf_gw', '190');
setv('pf_height', '70'); setv('pf_dob', '1988-05-04'); setv('pf_prescriber', 'Dr. Lee'); setv('pf_allergies', 'None known'); setv('pf_gbf', '12');
fake('pfpick', { g: 'syringe', v: 'U-40' });
fake('saveprofile');
check('profile saves demographics, body comp and medical baseline', S.profile.name === 'Scott' && S.profile.heightIn === 70 && S.profile.goalWeight === 190 && S.profile.goalBf === 12 && S.profile.medical.prescriber === 'Dr. Lee' && ageOf('1988-05-04') >= 38);
check('profile targets sync to goals', S.goals.cal === 2600 && S.goals.p === 200 && S.hyd.goal === 110 && S.steps.goal === 9000 && S.cardioGoal === 25);
ui.view = null; ui.tab = 'nutrition'; ui.sub.nutrition = 'track'; render(true);
check('Nutrition reflects profile macros', scr().includes('/ 200g') && scr().includes('/ 250g'));
ui.tab = 'today'; render(true);
check('Today reflects profile targets', scr().includes('2,600 cal') && scr().includes('/ 110 oz'));
ui.view = 'hydration'; render(true);
check('Hydration reflects profile target', scr().includes('/ 110 oz'));
ui.view = null; ui.tab = 'progress'; ui.sub.progress = 'overview'; render(true);
check('Progress shows weight goal and sleep target', scr().includes('goal 190.0 lb') && scr().includes('target 8h'));
ui.tab = 'protocol'; ui.sub.protocol = 'calc'; ui.recon.syr = null; render(true);
check('default syringe preference drives the calculator', scr().includes('U-40 ·'));
fake('goal', { k: 'p', v: 5 });
check('Macros stepper writes back to profile', S.goals.p === 205 && S.profile.targets.p === 205);
fake('profile'); setv('pf_cal', '50'); fake('saveprofile');
check('profile range check rejects bad targets', S.goals.cal === 2600);
setv('pf_cal', '2600');
fake('pfpick', { g: 'units', v: 'metric' });
setv('pf_water', '3000'); setv('pf_sw', '95'); setv('pf_gw', '86'); setv('pf_height', '178');
fake('saveprofile');
check('metric units convert to stored imperial', S.hyd.goal === 101 && near(S.profile.heightIn, 70.1, 0.01) && near(S.profile.goalWeight, 189.6, 0.1));
ui.view = null; ui.tab = 'today'; render(true);
check('metric display on Today', scr().includes(' mL'));
S.profile.prefs.units = 'imperial'; S.profile.targets.water = 110; applyTargets();

// ---------------- bloodwork ----------------
const rep = await addLabFile({ name: 'labcorp-panel.pdf', type: 'application/pdf', size: 48213 });
check('blob store uses memory fallback in Node', Blobs.kind === 'memory');
check('lab file stored in BlobStore, not localStorage', rep && (await Blobs.has(rep.fileId)) && !lsData.get('modus-proto-v1').includes('data:application/pdf'));
check('lab report metadata kept in state', rep.name === 'labcorp-panel.pdf' && rep.mime === 'application/pdf' && rep.size === 48213 && rep.date === todayKey() && S.labs.reports.includes(rep));
check('upload opens review form with the auto-extract note', ui.sheet && ui.sheet.type === 'labentry' && sheet().includes('Auto-extract coming when cloud backend is connected'));
const ex = await extractLabReport(rep);
check('extractLabReport hook returns unavailable until a backend is wired', ex.status === 'unavailable' && ex.values.length === 0);
setv('f_lr_date', todayKey()); setv('f_lr_prov', 'LabCorp');
setv('f_bm_tt', '250'); setv('f_bm_hct', '52.5'); setv('f_bm_tsh', '1.5'); setv('f_bm_glu', '95'); setv('f_bm_e2', '28');
fake('savelab', { id: rep.id });
const lres = S.labs.results.filter((r) => r.reportId === rep.id);
check('biomarker values attached to the uploaded report', lres.length === 5 && rep.provider === 'LabCorp');
check('flags: Low / High / Optimal / Normal', flagBiomarker('tt', 250) === 'low' && flagBiomarker('hct', 52.5) === 'high' && flagBiomarker('tsh', 1.5) === 'optimal' && flagBiomarker('glu', 95) === 'normal' && flagBiomarker('e2', 28) === 'optimal');
check('lab-specific range overrides the default', flagBiomarker('tt', 250, { refLo: 200, refHi: 900 }) === 'normal');
check('catalog: 24 biomarkers with reference and optimal ranges', BIOMARKERS.length === 24 && BIOMARKERS.every((b) => b.ref && b.opt && b.unit) && ['tt', 'ft', 'e2', 'shbg', 'hct', 'hgb', 'rbc', 'psa', 'igf1', 'lh', 'fsh', 'tsh', 'ft3', 'ft4', 'tc', 'hdl', 'ldl', 'tg', 'glu', 'a1c', 'ast', 'alt', 'cr', 'egfr'].every((id) => BIOMARKER_BY_ID[id]));
ui.view = null; ui.tab = 'progress'; ui.sub.progress = 'labs'; fake('labsel', { v: 'tt' }); render(true);
check('bloodwork view shows flags and a trend', scr().includes('Hematocrit') && scr().includes('>High<') && scr().includes('>Low<') && scr().includes('<polyline') && scr().includes('capture="environment"'));
fake('labsel', { v: 'hct' }); render(true);
check('trend follows the selected biomarker', scr().includes('aria-label="Hematocrit trend"'));
BIOMARKERS.forEach((b) => setv('f_bm_' + b.id, ''));
fake('labnew'); setv('f_lr_name', 'Manual PSA'); setv('f_lr_date', ago(2)); setv('f_lr_prov', ''); setv('f_bm_psa', '1.2');
fake('savelab', { id: 'new' });
check('manual lab entry without a file', S.labs.reports.some((r) => r.name === 'Manual PSA' && !r.fileId) && S.labs.results.some((r) => r.marker === 'psa' && r.value === 1.2 && r.date === ago(2)));
const badFile = await addLabFile({ name: 'x.exe', type: 'application/x-msdownload', size: 10 });
check('rejects uploads that are not images or PDFs', badFile === null);

// ---------------- real weekly adherence ----------------
S.startDate = ago(30); S.dayLog = {};
for (let k = 1; k <= 6; k++) {
  S.dayLog[ago(k)] = { meals: [{ name: 'M', cal: k <= 4 ? S.goals.cal : 100, eaten: true }], hyd: [{ oz: k <= 3 ? S.hyd.goal : 10, t: '9:00 AM' }],
    cardio: [{ mins: k <= 2 ? S.cardioGoal : 0 }], supps: { done: k <= 3 ? 7 : 0, total: 7 }, workout: false, goals: { cal: S.goals.cal, water: S.hyd.goal, cardio: S.cardioGoal } };
}
S.meals = []; S.hyd.log = []; S.cardio = []; S.supps.forEach((x) => (x.done = false)); S.workout = { status: 'none' };
S.workoutHistory = [1, 3, 5].map((k) => ({ id: 'w' + k, date: ago(k), name: 'Push', mins: 40, ex: [{ name: 'Bench Press', sets: [{ w: 135, r: 8 }] }] }));
const savedItems = S.items, savedLogs = S.logs;
S.items = [{ id: 'q', name: 'Q', kind: 'peptide', dose: '1 mg', days: [0, 1, 2, 3, 4, 5, 6], time: '08:00' }];
S.logs = [1, 2, 3].map((k) => ({ id: 'ql' + k, item: 'q', date: ago(k), ts: ago(k) + 'T08:00:00.000Z', site: '', note: '' }));
const A = weeklyAdherence();
check('adherence: water 3/6 days = 50%', A.water === 50);
check('adherence: nutrition 4/6 days = 67%', A.nutrition === 67);
check('adherence: cardio 2/6 days = 33%', A.cardio === 33);
check('adherence: supplements 21/42 = 50%', A.supplements === 50);
check('adherence: doses 3/6 = 50%', A.horm === 50);
check('adherence: workouts 3 of 5/wk target = 70%', A.workouts === 70);
S.hyd.log = [{ oz: S.hyd.goal, t: '9:00 AM' }];
check('adherence: today counts once met (water 4/7 = 57%)', weeklyAdherence().water === 57);
ui.view = null; ui.tab = 'progress'; ui.sub.progress = 'overview'; render(true);
check('Progress shows computed adherence', scr().includes('From your logs') && scr().includes('<b>57%</b>') && !scr().includes('<b>87%</b>'));
S.day = ago(1); S.meals = [{ id: 'mx', name: 'Late, "big" dinner', cal: 900, p: 50, c: 80, f: 30, t: '8:00 PM', eaten: true, col: 0 }];
rollover();
check('day rollover archives history', S.dayLog[ago(1)] && S.dayLog[ago(1)].meals[0].cal === 900 && S.meals.length === 0 && S.day === todayKey());
S.items = savedItems.concat(S.items); S.logs = savedLogs.concat(S.logs);

// ---------------- export ----------------
const js = JSON.parse(exportJSON(S));
check('JSON backup contains the full state', js.app === 'Modus' && js.schema === 3 && js.state.profile.name === 'Scott' && js.state.labs.reports.length === S.labs.reports.length && js.state.vials.length === S.vials.length);
const csvs = exportAllCSV(S);
check('CSV export covers doses, workouts, meals, hydration, check-ins, bloodwork', Object.keys(csvs).join() === 'doses,workouts,meals,hydration,checkins,bloodwork');
check('doses CSV: header + one row per log', csvs.doses.startsWith('date,time_utc,compound,type,dose,site,vial,ml_drawn,note') && csvs.doses.trim().split('\n').length === S.logs.length + 1);
check('meals CSV includes archived days and escapes commas/quotes', csvs.meals.includes('"Late, ""big"" dinner"') && csvs.meals.includes(ago(1)));
check('hydration CSV includes oz and mL', csvs.hydration.startsWith('date,time,oz,ml') && csvs.hydration.split('\n').length > 3);
check('workouts CSV has one row per set', csvs.workouts.includes('Bench Press,1,135,8'));
check('check-ins CSV', csvs.checkins.startsWith('date,weight_lb,body_fat_pct,sleep_hours') && csvs.checkins.split('\n').length > 10);
check('bloodwork CSV includes values and flags', csvs.bloodwork.includes('Total Testosterone,250,ng/dL,Low') && csvs.bloodwork.includes('Hematocrit,52.5,%,High'));
fake('menu');
check('menu links Profile, Export, Bloodwork and disclaimer', sheet().includes('Profile &amp; targets') && sheet().includes('Export data') && sheet().includes('Bloodwork') && sheet().includes('About &amp; disclaimer'));
fake('export');
check('export sheet offers JSON and all six CSVs', ui.sheet.type === 'export' && sheet().includes('Full backup (JSON)') && (sheet().match(/data-a="exportcsv"/g) || []).length === 6);
fake('exportjson'); fake('exportcsv', { k: 'doses' });
fake('consent');
check('disclaimer reachable anytime after acknowledgement', ui.sheet.type === 'consent' && sheet().includes('About Modus'));
fake('closesheet', { force: '1' });

// lab report deletion removes its file
fake('labedit', { id: rep.id }); fake('labdel', { id: rep.id }); fake('labdel', { id: rep.id });
await Promise.resolve();
check('deleting a report removes its values and file', !S.labs.reports.includes(rep) && !S.labs.results.some((r) => r.reportId === rep.id) && !(await Blobs.has(rep.fileId)));

// zero-build deploy wiring
check('index.html loads lib scripts before app.js', ['lib/storage.js', 'lib/mixer.js', 'lib/biomarkers.js', 'lib/export.js', 'app.js'].map((f) => html.indexOf('src="' + f + '"')).every((v, i, a) => v > 0 && (i === 0 || v > a[i - 1])));
check('Pages workflow publishes lib/', /cp[^\n]*\blib\b/.test(workflow));

return results;
}

eval(appSrc + '\n;(' + TESTS.toString() + ')()')
  .then((results) => {
    const failed = results.filter((r) => !r[1]);
    results.forEach(([n, ok]) => console.log((ok ? 'PASS ' : 'FAIL ') + n));
    console.log('\n' + (results.length - failed.length) + '/' + results.length + ' passed');
    if (failed.length) process.exit(1);
  })
  .catch((e) => { console.error(e); process.exit(1); });
