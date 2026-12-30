// Tests des besoins du jour et par repas : node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../js/besoins.js');
const pres = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m} : ${a} au lieu de ${b}`);
const club = { kcal: 3300, prot: 153, w: 85, min: 90, moment: 'soir' }, repos = { ...club, kcal: 2550, min: 0 };

test('les repas additionnés donnent la journée, avec ou sans séance', () => {
  for (const o of [club, repos, { ...club, min: 45 }, { ...club, moment: 'matin' }, { ...club, moment: 'midi' }, { kcal: 1500, prot: 90, w: 55, min: 90 }]) {
    const j = B.jour(o); pres(j.pr * 4 + j.gl * 4 + j.li * 9, j.kc, 1, 'kcal');
    for (const k of ['kc', 'pr', 'gl', 'li']) pres(Object.values(j.repas).reduce((s, r) => s + r[k], 0), j[k], .01, k);
    for (const r of Object.values(j.repas)) assert.ok(r.pr >= 0 && r.gl >= 0 && r.li >= 0);
  }
});
test('jour de club : les chiffres de la maquette validée', () => {
  const j = B.jour(club); pres(j.gl, 466, 2, 'glucides'); pres(j.li, 92, 1, 'lipides');
  pres(j.repas.col.pr, 21, 1, 'prot. collation'); pres(j.repas.col.gl, 85, 1, 'gluc. collation'); pres(j.repas.soir.gl, 152, 2, 'gluc. dîner');
});
test('jour de repos : pas de collation et moins de glucides', () => {
  const j = B.jour(repos); assert.equal(j.repas.col, undefined); assert.ok(j.gl < B.jour(club).gl);
});
test('séance courte : une collation plus légère', () => {
  pres(B.jour({ ...club, min: 45 }).repas.col.gl, 42.5, .1, 'gluc.');
});
test('sans calories connues, tout est à zéro', () => {
  const j = B.jour({ kcal: 0, prot: 0, w: 0, min: 90 }); assert.equal(j.li + j.gl + j.repas.midi.kc, 0);
});
test('la collation se place selon l\'heure de la séance', () => {
  assert.deepEqual(B.ordre('soir'), ['pdj', 'midi', 'col', 'soir']); assert.deepEqual(B.ordre('matin'), ['pdj', 'col', 'midi', 'soir']); assert.deepEqual(B.ordre(), B.ordre('soir'));
});
test('une séance enregistrée n\'est jamais comptée deux fois', () => {
  const plan = [{ key: 'club', type: 'savate', club: true, date: '2027-01-04' }, { key: 'haut', type: 'muscu', date: '2027-01-05' }, { key: 'club', type: 'savate', club: true, date: '2027-01-06' }];
  const dates = d => B.restantes(plan, d, 'p1').map(s => s.date);
  assert.deepEqual(dates([]), ['2027-01-04', '2027-01-05', '2027-01-06']);
  assert.deepEqual(dates([{ prog: 'p1', blk: 'club', status: 'done', date: '2027-01-04', type: 'savate' }]), ['2027-01-05', '2027-01-06']);
  assert.deepEqual(dates([{ prog: 'p1', blk: 'haut', status: 'planned', date: '2027-01-07', type: 'muscu' }]), ['2027-01-04', '2027-01-06']);
  assert.deepEqual(dates([{ status: 'done', date: '2027-01-06', type: 'savate' }]), ['2027-01-04', '2027-01-05']);
  assert.deepEqual(dates([{ status: 'done', date: '2027-01-05', type: 'course' }]).length, 3);
});

test('restantes : une séance déplacée libère son jour d\'origine, pas l\'autre du même nom', () => {
  const l = [{ key: 'a', type: 'muscu', date: '2026-12-28' }, { key: 'a', type: 'muscu', date: '2026-12-30' }];
  const d = [{ id: 'y', prog: 'p', blk: 'a', type: 'muscu', status: 'planned', date: '2027-01-01', de: '2026-12-30' }];
  assert.deepEqual(B.restantes(l, d, 'p').map(s => s.date), ['2026-12-28']);
});
