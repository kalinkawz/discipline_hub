// Tests d'intégrité du catalogue : node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../js/programmes-data.js');
const P = require('../js/programmes.js');
const TYPES = ['savate', 'sparring', 'muscu', 'course', 'cardio', 'mobilite', 'foot', 'hand', 'footus', 'natation'];

test('ids d\'exercices uniques, champs complets', () => {
  const ids = D.EXOS.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const e of D.EXOS) {
    assert.ok(e.n && e.role && [0, 1, 2].includes(e.eq) && e.cons, e.id);
    assert.ok(['reps', 's', 'm', 'min', 'rounds'].includes(e.unit), e.id);
  }
});

test('chaque case de séance a un exercice pour chaque niveau de matériel', () => {
  for (const [k, S] of Object.entries(D.SESSIONS)) {
    assert.ok(TYPES.includes(S.type), k);
    assert.ok(S.n && S.dur > 0 && S.slots.length, k);
    const roles = S.slots.map(s => s.role);
    assert.equal(new Set(roles).size, roles.length, `${k} : un rôle par case`);
    for (const sl of S.slots) {
      assert.equal(sl.r.length, 3, k);
      for (const eq of [0, 1, 2]) assert.ok(D.EXOS.some(e => e.role === sl.role && e.eq <= eq), `${k} ${sl.role} eq ${eq}`);
    }
  }
});

test('sports : séances et indicateurs existants', () => {
  assert.deepEqual(D.SPORTS.map(s => s.id), ['savate', 'muscu', 'course', 'foot', 'hand', 'footus', 'natation']);
  assert.deepEqual(D.SPORTS.find(s => s.id === 'footus').postes.map(p => p.id), ['lignes', 'rapides', 'lb-te', 'qb']);
  assert.deepEqual(D.SPORTS.find(s => s.id === 'natation').postes.map(p => p.id), ['sprint', 'demi-fond']);
  assert.ok(D.SPORTS.find(s => s.id === 'footus').match && !D.SPORTS.find(s => s.id === 'natation').match);
  assert.deepEqual(D.SPORTS.find(s => s.id === 'foot').postes.map(p => p.id), ['gardien', 'defenseur', 'milieu', 'attaquant']);
  assert.deepEqual(D.SPORTS.find(s => s.id === 'hand').postes.map(p => p.id), ['gardien', 'ailier', 'arriere', 'pivot']);
  for (const sp of D.SPORTS) {
    if (sp.club) assert.ok(TYPES.includes(sp.club.type) && sp.club.n, sp.id);
    for (const po of sp.postes) {
      assert.ok(po.sessions.length, po.id);
      for (const k of po.sessions) assert.ok(D.SESSIONS[k], `${sp.id}/${po.id} : ${k}`);
      for (const id of po.ind || sp.ind) assert.ok(D.INDICATORS[id], id);
    }
  }
  for (const [id, i] of Object.entries(D.INDICATORS)) assert.ok(['poids', 'test', 'max', 'perf'].includes(i.m) && i.n && i.better, id);
});

test('aucun exercice au-dessus du matériel, quelle que soit la combinaison', () => {
  for (const sp of D.SPORTS) for (const po of sp.postes) for (const equip of [0, 1, 2]) for (let pw = 2; pw <= 6; pw++) {
    const prog = { sport: sp.id, poste: po.id, equip, level: 'reg', perWeek: pw, clubDays: sp.club ? [0, 3] : [], matchDay: sp.club ? 5 : null,
      start: '2027-01-04', swaps: {}, removed: [], added: [], dur: {} };
    const w = P.buildWeek(prog, D, '2027-01-20');
    const prep = w.sessions.filter(s => !s.club);
    assert.ok(prep.length >= 1);
    for (const s of prep) {
      assert.equal(s.ex.length, D.SESSIONS[s.key].slots.length, `${sp.id}/${po.id}/${equip}/${s.key}`);
      for (const e of s.ex) assert.ok(e.exo.eq <= equip);
    }
    const ind = P.indicators(sp.id, po.id, equip, D);
    assert.ok(ind.length >= 2, `${sp.id}/${po.id}/${equip}`);
    if (equip === 0) assert.ok(ind.every(i => i.m !== 'max'), 'sans matériel : pas de kilos');
    if (sp.match && prep.length <= 3) assert.ok(prep.every(s => s.day !== 5 && s.day !== 4), `${sp.id}/${po.id} : pas de prépa le jour du match ni la veille`);
  }
});

test('postes : chaque poste d\'un sport co a ses propres priorités', () => {
  for (const id of ['foot', 'hand', 'footus']) {
    const sp = D.SPORTS.find(s => s.id === id);
    const firsts = sp.postes.map(p => p.sessions.slice(0, 2).join());
    assert.ok(new Set(firsts).size >= 3, id);
    assert.ok(sp.club && sp.match, id);
  }
});
