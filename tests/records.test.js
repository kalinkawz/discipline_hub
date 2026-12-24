// Tests des records : node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../js/records.js');
const D = require('../js/programmes-data.js');
const P = require('../js/programmes.js');
const X = id => D.EXOS.find(e => e.id === id);
const T = '2027-01-15';

test('1RM : une répétition = la charge, 80 × 6 ≈ 96, rien au-delà de 10 répétitions', () => {
  assert.equal(R.rm(100, 1), 100);
  assert.equal(R.rm(80, 6), 96);
  assert.equal(R.rm(50, 11), 0);
  assert.equal(R.rm(0, 5), 0);
});

test('charge de travail : environ 80 % pour 5 répétitions, 75 % pour 8, arrondie au matériel', () => {
  assert.equal(R.charge(96, 5, X('dev-couche')), 77.5);
  assert.equal(R.charge(100, 8, X('squat-barre')), 75);
  assert.equal(R.charge(30, 8, X('dev-halteres')), 22);
});

test('type de test : 1RM à la barre, série lourde sinon, répétitions au poids du corps, rien en isolation', () => {
  assert.equal(R.kind(X('dev-couche'), 'reg'), 'rm');
  assert.equal(R.kind(X('dev-couche'), 'deb'), 'lourd');
  assert.equal(R.kind(X('goblet-squat'), 'conf'), 'lourd');
  assert.equal(R.kind(X('tractions'), 'reg'), 'max');
  assert.equal(R.kind(X('curl-barre'), 'reg'), null);
  assert.equal(R.kind(X('gainage-planche') || { id: 'x', role: 'gainage' }, 'reg'), null);
});

test('histoire : une séance n\'entre que si elle bat le record, un test y est toujours', () => {
  const s = (date, kg, done) => ({ status: 'done', date, ex: [{ n: 'Développé couché', kg, done, s: '3', r: '5' }] });
  const m = [{ m: 'rm', exo: 'dev-couche', date: '2026-12-01', v: 96, kg: 80, reps: 6, id: 'a' }, { m: 'rm', exo: 'dev-couche', date: '2027-01-14', v: 95, kg: 95, reps: 1, src: 'test', id: 'b' }];
  const h = R.histoire(D.EXOS, m, [s('2026-12-08', '80', '5, 5, 5'), s('2027-01-05', '85', '5, 5, 5'), { ...s('2027-01-06', '200', '1'), status: 'planned' }], T)['dev-couche'];
  assert.deepEqual(h.pts.map(p => p.v), [96, 99, 95]);
  assert.equal(h.best.v, 99);
  const t = R.histoire(D.EXOS, [], [{ status: 'done', date: T, ex: [{ n: 'Tractions', done: '7, 8, 6' }, { n: 'Développé couché', kg: 100, r: '1', test: true }] }], T);
  assert.equal(t.tractions.best.v, 8);
  assert.equal(t['dev-couche'], undefined);
});

test('tests proposés : seulement en semaine 4, sur des exercices déjà pratiqués, deux par séance au plus', () => {
  const prog = { sport: 'muscu', poste: 'force', equip: 2, level: 'reg', perWeek: 3, clubDays: [], start: '2026-12-21' };
  const wk = d => P.buildWeek(prog, D, d);
  const done = ['2026-12-22', '2026-12-29'].map(date => ({ status: 'done', date, ex: ['Squat barre', 'Développé couché', 'Rowing barre', 'Soulevé de terre'].map(n => ({ n, kg: 60, r: '5' })) }));
  assert.deepEqual(R.tests(wk('2027-01-04'), 'reg', {}, done, '2027-01-04'), {});
  const w = wk(T), t = R.tests(w, 'reg', {}, done, T), ids = w.sessions.flatMap(s => s.ex).filter(e => t[e.slotKey]).map(e => e.exo.id);
  assert.deepEqual(ids, ['squat-barre', 'dev-couche', 'souleve-terre']);
  assert.deepEqual(R.tests(w, 'reg', {}, [], T), {});
  assert.deepEqual(R.tests({ ...w, phase: 'aff' }, 'reg', {}, done, T), {});
  const h = { 'squat-barre': { pts: [{ d: '2027-01-12', src: 'test' }] } };
  assert.ok(!Object.keys(R.tests(w, 'reg', h, done, T)).some(k => w.sessions.flatMap(s => s.ex).find(e => e.slotKey === k).exo.id === 'squat-barre'));
});

test('maison : seuls curls, extensions triceps et développé militaire utilisent des poids ; dips et tractions avec leur barre', () => {
  const gear = ['traction', 'dips', 'halteres', 'barre'], ok = D.EXOS.filter(e => e.need && P.canDo(e, 2, gear)).map(e => e.id).sort();
  assert.deepEqual(ok, ['curl-barre', 'curl-halteres', 'dev-epaules-halteres', 'dev-militaire', 'dips', 'extension-triceps-halteres', 'tractions']);
  const ids = p => P.buildWeek({ sport: 'muscu', poste: p, equip: 1, gear: ['traction', 'dips'], level: 'reg', perWeek: 4, clubDays: [], start: '2026-12-21' }, D, '2026-12-21').sessions.flatMap(s => s.ex.map(e => e.exo.id));
  for (const p of ['force', 'muscle']) for (const x of ['dips', 'tractions', 'pompes']) assert.ok(ids(p).includes(x), `${p} : ${x}`);
});

test('pas de minimum : avec 1 traction au maximum, les séries restent à 1, même la 3e semaine', () => {
  const prog = { sport: 'muscu', poste: 'force', equip: 1, gear: ['traction'], level: 'reg', perWeek: 3, clubDays: [], start: '2026-12-21' };
  const f = (p, d) => P.buildWeek(p, D, d).sessions.flatMap(s => s.ex).find(e => e.exo.id === 'tractions');
  const tune = { tractions: R.series(1) - f(prog, '2026-12-21').base };
  for (const d of ['2026-12-21', '2027-01-04', '2027-01-11']) assert.equal(f({ ...prog, tune }, d).r, 1);
});

test('ancien test « Tractions max » repris comme record', () => {
  assert.equal(R.histoire(D.EXOS, [{ m: 'perf', label: 'Tractions max', date: '2026-12-01', v: 9, id: 'z' }], [], T).tractions.best.v, 9);
});
