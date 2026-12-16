/* ============================================================
   DEMANDE DE COMPLÉMENT CARBURANT — carte de la page d'accueil (index.html)
   Remplace la carte « Groupe Électrogène » : même emplacement (.role-buttons).
   - Accès : mêmes mots de passe que le demandeur de travaux (AJ-2026, KM-2026…),
     contrôlés par demande_travaux_v2.js via window.TravauxAuth.
     Les mots de passe « Groupe Électrogène » ne sont plus utilisés ici.
   - Formulaire et formules : feuille « Demande recharge » du classeur
     Demande__Complement__Recharge_Carburant.xlsx
       · Structure / Nom / Matricule utilisateur : feuille Parc_Auto
       · Nature, prix du litre, seuil : feuille Base_Vehicules + tableau des prix
       · Index et réservoir début du mois : FIN du dernier mois du suivi carburant
       · Saisie manuelle (colonne D) prioritaire sur les valeurs automatiques
   - Données : demande_complement_data.js (window.DC_BASE)
   - Demandes enregistrées : données partagées de l'application (parcAuto.data.demandesComplement, fusion par identifiant) + copie locale (dc_demandes_v1).
   - Historique et export de l'historique : réservés à Zied Ouledabdallah (ZO-2026) et Mongia El Mekki (MM-2026).
   - Export Excel : feuille « Demande recharge » (ExcelJS chargé à la demande).
   ============================================================ */
