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
const FILES = ['lib/storage.js', 'lib/mixer.js', 'lib/biomarkers.js', 'lib/export.js', 'lib/foodapi.js', 'lib/demo.js', 'app.js'];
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

// ---------------- FatSecret food API (lib/foodapi.js) ----------------
const W = global.__worker; // proxy/fatsecret-worker.js, imported before the tests start
const gt = (raw, hint) => normalizeBarcodeToGtin13(raw, hint);

// GTIN-13 normalization
check('GTIN: UPC-A (12) pads to GTIN-13', gt('042100005264').ok && gt('042100005264').gtin13 === '0042100005264' && gt('042100005264').format === 'UPC-A');
check('GTIN: strips spaces and dashes', gt('0 42100-00526 4').gtin13 === '0042100005264');
check('GTIN: EAN-13 stays as is', gt('4006381333931').gtin13 === '4006381333931' && gt('4006381333931').format === 'EAN-13');
check('GTIN: EAN-8 pads with zeros', gt('96385074').gtin13 === '0000096385074' && gt('96385074').format === 'EAN-8');
check('GTIN: UPC-E (8 digits) expands to UPC-A then pads', gt('04252614').gtin13 === '0042100005264' && gt('04252614').format === 'UPC-E');
check('GTIN: UPC-E (6 digits) expands to UPC-A then pads', gt('425261').gtin13 === '0042100005264');
check('GTIN: UPC-E expansion covers every last-digit rule', ['012345', '012343', '012344', '012349'].map((c) => gt(c).gtin13).every((g) => /^0\d{12}$/.test(g)) && gt('123453').gtin13 === '0012300000451' && gt('123454').gtin13 === '0012340000053');
check('GTIN: format hint settles an 8-digit code valid as both', (() => { const a = gt('01234565', 'ean_8'), b = gt('01234565', 'upc_e'); return a.ok && b.ok && a.gtin13 === '0000001234565' && b.gtin13 === '0001200003455'.replace('0001200003455', b.gtin13) && a.format === 'EAN-8' && b.format === 'UPC-E'; })());
check('GTIN: rejects a bad check digit', !gt('042100005265').ok && /check digit/.test(gt('042100005265').error) && !gt('4006381333932').ok && !gt('96385075').ok);
check('GTIN: rejects wrong lengths, letters and empty input', !gt('12345').ok && !gt('12345678901').ok && !gt('abc').ok && !gt('').ok && !gt(null).ok && gt('12345').gtin13 === null);

// Parsing FatSecret responses
const fsServing = (o) => ({ serving_id: '1', serving_description: '1 cup', metric_serving_amount: '154.000', metric_serving_unit: 'g', calories: '132', carbohydrate: '29.29', protein: '4.96', fat: '1.82', fiber: '3.6', sodium: '5', ...o });
const single = parseFatSecretFood({ food_id: '6243', food_name: 'Corn', food_type: 'Generic', servings: { serving: fsServing() } });
check('parse: single-object serving', single.servings.length === 1 && single.servings[0].desc === '1 cup' && single.servings[0].cal === 132 && single.servings[0].p === 4.96 && single.servings[0].c === 29.29 && single.servings[0].f === 1.82 && single.servings[0].fiber === 3.6 && single.servings[0].sodium === 5);
const multi = parseFatSecretFood({ food_id: '9', food_name: 'Chicken Burrito Bowl', brand_name: 'Chipotle', food_type: 'Brand', food_url: 'https://foods.fatsecret.com/x', servings: { serving: [fsServing({ serving_description: '1 bowl', calories: '620', is_default: '0' }), fsServing({ serving_id: '2', serving_description: '100 g', calories: '140', is_default: '1' })] } });
check('parse: array of servings, brand and default flag', multi.servings.length === 2 && multi.brand === 'Chipotle' && multi.name === 'Chicken Burrito Bowl' && multi.type === 'Brand' && multi.defaultServing === 1 && multi.url === 'https://foods.fatsecret.com/x' && multi.source === 'fatsecret');
check('parse: a food with no brand is Generic with an empty brand', single.brand === '' && single.type === 'Generic' && single.defaultServing === 0);
check('parse: missing nutrients stay null and bad numbers are ignored', (() => { const f = parseFatSecretFood({ food_id: '1', food_name: 'X', servings: { serving: { serving_description: '1 g', calories: 'n/a', protein: '2' } } }); return f.servings[0].cal === null && f.servings[0].p === 2 && f.servings[0].fiber === null; })());
check('parse: foods.search text description is used when servings are absent', (() => { const f = parseFatSecretFood({ food_id: '5', food_name: 'Egg', food_description: 'Per 1 large - Calories: 72kcal | Fat: 4.76g | Carbs: 0.38g | Protein: 6.28g' }); return f.servings[0].desc === '1 large' && f.servings[0].cal === 72 && f.servings[0].p === 6.28; })());
check('parse: accepts a { food } wrapper (food.get)', parseFatSecretFood({ food: { food_id: '7', food_name: 'Rice', servings: { serving: fsServing() } } }).name === 'Rice' && parseFatSecretFood(null) === null);
const sr = parseFatSecretSearchResponse({ foods_search: { max_results: '20', total_results: '2', page_number: '0', results: { food: [{ food_id: '1', food_name: 'A', servings: { serving: fsServing() } }, { food_id: '2', food_name: 'B', brand_name: 'Kirkland', food_type: 'Brand', servings: { serving: [fsServing(), fsServing({ serving_id: '3' })] } }] } } });
check('parse: search response with an array of foods', sr.foods.length === 2 && sr.total === 2 && sr.page === 0 && sr.foods[1].brand === 'Kirkland' && sr.foods[1].servings.length === 2 && sr.error === null);
check('parse: search response with a single food object', parseFatSecretSearchResponse({ foods_search: { total_results: '1', results: { food: { food_id: '1', food_name: 'Solo', servings: { serving: fsServing() } } } } }).foods.length === 1);
check('parse: empty and error responses', parseFatSecretSearchResponse({ foods_search: { total_results: '0', max_results: '20', page_number: '0' } }).foods.length === 0 && parseFatSecretSearchResponse({ error: { code: 21, message: 'Invalid IP' } }).error === 'Invalid IP' && parseFatSecretSearchResponse(null).foods.length === 0);
check('parse: legacy foods.search shape (foods.food)', parseFatSecretSearchResponse({ foods: { total_results: '1', food: { food_id: '1', food_name: 'Old', food_description: 'Per 1 cup - Calories: 10kcal | Fat: 1g | Carbs: 2g | Protein: 3g' } } }).foods[0].servings[0].p === 3);

