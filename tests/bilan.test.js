// Tests du bilan (« plus fort », phrase de l'accueil) : node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../js/bilan.js');

const T = '2026-12-22';
const s = (date, n, kg, r = '5') => ({ date, status: 'done', type: 'muscu', ex: [{ n, s: '5', r, kg: String(kg) }] });

test('gains : charge récente comparée à celle d\'il y a 8 semaines', () => {
  const g = B.gains([s('2026-10-20', 'Squat', 70), s('2026-11-20', 'Squat', 80), s('2026-12-15', 'squat ', 92.5)], T);
  assert.equal(g.length, 1);
  assert.deepEqual([g[0].old, g[0].now, g[0].oldDate], [70, 92.5, '2026-10-20']);
});

test('gains : pas assez de recul, baisse ou séance prévue ne comptent pas', () => {
  assert.equal(B.gains([s('2026-12-10', 'Squat', 70), s('2026-12-20', 'Squat', 80)], T).length, 0);
  assert.equal(B.gains([s('2026-10-20', 'Squat', 90), s('2026-12-20', 'Squat', 80)], T).length, 0);
  assert.equal(B.gains([s('2026-10-20', 'Squat', 70), { ...s('2026-12-20', 'Squat', 80), status: 'planned' }], T).length, 0);
});

test('gains : une charge plus lourde avec bien moins de répétitions n\'est pas comparée', () => {
  assert.equal(B.gains([s('2026-10-20', 'Squat', 70, '10'), s('2026-12-20', 'Squat', 90, '1')], T).length, 0);
});

test('gains : le plus gros progrès relatif en premier, virgule acceptée', () => {
  const g = B.gains([s('2026-10-20', 'Squat', 70), s('2026-12-15', 'Squat', '72,5'), s('2026-10-21', 'Rowing', 40), s('2026-12-16', 'Rowing', 50)], T);
  assert.deepEqual(g.map(x => x.n), ['Rowing', 'Squat']);
  assert.equal(g[1].now, 72.5);
});

test('quand : mois, sinon semaines', () => {
  assert.equal(B.quand('2026-10-20', T), 'en octobre');
  assert.equal(B.quand('2026-12-01', T), 'il y a 3 semaines');
  assert.equal(B.quand('2025-11-20', T), 'en novembre 2025');
});

test('phrase : chaque situation a sa phrase', () => {
  const p = o => B.phrase({ n: 0, total: 0, doneToday: false, todo: true, ...o });
  assert.equal(p({}), 'Ta première séance t\'attend.');
  assert.equal(p({ total: 12 }), 'On s\'y remet ?');
  assert.equal(p({ n: 1, total: 1 }), 'Une séance de faite. La 2e t\'attend.');
  assert.equal(p({ n: 19, total: 40 }), 'Déjà 19 séances. La 20e t\'attend.');
  assert.equal(p({ n: 20, total: 41, doneToday: true, todo: false }), 'C\'est fait. 20 séances en 30 jours.');
  assert.equal(p({ n: 1, total: 1, doneToday: true, todo: false }), 'C\'est fait. Ta première séance est notée.');
  assert.equal(p({ n: 1, total: 9, doneToday: true, todo: false }), 'C\'est fait. Tu es reparti.');
  assert.equal(p({ n: 19, total: 40, todo: false }), 'Déjà 19 séances. Aujourd\'hui, repos.');
  assert.equal(p({ n: 1, total: 3, todo: false }), 'Une séance de faite. Aujourd\'hui, repos.');
});

test('batons : un trait par séance, le prochain en pointillés', () => {
  const c = (h, x) => h.split(x).length - 1;
  assert.equal(c(B.batons(19, true), 'class="b'), 19);
  assert.equal(c(B.batons(19, true), 'class="nx'), 1);
  assert.equal(c(B.batons(19, false), 'class="nx'), 0);
  assert.equal(c(B.batons(0, true), 'class="nx'), 1);
  assert.equal(c(B.batons(47, true), 'class="b'), 30);
  assert.equal(B.batons(19, true), B.batons(19, true));
});

test('semaines : pleines, entamée, à venir', () => {
  const c = (h, x) => h.split(x).length - 1;
  const h = B.semaines([1, 1, 0.5], 8);
  assert.equal(c(h, 'class="b"'), 3);
  assert.equal(c(h, 'class="nx"'), 6);
  assert.match(h, /2 semaines complètes sur 8/);
  assert.equal(c(B.semaines([], 0), 'class="nx"'), 4);
  assert.equal(c(B.semaines(Array(5).fill(1), 0), 'class="b"'), 5);
  assert.equal(c(B.semaines(Array(30).fill(1), 0), 'class="b"'), 10);
});

test('perfs : répétitions et secondes sans charge, course par distance, échauffement ignoré', () => {
  const l = B.perfs([
    { date: '2026-11-01', status: 'done', type: 'muscu', ex: [{ n: 'Pompes', s: '3', r: '10', kg: '' }, { n: 'Gainage', s: '3', r: '30 s', kg: '' }, { n: 'Échauffement', s: '1', r: '8 min', kg: '' }] },
    { date: '2026-12-20', status: 'done', type: 'muscu', ex: [{ n: 'pompes', s: '3', r: '12', kg: '', done: '15, 14, 12' }] },
    { date: '2026-11-02', status: 'done', type: 'course', dist: '6', time: '36:10' },
    { date: '2026-12-19', status: 'done', type: 'course', dist: '5,8', time: '33:10' }], T);
  const by = Object.fromEntries(l.map(p => [p.key, p]));
  assert.deepEqual(Object.keys(by).sort(), ['course-6', 'gainage', 'pompes']);
  assert.equal(by.gainage.unit, 's');
  const p = B.compare(by.pompes, T), c = B.compare(by['course-6'], T);
  assert.deepEqual([p.old, p.now, p.up], [10, 15, true]);
  assert.deepEqual([c.old, c.now, c.up], [2170, 1990, true]);
});