(function () {
  'use strict';
  if (window.DemandeComplement) return;

  var SESS_KEY = 'dc_sess_v1', SESS_TTL = 8 * 3600 * 1000, HIST_KEY = 'dc_demandes_v1';
  var DT_SESS_KEY = 'tr_sess_v2'; /* session « demandeur de travaux » (lecture seule) */
  var MOIS = ['JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DÉCEMBRE'];
  var B = function () { return window.DC_BASE || { prices: {}, veh: [] }; };
  var DATA_KEY = 'demandesComplement';
  /* seuls ces deux demandeurs (ZO-2026, MM-2026) voient et exportent l'historique */
  var HIST_USERS = ['Zied Ouledabdallah', 'Mongia El Mekki'];
  var USER = null, F = null;

  /* ---------- utilitaires ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function toNum(s) { s = String(s == null ? '' : s).replace(/[\s\u00a0]/g, '').replace(',', '.'); return s === '' || isNaN(Number(s)) ? '' : Number(s); }
  function fmt(n, d) { return isNum(n) ? n.toLocaleString('fr-FR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }) : ''; }
  function trim(s) { return String(s == null ? '' : s).trim(); }
  function findVeh(mat) {
    mat = trim(mat); if (!mat) return null;
    var l = B().veh;
    for (var i = 0; i < l.length; i++) if (l[i].m === mat) return l[i];
    return null;
  }

  /* ---------- matricule de l'utilisateur (agent) : fiche véhicule de l'application, sinon table de secours ---------- */
  var AGENT_FALLBACK = {"17-351511": "75970", "17-351512": "76004", "17-356835": "72858", "17-356842": "71620", "17-357074": "72726", "17-357075": "71393", "17-357076": "59095", "17-357077": "72184", "17-357078": "72386", "17-357079": "60057", "17-357143": "70983", "17-357145": "70756", "17-357146": "70876", "17-354453": "70378", "17-354454": "71339", "17-354455": "72858", "17-354456": "75487", "17-351899": "70540", "17-355555": "73388", "17-355556": "72309", "17-355557": "74712", "17-355558": "72721", "17-355695": "70871", "17-355696": "71685", "17-370279": "6674"};
  function agentMat(mat) {
    mat = trim(mat); if (!mat) return '';
    try {
      var vs = (window.parcAuto && window.parcAuto.data && window.parcAuto.data.vehicles) || [];
      var n = function (x) { return String(x || '').trim().toUpperCase().replace(/[\s\-]/g, ''); }, m = n(mat);
      for (var i = 0; i < vs.length; i++) if (n(vs[i].matricule) === m && trim(vs[i].matriculeAgent) !== '') return trim(vs[i].matriculeAgent);
    } catch (e) { }
    return AGENT_FALLBACK[mat] || '';
  }

  /* ---------- 3 couleurs du taux (même règle que le Suivi Carburant) : vert conforme, orange à surveiller, rouge dépassement ---------- */
  function statut(taux, seuil) {
    if (!isNum(taux) || !isNum(seuil)) return '';
    var r = function (x) { return Math.round(x * 100 + 1e-9) / 100; }, t = r(taux);
    if (t >= r(seuil - 0.5) && t <= r(seuil + 0.5)) return 'ok';
    if (t >= r(seuil - 0.8) && t < r(seuil - 0.5)) return 'warn';
    return 'bad';
  }
  var TCOL = { ok: { f: 'FF006100', b: 'FFC6EFCE', h: '#15803d', bg: '#dcfce7' }, warn: { f: 'FF9C5700', b: 'FFFFEB9C', h: '#b45309', bg: '#ffedd5' }, bad: { f: 'FF9C0006', b: 'FFFFC7CE', h: '#b91c1c', bg: '#fee2e2' } };
  function statutOf(r) { return r.taux === 'Erreur' ? 'bad' : statut(r.taux, r.seuil); }
  function paintTaux(cell, r) {
    var st = statutOf(r); if (!st) return;
    cell.font = { bold: true, color: { argb: TCOL[st].f } }; cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TCOL[st].b } };
  }

  /* ---------- formules de la feuille « Demande recharge » ---------- */
  function calc(f) {
    var mat = trim(f.mat), v = findVeh(mat), man = f.man || {}, o = {};
    /* B6 Structure */
    o.struct = trim(man.struct) !== '' ? trim(man.struct) : (!mat ? '' : (v && v.struct != null ? v.struct : 'Matricule introuvable'));
    /* B7 Nom et prénom */
    o.nom = trim(man.nom) !== '' ? trim(man.nom) : (!mat ? '' : (v && v.nom ? v.nom : ''));
    /* B8 Matricule de l'utilisateur */
    o.cin = trim(man.cin) !== '' ? trim(man.cin) : (!mat ? '' : (v && v.cin ? v.cin : agentMat(mat)));
    /* B9 / B10 Index et réservoir début : saisie manuelle numérique, sinon FIN du dernier mois du suivi */
    o.idxDeb = isNum(man.idx) ? man.idx : (!mat ? '' : (v && isNum(v.idx) ? v.idx : ''));
    o.resDeb = isNum(man.res) ? man.res : (!mat ? '' : (v && isNum(v.res) ? v.res : ''));
    o.src = v && v.src ? v.src : '';
    /* B15 Nature du carburant (repli : choix manuel si le matricule n'est pas dans Base_Vehicules) */
    o.nature = !mat ? '' : (v && v.nat ? v.nat : (man.nat && B().prices[man.nat] != null ? man.nat : 'Matricule introuvable'));
    /* B16 Prix du litre */
    o.prix = (o.nature === '' || o.nature === 'Matricule introuvable' || B().prices[o.nature] == null) ? '' : B().prices[o.nature];
    /* B17 Distance */
    o.dist = (isNum(o.idxDeb) && isNum(f.idxAct)) ? f.idxAct - o.idxDeb : '';
    /* B18 Quantité consommée */
    o.qty = (isNum(f.montant) && isNum(o.prix) && isNum(o.resDeb) && isNum(f.resAct) && o.prix !== 0)
      ? (f.montant - (isNum(f.reste) ? f.reste : 0)) / o.prix + o.resDeb - f.resAct : '';
    /* B19 Taux de consommation */
    o.taux = (o.dist === '' || !isNum(o.qty)) ? '' : ((o.dist <= 0 || o.qty < 0) ? 'Erreur' : o.qty / o.dist * 100);
    /* B20 Seuil */
    o.seuil = (v && isNum(v.seuil)) ? v.seuil : '';
    o.over = isNum(o.taux) && isNum(o.seuil) && o.taux > o.seuil;
    o.statut = o.taux === 'Erreur' ? 'bad' : statut(o.taux, o.seuil);
    o.found = !!v;
    return o;
  }

  /* ---------- session ---------- */
  function getSess() {
    try { var s = JSON.parse(sessionStorage.getItem(SESS_KEY) || 'null'); if (s && Date.now() < s.e) return s; } catch (e) { }
    try { var d = JSON.parse(sessionStorage.getItem(DT_SESS_KEY) || 'null'); if (d && d.nom && Date.now() < d.e) return { nom: d.nom }; } catch (e) { }
    return null;
  }
  function setSess(nom) { try { sessionStorage.setItem(SESS_KEY, JSON.stringify({ e: Date.now() + SESS_TTL, nom: nom })); } catch (e) { } }
  function delSess() { try { sessionStorage.removeItem(SESS_KEY); } catch (e) { } }
  function resolvePwd(pwd) {
    if (window.TravauxAuth && typeof window.TravauxAuth.resolve === 'function') return window.TravauxAuth.resolve(pwd);
    return undefined; /* demande_travaux_v2.js non à jour */
  }
  /* véhicules exclus des demandes de complément (demande du 16/12/2026) */
  var EXCLUDED = ['17-355881', '17-349935', '17-356842'];
  function allowedVehicles() {
    /* même répartition utilisateur → véhicules que la Demande de Travaux (TRAVAUX_USER_VEHICLES) */
    var list = (window.TravauxAuth && window.TravauxAuth.vehiclesFor) ? window.TravauxAuth.vehiclesFor(USER) : null;
    var all = B().veh.map(function (v) { return v.m; });
    var base = list ? list.filter(function (m) { return trim(m) !== ''; }) : all;
    return base.filter(function (m) { return EXCLUDED.indexOf(trim(m)) < 0; });
  }

  /* ---------- historique (appareil) ---------- */
  function histLoad() { try { var h = JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); return Array.isArray(h) ? h : []; } catch (e) { return []; } }
  function histSave(h) { try { localStorage.setItem(HIST_KEY, JSON.stringify(h)); return true; } catch (e) { return false; } }

  /* ---------- styles ---------- */
  function injectStyles() {
    if (document.getElementById('dc-styles')) return;
    var s = document.createElement('style'); s.id = 'dc-styles';
    s.textContent =
      '.dc-btn .role-btn-icon{background:linear-gradient(135deg,rgba(245,158,11,.16),rgba(217,119,6,.10))}' +
      '.dc-btn:hover{border-color:rgba(245,158,11,.4) !important;box-shadow:-4px 0 0 0 #f59e0b,0 4px 16px rgba(0,0,0,.06) !important}' +
      '.dc-btn:hover .role-arrow{color:#f59e0b !important}' +
      '#dc-overlay{position:fixed;inset:0;background:rgba(15,23,42,.6);display:none;align-items:center;justify-content:center;z-index:9998;padding:14px}' +
      '#dc-overlay.open{display:flex}' +
      '#dc-modal{background:#fff;border-radius:16px;width:min(980px,98vw);max-height:95vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.35);font-family:inherit}' +
      '#dc-modal .dc-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:16px 20px;background:linear-gradient(135deg,#1e3a5f,#2f5496);color:#fff}' +
      '#dc-modal .dc-hd h2{margin:0;font-size:17px}#dc-modal .dc-hd p{margin:3px 0 0;font-size:12.5px;opacity:.8}' +
      '#dc-modal .dc-x{background:rgba(255,255,255,.15);border:0;color:#fff;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:15px}' +
      '#dc-modal .dc-bd{padding:18px 20px;overflow:auto}' +
      '#dc-modal .dc-input,#dc-modal .dc-sel,#dc-modal .dc-ta{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #cbd5e1;border-radius:9px;font-size:14px;font-family:inherit;background:#fff;color:#0f172a}' +
      '#dc-modal .dc-ta{min-height:66px;resize:vertical}' +
      '#dc-modal .dc-input:focus,#dc-modal .dc-sel:focus,#dc-modal .dc-ta:focus{outline:2px solid #93b4e6;border-color:#2f5496}' +
      '#dc-modal .dc-input.bad{border-color:#ef4444;background:#fef2f2}' +
      '#dc-modal .dc-err{display:none;background:#fee2e2;color:#991b1b;border-radius:8px;padding:9px 12px;font-size:13px;margin-bottom:10px}' +
      '#dc-modal .dc-err.show{display:block}' +
      '#dc-modal .dc-btn2{border:0;border-radius:9px;padding:10px 16px;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit}' +
      '#dc-modal .dc-prim{background:#1e3a5f;color:#fff}#dc-modal .dc-sec{background:#e2e8f0;color:#1e293b}#dc-modal .dc-ok{background:#16a34a;color:#fff}' +
      '#dc-modal table.dc-t{width:100%;border-collapse:collapse;font-size:13.5px}' +
      '#dc-modal table.dc-t th{background:#2f5496;color:#fff;padding:9px 10px;text-align:left;font-size:12.5px}' +
      '#dc-modal table.dc-t td{border:1px solid #e2e8f0;padding:6px 8px;vertical-align:middle}' +
      '#dc-modal table.dc-t td.lab{background:#f8fafc;font-weight:600;color:#334155;width:34%}' +
      '#dc-modal table.dc-t td.calc{background:#f1f5f9;color:#0f172a;font-weight:700}' +
      '#dc-modal table.dc-t td.calc.red,#dc-modal table.dc-t td.calc.tx-bad{background:#fee2e2;color:#b91c1c}#dc-modal table.dc-t td.calc.tx-ok{background:#dcfce7;color:#15803d}#dc-modal table.dc-t td.calc.tx-warn{background:#ffedd5;color:#b45309}#dc-modal .dc-edit-banner{background:#fff7ed;border:1px solid #fdba74;color:#9a3412;border-radius:10px;padding:9px 12px;margin-bottom:10px;font-size:13px;font-weight:600}' +
      '#dc-modal .dc-note{font-size:12px;color:#64748b;margin-top:8px;line-height:1.45}' +
      '#dc-modal .dc-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px}' +
      '#dc-modal .dc-top{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:12px}' +
      '#dc-modal .dc-req{color:#dc2626;font-weight:700}' +
      '@media(max-width:640px){#dc-modal table.dc-t td.man{display:block;border:0;padding:0 8px 8px}#dc-modal table.dc-t td.lab{width:auto}}';
    document.head.appendChild(s);
  }

  /* ---------- carte d'accueil ---------- */
  function injectCard() {
    if (document.getElementById('dc-role-btn')) return;
    var container = document.querySelector('.role-buttons');
    var btn = document.createElement('button');
    btn.id = 'dc-role-btn'; btn.className = 'role-btn dc-btn';
    btn.innerHTML = '<div class="role-btn-icon">⛽</div><div class="role-btn-text">' +
      '<span class="role-title">Demande Complément</span>' +
      '<span class="role-desc">Recharge complémentaire carburant — accès demandeur</span></div>' +
      '<span class="role-arrow">›</span>';
    btn.addEventListener('click', openModal);
    if (container) container.appendChild(btn);
    else { btn.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:9997;width:auto'; document.body.appendChild(btn); }
  }

  /* ---------- fenêtre ---------- */
  function buildModal() {
    if (document.getElementById('dc-overlay')) return;
    var ov = document.createElement('div'); ov.id = 'dc-overlay';
    ov.innerHTML = '<div id="dc-modal" role="dialog" aria-modal="true" aria-label="Demande de recharge complémentaire de carburant">' +
      '<div class="dc-hd"><div><h2>⛽ Demande de recharge complémentaire de carburant</h2><p>Parc Auto DRT Sfax — accès demandeur</p></div><button class="dc-x" id="dc-close" aria-label="Fermer">✕</button></div>' +
      '<div class="dc-bd" id="dc-body"></div></div>';
    document.body.appendChild(ov);
    document.getElementById('dc-close').addEventListener('click', closeModal);
    ov.addEventListener('click', function (e) { if (e.target === ov) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }
  function openModal() {
    injectStyles(); buildModal();
    document.getElementById('dc-overlay').className = 'open';
    var s = getSess();
    if (s && s.nom) { USER = s.nom; showForm(); } else showLogin();
  }
  function closeModal() { var o = document.getElementById('dc-overlay'); if (o) o.className = ''; }
  function body() { return document.getElementById('dc-body'); }

  function showLogin() {
    body().innerHTML =
      '<p style="color:#64748b;font-size:13.5px;margin:0 0 14px">Entrez votre mot de passe de demandeur (le même que pour la Demande de Travaux) pour saisir une demande de recharge complémentaire de carburant.</p>' +
      '<div class="dc-err" id="dc-login-err"></div>' +
      '<input type="password" id="dc-pwd" class="dc-input" placeholder="Mot de passe" autocomplete="current-password" style="margin-bottom:12px">' +
      '<button class="dc-btn2 dc-prim" id="dc-login-btn" style="width:100%">Se connecter</button>';
    function go() {
      var pwd = trim(document.getElementById('dc-pwd').value), err = document.getElementById('dc-login-err');
      var nom = resolvePwd(pwd);
      if (nom === undefined) { err.textContent = 'Module d’authentification indisponible : mettre à jour demande_travaux_v2.js.'; err.className = 'dc-err show'; return; }
      if (nom) { USER = nom; setSess(nom); showForm(); }
      else { err.textContent = 'Mot de passe incorrect. Veuillez réessayer.'; err.className = 'dc-err show'; document.getElementById('dc-pwd').value = ''; }
    }
    document.getElementById('dc-login-btn').addEventListener('click', go);
    document.getElementById('dc-pwd').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    setTimeout(function () { var p = document.getElementById('dc-pwd'); if (p) p.focus(); }, 50);
  }

  function newForm() {
    var d = new Date();
    return { mois: MOIS[d.getMonth()] + ' ' + d.getFullYear(), mat: '', man: { struct: '', nom: '', cin: '', idx: '', res: '', nat: '' },
      idxAct: '', resAct: '', montant: '', reste: '', missions: '', programme: '', demande: '' };
  }

  function monthOptions(cur) {
    var d = new Date(), y = d.getFullYear(), h = '', seen = {};
    [y - 1, y, y + 1].forEach(function (yy) { MOIS.forEach(function (m) { var k = m + ' ' + yy; seen[k] = 1; h += '<option' + (k === cur ? ' selected' : '') + '>' + k + '</option>'; }); });
    if (!seen[cur]) h = '<option selected>' + esc(cur) + '</option>' + h;
    return h;
  }
  function vehOptions(cur) {
    var h = '<option value="">— Choisir le véhicule —</option>';
    var al = allowedVehicles(); if (cur && al.indexOf(cur) < 0) al = al.concat([cur]);
    al.forEach(function (m) {
      var v = findVeh(m), lab = m + (v ? ' — ' + (v.marque || '') + (v.nom ? ' — ' + v.nom : '') : '');
      h += '<option value="' + esc(m) + '"' + (m === cur ? ' selected' : '') + '>' + esc(lab) + '</option>';
    });
    return h;
  }

  function showForm() {
    F = F || newForm();
    if (!F.editId && !allowedVehicles().length) {
      body().innerHTML = '<div class="dc-top"><div style="font-size:13.5px;color:#334155">👤 <b>' + esc(USER) + '</b></div><button class="dc-btn2 dc-sec" id="dc-logout">Se déconnecter</button></div>' +
        '<div class="dc-note" style="font-size:14px">Aucun véhicule de votre répartition n’est concerné par les demandes de complément de carburant.</div>';
      el('dc-logout').addEventListener('click', function () { delSess(); USER = null; F = null; showLogin(); });
      return;
    }
    var rows = function (lab, mid, man, id) { return '<tr><td class="lab">' + lab + '</td><td>' + mid + '</td><td class="man">' + (man || '') + '</td></tr>'; };
    var inp = function (id, type, ph, extra) { return '<input id="' + id + '" class="dc-input" type="' + type + '" ' + (type === 'number' ? 'inputmode="decimal" step="any" min="0" ' : '') + 'placeholder="' + (ph || '') + '" ' + (extra || '') + '>'; };
    body().innerHTML =
      '<div class="dc-top"><div style="font-size:13.5px;color:#334155">👤 <b>' + esc(USER) + '</b></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="dc-btn2 dc-sec" id="dc-mine-btn">✏️ Mes demandes / Modifier</button>' + (canHistory() ? '<button class="dc-btn2 dc-sec" id="dc-hist-btn">📋 Historique des demandes</button>' : '') + '<button class="dc-btn2 dc-sec" id="dc-logout">Se déconnecter</button></div></div>' +
      (F.editId ? '<div class="dc-edit-banner">✏️ Modification de la demande du ' + esc(String(F.editTs || '').slice(0, 10)) + ' — véhicule ' + esc(F.mat) + '. Corrigez les valeurs puis enregistrez.</div>' : '') +
      '<div class="dc-err" id="dc-err"></div>' +
      '<table class="dc-t"><thead><tr><th>Rubrique</th><th>Demande</th><th>Saisie manuelle (facultatif)</th></tr></thead><tbody>' +
      rows('Mois', '<select id="dc-mois" class="dc-sel">' + monthOptions(F.mois) + '</select>') +
      rows('Véhicule <span class="dc-req">*</span>', '<select id="dc-mat" class="dc-sel">' + vehOptions(F.mat) + '</select>') +
      rows('Structure', '<div class="calc-cell" id="dc-c-struct"></div>', inp('dc-m-struct', 'text', 'Remplace la valeur automatique')) +
      rows('Nom et Prénom de l’utilisateur', '<div id="dc-c-nom"></div>', inp('dc-m-nom', 'text', 'Remplace la valeur automatique')) +
      rows('Matricule de l’utilisateur', '<div id="dc-c-cin"></div>', inp('dc-m-cin', 'text', 'Remplace la valeur automatique')) +
      rows('Index début du mois', '<div id="dc-c-idx"></div>', inp('dc-m-idx', 'number', 'Saisir si différent')) +
      rows('Réservoir début du mois (L)', '<div id="dc-c-res"></div>', inp('dc-m-res', 'number', 'Saisir si différent')) +
      rows('Index actuel <span class="dc-req">*</span>', inp('dc-idxAct', 'number', 'km au compteur')) +
      rows('Réservoir actuel (L) <span class="dc-req">*</span>', inp('dc-resAct', 'number', 'litres dans le réservoir')) +
      rows('Montant consommé mois actuel (DT) <span class="dc-req">*</span>', inp('dc-montant', 'number', 'DT')) +
      rows('Reste dans la carte (DT) <span class="dc-req">*</span>', inp('dc-reste', 'number', 'DT')) +
      rows('Nature du carburant', '<div id="dc-c-nat"></div>', '<select id="dc-m-nat" class="dc-sel" style="display:none"><option value="">— Choisir —</option>' +
        Object.keys(B().prices).map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '</select>') +
      rows('Prix du litre (DT)', '<div id="dc-c-prix"></div>') +
      rows('Distance parcourue (km)', '<div id="dc-c-dist"></div>') +
      rows('Quantité consommée (litres)', '<div id="dc-c-qty"></div>') +
      rows('Taux de consommation (L/100 km)', '<div id="dc-c-taux"></div>') +
      rows('Seuil (L/100 km)', '<div id="dc-c-seuil"></div>') +
      rows('Missions accomplies justifiant l’épuisement du plafond <span class="dc-req">*</span>', '<textarea id="dc-missions" class="dc-ta"></textarea>') +
      rows('Programme des missions nécessitant la recharge complémentaire <span class="dc-req">*</span>', '<textarea id="dc-programme" class="dc-ta"></textarea>') +
      rows('Montant de recharge demandé (DT) <span class="dc-req">*</span>', inp('dc-demande', 'number', 'DT')) +
      '</tbody></table>' +
      '<div class="dc-note" id="dc-src-note"></div>' +
      '<div class="dc-note">Nature du carburant, prix du litre et seuil sont renseignés automatiquement à partir du véhicule. Taux de consommation : vert = conforme (seuil ±0,5), orange = à surveiller (de seuil −0,8 à −0,5), rouge = dépassement. Les champs marqués <span class="dc-req">*</span> sont obligatoires.</div>' +
      '<div class="dc-bar"><button class="dc-btn2 dc-ok" id="dc-save">' + (F.editId ? '💾 Enregistrer la modification et exporter' : '💾 Enregistrer et exporter en Excel') + '</button><button class="dc-btn2 dc-sec" id="dc-reset">' + (F.editId ? '✖ Annuler la modification' : '🆕 Nouvelle demande') + '</button><span id="dc-flag" style="font-size:13px;color:#16a34a;font-weight:600"></span></div>';
    bind(); fill(); update();
  }

  function el(id) { return document.getElementById(id); }
  function setVal(id, v) { var e = el(id); if (e) e.value = (v === '' || v == null) ? '' : v; }
  function fill() {
    setVal('dc-m-struct', F.man.struct); setVal('dc-m-nom', F.man.nom); setVal('dc-m-cin', F.man.cin); setVal('dc-m-idx', F.man.idx); setVal('dc-m-res', F.man.res); setVal('dc-m-nat', F.man.nat);
    setVal('dc-idxAct', F.idxAct); setVal('dc-resAct', F.resAct); setVal('dc-montant', F.montant); setVal('dc-reste', F.reste);
    setVal('dc-missions', F.missions); setVal('dc-programme', F.programme); setVal('dc-demande', F.demande);
  }
  function bind() {
    function on(id, ev, fn) { var e = el(id); if (e) e.addEventListener(ev, fn); }
    on('dc-mois', 'change', function () { F.mois = this.value; });
    on('dc-mat', 'change', function () { F.mat = this.value; F.man = { struct: '', nom: '', cin: '', idx: '', res: '', nat: '' }; fill(); update(); });
    ['struct', 'nom', 'cin', 'nat'].forEach(function (k) { on('dc-m-' + k, 'input', function () { F.man[k] = this.value; update(); }); on('dc-m-' + k, 'change', function () { F.man[k] = this.value; update(); }); });
    ['idx', 'res'].forEach(function (k) { on('dc-m-' + k, 'input', function () { F.man[k] = toNum(this.value); update(); }); });
    [['dc-idxAct', 'idxAct'], ['dc-resAct', 'resAct'], ['dc-montant', 'montant'], ['dc-reste', 'reste'], ['dc-demande', 'demande']].forEach(function (p) {
      on(p[0], 'input', function () { F[p[1]] = toNum(this.value); this.classList.remove('bad'); update(); });
    });
    on('dc-missions', 'input', function () { F.missions = this.value; this.classList.remove('bad'); });
    on('dc-programme', 'input', function () { F.programme = this.value; this.classList.remove('bad'); });
    on('dc-logout', 'click', function () { delSess(); USER = null; F = null; showLogin(); });
    on('dc-reset', 'click', function () { F = newForm(); showForm(); });
    on('dc-save', 'click', saveAndExport);
    on('dc-hist-btn', 'click', showHistory);
    on('dc-mine-btn', 'click', showMine);
  }
  function update() {
    var o = calc(F);
    function put(id, v, cls) { var e = el(id); if (!e) return; e.textContent = v; var td = e.parentNode; td.className = 'calc' + (cls ? ' ' + cls : ''); }
    put('dc-c-struct', o.struct); put('dc-c-nom', o.nom); put('dc-c-cin', o.cin);
    put('dc-c-idx', isNum(o.idxDeb) ? fmt(o.idxDeb) : ''); put('dc-c-res', isNum(o.resDeb) ? fmt(o.resDeb) : '');
    put('dc-c-nat', o.nature); put('dc-c-prix', isNum(o.prix) ? fmt(o.prix, 3) : '');
    put('dc-c-dist', isNum(o.dist) ? fmt(o.dist) : ''); put('dc-c-qty', isNum(o.qty) ? fmt(o.qty, 2) : '');
    put('dc-c-taux', isNum(o.taux) ? fmt(o.taux, 2) : o.taux, o.statut ? 'tx-' + o.statut : '');
    put('dc-c-seuil', isNum(o.seuil) ? fmt(o.seuil) : '');
    var nat = el('dc-m-nat'), vv = findVeh(F.mat); if (nat) nat.style.display = (F.mat && (!vv || !vv.nat)) ? '' : 'none';
    var note = el('dc-src-note');
    if (note) note.textContent = o.src ? 'Index et réservoir début du mois : repris de la FIN du dernier mois du véhicule dans le suivi carburant – source ' + o.src + ' ; saisie manuelle possible dans la colonne de droite.'
      : 'Index et réservoir début du mois : repris automatiquement de la FIN du dernier mois du suivi carburant ; saisie manuelle possible dans la colonne de droite.';
  }

  /* ---------- contrôle, enregistrement, export ---------- */
  function validate() {
    var o = calc(F), errs = [], bad = [];
    if (!trim(F.mat)) errs.push('Choisissez le véhicule.');
    if (isNum(o.idxDeb) && isNum(F.idxAct) && F.idxAct < o.idxDeb) { errs.push('L’index actuel doit être supérieur ou égal à l’index début du mois (' + fmt(o.idxDeb) + ').'); bad.push('dc-idxAct'); }
    [['idxAct', 'dc-idxAct', 'l’index actuel'], ['resAct', 'dc-resAct', 'le réservoir actuel'], ['montant', 'dc-montant', 'le montant consommé du mois'], ['reste', 'dc-reste', 'le reste dans la carte'], ['demande', 'dc-demande', 'le montant de recharge demandé']].forEach(function (p) {
      if (!isNum(F[p[0]]) || F[p[0]] < 0) { errs.push('Renseignez ' + p[2] + '.'); bad.push(p[1]); }
    });
    if (!trim(F.missions)) { errs.push('Renseignez les missions accomplies.'); bad.push('dc-missions'); }
    if (!trim(F.programme)) { errs.push('Renseignez le programme des missions.'); bad.push('dc-programme'); }
    if (o.nature === 'Matricule introuvable' && trim(F.mat)) errs.push('Nature du carburant inconnue pour ce véhicule : choisissez-la dans la colonne de saisie manuelle.');
    return { errs: errs, bad: bad };
  }
  function saveAndExport() {
    var v = validate(), err = el('dc-err');
    ['dc-idxAct', 'dc-resAct', 'dc-montant', 'dc-reste', 'dc-demande', 'dc-missions', 'dc-programme'].forEach(function (id) { var e = el(id); if (e) e.classList.remove('bad'); });
    if (v.errs.length) {
      v.bad.forEach(function (id) { var e = el(id); if (e) e.classList.add('bad'); });
      err.innerHTML = v.errs.map(esc).join('<br>'); err.className = 'dc-err show'; err.scrollIntoView({ block: 'nearest' }); return;
    }
    err.className = 'dc-err';
    var rec = snapshot();
    var wasEdit = !!F.editId;
    var h = histLoad().filter(function (x) { return x.id !== rec.id; }); h.unshift(rec); histSave(h.slice(0, 300)); /* copie locale de secours */
    pushShared(rec);
    exportExcel(rec, function (ok) {
      if (wasEdit) { F = newForm(); showForm(); }
      var f = el('dc-flag'); if (f) { f.textContent = (wasEdit ? '✅ Demande modifiée' : '✅ Demande enregistrée') + (ok ? ' — fichier Excel téléchargé' : ' (export Excel indisponible)'); }
    });
  }
  function snapshot() {
    var o = calc(F);
    return { id: F.editId || ('dc_' + Date.now()), ts: F.editTs || new Date().toISOString(), _maj: Date.now(), modifiePar: F.editId ? USER : undefined, demandeur: F.editDemandeur || USER, mois: F.mois, mat: trim(F.mat), struct: o.struct, nom: o.nom, cin: o.cin,
      idxDeb: o.idxDeb, resDeb: o.resDeb, idxAct: F.idxAct, resAct: F.resAct, montant: F.montant, reste: F.reste, nature: o.nature, prix: o.prix,
      dist: o.dist, qty: o.qty, taux: o.taux, seuil: o.seuil, missions: trim(F.missions), programme: trim(F.programme), demande: F.demande };
  }

  function loadExcelJS(cb) {
    if (window.ExcelJS) return cb(true);
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';
    s.onload = function () { cb(!!window.ExcelJS); }; s.onerror = function () { cb(false); };
    document.head.appendChild(s);
  }
  /* feuille « Demande recharge » : mêmes cellules (B5…B23, C = TOTAL) et mêmes formules que le classeur */
  function buildWorkbook(ExcelJSLib, r) {
    var wb = new ExcelJSLib.Workbook(); wb.creator = 'Parc Auto DRT Sfax'; wb.created = new Date();
    var ws = wb.addWorksheet('Demande recharge');
    ws.columns = [{ width: 46 }, { width: 40 }, { width: 15 }];
    var thin = { style: 'thin', color: { argb: 'FFBFBFBF' } }, bd = { top: thin, left: thin, bottom: thin, right: thin };
    ws.mergeCells('A1:C1'); var t = ws.getCell('A1'); t.value = 'DEMANDE DE RECHARGE COMPLÉMENTAIRE DE CARBURANT';
    t.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } }; t.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F3864' } }; t.alignment = { horizontal: 'center', vertical: 'middle' }; ws.getRow(1).height = 28;
    ws.getCell('A2').value = 'Mois :'; ws.getCell('A2').font = { bold: true }; ws.getCell('B2').value = r.mois; ws.getCell('B2').font = { bold: true };
    ws.getCell('A3').value = 'Demandeur :'; ws.getCell('A3').font = { bold: true }; ws.getCell('B3').value = r.demandeur + ' — ' + r.ts.slice(0, 10);
    ['Rubrique', 'Demande 1', 'TOTAL'].forEach(function (h, i) { var c = ws.getCell(4, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } }; c.alignment = { horizontal: 'center' }; c.border = bd; });
    var L = ['Véhicule', 'Structure', 'Nom et Prénom de l’utilisateur', 'Matricule de l’utilisateur', 'Index début du mois', 'Réservoir début du mois', 'Index actuel (obligatoire)', 'Réservoir actuel (obligatoire)', 'Montant consommé mois actuel (obligatoire)', 'Reste dans la carte (obligatoire)', 'Nature du carburant', 'Prix du litre', 'Distance parcourue (km)', 'Quantité consommée (litres)', 'Taux de consommation (L/100 km)', 'Seuil (L/100 km)', 'Missions accomplies justifiant l’épuisement du plafond', 'Programme des missions nécessitant la recharge complémentaire de carburant', 'Montant de recharge demandé'];
    L.forEach(function (lab, i) { var c = ws.getCell(5 + i, 1); c.value = lab; c.font = { bold: true }; c.border = bd; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } }; ws.getCell(5 + i, 2).border = bd; ws.getCell(5 + i, 3).border = bd; });
    function v(x) { return (x === '' || x == null) ? null : x; }
    var vals = { 5: r.mat, 6: r.struct, 7: r.nom, 8: r.cin, 9: v(r.idxDeb), 10: v(r.resDeb), 11: v(r.idxAct), 12: v(r.resAct), 13: v(r.montant), 14: v(r.reste), 15: r.nature, 20: v(r.seuil), 21: r.missions, 22: r.programme, 23: v(r.demande) };
    Object.keys(vals).forEach(function (k) { var c = ws.getCell(Number(k), 2); c.value = vals[k]; if (typeof vals[k] === 'number') c.alignment = { horizontal: 'right' }; });
    ws.getCell('B16').value = { formula: 'IFERROR(INDEX($B$27:$B$29,MATCH(B15,$A$27:$A$29,0)),"")', result: isNum(r.prix) ? r.prix : '' };
    ws.getCell('B17').value = { formula: 'IF(AND(ISNUMBER(B9),ISNUMBER(B11)),B11-B9,"")', result: isNum(r.dist) ? r.dist : '' };
    ws.getCell('B18').value = { formula: 'IF(AND(ISNUMBER(B13),ISNUMBER(B16),ISNUMBER(B10),ISNUMBER(B12),B16<>0),(B13-IF(ISNUMBER(B14),B14,0))/B16+B10-B12,"")', result: isNum(r.qty) ? r.qty : '' };
    ws.getCell('B19').value = { formula: 'IF(OR(B17="",NOT(ISNUMBER(B18))),"",IF(OR(B17<=0,B18<0),"Erreur",B18/B17*100))', result: isNum(r.taux) ? r.taux : (r.taux || '') };
    ws.getCell('C13').value = { formula: 'B13', result: v(r.montant) || 0 }; ws.getCell('C14').value = { formula: 'B14', result: v(r.reste) || 0 };
    ws.getCell('C17').value = { formula: 'SUMIF(B19:B19,">=0",B17:B17)', result: isNum(r.taux) && isNum(r.dist) ? r.dist : 0 };
    ws.getCell('C18').value = { formula: 'SUMIF(B19:B19,">=0",B18:B18)', result: isNum(r.taux) && isNum(r.qty) ? r.qty : 0 };
    ws.getCell('C19').value = { formula: 'IF(C17>0,C18/C17*100,"")', result: isNum(r.taux) && r.dist > 0 ? r.qty / r.dist * 100 : '' };
    ws.getCell('C23').value = { formula: 'B23', result: v(r.demande) || 0 };
    ws.getCell('B16').numFmt = '0.000'; ws.getCell('B17').numFmt = '#,##0'; ws.getCell('B18').numFmt = '#,##0.00'; ws.getCell('B19').numFmt = '0.00'; ws.getCell('C19').numFmt = '0.00'; ws.getCell('C18').numFmt = '#,##0.00';
    [9, 11, 13, 14, 23].forEach(function (n) { ws.getCell(n, 2).numFmt = '#,##0'; });
    for (var n = 5; n <= 23; n++) ws.getCell(n, 1).alignment = { wrapText: true, vertical: 'middle' };
    [17, 18, 19, 20].forEach(function (n) { ws.getCell(n, 2).alignment = { horizontal: 'right' }; });
    paintTaux(ws.getCell('B19'), r);
    [21, 22].forEach(function (n) { ws.getCell(n, 2).alignment = { wrapText: true, vertical: 'top' }; ws.getRow(n).height = 64; });
    ws.getCell('A26').value = 'Type de carburant'; ws.getCell('B26').value = 'Prix du litre (DT)';
    [26].forEach(function (n) { [1, 2].forEach(function (c) { var x = ws.getCell(n, c); x.font = { bold: true, color: { argb: 'FFFFFFFF' } }; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } }; x.border = bd; }); });
    Object.keys(B().prices).forEach(function (k, i) { ws.getCell(27 + i, 1).value = k; ws.getCell(27 + i, 2).value = B().prices[k]; ws.getCell(27 + i, 2).numFmt = '0.000'; ws.getCell(27 + i, 1).border = bd; ws.getCell(27 + i, 2).border = bd; });
    ws.mergeCells('A30:C30'); ws.getCell('A30').value = 'Nature du carburant, prix du litre et seuil : renseignés automatiquement à partir du matricule du véhicule. Taux de consommation : vert = conforme (seuil ±0,5), orange = à surveiller, rouge = dépassement.';
    ws.getCell('A30').font = { italic: true, size: 9, color: { argb: 'FF595959' } }; ws.getCell('A30').alignment = { wrapText: true }; ws.getRow(30).height = 28;
    ws.pageSetup = { orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 1, paperSize: 9 };
    return wb;
  }
  function exportExcel(r, cb) {
    loadExcelJS(function (ok) {
      if (!ok) { alert('Export Excel impossible : bibliothèque ExcelJS non chargée (connexion ?).'); cb(false); return; }
      buildWorkbook(window.ExcelJS, r).xlsx.writeBuffer().then(function (buf) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
        a.download = 'Demande_Complement_' + r.mat + '_' + r.mois.replace(/\s+/g, '_') + '.xlsx';
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); cb(true);
      }, function (e) { console.error(e); alert('Export Excel impossible : ' + e.message); cb(false); });
    });
  }

  /* ---------- données partagées (fusion par identifiant) ---------- */
  function canHistory() { return HIST_USERS.indexOf(USER) >= 0; }
  function mergeById(lists) {
    var by = {};
    lists.forEach(function (l) { (l || []).forEach(function (r) { if (r && r.id && (!by[r.id] || (r._maj || 0) >= (by[r.id]._maj || 0))) by[r.id] = r; }); });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
  }
  /* ajoute la demande aux données partagées après avoir relu le cloud, pour ne pas écraser les demandes des autres appareils */
  async function pushShared(rec) {
    var pa = window.parcAuto; if (!pa || !pa.data) return false;
    var cloud = null;
    try { if (typeof pa.readFromCloud === 'function') cloud = await pa.readFromCloud(); } catch (e) { }
    pa.data[DATA_KEY] = mergeById([cloud && cloud[DATA_KEY], pa.data[DATA_KEY], histLoad(), [rec]]);
    try { if (typeof pa.saveData === 'function') pa.saveData(); return true; } catch (e) { return false; }
  }
  async function loadAllRequests() {
    var pa = window.parcAuto, cloud = null;
    try { if (pa && typeof pa.readFromCloud === 'function') cloud = await pa.readFromCloud(); } catch (e) { }
    var local = (pa && pa.data && pa.data[DATA_KEY]) || [];
    var all = mergeById([cloud && cloud[DATA_KEY], local, histLoad()]);
    /* demandes présentes sur cet appareil mais absentes du cloud : on les republie */
    var inCloud = {}; ((cloud && cloud[DATA_KEY]) || []).forEach(function (r) { inCloud[r.id] = 1; });
    var missing = cloud ? all.filter(function (r) { return !inCloud[r.id]; }) : [];
    if (missing.length && pa && pa.data) { pa.data[DATA_KEY] = all; try { pa.saveData(); } catch (e) { } }
    else if (pa && pa.data && all.length > local.length) pa.data[DATA_KEY] = all;
    return all;
  }

  /* ---------- modification d'une demande (correction de faute de saisie) ---------- */
  function editRecord(r) {
    if (!r) return;
    if (r.demandeur !== USER && !canHistory()) { alert('Vous ne pouvez modifier que vos propres demandes.'); return; }
    F = { mois: r.mois, mat: r.mat, editId: r.id, editTs: r.ts, editDemandeur: r.demandeur,
      man: { struct: r.struct || '', nom: r.nom || '', cin: r.cin || '', idx: isNum(r.idxDeb) ? r.idxDeb : '', res: isNum(r.resDeb) ? r.resDeb : '', nat: '' },
      idxAct: isNum(r.idxAct) ? r.idxAct : '', resAct: isNum(r.resAct) ? r.resAct : '', montant: isNum(r.montant) ? r.montant : '', reste: isNum(r.reste) ? r.reste : '',
      missions: r.missions || '', programme: r.programme || '', demande: isNum(r.demande) ? r.demande : '' };
    showForm();
  }
  function showMine() {
    body().innerHTML = '<p style="color:#64748b">Chargement de vos demandes…</p>';
    loadAllRequests().then(function (all) {
      var list = all.filter(function (r) { return r.demandeur === USER; });
      var t = '<div class="dc-top"><div style="font-weight:800;font-size:15px">✏️ Mes demandes — cliquez sur ✏️ pour corriger une saisie</div><button class="dc-btn2 dc-sec" id="dc-back">← Retour au formulaire</button></div>';
      if (!list.length) t += '<p style="color:#64748b">Aucune demande enregistrée.</p>';
      else {
        t += '<div style="overflow:auto;max-height:55vh"><table class="dc-t"><thead><tr><th>Date</th><th>Mois</th><th>Véhicule</th><th>Utilisateur</th><th>Taux</th><th>Seuil</th><th>Demandé (DT)</th><th></th></tr></thead><tbody>';
        list.forEach(function (x, i) {
          var sx = statutOf(x);
          t += '<tr><td>' + esc(String(x.ts).slice(0, 10)) + '</td><td>' + esc(x.mois) + '</td><td>' + esc(x.mat) + '</td><td>' + esc(x.nom) + (x.cin ? ' <span style="color:#64748b">(' + esc(x.cin) + ')</span>' : '') + '</td>' +
            '<td' + (sx ? ' style="background:' + TCOL[sx].bg + ';color:' + TCOL[sx].h + ';font-weight:700"' : '') + '>' + (isNum(x.taux) ? fmt(x.taux, 2) : esc(x.taux)) + '</td><td>' + (isNum(x.seuil) ? fmt(x.seuil) : '') + '</td><td style="text-align:right">' + fmt(x.demande, 3) + '</td>' +
            '<td style="white-space:nowrap"><button class="dc-btn2 dc-sec" data-e="' + i + '" title="Modifier">✏️ Modifier</button> <button class="dc-btn2 dc-sec" data-x="' + i + '">📥</button></td></tr>';
        });
        t += '</tbody></table></div>';
      }
      body().innerHTML = t;
      el('dc-back').addEventListener('click', showForm);
      Array.prototype.forEach.call(body().querySelectorAll('button[data-e]'), function (b) { b.addEventListener('click', function () { editRecord(list[Number(b.getAttribute('data-e'))]); }); });
      Array.prototype.forEach.call(body().querySelectorAll('button[data-x]'), function (b) { b.addEventListener('click', function () { exportExcel(list[Number(b.getAttribute('data-x'))], function () { }); }); });
    });
  }

  /* ---------- historique (ZO-2026 / MM-2026 uniquement) ---------- */
  var HIST_ALL = [], HIST_MONTH = '';
  function showHistory() {
    if (!canHistory()) return;
    body().innerHTML = '<p style="color:#64748b">Chargement de l’historique…</p>';
    loadAllRequests().then(function (all) { HIST_ALL = all; if (!HIST_MONTH || !monthsIn(all).length) HIST_MONTH = ''; renderHistory(); });
  }
  function monthsIn(list) { var m = {}; list.forEach(function (r) { m[r.mois] = 1; }); return Object.keys(m); }
  function histFiltered() { return HIST_ALL.filter(function (r) { return !HIST_MONTH || r.mois === HIST_MONTH; }); }
  function renderHistory() {
    var list = histFiltered(), tot = 0;
    list.forEach(function (r) { if (isNum(r.demande)) tot += r.demande; });
    var opts = '<option value="">Tous les mois</option>' + monthsIn(HIST_ALL).map(function (m) { return '<option' + (m === HIST_MONTH ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('');
    var t = '<div class="dc-top"><div style="font-weight:800;font-size:15px">📋 Historique des demandes de complément</div><button class="dc-btn2 dc-sec" id="dc-back">← Retour au formulaire</button></div>' +
      '<div class="dc-bar" style="margin:0 0 12px"><select id="dc-hmois" class="dc-sel" style="max-width:240px">' + opts + '</select>' +
      '<button class="dc-btn2 dc-ok" id="dc-hexport"' + (list.length ? '' : ' disabled') + '>📥 Exporter l’historique (Excel)</button>' +
      '<span style="font-size:13px;color:#334155"><b>' + list.length + '</b> demande(s) — total demandé : <b>' + fmt(tot, 3) + ' DT</b></span></div>';
    if (!list.length) t += '<p style="color:#64748b">Aucune demande enregistrée.</p>';
    else {
      t += '<div style="overflow:auto;max-height:55vh"><table class="dc-t"><thead><tr><th>Date</th><th>Mois</th><th>Demandeur</th><th>Véhicule</th><th>Structure</th><th>Utilisateur</th><th>Taux</th><th>Seuil</th><th>Demandé (DT)</th><th></th></tr></thead><tbody>';
      list.forEach(function (x, i) {
        var sx = statutOf(x);
        t += '<tr><td>' + esc(String(x.ts).slice(0, 10)) + '</td><td>' + esc(x.mois) + '</td><td>' + esc(x.demandeur) + '</td><td>' + esc(x.mat) + '</td><td>' + esc(x.struct) + '</td><td>' + esc(x.nom) + (x.cin ? ' <span style="color:#64748b">(' + esc(x.cin) + ')</span>' : '') + '</td>' +
          '<td' + (sx ? ' style="background:' + TCOL[sx].bg + ';color:' + TCOL[sx].h + ';font-weight:700"' : '') + '>' + (isNum(x.taux) ? fmt(x.taux, 2) : esc(x.taux)) + '</td><td>' + (isNum(x.seuil) ? fmt(x.seuil) : '') + '</td><td style="text-align:right">' + fmt(x.demande, 3) + '</td>' +
          '<td style="white-space:nowrap"><button class="dc-btn2 dc-sec" data-e="' + i + '" title="Modifier">✏️</button> <button class="dc-btn2 dc-sec" data-x="' + i + '">📥</button></td></tr>';
      });
      t += '</tbody></table></div>';
    }
    body().innerHTML = t;
    el('dc-back').addEventListener('click', showForm);
    el('dc-hmois').addEventListener('change', function () { HIST_MONTH = this.value; renderHistory(); });
    var ex = el('dc-hexport'); if (ex) ex.addEventListener('click', exportHistory);
    var bs = body().querySelectorAll('button[data-x]');
    for (var i = 0; i < bs.length; i++) bs[i].addEventListener('click', function () { exportExcel(list[Number(this.getAttribute('data-x'))], function () { }); });
    var es = body().querySelectorAll('button[data-e]');
    for (var k = 0; k < es.length; k++) es[k].addEventListener('click', function () { editRecord(list[Number(this.getAttribute('data-e'))]); });
  }

  /* export de l'historique : une colonne par demande + TOTAL (même feuille « Demande recharge »), totaux par division, liste à plat */
  function colL(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function buildHistoryWorkbook(ExcelJSLib, recs, label) {
    var wb = new ExcelJSLib.Workbook(); wb.creator = 'Parc Auto DRT Sfax'; wb.created = new Date();
    var thin = { style: 'thin', color: { argb: 'FFBFBFBF' } }, bd = { top: thin, left: thin, bottom: thin, right: thin };
    var HF = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } }, TF = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F3864' } };
    var n = recs.length, last = 1 + n, tc = last + 1, LC = colL(last), TC = colL(tc);
    var ws = wb.addWorksheet('Demande recharge');
    ws.getColumn(1).width = 46; for (var c = 2; c <= last; c++) ws.getColumn(c).width = 24; ws.getColumn(tc).width = 16;
    ws.mergeCells(1, 1, 1, tc); var t = ws.getCell(1, 1); t.value = 'DEMANDE DE RECHARGE COMPLÉMENTAIRE DE CARBURANT';
    t.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } }; t.fill = TF; t.alignment = { horizontal: 'center', vertical: 'middle' }; ws.getRow(1).height = 28;
    ws.getCell('A2').value = 'Mois :'; ws.getCell('A2').font = { bold: true }; ws.getCell('B2').value = label; ws.getCell('B2').font = { bold: true };
    var heads = ['Rubrique']; recs.forEach(function (r, i) { heads.push('Demande ' + (i + 1)); }); heads.push('TOTAL');
    heads.forEach(function (h, i) { var x = ws.getCell(4, i + 1); x.value = h; x.font = { bold: true, color: { argb: 'FFFFFFFF' } }; x.fill = HF; x.alignment = { horizontal: 'center' }; x.border = bd; });
    var L = ['Véhicule', 'Structure', 'Nom et Prénom de l’utilisateur', 'Matricule de l’utilisateur', 'Index début du mois', 'Réservoir début du mois', 'Index actuel', 'Réservoir actuel', 'Montant consommé mois actuel', 'Reste dans la carte', 'Nature du carburant', 'Prix du litre', 'Distance parcourue (km)', 'Quantité consommée (litres)', 'Taux de consommation (L/100 km)', 'Seuil (L/100 km)', 'Missions accomplies justifiant l’épuisement du plafond', 'Programme des missions nécessitant la recharge complémentaire de carburant', 'Montant de recharge demandé'];
    var gray = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };
    L.forEach(function (lab, i) { var x = ws.getCell(5 + i, 1); x.value = lab; x.font = { bold: true }; x.fill = gray; x.border = bd; x.alignment = { wrapText: true, vertical: 'middle' }; for (var c2 = 2; c2 <= tc; c2++) ws.getCell(5 + i, c2).border = bd; });
    function v(x) { return (x === '' || x == null) ? null : x; }
    recs.forEach(function (r, i) {
      var c3 = 2 + i, cl = colL(c3);
      var vals = { 5: r.mat, 6: r.struct, 7: r.nom, 8: r.cin, 9: v(r.idxDeb), 10: v(r.resDeb), 11: v(r.idxAct), 12: v(r.resAct), 13: v(r.montant), 14: v(r.reste), 15: r.nature, 20: v(r.seuil), 21: r.missions, 22: r.programme, 23: v(r.demande) };
      Object.keys(vals).forEach(function (k) { var x = ws.getCell(Number(k), c3); x.value = vals[k]; if (typeof vals[k] === 'number') x.alignment = { horizontal: 'right' }; });
      ws.getCell(16, c3).value = { formula: 'IFERROR(INDEX($B$27:$B$29,MATCH(' + cl + '15,$A$27:$A$29,0)),"")', result: isNum(r.prix) ? r.prix : '' };
      ws.getCell(17, c3).value = { formula: 'IF(AND(ISNUMBER(' + cl + '9),ISNUMBER(' + cl + '11)),' + cl + '11-' + cl + '9,"")', result: isNum(r.dist) ? r.dist : '' };
      ws.getCell(18, c3).value = { formula: 'IF(AND(ISNUMBER(' + cl + '13),ISNUMBER(' + cl + '16),ISNUMBER(' + cl + '10),ISNUMBER(' + cl + '12),' + cl + '16<>0),(' + cl + '13-IF(ISNUMBER(' + cl + '14),' + cl + '14,0))/' + cl + '16+' + cl + '10-' + cl + '12,"")', result: isNum(r.qty) ? r.qty : '' };
      ws.getCell(19, c3).value = { formula: 'IF(OR(' + cl + '17="",NOT(ISNUMBER(' + cl + '18))),"",IF(OR(' + cl + '17<=0,' + cl + '18<0),"Erreur",' + cl + '18/' + cl + '17*100))', result: isNum(r.taux) ? r.taux : (r.taux || '') };
      [9, 10, 11, 12, 13, 14, 17, 23].forEach(function (k) { ws.getCell(k, c3).numFmt = '#,##0'; });
      ws.getCell(16, c3).numFmt = '0.000'; ws.getCell(18, c3).numFmt = '#,##0.00'; ws.getCell(19, c3).numFmt = '0.00';
      [16, 17, 18, 19, 20].forEach(function (k) { ws.getCell(k, c3).alignment = { horizontal: 'right' }; });
      paintTaux(ws.getCell(19, c3), r);
      [21, 22].forEach(function (k) { ws.getCell(k, c3).alignment = { wrapText: true, vertical: 'top' }; });
    });
    ws.getRow(21).height = 70; ws.getRow(22).height = 70;
    var sum = function (k) { var a = 0; recs.forEach(function (r) { var q = { 13: r.montant, 14: r.reste, 23: r.demande }[k]; if (isNum(q)) a += q; }); return a; };
    [13, 14, 23].forEach(function (k) { var x = ws.getCell(k, tc); x.value = { formula: 'SUM(B' + k + ':' + LC + k + ')', result: sum(k) }; x.numFmt = '#,##0'; x.font = { bold: true }; });
    var d = 0, q2 = 0; recs.forEach(function (r) { if (isNum(r.taux) && r.taux >= 0 && isNum(r.dist)) { d += r.dist; q2 += r.qty; } });
    ws.getCell(17, tc).value = { formula: 'SUMIF(B19:' + LC + '19,">=0",B17:' + LC + '17)', result: d }; ws.getCell(17, tc).numFmt = '#,##0';
    ws.getCell(18, tc).value = { formula: 'SUMIF(B19:' + LC + '19,">=0",B18:' + LC + '18)', result: q2 }; ws.getCell(18, tc).numFmt = '#,##0.00';
    ws.getCell(19, tc).value = { formula: 'IF(' + TC + '17>0,' + TC + '18/' + TC + '17*100,"")', result: d > 0 ? q2 / d * 100 : '' }; ws.getCell(19, tc).numFmt = '0.00';
    [17, 18, 19].forEach(function (k) { ws.getCell(k, tc).font = { bold: true }; });
    ws.getCell('A26').value = 'Type de carburant'; ws.getCell('B26').value = 'Prix du litre (DT)';
    [1, 2].forEach(function (c4) { var x = ws.getCell(26, c4); x.font = { bold: true, color: { argb: 'FFFFFFFF' } }; x.fill = HF; x.border = bd; });
    Object.keys(B().prices).forEach(function (k, i) { ws.getCell(27 + i, 1).value = k; ws.getCell(27 + i, 2).value = B().prices[k]; ws.getCell(27 + i, 2).numFmt = '0.000'; ws.getCell(27 + i, 1).border = bd; ws.getCell(27 + i, 2).border = bd; });
    ws.views = [{ state: 'frozen', xSplit: 1, ySplit: 4 }];
    ws.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 8 };

    /* totaux par division */
    var w2 = wb.addWorksheet('Totaux'); w2.columns = [{ width: 48 }, { width: 14 }, { width: 22 }];
    w2.mergeCells('A1:C1'); var t2 = w2.getCell('A1'); t2.value = 'TOTAUX DES COMPLÉMENTS DEMANDÉS — ' + label; t2.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } }; t2.fill = TF; t2.alignment = { horizontal: 'center' }; w2.getRow(1).height = 26;
    function table(startRow, title, keyFn) {
      var by = {}, order = [];
      recs.forEach(function (r) { var k = keyFn(r) || '—'; if (!by[k]) { by[k] = { n: 0, m: 0 }; order.push(k); } by[k].n++; if (isNum(r.demande)) by[k].m += r.demande; });
      order.sort();
      [title, 'Demandes', 'Montant demandé (DT)'].forEach(function (h, i) { var x = w2.getCell(startRow, i + 1); x.value = h; x.font = { bold: true, color: { argb: 'FFFFFFFF' } }; x.fill = HF; x.border = bd; });
      var r0 = startRow + 1, rr = r0;
      order.forEach(function (k) { w2.getCell(rr, 1).value = k; w2.getCell(rr, 2).value = by[k].n; w2.getCell(rr, 3).value = by[k].m; w2.getCell(rr, 3).numFmt = '#,##0.000'; [1, 2, 3].forEach(function (c5) { w2.getCell(rr, c5).border = bd; }); rr++; });
      var tn = 0, tm = 0; order.forEach(function (k) { tn += by[k].n; tm += by[k].m; });
      w2.getCell(rr, 1).value = 'TOTAL'; w2.getCell(rr, 2).value = { formula: 'SUM(B' + r0 + ':B' + (rr - 1) + ')', result: tn }; w2.getCell(rr, 3).value = { formula: 'SUM(C' + r0 + ':C' + (rr - 1) + ')', result: tm }; w2.getCell(rr, 3).numFmt = '#,##0.000';
      [1, 2, 3].forEach(function (c5) { var x = w2.getCell(rr, c5); x.font = { bold: true }; x.border = bd; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } }; });
      return rr + 2;
    }
    var nx = table(3, 'Par division', function (r) { return String(r.struct || '').split(' / ')[0]; });
    nx = table(nx, 'Par structure (division / subdivision)', function (r) { return r.struct; });
    table(nx, 'Par demandeur', function (r) { return r.demandeur; });

    /* liste à plat */
    var w3 = wb.addWorksheet('Liste', { views: [{ state: 'frozen', ySplit: 1 }] });
    var h3 = ['Date', 'Mois', 'Demandeur', 'Véhicule', 'Structure', 'Utilisateur', 'Matricule utilisateur', 'Index début', 'Index actuel', 'Distance (km)', 'Litres', 'Taux (L/100 km)', 'Seuil', 'Montant consommé (DT)', 'Reste carte (DT)', 'Montant demandé (DT)', 'Missions accomplies', 'Programme des missions'];
    [12, 18, 22, 13, 40, 24, 14, 12, 12, 12, 10, 12, 8, 14, 12, 14, 50, 50].forEach(function (w, i) { w3.getColumn(i + 1).width = w; });
    h3.forEach(function (h, i) { var x = w3.getCell(1, i + 1); x.value = h; x.font = { bold: true, color: { argb: 'FFFFFFFF' } }; x.fill = HF; x.border = bd; x.alignment = { wrapText: true, vertical: 'middle' }; });
    w3.getRow(1).height = 32;
    recs.forEach(function (r, i) {
      [String(r.ts).slice(0, 10), r.mois, r.demandeur, r.mat, r.struct, r.nom, r.cin || null, v(r.idxDeb), v(r.idxAct), v(r.dist), v(r.qty), isNum(r.taux) ? r.taux : (r.taux || null), v(r.seuil), v(r.montant), v(r.reste), v(r.demande), r.missions, r.programme].forEach(function (val, j) {
        var x = w3.getCell(i + 2, j + 1); x.value = val; x.border = bd; if (j === 10 || j === 11) x.numFmt = '0.00'; if (j === 11) paintTaux(x, r); if (j === 16 || j === 17) x.alignment = { wrapText: true, vertical: 'top' };
      });
    });
    w3.autoFilter = { from: { row: 1, column: 1 }, to: { row: Math.max(1, recs.length + 1), column: h3.length } };
    return wb;
  }
  function exportHistory() {
    if (!canHistory()) return;
    var list = histFiltered().slice().sort(function (a, b) { return a.ts < b.ts ? -1 : 1; });
    if (!list.length) return;
    var label = HIST_MONTH || 'TOUS LES MOIS';
    loadExcelJS(function (ok) {
      if (!ok) { alert('Export Excel impossible : bibliothèque ExcelJS non chargée (connexion ?).'); return; }
      buildHistoryWorkbook(window.ExcelJS, list, label).xlsx.writeBuffer().then(function (buf) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
        a.download = 'Historique_Demandes_Complement_' + label.replace(/\s+/g, '_') + '.xlsx';
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      }, function (e) { console.error(e); alert('Export Excel impossible : ' + e.message); });
    });
  }

  /* ---------- démarrage ---------- */
  function init() { injectStyles(); injectCard(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.DemandeComplement = { open: openModal, _calc: calc, _buildWorkbook: buildWorkbook, _buildHistoryWorkbook: buildHistoryWorkbook, _findVeh: findVeh };
  if (typeof module !== 'undefined' && module.exports) module.exports = window.DemandeComplement;
})();