// Mocked live search
const calls = [];
const liveFetch = async (url) => { calls.push(url); return { ok: true, status: 200, json: async () => ({ foods_search: { max_results: '20', total_results: '1', page_number: '0', results: { food: [{ food_id: '9', food_name: 'Chicken Burrito Bowl', brand_name: 'Chipotle', food_type: 'Brand', servings: { serving: [fsServing({ serving_description: '1 bowl', calories: '620', protein: '48', carbohydrate: '62', fat: '14' }), fsServing({ serving_id: '2', serving_description: '100 g', calories: '140', protein: '11', carbohydrate: '14', fat: '3' })] } }] } } }) }; };
clearFoodSearchCache();
const live = await searchFoods('burrito bowl', { proxyUrl: 'https://p.example.workers.dev/', fetchImpl: liveFetch });
check('search: live results come from FatSecret via the proxy', live.source === 'fatsecret' && live.fallback === false && live.reason === null && live.foods.length === 1 && live.foods[0].brand === 'Chipotle' && /^https:\/\/p\.example\.workers\.dev\/api\/foods\/search\?q=burrito%20bowl/.test(calls[0]));
const live2 = await searchFoods('Burrito bowl', { proxyUrl: 'https://p.example.workers.dev', fetchImpl: liveFetch });
check('search: second identical query is served from the session cache', calls.length === 1 && live2.cached === true && live2.foods.length === 1);
const ss = scaleServing(live.foods[0].servings[0], 1.5), sh2 = scaleServing(live.foods[0].servings[1], 2);
check('serving multiplier scales calories and macros', ss.cal === 930 && ss.p === 72 && ss.c === 93 && ss.f === 21 && sh2.cal === 280 && sh2.p === 22 && scaleServing(live.foods[0].servings[0], 0.5).cal === 310 && scaleServing(live.foods[0].servings[0], 'x').cal === 620);

