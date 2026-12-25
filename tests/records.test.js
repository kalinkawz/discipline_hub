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

test('maison : curls, triceps et militaire d\'office avec des poids, rowing, épaules, shrugs et jambes au choix ; pas de développé couché', () => {
  const gear = ['traction', 'dips', 'halteres', 'barre'], ok = D.EXOS.filter(e => e.need && !e.choix && P.canDo(e, 2, gear)).map(e => e.id).sort();
  assert.deepEqual(ok, ['curl-barre', 'curl-halteres', 'dev-epaules-halteres', 'dev-militaire', 'dips', 'extension-triceps-halteres', 'tractions', 'tractions-supination']);
  for (const id of ['dev-couche', 'dev-halteres', 'rowing-barre', 'squat-barre']) assert.ok(!P.canDo(X(id), 2, gear), id);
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

// Haltères réglables de Nico : deux barres de 2 kg, 4 disques de 2 kg et 8 de 1 kg.
const HALT = { n: 2, barre: 2, disques: [{ kg: 2, n: 4 }, { kg: 1, n: 8 }] };

test('haltères : seulement les charges montables, même poids de chaque côté', () => {
  assert.deepEqual(R.charges(HALT, 2).map(c => c.kg), [2, 4, 6, 8, 10]);
  assert.deepEqual(R.charges(HALT, 1).map(c => c.kg), [2, 4, 6, 8, 10, 12, 14, 16, 18]);
  assert.deepEqual(R.charges(HALT, 2).find(c => c.kg === 8).cote, [2, 1]);
  assert.deepEqual(R.charges(HALT, 1).find(c => c.kg === 6).cote, [2]);
  // disques impairs ou à virgule, un seul haltère, rien de saisi
  assert.deepEqual(R.charges({ n: 2, barre: 1.5, disques: [{ kg: 1.25, n: 4 }, { kg: 5, n: 3 }] }, 2).map(c => c.kg), [1.5, 4]);
  assert.deepEqual(R.charges({ ...HALT, n: 1 }, 2).at(-1).kg, 18);
  assert.deepEqual(R.charges(null, 1), []);
  assert.deepEqual(R.charges({ n: 2, disques: [] }, 1), []);
});

test('haltères : une charge proposée est toujours possible et jamais au-dessus du calcul', () => {
  for (const e of D.EXOS.filter(e => e.h)) {
    const l = R.charges(HALT, e.h);
    for (let v = 1; v <= 60; v++) for (const r of [5, 8, 12, 15]) {
      const c = R.charge(v, r, e, l);
      assert.ok(l.some(x => x.kg === c));
      assert.ok(c <= v / (1 + (r + 2.5) / 30) + 1e-6 || c === l[0].kg, `${e.id} ${v} × ${r} : ${c}`);
    }
    assert.ok(R.montee(20, e, l).every(x => l.some(y => y.kg === x.kg)));
  }
});

test('haltères : répétitions d\'abord si le saut est gros, puis la charge, puis encore des répétitions au maximum', () => {
  const l = R.charges(HALT, 1);
  assert.deepEqual(R.monter(l, 4, 0), { kg: 4, tune: 1 });
  assert.deepEqual(R.monter(l, 4, 4), { kg: 6, tune: 0 });
  assert.deepEqual(R.monter(l, 12, 0), { kg: 14, tune: 0 });
  assert.deepEqual(R.monter(l, 12, -2), { kg: 14, tune: -2 });
  assert.deepEqual(R.monter(l, 18, 6), { kg: 18, tune: 7 });
});
