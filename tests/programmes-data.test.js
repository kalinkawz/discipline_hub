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
  assert.deepEqual(D.SPORTS.map(s => s.id), ['savate', 'muscu', 'athlete', 'course', 'foot', 'hand', 'footus', 'natation']);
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

// Matériel précis (« Mon matériel »)
const G = D.GEAR.map(g => g.id);
const base = o => ({ sport: 'muscu', poste: 'force', equip: 0, level: 'reg', perWeek: 3, clubDays: [], matchDay: null, start: '2026-12-21', swaps: {}, removed: [], added: [], dur: {}, ...o });
const names = (p, day, asOf) => P.buildWeek(p, D, day, asOf).sessions.map(s => s.ex.map(e => e.exo.id));

test('matériel précis : tout besoin existe dans la liste, les exercices sans matériel ne demandent rien', () => {
  for (const e of D.EXOS) {
    assert.equal(!!e.need, e.eq > 0, e.id);
    for (const n of e.need || []) assert.ok(n === 'salle' || G.includes(n), `${e.id} : ${n}`);
  }
});

test('matériel précis : aucune des combinaisons ne demande autre chose, ni ne répète un exercice', () => {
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
  for (const sp of D.SPORTS.filter(s => D.SHOWN.includes(s.id) && s.id !== 'athlete')) for (const po of sp.postes)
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

// ---- Athlète : le programme de Nico (docs/superpowers/specs/2026-12-25-programme-athlete-design.md) ----
const NICO = ['traction', 'dips', 'halteres', 'roulette'];
const ath = o => base({ sport: 'athlete', poste: 'athlete', equip: 1, gear: NICO, perWeek: 6, clubDays: [0, 2, 4], start: '2027-01-04', ...o });

test('Athlète : semaine avec club, semaine sans club, et moins de séances', () => {
  const k = (o, day = '2027-01-04') => P.buildWeek(ath(o), D, day).sessions.map(s => `${s.day}:${s.key}`);
  assert.deepEqual(k(), ['0:club', '1:at-lourd', '1:at-footing', '2:club', '3:at-volume', '4:club', '5:at-jambes']);
  assert.deepEqual(k({ clubDays: [] }), ['0:at-lourd', '1:at-jambes', '2:at-endu', '3:at-volume', '4:at-fract', '5:at-bras']);
  assert.deepEqual(P.buildWeek(ath({ perWeek: 5 }), D, '2027-01-04').sessions.filter(s => !s.club && s.key !== 'at-footing').map(s => s.key), ['at-lourd', 'at-jambes']);
  assert.ok(!k({ removed: ['at-footing'] }).some(x => /footing/.test(x)));
  for (const s of P.buildWeek(ath(), D, '2027-01-04').sessions) assert.ok(s.dur <= 90, `${s.key} ${s.dur}`);
});

test('Athlète : exercices prévus avec le matériel de Nico, et version sans matériel', () => {
  const ids = (key, o) => [ath(o), ath({ ...o, clubDays: [] })].flatMap(p => P.buildWeek(p, D, '2027-01-04').sessions).find(s => s.key === key).ex.map(e => e.exo.id).slice(1);
  assert.deepEqual(ids('at-lourd'), ['pompes-explosives', 'tractions', 'dev-militaire-1bras', 'dips', 'elevations-laterales', 'cou']);
  assert.deepEqual(ids('at-volume'), ['rowing-haltere', 'pompes-pieds-sureleves', 'tractions-supination', 'elevations-laterales', 'oiseau', 'shrugs', 'curl-halteres', 'extension-triceps-halteres']);
  assert.deepEqual(ids('at-jambes'), ['squats-sautes', 'squat-bulgare-halteres', 'souleve-roumain-1j-haltere', 'mollets', 'roue-abdos', 'cou']);
  assert.deepEqual(ids('at-lourd', { equip: 0, gear: [] }), ['pompes-explosives', 'rowing-table', 'pompes-pike', 'pompes-diamant', 'ytw', 'cou']);
  for (const key of ['at-lourd', 'at-volume', 'at-jambes', 'at-bras']) assert.ok(ids(key, { equip: 0, gear: [] }).every(id => D.EXOS.find(e => e.id === id).eq === 0), key);
});

test('Athlète : les fourchettes ne bougent qu\'avec les séances réussies, une série de moins en semaine 4', () => {
  const e = (day, o) => P.buildWeek(ath(o), D, day).sessions.flatMap(s => s.ex).find(x => x.exo.id === 'tractions');
  assert.deepEqual([e('2027-01-04').s, e('2027-01-04').r, e('2027-01-04').haut], [4, 5, 8]);
  assert.equal(e('2027-01-18').r, 5); assert.equal(e('2027-06-07').r, 5);
  assert.equal(e('2027-01-25').s, 3);
  assert.equal(e('2027-01-04', { tune: { tractions: 2 } }).r, 7);
  assert.equal(P.buildWeek(ath({ tune: { 'pompes-explosives': 4 } }), D, '2027-01-18').sessions.flatMap(s => s.ex).find(x => x.exo.id === 'pompes-explosives').r, 5);
  assert.match(e('2027-01-04', { tech: { tractions: 1 } }).exo.cons, /sac à dos/);
  assert.equal(P.buildWeek(ath(), D, '2027-01-04').sessions.flatMap(s => s.ex).find(x => x.exo.id === 'roue-abdos').r, 6);
});

test('fourchette : répétitions, puis charge, puis consigne plus dure ; en cas d\'échec on redescend', () => {
  const R = require('../js/records.js'), l = R.charges({ n: 2, barre: 2, disques: [{ kg: 2, n: 4 }, { kg: 1, n: 8 }] }, 2);
  const o = { dir: 'up', delta: 1, min: 12, target: 12, base: 12, haut: 20, tune: 0, kg: 4, charges: l, tech: 0, unit: 'reps', load: true };
  assert.deepEqual(P.suite(o), { kg: 4, tune: 1, tech: 0 });
  assert.deepEqual(P.suite({ ...o, min: 15 }), { kg: 4, tune: 3, tech: 0 });
  assert.deepEqual(P.suite({ ...o, tune: 8, min: 20, target: 20 }), { kg: 6, tune: 0, tech: 0 });
  assert.deepEqual(P.suite({ ...o, kg: 10, tune: 8, min: 20, target: 20 }), { kg: 10, tune: 0, tech: 1 });
  assert.deepEqual(P.suite({ ...o, kg: 10, tune: 8, tech: 2, min: 20, target: 20 }), { kg: 10, tune: 9, tech: 2 });
  assert.deepEqual(P.suite({ ...o, kg: 0, tune: 8, min: 20, target: 20 }), { kg: 0, tune: 9, tech: 0 }); // charge inconnue
  assert.deepEqual(P.suite({ ...o, dir: 'down', delta: -3, kg: 6 }), { kg: 4, tune: 0, tech: 0 });
  assert.deepEqual(P.suite({ ...o, dir: 'down', delta: -3, tune: 2, kg: 6 }), { kg: 6, tune: 0, tech: 0 });
  assert.deepEqual(P.suite({ ...o, dir: 'same', delta: 0, tune: 2 }), { kg: 4, tune: 2, tech: 0 });
  // deux ans de séances réussies : jamais une charge impossible, jamais au-dessus de la fourchette avant les consignes
  let s = { kg: 2, tune: 0, tech: 0 };
  for (let i = 0; i < 200; i++) { s = P.suite({ ...o, ...s, target: 12 + s.tune, min: 12 + s.tune }); assert.ok(l.some(c => c.kg === s.kg)); if (s.tech < 2) assert.ok(s.tune <= 8); }
});

// ---- Ma situation change : coupures, repos, jours de club, nombre de séances, club annulé ----
const sem = (o, day) => P.buildWeek(ath(o), D, day).sessions.map(s => `${s.day}:${s.key}`);
const CLUB = ['0:club', '1:at-lourd', '1:at-footing', '2:club', '3:at-volume', '4:club', '5:at-jambes'];
const SANS = ['0:at-lourd', '1:at-jambes', '2:at-endu', '3:at-volume', '4:at-fract', '5:at-bras'];

test('coupure du club : semaine sans club pendant, retour tout seul après, cycles inchangés', () => {
  const o = { start: '2026-12-28', periodes: [{ id: 'a', type: 'coupure', from: '2026-12-14', to: '2027-01-03' }, { id: 'b', type: 'coupure', from: '2027-07-01', to: '2027-08-31' }] };
  assert.deepEqual(sem(o, '2026-12-30'), SANS);
  assert.deepEqual(sem(o, '2027-01-03'), SANS);
  assert.deepEqual(sem(o, '2027-01-04'), CLUB);
  assert.deepEqual(sem(o, '2027-07-14'), SANS);
  assert.deepEqual(sem(o, '2027-09-08'), CLUB);
  assert.equal(P.buildWeek(ath(o), D, '2027-01-04').week, 2);
  // semaine coupée en deux : le club compte jusqu'au dernier jour, le reste se remplit
  const w = sem(o, '2027-06-30');
  assert.ok(w.includes('0:club') && w.includes('2:club') && !w.includes('4:club'));
  assert.equal(new Set(w.map(x => x[0])).size, 6);
  // sans date de reprise
  assert.deepEqual(sem({ periodes: [{ type: 'coupure', from: '2027-02-01', to: null }] }, '2027-12-01'), SANS);
});

test('repos complet : rien de prévu, et seulement les jours restants si la semaine est entamée', () => {
  const r = (from, to) => ({ periodes: [{ type: 'repos', from, to }] });
  assert.deepEqual(sem(r('2027-01-11', '2027-01-17'), '2027-01-13'), []);
  assert.deepEqual(sem(r('2027-01-11', '2027-01-17'), '2027-01-18'), CLUB);
  assert.deepEqual(sem(r('2027-01-06', '2027-01-10'), '2027-01-04').filter(x => !/footing/.test(x)), ['0:club', '1:at-lourd']);
  for (let a = 4; a <= 10; a++) for (const pw of [2, 4, 6]) for (const cd of [[], [0, 2, 4], [0, 1, 2, 3, 4, 5, 6]]) {
    const x = n => `2027-01-${String(n).padStart(2, '0')}`, w = P.buildWeek(ath({ perWeek: pw, clubDays: cd, added: ['at-bras'], ...r(x(a), x(10)) }), D, x(4)).sessions;
    assert.ok(w.every(s => s.day < a - 4 && s.day >= 0), `${a} ${pw} ${cd}`);
  }
});

test('rythme et jours de club : semaines entières, séances importantes d\'abord, dernière demande gagnante', () => {
  const n = (k, from, to) => ({ type: 'rythme', n: k, from, to });
  assert.deepEqual(sem({ periodes: [n(4, '2027-01-13', '2027-01-17')] }, '2027-01-11'), ['0:club', '1:at-lourd', '2:club', '4:club']);
  assert.deepEqual(sem({ periodes: [n(4, '2027-01-13', '2027-01-17')] }, '2027-01-18'), CLUB);
  assert.deepEqual(sem({ clubDays: [], periodes: [n(5, '2027-01-04', null), n(2, '2027-01-11', '2027-01-17')] }, '2027-01-11').map(x => x.slice(2)), ['at-lourd', 'at-jambes']);
  assert.equal(sem({ clubDays: [], periodes: [n(5, '2027-01-04', null), n(2, '2027-01-11', '2027-01-17')] }, '2027-01-18').length, 5);
  const c = sem({ periodes: [{ type: 'club', clubDays: [1, 3], from: '2027-02-01', to: null }] }, '2027-02-03');
  assert.deepEqual(c.filter(x => /club/.test(x)), ['1:club', '3:club']);
  assert.equal(new Set(c.map(x => x[0])).size, 6);
});

test('club annulé : footing, shadow et abdos, ou repos, et le reste de la semaine ne bouge pas', () => {
  const w = c => P.buildWeek(ath({ annules: { '2027-01-08': c } }), D, '2027-01-04'), k = c => w(c).sessions.map(s => `${s.day}:${s.key}`);
  assert.deepEqual(k('footing'), CLUB.map(x => (x === '4:club' ? '4:club-footing' : x)));
  assert.deepEqual(k('shadow'), CLUB.map(x => (x === '4:club' ? '4:club-shadow' : x)));
  assert.deepEqual(k('repos'), CLUB.filter(x => x !== '4:club'));
  assert.deepEqual(w('repos').annules, [{ day: 4, date: '2027-01-08', choix: 'repos' }]);
  assert.ok(w('footing').sessions.find(s => s.key === 'club-footing').ex[0].r === 40);
  for (const c of ['footing', 'shadow']) assert.ok(w(c).sessions.every(s => s.club || s.ex.length), c);
  assert.deepEqual(P.buildWeek(ath({ annules: { '2027-01-08': 'footing' } }), D, '2027-01-11').sessions.map(s => `${s.day}:${s.key}`), CLUB);
});

test('changement de matériel pendant une coupure ou un repos : toutes les séances sont comparées', () => {
  const o = ath({ equip: 0, gear: [], periodes: [{ type: 'repos', from: '2027-01-04', to: '2027-01-10' }] });
  const n = { ...o, gears: P.changeGear(o, D, { from: '2027-01-05', equip: 1, gear: NICO }) };
  const d = P.gearDiff(P.at(o, '2027-01-05'), P.at(n, '2027-01-05'), D, '2027-01-05');
  assert.ok(d.list.some(s => s.n === 'Bras, épaules et cou') && d.list.some(s => s.n === 'Haut du corps lourd'));
  assert.deepEqual(P.at(n, '2027-01-06').periodes, o.periodes);
});

// ---- Changer de jour ----
test('deplacer : la séance change de jour, celle déjà prévue reste, avant elle', () => {
  const l = P.buildWeek(ath({ clubDays: [], start: '2026-12-28' }), D, '2026-12-30').sessions.map(s => ({ ...s, date: new Date(Date.UTC(2026, 11, 28 + s.day)).toISOString().slice(0, 10) }));
  const k = w => w.map(s => `${s.date.slice(8)}:${s.key}`), doc = { id: 'x', blk: 'at-endu', date: '2026-12-31', de: '2026-12-30' };
  const w = P.deplacer(l, [doc]);
  assert.deepEqual(k(w), ['28:at-lourd', '29:at-jambes', '31:at-volume', '31:at-endu', '01:at-fract', '02:at-bras']);
  assert.equal(w[3].date0, '2026-12-30'); assert.equal(w[3].planId, 'x'); assert.equal(w[2].planId, null);
  assert.deepEqual(k(P.deplacer(w, [])), k(l)); // annulé : tout revient
  assert.deepEqual(k(P.deplacer(l, [{ ...doc, de: undefined }])), k(w)); // prévue avant cette version
  // même séance deux fois dans la semaine : c'est la bonne qui bouge
  const deux = [{ key: 'a', date: '2026-12-28' }, { key: 'a', date: '2026-12-30' }];
  assert.deepEqual(P.deplacer(deux, [{ id: 'y', blk: 'a', date: '2027-01-01', de: '2026-12-30' }]).map(s => s.date), ['2026-12-28', '2027-01-01']);
});