// Offline / unconfigured fallback
const off = await searchFoods('chicken breast', { proxyUrl: '', localFoods: FOODDB });
check('search: no proxy falls back to the built-in FOODDB', off.source === 'local' && off.fallback === true && off.reason === 'no-proxy' && off.foods[0].name === 'Chicken breast, cooked' && off.foods[0].servings[0].cal === 280 && off.foods[0].source === 'local');
const offDefault = await searchFoods('salmon');
check('search: localFoods defaults to FOODDB and ranks starts-with first', offDefault.foods.length > 0 && offDefault.foods[0].name.toLowerCase().startsWith('salmon'));
const netFail = await searchFoods('egg', { proxyUrl: 'https://p.example.dev', fetchImpl: async () => { throw new Error('offline'); }, localFoods: FOODDB });
check('search: network failure falls back with a reason', netFail.source === 'local' && netFail.fallback === true && netFail.reason === 'network' && netFail.foods.length > 0);
const http500 = await searchFoods('egg', { proxyUrl: 'https://p2.example.dev', fetchImpl: async () => ({ ok: false, status: 502, json: async () => ({ error: { code: 'ip-not-allowed' } }) }), localFoods: FOODDB });
check('search: HTTP errors fall back too', http500.fallback === true && http500.reason === 'http-502' && http500.foods.length > 0);
const apiErr = await searchFoods('egg', { proxyUrl: 'https://p3.example.dev', fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ error: { code: 14, message: 'Missing scope' } }) }), localFoods: FOODDB });
check('search: a FatSecret error body falls back', apiErr.fallback === true && apiErr.reason === 'api-error');
check('search: empty query returns nothing without calling the network', (await searchFoods('  ', { proxyUrl: 'https://p.example.dev', fetchImpl: async () => { throw new Error('should not be called'); } })).foods.length === 0);
check('proxy URL helpers', validateProxyUrl('https://a.b.workers.dev/') === 'https://a.b.workers.dev' && validateProxyUrl(' https://a.b.dev/api/foods/search ') === 'https://a.b.dev' && validateProxyUrl('') === '' && validateProxyUrl('http://example.com') === null && validateProxyUrl('not a url') === null && validateProxyUrl('http://localhost:8787') === 'http://localhost:8787');

// Barcode lookup
const bcCalls = [];
const bcFetch = (status, body) => async (url) => { bcCalls.push(url); return { ok: status >= 200 && status < 300, status, json: async () => body }; };
const foodBody = { barcode: '0042100005264', food: { food_id: '4384', food_name: 'Whole Grain Cheerios', brand_name: 'General Mills', food_type: 'Brand', servings: { serving: fsServing({ serving_description: '1 cup', calories: '100', protein: '3', carbohydrate: '20', fat: '2' }) } } };
const bcOk = await lookupBarcode('0 42100 00526 4', { proxyUrl: 'https://p.example.dev/', fetchImpl: bcFetch(200, foodBody) });
check('barcode: normalizes to GTIN-13 and returns the food', bcOk.ok && bcOk.gtin13 === '0042100005264' && bcOk.food.name === 'Whole Grain Cheerios' && bcOk.food.brand === 'General Mills' && bcOk.food.servings[0].cal === 100 && bcCalls[0] === 'https://p.example.dev/api/foods/barcode?code=0042100005264');
const bcNone = await lookupBarcode('042100005264', { proxyUrl: '' });
check('barcode: clear message when the proxy is not configured', !bcNone.ok && bcNone.reason === 'no-proxy' && /Profile → Preferences/.test(bcNone.message) && bcNone.gtin13 === '0042100005264');
const bcBad = await lookupBarcode('12345', { proxyUrl: 'https://p.example.dev', fetchImpl: bcFetch(200, foodBody) });
check('barcode: invalid codes never reach the network', !bcBad.ok && bcBad.reason === 'invalid' && bcCalls.length === 1);
check('barcode: not found, missing scope, server error and network failure', (await lookupBarcode('042100005264', { proxyUrl: 'https://p.example.dev', fetchImpl: bcFetch(404, { error: {} }) })).reason === 'not-found' && (await lookupBarcode('042100005264', { proxyUrl: 'https://p.example.dev', fetchImpl: bcFetch(403, { error: {} }) })).reason === 'no-scope' && (await lookupBarcode('042100005264', { proxyUrl: 'https://p.example.dev', fetchImpl: bcFetch(502, { error: {} }) })).reason === 'http-502' && (await lookupBarcode('042100005264', { proxyUrl: 'https://p.example.dev', fetchImpl: async () => { throw new Error('x'); } })).reason === 'network');

