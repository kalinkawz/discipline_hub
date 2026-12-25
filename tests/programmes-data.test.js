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
    const keys = S.slots.map((s, i) => s.k ?? s.role + i);
    assert.equal(new Set(keys).size, keys.length, `${k} : une clé par case`);
    if (S.slots.some(s => s.k == null)) {
      const roles = S.slots.map(s => s.role);
      assert.equal(new Set(roles).size, roles.length, `${k} : un rôle par case`);
    }
    for (const sl of S.slots) {
      assert.equal(sl.r.length, 3, k);
      if (Array.isArray(sl.s)) assert.equal(sl.s.length, 3, k);
      for (const id of sl.pick || []) assert.ok(D.EXOS.some(e => e.id === id), `${k} : ${id} inconnu`);
      for (const id of Object.keys(sl.rx || {})) assert.ok((sl.pick || []).includes(id), `${k} : rx ${id} hors pick`);
      for (const eq of [0, 1, 2]) assert.ok(P.fillSlot(sl, eq, D, {}, 'x'), `${k} ${sl.role} eq ${eq}`);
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

// ---- Qualité des programmes proposés (muscu, course, combat) ----
const shownWeeks = (o = {}) => {
  const out = [];
  for (const sp of D.SPORTS.filter(s => D.SHOWN.includes(s.id))) for (const po of sp.postes) for (const equip of [0, 1, 2]) for (const level of ['deb', 'reg', 'conf']) {
    const prog = { sport: sp.id, poste: po.id, equip, level, perWeek: 6, clubDays: [], start: '2027-01-04', ...o };
    out.push({ sp, po, equip, level, w: P.buildWeek(prog, D, o.day || '2027-01-04'), prog });
  }
  return out;
};

test('jamais deux fois le même exercice dans une séance', () => {
  for (const { sp, po, equip, level, w } of shownWeeks()) for (const s of w.sessions) {
    const ids = s.ex.map(e => e.exo.id);
    assert.equal(new Set(ids).size, ids.length, `${sp.id}/${po.id}/${equip}/${level} ${s.key} : ${ids}`);
  }
});

test('force en salle : les 4 grands mouvements, 5 répétitions qui ne bougent pas, la charge progresse', () => {
  const ex = (k, day) => P.buildWeek({ sport: 'muscu', poste: 'force', equip: 2, level: 'reg', perWeek: 3, start: '2027-01-04' }, D, day)
    .sessions.find(s => s.key === k).ex;
  assert.deepEqual(ex('mf-bas', '2027-01-04').slice(1, 3).map(e => e.exo.id), ['squat-barre', 'dev-couche']);
  assert.deepEqual(ex('mf-haut', '2027-01-04').slice(1, 3).map(e => e.exo.id), ['souleve-terre', 'dev-militaire']);
  for (const day of ['2027-01-04', '2027-01-18', '2027-06-07']) {
    const sq = ex('mf-bas', day)[1];
    assert.equal(sq.r, 5, day); assert.ok(sq.rest >= 180);
  }
  // pas de sauts ni d'exercice de jambes dans une séance « haut du corps »
  const haut = P.buildWeek({ sport: 'muscu', poste: 'muscle', equip: 2, level: 'reg', perWeek: 4, start: '2027-01-04' }, D, '2027-01-04').sessions.find(s => s.key === 'mm-haut');
  assert.ok(haut.ex.every(e => !['force-bas', 'explo', 'ischios', 'mollets'].includes(e.exo.role)));
  const bas = P.buildWeek({ sport: 'muscu', poste: 'muscle', equip: 2, level: 'reg', perWeek: 4, start: '2027-01-04' }, D, '2027-01-04').sessions.find(s => s.key === 'mm-bas');
  assert.ok(bas.ex.every(e => ['echauffement', 'force-bas', 'ischios', 'mollets', 'gainage'].includes(e.exo.role)), bas.ex.map(e => e.exo.id).join());
});

test('prise de masse, 3 séances : au moins 9 séries par semaine pour chaque grand groupe musculaire', () => {
  const groups = { pectoraux: ['dev', 'inc', 'dh'], dos: ['row', 'tv', 'trac'], cuisses: ['sq', 'pr', 'fe'], 'arrière des cuisses': ['rdl', 'isc', 'ht'] };
  for (const equip of [0, 1, 2]) {
    const w = P.buildWeek({ sport: 'muscu', poste: 'muscle', equip, level: 'reg', perWeek: 3, start: '2027-01-04' }, D, '2027-01-04');
    for (const [g, keys] of Object.entries(groups)) {
      const n = w.sessions.flatMap(s => s.ex).filter(e => keys.includes(e.slotKey.split('.')[1])).reduce((a, e) => a + e.s, 0);
      assert.ok(n >= 9, `${g} eq ${equip} : ${n} séries`);
    }
  }
});

test('course : au moins 75 % du temps en endurance facile, volumes plafonnés, renforcement sans machine', () => {
  for (const poste of ['5-10', 'semi']) for (const level of ['deb', 'reg', 'conf']) for (const pw of [3, 4, 5]) {
    const w = P.buildWeek({ sport: 'course', poste, equip: 2, level, perWeek: pw, start: '2027-01-04' }, D, '2027-01-18');
    let easy = 0, hard = 0;
    for (const e of w.sessions.flatMap(s => s.ex)) {
      if (e.exo.role === 'seuil') hard += e.s * e.r;
      else if (e.exo.role === 'fractionne') { const t = e.s * e.r * e.exo.t / 60; hard += t / 2; easy += t / 2; }
      else if (e.unit === 'min' && e.exo.role !== 'mobilite') easy += e.s * e.r;
    }
    assert.ok(easy / (easy + hard) >= 0.75, `${poste}/${level}/${pw} : ${Math.round(easy)} / ${Math.round(hard)}`);
    for (const e of w.sessions.flatMap(s => s.ex)) assert.ok(e.exo.eq === 0, `${poste} : ${e.exo.id}`);
  }
  const late = P.buildWeek({ sport: 'course', poste: 'semi', equip: 0, level: 'conf', perWeek: 5, start: '2027-01-04' }, D, '2028-01-19');
  assert.ok(late.sessions.flatMap(s => s.ex).every(e => e.exo.role !== 'sortie-longue' || e.r <= 150));
  assert.ok(late.sessions.flatMap(s => s.ex).every(e => e.exo.role !== 'endurance' || e.r <= 60));
});

test('semaine 4 plus légère que la semaine 3, séances de musculation avec échauffement', () => {
  for (const { sp, po, equip, level, prog } of shownWeeks()) {
    const w3 = P.buildWeek(prog, D, '2027-01-18'), w4 = P.buildWeek(prog, D, '2027-01-25');
    for (const s of w4.sessions) {
      const s3 = w3.sessions.find(x => x.key === s.key);
      assert.ok(P.estimate(s.ex) <= P.estimate(s3.ex), `${sp.id}/${po.id}/${equip}/${level} ${s.key}`);
      if (s.type === 'muscu') assert.equal(s.ex[0].exo.role, 'echauffement', s.key);
    }
  }
});

test('combat : force, puissance, cou et adducteurs, rien de plus de 60 min', () => {
  const w = P.buildWeek({ sport: 'savate', poste: 'combat', equip: 1, level: 'reg', perWeek: 4, clubDays: [1, 3], start: '2027-01-04' }, D, '2027-01-04');
  const prep = w.sessions.filter(s => !s.club);
  assert.deepEqual(prep.map(s => s.key), ['sv-haut', 'sv-explo']);
  const ids = prep.flatMap(s => s.ex.map(e => e.exo.id));
  for (const id of ['goblet-squat', 'tractions', 'cou', 'copenhague', 'swing-kettlebell']) assert.ok(ids.includes(id), id);
  for (const { sp, w: wk } of shownWeeks({ day: '2027-01-18' })) if (sp.id === 'savate') assert.ok(wk.sessions.every(s => s.dur <= 60), wk.sessions.map(s => s.key + ' ' + s.dur).join());
});

// Matériel précis (« Mon matériel change »)
const G = D.GEAR.map(g => g.id);
const base = o => ({ sport: 'muscu', poste: 'force', equip: 0, level: 'reg', perWeek: 3, clubDays: [], matchDay: null, start: '2026-12-21', swaps: {}, removed: [], added: [], dur: {}, ...o });
const names = (p, day, asOf) => P.buildWeek(p, D, day, asOf).sessions.map(s => s.ex.map(e => e.exo.id));

test('matériel précis : tout besoin existe dans la liste, les exercices sans matériel ne demandent rien', () => {
  for (const e of D.EXOS) {
    assert.equal(!!e.need, e.eq > 0, e.id);
    for (const n of e.need || []) assert.ok(n === 'salle' || G.includes(n), `${e.id} : ${n}`);
  }
});

test('matériel précis : aucune des 256 combinaisons ne demande autre chose, ni ne répète un exercice', () => {
  for (const sp of D.SPORTS.filter(s => D.SHOWN.includes(s.id))) for (const po of sp.postes) for (let m = 0; m < 1 << G.length; m++) {
    const gear = G.filter((_, i) => m >> i & 1);
    const w = P.buildWeek(base({ sport: sp.id, poste: po.id, perWeek: 5, equip: 2, gear }), D, '2026-12-21');
    for (const s of w.sessions.filter(s => !s.club)) {
      assert.equal(s.ex.length, D.SESSIONS[s.key].slots.length);
      for (const e of s.ex) assert.ok((e.exo.need || []).every(n => gear.includes(n)), `${gear} : ${e.exo.id}`);
      const ids = s.ex.map(e => e.exo.id);
      assert.equal(new Set(ids).size, ids.length, `${sp.id}/${po.id}/${gear}/${s.key} : ${ids}`);
    }
  }
});

test('changement de matériel : pris à la date prévue, progression gardée, retour à l\'ancien après', () => {
  const p = base({ tune: { 'gainage-planche': 5 }, kg: { 'goblet-squat': 24 } });
  p.gears = P.changeGear(p, D, { from: '2026-12-30', to: '2027-01-10', equip: 1, gear: null });
  assert.deepEqual(p.gears.map(g => g.from), ['2026-12-30', '2027-01-11']);
  const w = P.buildWeek(p, D, '2026-12-28'), b = P.buildWeek(base(), D, '2026-12-28');
  assert.equal(w.week, 2);
  assert.deepEqual(w.sessions.map(s => [s.key, s.day]), b.sessions.map(s => [s.key, s.day]));
  for (const s of w.sessions) {
    const now = s.ex.some(e => e.exo.need);
    assert.equal(now, s.day >= 2, `${s.key} jour ${s.day}`);
  }
  // une séance en retard prend le matériel du jour où on la fait
  assert.ok(P.buildWeek(p, D, '2026-12-31').sessions.every(s => s.ex.some(e => e.exo.need)));
  // commencer en avance une séance prévue après le changement : matériel d'aujourd'hui
  assert.deepEqual(names(p, '2026-12-28', '2026-12-28'), names(base(), '2026-12-28'));
  assert.deepEqual(names(p, '2027-01-11'), names(base(), '2027-01-11'));
  const gob = P.buildWeek(p, D, '2027-01-04').sessions.flatMap(s => s.ex).find(e => e.exo.id === 'goblet-squat');
  assert.equal(gob.kg, 24);
});

test('changement de matériel : un remplacement choisi reste s\'il convient, sinon il laisse la place', () => {
  const w = P.buildWeek(base({ equip: 1 }), D, '2026-12-21'), e = w.sessions.flatMap(s => s.ex).find(x => x.exo.id === 'dev-halteres');
  const p = base({ equip: 1, swaps: { [e.slotKey]: 'dev-epaules-halteres' } });
  assert.equal(P.changeGear(p, D, { from: '2026-12-22', equip: 1, gear: ['halteres', 'banc'] })[0].swaps[e.slotKey], 'dev-epaules-halteres');
  assert.deepEqual(P.changeGear(p, D, { from: '2026-12-22', equip: 0, gear: [] })[0].swaps, {});
  // un choix au poids du corps laisse la place quand la salle arrive
  const q = base({ swaps: { [e.slotKey]: 'pompes-diamant' } });
  assert.deepEqual(P.changeGear(q, D, { from: '2026-12-22', equip: 2, gear: null })[0].swaps, {});
});

test('changement de matériel : un nouveau changement remplace ceux prévus après lui', () => {
  const p = base();
  p.gears = P.changeGear(p, D, { from: '2027-01-10', equip: 2, gear: null });
  assert.deepEqual(P.changeGear(p, D, { from: '2027-01-05', equip: 1, gear: ['halteres'] }).map(g => g.from), ['2027-01-05']);
  assert.equal(P.at({ ...p, gears: P.changeGear(p, D, { from: '2027-01-05', to: '2027-01-20', equip: 0, gear: [] }) }, '2027-01-21').equip, 2);
});

test('aperçu : exercices qui changent, séance par séance', () => {
  const p = base(), d = P.gearDiff(p, { ...p, equip: 2 }, D, '2026-12-21');
  assert.ok(d.list.some(s => s.ex.some(x => x.b.exo.id === 'squat-barre' && !x.a.exo.need)));
  assert.ok(d.same > 0);
  assert.equal(P.gearDiff(p, p, D, '2026-12-21').list.length, 0);
});

test('mobilité : de vrais exercices, 15 à 25 min, les deux côtés gardés en semaine 4 et en affûtage', () => {
  for (const level of ['deb', 'reg', 'conf']) for (const [day, phase] of [['2026-12-21', null], ['2027-01-11', null], ['2026-12-21', 'aff']]) {
    const s = P.buildWeek(base({ perWeek: 4, level, phase }), D, day).sessions.find(x => x.key === 'mob');
    assert.ok(s.ex.length >= 8);
    assert.ok(s.dur >= 15 && s.dur <= 25, `${level} : ${s.dur} min`);
    assert.equal(s.ex.find(e => e.exo.id === 'mob-fente').s, 2);
  }
});

test('haltères à la maison : rowing, shrugs, épaules et jambes au choix, jamais posés d\'office', () => {
  const gear = ['traction', 'dips', 'halteres'], ch = D.EXOS.filter(e => e.choix);
  assert.ok(ch.length >= 8 && ch.every(e => e.h && P.canDo(e, 1, gear) && !P.canDo(e, 0, [])));
  for (const sp of D.SPORTS.filter(s => D.SHOWN.includes(s.id))) for (const po of sp.postes)
    for (const s of P.buildWeek(base({ sport: sp.id, poste: po.id, perWeek: 5, equip: 1, gear }), D, '2026-12-21').sessions) assert.ok(s.ex.every(e => !e.exo.choix), s.key);
  const e = P.buildWeek(base({ equip: 1, gear }), D, '2026-12-21').sessions.flatMap(s => s.ex).find(x => x.exo.role === 'tirage');
  assert.ok(P.alternatives(e.exo.id, 1, D, gear).some(x => x.id === 'rowing-haltere'));
  const sw = P.buildWeek(base({ equip: 1, gear, swaps: { [e.slotKey]: 'rowing-haltere' } }), D, '2026-12-21').sessions.flatMap(s => s.ex).find(x => x.slotKey === e.slotKey);
  assert.equal(sw.exo.id, 'rowing-haltere');
  assert.equal(sw.salle, false);
  // programme créé soi-même : l'exercice choisi reste
  const perso = { ...base({ equip: 1, gear }), sport: 'perso', poste: 'perso', custom: [{ k: 0, n: 'A', type: 'muscu', ex: [{ k: 0, id: 'shrugs', s: 3, r: 15 }] }] };
  assert.equal(P.buildWeek(perso, D, '2026-12-21').sessions[0].ex[0].exo.id, 'shrugs');
});
