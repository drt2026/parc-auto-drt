/* ==========================================================================
   GESTION DE STOCK PNEU — Parc Auto DRT Sfax — Tunisie Telecom
   BLOC ADDITIF — remplace l'ancien onglet « Stock Pneus » (stock_pneus.js).
   Utilise le même magasin de données : parcAuto.data.stockPneus
   = { references:[], mouvements:[] } → les mouvements déjà saisis et les
   rapports (rapport_global.js) continuent de fonctionner.
   ========================================================================== */
(function () {
  'use strict';

  // Références de départ (fichier reference_pneus_1.xlsx) : modèles + immatriculations par référence
  var SEED = [
    { dim: "175-70-14", modeles: "KANGO, BERLINGO, PARTNER, FORD FIGO, POLO", mat: ["17-351301", "17-353430", "17-349945", "17-349935", "17-351255", "17-356842", "17-356835", "17-351401", "17-351435", "17-348917"] },
    { dim: "185-R14", modeles: "Mitsubishi", mat: ["17-346875", "17-346876"] },
    { dim: "195-14", modeles: "FORD (Rang)", mat: ["17-344532", "17-344534", "17-345137", "17-346799"] },
    { dim: "195-65-15", modeles: "CADY, GOLF", mat: ["17-349212", "17-349213", "17-355881"] },
    { dim: "215-(70)-15", modeles: "Ford Ranger, Mitsubishi, JUMPY", mat: ["17-351511", "17-351512", "17-363395", "17-349762", "17-349763", "17-349623", "17-349624", "17-355695", "17-355696", "17-355697", "17-355698", "17-355699", "17-355700", "17-355701", "17-355702", "17-355703", "17-355704", "17-355705"] },
    { dim: "700-16", modeles: "TOYOTA", mat: ["17-356884"] },
    { dim: "185-65-15", modeles: "NEMO, Expresse, Fiorino, BIPPER", mat: ["17-354452", "17-355453", "17-354454", "17-354455", "17-354456", "17-351899", "17-355455", "17-355456", "17-355555", "17-355556", "17-355557", "17-355558", "17-367818", "17-367819", "17-367820", "17-367821", "17-367822", "17-370279", "17-370280", "17-370281", "17-370307", "17-370308", "17-370309", "17-371048", "17-368829", "17-368830", "17-368831", "17-368832", "17-368833", "17-368834", "17-369453", "17-355074", "17-355075", "17-355076", "17-355077", "17-355078", "17-355079", "17-357143", "17-357144", "17-357145", "17-357146", "17-357148", "17-357149"] },
    { dim: "245-70-16 MZ", modeles: "MAZDA", mat: ["17-351890"] }
  ];

  function pa() { return window.parcAuto; }
  function getData() {
    var p = pa(); if (!p || !p.data) return null;
    if (!p.data.stockPneus) p.data.stockPneus = { references: [], mouvements: [] };
    if (!p.data.stockPneus.references) p.data.stockPneus.references = [];
    if (!p.data.stockPneus.mouvements) p.data.stockPneus.mouvements = [];
    return p.data.stockPneus;
  }
  function saveData() { var p = pa(); if (p && typeof p.saveData === 'function') p.saveData(); }
  function toast(msg, type) {
    var p = pa(); if (p && typeof p.showToast === 'function') { p.showToast(msg, type); return; }
    alert(msg);
  }
  function uid() { return 'pn' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function todayISO() { return new Date().toISOString().slice(0, 10); }
  function fmtDate(iso) { var s = String(iso || '').split('-'); return s.length === 3 ? s[2] + '/' + s[1] + '/' + s[0] : (iso || '—'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); }

  function totals(refId) {
    var sp = getData(), e = 0, s = 0;
    sp.mouvements.forEach(function (m) {
      if (m.referenceId !== refId) return;
      if (m.type === 'ENTREE') e += (m.quantite || 0); else s += (m.quantite || 0);
    });
    return { entrees: e, sorties: s, stock: e - s };
  }
  function statut(stock, seuil) {
    if (stock <= 0) return { t: 'Rupture', c: 'gsp-rupture' };
    if (stock <= (seuil || 0)) return { t: 'À commander', c: 'gsp-low' };
    return { t: 'OK', c: 'gsp-ok' };
  }

  // Ajoute les références de départ (une seule fois) ; ne touche à rien d'existant.
  function matList(str) {
    return String(str || '').split(/[,;\n]+/).map(function (x) { return x.trim().toUpperCase().replace(/\s+/g, ''); })
      .filter(function (x, k, a) { return x && a.indexOf(x) === k; });
  }
  function seedOnce() {
    var sp = getData(); if (!sp) return;
    var changed = false;
    if (!sp.gspSeeded) {
      SEED.forEach(function (s) {
        var ex = sp.references.find(function (r) { return norm(r.dimension) === norm(s.dim); });
        if (ex) { if (!ex.modeles) { ex.modeles = s.modeles; } }
        else sp.references.push({ id: uid(), dimension: s.dim, marque: '', modeles: s.modeles, matricules: s.mat.slice(), seuilAlerte: 4, prixUnitaireDefaut: null });
      });
      sp.gspSeeded = true; changed = true;
    }
    // Migration : immatriculations des références déjà créées (une seule fois, sans recréer une référence supprimée)
    if (!sp.gspMatSeeded) {
      SEED.forEach(function (s) {
        var ex = sp.references.find(function (r) { return norm(r.dimension) === norm(s.dim); });
        if (ex && (!ex.matricules || !ex.matricules.length)) ex.matricules = s.mat.slice();
      });
      sp.gspMatSeeded = true; changed = true;
    }
    if (changed) saveData();
  }

  function injectTab() {
    var tab = document.getElementById('tab-gestion-stock-pneu');
    if (!tab || tab.dataset.gspBuilt) return;
    tab.dataset.gspBuilt = '1';
    var css = document.createElement('style');
    css.textContent =
      '#tab-gestion-stock-pneu .gsp-badge{display:inline-block;padding:3px 10px;border-radius:8px;font-weight:700;font-size:12.5px}' +
      '#tab-gestion-stock-pneu .gsp-ok{background:#d1fae5;color:#065f46}' +
      '#tab-gestion-stock-pneu .gsp-low{background:#fef3c7;color:#92400e}' +
      '#tab-gestion-stock-pneu .gsp-rupture{background:#fee2e2;color:#991b1b}' +
      '#tab-gestion-stock-pneu .gsp-in{color:#065f46;font-weight:700}#tab-gestion-stock-pneu .gsp-out{color:#991b1b;font-weight:700}' +
      '#tab-gestion-stock-pneu tfoot td{font-weight:700;background:#eef2f7}' +
      '#gsp-overlay{display:none;position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:9400;align-items:center;justify-content:center;padding:16px}' +
      '#gsp-overlay.active{display:flex}' +
      '#gsp-modal{background:#fff;border-radius:16px;width:min(500px,96vw);max-height:92vh;overflow-y:auto;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.3)}' +
      '#gsp-modal h3{margin:0 0 16px;font-size:17px;color:var(--primary)}' +
      '#gsp-modal .gsp-f{margin-bottom:13px}#gsp-modal label{display:block;font-size:12.5px;font-weight:600;color:#475569;margin-bottom:5px}' +
      '#gsp-modal input,#gsp-modal select,#gsp-modal textarea{width:100%;padding:9px 11px;border:1.5px solid #e2e8f0;border-radius:9px;font-size:14px;font-family:inherit;box-sizing:border-box}' +
      '#gsp-modal .gsp-err{display:none;background:#fee2e2;color:#991b1b;border-radius:10px;padding:10px 14px;font-size:13px;margin-bottom:14px}#gsp-modal .gsp-err.show{display:block}' +
      '#gsp-modal .gsp-act{display:flex;gap:10px;margin-top:18px}';
    document.head.appendChild(css);

    tab.innerHTML =
      '<div class="card"><div class="card-header"><div>' +
      '<div class="card-title">🛞 Gestion de stock pneu — DRT Sfax</div>' +
      '<div class="card-subtitle">Références, entrées / sorties et stock actuel</div></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
      '<button class="btn btn-secondary" id="gsp-b-ref">➕ Nouvelle référence</button>' +
      '<button class="btn btn-success" id="gsp-b-in">📥 Entrée</button>' +
      '<button class="btn btn-danger" id="gsp-b-out">📤 Sortie</button>' +
      '<button class="btn btn-secondary" id="gsp-b-mod" style="background:#fef3c7;color:#92400e;border-color:#fde68a;">✏️ Modification</button>' +
      '<button class="btn btn-primary" id="gsp-b-xls">📊 Exporter Excel</button></div></div>' +
      '<div class="search-box" style="margin-bottom:14px;max-width:340px;"><span>🔍</span><input type="text" id="gsp-search" placeholder="Rechercher référence ou modèle..."></div>' +
      '<div style="overflow-x:auto;"><table class="data-table"><thead><tr>' +
      '<th>Référence (P)</th><th>Modèles véhicules</th><th>Entrées</th><th>Sorties</th><th>Stock actuel</th><th>Seuil</th><th>Statut</th><th></th>' +
      '</tr></thead><tbody id="gsp-tbody"></tbody><tfoot id="gsp-tfoot"></tfoot></table></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:26px 0 10px;flex-wrap:wrap;gap:8px;">' +
      '<h4 style="margin:0;color:var(--primary);">📨 Demandes de pneus <span id="gsp-dem-count" class="gsp-badge gsp-low" style="display:none"></span></h4>' +
      '<div style="display:flex;gap:8px;align-items:center;"><select id="gsp-dem-filter" style="padding:6px 10px;border:1.5px solid #e2e8f0;border-radius:9px;font-size:13px;">' +
      '<option value="">Toutes</option><option value="EN ATTENTE">En attente</option><option value="VALIDÉE">Historique : validées</option><option value="REJETÉE">Historique : rejetées</option></select>' +
      '<button class="btn btn-secondary btn-sm" id="gsp-dem-refresh">🔄 Actualiser</button></div></div>' +
      '<div style="overflow-x:auto;"><table class="data-table"><thead><tr>' +
      '<th>N°</th><th>Date</th><th>Demandeur</th><th>Matricule</th><th>Référence</th><th>Qté</th><th>Stock dispo</th><th>Motif</th><th>Statut</th><th></th>' +
      '</tr></thead><tbody id="gsp-dem"></tbody></table></div>' +
      '<h4 style="margin:26px 0 10px;color:var(--primary);">📜 Derniers mouvements</h4>' +
      '<div style="overflow-x:auto;"><table class="data-table"><thead><tr>' +
      '<th>Date</th><th>Type</th><th>Référence</th><th>Qté</th><th>Matricule</th><th>Fournisseur</th><th>Observations</th>' +
      '</tr></thead><tbody id="gsp-hist"></tbody></table></div></div>' +
      '<div id="gsp-overlay"><div id="gsp-modal"></div></div>';

    document.getElementById('gsp-search').addEventListener('input', render);
    document.getElementById('gsp-b-ref').addEventListener('click', function () { openRef(null); });
    document.getElementById('gsp-b-in').addEventListener('click', function () { openMove('ENTREE'); });
    document.getElementById('gsp-b-out').addEventListener('click', function () { openMove('SORTIE'); });
    document.getElementById('gsp-b-mod').addEventListener('click', openModif);
    document.getElementById('gsp-b-xls').addEventListener('click', exportExcel);
    document.getElementById('gsp-dem-refresh').addEventListener('click', function () { refreshDemandes(true); });
    document.getElementById('gsp-dem-filter').addEventListener('change', renderDemandes);
    document.getElementById('gsp-dem').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-dem]'); if (!b) return;
      if (b.dataset.dem === 'ok') validerDemande(b.dataset.id);
      if (b.dataset.dem === 'ko') rejeterDemande(b.dataset.id);
    });
    document.getElementById('gsp-tbody').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-act]'); if (!b) return;
      if (b.dataset.act === 'edit') openRef(b.dataset.id);
      if (b.dataset.act === 'del') delRef(b.dataset.id);
    });
    document.getElementById('gsp-overlay').addEventListener('click', function (e) { if (e.target.id === 'gsp-overlay') closeModal(); });
    render();
  }

  function render() {
    var sp = getData(); if (!sp) return;
    seedOnce();
    var q = norm((document.getElementById('gsp-search') || {}).value);
    var refs = sp.references.slice().sort(function (a, b) { return a.dimension.localeCompare(b.dimension); })
      .filter(function (r) { return !q || norm(r.dimension).indexOf(q) !== -1 || norm(r.modeles).indexOf(q) !== -1; });
    var tE = 0, tS = 0, tK = 0;
    document.getElementById('gsp-tbody').innerHTML = refs.length ? refs.map(function (r) {
      var t = totals(r.id), st = statut(t.stock, r.seuilAlerte);
      tE += t.entrees; tS += t.sorties; tK += t.stock;
      return '<tr><td><strong>' + esc(r.dimension) + '</strong></td><td>' + esc(r.modeles || '') + ((r.matricules && r.matricules.length) ? '<br><small style="color:#64748b">' + r.matricules.length + ' véhicule(s)</small>' : '') + '</td>' +
        '<td class="gsp-in">' + t.entrees + '</td><td class="gsp-out">' + t.sorties + '</td><td><strong>' + t.stock + '</strong></td>' +
        '<td>' + (r.seuilAlerte || 0) + '</td><td><span class="gsp-badge ' + st.c + '">' + st.t + '</span></td>' +
        '<td style="white-space:nowrap;"><button class="btn btn-secondary btn-sm" data-act="edit" data-id="' + r.id + '">✏️</button> ' +
        '<button class="btn btn-danger btn-sm" data-act="del" data-id="' + r.id + '">🗑️</button></td></tr>';
    }).join('') : '<tr><td colspan="8" style="text-align:center;color:#94a3b8;">Aucune référence</td></tr>';
    document.getElementById('gsp-tfoot').innerHTML = '<tr><td colspan="2">Total</td><td>' + tE + '</td><td>' + tS + '</td><td>' + tK + '</td><td colspan="3"></td></tr>';

    var byId = {}; sp.references.forEach(function (r) { byId[r.id] = r; });
    var mv = sp.mouvements.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || '') || (b.dateSaisie || '').localeCompare(a.dateSaisie || ''); }).slice(0, 50);
    document.getElementById('gsp-hist').innerHTML = mv.length ? mv.map(function (m) {
      var r = byId[m.referenceId];
      return '<tr><td>' + fmtDate(m.date) + '</td><td class="' + (m.type === 'ENTREE' ? 'gsp-in">Entrée' : 'gsp-out">Sortie') + '</td>' +
        '<td>' + esc(r ? r.dimension : '—') + '</td><td>' + (m.quantite || 0) + '</td><td>' + esc(m.matricule || '') + '</td>' +
        '<td>' + esc(m.fournisseur || '') + '</td><td>' + esc(m.observations || '') + '</td></tr>';
    }).join('') : '<tr><td colspan="7" style="text-align:center;color:#94a3b8;">Aucun mouvement</td></tr>';
    renderDemandes();
  }

  // ── Demandes de pneus (envoyées depuis « Demande Pneus » du menu demandeur) ──
  var DEM_KEY = 'demandesPneus';
  function stamp(r) { return r._maj || Date.parse(r.ts) || 0; }
  function decided(r) { return r.statut === 'VALIDÉE' || r.statut === 'REJETÉE'; }
  function better(r, c) { if (decided(r) !== decided(c)) return decided(r); return stamp(r) >= stamp(c); }
  var knownPending = null;
  function beep3() {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var ctx = new C(), t = ctx.currentTime;
      for (var i = 0; i < 3; i++) {
        var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, t + i * 0.28); g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.28 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.28 + 0.2);
        o.start(t + i * 0.28); o.stop(t + i * 0.28 + 0.22);
      }
    } catch (e) { }
  }
  function mergeById(lists) {
    var by = {};
    lists.forEach(function (l) { (l || []).forEach(function (r) { if (!r || !r.id) return; var c = by[r.id]; if (!c || better(r, c)) by[r.id] = r; }); });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
  }
  function localDem() { try { return JSON.parse(localStorage.getItem('dp_demandes_v1') || '[]'); } catch (e) { return []; } }
  function demandes() { var p = pa(); return (p && p.data && p.data[DEM_KEY]) || []; }
  function findRefByDim(dim) {
    var sp = getData(); if (!sp) return null;
    return sp.references.find(function (r) { return norm(r.dimension) === norm(dim); }) || null;
  }
  async function refreshDemandes(manual) {
    var p = pa(); if (!p || !p.data) return;
    var cloud = null;
    try { if (typeof p.readFromCloud === 'function') cloud = await p.readFromCloud(); } catch (e) { }
    p.data[DEM_KEY] = mergeById([cloud && cloud[DEM_KEY], p.data[DEM_KEY], localDem()]);
    // 🔔 bip si une nouvelle demande en attente est arrivée depuis la dernière actualisation
    var pend = p.data[DEM_KEY].filter(function (d) { return d.statut === 'EN ATTENTE'; }).map(function (d) { return d.id; });
    if (knownPending && pend.some(function (id) { return knownPending.indexOf(id) === -1; })) { beep3(); toast('🔔 Nouvelle demande de pneus en attente de validation', 'success'); }
    knownPending = pend;
    renderDemandes();
    if (manual) toast('Demandes actualisées (' + p.data[DEM_KEY].length + ')', 'success');
  }
  function renderDemandes() {
    var tb = document.getElementById('gsp-dem'); if (!tb) return;
    var list = demandes(), nWait = list.filter(function (d) { return d.statut === 'EN ATTENTE'; }).length;
    var cnt = document.getElementById('gsp-dem-count');
    if (cnt) { cnt.style.display = nWait ? '' : 'none'; cnt.textContent = nWait + ' en attente'; }
    var flt = (document.getElementById('gsp-dem-filter') || {}).value || '';
    // en attente d'abord, puis l'historique (validées / rejetées) du plus récent au plus ancien
    list = list.filter(function (d) { return !flt || d.statut === flt; })
      .sort(function (a, b) { var pa_ = a.statut === 'EN ATTENTE' ? 0 : 1, pb = b.statut === 'EN ATTENTE' ? 0 : 1; return pa_ - pb || (a.ts < b.ts ? 1 : -1); });
    tb.innerHTML = list.length ? list.map(function (d) {
      var ref = findRefByDim(d.reference), dispo = ref ? totals(ref.id).stock : null;
      var low = d.statut === 'EN ATTENTE' && dispo != null && dispo < (d.quantite || 1);
      var st = d.statut === 'VALIDÉE' ? '<span class="gsp-badge gsp-ok">✅ Validée</span>' : d.statut === 'REJETÉE' ? '<span class="gsp-badge gsp-rupture">❌ Rejetée</span>' : '<span class="gsp-badge gsp-low">⏳ En attente</span>';
      var act = d.statut === 'EN ATTENTE'
        ? '<button class="btn btn-success btn-sm" data-dem="ok" data-id="' + esc(d.id) + '">✅ Valider + sortie</button> <button class="btn btn-danger btn-sm" data-dem="ko" data-id="' + esc(d.id) + '">❌</button>' : '';
      return '<tr><td><strong>' + esc(d.numero) + '</strong></td><td>' + fmtDate(d.date) + '</td><td>' + esc(d.nom) + '</td><td>' + esc(d.matricule) + '</td>' +
        '<td>' + esc(d.reference) + '</td><td>' + (d.quantite || 1) + '</td>' +
        '<td' + (low ? ' style="color:#991b1b;font-weight:700"' : '') + '>' + (dispo == null ? '—' : dispo) + (low ? ' ⚠️' : '') + '</td>' +
        '<td>' + esc(d.motif || '') + (d.observations ? '<br><small style="color:#64748b">' + esc(d.observations) + '</small>' : '') + '</td><td>' + st + '</td><td style="white-space:nowrap">' + act + '</td></tr>';
    }).join('') : '<tr><td colspan="10" style="text-align:center;color:#94a3b8;">Aucune demande de pneus</td></tr>';
  }
  // Enregistre la décision après relecture du cloud (n'écrase pas les demandes d'autres appareils)
  async function saveDemande(d) {
    var p = pa(); if (!p || !p.data) return;
    d._maj = Date.now();
    var cloud = null;
    try { if (typeof p.readFromCloud === 'function') cloud = await p.readFromCloud(); } catch (e) { }
    p.data[DEM_KEY] = mergeById([cloud && cloud[DEM_KEY], p.data[DEM_KEY], [d]]);
    try { localStorage.setItem('dp_demandes_v1', JSON.stringify(p.data[DEM_KEY])); } catch (e) { }
    saveData();
  }
  async function validerDemande(id) {
    var sp = getData(); if (!sp) return;
    var d = demandes().find(function (x) { return x.id === id; }); if (!d || d.statut !== 'EN ATTENTE') return;
    var ref = findRefByDim(d.reference);
    if (!ref) { toast('Référence « ' + d.reference + ' » introuvable dans le stock.', 'error'); return; }
    var qte = d.quantite || 1, dispo = totals(ref.id).stock;
    if (qte > dispo) { toast('Stock insuffisant : ' + dispo + ' disponible(s) pour ' + qte + ' demandé(s). Faites d\'abord une entrée.', 'error'); return; }
    var mvId = uid();
    sp.mouvements.push({
      id: mvId, date: todayISO(), referenceId: ref.id, type: 'SORTIE', quantite: qte, prixUnitaire: null, fournisseur: null,
      matricule: d.matricule, position: null, km: d.km ? parseFloat(d.km) : null, motif: d.motif || '', residence: '',
      observations: 'Demande ' + d.numero + ' — ' + d.nom + (d.observations ? ' — ' + d.observations : ''),
      demandeId: d.id, saisiPar: 'Admin', dateSaisie: new Date().toISOString()
    });
    d.statut = 'VALIDÉE'; d.dateValidation = new Date().toISOString(); d.mouvementId = mvId;
    await saveDemande(d); render();
    toast('Demande ' + d.numero + ' validée : sortie de ' + qte + ' pneu(x)', 'success');
  }
  async function rejeterDemande(id) {
    var d = demandes().find(function (x) { return x.id === id; }); if (!d || d.statut !== 'EN ATTENTE') return;
    var motif = prompt('Motif du rejet (visible par le demandeur) :', '');
    if (motif === null) return;
    d.statut = 'REJETÉE'; d.commentaire = motif.trim(); d.dateValidation = new Date().toISOString();
    await saveDemande(d); render();
    toast('Demande ' + d.numero + ' rejetée', 'success');
  }
  function openModal(html) {
    document.getElementById('gsp-modal').innerHTML = html;
    document.getElementById('gsp-overlay').classList.add('active');
    var c = document.getElementById('gsp-cancel'); if (c) c.addEventListener('click', closeModal);
  }
  function closeModal() { var o = document.getElementById('gsp-overlay'); o.classList.remove('active'); var m = document.getElementById('gsp-modal'); if (m) m.style.width = ''; }
  function fail(m) { var e = document.getElementById('gsp-err'); e.textContent = m; e.classList.add('show'); }

  function openRef(id) {
    var sp = getData(); if (!sp) return;
    var r = id ? sp.references.find(function (x) { return x.id === id; }) : null;
    openModal('<h3>' + (r ? 'Modifier la référence' : 'Nouvelle référence') + '</h3><div class="gsp-err" id="gsp-err"></div>' +
      '<div class="gsp-f"><label>Référence (P)</label><input id="gsp-dim" value="' + esc(r ? r.dimension : '') + '"></div>' +
      '<div class="gsp-f"><label>Modèles véhicules</label><input id="gsp-mod" value="' + esc(r ? r.modeles : '') + '" placeholder="KANGO, BERLINGO..."></div>' +
      '<div class="gsp-f"><label>Immatriculations (séparées par des virgules)</label><textarea id="gsp-mats" rows="3" placeholder="17-351301, 17-353430...">' + esc(r && r.matricules ? r.matricules.join(', ') : '') + '</textarea></div>' +
      '<div class="gsp-f"><label>Seuil d\'alerte</label><input id="gsp-seuil" type="number" min="0" value="' + (r ? (r.seuilAlerte || 0) : 4) + '"></div>' +
      '<div class="gsp-act"><button class="btn btn-secondary" id="gsp-cancel">Annuler</button><button class="btn btn-primary" id="gsp-save">Enregistrer</button></div>');
    document.getElementById('gsp-save').addEventListener('click', function () {
      var dim = document.getElementById('gsp-dim').value.trim();
      if (!dim) return fail('La référence est obligatoire.');
      if (sp.references.some(function (x) { return x.id !== (r && r.id) && norm(x.dimension) === norm(dim); })) return fail('Cette référence existe déjà.');
      var seuil = parseInt(document.getElementById('gsp-seuil').value, 10) || 0;
      var mod = document.getElementById('gsp-mod').value.trim();
      var mats = matList(document.getElementById('gsp-mats').value);
      if (r) { r.dimension = dim; r.modeles = mod; r.matricules = mats; r.seuilAlerte = seuil; }
      else sp.references.push({ id: uid(), dimension: dim, marque: '', modeles: mod, matricules: mats, seuilAlerte: seuil, prixUnitaireDefaut: null });
      saveData(); closeModal(); render(); toast('Référence enregistrée : ' + dim, 'success');
    });
  }

  function delRef(id) {
    var sp = getData(); if (!sp) return;
    var r = sp.references.find(function (x) { return x.id === id; }); if (!r) return;
    var mv = sp.mouvements.filter(function (m) { return m.referenceId === id; });
    var msg = 'Supprimer la référence « ' + r.dimension + ' » ?';
    if (mv.length) msg += '\n\n⚠️ ' + mv.length + ' mouvement(s) (entrées/sorties) enregistré(s) sur cette référence seront aussi supprimés définitivement.';
    if (!confirm(msg)) return;
    sp.references = sp.references.filter(function (x) { return x.id !== id; });
    if (mv.length) sp.mouvements = sp.mouvements.filter(function (m) { return m.referenceId !== id; });
    saveData(); render(); toast('Référence supprimée : ' + r.dimension, 'success');
  }

  // ── ✏️ Modification des mouvements (entrées / sorties) ──────────────
  function stockOfIn(mvs, refId) {
    var t = 0; mvs.forEach(function (m) { if (m.referenceId === refId) t += (m.type === 'ENTREE' ? 1 : -1) * (m.quantite || 0); }); return t;
  }
  function openModif(q) {
    var sp = getData(); if (!sp) return;
    var byId = {}; sp.references.forEach(function (r) { byId[r.id] = r; });
    var f = norm(typeof q === 'string' ? q : '');
    var mv = sp.mouvements.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || '') || (b.dateSaisie || '').localeCompare(a.dateSaisie || ''); })
      .filter(function (m) { var r = byId[m.referenceId]; return !f || norm((r ? r.dimension : '') + (m.matricule || '') + (m.fournisseur || '') + (m.observations || '') + (m.date || '')).indexOf(f) !== -1; }).slice(0, 80);
    openModal('<h3>✏️ Modification du stock</h3><div class="gsp-err" id="gsp-err"></div>' +
      '<div class="gsp-f"><input id="gsp-mq" placeholder="🔍 Rechercher (référence, matricule, date...)" value="' + esc(typeof q === 'string' ? q : '') + '"></div>' +
      '<div style="max-height:52vh;overflow-y:auto;border:1px solid #e2e8f0;border-radius:10px;"><table class="data-table" style="margin:0"><thead><tr><th>Date</th><th>Type</th><th>Référence</th><th>Qté</th><th>Matricule / Fournisseur</th><th></th></tr></thead><tbody>' +
      (mv.length ? mv.map(function (m) {
        var r = byId[m.referenceId];
        return '<tr><td>' + fmtDate(m.date) + '</td><td class="' + (m.type === 'ENTREE' ? 'gsp-in">Entrée' : 'gsp-out">Sortie') + '</td><td>' + esc(r ? r.dimension : '—') + '</td><td>' + (m.quantite || 0) + '</td>' +
          '<td>' + esc(m.type === 'ENTREE' ? (m.fournisseur || '') : (m.matricule || '')) + '</td><td><button class="btn btn-secondary btn-sm" data-edit="' + esc(m.id) + '">✏️</button></td></tr>';
      }).join('') : '<tr><td colspan="6" style="text-align:center;color:#94a3b8;">Aucun mouvement</td></tr>') + '</tbody></table></div>' +
      '<div class="gsp-act"><button class="btn btn-secondary" id="gsp-cancel">Fermer</button></div>');
    document.getElementById('gsp-modal').style.width = 'min(640px,96vw)';
    document.getElementById('gsp-mq').addEventListener('change', function () { openModif(this.value); });
    document.getElementById('gsp-modal').querySelectorAll('[data-edit]').forEach(function (b) { b.addEventListener('click', function () { editMove(b.getAttribute('data-edit')); }); });
  }
  function editMove(id) {
    var sp = getData(); if (!sp) return;
    var m = sp.mouvements.find(function (x) { return x.id === id; }); if (!m) return;
    var opts = sp.references.slice().sort(function (a, b) { return a.dimension.localeCompare(b.dimension); })
      .map(function (r) { return '<option value="' + r.id + '"' + (r.id === m.referenceId ? ' selected' : '') + '>' + esc(r.dimension) + '</option>'; }).join('');
    openModal('<h3>✏️ Modifier le mouvement</h3><div class="gsp-err" id="gsp-err"></div>' +
      (m.demandeId ? '<div style="background:#ccfbf1;color:#115e59;border-radius:10px;padding:8px 12px;font-size:12.5px;margin-bottom:12px;">🛞 Sortie liée à une demande de pneus</div>' : '') +
      '<div class="gsp-f"><label>Type</label><select id="gsp-m-type"><option value="ENTREE"' + (m.type === 'ENTREE' ? ' selected' : '') + '>📥 Entrée</option><option value="SORTIE"' + (m.type === 'SORTIE' ? ' selected' : '') + '>📤 Sortie</option></select></div>' +
      '<div class="gsp-f"><label>Référence</label><select id="gsp-m-ref">' + opts + '</select></div>' +
      '<div class="gsp-f"><label>Quantité</label><input id="gsp-m-qte" type="number" min="1" value="' + (m.quantite || 1) + '"></div>' +
      '<div class="gsp-f"><label>Date</label><input id="gsp-m-date" type="date" value="' + esc(m.date || todayISO()) + '"></div>' +
      '<div class="gsp-f"><label>Fournisseur (entrée)</label><input id="gsp-m-four" value="' + esc(m.fournisseur || '') + '"></div>' +
      '<div class="gsp-f"><label>Matricule du véhicule (sortie)</label><input id="gsp-m-mat" value="' + esc(m.matricule || '') + '"></div>' +
      '<div class="gsp-f"><label>Observations</label><input id="gsp-m-obs" value="' + esc(m.observations || '') + '"></div>' +
      '<div class="gsp-act"><button class="btn btn-secondary" id="gsp-back">Retour</button><button class="btn btn-danger" id="gsp-m-del">🗑️ Supprimer</button><button class="btn btn-primary" id="gsp-save">Enregistrer</button></div>');
    document.getElementById('gsp-back').addEventListener('click', function () { openModif(); });
    function negatif(cand, refIds) {
      for (var i = 0; i < refIds.length; i++) if (stockOfIn(cand, refIds[i]) < 0) { var r = sp.references.find(function (x) { return x.id === refIds[i]; }); return r ? r.dimension : '?'; }
      return null;
    }
    document.getElementById('gsp-save').addEventListener('click', function () {
      var type = document.getElementById('gsp-m-type').value, refId = document.getElementById('gsp-m-ref').value;
      var qte = parseInt(document.getElementById('gsp-m-qte').value, 10), date = document.getElementById('gsp-m-date').value;
      var mat = document.getElementById('gsp-m-mat').value.trim();
      if (!qte || qte <= 0) return fail('La quantité doit être supérieure à 0.');
      if (!date) return fail('La date est obligatoire.');
      if (type === 'SORTIE' && !mat) return fail('Le matricule du véhicule est obligatoire pour une sortie.');
      var cand = sp.mouvements.map(function (x) { return x.id === id ? Object.assign({}, x, { type: type, referenceId: refId, quantite: qte }) : x; });
      var bad = negatif(cand, [m.referenceId, refId]);
      if (bad) return fail('Modification impossible : le stock de « ' + bad + ' » deviendrait négatif.');
      m.type = type; m.referenceId = refId; m.quantite = qte; m.date = date;
      m.fournisseur = type === 'ENTREE' ? document.getElementById('gsp-m-four').value.trim() : null;
      m.matricule = type === 'SORTIE' ? mat : null;
      m.observations = document.getElementById('gsp-m-obs').value.trim();
      m.modifieLe = new Date().toISOString();
      saveData(); render(); openModif(); toast('Mouvement modifié', 'success');
    });
    document.getElementById('gsp-m-del').addEventListener('click', function () {
      var cand = sp.mouvements.filter(function (x) { return x.id !== id; });
      var bad = negatif(cand, [m.referenceId]);
      if (bad) return fail('Suppression impossible : le stock de « ' + bad + ' » deviendrait négatif.');
      if (!confirm('Supprimer définitivement ce mouvement ?' + (m.demandeId ? '\n\nLa demande de pneus liée reste « Validée » mais la sortie de stock sera annulée.' : ''))) return;
      sp.mouvements = cand; saveData(); render(); openModif(); toast('Mouvement supprimé', 'success');
    });
  }

  function openMove(type) {
    var sp = getData(); if (!sp) return;
    if (!sp.references.length) { toast('Créez d\'abord une référence.', 'error'); return; }
    var isIn = type === 'ENTREE';
    var opts = sp.references.slice().sort(function (a, b) { return a.dimension.localeCompare(b.dimension); })
      .map(function (r) { return '<option value="' + r.id + '">' + esc(r.dimension) + (r.modeles ? ' — ' + esc(r.modeles) : '') + '</option>'; }).join('');
    var veh = (pa() && pa().data && Array.isArray(pa().data.vehicles)) ? pa().data.vehicles : [];
    var dl = veh.map(function (v) { return '<option value="' + esc(v.matricule || v.immat || '') + '">'; }).join('');
    openModal('<h3>' + (isIn ? '📥 Entrée en stock' : '📤 Sortie de stock') + '</h3><div class="gsp-err" id="gsp-err"></div>' +
      '<div class="gsp-f"><label>Référence</label><select id="gsp-ref">' + opts + '</select></div>' +
      '<div class="gsp-f"><label>Quantité</label><input id="gsp-qte" type="number" min="1" value="1"></div>' +
      '<div class="gsp-f"><label>Date</label><input id="gsp-date" type="date" value="' + todayISO() + '"></div>' +
      (isIn ? '<div class="gsp-f"><label>Fournisseur</label><input id="gsp-fourn"></div>'
            : '<div class="gsp-f"><label>Matricule du véhicule</label><input id="gsp-mat" list="gsp-dl"><datalist id="gsp-dl">' + dl + '</datalist></div>') +
      '<div class="gsp-f"><label>Observations</label><input id="gsp-obs"></div>' +
      '<div class="gsp-act"><button class="btn btn-secondary" id="gsp-cancel">Annuler</button><button class="btn ' + (isIn ? 'btn-success' : 'btn-danger') + '" id="gsp-save">Enregistrer</button></div>');
    document.getElementById('gsp-save').addEventListener('click', function () {
      var refId = document.getElementById('gsp-ref').value;
      var qte = parseInt(document.getElementById('gsp-qte').value, 10);
      var date = document.getElementById('gsp-date').value;
      if (!qte || qte <= 0) return fail('La quantité doit être supérieure à 0.');
      if (!date) return fail('La date est obligatoire.');
      var mat = isIn ? null : document.getElementById('gsp-mat').value.trim();
      if (!isIn) {
        if (!mat) return fail('Le matricule du véhicule est obligatoire.');
        var dispo = totals(refId).stock;
        if (qte > dispo) return fail('Stock insuffisant : ' + dispo + ' disponible(s) pour ' + qte + ' demandé(s).');
      }
      sp.mouvements.push({
        id: uid(), date: date, referenceId: refId, type: type, quantite: qte,
        prixUnitaire: null, fournisseur: isIn ? document.getElementById('gsp-fourn').value.trim() : null,
        matricule: mat, position: null, km: null,
        observations: document.getElementById('gsp-obs').value.trim(), saisiPar: 'Admin', dateSaisie: new Date().toISOString()
      });
      saveData(); closeModal(); render();
      toast((isIn ? 'Entrée' : 'Sortie') + ' enregistrée : ' + qte, 'success');
    });
  }

  function exportExcel() {
    var sp = getData(); if (!sp) { toast('Application non prête.', 'error'); return; }
    function build() {
      var wb = new window.ExcelJS.Workbook(); wb.creator = 'Parc Auto DRT Sfax — Tunisie Telecom';
      function head(row) { row.height = 26; row.eachCell(function (c) {
        c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } };
        c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; }); }
      function body(row) { row.eachCell(function (c) {
        c.font = { name: 'Calibri', size: 10 };
        c.border = { top: { style: 'thin', color: { argb: 'FFE2E8F0' } }, bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } }, left: { style: 'thin', color: { argb: 'FFE2E8F0' } }, right: { style: 'thin', color: { argb: 'FFE2E8F0' } } }; }); }
      var ws = wb.addWorksheet('Gestion de stock pneu', { views: [{ state: 'frozen', ySplit: 1 }] });
      ws.columns = [{ width: 16 }, { width: 44 }, { width: 11 }, { width: 11 }, { width: 13 }, { width: 10 }, { width: 14 }];
      head(ws.addRow(['Référence (P)', 'Modèles véhicules', 'Entrées', 'Sorties', 'Stock actuel', 'Seuil', 'Statut']));
      var first = 2, refs = sp.references.slice().sort(function (a, b) { return a.dimension.localeCompare(b.dimension); });
      refs.forEach(function (r, i) {
        var t = totals(r.id), n = first + i;
        var row = ws.addRow([r.dimension, r.modeles || '', t.entrees, t.sorties, { formula: 'C' + n + '-D' + n, result: t.stock }, r.seuilAlerte || 0,
          { formula: 'IF(E' + n + '<=0,"Rupture",IF(E' + n + '<=F' + n + ',"À commander","OK"))', result: statut(t.stock, r.seuilAlerte).t }]);
        body(row);
      });
      if (refs.length) { var last = first + refs.length - 1;
        var tr = ws.addRow(['Total', '', { formula: 'SUM(C' + first + ':C' + last + ')' }, { formula: 'SUM(D' + first + ':D' + last + ')' }, { formula: 'SUM(E' + first + ':E' + last + ')' }, '', '']);
        body(tr); tr.eachCell(function (c) { c.font = { name: 'Calibri', size: 10, bold: true }; }); }
      var byId = {}; sp.references.forEach(function (r) { byId[r.id] = r; });
      var w2 = wb.addWorksheet('Mouvements', { views: [{ state: 'frozen', ySplit: 1 }] });
      w2.columns = [{ width: 12 }, { width: 10 }, { width: 18 }, { width: 10 }, { width: 14 }, { width: 18 }, { width: 28 }];
      head(w2.addRow(['Date', 'Type', 'Référence', 'Quantité', 'Matricule', 'Fournisseur', 'Observations']));
      sp.mouvements.slice().sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); }).forEach(function (m) {
        body(w2.addRow([m.date, m.type === 'ENTREE' ? 'Entrée' : 'Sortie', byId[m.referenceId] ? byId[m.referenceId].dimension : '', m.quantite || 0, m.matricule || '', m.fournisseur || '', m.observations || '']));
      });
      var w3 = wb.addWorksheet('Demandes de pneus (historique)', { views: [{ state: 'frozen', ySplit: 1 }] });
      w3.columns = [{ width: 14 }, { width: 12 }, { width: 24 }, { width: 14 }, { width: 16 }, { width: 8 }, { width: 20 }, { width: 14 }, { width: 14 }, { width: 28 }];
      head(w3.addRow(['N°', 'Date', 'Demandeur', 'Matricule', 'Référence', 'Qté', 'Motif', 'Statut', 'Date décision', 'Commentaire / observations']));
      demandes().slice().sort(function (a, b) { return a.ts < b.ts ? 1 : -1; }).forEach(function (d) {
        body(w3.addRow([d.numero, d.date, d.nom, d.matricule, d.reference, d.quantite || 1, d.motif || '', d.statut,
          d.dateValidation ? String(d.dateValidation).slice(0, 10) : '', d.commentaire || d.observations || '']));
      });
      wb.xlsx.writeBuffer().then(function (buf) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'application/octet-stream' }));
        a.download = 'gestion_stock_pneu_' + todayISO() + '.xlsx'; a.click(); URL.revokeObjectURL(a.href);
      });
    }
    if (window.ExcelJS) { build(); return; }
    var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'; s.onload = build; document.head.appendChild(s);
  }

  // surveillance : actualise les demandes toutes les 30 s quand l'onglet est affiché
  setInterval(function () { var t = document.getElementById('tab-gestion-stock-pneu'); if (t && t.classList.contains('active')) refreshDemandes(false); }, 30000);
  window.GestionStockPneu = { render: function () { render(); refreshDemandes(false); } };

  function init() {
    var tries = 0, iv = setInterval(function () {
      tries++;
      if (document.getElementById('tab-gestion-stock-pneu')) { injectTab(); clearInterval(iv); }
      else if (tries > 60) clearInterval(iv);
    }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