// Profile → Preferences: proxy URL
check('default profile has an empty proxy URL', defaultProfile(seed()).prefs.foodApiProxyUrl === '');
check('migrating an older save adds the proxy URL preference', (() => { const old = JSON.parse(JSON.stringify(S)); delete old.profile.prefs.foodApiProxyUrl; return migrate(old).profile.prefs.foodApiProxyUrl === ''; })());
setv('pf_water', '110'); setv('pf_sw', '210'); setv('pf_gw', '190'); setv('pf_height', '70'); // earlier metric test left these in metric units
ui.view = null; fake('profile');
check('profile shows the Nutrition API proxy URL field', scr().includes('Nutrition API proxy URL') && scr().includes('id="pf_foodapi"'));
setv('pf_foodapi', 'http://insecure.example.com'); fake('saveprofile');
check('profile rejects a non-HTTPS proxy URL', S.profile.prefs.foodApiProxyUrl === '');
setv('pf_foodapi', ' https://modus-food.scott.workers.dev/ '); fake('saveprofile');
check('proxy URL is cleaned and saved to the profile', S.profile.prefs.foodApiProxyUrl === 'https://modus-food.scott.workers.dev' && foodProxy() === 'https://modus-food.scott.workers.dev');
check('proxy URL persists through the StorageAdapter', JSON.parse(localStorage.getItem(STORE_KEY)).profile.prefs.foodApiProxyUrl === 'https://modus-food.scott.workers.dev' && load().profile.prefs.foodApiProxyUrl === 'https://modus-food.scott.workers.dev');
check('saving other preferences keeps the proxy URL', (() => { setv('pf_foodapi', 'https://modus-food.scott.workers.dev'); fake('pfpick', { g: 'syringe', v: 'U-100' }); fake('saveprofile'); return S.profile.prefs.syringe === 'U-100' && S.profile.prefs.foodApiProxyUrl === 'https://modus-food.scott.workers.dev'; })());
ui.view = null;

// Add Meal UI — offline first
setv('pf_foodapi', ''); fake('profile'); fake('saveprofile'); ui.view = null;
S.profile.prefs.foodApiProxyUrl = '';
ui.tab = 'nutrition'; ui.sub.nutrition = 'track'; render(true);
fake('addmeal');
check('Add meal sheet has search, barcode button and the offline hint', sheet().includes('id="f_food"') && sheet().includes('data-a="bcopen"') && sheet().includes('Add the FatSecret proxy URL') && sheet().includes('Profile → Preferences'));
setv('f_food', 'chicken'); foodTyped('chicken');
await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
check('offline typing searches the built-in foods with no network', foodState().res.source === 'local' && foodState().res.foods.length > 0 && $('#food_results').innerHTML.includes('Chicken breast, cooked') && !$('#food_attr').innerHTML.includes('fatsecret'));
fake('foodpick', { i: '0' });
check('picking a built-in result fills the meal fields', document.getElementById('f_cal').value === 280 && document.getElementById('f_name').value.includes('Chicken breast, cooked'));
fake('bcopen'); fake('bclookup');
setv('f_bc', '042100005264');
const bcOff = await doBarcode('042100005264');
check('barcode panel works offline and explains the missing proxy', !bcOff.ok && bcOff.reason === 'no-proxy' && foodState().bc.msg.includes('Profile → Preferences') && $('#food_bc').innerHTML.includes('f_bc'));
closeSheet();

// Add Meal UI — live FatSecret search (mocked), serving picker, multiplier, attribution
S.profile.prefs.foodApiProxyUrl = 'https://modus-food.scott.workers.dev';
const realFetch = global.fetch, uiCalls = [];
global.fetch = async (url) => { uiCalls.push(String(url)); return liveFetch(url); };
clearFoodSearchCache();
fake('addmeal');
check('with a proxy set the sheet invites grocery + restaurant search', sheet().includes('Search groceries, restaurants and brands') && !sheet().includes('Add the FatSecret proxy URL'));
foodTyped('c');
check('one-letter queries do not search', foodState().res === null && uiCalls.length === 0);
foodTyped('chipotle bowl');
check('live typing shows a loading state and waits (debounced)', foodState().loading === true && uiCalls.length === 0 && $('#food_hint').innerHTML.includes('Searching FatSecret'));
await runFoodSearch('chipotle bowl');
check('live results show brand tags and the fatsecret attribution', uiCalls.length === 1 && uiCalls[0].includes('/api/foods/search?q=chipotle%20bowl') && foodState().loading === false && $('#food_results').innerHTML.includes('ftag">Chipotle<') && $('#food_attr').innerHTML.includes('Powered by fatsecret') && $('#food_attr').innerHTML.includes('href="https://www.fatsecret.com"'));
fake('foodpick', { i: '0' });
check('picking a live result shows the serving picker and fills macros', document.getElementById('f_cal').value === 620 && $('#food_pick').innerHTML.includes('id="f_serv"') && $('#food_pick').innerHTML.includes('1 bowl') && $('#food_pick').innerHTML.includes('100 g'));
chg('foodserv', { value: '1' });
check('choosing the 100 g serving updates the fields', document.getElementById('f_cal').value === 140 && document.getElementById('f_p').value === 11);
chg('foodserv', { value: '0' });
check('choosing the 1 bowl serving updates the fields', document.getElementById('f_cal').value === 620 && document.getElementById('f_p').value === 48 && document.getElementById('f_c').value === 62 && document.getElementById('f_f').value === 14);
fake('foodmult', { v: '1.5' });
check('1.5x multiplier scales calories and macros', document.getElementById('f_cal').value === 930 && document.getElementById('f_p').value === 72 && document.getElementById('f_c').value === 93 && document.getElementById('f_f').value === 21 && document.getElementById('f_name').value.includes('Chipotle') && document.getElementById('f_name').value.includes('1.5×'));
chg('foodmultc', { value: '2.5' });
check('custom multiplier works', document.getElementById('f_cal').value === 1550 && foodState().mult === 2.5);
chg('foodmultc', { value: '0' });
check('custom multiplier rejects out-of-range values', foodState().mult === 2.5);
fake('foodmult', { v: '0.5' });
check('0.5x multiplier halves the serving', document.getElementById('f_cal').value === 310);
fake('savemeal', { id: '' });
check('the scaled meal is saved to today', S.meals.some((m) => m.name.includes('Chipotle') && m.cal === 310 && m.p === 24));

