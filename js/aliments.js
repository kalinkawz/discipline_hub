// Types d'aliments : le rôle d'un ingrédient dans l'assiette et son rayon dans les courses.
// Fonctions pures, sans accès à la page ni aux données : testées par tests/aliments.test.js.
(() => {
  // k : clé enregistrée (ingredient.type, ne pas renommer), n : nom dans les listes, b : bouton, r : rayon, tag : régime et allergènes
  const TYPES = [
    { k: 'viande', n: 'Viandes', b: 'Viande, volaille', r: 'Boucherie, poisson', tag: 'viande' },
    { k: 'poisson', n: 'Poissons', b: 'Poisson', r: 'Boucherie, poisson', tag: 'poisson' },
    { k: 'oeuf', n: 'Œufs', b: 'Œufs', r: 'Frais', tag: 'oeuf' },
    { k: 'laitier', n: 'Laitiers', b: 'Laitier, fromage', r: 'Frais', tag: 'lactose' },
    { k: 'legsec', n: 'Légumes secs', b: 'Légume sec', r: 'Épicerie' },
    { k: 'feculent', n: 'Féculents', b: 'Féculent', r: 'Épicerie' },
    { k: 'legume', n: 'Légumes', b: 'Légume', r: 'Fruits et légumes' },
    { k: 'fruit', n: 'Fruits', b: 'Fruit', r: 'Fruits et légumes' },
    { k: 'gras', n: 'Gras et noix', b: 'Gras, noix', r: 'Épicerie' },
    { k: 'autre', n: 'Autres', b: 'Autre', r: 'Divers' }
  ];
  const byK = Object.fromEntries(TYPES.map(t => [t.k, t]));
  const norm = t => String(t ?? '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // L'ordre compte : les noms composés (« pomme de terre », « lait de coco ») passent avant les mots simples.
  const RULES = [
    ['feculent', /pommes? de terre|patates?\b|gnocchi/],
    ['legume', /haricots? verts?|petits? pois|pois gourmand|haricots? plats?/],
    ['gras', /(beurre|puree) d[e'’ ]+ ?(cacahuete|amande|noix|noisette|sesame)|(lait|creme|noix) de coco/],
    ['poisson', /saint[- ]jacques/],
    ['autre', /\b(sauce|ketchup|moutarde|vinaigre|bouillon|epices?|sel|sucre|miel|confiture|sirop|chocolat|whey|proteine en poudre|cafe|the|biscuits?|gateau)\b/],
    ['legsec', /lentille|pois (chiche|casse)|feves?\b|haricots? (rouge|blanc|noir)|edamame|tofu|tempeh|soja|legumes? secs?|houmous/],
    ['poisson', /poisson|saumon|thon\b|cabillaud|colin|crevette|gambas|moules?\b|sardine|maquereau|truite|merlu|surimi|calamar|poulpe|seiche|hareng|anchois|dorade|daurade|\bbar\b|\blieu\b|fruits? de mer/],
    ['feculent', /\b(riz|pates?|pain|semoule|couscous|boulgour|quinoa|avoine|farine|ble|mais|tortillas?|wraps?|baguette|spaghettis?|penne|nouilles?|cereales?|muesli|polenta|sarrasin|brioche|manioc|galettes?|feculents?|biscottes?)\b/],
    ['viande', /poulet|dinde|boeuf|\bveau\b|\bporc\b|agneau|canard|lapin|steak|jambon|lardon|saucisse|saucisson|chorizo|bacon|merguez|viande|volaille|escalope|entrecote|bavette|roti\b|\blomo\b/],
    ['oeuf', /\boeufs?\b/],
    ['laitier', /\blait\b|fromage|yaourt|yogourt|skyr|emmental|mozza|feta|ricotta|comte|parmesan|manchego|gruyere|chevre|petit[- ]suisse|kefir|laitage|laitier|burrata|cheddar|camembert|cottage|creme (fraiche|liquide|epaisse)/],
    ['gras', /huile|beurre|margarine|amande|\bnoix\b|noisette|cajou|pistache|cacahuete|graines?\b|avocat|olive|tahin/],
    ['legume', /legume|brocoli|courgette|poivron|tomate|epinard|carotte|salade|laitue|oignon|champignon|aubergine|concombre|\bchoux?\b|chou-|poireau|radis|betterave|asperge|artichaut|fenouil|celeri|endive|navet|courge|potiron|\bail\b|roquette|mache/],
    ['fruit', /fruit|banane|pomme|poire|orange|clementine|mandarine|citron|fraise|framboise|myrtille|cerise|raisin|peche|abricot|kiwi|mangue|ananas|melon|pasteque|prune|datte|figue|compote/]
  ];
  const byName = n => { const t = norm(n); return RULES.find(([, rx]) => rx.test(t))?.[0] || ''; };

  // Type d'un ingrédient déjà créé : celui choisi, sinon deviné d'après son nom, sa catégorie, puis ses valeurs.
  function typeOf(i) {
    if (byK[i?.type]) return i.type;
    const t = byName(i?.name) || byName(i?.cat); if (t) return t;
    const kc = +i?.kc || 0, pr = +i?.pr || 0, gl = +i?.gl || 0, li = +i?.li || 0;
    if (kc >= 200 && li * 9 >= kc * .6 && pr * 4 < kc * .2) return 'gras';
    if (kc >= 200 && gl * 4 >= kc * .65) return 'feculent';
    return 'autre';
  }

  const api = { TYPES, byK, byName, typeOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetAliments = api;
})();
