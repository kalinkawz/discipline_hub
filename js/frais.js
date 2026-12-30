// Aliments sans code-barres : fruits, légumes, viande et poisson à la coupe, pain, œufs.
// Valeurs moyennes pour 100 g crus, lues dans data/ciqual.json (Anses). Fonctions pures, testées par tests/frais.test.js.
(() => {
  const AL = typeof module !== 'undefined' && module.exports ? require('./aliments.js') : window.carnetAliments;
  // [nom affiché, code Ciqual]
  const LISTE = [
    ['Légumes', [['Courgette', '20020'], ['Carotte', '20009'], ['Haricots verts', '20061'], ['Brocoli', '20057'], ['Tomate', '20385'], ['Salade verte', '25604'], ['Oignon', '20034'], ['Poivron', '20041'], ['Champignons', '20010'], ['Concombre', '20019'], ['Épinards', '20059'], ['Chou-fleur', '20016'], ['Aubergine', '20053'], ['Poireau', '20039'], ['Pomme de terre', '4008'], ['Patate douce', '4101']]],
    ['Fruits', [['Banane', '13005'], ['Pomme', '13039'], ['Orange', '13034'], ['Kiwi', '13021'], ['Poire', '13037'], ['Clémentine', '13024'], ['Fraise', '13014'], ['Raisin', '13395'], ['Avocat', '13004'], ['Mangue', '13025']]],
    ['À la coupe', [['Blanc de poulet', '36017'], ['Escalope de dinde', '36304'], ['Steak haché 5 %', '6250'], ['Steak haché 15 %', '6254'], ['Filet mignon de porc', '28204'], ['Saumon', '26036'], ['Cabillaud', '26043'], ['Crevettes', '10021']]],
    ['Boulangerie et œufs', [['Baguette', '7001'], ['Pain complet', '7110'], ['Pain aux céréales', '7255'], ['Œufs', '22000']]]
  ];
  const norm = t => String(t ?? '').toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const r1 = v => Math.round((+v || 0) * 10) / 10;

  // « Pêche, chair et peau, sans noyau, crue » → « Pêche »
  function court(n) {
    const l = n.replace(/\s*\([^)]*\)?/g, '').split(',').map(x => x.trim().replace(/^viande et peau crues?( bio)?$/, 'avec peau').replace(/\s+crue?s?$/, ''));
    const [a, ...r] = l.filter((x, i) => x && (!i || !/^(chair|viande|sans (peau|noyau|pepins|pépins|os)|avec (pepins|pépins)|pelée?s?|dénoyautée?s?|crue?s?|sans assaisonnement)\b/.test(x)));
    return [a, ...r].join(', ').replace(/([OoBb])(o?)eu(f)/g, (m, a, o) => a.toLowerCase() === 'b' ? a + 'œuf' : (a === 'O' ? 'Œ' : 'œ') + 'uf');
  }
  // seulement ce qui s'achète cru ou à la coupe : le reste a un code-barres
  function vendable(a) {
    const n = a[1], t = norm(n);
    if (/preemball|surgel|appertis|sirop|cuit|marine|sauce|deshydrat/.test(t)) return false;
    if (a[0] === '11000') return true; // l'ail est rangé avec les épices
    if (a[6] === 0 || a[6] === 1) return /\bcrue?s?\b/.test(t);
    if (a[6] === 3) return true;
    return a[6] === 2 && (/^oeuf.*\bcru\b/.test(t) || a[3] >= 14 && a[5] >= 12 && a[2] < 480 && AL.byName(n) === 'laitier');
  }
  const typeDe = (a, nom) => /^oeuf/.test(norm(a[1])) ? 'oeuf' : a[6] === 1 ? (/^(26|27|10)/.test(a[0]) ? 'poisson' : 'viande') : AL.byName(nom || a[1]) || (a[6] === 0 ? 'legume' : 'autre');
  const fiche = (a, nom) => ({ cq: a[0], name: nom || court(a[1]), kc: Math.round(+a[2] || 0), pr: r1(a[3]), gl: r1(a[4]), li: r1(a[5]), type: typeDe(a, nom) });

  // la courte liste, avec ses valeurs
  function liste(d) { const m = new Map(d.f.map(a => [a[0], a])); return LISTE.map(([n, l]) => ({ n, l: l.filter(x => m.has(x[1])).map(x => fiche(m.get(x[1]), x[0])) })); }
  // recherche : la courte liste d'abord, puis toute la table ; 12 réponses au plus
  function chercher(d, q) {
    const w = norm(q).split(/[\s,']+/).filter(Boolean).map(x => x.length > 4 ? x.replace(/s$|(?<=[aeo]u)x$/, '') : x); if (!w.length) return [];
    const ok = t => w.every(x => new RegExp('(^|[^a-z])' + x.replace(/[^a-z0-9]/g, '.')).test(t)), out = [], vu = new Set(), add = f => { const k = norm(f.name); if (!vu.has(k)) { vu.add(k); out.push(f); } };
    for (const g of liste(d)) for (const f of g.l) if (ok(norm(f.name))) add(f);
    const tete = a => norm(a[1]).startsWith(w[0]) ? 0 : 1;
    for (const a of d.f.filter(a => vendable(a) && ok(norm(a[1]))).sort((a, b) => tete(a) - tete(b) || a[1].length - b[1].length)) add(fiche(a));
    return out.slice(0, 12);
  }

  const api = { LISTE, liste, chercher, court };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetFrais = api;
})();