test('duel : score contre soi-même, sans adversaire si rien à comparer', () => {
  const l = [s('2026-10-20', 'Squat', 70), s('2026-10-21', 'Rowing', 50), s('2026-12-15', 'Squat', 80), s('2026-12-16', 'Rowing', 45), s('2026-12-17', 'Dips', 5)];
  const d = B.duel(l, T, 61);
  assert.deepEqual([d.win, d.lose, d.rows.length], [2, 1, 3]);
  assert.equal(B.duel(l, T, 365).rows.length, 0);
});

test('perfs : séries et reps faites accompagnent la charge', () => {
  const s = (date, ex) => ({ status: 'done', date, ex: [ex] }), f = e => B.perfs([s('2026-12-01', { n: 'Squat', ...e })], '2026-12-02')[0].pts[0].f;
  assert.equal(f({ s: '5', r: '5', kg: '95' }), '5 × 5');
  assert.equal(f({ s: '4', r: '8', kg: '65', done: '8,8,8,7' }), '4 × 7-8');
  assert.equal(f({ s: '4', r: '8', kg: '65', done: '8,8,8' }), '3 × 8');
  assert.equal(f({ s: '3', r: '40 s', done: '40,40,40' }), '3 × 40 s');
  assert.equal(f({ kg: '95' }), '');
  const p = B.perfs([s('2026-11-01', { n: 'Squat', s: '5', r: '5', kg: '80' }), s('2026-12-01', { n: 'Squat', s: '5', r: '5', kg: '95' })], '2026-12-02')[0];
  assert.equal(B.compare(p, '2026-12-02').f, '5 × 5');
});

test('gras : 7 700 kcal par kilo, jours inconnus pas comptés', () => {
  assert.deepEqual(B.gras([{ eaten: 2000, need: 2550 }, null, ...Array(6).fill({ eaten: 2000, need: 2550 })]), { n: 7, kcal: 3850, kg: 0.5 });
  assert.equal(B.gras([{ eaten: 2900, need: 2130 }]).kg, -0.1);
  assert.deepEqual(B.gras([null]), { n: 0, kcal: 0, kg: 0 });
});

test('poidsGras : part de la pesée, plate les jours pas comptés', () => {
  const P = [{ d: '2026-12-01', v: 72 }], J = d => ({ d, need: 2770, eaten: 2000 });
  const r = B.poidsGras(P, [J('2026-12-04'), { d: '2026-12-03', why: 'x' }, J('2026-12-01')]);
  assert.deepEqual(r.map(x => [x.d, Math.round(x.v * 10) / 10]), [['2026-12-01', 72], ['2026-12-02', 71.9], ['2026-12-04', 71.9], ['2026-12-05', 71.8]]);
  assert.deepEqual(B.poidsGras(P, [null]), []);
  assert.deepEqual(B.poidsGras([], [J('2026-12-01')]), []);
});

test('année : familles, jours vides, repos et à venir', () => {
  const s = (date, type, status = 'done') => ({ kind: 'session', date, type, status });
  const a = B.annee([s('2026-12-17', 'muscu'), s('2026-12-17', 'savate'), s('2026-12-19', 'natation'), s('2026-12-20', 'muscu', 'plan'), s('2027-01-02', 'muscu')], 2026, '2026-12-27');
  assert.equal(a.n, 3); assert.equal(a.actifs, 2); assert.equal(a.first, '2026-12-17');
  assert.deepEqual(a.fam, { muscu: 1, club: 1, course: 1 });
  const dec = a.mois[11], j = n => dec.jours[n - 1];
  assert.equal(dec.n, 3); assert.equal(dec.lead, 1); assert.equal(dec.jours.length, 31);
  assert.deepEqual(j(17).f, ['muscu', 'club']);
  assert.deepEqual([16, 17, 18, 20, 27, 28].map(n => j(n).st), ['avant', 'fait', 'repos', 'repos', 'repos', 'avenir']);
});

test('année : bissextile, et année vide', () => {
  assert.equal(B.annee([], 2028, '2028-05-01').mois[1].jours.length, 29);
  const v = B.annee([{ date: '2026-12-17', type: 'muscu', status: 'done' }], 2027, '2027-01-03');
  assert.equal(v.n, 0); assert.deepEqual(v.mois[0].jours.slice(0, 4).map(j => j.st), ['repos', 'repos', 'repos', 'avenir']);
});

test('jauges : part faite, semaine en cours, 12 au plus', () => {
  const c = (h, x) => h.split(x).length - 1;
  const h = B.jauges([1, 1, 0.5], 8);
  assert.equal(c(h, '<b'), 8);
  assert.equal(c(h, 'width:100%'), 2);
  assert.match(h, /class="on"><b style="width:50%"/);
  assert.match(h, /2 semaines complètes sur 8/);
  assert.equal(c(B.jauges([], 0), '<b'), 4);
  assert.equal(c(B.jauges(Array(5).fill(1), 0), '<b'), 8);
  assert.match(B.jauges(Array(30).fill(1), 0), /class="on"/);
  assert.equal(c(B.jauges(Array(30).fill(1), 0), '<b') <= 12, true);
});