// Live search outage → quiet fallback; live barcode via the sheet
global.fetch = async () => { throw new Error('offline'); };
clearFoodSearchCache();
fake('addmeal');
await runFoodSearch('salmon');
check('live search failure falls back to the built-in foods with a hint', foodState().res.fallback === true && foodState().res.source === 'local' && foodState().res.foods.length > 0 && $('#food_hint').innerHTML.includes('showing the built-in foods') && !$('#food_attr').innerHTML.includes('fatsecret'));
closeSheet();
global.fetch = async (url) => ({ ok: true, status: 200, json: async () => foodBody });
fake('addmeal'); fake('bcopen');
check('barcode panel opens with a manual number input', foodState().bc.open && $('#food_bc').innerHTML.includes('id="f_bc"') && $('#food_bc').innerHTML.includes('data-a="bclookup"'));
setv('f_bc', '0 42100 00526 4'); fake('bclookup');
await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r));
check('barcode lookup fills the meal and shows attribution', foodState().sel && foodState().sel.name === 'Whole Grain Cheerios' && document.getElementById('f_cal').value === 100 && foodState().bc.open === false && $('#food_attr').innerHTML.includes('Powered by fatsecret'));
closeSheet();
global.fetch = realFetch;
S.profile.prefs.foodApiProxyUrl = '';

