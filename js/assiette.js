// L'assiette : quantités d'un repas pour une personne, et repas composés avec ses propres aliments.
// Fonctions pures, sans accès à la page ni aux données : testées par tests/assiette.test.js.
// Les types d'aliments viennent de js/aliments.js. Quantités crues, en grammes ; valeurs pour 100 g.
(() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const norm = t => String(t ?? '').toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Limites raisonnables par repas pour une personne de 75 kg : [mini, habituel, maxi], et rôle dans le calcul.
  // role : p protéines, c glucides (féculents, légumes secs), f lipides, v légumes et fruits, o le reste
  function limites(i) {
    const kc = +i.kc || 0, lean = (+i.pr || 0) * 4 >= kc * .3;
    switch (i.type) {
      case 'viande': return { role: 'p', q: [70, 140, 220] };
      case 'poisson': return { role: 'p', q: [70, 140, 220] };
      case 'oeuf': return { role: 'p', q: [60, 130, 180] };
      case 'laitier': return kc >= 200 ? { role: 'o', q: [15, 30, 60] } : lean ? { role: 'p', q: [80, 200, 350] } : { role: 'o', q: [80, 180, 300] };
      case 'legsec': return { role: 'c', q: kc >= 230 ? [30, 70, 110] : [80, 170, 250] };
      case 'feculent': return { role: 'c', q: kc >= 200 ? [30, 80, 130] : [100, 260, 400] };
      case 'legume': return { role: 'v', q: [80, 200, 300] };
      case 'fruit': return { role: 'v', q: [60, 130, 250] };
      case 'gras': return { role: 'f', q: kc >= 720 ? [3, 10, 20] : kc >= 400 ? [8, 20, 35] : [40, 80, 120] };
      default: return { role: 'o', q: null };
    }
  }
  const portionBase = i => limites(i).q?.[1] || 30;

  // Quantités d'un repas : lines = [{ type, kc, pr, gl, li, q }] (q : grammes de la recette).
  // 1) légumes, fruits et le reste selon le gabarit, 2) protéines pour la cible, 3) lipides pour leur part des calories,
  // 4) féculents pour finir les calories. Personne ne dépasse les limites de son type : il peut donc manquer des calories.
  function portions(lines, { kcal, prot, w, sport, lip: vise }) {
    const sz = clamp((w || 75) / 75, .8, 1.25), hasP = lines.some(x => limites(x).role === 'p');
    const L = lines.map(x => {
      const l = limites(x), q0 = Math.max(1, +x.q || 0), role = !hasP && x.type === 'legsec' ? 'p' : l.role;
      return { x, role, q0, lo: l.q ? Math.min(l.q[0], q0) * Math.min(1, sz) : q0 * .5, hi: l.q ? l.q[2] * sz : q0 * 1.5 };
    });
    for (const a of L) a.q = clamp(a.q0 * sz, a.lo, a.hi);
    if (!(kcal > 0)) return L.map(a => a.q);
    const sum = (k, r, not) => L.reduce((s, a) => s + (r && (a.role === r) === !!not ? 0 : (+a.x[k] || 0) * a.q / 100), 0);
    // règle un groupe pour que le repas atteigne `target` en k (kc, pr ou li), en gardant les proportions de la recette
    const regle = (role, k, target) => {
      const G = L.filter(a => a.role === role && (+a.x[k] || 0) > 0); if (!G.length) return;
      const others = sum(k) - G.reduce((s, a) => s + a.x[k] * a.q / 100, 0);
      let a = 0, b = 40;
      for (let n = 0; n < 32; n++) { const f = (a + b) / 2, v = G.reduce((s, y) => s + y.x[k] * clamp(y.q0 * f, y.lo, y.hi) / 100, 0); if (v < target - others) a = f; else b = f; }
      for (const y of G) y.q = clamp(y.q0 * b, y.lo, y.hi);
    };
    const lip = vise > 0 ? vise : kcal * (sport ? .27 : .32) / 9; // vise : lipides du repas, donnés par js/besoins.js
    for (let n = 0; n < 8; n++) { if (prot > 0) regle('p', 'pr', prot); regle('f', 'li', lip); regle('c', 'kc', kcal); }
    // il manque des calories : un peu plus de lipides (40 % au plus), puis de protéines
    if (sum('kc') < kcal * .97) {
      const need = (kcal - sum('kc')) / 9; regle('f', 'li', Math.min(sum('li') + need, kcal * .4 / 9));
      if (sum('kc') < kcal * .97 && prot > 0) regle('p', 'pr', Math.min(prot * 1.3, sum('pr') + (kcal - sum('kc')) / 5));
    }
    // il y en a trop : moins de lipides, puis du reste, puis de protéines
    for (const r of ['f', 'o', 'p']) if (sum('kc') > kcal * 1.05) regle(r, 'kc', kcal);
    return L.map(a => a.q);
  }

  // ---------- composer un repas avec ses aliments ----------
  const MATIN = /pain|avoine|cereale|muesli|granola|brioche|biscotte|tortilla|galette|baguette|crepe|pancake/, QUE_MATIN = /avoine|cereale|muesli|granola|brioche|biscotte|crepe|pancake/;
  const frais = i => i.type === 'laitier' && (+i.kc || 0) < 200;
  const ROLES = {
    repas: {
      prot: i => ['viande', 'poisson', 'oeuf'].includes(i.type), fec: i => i.type === 'feculent' && !QUE_MATIN.test(norm(i.name)),
      leg: i => i.type === 'legume', gras: i => i.type === 'gras' && (+i.kc || 0) >= 720 && !/cacahuete|amande|noisette/.test(norm(i.name)),
      plus: i => i.type === 'fruit' || i.type === 'laitier' && !/\blait\b/.test(norm(i.name)) || i.type === 'gras' && (+i.kc || 0) < 720
    },
    matin: {
      prot: i => frais(i) || i.type === 'oeuf', fec: i => i.type === 'feculent' && MATIN.test(norm(i.name)),
      leg: i => i.type === 'fruit', gras: () => false, plus: i => i.type === 'gras' && (+i.kc || 0) < 720
    }
  };
  // pool : aliments permis ; o.score(i) : goûts et variété (plus haut = mieux) ; o.neuf(i) : pas encore prévu ;
  // o.court(liste) : vrai si le repas n'apporte pas assez de calories ; o.fixe : { prot, fec, leg } déjà choisis.
  // Renvoie la liste des aliments, ou null s'il n'y a pas de quoi faire un repas.
  function compose(pool, slot, o = {}) {
    const R = slot === 'repas' ? ROLES.repas : ROLES.matin, rnd = o.rnd || Math.random, score = o.score || (() => 0);
    const pick = f => { let b = null, s = -Infinity; for (const i of pool) if (f(i)) { const v = score(i) + rnd() * .8; if (v > s) { s = v; b = i; } } return b; };
    // un repas principal peut aussi s'appuyer sur un légume sec : protéine sans viande, ou à la place du féculent
    let prot = o.fixe?.prot || pick(i => R.prot(i) || slot === 'repas' && i.type === 'legsec');
    const fec = o.fixe?.fec || pick(i => R.fec(i) || slot === 'repas' && i.type === 'legsec' && prot?.type !== 'legsec'), leg = o.fixe?.leg || pick(R.leg);
    if (!prot && !fec) return null;
    if (slot === 'repas' && !prot && !leg) return null;
    const out = [prot, slot === 'col' && prot && leg ? null : fec, leg, pick(R.gras)].filter(Boolean), extra = i => R.plus(i) && !out.includes(i);
    const neuf = o.neuf && pick(i => extra(i) && o.neuf(i)); if (neuf) out.push(neuf);
    for (let n = 0; n < 2 && o.court?.(out); n++) { const x = pick(i => extra(i) && !out.some(y => y.type === i.type && R.plus(y))); if (!x) break; out.push(x); }
    return out;
  }
  // ce qui manque dans une sélection pour faire de vrais repas (déjeuner et dîner)
  function manque(pool) {
    const R = ROLES.repas, m = [];
    if (!pool.some(i => R.prot(i) || i.type === 'legsec')) m.push('une source de protéines');
    if (!pool.some(i => R.fec(i) || i.type === 'legsec')) m.push('un féculent');
    if (!pool.some(R.leg)) m.push('un légume');
    return m;
  }

  const api = { fecRepas: ROLES.repas.fec, limites, portionBase, portions, compose, manque };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetAssiette = api;
})();
