// Tests du calendrier : node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/calendrier.js');

test('semaine et mois commencent un lundi, même au changement d\'heure et d\'année', () => {
  assert.deepEqual(C.semaine('2027-01-01'), ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  assert.equal(C.plus('2027-03-28', 1), '2027-03-29');
  for (const d of ['2027-01-15', '2027-02-03', '2027-03-31', '2027-08-01']) {
    const m = C.mois(d); assert.equal(m.length % 7, 0); assert.equal(C.jour(m[0]), 0);
    assert.equal(m.filter(x => x.slice(0, 7) === d.slice(0, 7)).length, new Date(+d.slice(0, 4), +d.slice(5, 7), 0).getDate());
  }
  assert.equal(C.moisPlus('2027-01-31', 1), '2027-02-01'); assert.equal(C.moisPlus('2027-01-31', -1), '2026-12-01');
});
const club = { id: 'c', t: 'club', date: '2027-01-04', days: [0, 2, 4], h: 1140, dur: 90, to: '2027-06-30' };
test('le club revient les bons jours, entre ses deux dates', () => {
  assert.ok(C.lieu(club, '2027-01-04') && C.lieu(club, '2027-01-06') && C.lieu(club, '2027-06-30'));
  assert.ok(!C.lieu(club, '2027-01-05') && !C.lieu(club, '2027-01-01') && !C.lieu(club, '2027-07-02'));
  assert.ok(!C.lieu({ ...club, ex: { '2027-01-06': 1 } }, '2027-01-06'));
});
test('déplacer un seul jour ne touche pas les autres', () => {
  const o = C.seul(club, '2027-01-06', { date: '2027-01-07', h: 1080 }, 'n');
  assert.ok(!C.lieu(o.c, '2027-01-06') && C.lieu(o.c, '2027-01-08') && C.lieu(o.c, '2027-01-13'));
  assert.ok(C.lieu(o.n, '2027-01-07') && !C.lieu(o.n, '2027-01-14')); assert.equal(o.n.h, 1080);
});
test('changer la suite garde le passé', () => {
  const o = C.suite(club, '2027-02-01', { h: 1200, days: [1] }, 'n');
  assert.ok(C.lieu(o.c, '2027-01-29') && !C.lieu(o.c, '2027-02-01'));
  assert.ok(C.lieu(o.n, '2027-02-02') && !C.lieu(o.n, '2027-02-01')); assert.equal(o.n.to, '2027-06-30');
  assert.deepEqual(Object.keys(C.suite(club, '2027-01-04', { h: 1200 }, 'n')), ['c']);
  assert.deepEqual(C.suite(club, '2027-01-04', null, 'n'), { c: null });
  assert.equal(C.suite(club, '2027-01-06', null, 'n').c.to, '2027-01-05');
});
test('les blocs qui se chevauchent sont côte à côte', () => {
  const r = C.colonnes([{ id: 'a', h: 600, dur: 60 }, { id: 'b', h: 630, dur: 60 }, { id: 'c', h: 660, dur: 30 }, { id: 'd', h: 700, dur: 45 }]);
  const g = Object.fromEntries(r.map(x => [x.e.id, [x.col, x.n]]));
  assert.deepEqual(g, { a: [0, 2], b: [1, 2], c: [0, 2], d: [0, 1] });
  assert.deepEqual(C.colonnes([{ id: 'a', h: 600, dur: 60 }, { id: 'b', h: 660, dur: 60 }]).map(x => x.n), [1, 1]);
});
test('une séance placée quitte la barre, une clé en double reste une fois', () => {
  assert.deepEqual(C.aPlacer([{ key: 'a' }, { key: 'b' }, { key: 'a' }], ['a']).map(x => x.key), ['b', 'a']);
});
test('les heures tombent sur le quart d\'heure et restent dans la journée', () => {
  assert.equal(C.cale(1087, 60), 1080); assert.equal(C.cale(100, 60), 360); assert.equal(C.cale(1375, 60), 1320);
  assert.equal(C.hm(1140), '19h'); assert.equal(C.hm(1150), '19h10'); assert.equal(C.duree(90), '1h30');
  assert.equal(C.libre([{ h: 1080, dur: 60 }], 60), 1140);
});
