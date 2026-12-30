// Les besoins : calories, protéines, glucides et lipides d'une journée, partagés entre les repas.
// Fonctions pures, sans accès à la page ni aux données : testées par tests/besoins.test.js.
(() => {
  // part de chaque repas, une fois la collation retirée (protéines et lipides, puis glucides selon l'heure de la séance)
  const PART = { pdj: .25, midi: .4, soir: .35 };
  const GLUC = { matin: { pdj: .35, midi: .35, soir: .3 }, midi: { pdj: .3, midi: .4, soir: .3 }, soir: { pdj: .25, midi: .35, soir: .4 } };

  // o : { kcal, prot (g), w (kg), min (minutes de sport du jour, sans la mobilité), moment: matin|midi|soir }
  // Renvoie { kc, pr, gl, li, repas: { pdj, midi, soir, col? } }, chaque repas avec les mêmes quatre valeurs.
  function jour({ kcal, prot, w, min, moment }) {
    const kc = Math.max(0, +kcal || 0), pr = +prot || 0, p = +w || 0, sport = min > 0;
    // lipides : 30 % des calories (25 % un jour de séance), au moins 0,8 g par kilo ; les glucides prennent le reste
    const li = kc ? Math.max(.8 * p, kc * (sport ? .25 : .3) / 9) : 0, gl = Math.max(0, (kc - pr * 4 - li * 9) / 4);
    const col = sport && kc ? { pr: Math.min(.25 * p, pr * .2), gl: Math.min((min >= 60 ? 1 : .5) * p, gl * .3), li: Math.min(5, li * .1) } : null;
    const c = col || { pr: 0, gl: 0, li: 0 }, G = sport ? GLUC[moment] || GLUC.soir : PART, repas = {};
    for (const k in PART) repas[k] = { pr: (pr - c.pr) * PART[k], gl: (gl - c.gl) * G[k], li: (li - c.li) * PART[k] };
    if (col) repas.col = col;
    for (const r of Object.values(repas)) r.kc = r.pr * 4 + r.gl * 4 + r.li * 9;
    return { kc, pr, gl, li, repas };
  }

  // ordre des repas : la collation avant le dîner pour une séance du soir, sinon entre le petit-déjeuner et le déjeuner
  const ordre = moment => moment === 'matin' || moment === 'midi' ? ['pdj', 'col', 'midi', 'soir'] : ['pdj', 'midi', 'col', 'soir'];

  // Séances d'une semaine de programme qui restent à compter à leur date.
  // plan : [{ key, type, club, date }] ; docs : séances enregistrées de la même semaine ; pid : id du programme.
  // Une séance déjà enregistrée (faite ou déplacée) compte à la date de son enregistrement, pas deux fois.
  function restantes(plan, docs, pid) {
    const pris = new Set(), prendre = f => { const d = docs.find(x => !pris.has(x) && f(x)); if (d) pris.add(d); return !!d; };
    let l = plan.filter(s => !prendre(x => x.prog === pid && x.blk === s.key && x.de === s.date)); // déplacée depuis ce jour
    l = l.filter(s => !prendre(x => x.prog === pid && x.blk === s.key));
    l = l.filter(s => !prendre(x => !x.prog && x.date === s.date && x.type === s.type)); // notée à la main ce jour-là
    return l.filter(s => s.club || !prendre(x => x.prog === pid && x.status === 'done' && x.blk !== 'club' && x.blk !== 'match'));
  }

  const api = { jour, ordre, restantes };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetBesoins = api;
})();
