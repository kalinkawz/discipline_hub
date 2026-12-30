// Ajouter un aliment : code-barres (caméra ou photo, lu dans la page par vendor/zxing), puis fiche du produit (Open Food Facts),
// ou choix sans code-barres (js/frais.js). Les fonctions pures du début sont testées par tests/scan.test.js.
// js/app.js enregistre : carnetScan.brancher({ trouver, ajouter }), puis carnetScan.ouvrir({ frais, q, fin }).
(() => {
  // chiffre de contrôle d'un EAN-13, EAN-8 ou UPC-A
  function valide(code) {
    if (!/^(\d{8}|\d{12}|\d{13})$/.test(code)) return false;
    const s = [...code].reverse().reduce((t, c, i) => t + c * (i % 2 ? 3 : 1), 0);
    return s % 10 === 0;
  }
  // étiquette imprimée par le magasin (boucherie, fromage à la coupe) : le code change avec le poids, il n'est dans aucune base
  const interne = code => /^(2|02)/.test(code.padStart(13, '0')) && code.length > 8;

  // catégorie Open Food Facts → type d'aliment (js/aliments.js). L'ordre compte : du plus précis au plus général.
  const CATS = [
    ['feculent', /^en:(breakfast-cereals|mueslis|breads|pastas|rices|potatoes|flours|cereal-grains|couscous|gnocchi)$/],
    ['legsec', /^en:(legumes|pulses|tofu|hummus)$/],
    ['oeuf', /^en:(eggs|chicken-eggs)$/],
    ['poisson', /^en:(seafood|fishes|fishes-and-their-products)$/],
    ['gras', /^en:(vegetable-oils|olive-oils|butters|margarines|nuts|nut-butters|nuts-and-their-products)$/],
    ['laitier', /^en:(dairies|cheeses|yogurts|milks|skyrs|fermented-milk-products)$/],
    ['viande', /^en:(meats|meats-and-their-products|poultries|hams|sausages|prepared-meats)$/],
    ['fruit', /^en:(fruits|fresh-fruits|frozen-fruits|compotes)$/],
    ['legume', /^en:(vegetables|fresh-vegetables|frozen-vegetables|canned-vegetables)$/]
  ];
  const typeDe = (nom, tags, parNom) => CATS.find(([, rx]) => (tags || []).some(t => rx.test(t)))?.[0] || parNom?.(nom) || '';

  // réponse d'Open Food Facts → fiche pour 100 g ; null si le produit est inconnu
  function lire(rep, parNom) {
    const p = rep?.product; if (!p || rep.status === 0) return null;
    const n = p.nutriments || {}, v = k => { const x = n[k + '_100g']; return x == null || x === '' || !isFinite(+x) ? null : Math.round(+x * 10) / 10; };
    let kc = v('energy-kcal'); if (kc == null && v('energy') != null) kc = Math.round(v('energy') / 4.184);
    const f = { code: String(p.code || rep.code || ''), name: String(p.product_name_fr || p.product_name || '').trim(), brand: String(p.brands || '').split(',')[0].trim(), qty: String(p.quantity || '').trim(),
      kc, pr: v('proteins'), gl: v('carbohydrates'), li: v('fat') };
    f.type = typeDe(f.name, p.categories_tags, parNom);
    f.manque = ['kc', 'pr', 'gl', 'li'].filter(k => f[k] == null);
    // les calories doivent ressembler à la somme des trois macros ; sinon la fiche a sûrement une erreur
    const e = f.pr * 4 + f.gl * 4 + f.li * 9;
    f.douteux = !f.manque.length && Math.abs(e - kc) > Math.max(40, kc * .25);
    return f;
  }

  const CHAMPS = 'code,product_name,product_name_fr,brands,quantity,categories_tags,nutriments';
  // { etat: 'ok' | 'inconnu' | 'reseau', f }
  async function chercher(code, parNom) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${CHAMPS}`, { signal: c.signal });
      if (r.status === 404) return { etat: 'inconnu' };
      if (!r.ok) return { etat: 'reseau' };
      const f = lire(await r.json(), parNom);
      return f ? { etat: 'ok', f } : { etat: 'inconnu' };
    } catch { return { etat: 'reseau' }; } finally { clearTimeout(t); }
  }

  // les 4 chiffres d'une étiquette : message d'erreur, ou '' si la fiche peut être enregistrée
  function verifier(f) {
    if (!f.name) return 'Donne un nom à cet aliment.';
    if (['kc', 'pr', 'gl', 'li'].some(k => f[k] == null || !isFinite(f[k]) || f[k] < 0)) return 'Remplis les quatre chiffres (0 si l\'étiquette dit 0).';
    if (f.kc > 900) return 'Plus de 900 kcal pour 100 g, c\'est impossible : tu as peut-être pris les kJ.';
    if (f.pr + f.gl + f.li > 105) return 'Protéines, glucides et lipides dépassent 100 g : vérifie la colonne « pour 100 g ».';
    return f.type ? '' : 'Choisis où ranger cet aliment.';
  }

  const api = { valide, interne, typeDe, lire, chercher, verifier };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  window.carnetScan = api;

  // ---------- écran ----------
  const $ = id => document.getElementById(id), AL = window.carnetAliments, dlg = $('scdlg'), vid = $('scVid');
  let flux = null, tour = 0, dernier = '', lib = null;

  // le lecteur (environ 1 Mo) n'est chargé qu'à la première ouverture
  const lecteur = () => lib ||= new Promise((ok, ko) => {
    const s = document.createElement('script'); s.src = 'vendor/zxing/zxing-reader.js'; s.onerror = () => ko(new Error('lecteur'));
    s.onload = () => Promise.resolve(window.ZXingWASM.prepareZXingModule({ overrides: { locateFile: p => new URL('vendor/zxing/' + p, document.baseURI).href }, fireImmediately: true })).then(() => ok(window.ZXingWASM), ko);
    document.head.append(s);
  }).catch(e => { lib = null; throw e; });
  const OPT = { formats: ['EAN13', 'EAN8', 'UPCA'], tryHarder: true, maxNumberOfSymbols: 1 };
  async function decoder(img) { const z = await lecteur(), r = await z.readBarcodes(img, OPT); return r.map(x => x.text).find(valide) || ''; }

  // les pixels d'une image ou d'une vidéo, réduits à `max` de large ; part : bande du milieu à garder (0 à 1)
  const toile = document.createElement('canvas');
  function pixels(src, w, h, max, part = 1) {
    const sh = h * part, k = Math.min(1, max / w); toile.width = Math.round(w * k); toile.height = Math.round(sh * k);
    const c = toile.getContext('2d', { willReadFrequently: true }); c.drawImage(src, 0, (h - sh) / 2, w, sh, 0, 0, toile.width, toile.height);
    return c.getImageData(0, 0, toile.width, toile.height);
  }

  function vue(v) { for (const x of dlg.querySelectorAll('[data-sc]')) x.hidden = x.dataset.sc !== v; }
  function couper() { tour++; flux?.getTracks().forEach(t => t.stop()); flux = null; vid.srcObject = null; }
  const dire = t => { $('scMsg').textContent = t; };

  async function filmer(mot) {
    couper(); const moi = tour; vue('cam'); dernier = ''; dire(mot || 'J\'ouvre la caméra…');
    if (!navigator.mediaDevices?.getUserMedia) return dire('La caméra n\'est pas disponible ici. Prends plutôt le code en photo.');
    let f;
    try { f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); }
    catch (e) { if (moi === tour) dire(e.name === 'NotAllowedError' ? 'La caméra est bloquée. Autorise-la dans les réglages du téléphone, ou prends le code en photo.' : 'La caméra ne s\'ouvre pas. Prends plutôt le code en photo.'); return; }
    if (moi !== tour) return f.getTracks().forEach(t => t.stop());
    flux = f; vid.srcObject = f;
    try { await vid.play(); } catch {}
    // un petit zoom évite de coller le téléphone au produit, là où l'image devient floue
    try { const p = f.getVideoTracks()[0], z = p.getCapabilities?.().zoom; if (z && z.max >= 2) await p.applyConstraints({ advanced: [{ zoom: 2 }] }); } catch {}
    try { await lecteur(); } catch { if (moi === tour) dire('Le lecteur ne s\'est pas chargé. Vérifie ta connexion, puis réessaie.'); return; }
    if (moi !== tour) return;
    dire(mot || 'Place le code dans le cadre, à une vingtaine de centimètres.');
    while (moi === tour) {
      if (vid.readyState >= 2 && vid.videoWidth) {
        let c = ''; try { c = await decoder(pixels(vid, vid.videoWidth, vid.videoHeight, 1280, .6)); } catch {}
        if (moi !== tour) return;
        // le même code lu deux fois de suite, pour écarter une mauvaise lecture
        if (c && c === dernier) return trouver(c);
        if (c) dernier = c;
      }
      await new Promise(r => setTimeout(r, 90));
    }
  }

  async function photo(file) {
    couper(); const moi = tour; vue('cam'); dire('Je lis la photo…');
    const u = URL.createObjectURL(file), im = new Image();
    try {
      await new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; im.src = u; });
      let c = ''; for (const m of [1600, 900, 2600]) { c = await decoder(pixels(im, im.naturalWidth, im.naturalHeight, m)); if (c) break; }
      if (moi !== tour) return;
      if (c) return trouver(c);
      dire('Je ne vois pas de code sur cette photo. Rapproche-toi un peu et évite les reflets.');
    } catch { if (moi === tour) dire('Je n\'arrive pas à ouvrir cette photo. Essaie encore.'); } finally { URL.revokeObjectURL(u); }
  }

  const nb = v => v == null ? '?' : String(v).replace('.', ','), CH = ['kc', 'pr', 'gl', 'li'];
  const maj = t => t.replace(/^./, c => c.toUpperCase());
  let app = { trouver: () => null, ajouter: () => [] }, fin = null, cur = null, saisie = false;

  // ---------- fiche du produit ----------
  function types() { $('scTy').innerHTML = AL.TYPES.map(t => `<button type="button" data-ty="${t.k}" aria-pressed="${cur?.type === t.k}">${t.b}</button>`).join(''); }
  // o : { titre, sous, note, chiffres, saisie, retry, corriger (texte du lien), frais }
  function montrer(o) {
    saisie = !!o.saisie; $('scNom').textContent = o.titre; $('scSous').textContent = o.sous || ''; $('scNote').textContent = o.note || ''; $('scErr').textContent = '';
    const f = saisie || o.chiffres;
    $('scVal').hidden = !(o.chiffres && !saisie); $('scForm').hidden = !saisie; $('scRange').hidden = !f; $('scSrc').hidden = !(o.chiffres && !saisie);
    $('scEd').hidden = saisie || !o.corriger; $('scEd').textContent = o.corriger || ''; $('scRe').hidden = !o.retry; $('scFr2').hidden = !o.frais;
    const neuf = f && (!cur?.id || saisie); $('scAdd').hidden = !(neuf && !fin); $('scEnd').hidden = !neuf; $('scNext').hidden = !!neuf;
    $('scAdd').textContent = cur?.id ? 'Enregistrer et scanner le suivant' : 'Ajouter et scanner le suivant';
    $('scEnd').textContent = cur?.id ? 'Enregistrer et fermer' : fin ? 'Ajouter' : 'Ajouter et fermer'; $('scEnd').classList.toggle('sc-p', !!fin);
    if (f) { for (const k of CH) { $('sc_' + k).textContent = nb(cur[k]); $('sci_' + k).value = cur[k] ?? ''; } $('sciNom').value = cur.name || ''; types(); }
    dlg.querySelector('.sc-f').scrollTop = 0;
  }
  function corriger() { montrer({ titre: cur.name || 'Recopie l\'étiquette', sous: '', note: 'Prends la colonne « pour 100 g » de l\'étiquette.', saisie: true }); $('sciNom').focus(); }

  async function trouver(code) {
    couper(); const moi = tour; navigator.vibrate?.(60); vue('fiche');
    const deja = app.trouver({ code });
    if (deja) { cur = { ...deja, code }; if (fin) return finir([deja]); return montrer({ titre: deja.name, sous: 'Déjà dans tes aliments', chiffres: true, corriger: 'Corriger le nom ou un chiffre' }); }
    cur = { code, name: '', type: '' }; montrer({ titre: 'Je cherche…' }); $('scNext').hidden = true;
    const r = await chercher(code, AL.byName); if (moi !== tour || !dlg.open) return;
    if (r.etat === 'reseau') { $('scRe').onclick = () => trouver(code); return montrer({ titre: 'Pas de réponse', note: 'Le code est bien lu, mais la base de produits ne répond pas. Vérifie ta connexion.', retry: true, corriger: 'Recopier l\'étiquette' }); }
    if (r.etat === 'inconnu') {
      // une étiquette de magasin change à chaque pesée : son code n'est pas gardé
      if (interne(code)) { cur.code = ''; return montrer({ titre: 'Étiquette du magasin', note: 'Comme à la boucherie : ce code n\'est dans aucune base. Cherche l\'aliment par son nom.', frais: true, corriger: 'Recopier l\'étiquette' }); }
      return montrer({ titre: 'Produit inconnu', note: 'Il n\'est pas dans la base. Recopie la colonne « pour 100 g » de l\'étiquette : c\'est à faire une seule fois.', saisie: true });
    }
    const f = r.f; cur = { code, name: maj(f.name), marque: f.brand, kc: f.kc, pr: f.pr, gl: f.gl, li: f.li, type: f.type };
    const sous = [f.brand, f.qty].filter(Boolean).join(', ');
    if (f.manque.length || !f.name) return montrer({ titre: cur.name || 'Produit sans nom', sous, note: 'La fiche est incomplète. Complète-la avec la colonne « pour 100 g » de l\'étiquette.', saisie: true });
    montrer({ titre: cur.name, sous, note: f.douteux ? 'Les calories ne collent pas avec les macros : compare avec l\'étiquette.' : '', chiffres: true, corriger: 'Corriger le nom ou un chiffre' });
  }
  // la fiche à enregistrer, ou null si elle n'est pas complète
  function lireFiche() {
    if (saisie) { const n = k => { const v = $('sci_' + k).value.trim(); return v === '' ? null : Number(v); }; cur.name = $('sciNom').value.trim(); for (const k of CH) cur[k] = n(k); }
    const e = verifier(cur); $('scErr').textContent = e; if (e) $('scErr').scrollIntoView({ block: 'center' }); return e ? null : cur;
  }
  function finir(l) { const f = fin; dlg.close(); f?.(l[0]); }
  function garder(suite) {
    const f = lireFiche(); if (!f) return;
    const l = app.ajouter([f]); if (!suite) return finir(l);
    filmer(`${l[0].name} : c'est enregistré. Au suivant.`);
  }

  // ---------- sans code-barres ----------
  let table = null, pris = new Map();
  async function frais(q = '') {
    couper(); const moi = tour; vue('frais'); pris = new Map(); $('scQ').value = q; bouton();
    if (!table) {
      $('scL').innerHTML = '<p>Je charge la liste…</p>';
      try { const r = await fetch('data/ciqual.json'); if (!r.ok) throw 0; table = await r.json(); }
      catch { if (moi === tour) $('scL').innerHTML = '<p>La liste ne se charge pas. Vérifie ta connexion, puis rouvre cette page.</p>'; return; }
      if (moi !== tour) return;
    }
    lister();
  }
  const ech = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let vus = new Map();
  function lister() {
    if (!table) return;
    const F = window.carnetFrais, q = $('scQ').value.trim(), g = q ? [{ n: 'Résultats', l: F.chercher(table, q) }] : F.liste(table);
    vus = new Map(g.flatMap(x => x.l).map(f => [f.cq, f]));
    $('scL').innerHTML = q && !vus.size ? '<p>Rien à ce nom parmi les aliments vendus sans emballage. Si le produit a un code-barres, scanne-le.</p>'
      : g.map(x => `<h3>${x.n}</h3><div class="chips">${x.l.map(f => { const d = !fin && app.trouver(f); return `<button type="button" data-cq="${f.cq}" aria-pressed="${pris.has(f.cq)}"${d ? ' disabled' : ''}>${ech(f.name)}${d ? ' <small>déjà là</small>' : ''}</button>`; }).join('')}</div>`).join('');
  }
  function bouton() { const n = pris.size; $('scOk').disabled = !n; $('scOk').textContent = n ? `Ajouter ${n} aliment${n > 1 ? 's' : ''}` : 'Touche ce que tu as acheté'; }
  $('scQ').addEventListener('input', lister);
  $('scL').onclick = e => {
    const k = e.target.closest('[data-cq]')?.dataset.cq, f = vus.get(k); if (!f) return;
    if (fin) return finir([app.trouver(f) || app.ajouter([f])[0]]);
    pris.has(k) ? pris.delete(k) : pris.set(k, f); e.target.closest('[data-cq]').setAttribute('aria-pressed', pris.has(k)); bouton();
  };
  $('scOk').onclick = () => { app.ajouter([...pris.values()]); dlg.close(); };

  // o.fin : appelé avec l'aliment choisi (un seul, depuis une recette) ; o.frais : ouvre la liste sans code-barres ; o.q : recherche
  api.ouvrir = (o = {}) => { fin = o.fin || null; $('scOk').hidden = !!fin; dlg.showModal(); if (o.frais) frais(o.q); else filmer(); };
  api.brancher = o => { app = o; };
  $('scBack').onclick = () => dlg.close();
  $('scNext').onclick = () => filmer();
  $('scAdd').onclick = () => garder(true);
  $('scEnd').onclick = () => garder(false);
  $('scEd').onclick = corriger;
  // le rangement suit le nom tapé tant qu'aucun n'est choisi
  $('sciNom').addEventListener('input', () => { if (cur.type && !cur.devine) return; cur.devine = true; cur.type = AL.byName($('sciNom').value); types(); });
  $('scForm').onsubmit = e => { e.preventDefault(); garder(false); };
  $('scTy').onclick = e => { const b = e.target.closest('[data-ty]'); if (!b) return; cur.type = b.dataset.ty; cur.devine = false; $('scErr').textContent = '';
    for (const x of $('scTy').children) x.setAttribute('aria-pressed', x === b);
    if (cur.id && !saisie) { app.ajouter([cur]); } };
  $('scFr').onclick = () => frais(); $('scFr2').onclick = () => frais(); $('scCam').onclick = () => filmer();
  $('scPh').onclick = () => $('scFile').click();
  $('scFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) photo(f); };
  dlg.addEventListener('close', () => { couper(); fin = null; });
  // téléphone verrouillé ou autre appli : la caméra s'arrête, puis repart au retour
  document.addEventListener('visibilitychange', () => { if (!dlg.open) return; if (document.hidden) { if (flux) { couper(); dlg.dataset.pause = 1; } } else if (dlg.dataset.pause) { delete dlg.dataset.pause; filmer(); } });
})();
