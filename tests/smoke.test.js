// Headless smoke test for Modus. No dependencies: stubs the few browser APIs
// app.js touches, loads it, then renders every screen and runs key actions.
const fs = require('fs');
const path = require('path');

const els = {};
const mkEl = () => ({
  innerHTML: '', hidden: false, scrollTop: 0, value: '', dataset: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {}, contains() { return true; },
  parentElement: { querySelectorAll: () => [] },
});
global.document = {
  querySelector: (s) => els[s] || (els[s] = mkEl()),
  getElementById: (id) => els['#' + id] || (els['#' + id] = mkEl()),
  addEventListener() {},
};
global.localStorage = { getItem() { return null; }, setItem() {} };
global.setInterval = () => 0;
global.setTimeout = () => 0;

const appSrc = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');

const tests = `
const results = [];
const check = (name, cond) => { results.push([name, !!cond]); };
const fake = (a, d = {}) => act(a, { dataset: d, parentElement: { querySelectorAll: () => [] } }, { target: {} });

// First launch shows setup, with no tab bar
check('first launch shows setup', !S.onboarded);
render(true);
check('welcome screen renders', $('#screen').innerHTML.includes('WELCOME'));
check('tab bar hidden during setup', $('#tabs').innerHTML === '');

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
fake('obnext');
fake('obfinish');
check('setup completes', S.onboarded);
check('goals applied', S.goals.cal === 2500 && S.hyd.goal === 100 && S.steps.goal === 12000);
check('compound replaces sample protocol', S.items.length === 1 && S.items[0].name === 'Test Peptide');

// Every screen renders
const subs = {
  today: [null],
  protocol: ['schedule', 'supps', 'calc', 'history', 'calendar'],
  training: ['workout', 'cardio', 'steps', 'history'],
  nutrition: ['track', 'meals', 'macros'],
  progress: ['overview', 'trends', 'history'],
};
for (const t of Object.keys(subs)) {
  for (const s of subs[t]) {
    ui.tab = t; if (s) ui.sub[t] = s; ui.view = null; render(true);
    check('renders ' + t + (s ? '/' + s : ''), $('#screen').innerHTML.length > 0);
  }
}
ui.view = 'hydration'; render(true);
check('renders hydration', $('#screen').innerHTML.includes('Hydration') || $('#head').innerHTML.includes('Hydration'));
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

// Hydration
const oz = water();
fake('water', { oz: 16 });
check('hydration adds ounces', water() === oz + 16);

// Re-run setup, then skip
fake('reonboard');
check('redo setup returns to welcome', S.onboarded === false);
fake('obskip');
check('skip enters app', S.onboarded === true);

const failed = results.filter((r) => !r[1]);
results.forEach(([n, ok]) => console.log((ok ? 'PASS ' : 'FAIL ') + n));
console.log('\\n' + (results.length - failed.length) + '/' + results.length + ' passed');
if (failed.length) process.exit(1);
`;

eval(appSrc + '\n' + tests);
