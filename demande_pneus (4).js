/* ==========================================================================
   DEMANDE PNEUS — Parc Auto DRT Sfax — Tunisie Telecom
   BLOC ADDITIF. Ajoute un bouton « 🛞 Demande Pneus » au menu de la fenêtre
   « Demande de Travaux » (demande_travaux_v2.js) : mêmes mots de passe, mêmes
   véhicules autorisés (session tr_sess_v2 + window.TravauxAuth).
   Les demandes sont enregistrées dans parcAuto.data.demandesPneus (fusion par
   identifiant avec le cloud) et apparaissent automatiquement dans l'onglet
   admin « Gestion de stock pneu » (gestion_stock_pneu.js).
   ========================================================================== */
(function () {
  'use strict';
  if (window.DemandePneus) return;

  var SESS_KEY = 'tr_sess_v2', DATA_KEY = 'demandesPneus', LOCAL_KEY = 'dp_demandes_v1';
  // Références de secours si le stock n'a pas encore été ouvert côté admin
  var FALLBACK = [
    { dim: "175-70-14", modeles: "KANGO, BERLINGO, PARTNER, FORD FIGO, POLO", mat: ["17-351301", "17-353430", "17-349945", "17-349935", "17-351255", "17-356842", "17-356835", "17-351401", "17-351435", "17-348917"] },
    { dim: "185-R14", modeles: "Mitsubishi", mat: ["17-346875", "17-346876"] },
    { dim: "195-14", modeles: "FORD (Rang)", mat: ["17-344532", "17-344534", "17-345137", "17-346799"] },
    { dim: "195-65-15", modeles: "CADY, GOLF", mat: ["17-349212", "17-349213", "17-355881"] },
    { dim: "215-(70)-15", modeles: "Ford Ranger, Mitsubishi, JUMPY", mat: ["17-351511", "17-351512", "17-363395", "17-349762", "17-349763", "17-349623", "17-349624", "17-355695", "17-355696", "17-355697", "17-355698", "17-355699", "17-355700", "17-355701", "17-355702", "17-355703", "17-355704", "17-355705"] },
    { dim: "700-16", modeles: "TOYOTA", mat: ["17-356884"] },
    { dim: "185-65-15", modeles: "NEMO, Expresse, Fiorino, BIPPER", mat: ["17-354452", "17-355453", "17-354454", "17-354455", "17-354456", "17-351899", "17-355455", "17-355456", "17-355555", "17-355556", "17-355557", "17-355558", "17-367818", "17-367819", "17-367820", "17-367821", "17-367822", "17-370279", "17-370280", "17-370281", "17-370307", "17-370308", "17-370309", "17-371048", "17-368829", "17-368830", "17-368831", "17-368832", "17-368833", "17-368834", "17-369453", "17-355074", "17-355075", "17-355076", "17-355077", "17-355078", "17-355079", "17-357143", "17-357144", "17-357145", "17-357146", "17-357148", "17-357149"] },
    { dim: "245-70-16 MZ", modeles: "MAZDA", mat: ["17-351890"] }
  ];
  var MOTIFS = ['Usure', 'Crevaison', 'Éclatement', 'Remplacement préventif', 'Autre'];

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function pa() { return window.parcAuto; }
  function getSess() { try { var s = JSON.parse(sessionStorage.getItem(SESS_KEY) || 'null'); return s && Date.now() < s.e ? s : null; } catch (e) { return null; } }
  function todayISO() { return new Date().toISOString().slice(0, 10); }
  function fmtDate(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : (iso || '—'); }
  function stamp(r) { return r._maj || Date.parse(r.ts) || 0; }
  function localLoad() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch (e) { return []; } }
  function localSave(l) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(l)); } catch (e) { } }
  function mergeById(lists) {
    var by = {};
    lists.forEach(function (l) { (l || []).forEach(function (r) { if (!r || !r.id) return; var c = by[r.id]; if (!c || better(r, c)) by[r.id] = r; }); });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
  }
  // une décision (validée / rejetée) l'emporte sur « en attente » ; sinon la plus récente gagne
  function decided(r) { return r.statut === 'VALIDÉE' || r.statut === 'REJETÉE'; }
  function better(r, c) { if (decided(r) !== decided(c)) return decided(r); return stamp(r) >= stamp(c); }
  async function readCloud() {
    var p = pa(), cloud = null;
    try { if (p && typeof p.readFromCloud === 'function') cloud = await p.readFromCloud(); } catch (e) { }
    return cloud;
  }
  // Ajoute/maj la demande après relecture du cloud (n'écrase pas les demandes des autres appareils)
  async function pushShared(rec) {
    var p = pa(); if (!p || !p.data) return false;
    var cloud = await readCloud();
    var all = mergeById([cloud && cloud[DATA_KEY], p.data[DATA_KEY], localLoad(), [rec]]);
    p.data[DATA_KEY] = all; localSave(all);
    try { if (typeof p.saveData === 'function') p.saveData(); return true; } catch (e) { return false; }
  }
  async function loadAll() {
    var p = pa(), cloud = await readCloud();
    var all = mergeById([cloud && cloud[DATA_KEY], p && p.data && p.data[DATA_KEY], localLoad()]);
    if (p && p.data) p.data[DATA_KEY] = all;
    return all;
  }
  function nextNumero(all) {
    var y = new Date().getFullYear(), max = 0;
    all.forEach(function (r) { var m = /^DP-(\d{4})-(\d+)$/.exec(r.numero || ''); if (m && +m[1] === y) max = Math.max(max, +m[2]); });
    return 'DP-' + y + '-' + String(max + 1).padStart(3, '0');
  }
  function normMat(x) { return String(x || '').trim().toUpperCase().replace(/\s+/g, ''); }
  function normRef(x) { return String(x || '').toLowerCase().replace(/\s+/g, ''); }
  // Liste des références : {dim, modeles, mat[]} — stock de l'application, sinon liste de secours
  function refList() {
    var p = pa(), sp = p && p.data && p.data.stockPneus, list = [];
    if (sp && sp.references && (sp.references.length || sp.gspSeeded)) {
      sp.references.forEach(function (r) { list.push({ dim: r.dimension, modeles: r.modeles || '', mat: (r.matricules || []).map(normMat) }); });
      // références seedées avant l'ajout des immatriculations : compléter depuis la liste de secours
      list.forEach(function (r) {
        if (r.mat.length) return;
        var f = FALLBACK.find(function (x) { return normRef(x.dim) === normRef(r.dim); });
        if (f) r.mat = f.mat.map(normMat);
      });
    } else list = FALLBACK.map(function (f) { return { dim: f.dim, modeles: f.modeles, mat: f.mat.map(normMat) }; });
    return list.sort(function (a, b) { return a.dim.localeCompare(b.dim); });
  }
  function refForMat(mat) {
    var m = normMat(mat); if (!m) return null;
    return refList().find(function (r) { return r.mat.indexOf(m) !== -1; }) || null;
  }
  // Stock restant d'une référence (entrées − sorties)
  function stockRestant(dim) {
    var p = pa(), sp = p && p.data && p.data.stockPneus; if (!sp) return null;
    var ref = (sp.references || []).find(function (r) { return normRef(r.dimension) === normRef(dim); });
    if (!ref) return null;
    var t = 0; (sp.mouvements || []).forEach(function (m) { if (m.referenceId === ref.id) t += (m.type === 'ENTREE' ? 1 : -1) * (m.quantite || 0); });
    return t;
  }
  function vehicleInfo(mat) {
    var p = pa(), v = p && p.data && Array.isArray(p.data.vehicles) ? p.data.vehicles : [];
    return v.find(function (x) { return (x.matricule || x.immat) === mat; }) || null;
  }

  // ── Impression de la demande de pneus — même modèle que la demande de travaux ──
  var TT_LOGO = '<img src="data:image/png;base64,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" width="80" height="55" style="object-fit:contain;display:block;" alt="Tunisie Telecom" />';
  var TITRES = { 'Mongia El Mekki': 'Chef Subdivision  MOYENS GENERAUX', 'Zied Ouledabdallah': 'Chef Division Affaires Financières' };
  var FEMININS = ['mongia el mekki', 'salma trigui', 'hanen feki'];
  function civilite(nom) {
    var n = String(nom || '').trim(); if (!n || /^(mr|mme|melle|m\.)[\s\.]/i.test(n) || /[\u0600-\u06FF]/.test(n)) return n;
    return (FEMININS.indexOf(n.toLowerCase()) !== -1 ? 'Mme ' : 'Mr ') + n;
  }
  function printHtml(d) {
    var isOk = d.statut === 'VALIDÉE', isKo = d.statut === 'REJETÉE';
    var col = isOk ? '#27AE60' : isKo ? '#C0392B' : '#E67E22', bg = isOk ? '#D1FAE5' : isKo ? '#FEE2E2' : '#FEF3E2';
    var now = new Date(), dt = now.toLocaleDateString('fr-FR') + ' à ' + now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    var banner = (isOk || isKo) ? '<div style="background:' + bg + ';border:2.5px solid ' + col + ';border-radius:10px;padding:14px 20px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;">' +
      '<div><div style="font-size:18px;font-weight:900;color:' + col + ';letter-spacing:1px;">' + (isOk ? '✅ DEMANDE VALIDÉE' : '❌ DEMANDE REJETÉE') + '</div>' +
      (d.validateur ? '<div style="font-size:12px;color:#374151;margin-top:3px;">Par : <strong>' + esc(civilite(d.validateur)) + '</strong>' + (TITRES[d.validateur] ? ' <span style="color:#64748b">— ' + esc(TITRES[d.validateur]) + '</span>' : '') + '</div>' : '') +
      (isKo && d.commentaire ? '<div style="font-size:12px;color:#991b1b;margin-top:4px;">Motif : ' + esc(d.commentaire) + '</div>' : '') +
      '</div><div style="font-size:40px;line-height:1;">' + (isOk ? '✅' : '❌') + '</div></div>' : '';
    function cell(l, v) { return '<div class="cell"><div class="lbl">' + l + '</div><div class="val">' + esc(v == null || v === '' ? '-' : v) + '</div></div>'; }
    var km = d.km ? (parseInt(d.km, 10) || 0).toLocaleString('fr-FR') + ' km' : '-';
    var iframeContent = '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>' +
      'body{font-family:Arial,sans-serif;color:#1e293b;margin:0;padding:24px;}.pg{max-width:720px;margin:0 auto;}' +
      '.entete{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;background:#003087;border-radius:10px 10px 0 0;}' +
      '.entete-centre{text-align:center;flex:1;}.entete-titre{font-size:16px;font-weight:900;color:#fff;letter-spacing:.5px;}.entete-sous{font-size:11px;color:#94a3b8;margin-top:3px;}' +
      '.entete-num{background:#E2701A;color:#fff;padding:5px 16px;border-radius:20px;font-size:13px;font-weight:800;white-space:nowrap;}' +
      '.sous-entete{background:#E2701A;color:#fff;text-align:center;padding:6px;font-size:10px;font-weight:700;letter-spacing:1px;margin-bottom:16px;border-radius:0 0 6px 6px;}' +
      '.sec{border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin-bottom:14px;}.row{display:flex;border-bottom:1px solid #f1f5f9;}.row:last-child{border-bottom:none;}' +
      '.cell{flex:1;padding:9px 13px;}.lbl{font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;}.val{font-size:13px;font-weight:600;}' +
      '.nat-box{background:#FEF3E2;border-left:4px solid #E2701A;padding:12px 16px;margin-bottom:14px;border-radius:0 8px 8px 0;}.nat-box .l{font-size:9px;text-transform:uppercase;color:#92400e;font-weight:700;margin-bottom:4px;}.nat-box .v{font-size:13px;line-height:1.6;}' +
      '.foot{text-align:center;font-size:9px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:10px;margin-top:4px;}' +
      '.no-print{text-align:center;margin-bottom:16px;}.pbtn{background:#003087;color:#fff;border:none;padding:10px 28px;border-radius:8px;font-size:14px;cursor:pointer;margin-right:8px;font-weight:700;}' +
      '.cbtn{background:#f1f5f9;color:#374151;border:none;padding:10px 28px;border-radius:8px;font-size:14px;cursor:pointer;}@media print{.no-print{display:none!important;}}' +
      '</style></head><body><div class="no-print"><button class="pbtn" onclick="window.print()">🖨️ Imprimer</button>' +
      '<button class="cbtn" onclick="parent.document.getElementById(\'dp-prt-wrap\').remove()">✕ Fermer</button></div><div class="pg">' +
      '<div class="entete"><div>' + TT_LOGO + '</div><div class="entete-centre"><div class="entete-titre">🛞 DEMANDE DE PNEUS</div><div class="entete-sous">Tunisie Telecom — Direction Régionale Sfax</div></div><div class="entete-num">' + esc(d.numero || '') + '</div></div>' +
      '<div class="sous-entete">PARC AUTO DRT SFAX</div>' + banner +
      '<div class="sec"><div class="row">' + cell('Demandeur', civilite(d.nom)) + cell('Division', d.division) + '</div>' +
      '<div class="row">' + cell('Matricule véhicule', d.matricule) + cell('Marque', d.marque) + '</div>' +
      '<div class="row">' + cell('Date de la demande', fmtDate(d.date)) + cell('Index kilométrique', km) + '</div>' +
      '<div class="row">' + cell('Référence pneu', d.reference) + cell('Quantité demandée', d.quantite) + '</div>' +
      (!isOk && !isKo ? '<div class="row"><div class="cell"><div class="lbl">Statut</div><div class="val" style="color:' + col + ';font-weight:700;">⏳ En attente de validation</div></div></div>' : '') + '</div>' +
      '<div class="nat-box"><div class="l">Motif de la demande de pneus</div><div class="v">' + esc(d.motif || '-') + (d.observations ? ' — ' + esc(d.observations) : '') + '</div></div>' +
      '<div style="display:flex;gap:12px;margin-bottom:14px;"><div style="flex:1;border:1px solid ' + col + ';border-radius:8px;padding:12px 14px;min-height:70px;background:' + bg + '22;">' +
      '<div style="font-size:9px;text-transform:uppercase;color:' + col + ';font-weight:700;margin-bottom:6px;">' + esc(d.validateur ? (TITRES[d.validateur] || 'Validateur') : 'Visa Approbateur') + '</div>' +
      (d.validateur ? '<div style="font-size:12px;font-weight:600;color:#1e293b;">' + esc(civilite(d.validateur)) + '</div>' : '<div style="font-size:11px;color:#94a3b8;font-style:italic;">En attente</div>') + '</div>' +
      '<div style="flex:1;border:1.5px solid #e2e8f0;border-radius:8px;padding:10px 14px;min-height:70px;"><div style="font-size:9px;text-transform:uppercase;color:#64748b;font-weight:700;margin-bottom:6px;">Signature et cachet du demandeur</div></div></div>' +
      '<div style="text-align:center;margin:14px 0 8px;font-size:10px;color:#475569;"><strong style="color:#003087;">Hamdi Ben Aouicha</strong> — Chef de Parc Auto DRT Sfax — Tél : 98 230 530</div>' +
      '<div class="foot">Imprimé le ' + dt + ' — Parc Auto DRT Sfax — Tunisie Telecom — Direction Régionale Sfax</div></div></body></html>';
    return iframeContent;
  }
  function printDemande(d) {
    if (!d) return;
    var old = document.getElementById('dp-prt-wrap'); if (old) old.remove();
    var iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;border:none;z-index:99999;';
    iframe.srcdoc = printHtml(d);
    var wrap = document.createElement('div'); wrap.id = 'dp-prt-wrap'; wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;';
    wrap.appendChild(iframe); document.body.appendChild(wrap);
  }

  var USER = null, ERR = null, LIST = [], histTimer = null, histStatus = {};

  function build() {
    if (document.getElementById('dp-overlay')) return;
    var css = document.createElement('style');
    css.textContent =
      '#dp-overlay{display:none;position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:9500;align-items:center;justify-content:center;padding:14px}' +
      '#dp-overlay.active{display:flex}' +
      '#dp-box{background:#fff;border-radius:18px;width:min(520px,98vw);max-height:94vh;overflow-y:auto;box-shadow:0 24px 70px rgba(0,0,0,.35)}' +
      '#dp-box .dp-hd{background:linear-gradient(135deg,#0f766e,#115e59);color:#fff;padding:18px 22px;border-radius:18px 18px 0 0;display:flex;justify-content:space-between;align-items:flex-start}' +
      '#dp-box .dp-hd h2{margin:0;font-size:18px}#dp-box .dp-hd p{margin:3px 0 0;font-size:12.5px;opacity:.85}' +
      '#dp-box .dp-x{background:rgba(255,255,255,.2);border:0;color:#fff;border-radius:8px;width:32px;height:32px;font-size:16px;cursor:pointer}' +
      '#dp-box .dp-bd{padding:20px 22px}' +
      '#dp-box .dp-f{margin-bottom:12px}#dp-box label{display:block;font-size:12.5px;font-weight:600;color:#475569;margin-bottom:5px}' +
      '#dp-box input,#dp-box select,#dp-box textarea{width:100%;padding:10px 12px;border:1.5px solid #e2e8f0;border-radius:10px;font-size:14px;font-family:inherit;box-sizing:border-box}' +
      '#dp-box .dp-row{display:flex;gap:10px}#dp-box .dp-row .dp-f{flex:1}' +
      '#dp-box .dp-err{display:none;background:#fee2e2;color:#991b1b;border-radius:10px;padding:10px 14px;font-size:13px;margin-bottom:12px}#dp-box .dp-err.show{display:block}' +
      '#dp-box .dp-btn{width:100%;padding:12px;border:0;border-radius:12px;font-size:14.5px;font-weight:700;cursor:pointer;margin-top:8px}' +
      '#dp-box .dp-pri{background:linear-gradient(135deg,#0f766e,#115e59);color:#fff}#dp-box .dp-sec{background:#f1f5f9;color:#374151}' +
      '#dp-box .dp-card{border:1.5px solid #e2e8f0;border-radius:12px;padding:11px 13px;margin-bottom:9px;font-size:13px}' +
      '#dp-box .dp-st{display:inline-block;padding:2px 9px;border-radius:8px;font-weight:700;font-size:11.5px}' +
      '#dp-box .dp-wait{background:#fef3c7;color:#92400e}#dp-box .dp-ok{background:#d1fae5;color:#065f46}#dp-box .dp-ko{background:#fee2e2;color:#991b1b}';
    document.head.appendChild(css);
    var ov = document.createElement('div'); ov.id = 'dp-overlay';
    ov.innerHTML = '<div id="dp-box"><div class="dp-hd"><div><h2>🛞 Demande de pneus</h2><p>Parc Auto DRT Sfax — Tunisie Telecom</p></div><button class="dp-x" id="dp-x">✕</button></div><div class="dp-bd" id="dp-bd"></div></div>';
    document.body.appendChild(ov);
    document.getElementById('dp-x').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }
  function close() { stopHistTimer(); document.getElementById('dp-overlay').classList.remove('active'); }
  function backToMenu() {
    close();
    if (typeof window.openTravauxModal === 'function') {
      window.openTravauxModal();
      if (typeof window._tr2Screen === 'function') window._tr2Screen('hub');
    }
  }
  function fail(m) { ERR.textContent = m; ERR.classList.add('show'); }

  function showForm() {
    stopHistTimer();
    var bd = document.getElementById('dp-bd');
    var mats = (window.TravauxAuth && typeof window.TravauxAuth.vehiclesFor === 'function') ? (window.TravauxAuth.vehiclesFor(USER) || []) : [];
    var matField = mats.length
      ? '<select id="dp-mat"><option value="">— Choisir votre véhicule —</option>' + mats.map(function (m) { return '<option value="' + esc(m) + '">' + esc(m) + '</option>'; }).join('') + '</select>'
      : '<input id="dp-mat" placeholder="Ex: 17-353430">';
    bd.innerHTML =
      '<div class="dp-err" id="dp-err"></div>' +
      '<div class="dp-f"><label>Demandeur</label><input value="' + esc(USER) + '" readonly style="background:#f1f5f9"></div>' +
      '<div class="dp-row"><div class="dp-f"><label>Matricule véhicule *</label>' + matField + '</div>' +
      '<div class="dp-f"><label>Stock restant</label><input id="dp-stock" readonly style="background:#f1f5f9;font-weight:700" placeholder="—"></div></div>' +
      '<div class="dp-f"><label>Référence pneu *</label><select id="dp-ref"><option value="">— Choisir la référence —</option>' +
      refList().map(function (r) { return '<option value="' + esc(r.dim) + '">' + esc(r.dim) + (r.modeles ? ' — ' + esc(r.modeles) : '') + '</option>'; }).join('') + '</select></div>' +
      '<div class="dp-row"><div class="dp-f"><label>Quantité *</label><input id="dp-qte" type="number" min="1" max="12" placeholder="1, 2, 3..."></div>' +
      '<div class="dp-f"><label>Date *</label><input id="dp-date" type="date" value="' + todayISO() + '"></div></div>' +
      '<div class="dp-row"><div class="dp-f"><label>Index kilométrique</label><input id="dp-km" type="number" min="0"></div>' +
      '<div class="dp-f"><label>Motif *</label><select id="dp-motif">' + MOTIFS.map(function (m) { return '<option>' + m + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="dp-f"><label>Observations</label><textarea id="dp-obs" rows="2" placeholder="Position des pneus, état..."></textarea></div>' +
      '<button class="dp-btn dp-pri" id="dp-send">📨 Envoyer la demande</button>' +
      '<button class="dp-btn dp-sec" id="dp-hist">📁 Mes demandes de pneus</button>' +
      '<button class="dp-btn dp-sec" id="dp-menu">🏠 Menu principal</button>';
    ERR = document.getElementById('dp-err');
    // Sélection du véhicule → référence du pneu et quantité (4) automatiques ; stock restant affiché
    function majStock() {
      var dim = document.getElementById('dp-ref').value, el = document.getElementById('dp-stock'), q = parseInt(document.getElementById('dp-qte').value, 10) || 0;
      if (!dim) { el.value = ''; el.style.color = ''; return; }
      var st = stockRestant(dim);
      if (st == null) { el.value = '—'; el.style.color = ''; return; }
      el.value = st + (q > st ? ' ⚠️ insuffisant' : '');
      el.style.color = st <= 0 ? '#991b1b' : (q > st ? '#92400e' : '#065f46');
    }
    document.getElementById('dp-mat').addEventListener('change', function () {
      var r = refForMat(this.value);
      if (r) { document.getElementById('dp-ref').value = r.dim; }
      else document.getElementById('dp-ref').value = ''; // véhicule non rattaché à une référence : choix manuel
      majStock();
    });
    document.getElementById('dp-ref').addEventListener('change', majStock);
    document.getElementById('dp-qte').addEventListener('input', majStock);
    document.getElementById('dp-menu').addEventListener('click', backToMenu);
    document.getElementById('dp-hist').addEventListener('click', showHistory);
    document.getElementById('dp-send').addEventListener('click', send);
  }

  async function send() {
    var mat = document.getElementById('dp-mat').value.trim(), ref = document.getElementById('dp-ref').value;
    var qte = parseInt(document.getElementById('dp-qte').value, 10), date = document.getElementById('dp-date').value;
    if (!mat) return fail('Le matricule du véhicule est obligatoire.');
    if (!ref) return fail('Choisissez la référence du pneu.');
    if (!qte || qte < 1) return fail('Saisissez la quantité de pneus demandée (1, 2, 3...).');
    if (!date) return fail('La date est obligatoire.');
    var btn = document.getElementById('dp-send'); btn.disabled = true; btn.textContent = 'Envoi…';
    var p = pa();
    var all = await loadAll();
    var info = {}; // division : reprise de la fiche du véhicule (aucune modification de demande_travaux_v2.js)
    var v = vehicleInfo(mat);
    var now = Date.now();
    var rec = {
      id: 'dp_' + now, numero: nextNumero(all), nom: USER,
      division: (v && (v.division || v.structure)) || '', matricule: mat, marque: (v && v.marque) || '',
      date: date, km: document.getElementById('dp-km').value || '', reference: ref, quantite: qte,
      motif: document.getElementById('dp-motif').value, observations: document.getElementById('dp-obs').value.trim(),
      statut: 'EN ATTENTE', commentaire: '', ts: new Date(now).toISOString(), _maj: now
    };
    var ok = await pushShared(rec);
    var bd = document.getElementById('dp-bd');
    bd.innerHTML = '<div style="text-align:center;padding:14px 0"><div style="font-size:46px">' + (ok ? '✅' : '⚠️') + '</div>' +
      '<h3 style="margin:8px 0 4px;color:#1e293b">' + (ok ? 'Demande envoyée !' : 'Enregistrée sur cet appareil') + '</h3>' +
      '<div style="font-weight:700;color:#0f766e;font-size:18px">N° ' + esc(rec.numero) + '</div>' +
      (ok ? '<div style="display:inline-block;background:#fef3c7;color:#92400e;border-radius:10px;padding:8px 14px;font-weight:700;font-size:13.5px;margin:8px 0">⏳ En attente de validation</div>' : '') +
      '<p style="color:#64748b;font-size:13px">' + (ok ? 'Elle est enregistrée automatiquement dans la gestion de stock pneu et sera traitée par le validateur. Vous serez averti ici dès la décision.' : 'La synchronisation a échoué : rouvrez « Mes demandes de pneus » avec une connexion pour la republier.') + '</p></div>' +
      '<button class="dp-btn dp-sec" id="dp-print" style="background:#003087;color:#fff">🖨️ Imprimer la demande</button>' +
      '<button class="dp-btn dp-pri" id="dp-new">➕ Nouvelle demande</button>' +
      '<button class="dp-btn dp-sec" id="dp-hist2">📁 Mes demandes de pneus</button>' +
      '<button class="dp-btn dp-sec" id="dp-menu2">🏠 Menu principal</button>';
    beep3(); // 🔔 bip de confirmation d'envoi
    document.getElementById('dp-print').addEventListener('click', function () { printDemande(rec); });
    document.getElementById('dp-new').addEventListener('click', showForm);
    document.getElementById('dp-hist2').addEventListener('click', showHistory);
    document.getElementById('dp-menu2').addEventListener('click', backToMenu);
  }

  function stopHistTimer() { if (histTimer) { clearInterval(histTimer); histTimer = null; } }
  function renderHistory(banner) {
    var bd = document.getElementById('dp-bd');
    bd.innerHTML = (banner ? '<div style="background:#ccfbf1;color:#115e59;border-radius:10px;padding:9px 12px;font-size:13px;font-weight:700;margin-bottom:10px;">' + banner + '</div>' : '') +
      (LIST.length ? LIST.map(function (r) {
        var cls = r.statut === 'VALIDÉE' ? 'dp-ok' : r.statut === 'REJETÉE' ? 'dp-ko' : 'dp-wait';
        var lbl = r.statut === 'VALIDÉE' ? '✅ Validée' : r.statut === 'REJETÉE' ? '❌ Rejetée' : '⏳ En attente de validation';
        return '<div class="dp-card"><div style="display:flex;justify-content:space-between;gap:6px;align-items:center"><strong>' + esc(r.numero) + '</strong>' +
          '<span><span class="dp-st ' + cls + '">' + lbl + '</span> <button data-dpprint="' + esc(r.id) + '" title="Imprimer" style="border:0;background:#003087;color:#fff;border-radius:7px;padding:4px 10px;cursor:pointer;font-size:12px">🖨️</button></span></div>' +
          '<div>' + esc(r.matricule) + ' · ' + esc(r.reference) + ' × ' + (r.quantite || 1) + '</div>' +
          '<div style="color:#64748b">' + fmtDate(r.date) + ' — ' + esc(r.motif || '') + '</div>' +
          (r.commentaire ? '<div style="margin-top:4px;color:#475569">💬 ' + esc(r.commentaire) + '</div>' : '') + '</div>';
      }).join('') : '<p style="text-align:center;color:#94a3b8">Aucune demande de pneus.</p>') +
      '<button class="dp-btn dp-pri" id="dp-new3">➕ Nouvelle demande</button><button class="dp-btn dp-sec" id="dp-menu3">🏠 Menu principal</button>';
    document.getElementById('dp-new3').addEventListener('click', showForm);
    document.getElementById('dp-menu3').addEventListener('click', backToMenu);
    bd.querySelectorAll('[data-dpprint]').forEach(function (b) {
      b.addEventListener('click', function () { printDemande(LIST.find(function (x) { return x.id === b.getAttribute('data-dpprint'); })); });
    });
  }
  async function showHistory() {
    stopHistTimer();
    var bd = document.getElementById('dp-bd');
    bd.innerHTML = '<p style="text-align:center;color:#64748b">Chargement…</p>';
    LIST = (await loadAll()).filter(function (r) { return r.nom === USER; });
    try { localSave(LIST); } catch (e) { }
    histStatus = {}; LIST.forEach(function (r) { histStatus[r.id] = r.statut; });
    renderHistory();
    // surveille la décision du validateur : bip + message dès qu'une demande est validée / rejetée
    histTimer = setInterval(async function () {
      if (!document.getElementById('dp-overlay').classList.contains('active') || !document.getElementById('dp-new3')) { stopHistTimer(); return; }
      var cur = (await loadAll()).filter(function (r) { return r.nom === USER; });
      var msg = '';
      cur.forEach(function (r) {
        if (histStatus[r.id] === 'EN ATTENTE' && r.statut !== 'EN ATTENTE') msg = (r.statut === 'VALIDÉE' ? '✅ Demande ' + r.numero + ' validée' : '❌ Demande ' + r.numero + ' rejetée');
        histStatus[r.id] = r.statut;
      });
      LIST = cur;
      if (msg) { beep3(); renderHistory('🔔 ' + msg); }
    }, 20000);
  }

  function open() {
    var s = getSess();
    if (!s || !s.nom) { alert('Session expirée : reconnectez-vous.'); return; }
    USER = s.nom; build();
    if (typeof window.closeTravauxModal === 'function') window.closeTravauxModal();
    document.getElementById('dp-overlay').classList.add('active');
    showForm();
  }

  // Injecte le bouton dans le menu de la fenêtre « Demande de Travaux »
  function inject() {
    var tries = 0, iv = setInterval(function () {
      tries++;
      var om = document.getElementById('tr2-hub-om-btn') || document.getElementById('tr2-hub-carburant-btn');
      if (om && !document.getElementById('tr2-hub-pneus-btn')) {
        var b = document.createElement('button');
        b.className = 'tr2-btn tr2-btn-primary'; b.id = 'tr2-hub-pneus-btn';
        b.style.cssText = 'margin-top:10px;background:linear-gradient(135deg,#0f766e,#115e59)';
        b.textContent = '🛞 Demande Pneus';
        b.addEventListener('click', open);
        om.parentNode.insertBefore(b, om.nextSibling);
        clearInterval(iv);
      } else if (tries > 80) clearInterval(iv);
    }, 250);
  }

  // ══════════════════════════════════════════════════════════════════
  // BLOC ADDITIF — Demandes de pneus dans la fenêtre du VALIDATEUR
  // (« Validation Demandes Travaux & Suivi Carburant »). Un bloc est inséré
  // entre les statistiques et la liste, sans modifier demande_travaux_v2.js :
  // demandes en attente, bip + bandeau pour les nouvelles, Valider (sortie de
  // stock automatique) / Rejeter, et petit historique.
  // ══════════════════════════════════════════════════════════════════
  var VAL_SESS = 'tr_valid_sess_v2', SEEN_KEY = 'dpv_seen_v1';
  var vLast = 0, vBusy = false, vShowHist = false, vNewBanner = false;

  function validName() {
    try { var s = JSON.parse(sessionStorage.getItem(VAL_SESS) || 'null'); if (s && Date.now() < s.e && s.nom) return s.nom; } catch (e) { }
    var el = document.getElementById('tr2v-user-name');
    return el ? el.textContent.replace(/^[^A-Za-zÀ-ÿ]+/, '').trim() : 'Validateur';
  }
  function seenLoad() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'); } catch (e) { return []; } }
  function seenSave(a) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(a.slice(-300))); } catch (e) { } }
  function beep3() {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var ctx = new C(), t = ctx.currentTime;
      for (var i = 0; i < 3; i++) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, t + i * 0.28); g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.28 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.28 + 0.2);
        o.start(t + i * 0.28); o.stop(t + i * 0.28 + 0.22);
      }
    } catch (e) { }
  }
  function ensureBlock() {
    var main = document.getElementById('tr2v-sc-main');
    if (!main || main.style.display === 'none') return null;
    var b = document.getElementById('dpv-box');
    if (!b) {
      var list = document.getElementById('tr2v-list'); if (!list) return null;
      b = document.createElement('div'); b.id = 'dpv-box'; b.style.marginBottom = '14px';
      list.parentNode.insertBefore(b, list);
      b.addEventListener('click', onBlockClick);
    }
    return b;
  }
  // Le compteur « EN ATTENTE » du validateur inclut aussi les demandes de pneus en attente
  // (le compteur est recréé par demande_travaux_v2.js à chaque actualisation : on le réapplique).
  function syncStats() {
    var all = (pa() && pa().data && pa().data[DATA_KEY]) || [];
    var pend = all.filter(function (d) { return d.statut === 'EN ATTENTE'; }).length;
    var el = document.querySelector('#tr2v-stats .tr2v-stat.pending .n');
    if (el && el.getAttribute('data-dpv') !== String(pend)) {
      var base = el.hasAttribute('data-base') ? parseInt(el.getAttribute('data-base'), 10) : (parseInt(el.textContent, 10) || 0);
      el.setAttribute('data-base', base); el.setAttribute('data-dpv', pend);
      el.textContent = base + pend;
      el.title = pend ? 'dont ' + pend + ' demande(s) de pneus' : '';
    }
    var empty = document.querySelector('#tr2v-list .tr2v-empty');
    if (empty && pend && empty.firstChild && empty.firstChild.nodeType === 3 && /Aucune demande en attente/.test(empty.firstChild.nodeValue))
      empty.firstChild.nodeValue = empty.firstChild.nodeValue.replace('Aucune demande en attente', 'Aucune demande de travaux en attente');
  }
  function renderBlock() {
    var b = ensureBlock(); if (!b) return;
    syncStats();
    var all = (pa() && pa().data && pa().data[DATA_KEY]) || [];
    var wait = all.filter(function (d) { return d.statut === 'EN ATTENTE'; });
    var done = all.filter(function (d) { return d.statut !== 'EN ATTENTE'; }).slice(0, 25);
    if (!wait.length && !done.length) { b.style.display = 'none'; return; }
    b.style.display = '';
    var h = '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
      '<div style="font-weight:800;color:#0f766e;font-size:14px;">🛞 Demandes de pneus — ' + wait.length + ' en attente</div>' +
      '<button class="tr2v-logout" data-dpv="hist" style="background:#F3E8FF;color:#6b21a8">📁 ' + (vShowHist ? 'Masquer' : 'Historique pneus') + '</button></div>';
    if (vNewBanner && wait.length) h += '<div style="background:#ccfbf1;color:#115e59;border-radius:10px;padding:9px 12px;font-size:13px;font-weight:700;margin-bottom:10px;">🔔 Nouvelle demande de pneus reçue</div>';
    h += wait.map(function (d) {
      var st = stockRestant(d.reference), low = st != null && st < (d.quantite || 1);
      return '<div class="tr2v-card" style="border-color:#99f6e4"><div class="tr2v-card-hd"><span class="tr2v-card-num">🛞 ' + esc(d.numero) + '</span><span class="tr2v-card-date">' + fmtDate(d.date) + ' <button data-dpv="print" data-id="' + esc(d.id) + '" title="Imprimer" style="border:0;background:#003087;color:#fff;border-radius:7px;padding:4px 10px;cursor:pointer;font-size:12px">🖨️</button></span></div>' +
        '<div class="tr2v-card-body"><div class="tr2v-card-row">' +
        '<div><div class="tr2v-lbl">Demandeur</div><div class="tr2v-val">' + esc(d.nom) + '</div></div>' +
        '<div><div class="tr2v-lbl">Matricule</div><div class="tr2v-val">' + esc(d.matricule) + '</div></div>' +
        '<div><div class="tr2v-lbl">Référence pneu</div><div class="tr2v-val">' + esc(d.reference) + '</div></div>' +
        '<div><div class="tr2v-lbl">Quantité demandée</div><div class="tr2v-val">' + (d.quantite || 1) + '</div></div>' +
        '<div><div class="tr2v-lbl">Stock restant</div><div class="tr2v-val" style="font-weight:700;color:' + (low ? '#991b1b' : '#065f46') + '">' + (st == null ? '—' : st) + (low ? ' ⚠️ insuffisant' : '') + '</div></div>' +
        '<div><div class="tr2v-lbl">Motif</div><div class="tr2v-val">' + esc(d.motif || '') + '</div></div></div>' +
        (d.observations ? '<div class="tr2v-nat"><div class="l">Observations</div><div class="v">' + esc(d.observations) + '</div></div>' : '') + '</div>' +
        '<div class="tr2v-actions"><button class="tr2v-btn-ok" data-dpv="ok" data-id="' + esc(d.id) + '">✅ Valider (sortie de stock)</button>' +
        '<button class="tr2v-btn-ko" data-dpv="ko" data-id="' + esc(d.id) + '">❌ Rejeter</button></div></div>';
    }).join('');
    if (vShowHist) h += '<div style="background:#f8fafc;border-radius:10px;padding:10px 12px;font-size:12.5px;">' + (done.length ? done.map(function (d) {
      return '<div style="padding:4px 0;border-bottom:1px solid #e2e8f0;"><button data-dpv="print" data-id="' + esc(d.id) + '" title="Imprimer" style="border:0;background:#003087;color:#fff;border-radius:7px;padding:2px 8px;cursor:pointer;font-size:12px;margin-right:4px">🖨️</button>' + (d.statut === 'VALIDÉE' ? '✅' : '❌') + ' <strong>' + esc(d.numero) + '</strong> · ' + esc(d.nom) + ' · ' + esc(d.matricule) + ' · ' + esc(d.reference) + ' × ' + (d.quantite || 1) + (d.commentaire ? ' · 💬 ' + esc(d.commentaire) : '') + '</div>';
    }).join('') : 'Aucune demande traitée.') + '</div>';
    b.innerHTML = h;
  }
  async function refreshValidator(force) {
    if (vBusy) return; var b = ensureBlock(); if (!b) return;
    if (!force && Date.now() - vLast < 25000) return;
    vBusy = true;
    try {
      var all = await loadAll(); vLast = Date.now();
      var seen = seenLoad(), fresh = all.filter(function (d) { return d.statut === 'EN ATTENTE' && seen.indexOf(d.id) === -1; });
      if (fresh.length) { beep3(); vNewBanner = true; seenSave(seen.concat(fresh.map(function (d) { return d.id; }))); }
      else if (!all.some(function (d) { return d.statut === 'EN ATTENTE'; })) vNewBanner = false;
    } catch (e) { }
    vBusy = false; renderBlock();
  }
  async function decide(id, ok) {
    var p = pa(); if (!p || !p.data) return;
    var cloud = await readCloud();
    // le cloud fait foi pour le stock (références / mouvements) afin de ne rien écraser
    if (cloud && cloud.stockPneus) {
      p.data.stockPneus = p.data.stockPneus || {};
      p.data.stockPneus.references = cloud.stockPneus.references || [];
      p.data.stockPneus.mouvements = cloud.stockPneus.mouvements || [];
      if (cloud.stockPneus.gspSeeded) p.data.stockPneus.gspSeeded = true;
    }
    var all = mergeById([cloud && cloud[DATA_KEY], p.data[DATA_KEY], localLoad()]);
    var d = all.find(function (x) { return x.id === id; });
    if (!d || d.statut !== 'EN ATTENTE') { alert('Cette demande a déjà été traitée.'); p.data[DATA_KEY] = all; renderBlock(); return; }
    var nom = validName();
    if (ok) {
      var sp = p.data.stockPneus; if (!sp) { alert('Stock pneus indisponible.'); return; }
      sp.references = sp.references || []; sp.mouvements = sp.mouvements || [];
      var ref = sp.references.find(function (r) { return normRef(r.dimension) === normRef(d.reference); });
      if (!ref) { alert('Référence « ' + d.reference + ' » introuvable dans le stock. Ajoutez-la dans « Gestion de stock pneu » ou rejetez la demande.'); return; }
      var qte = d.quantite || 1, dispo = stockRestant(ref.dimension);
      if (qte > dispo) { alert('Stock insuffisant : ' + dispo + ' disponible(s) pour ' + qte + ' demandé(s).\nFaites d\'abord une entrée de stock ou rejetez la demande.'); return; }
      if (!confirm('Valider la demande ' + d.numero + ' ?\nSortie de ' + qte + ' pneu(x) ' + d.reference + ' pour ' + d.matricule + '.')) return;
      var mvId = 'pn' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      sp.mouvements.push({ id: mvId, date: todayISO(), referenceId: ref.id, type: 'SORTIE', quantite: qte, prixUnitaire: null, fournisseur: null,
        matricule: d.matricule, position: null, km: d.km ? parseFloat(d.km) : null, motif: d.motif || '', residence: '',
        observations: 'Demande ' + d.numero + ' — ' + d.nom + (d.observations ? ' — ' + d.observations : ''), demandeId: d.id, saisiPar: nom, dateSaisie: new Date().toISOString() });
      d.statut = 'VALIDÉE'; d.mouvementId = mvId;
    } else {
      var motif = prompt('Motif du rejet (visible par le demandeur) :', ''); if (motif === null) return;
      d.statut = 'REJETÉE'; d.commentaire = motif.trim();
    }
    d.validateur = nom; d.dateValidation = new Date().toISOString(); d._maj = Date.now();
    p.data[DATA_KEY] = mergeById([all, [d]]); localSave(p.data[DATA_KEY]);
    try { if (typeof p.saveData === 'function') p.saveData(); } catch (e) { }
    vNewBanner = false; renderBlock();
  }
  function onBlockClick(e) {
    var btn = e.target.closest('[data-dpv]'); if (!btn) return;
    var a = btn.getAttribute('data-dpv');
    if (a === 'hist') { vShowHist = !vShowHist; renderBlock(); return; }
    if (a === 'print') { var all = (pa() && pa().data && pa().data[DATA_KEY]) || []; printDemande(all.find(function (x) { return x.id === btn.getAttribute('data-id'); })); return; }
    if (a === 'ok' || a === 'ko') decide(btn.getAttribute('data-id'), a === 'ok');
  }
  // Surveillance : affiche le bloc dès que l'écran validateur est ouvert, actualise toutes les ~25 s
  setInterval(function () { if (ensureBlock()) { syncStats(); if (!document.getElementById('dpv-box').dataset.init) { document.getElementById('dpv-box').dataset.init = '1'; renderBlock(); } refreshValidator(false); } }, 4000);
  // Bouton « 🔄 Actualiser » existant du validateur : actualise aussi les demandes de pneus
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#tr2v-refresh-btn')) setTimeout(function () { refreshValidator(true); }, 400); });


  // ══════════════════════════════════════════════════════════════════
  // BLOC ADDITIF — Demandes de pneus dans l'HISTORIQUE du validateur,
  // en parallèle des demandes de travaux (mêmes cartes, classées par date,
  // filtres Toutes / Validées / Rejetées respectés, compteur mis à jour).
  // ══════════════════════════════════════════════════════════════════
  function parseFr(t) { var m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(t || ''); return m ? m[3] + m[2] + m[1] : ''; }
  function histFilter() { var b = document.querySelector('#tr2v-hist-filter-bar .tr2v-hist-fb.active'); return b ? b.getAttribute('data-hf') : 'TOUS'; }
  function unmergeHist() {
    var list = document.getElementById('tr2v-hist-list'); if (!list) return;
    var old = list.querySelectorAll('.dpv-hc'); if (!old.length) return;
    var cnt = document.getElementById('tr2v-hist-count');
    if (cnt) { var m = /^(\d+)(.*)$/.exec(cnt.textContent.trim()); if (m) cnt.textContent = Math.max(0, parseInt(m[1], 10) - old.length) + m[2]; }
    old.forEach(function (n) { n.remove(); });
  }
  function histCard(d) {
    var ok = d.statut === 'VALIDÉE';
    return '<div class="tr2v-card dpv-hc" style="border-color:#99f6e4"><div class="tr2v-card-hd"><span class="tr2v-card-num">🛞 ' + esc(d.numero) + '</span>' +
      (ok ? '<span class="tr2v-badge-ok">✅ Validée</span>' : '<span class="tr2v-badge-ko">❌ Rejetée</span>') +
      '<span class="tr2v-card-date">' + fmtDate(d.date) + '</span>' +
      '<button data-dpv-hprint="' + esc(d.id) + '" style="background:#003087;color:#fff;border:none;border-radius:7px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;">🖨️ Imprimer</button></div>' +
      '<div class="tr2v-card-body"><div class="tr2v-card-row">' +
      '<div><div class="tr2v-lbl">Demandeur</div><div class="tr2v-val">' + esc(civilite(d.nom)) + '</div></div>' +
      '<div><div class="tr2v-lbl">Division</div><div class="tr2v-val">' + esc(d.division || '—') + '</div></div></div>' +
      '<div class="tr2v-card-row"><div><div class="tr2v-lbl">Matricule</div><div class="tr2v-val">' + esc(d.matricule || '—') + '</div></div>' +
      '<div><div class="tr2v-lbl">Marque / Km</div><div class="tr2v-val">' + esc(d.marque || '—') + (d.km ? ' — ' + esc(d.km) + ' km' : '') + '</div></div></div>' +
      '<div class="tr2v-nat"><div class="l">Demande de pneus</div><div class="v">Référence ' + esc(d.reference) + ' × ' + (d.quantite || 1) + ' — ' + esc(d.motif || '') + (d.observations ? ' — ' + esc(d.observations) : '') + '</div></div></div>' +
      '<div class="tr2v-treated">' + (d.commentaire ? '💬 ' + esc(d.commentaire) : (ok ? '✅ Demande validée — sortie de stock enregistrée' : '❌ Demande rejetée')) +
      (d.dateValidation ? ' — le ' + fmtDate(String(d.dateValidation).slice(0, 10)) : '') + (d.validateur ? ' par <strong>' + esc(civilite(d.validateur)) + '</strong>' : '') + '</div></div>';
  }
  function mergeHist() {
    var scr = document.getElementById('tr2v-sc-historique'), list = document.getElementById('tr2v-hist-list');
    if (!scr || !list || scr.style.display === 'none' || list.querySelector('.dpv-hc')) return;
    var flt = histFilter(), all = ((pa() && pa().data && pa().data[DATA_KEY]) || []).filter(function (d) {
      return decided(d) && (flt === 'TOUS' || d.statut === flt);
    }).sort(function (a, b) { return (a.dateValidation || a.ts) < (b.dateValidation || b.ts) ? 1 : -1; });
    if (!all.length) return;
    var empty = list.querySelector('.tr2v-empty'); if (empty) empty.remove();
    all.forEach(function (d) {
      var tmp = document.createElement('div'); tmp.innerHTML = histCard(d); var el = tmp.firstChild, key = String(d.date || '').replace(/-/g, '');
      var ref = Array.prototype.find.call(list.querySelectorAll('.tr2v-card:not(.dpv-hc)'), function (c) {
        var dd = c.querySelector('.tr2v-card-date'); return parseFr(dd && dd.textContent) < key;
      });
      if (ref) list.insertBefore(el, ref); else list.appendChild(el);
    });
    var cnt = document.getElementById('tr2v-hist-count');
    if (cnt) { var m = /^(\d+)(.*)$/.exec(cnt.textContent.trim()); cnt.textContent = ((m ? parseInt(m[1], 10) : 0) + all.length) + (m ? m[2] : ' demande(s) traitée(s)'); }
  }
  // Après chaque (re)rendu de l'historique par la demande de travaux, on fusionne les pneus
  setInterval(function () {
    var list = document.getElementById('tr2v-hist-list');
    if (list && !list.getAttribute('data-dpv-obs')) {
      list.setAttribute('data-dpv-obs', '1');
      new MutationObserver(function () { setTimeout(mergeHist, 0); }).observe(list, { childList: true });
      list.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-dpv-hprint]'); if (!b) return;
        var all = (pa() && pa().data && pa().data[DATA_KEY]) || [];
        printDemande(all.find(function (x) { return x.id === b.getAttribute('data-dpv-hprint'); }));
      });
    }
    mergeHist();
  }, 1500);
  // À l'ouverture de l'historique : relire le cloud pour être à jour, puis refusionner
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#tr2v-historique-btn')) setTimeout(async function () { try { await loadAll(); } catch (x) { } unmergeHist(); mergeHist(); }, 600);
  });


  // ══════════════════════════════════════════════════════════════════
  // BLOC ADDITIF — Demandes de pneus dans « 📋 Mes Demandes » du DEMANDEUR,
  // en parallèle de ses demandes de travaux (cartes classées par date,
  // bouton 🖨️, statut, bip + bandeau quand le validateur décide).
  // ══════════════════════════════════════════════════════════════════
  var nStatus = {}, nBanner = '', nLast = 0, nBusy = false;
  function notifUser() {
    var el = document.getElementById('tr2-notif-user');
    var n = el ? el.textContent.replace(/^[^A-Za-zÀ-ÿ]+/, '').trim() : '';
    if (n) return n; var s = getSess(); return s ? s.nom : '';
  }
  function notifVisible() { var sc = document.getElementById('tr2-sc-notif'); return !!sc && sc.style.display !== 'none'; }
  function unmergeNotif() { var l = document.getElementById('tr2-notif-list'); if (l) l.querySelectorAll('.dpn-c,.dpn-b').forEach(function (n) { n.remove(); }); }
  function notifCard(d) {
    var ok = d.statut === 'VALIDÉE', ko = d.statut === 'REJETÉE';
    var bg = ok ? '#D1FAE5' : ko ? '#FEE2E2' : '#FEF3E2', color = ok ? '#065f46' : ko ? '#991b1b' : '#92400e';
    var icon = ok ? '✅' : ko ? '❌' : '⏳', label = ok ? 'Validée' : ko ? 'Rejetée' : 'En attente de validation';
    var extra = '';
    if ((ok || ko) && d.validateur) extra += '<div style="font-size:11px;color:#64748b;margin-top:3px">Par : ' + esc(civilite(d.validateur)) + (d.dateValidation ? ' — ' + fmtDate(String(d.dateValidation).slice(0, 10)) : '') + '</div>';
    if (ko && d.commentaire) extra += '<div style="font-size:12px;color:#991b1b;margin-top:4px;background:#FEE2E2;padding:6px 10px;border-radius:7px">💬 ' + esc(d.commentaire) + '</div>';
    return '<div class="dpn-c" data-dpn-date="' + esc(String(d.date || '').replace(/-/g, '')) + '" style="border:1.5px solid ' + color + '33;border-radius:11px;padding:12px 14px;margin-bottom:10px;background:' + bg + '22">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;gap:6px"><span style="font-weight:800;font-size:14px;color:#1A1A2E">🛞 ' + esc(d.numero || '—') + '</span>' +
      '<span style="background:' + bg + ';color:' + color + ';border-radius:20px;padding:3px 10px;font-size:11px;font-weight:700">' + icon + ' ' + label + '</span>' +
      '<button data-dpn-print="' + esc(d.id) + '" style="background:#003087;color:#fff;border:none;border-radius:7px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;">🖨️</button></div>' +
      '<div style="font-size:12px;color:#64748b;margin-bottom:4px">' + fmtDate(d.date) + ' — ' + esc(d.matricule || '') + ' ' + esc(d.marque || '') + '</div>' +
      '<div style="font-size:13px;color:#374151;line-height:1.4">Demande de pneus : ' + esc(d.reference) + ' × ' + (d.quantite || 1) + ' — ' + esc(d.motif || '') + '</div>' + extra + '</div>';
  }
  function mergeNotif() {
    var list = document.getElementById('tr2-notif-list');
    if (!list || !notifVisible() || list.querySelector('.dpn-c')) return;
    var nom = notifUser(); if (!nom) return;
    var mine = ((pa() && pa().data && pa().data[DATA_KEY]) || []).filter(function (d) { return d.nom === nom; })
      .sort(function (a, b) { return (a.date < b.date ? 1 : a.date > b.date ? -1 : (a.ts < b.ts ? 1 : -1)); });
    if (!mine.length) return;
    var emp = list.querySelector(':scope > p'); if (emp && /Aucune demande/.test(emp.textContent)) emp.remove();
    mine.forEach(function (d) {
      var tmp = document.createElement('div'); tmp.innerHTML = notifCard(d); var el = tmp.firstChild, key = String(d.date || '').replace(/-/g, '');
      var ref = Array.prototype.find.call(list.querySelectorAll('[data-notif-id]'), function (c) { return parseFr(c.textContent) < key; });
      if (ref) list.insertBefore(el, ref); else list.appendChild(el);
    });
    if (nBanner) { var b = document.createElement('div'); b.className = 'dpn-b'; b.style.cssText = 'background:#ccfbf1;color:#115e59;border-radius:10px;padding:9px 12px;font-size:13px;font-weight:700;margin-bottom:10px;'; b.textContent = nBanner; list.insertBefore(b, list.firstChild); }
  }
  async function refreshNotif(force) {
    if (nBusy || !notifVisible()) return;
    if (!force && Date.now() - nLast < 20000) return;
    nBusy = true;
    try {
      var nom = notifUser(), all = (await loadAll()).filter(function (d) { return d.nom === nom; }); nLast = Date.now();
      var msg = '';
      all.forEach(function (d) { if (nStatus[d.id] === 'EN ATTENTE' && d.statut !== 'EN ATTENTE') msg = (d.statut === 'VALIDÉE' ? '🔔 Demande de pneus ' + d.numero + ' validée' : '🔔 Demande de pneus ' + d.numero + ' rejetée'); nStatus[d.id] = d.statut; });
      if (msg) { beep3(); nBanner = msg; }
      unmergeNotif(); mergeNotif();
    } catch (e) { }
    nBusy = false;
  }
  setInterval(function () {
    var list = document.getElementById('tr2-notif-list');
    if (list && !list.getAttribute('data-dpn-obs')) {
      list.setAttribute('data-dpn-obs', '1');
      new MutationObserver(function () { setTimeout(function () { mergeNotif(); refreshNotif(false); }, 0); }).observe(list, { childList: true });
      list.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-dpn-print]'); if (!b) return;
        e.stopPropagation();
        var all = (pa() && pa().data && pa().data[DATA_KEY]) || [];
        printDemande(all.find(function (x) { return x.id === b.getAttribute('data-dpn-print'); }));
      }, true);
    }
    if (notifVisible()) { mergeNotif(); refreshNotif(false); } else { nBanner = ''; }
  }, 2000);
  // Bouton « 🔄 Actualiser » de Mes Demandes : relit aussi les demandes de pneus
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#tr2-notif-refresh-btn')) setTimeout(function () { refreshNotif(true); }, 500);
  });

  window.DemandePneus = { open: open };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();
})();