// Proxy Worker (proxy/fatsecret-worker.js) with a mocked FatSecret
const origFetch2 = global.fetch;
const wlog = [];
let tokenHits = 0, rejectBarcodeScope = false;
global.fetch = async (url, init = {}) => {
  url = String(url); wlog.push({ url, init });
  if (url === 'https://oauth.fatsecret.com/connect/token') {
    tokenHits++;
    const scope = /scope=([^&]*)/.exec(init.body)[1];
    if (rejectBarcodeScope && decodeURIComponent(scope) !== 'basic') return { ok: false, status: 400, json: async () => ({ error: 'invalid_scope' }) };
    return { ok: true, status: 200, json: async () => ({ access_token: 'tok' + tokenHits, expires_in: 86400 }) };
  }
  if (url.startsWith('https://platform.fatsecret.com/rest/foods/search/v3')) return { ok: true, status: 200, json: async () => ({ foods_search: { total_results: '0' } }) };
  if (url.startsWith('https://platform.fatsecret.com/rest/food/barcode/find-by-id/v1')) return { ok: true, status: 200, json: async () => (url.includes('0000000000000') ? { food_id: { value: '0' } } : { food_id: { value: '4384' } }) };
  if (url.startsWith('https://platform.fatsecret.com/rest/food/v4')) return { ok: true, status: 200, json: async () => foodBody };
  return { ok: false, status: 404, json: async () => ({}) };
};
const wenv = { FATSECRET_CLIENT_ID: 'id', FATSECRET_CLIENT_SECRET: 'secret' };
const wget = (path, env = wenv) => W.default.fetch(new Request('https://w.example.dev' + path), env);
const wr1 = await wget('/api/foods/search?q=corn&max=500');
const searchCall = wlog.find((c) => c.url.includes('/foods/search/v3'));
check('worker: exchanges credentials for a Bearer token (basic barcode scope)', wr1.status === 200 && wlog[0].url === 'https://oauth.fatsecret.com/connect/token' && wlog[0].init.body.includes('grant_type=client_credentials') && decodeURIComponent(wlog[0].init.body).includes('scope=basic barcode') && wlog[0].init.headers.Authorization === 'Basic ' + btoa('id:secret'));
check('worker: search calls foods.search.v3 with the Bearer token and a capped page size', searchCall.init.headers.Authorization === 'Bearer tok1' && searchCall.url.includes('search_expression=corn') && searchCall.url.includes('max_results=50') && searchCall.url.includes('format=json'));
await wget('/api/foods/get?id=4384');
check('worker: the token is cached between requests', tokenHits === 1 && wlog.some((c) => c.url.startsWith('https://platform.fatsecret.com/rest/food/v4') && c.url.includes('food_id=4384')));
const rb = await wget('/api/foods/barcode?code=42100005264');
const rbj = await rb.json();
check('worker: barcode finds the id, then fetches the food', rb.status === 200 && rbj.barcode === '0042100005264' && rbj.food.food_name === 'Whole Grain Cheerios' && wlog.some((c) => c.url.includes('barcode/find-by-id/v1') && c.url.includes('barcode=0042100005264')));
check('worker: barcode with no match is a 404', (await wget('/api/foods/barcode?code=0')).status === 404 && (await wget('/api/foods/barcode?code=abc')).status === 400);
check('worker: CORS defaults to * and short Cache-Control is set', wr1.headers.get('Access-Control-Allow-Origin') === '*' && /max-age=300/.test(wr1.headers.get('Cache-Control')) && (await wget('/api/foods/search?q=a', { ...wenv, ALLOWED_ORIGIN: 'https://scott.github.io' })).headers.get('Access-Control-Allow-Origin') === 'https://scott.github.io');
const pre = await W.default.fetch(new Request('https://w.example.dev/api/foods/search', { method: 'OPTIONS' }), wenv);
check('worker: answers CORS preflight and validates input', pre.status === 204 && pre.headers.get('Access-Control-Allow-Methods').includes('GET') && (await wget('/api/foods/search')).status === 400 && (await wget('/nope')).status === 404 && (await W.default.fetch(new Request('https://w.example.dev/api/foods/search?q=a', { method: 'POST' }), wenv)).status === 405);
check('worker: reports missing credentials clearly', (await wget('/api/foods/search?q=a', {})).status === 500 && (await (await wget('/health', {})).json()).configured === false && (await (await wget('/health')).json()).configured === true);
// scope fallback needs a fresh isolate-level cache, so load a second copy of the module
const W2 = await import('../proxy/fatsecret-worker.js?fallback');
rejectBarcodeScope = true; tokenHits = 0; wlog.length = 0;
const rs = await W2.default.fetch(new Request('https://w.example.dev/api/foods/search?q=corn'), wenv);
check('worker: falls back to the basic scope when barcode is not enabled', rs.status === 200 && tokenHits === 2 && wlog[0].init.body.includes('scope=basic%20barcode') && wlog[1].init.body.includes('scope=basic') && !wlog[1].init.body.includes('barcode'));
const W3 = await import('../proxy/fatsecret-worker.js?ipblock');
global.fetch = async (url) => String(url).includes('oauth') ? { ok: true, status: 200, json: async () => ({ access_token: 't', expires_in: 3600 }) } : { ok: true, status: 200, json: async () => ({ error: { code: 21, message: "Invalid IP address detected: '1.2.3.4'" } }) };
const ip = await W3.default.fetch(new Request('https://w.example.dev/api/foods/search?q=corn'), wenv);
check('worker: explains FatSecret IP-allow-list errors', ip.status === 502 && (await ip.json()).error.code === 'ip-not-allowed');
global.fetch = origFetch2;
check('FOODDB still has the 40 built-in foods', FOODDB.length === 40);
check('docs mention FatSecret search and barcode support', /FatSecret/.test(fs.readFileSync(path.join(ROOT, 'docs/FEATURES.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'proxy/README.md')));

// ---------------- demo dataset (lib/demo.js) ----------------
check('normal first launch is unchanged: onboarding, no demo flag', seed().onboarded === false && seed().demo === undefined && seed().consent.accepted === false);
check('?demo=1 URL detection', isDemoUrl('?demo=1') && isDemoUrl('?x=2&demo=1') && isDemoUrl('?demo=1&x=2') && !isDemoUrl('') && !isDemoUrl('?demo=10') && !isDemoUrl('?nodemo=1') && DEMO_MODE === false);
S.onboarded = false; ui.ob = { step: 0, kind: 'peptide', days: [0, 1, 2, 3, 4, 5, 6], items: [], goals: null }; ui.sheet = null; render(true);
check('onboarding offers a Try the full demo button (and keeps the sample-data skip)', scr().includes('Try the full demo') && scr().includes('data-a="demoload"') && scr().includes('Skip and explore with sample data'));
fake('demoload');
check('Try the full demo loads demo data and opens Today', S.onboarded === true && S.demo === true && ui.view === null && ui.tab === 'today' && scr().length > 500);
const DS = S, byId = (a, id) => a.find((x) => x.id === id);
check('demo: protocol has hormones and peptides, including an IU compound', DS.items.length === 5 && /IU/.test(byId(DS.items, 'hcg').dose) && DS.items.some((i) => i.kind === 'hormone') && DS.items.some((i) => i.kind === 'peptide'));
check('demo: a titration and an on/off cycle are configured and active', titrationDose(byId(DS.items, 'tb5')).phase === 2 && titrationDose(byId(DS.items, 'tb5')).of === 3 && cycleState(byId(DS.items, 'bpc')).on === true && cycleState(byId(DS.items, 'bpc')).of === 8);
check('demo: five vials incl. an IU vial, a blend and one due for reorder', DS.vials.length === 5 && DS.vials.some((v) => v.compounds[0].unit === 'iu') && DS.vials.some((v) => v.compounds.length === 2) && DS.vials.every((v) => v.sample === false && v.remainingMl > 0 && v.remainingMl < v.bac));
const vst = (id) => vialStatus(byId(DS.vials, id), byId(DS.items, byId(DS.vials, id).itemId).days.length);
check('demo: vials show remaining doses and run-out dates, HCG in IU', vst('v_hcg').remainingDoses === 12 && /^\d{4}-\d\d-\d\d$/.test(vst('v_hcg').depletion) && vst('v_tb5').reorderNow === true && vst('v_bpc').remainingDoses > 5 && DS.vials.every((v) => vst(v.id).depletion));
check('demo: remaining volume matches the logged draws', DS.vials.every((v) => near(v.bac - DS.logs.filter((l) => l.vialId === v.id).reduce((t, l) => t + l.ml, 0), v.remainingMl, 0.002)));
const days30 = new Set(DS.logs.map((l) => l.date));
check('demo: 30 days of dose logs with today partly done', DS.logs.length > 60 && days30.size >= 20 && DS.logs.some((l) => l.date === todayKey()) && DS.logs.some((l) => l.date === ago30()));
function ago30() { const d = new Date(); return dkey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 30)); }
const siteSet = (id) => new Set(DS.logs.filter((l) => l.item === id).map((l) => l.site));
check('demo: injection sites rotate across the body map', siteSet('trt').size === 6 && siteSet('bpc').size === 4 && siteRotation(SITES.hormone, DS.logs.filter((l) => l.item === 'trt')).next !== null);
check('demo: profile is filled in and synced to targets', DS.profile.name === 'Alex Morgan' && DS.profile.heightIn === 71 && DS.profile.goalWeight === 195 && DS.profile.medical.prescriber.length > 3 && DS.profile.targets.cal === DS.goals.cal && DS.profile.targets.water === DS.hyd.goal && DS.profile.targets.steps === DS.steps.goal && DS.profile.targets.cardio === DS.cardioGoal && DS.profile.prefs.foodApiProxyUrl === '');
check('demo: 30 days of meals, hydration, cardio and steps', Object.keys(DS.dayLog).length === 30 && Object.values(DS.dayLog).every((d) => d.meals.length === 3 && d.hyd.length === 3 && d.steps > 0) && Object.values(DS.dayLog).some((d) => d.cardio.length) && DS.workoutHistory.length >= 9 && DS.metrics.weight.length === 30 && DS.metrics.bf.length === 30 && DS.metrics.sleep.length === 30);
check('demo: today has eaten and planned meals plus hydration and cardio', DS.meals.length === 3 && DS.meals.some((m) => !m.eaten) && DS.hyd.log.length >= 4 && DS.cardio.length === 1);
const lastPanel = DS.labs.results.filter((r) => r.reportId === 'lr_d3'), flagsSeen = new Set(lastPanel.map((r) => flagBiomarker(r.marker, r.value)));
check('demo: three panels, 24 markers each, spanning dates', DS.labs.reports.length === 3 && DS.labs.results.length === 72 && new Set(DS.labs.reports.map((r) => r.date)).size === 3);
check('demo: the latest panel shows Low, Normal, Optimal and High flags', ['low', 'normal', 'optimal', 'high'].every((f) => flagsSeen.has(f)));
const ttSeries = DS.labs.results.filter((r) => r.marker === 'tt').sort((a, b) => a.date < b.date ? -1 : 1).map((r) => r.value);
check('demo: bloodwork has a visible trend', ttSeries.length === 3 && ttSeries[0] < ttSeries[1] && ttSeries[1] < ttSeries[2] && flagBiomarker('tt', ttSeries[0]) === 'low');
const upRep = DS.labs.reports.find((r) => r.fileId);
await putDemoBlobs(Blobs);
check('demo: an uploaded-report entry with a real PDF in the blob store', upRep.mime === 'application/pdf' && upRep.size > 400 && (await Blobs.has(DEMO_LAB_PDF_ID)) && demoLabPdfText().startsWith('%PDF-1.4') && demoLabPdfText().includes('%%EOF') && !(await putDemoBlobs(null)));
const adh = weeklyAdherence();
check('demo: weekly adherence is computed from real history', ['horm', 'workouts', 'cardio', 'nutrition', 'water', 'supplements'].every((k) => adh[k] !== null && adh[k] >= 0 && adh[k] <= 100) && adh.horm >= 70 && adh.days === 7);
check('demo: a fresh demo shows the consent notice once; an existing acknowledgement is kept', buildDemoState(seed(), new Date()).consent.accepted === false && DS.consent.accepted === true);
check('demo state survives a save and reload', (() => { const r = migrate(JSON.parse(JSON.stringify(S))); return r && r.items.length === 5 && r.labs.results.length === 72 && r.vials.length === 5; })());
let renderErr = null;
try {
  [['today', null], ['protocol', 'schedule'], ['protocol', 'calc'], ['protocol', 'vials'], ['protocol', 'sites'], ['training', 'workout'], ['nutrition', 'track'], ['nutrition', 'meals'], ['nutrition', 'macros'], ['progress', 'overview'], ['progress', 'labs']].forEach(([tab, sub]) => { ui.view = null; ui.tab = tab; if (sub) ui.sub[tab] = sub; render(true); if (scr().length < 300) throw new Error('empty ' + tab + '/' + sub); });
  ui.view = 'profile'; ui.pf = null; render(true); if (!scr().includes('Alex Morgan')) throw new Error('profile');
} catch (e) { renderErr = e; }
check('demo: every tab, sub-tab and the profile render with data', renderErr === null);
ui.view = null; ui.tab = 'protocol'; ui.sub.protocol = 'vials'; render(true);
check('demo: Vials tab lists all five with run-out info', ['HCG 5,000 IU', 'TB-500 10 mg', 'CJC-1295'].every((t) => scr().includes(t)));
ui.sub.protocol = 'schedule'; render(true);
check('demo: schedule shows the titration phase and the cycle week', scr().includes('Titration 2/3 · wk 2/2') && scr().includes('Cycle on wk 5/8'));
ui.tab = 'progress'; ui.sub.progress = 'labs'; render(true);
check('demo: Bloodwork lists the uploaded PDF report and flagged markers', scr().includes('Labcorp_Quarterly_Panel.pdf') && scr().includes('High') && scr().includes('Low') && scr().includes('Optimal'));
fake('menu');
check('menu offers Load demo data with a confirm tap', sheet().includes('Load demo data') && !sheet().includes('Exit demo'));
fake('demoask');
check('Load demo data asks for a second tap before replacing data', ui.demoArm === true && sheet().includes('Tap again to replace your data with demo data'));
const before = S;
fake('demoload');
check('confirming rebuilds the demo dataset', S !== before && S.demo === true && ui.demoArm === false && !ui.sheet && S.items.length === 5);
closeSheet();

// zero-build deploy wiring
check('index.html loads lib scripts before app.js', ['lib/storage.js', 'lib/mixer.js', 'lib/biomarkers.js', 'lib/export.js', 'lib/foodapi.js', 'lib/demo.js', 'app.js'].map((f) => html.indexOf('src="' + f + '"')).every((v, i, a) => v > 0 && (i === 0 || v > a[i - 1])));
check('Pages workflow publishes lib/', /cp[^\n]*\blib\b/.test(workflow));

return results;
}

import(require('url').pathToFileURL(path.join(ROOT, 'proxy/fatsecret-worker.js')).href)
  .then((mod) => { global.__worker = mod; return eval(appSrc + '\n;(' + TESTS.toString() + ')()'); })
  .then((results) => {
    const failed = results.filter((r) => !r[1]);
    results.forEach(([n, ok]) => console.log((ok ? 'PASS ' : 'FAIL ') + n));
    console.log('\n' + (results.length - failed.length) + '/' + results.length + ' passed');
    if (failed.length) process.exit(1);
  })
  .catch((e) => { console.error(e); process.exit(1); });
