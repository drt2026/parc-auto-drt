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
   - Historique et export de l'historique : réservés à Zied Ouledabdallah (71342) et Mongia El Mekki (71348).
   - Correction d'une faute de saisie (même principe que le Suivi Carburant) : une demande enregistrée est verrouillée (🔒) ;
     ✏️ Modifier la déverrouille avec enregistrement automatique, 🗑️ Supprimer l'efface. Chaque demandeur gère ses propres demandes.
   - E-mail : après l'enregistrement, le fichier Excel est téléchargé. Sur téléphone, le partage du système s'ouvre avec le fichier en pièce jointe.
     Sur PC, un fichier .eml est téléchargé : l'ouvrir lance Outlook (ou la messagerie par défaut) sur un message déjà rédigé, Excel en pièce jointe
     (un lien mailto: ne peut pas joindre de fichier ; le .eml le peut).
     Destinataires : Zied.Ouledabdallah@ et Mongia.Garbout@tunisietelecom.tn ; en copie (Cc) : Kais.Hassayoun@tunisietelecom.tn
     (fixes : impossibles à modifier ou supprimer dans le formulaire ; l'utilisateur peut ajouter d'autres destinataires en copie).
   - Observation (vert = dans la norme, orange = à surveiller, rouge = dépassement) : affichée dans le formulaire, l'historique,
     les fichiers Excel et le corps de l'e-mail (en couleur dans le .eml).
   - Taux de consommation en 3 couleurs (règle du Suivi Carburant) : vert Conforme (seuil ± 0,5), orange À surveiller
     (seuil − 0,8 à seuil − 0,5, et seuil + 0,5 à seuil + 0,8), rouge Dépassement (> seuil + 0,8 ou < seuil − 0,8) — à l'écran et dans les fichiers Excel.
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
  /* seuls ces deux demandeurs (71342, 71348) voient et exportent l'historique */
  var HIST_USERS = ['Zied Ouledabdallah', 'Mongia El Mekki'];
  var USER = null, F = null;
  var CUR = { mode: 'new', id: null }; /* new = saisie, locked = enregistrée (🔒), edit = correction en direct */
  var LIVE_T = null;
  var MAIL_TO = 'Zied.Ouledabdallah@tunisietelecom.tn, Mongia.Garbout@tunisietelecom.tn';
  var MAIL_CC_FIXE = 'Kais.Hassayoun@tunisietelecom.tn';
  /* destinataires ajoutés par l'utilisateur (en copie), mémorisés sur cet appareil */
  var EXTRA_KEY = 'dc_dest_plus_v1', EXTRA = null, MENTION = 'Le contenu du fichier ci-joint est non modifiable.';
  var MAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  function fixes() { return (MAIL_TO + ', ' + MAIL_CC_FIXE).split(', '); }
  function extras() {
    if (!EXTRA) {
      try { EXTRA = JSON.parse(localStorage.getItem(EXTRA_KEY) || '[]'); } catch (e) { EXTRA = []; }
      EXTRA = Array.isArray(EXTRA) ? EXTRA.filter(function (m) { return MAIL_RE.test(m); }) : [];
    }
    return EXTRA;
  }
  function saveExtras() { try { localStorage.setItem(EXTRA_KEY, JSON.stringify(EXTRA)); } catch (e) { } }
  function mailCc() { return [MAIL_CC_FIXE].concat(extras()).join(', '); }
  function destHtml() {
    var chip = 'display:inline-block;margin:3px 6px 3px 0;padding:4px 10px;border-radius:999px;font-size:13px;';
    return '<div id="dc-dest" style="margin:12px 0"><b style="font-size:13.5px">Destinataires</b><div>' +
      fixes().map(function (m) { return '<span style="' + chip + 'background:#e2e8f0;color:#1e293b">🔒 ' + esc(m) + '</span>'; }).join('') +
      extras().map(function (m, i) { return '<span style="' + chip + 'background:#e0f2fe;color:#0369a1">' + esc(m) + ' <button type="button" data-rm="' + i + '" title="Retirer" style="border:0;background:none;cursor:pointer;color:inherit">✕</button></span>'; }).join('') +
      '</div><div style="display:flex;gap:8px;margin-top:6px"><input id="dc-dest-in" type="email" class="dc-input" placeholder="Ajouter un destinataire (copie)"><button type="button" class="dc-btn2 dc-sec" id="dc-dest-add">➕ Ajouter</button></div><div id="dc-dest-err" style="color:#991b1b;font-size:12.5px"></div></div>';
  }
  function bindDest() {
    var box = el('dc-dest'); if (!box) return;
    function redraw() { box.outerHTML = destHtml(); bindDest(); }
    function add() {
      var m = trim(el('dc-dest-in').value); if (!m) return;
      if (!MAIL_RE.test(m)) { el('dc-dest-err').textContent = 'Adresse e-mail invalide.'; return; }
      var low = function (x) { return x.toLowerCase(); };
      if (fixes().concat(extras()).map(low).indexOf(low(m)) >= 0) { el('dc-dest-err').textContent = 'Ce destinataire est déjà dans la liste.'; return; }
      extras().push(m); saveExtras(); redraw();
    }
    el('dc-dest-add').addEventListener('click', add);
    el('dc-dest-in').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    var rm = box.querySelectorAll('[data-rm]');
    for (var i = 0; i < rm.length; i++) rm[i].addEventListener('click', function () { extras().splice(Number(this.getAttribute('data-rm')), 1); saveExtras(); redraw(); });
  }
  /* corrections d'orthographe appliquées aussi aux demandes déjà enregistrées */
  var NAME_FIX = { 'Aouled Abdallah Zied': 'Ouledabdallah Zied', 'Zied Aouled Abdallah': 'Zied Ouledabdallah', 'Zied Ouled Abdallah': 'Zied Ouledabdallah' };
  function fixName(n) { var k = String(n == null ? '' : n).trim(); return NAME_FIX[k] || n; }

  /* ---------- utilitaires ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function toNum(s) { s = String(s == null ? '' : s).replace(/[\s\u00a0]/g, '').replace(',', '.'); return s === '' || isNaN(Number(s)) ? '' : Number(s); }
  function fmt(n, d) { return isNum(n) ? n.toLocaleString('fr-FR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }) : ''; }
  function trim(s) { return String(s == null ? '' : s).trim(); }
  /* Règle commune du Suivi Carburant (tr3StatutTaux) — taux arrondi à 2 décimales :
     vert Conforme : seuil-0,5 <= taux <= seuil+0,5 ; orange À surveiller : seuil-0,8 <= taux < seuil-0,5 ou seuil+0,5 < taux <= seuil+0,8 ; rouge : au-delà */
  var ST_STYLE = {
    ok:   { fill: 'FFD1FAE5', font: 'FF065F46', bg: '#D1FAE5', fg: '#065F46' },
    warn: { fill: 'FFFED7AA', font: 'FF9A3412', bg: '#FED7AA', fg: '#9A3412' },
    bad:  { fill: 'FFFEE2E2', font: 'FF991B1B', bg: '#FEE2E2', fg: '#991B1B' }
  };
  function statut(taux, seuil) {
    if (taux === 'Erreur') return { k: 'bad', label: 'Erreur' };
    if (!isNum(taux) || !isNum(seuil)) return null;
    var r = function (x) { return Math.round(x * 100 + 1e-9) / 100; }, t = r(taux);
    if (t >= r(seuil - 0.5) && t <= r(seuil + 0.5)) return { k: 'ok', label: 'Conforme' };
    if (t >= r(seuil - 0.8) && t < r(seuil - 0.5)) return { k: 'warn', label: 'À surveiller' };
    if (t > r(seuil + 0.5) && t <= r(seuil + 0.8)) return { k: 'warn', label: 'À surveiller' };
    return { k: 'bad', label: 'Dépassement' };
  }
  /* Observation : vert = dans la norme, orange = à surveiller, rouge = dépassement (même règle que le taux) */
  var OBS_ICON = { ok: '🟢', warn: '🟠', bad: '🔴' }, OBS_HEX = { ok: '#15803d', warn: '#ea580c', bad: '#dc2626' };
  function obs(taux, seuil) {
    var st = statut(taux, seuil); if (!st) return null;
    var txt = st.label === 'Erreur' ? 'Erreur de calcul (distance ou quantité invalide)'
      : st.k === 'ok' ? 'Dans la norme'
      : st.k === 'warn' ? 'À surveiller'
      : (taux > seuil ? 'Dépassement du seuil' : 'Hors norme (taux anormalement bas)');
    return { k: st.k, text: txt };
  }
  function obsPill(taux, seuil) {
    var o = obs(taux, seuil); if (!o) return '';
    var c = ST_STYLE[o.k];
    return '<span style="display:inline-block;padding:3px 10px;border-radius:999px;font-weight:800;background:' + c.bg + ';color:' + c.fg + '">' + esc(o.text) + '</span>';
  }
  function paintXl(cell, st) {
    if (!st) return; var c = ST_STYLE[st.k];
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.fill } }; cell.font = { bold: true, color: { argb: c.font } };
  }
  function pill(taux, seuil) {
    var st = statut(taux, seuil), txt = isNum(taux) ? fmt(taux, 2) : esc(taux);
    if (!st) return txt;
    var c = ST_STYLE[st.k];
    return '<span title="' + esc(st.label) + '" style="display:inline-block;padding:3px 10px;border-radius:999px;font-weight:800;background:' + c.bg + ';color:' + c.fg + '">' + txt + '</span>';
  }
  /* matricule de l'utilisateur : liste EFFECTIF_2027.xlsx (DC_BASE.eff = [matricule, « Prénom Nom »]) retrouvée par le nom,
     sans tenir compte de l'ordre prénom/nom, des accents, des espaces ni des titres Mr/Mme */
  var EFF_MAP = null;
  function effKey(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\b(mr|mme|mlle)\b\.?/g, ' ').replace(/'/g, '').replace(/[^a-z]/g, '').split('').sort().join(''); }
  function effFind(name) {
    if (!EFF_MAP) { EFF_MAP = {}; (B().eff || []).forEach(function (e) { EFF_MAP[effKey(e[1])] = e[0]; }); }
    var k = effKey(name); return k && EFF_MAP[k] ? EFF_MAP[k] : '';
  }
  function findVeh(mat) {
    mat = trim(mat); if (!mat) return null;
    var l = B().veh;
    for (var i = 0; i < l.length; i++) if (l[i].m === mat) return l[i];
    return null;
  }

  /* ---------- BLOC ADDITIF — Index / réservoir début de mois AUTOMATIQUES depuis le Suivi Carburant ----------
     Pour chaque véhicule : dernière saisie du Suivi Carburant (parcAuto.data.suiviCarburant, demande de travaux)
     dont le mois est AVANT le mois de la demande et dont l'index de fin est renseigné
     → index début = indexFin, réservoir début = qteFin (litres). Le mois de fin = début du mois suivant.
     Repli : photo « Nov26 » de demande_complement_data.js si le suivi n'a rien de plus récent. Saisie manuelle toujours prioritaire. */
  var MOIS_AB = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
  function moisKey(lbl) { /* « DÉCEMBRE 2026 » → « 2026-12 » */
    var m = /^(\S+)\s+(\d{4})$/.exec(trim(lbl)); if (!m) return '';
    var i = MOIS.indexOf(m[1].toUpperCase()); return i < 0 ? '' : m[2] + '-' + (i < 9 ? '0' : '') + (i + 1);
  }
  function srcKey(src) { /* « Nov26 » → « 2026-11 » */
    var m = /^([A-Za-zéûÉ]+)(\d{2})$/.exec(trim(src)); if (!m) return '';
    var i = -1; MOIS_AB.forEach(function (a, k) { if (a.toLowerCase() === m[1].toLowerCase()) i = k; });
    return i < 0 ? '' : '20' + m[2] + '-' + (i < 9 ? '0' : '') + (i + 1);
  }
  function keyLabel(k) { var m = /^(\d{4})-(\d{2})$/.exec(k || ''); return m ? MOIS_AB[parseInt(m[2], 10) - 1] + m[1].slice(2) : ''; }
  function liveStart(mat, moisLbl, snapSrc) {
    var pa = window.parcAuto, list = pa && pa.data && pa.data.suiviCarburant;
    if (!mat || !Array.isArray(list)) return null;
    var cur = moisKey(moisLbl); if (!cur) { var d = new Date(); cur = d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1); }
    var best = null;
    list.forEach(function (e) {
      if (!e || e.matricule !== mat) return;
      var mois = String(e.mois || ''); if (!/^\d{4}-\d{2}$/.test(mois) || mois >= cur) return;
      if (e.indexFin === undefined || e.indexFin === null || e.indexFin === '' || isNaN(parseFloat(e.indexFin))) return;
      if (!best || mois > best.mois) best = { mois: mois, idx: parseFloat(e.indexFin), res: (e.qteFin === undefined || e.qteFin === null || e.qteFin === '' || isNaN(parseFloat(e.qteFin))) ? null : parseFloat(e.qteFin) };
    });
    if (!best) return null;
    var snap = srcKey(snapSrc); if (snap && snap > best.mois) return null; /* la photo du fichier est plus récente */
    best.src = keyLabel(best.mois); return best;
  }

  /* ---------- formules de la feuille « Demande recharge » ---------- */
  function calc(f) {
    var mat = trim(f.mat), v = findVeh(mat), man = f.man || {}, o = {};
    /* B6 Structure */
    o.struct = trim(man.struct) !== '' ? trim(man.struct) : (!mat ? '' : (v && v.struct != null ? v.struct : 'Matricule introuvable'));
    /* B7 Nom et prénom */
    o.nom = trim(man.nom) !== '' ? fixName(trim(man.nom)) : (!mat ? '' : (v && v.nom ? fixName(v.nom) : ''));
    /* B8 Matricule de l'utilisateur */
    o.cin = trim(man.cin) !== '' ? trim(man.cin) : (!mat ? '' : (trim(man.nom) !== '' ? effFind(man.nom) : (v && v.cin ? v.cin : effFind(o.nom))));
    /* B9 / B10 Index et réservoir début : saisie manuelle numérique, sinon FIN du dernier mois du suivi */
    var live = mat ? liveStart(mat, f.mois, v && v.src) : null; /* BLOC ADDITIF : Suivi Carburant en ligne */
    o.idxDeb = isNum(man.idx) ? man.idx : (!mat ? '' : (live ? live.idx : (v && isNum(v.idx) ? v.idx : '')));
    o.resDeb = isNum(man.res) ? man.res : (!mat ? '' : (live ? (live.res != null ? live.res : '') : (v && isNum(v.res) ? v.res : '')));
    o.src = live ? live.src + ' (suivi carburant en ligne)' : (v && v.src ? v.src : '');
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
  function allowedVehicles() {
    var list = (window.TravauxAuth && window.TravauxAuth.vehiclesFor) ? window.TravauxAuth.vehiclesFor(USER) : null;
    var all = B().veh.map(function (v) { return v.m; });
    if (!list) return all;
    return list.filter(function (m) { return trim(m) !== '' && findVeh(m); }); /* seuls les 79 véhicules du carburant */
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
      '#dc-modal table.dc-t td.calc.red{background:#fee2e2;color:#b91c1c}' +
      '#dc-modal table.dc-t td.calc.ok{background:#D1FAE5;color:#065F46}#dc-modal table.dc-t td.calc.warn{background:#FED7AA;color:#9A3412}#dc-modal table.dc-t td.calc.bad{background:#FEE2E2;color:#991B1B}' +
      '#dc-modal .dc-input:disabled,#dc-modal .dc-sel:disabled,#dc-modal .dc-ta:disabled{background:#eef2f7;color:#64748b;cursor:not-allowed}' +
      '#dc-modal .dc-lock{display:inline-block;font-size:12.5px;font-weight:700;color:#0369a1;background:#e0f2fe;border-radius:8px;padding:6px 10px}' +
      '#dc-modal .dc-red{background:#fee2e2;color:#991b1b}' +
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
    function onLive(e) {
      if (CUR.mode !== 'edit') return;
      var t = e.target; if (!t || !t.closest || !t.closest('#dc-form')) return;
      scheduleLive();
    }
    ov.addEventListener('input', onLive); ov.addEventListener('change', onLive);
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
    /* chaque mot de passe ne voit que SES véhicules (table du demandeur de travaux) ; sans liste attribuée : les 79 véhicules du carburant */
    var all = B().veh.map(function (v) { return v.m; });
    var assigned = (window.TravauxAuth && window.TravauxAuth.vehiclesFor) ? window.TravauxAuth.vehiclesFor(USER) : null;
    var mine = assigned ? assigned.filter(function (m) { return all.indexOf(m) >= 0; }) : all;
    function opt(m) {
      var v = findVeh(m), lab = m + (v ? ' — ' + (v.marque || '') + (v.nom ? ' — ' + v.nom : '') : '');
      return '<option value="' + esc(m) + '"' + (m === cur ? ' selected' : '') + '>' + esc(lab) + '</option>';
    }
    if (cur && mine.indexOf(cur) < 0) mine = [cur].concat(mine); /* demande existante : on garde son véhicule affiché */
    var h = '<option value="">— Choisir le véhicule —</option>';
    h += assigned ? '<optgroup label="Mes véhicules">' + mine.map(opt).join('') + '</optgroup>' : mine.map(opt).join('');
    return h;
  }

  function showForm() {
    F = F || newForm();
    var rows = function (lab, mid, man, id) { return '<tr><td class="lab">' + lab + '</td><td>' + mid + '</td><td class="man">' + (man || '') + '</td></tr>'; };
    var inp = function (id, type, ph, extra) { return '<input id="' + id + '" class="dc-input" type="' + type + '" ' + (type === 'number' ? 'inputmode="decimal" step="any" min="0" ' : '') + 'placeholder="' + (ph || '') + '" ' + (extra || '') + '>'; };
    body().innerHTML =
      '<div class="dc-top"><div style="font-size:13.5px;color:#334155">👤 <b>' + esc(USER) + '</b></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' + '<button class="dc-btn2 dc-sec" id="dc-mine-btn">✏️ Mes demandes</button>' + (canHistory() ? '<button class="dc-btn2 dc-sec" id="dc-hist-btn">📋 Historique des demandes</button>' : '') + '<button class="dc-btn2 dc-sec" id="dc-logout">Se déconnecter</button></div></div>' +
      '<div class="dc-err" id="dc-err"></div>' +
      '<table class="dc-t" id="dc-form"><thead><tr><th>Rubrique</th><th>Demande</th><th>Saisie manuelle (facultatif)</th></tr></thead><tbody>' +
      rows('Mois', '<select id="dc-mois" class="dc-sel">' + monthOptions(F.mois) + '</select>') +
      rows('Véhicule <span class="dc-req">*</span>', '<select id="dc-mat" class="dc-sel">' + vehOptions(F.mat) + '</select>') +
      rows('Structure', '<div class="calc-cell" id="dc-c-struct"></div>', inp('dc-m-struct', 'text', 'Remplace la valeur automatique')) +
      rows('Nom et Prénom de l’utilisateur', '<div id="dc-c-nom"></div>', inp('dc-m-nom', 'text', 'Choisir ou saisir un nom', 'list="dc-eff"')) +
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
      rows('Observation', '<div id="dc-c-obs"></div>') +
      rows('Missions accomplies justifiant l’épuisement du plafond <span class="dc-req">*</span>', '<textarea id="dc-missions" class="dc-ta"></textarea>') +
      rows('Programme des missions nécessitant la recharge complémentaire <span class="dc-req">*</span>', '<textarea id="dc-programme" class="dc-ta"></textarea>') +
      rows('Montant de recharge demandé (DT) <span class="dc-req">*</span>', inp('dc-demande', 'number', 'DT')) +
      '</tbody></table>' +
      '<datalist id="dc-eff">' + (B().eff || []).map(function (e) { return '<option value="' + esc(e[1]) + '">' + esc(e[0]) + '</option>'; }).join('') + '</datalist>' +
      '<div class="dc-note" id="dc-src-note"></div>' +
      '<div class="dc-note">Nature du carburant, prix du litre et seuil sont renseignés automatiquement à partir du véhicule. Taux de consommation : vert = conforme (seuil ± 0,5), orange = à surveiller (de seuil − 0,8 à seuil − 0,5 et de seuil + 0,5 à seuil + 0,8), rouge = dépassement ; l’observation reprend ces 3 couleurs. Les champs marqués <span class="dc-req">*</span> sont obligatoires.</div>' +
      destHtml() +
      barHtml();
    bind(); fill(); update(); applyMode(); bindDest();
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
    on('dc-logout', 'click', function () { clearTimeout(LIVE_T); delSess(); USER = null; F = null; CUR = { mode: 'new', id: null }; showLogin(); });
    on('dc-reset', 'click', function () { F = newForm(); CUR = { mode: 'new', id: null }; showForm(); });
    on('dc-save', 'click', saveAndExport);
    on('dc-hist-btn', 'click', showHistory);
    on('dc-mine-btn', 'click', showMine);
    on('dc-edit', 'click', function () { CUR.mode = 'edit'; showForm(); setLive('✏️ Modifiez les cases : enregistrement automatique', '#0369a1'); });
    on('dc-done', 'click', function () { clearTimeout(LIVE_T); commitLive(true); CUR.mode = 'locked'; showForm(); });
    on('dc-del', 'click', deleteCurrent);
    on('dc-mail', 'click', function () {
      var rec = findRecord(CUR.id); if (!rec) return;
      exportExcel(rec, function (ok, how) { setFlag(ok ? '✅ Fichier Excel téléchargé' + mailNote(how) : ''); }, { mail: true });
    });
    on('dc-xl', 'click', function () {
      var rec = findRecord(CUR.id); if (!rec) return;
      exportExcel(rec, function (ok) { setFlag(ok ? '✅ Fichier Excel téléchargé' : ''); });
    });
  }
  function update() {
    var o = calc(F);
    function put(id, v, cls) { var e = el(id); if (!e) return; e.textContent = v; var td = e.parentNode; td.className = 'calc' + (cls ? ' ' + cls : ''); }
    put('dc-c-struct', o.struct); put('dc-c-nom', o.nom); put('dc-c-cin', o.cin);
    put('dc-c-idx', isNum(o.idxDeb) ? fmt(o.idxDeb) : ''); put('dc-c-res', isNum(o.resDeb) ? fmt(o.resDeb) : '');
    put('dc-c-nat', o.nature); put('dc-c-prix', isNum(o.prix) ? fmt(o.prix, 3) : '');
    put('dc-c-dist', isNum(o.dist) ? fmt(o.dist) : ''); put('dc-c-qty', isNum(o.qty) ? fmt(o.qty, 2) : '');
    var st = statut(o.taux, o.seuil);
    put('dc-c-taux', isNum(o.taux) ? fmt(o.taux, 2) + (st ? ' — ' + st.label : '') : o.taux, st ? st.k : '');
    put('dc-c-seuil', isNum(o.seuil) ? fmt(o.seuil) : '');
    var ob = obs(o.taux, o.seuil); put('dc-c-obs', ob ? OBS_ICON[ob.k] + ' ' + ob.text : '', ob ? ob.k : '');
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
    var rec = buildRecord(null);
    CUR = { mode: 'locked', id: rec.id };
    upsertLocal(rec); pushShared(rec);
    showForm(); /* la demande passe en lecture seule : 🔒 Déjà enregistré */
    exportExcel(rec, function (ok, how) { setFlag(ok ? '✅ Demande enregistrée — fichier Excel téléchargé' + mailNote(how) : '✅ Demande enregistrée (export Excel indisponible)'); }, { mail: true });
  }
  function mailNote(how) {
    return how === 'share' ? ' — partage / e-mail ouvert avec le fichier en pièce jointe (À : ' + MAIL_TO + ' ; Cc : ' + mailCc() + ')'
      : how === 'eml' ? ' — cliquez sur le fichier « …_email.eml » téléchargé : Outlook s’ouvre avec l’Excel en pièce jointe, destinataires et observation déjà renseignés'
      : how === 'mailto' ? ' — votre messagerie s’est ouverte : joignez le fichier téléchargé' : '';
  }
  function setFlag(t) { var f = el('dc-flag'); if (f) f.textContent = t; }
  function setLive(t, color) { var e = el('dc-live'); if (e) { e.textContent = t; e.style.color = color; } }
  function buildRecord(prev) {
    var o = calc(F), now = Date.now();
    return { id: prev ? prev.id : 'dc_' + now, ts: prev ? prev.ts : new Date(now).toISOString(), _maj: now, deleted: false,
      demandeur: prev ? prev.demandeur : USER, mois: F.mois, mat: trim(F.mat), man: JSON.parse(JSON.stringify(F.man)),
      struct: o.struct, nom: o.nom, cin: o.cin, idxDeb: o.idxDeb, resDeb: o.resDeb, idxAct: F.idxAct, resAct: F.resAct, montant: F.montant, reste: F.reste,
      nature: o.nature, prix: o.prix, dist: o.dist, qty: o.qty, taux: o.taux, seuil: o.seuil, missions: trim(F.missions), programme: trim(F.programme), demande: F.demande };
  }
  function upsertLocal(rec) {
    var h = histLoad(), k = -1;
    for (var i = 0; i < h.length; i++) if (h[i].id === rec.id) { k = i; break; }
    if (k >= 0) h[k] = rec; else h.unshift(rec);
    histSave(h.slice(0, 300));
  }
  function findRecord(id) {
    var pa = window.parcAuto, l = mergeById([pa && pa.data && pa.data[DATA_KEY], histLoad()]);
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  /* enregistrement automatique pendant la correction (comme ✏️ Modifier du Suivi Carburant) */
  function scheduleLive() { clearTimeout(LIVE_T); setLive('⏳ …', '#64748b'); LIVE_T = setTimeout(function () { commitLive(false); }, 700); }
  function commitLive(final) {
    clearTimeout(LIVE_T);
    var v = validate();
    if (v.errs.length) { if (!final) setLive('⏳ En attente : ' + v.errs[0], '#9a3412'); return; }
    var prev = findRecord(CUR.id);
    if (!prev) { setLive('❌ Demande introuvable', '#dc2626'); return; }
    var rec = buildRecord(prev); upsertLocal(rec); pushShared(rec);
    setLive('✅ Enregistré ' + new Date().toLocaleTimeString('fr-FR'), '#15803d');
  }
  function deleteCurrent() {
    var rec = findRecord(CUR.id); if (!rec) return;
    if (!confirm('Supprimer la demande de ' + rec.mat + ' pour ' + rec.mois + ' ? Cette action est irréversible.')) return;
    clearTimeout(LIVE_T);
    var tomb = Object.assign({}, rec, { deleted: true, _maj: Date.now() });
    upsertLocal(tomb); pushShared(tomb);
    F = newForm(); CUR = { mode: 'new', id: null }; showForm(); setFlag('🗑️ Demande supprimée.');
  }
  function restoreF(rec) {
    var f = newForm(); f.mois = rec.mois; f.mat = rec.mat; f.idxAct = rec.idxAct; f.resAct = rec.resAct; f.montant = rec.montant; f.reste = rec.reste;
    f.missions = rec.missions || ''; f.programme = rec.programme || ''; f.demande = rec.demande;
    if (rec.man) f.man = JSON.parse(JSON.stringify(rec.man));
    else { /* ancienne demande sans valeurs manuelles : on déduit ce qui diffère des valeurs automatiques */
      F = f; var o = calc(f);
      if (rec.struct && rec.struct !== o.struct) f.man.struct = rec.struct;
      if (rec.nom && fixName(rec.nom) !== o.nom) f.man.nom = fixName(rec.nom);
      if (rec.cin && rec.cin !== o.cin) f.man.cin = rec.cin;
      if (isNum(rec.idxDeb) && rec.idxDeb !== o.idxDeb) f.man.idx = rec.idxDeb;
      if (isNum(rec.resDeb) && rec.resDeb !== o.resDeb) f.man.res = rec.resDeb;
    }
    return f;
  }
  function openRequest(rec, edit) { F = restoreF(rec); CUR = { mode: edit ? 'edit' : 'locked', id: rec.id }; showForm(); if (edit) setLive('✏️ Modifiez les cases : enregistrement automatique', '#0369a1'); }
  function barHtml() {
    var b = '<div class="dc-bar">';
    if (CUR.mode === 'new') b += '<button class="dc-btn2 dc-ok" id="dc-save">💾 Enregistrer et exporter en Excel</button><button class="dc-btn2 dc-sec" id="dc-reset">🆕 Nouvelle demande</button>';
    else if (CUR.mode === 'locked') b += '<span class="dc-lock">🔒 Déjà enregistré</span><button class="dc-btn2 dc-sec" id="dc-edit">✏️ Modifier</button><button class="dc-btn2 dc-sec dc-red" id="dc-del">🗑️ Supprimer</button><button class="dc-btn2 dc-sec" id="dc-xl">📥 Excel</button><button class="dc-btn2 dc-sec" id="dc-mail">✉️ E-mail</button><button class="dc-btn2 dc-sec" id="dc-reset">🆕 Nouvelle demande</button>';
    else b += '<span id="dc-live" style="font-size:13px;font-weight:600;color:#0369a1">✏️ Modifiez les cases : enregistrement automatique</span><button class="dc-btn2 dc-ok" id="dc-done">✔️ Terminer</button><button class="dc-btn2 dc-sec" id="dc-xl">📥 Excel</button><button class="dc-btn2 dc-sec" id="dc-mail">✉️ E-mail</button><button class="dc-btn2 dc-sec dc-red" id="dc-del">🗑️ Supprimer</button>';
    return b + '<span id="dc-flag" style="font-size:13px;color:#16a34a;font-weight:600"></span></div>';
  }
  function applyMode() {
    var frm = el('dc-form'); if (!frm) return;
    var els = frm.querySelectorAll('input,select,textarea');
    for (var i = 0; i < els.length; i++) if (els[i].id !== 'dc-dest-in') els[i].disabled = (CUR.mode === 'locked') || (CUR.mode === 'edit' && els[i].id === 'dc-mat');
  }

  /* ---------- mes demandes (chaque demandeur : ses propres demandes, modifier / supprimer) ---------- */
  function showMine() {
    body().innerHTML = '<p style="color:#64748b">Chargement…</p>';
    loadAllRequests().then(function (all) { renderMine(all.filter(function (r) { return !r.deleted && r.demandeur === USER; })); });
  }
  function renderMine(list) {
    var t = '<div class="dc-top"><div style="font-weight:800;font-size:15px">✏️ Mes demandes de complément</div><button class="dc-btn2 dc-sec" id="dc-back">← Retour au formulaire</button></div>';
    if (!list.length) t += '<p style="color:#64748b">Aucune demande enregistrée avec votre compte.</p>';
    else {
      t += '<div style="overflow:auto"><table class="dc-t"><thead><tr><th>Date</th><th>Mois</th><th>Véhicule</th><th>Utilisateur</th><th>Taux</th><th>Observation</th><th>Demandé (DT)</th><th></th></tr></thead><tbody>';
      list.forEach(function (x, i) {
        t += '<tr><td>' + esc(String(x.ts).slice(0, 10)) + '</td><td>' + esc(x.mois) + '</td><td>' + esc(x.mat) + '</td><td>' + esc(x.nom) + '</td><td>' + pill(x.taux, x.seuil) + '</td><td>' + obsPill(x.taux, x.seuil) + '</td><td style="text-align:right">' + fmt(x.demande, 3) + '</td>' +
          '<td style="white-space:nowrap"><button class="dc-btn2 dc-sec" data-e="' + i + '">✏️ Modifier</button> <button class="dc-btn2 dc-sec dc-red" data-d="' + i + '">🗑️</button></td></tr>';
      });
      t += '</tbody></table></div><div class="dc-note">Une demande enregistrée est verrouillée : ✏️ Modifier la déverrouille (enregistrement automatique des corrections).</div>';
    }
    body().innerHTML = t;
    el('dc-back').addEventListener('click', showForm);
    var be = body().querySelectorAll('button[data-e]'), bd = body().querySelectorAll('button[data-d]'), i;
    for (i = 0; i < be.length; i++) be[i].addEventListener('click', function () { openRequest(list[Number(this.getAttribute('data-e'))], true); });
    for (i = 0; i < bd.length; i++) bd[i].addEventListener('click', function () {
      var x = list[Number(this.getAttribute('data-d'))];
      if (!confirm('Supprimer la demande de ' + x.mat + ' pour ' + x.mois + ' ? Cette action est irréversible.')) return;
      var tomb = Object.assign({}, x, { deleted: true, _maj: Date.now() }); upsertLocal(tomb); pushShared(tomb); showMine();
    });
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
    r = Object.assign({}, r, { nom: fixName(r.nom) });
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
    var st1 = statut(r.taux, r.seuil);
    if (st1) { paintXl(ws.getCell('B19'), st1); ws.getCell('D19').value = st1.label; ws.getCell('D19').alignment = { horizontal: 'center' }; paintXl(ws.getCell('D19'), st1); ws.getColumn(4).width = 16; }
    [21, 22].forEach(function (n) { ws.getCell(n, 2).alignment = { wrapText: true, vertical: 'top' }; ws.getRow(n).height = 64; });
    var ob1 = obs(r.taux, r.seuil);
    var a24 = ws.getCell('A24'); a24.value = 'Observation'; a24.font = { bold: true }; a24.border = bd; a24.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };
    ws.getCell('B24').value = ob1 ? ob1.text : ''; ws.getCell('B24').border = bd; ws.getCell('C24').border = bd; ws.getCell('B24').alignment = { horizontal: 'center' };
    if (ob1) paintXl(ws.getCell('B24'), ob1);
    ws.getCell('A26').value = 'Type de carburant'; ws.getCell('B26').value = 'Prix du litre (DT)';
    [26].forEach(function (n) { [1, 2].forEach(function (c) { var x = ws.getCell(n, c); x.font = { bold: true, color: { argb: 'FFFFFFFF' } }; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } }; x.border = bd; }); });
    Object.keys(B().prices).forEach(function (k, i) { ws.getCell(27 + i, 1).value = k; ws.getCell(27 + i, 2).value = B().prices[k]; ws.getCell(27 + i, 2).numFmt = '0.000'; ws.getCell(27 + i, 1).border = bd; ws.getCell(27 + i, 2).border = bd; });
    ws.mergeCells('A30:C30'); ws.getCell('A30').value = 'Nature du carburant, prix du litre et seuil : renseignés automatiquement à partir du matricule du véhicule. Taux : vert = conforme (seuil ± 0,5), orange = à surveiller (seuil − 0,8 à seuil − 0,5 et seuil + 0,5 à seuil + 0,8), rouge = dépassement.';
    ws.getCell('A30').font = { italic: true, size: 9, color: { argb: 'FF595959' } }; ws.getCell('A30').alignment = { wrapText: true }; ws.getRow(30).height = 28;
    ws.pageSetup = { orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 1, paperSize: 9 };
    /* feuille en lecture seule : mot de passe aléatoire, non conservé */
    ws.protect(Math.random().toString(36).slice(2) + Date.now().toString(36), { spinCount: 1000 });
    return wb;
  }
  var XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  function mailText(r) {
    var ob = obs(r.taux, r.seuil);
    return ['Bonjour,', '', 'Veuillez trouver ci-joint ma demande de recharge complémentaire de carburant.', MENTION, '',
      'Demandeur : ' + r.demandeur, 'Mois : ' + r.mois, 'Véhicule : ' + r.mat + (r.nom ? ' — ' + r.nom : ''), 'Structure : ' + (r.struct || ''),
      'Taux de consommation : ' + (isNum(r.taux) ? fmt(r.taux, 2) + ' L/100 km' : (r.taux || '')) + (isNum(r.seuil) ? ' — seuil ' + fmt(r.seuil) : ''),
      'Observation : ' + (ob ? OBS_ICON[ob.k] + ' ' + ob.text : '—'),
      'Montant de recharge demandé : ' + fmt(r.demande, 3) + ' DT', '', 'Cordialement,', r.demandeur].join('\n');
  }
  function mailHtml(r) {
    var ob = obs(r.taux, r.seuil), c = ob ? OBS_HEX[ob.k] : '#334155', ln = function (a, b) { return '<tr><td style="padding:2px 14px 2px 0;color:#475569">' + a + '</td><td style="padding:2px 0"><b>' + b + '</b></td></tr>'; };
    return '<html><body style="font-family:Calibri,Arial,sans-serif;font-size:14px;color:#0f172a"><p>Bonjour,</p><p>Veuillez trouver ci-joint ma demande de recharge complémentaire de carburant.<br><b>' + MENTION + '</b></p><table style="border-collapse:collapse">' +
      ln('Demandeur', esc(r.demandeur)) + ln('Mois', esc(r.mois)) + ln('Véhicule', esc(r.mat) + (r.nom ? ' — ' + esc(r.nom) : '')) + ln('Structure', esc(r.struct || '')) +
      ln('Taux de consommation', (isNum(r.taux) ? fmt(r.taux, 2) + ' L/100 km' : esc(r.taux || '')) + (isNum(r.seuil) ? ' <span style="font-weight:normal">— seuil ' + fmt(r.seuil) + '</span>' : '')) +
      '<tr><td style="padding:2px 14px 2px 0;color:#475569">Observation</td><td style="padding:2px 0"><b style="color:' + c + ';font-size:15px">' + (ob ? '&#9679; ' + esc(ob.text) : '—') + '</b></td></tr>' +
      ln('Montant de recharge demandé', fmt(r.demande, 3) + ' DT') + '</table><p>Cordialement,<br>' + esc(r.demandeur) + '</p></body></html>';
  }
  /* corps de l'e-mail dessiné en image : le texte ne peut pas être retouché dans Outlook */
  function mailImage(r) {
    var ob = obs(r.taux, r.seuil), W = 640, cv = document.createElement('canvas'), x = cv.getContext('2d'), ops = [], y = 30;
    function font(b) { return (b ? 'bold ' : '') + '15px Calibri, Arial, sans-serif'; }
    function put(t, px, b, color, max) {
      x.font = font(b);
      var line = '';
      String(t).split(/\s+/).forEach(function (w) {
        var essai = line ? line + ' ' + w : w;
        if (line && x.measureText(essai).width > max) { ops.push([line, px, y, b, color]); y += 22; line = w; } else line = essai;
      });
      ops.push([line, px, y, b, color]);
    }
    function ligne(t, b, color) { put(t, 16, b, color || '#0f172a', W - 32); y += 24; }
    var dot = null;
    ligne('Bonjour,'); y += 10;
    ligne('Veuillez trouver ci-joint ma demande de recharge complémentaire de carburant.');
    ligne(MENTION, true); y += 10;
    [['Demandeur', r.demandeur], ['Mois', r.mois], ['Véhicule', r.mat + (r.nom ? ' — ' + r.nom : '')], ['Structure', r.struct || ''],
     ['Taux de consommation', (isNum(r.taux) ? fmt(r.taux, 2) + ' L/100 km' : (r.taux || '')) + (isNum(r.seuil) ? ' — seuil ' + fmt(r.seuil) : '')],
     ['Observation', ob ? ob.text : '—'], ['Montant de recharge demandé', fmt(r.demande, 3) + ' DT']].forEach(function (l) {
      var o = l[0] === 'Observation' && ob;
      put(l[0], 16, false, '#475569', 220);
      if (o) dot = [258, y - 5, OBS_HEX[ob.k]];
      put(l[1], o ? 270 : 252, true, o ? OBS_HEX[ob.k] : '#0f172a', W - 290); y += 24;
    });
    y += 10; ligne('Cordialement,'); ligne(r.demandeur);
    cv.width = W * 2; cv.height = y * 2; x.scale(2, 2);
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, y);
    ops.forEach(function (o) { x.font = font(o[3]); x.fillStyle = o[4]; x.fillText(o[0], o[1], o[2]); });
    if (dot) { x.fillStyle = dot[2]; x.beginPath(); x.arc(dot[0], dot[1], 6, 0, 2 * Math.PI); x.fill(); }
    return { b64: cv.toDataURL('image/png').split(',')[1], w: W, h: y };
  }
  function isMobile() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || !!(navigator.userAgentData && navigator.userAgentData.mobile); }
  /* ---- message .eml (RFC 822) avec le classeur Excel en pièce jointe ; X-Unsent: 1 = brouillon modifiable dans Outlook ---- */
  function utf8(str) { return new TextEncoder().encode(str); }
  function b64(bytes) {
    var bin = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(bin);
  }
  function wrap76(b) { return (b.match(/.{1,76}/g) || []).join('\r\n'); }
  /* mot(s) encodé(s) RFC 2047, découpés sans couper un caractère UTF-8 */
  function encWords(str) {
    var out = [], cur = '', len = 0;
    Array.from(String(str)).forEach(function (ch) {
      var n = utf8(ch).length;
      if (len + n > 36) { out.push(cur); cur = ''; len = 0; }
      cur += ch; len += n;
    });
    if (cur) out.push(cur);
    return out.map(function (w) { return '=?UTF-8?B?' + b64(utf8(w)) + '?='; }).join('\r\n ');
  }
  async function buildEml(r, blob, fname, subject, text) {
    var bytes = new Uint8Array(await blob.arrayBuffer()), bd = '----=_DC_' + Date.now().toString(36);
    var bd2 = '----=_ALT_' + Date.now().toString(36);
    var h = ['X-Unsent: 1', 'To: ' + MAIL_TO, 'Cc: ' + mailCc().split(', ').join(',\r\n '), 'Subject: ' + encWords(subject), 'MIME-Version: 1.0', 'Content-Type: multipart/mixed; boundary="' + bd + '"', ''];
    var htmlPart, bd3 = '----=_REL_' + Date.now().toString(36);
    try {
      var img = mailImage(r);
      var page = '<html><body><img src="cid:corps@dc" width="' + img.w + '" height="' + img.h + '" alt="Demande de recharge complémentaire"></body></html>';
      htmlPart = ['Content-Type: multipart/related; boundary="' + bd3 + '"', '',
        '--' + bd3, 'Content-Type: text/html; charset="UTF-8"', 'Content-Transfer-Encoding: base64', '', wrap76(b64(utf8(page))), '',
        '--' + bd3, 'Content-Type: image/png', 'Content-Transfer-Encoding: base64', 'Content-ID: <corps@dc>', 'Content-Disposition: inline; filename="message.png"', '', wrap76(img.b64), '', '--' + bd3 + '--'];
    } catch (e) { /* image impossible : corps en texte */
      htmlPart = ['Content-Type: text/html; charset="UTF-8"', 'Content-Transfer-Encoding: base64', '', wrap76(b64(utf8(mailHtml(r))))];
    }
    var body = [
      '--' + bd, 'Content-Type: multipart/alternative; boundary="' + bd2 + '"', '',
      '--' + bd2, 'Content-Type: text/plain; charset="UTF-8"', 'Content-Transfer-Encoding: base64', '', wrap76(b64(utf8(text))), '',
      '--' + bd2].concat(htmlPart, ['', '--' + bd2 + '--', '',
      '--' + bd, 'Content-Type: ' + XLSX_MIME + ';', ' name="' + encWords(fname) + '"', 'Content-Transfer-Encoding: base64',
      'Content-Disposition: attachment;', ' filename="' + encWords(fname) + '"', '', wrap76(b64(bytes)), '', '--' + bd + '--', '']);
    return new Blob([h.concat(body).join('\r\n')], { type: 'message/rfc822' });
  }
  function saveBlob(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  /* téléphone : partage du système (fichier joint) ; PC : fichier .eml à ouvrir (Outlook, fichier joint) ; dernier recours : mailto sans pièce jointe */
  async function sendMail(r, blob, fname) {
    var subject = 'Demande de recharge complémentaire carburant — ' + r.mat + ' — ' + r.mois, text = mailText(r);
    if (isMobile()) {
      try {
        var file = new File([blob], fname, { type: XLSX_MIME });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: subject, text: text }); return 'share'; }
          catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
        }
      } catch (e) { }
    }
    try {
      var eml = await buildEml(r, blob, fname, subject, text);
      setTimeout(function () { saveBlob(eml, fname.replace(/\.xlsx$/i, '') + '_email.eml'); }, 400); /* après le téléchargement Excel */
      return 'eml';
    } catch (e) { console.warn('[DemandeComplement] .eml impossible :', e); }
    var a = document.createElement('a');
    a.href = 'mailto:' + encodeURIComponent(MAIL_TO).replace(/%40/g, '@') + '?cc=' + encodeURIComponent(mailCc()).replace(/%40/g, '@') + '&subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text + '\n\n[Joindre le fichier téléchargé : ' + fname + ']');
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
    return 'mailto';
  }
  function exportExcel(r, cb, opt) {
    loadExcelJS(function (ok) {
      if (!ok) { alert('Export Excel impossible : bibliothèque ExcelJS non chargée (connexion ?).'); cb(false); return; }
      buildWorkbook(window.ExcelJS, r).xlsx.writeBuffer().then(function (buf) {
        var blob = new Blob([buf], { type: XLSX_MIME }), fname = 'Demande_Complement_' + r.mat + '_' + r.mois.replace(/\s+/g, '_') + '.xlsx';
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname;
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        if (opt && opt.mail) sendMail(r, blob, fname).then(function (how) { cb(true, how); }, function () { cb(true, 'none'); });
        else cb(true);
      }, function (e) { console.error(e); alert('Export Excel impossible : ' + e.message); cb(false); });
    });
  }

  /* ---------- données partagées (fusion par identifiant) ---------- */
  function canHistory() { return HIST_USERS.indexOf(USER) >= 0; }
  function stamp(r) { return r._maj || Date.parse(r.ts) || 0; }
  function mergeById(lists) {
    var by = {};
    lists.forEach(function (l) { (l || []).forEach(function (r) { if (!r || !r.id) return; var c = by[r.id]; if (!c || stamp(r) >= stamp(c)) by[r.id] = r; }); });
    return Object.keys(by).map(function (k) { var r = by[k]; if (r.nom) r.nom = fixName(r.nom); return r; }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
  }
  /* ajoute la demande aux données partagées après avoir relu le cloud, pour ne pas écraser les demandes des autres appareils */
  async function pushShared(rec) {
    var pa = window.parcAuto; if (!pa || !pa.data) return false;
    var cloud = null;
    try { if (typeof pa.readFromCloud === 'function') cloud = await pa.readFromCloud(); } catch (e) { }
    pa.data[DATA_KEY] = mergeById([cloud && cloud[DATA_KEY], pa.data[DATA_KEY], histLoad(), [rec]]);
    try { if (typeof pa.saveData === 'function') pa.saveData(); return true; } catch (e) { return false; }
  }
  /* écrit plusieurs demandes (ex. suppression de l'historique) en une seule relecture du cloud */
  async function pushSharedMany(recs) {
    var pa = window.parcAuto; if (!pa || !pa.data) return false;
    var cloud = null;
    try { if (typeof pa.readFromCloud === 'function') cloud = await pa.readFromCloud(); } catch (e) { }
    pa.data[DATA_KEY] = mergeById([cloud && cloud[DATA_KEY], pa.data[DATA_KEY], histLoad(), recs]);
    try { if (typeof pa.saveData === 'function') pa.saveData(); return true; } catch (e) { return false; }
  }
  async function loadAllRequests() {
    var pa = window.parcAuto, cloud = null;
    try { if (pa && typeof pa.readFromCloud === 'function') cloud = await pa.readFromCloud(); } catch (e) { }
    var local = (pa && pa.data && pa.data[DATA_KEY]) || [];
    var all = mergeById([cloud && cloud[DATA_KEY], local, histLoad()]);
    /* demandes présentes sur cet appareil mais absentes du cloud : on les republie */
    var inCloud = {}; ((cloud && cloud[DATA_KEY]) || []).forEach(function (r) { inCloud[r.id] = stamp(r); });
    var missing = cloud ? all.filter(function (r) { return inCloud[r.id] == null || inCloud[r.id] < stamp(r); }) : [];
    if (missing.length && pa && pa.data) { pa.data[DATA_KEY] = all; try { pa.saveData(); } catch (e) { } }
    else if (pa && pa.data && all.length > local.length) pa.data[DATA_KEY] = all;
    return all;
  }

  /* ---------- historique (71342 / 71348 uniquement) ---------- */
  var HIST_ALL = [], HIST_MONTH = '';
  function showHistory() {
    if (!canHistory()) return;
    body().innerHTML = '<p style="color:#64748b">Chargement de l’historique…</p>';
    loadAllRequests().then(function (all) { HIST_ALL = all.filter(function (r) { return !r.deleted; }); if (!HIST_MONTH || !monthsIn(all).length) HIST_MONTH = ''; renderHistory(); });
  }
  /* supprime les demandes affichées (mois choisi, ou tous les mois) : même principe que 🗑️ Supprimer d'une demande (pierre tombale) */
  function deleteHistory() {
    if (!canHistory()) return;
    var list = histFiltered(); if (!list.length) return;
    var scope = HIST_MONTH ? 'du mois ' + HIST_MONTH : 'de TOUS les mois';
    if (!confirm('Supprimer l’historique ' + scope + ' (' + list.length + ' demande(s) de tous les demandeurs) ?\n\nPensez à l’exporter en Excel avant. Cette action est irréversible.')) return;
    if (!confirm('Dernière confirmation : supprimer définitivement ' + list.length + ' demande(s) ?')) return;
    var now = Date.now();
    var tombs = list.map(function (r, i) { return Object.assign({}, r, { deleted: true, _maj: now + i }); });
    tombs.forEach(upsertLocal);
    var gone = {}; tombs.forEach(function (t) { gone[t.id] = 1; });
    HIST_ALL = HIST_ALL.filter(function (r) { return !gone[r.id]; });
    if (HIST_MONTH && monthsIn(HIST_ALL).indexOf(HIST_MONTH) < 0) HIST_MONTH = '';
    renderHistory();
    pushSharedMany(tombs);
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
      '<button class="dc-btn2 dc-sec dc-red" id="dc-hdel"' + (list.length ? '' : ' disabled') + '>🗑️ Supprimer l’historique</button>' +
      '<span style="font-size:13px;color:#334155"><b>' + list.length + '</b> demande(s) — total demandé : <b>' + fmt(tot, 3) + ' DT</b></span></div>';
    if (!list.length) t += '<p style="color:#64748b">Aucune demande enregistrée.</p>';
    else {
      t += '<div style="overflow:auto;max-height:55vh"><table class="dc-t"><thead><tr><th>Date</th><th>Mois</th><th>Demandeur</th><th>Véhicule</th><th>Structure</th><th>Utilisateur</th><th>Taux</th><th>Seuil</th><th>Observation</th><th>Demandé (DT)</th><th></th></tr></thead><tbody>';
      list.forEach(function (x, i) {
        t += '<tr><td>' + esc(String(x.ts).slice(0, 10)) + '</td><td>' + esc(x.mois) + '</td><td>' + esc(x.demandeur) + '</td><td>' + esc(x.mat) + '</td><td>' + esc(x.struct) + '</td><td>' + esc(x.nom) + '</td>' +
          '<td>' + pill(x.taux, x.seuil) + '</td><td>' + (isNum(x.seuil) ? fmt(x.seuil) : '') + '</td><td>' + obsPill(x.taux, x.seuil) + '</td><td style="text-align:right">' + fmt(x.demande, 3) + '</td>' +
          '<td style="white-space:nowrap"><button class="dc-btn2 dc-sec" data-x="' + i + '">📥</button></td></tr>';
      });
      t += '</tbody></table></div>';
    }
    body().innerHTML = t;
    el('dc-back').addEventListener('click', showForm);
    el('dc-hmois').addEventListener('change', function () { HIST_MONTH = this.value; renderHistory(); });
    var ex = el('dc-hexport'); if (ex) ex.addEventListener('click', exportHistory);
    var dh = el('dc-hdel'); if (dh) dh.addEventListener('click', deleteHistory);
    var bs = body().querySelectorAll('button[data-x]');
    for (var i = 0; i < bs.length; i++) bs[i].addEventListener('click', function () { exportExcel(list[Number(this.getAttribute('data-x'))], function () { }); });
  }

  /* export de l'historique : une colonne par demande + TOTAL (même feuille « Demande recharge »), totaux par division, liste à plat */
  function colL(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function buildHistoryWorkbook(ExcelJSLib, recs, label) {
    recs = recs.map(function (r) { return Object.assign({}, r, { nom: fixName(r.nom) }); });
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
    var xo = ws.getCell(24, 1); xo.value = 'Observation'; xo.font = { bold: true }; xo.fill = gray; xo.border = bd; for (var c2o = 2; c2o <= tc; c2o++) ws.getCell(24, c2o).border = bd;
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
      paintXl(ws.getCell(19, c3), statut(r.taux, r.seuil));
      var obh = obs(r.taux, r.seuil); ws.getCell(24, c3).value = obh ? obh.text : ''; ws.getCell(24, c3).alignment = { horizontal: 'center' }; if (obh) paintXl(ws.getCell(24, c3), obh);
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
    var w2 = wb.addWorksheet('Totaux'); w2.columns = [{ width: 52 }, { width: 13 }, { width: 22 }, { width: 13 }, { width: 17 }, { width: 13 }, { width: 17 }, { width: 13 }, { width: 17 }, { width: 13 }, { width: 17 }];
    w2.mergeCells('A1:I1'); var t2 = w2.getCell('A1'); t2.value = 'TOTAUX DES COMPLÉMENTS DEMANDÉS — ' + label; t2.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } }; t2.fill = TF; t2.alignment = { horizontal: 'center' }; w2.getRow(1).height = 26;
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
    var divOf = function (r) { return String(r.struct || '').split(' / ')[0]; };
    var natures = Object.keys(B().prices); recs.forEach(function (r) { if (r.nature && natures.indexOf(r.nature) < 0) natures.push(r.nature); });
    /* répartition par division (ou structure) et par nature de carburant : demandes et montant demandé pour chaque nature */
    function cross(startRow, title, keyFn) {
      var nc = 1 + natures.length * 2 + 2, by = {}, order = [];
      recs.forEach(function (r) { var k = keyFn(r) || '—'; if (!by[k]) { by[k] = {}; order.push(k); } var nat = r.nature || '—'; var o = by[k][nat] = by[k][nat] || { n: 0, m: 0 }; o.n++; if (isNum(r.demande)) o.m += r.demande; });
      order.sort();
      w2.mergeCells(startRow, 1, startRow, nc); var th = w2.getCell(startRow, 1); th.value = title; th.font = { bold: true, size: 12 }; th.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8EA9DB' } };
      var hr = startRow + 1, h2 = startRow + 2;
      w2.getCell(hr, 1).value = title.toLowerCase().indexOf('structure') >= 0 ? 'Structure (division / subdivision)' : 'Division'; w2.mergeCells(hr, 1, h2, 1);
      natures.forEach(function (nt, i) { var c0 = 2 + i * 2; w2.mergeCells(hr, c0, hr, c0 + 1); w2.getCell(hr, c0).value = nt; w2.getCell(h2, c0).value = 'Demandes'; w2.getCell(h2, c0 + 1).value = 'Montant (DT)'; });
      var ct = 2 + natures.length * 2; w2.mergeCells(hr, ct, hr, ct + 1); w2.getCell(hr, ct).value = 'TOTAL'; w2.getCell(h2, ct).value = 'Demandes'; w2.getCell(h2, ct + 1).value = 'Montant (DT)';
      for (var rr0 = hr; rr0 <= h2; rr0++) for (var cc = 1; cc <= nc; cc++) { var hc = w2.getCell(rr0, cc); hc.font = { bold: true, color: { argb: 'FFFFFFFF' } }; hc.fill = HF; hc.border = bd; hc.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; }
      var r0 = h2 + 1, rr = r0;
      order.forEach(function (k) {
        w2.getCell(rr, 1).value = k; w2.getCell(rr, 1).border = bd;
        var tn = 0, tm = 0;
        natures.forEach(function (nt, i) { var o = by[k][nt] || { n: 0, m: 0 }, c0 = 2 + i * 2; tn += o.n; tm += o.m;
          w2.getCell(rr, c0).value = o.n || null; w2.getCell(rr, c0 + 1).value = o.n ? o.m : null; w2.getCell(rr, c0 + 1).numFmt = '#,##0.000';
          w2.getCell(rr, c0).border = bd; w2.getCell(rr, c0 + 1).border = bd; });
        var lc1 = colL(2), cols = [], colsM = []; natures.forEach(function (nt, i) { cols.push(colL(2 + i * 2) + rr); colsM.push(colL(3 + i * 2) + rr); });
        w2.getCell(rr, ct).value = { formula: 'SUM(' + cols.join(',') + ')', result: tn }; w2.getCell(rr, ct + 1).value = { formula: 'SUM(' + colsM.join(',') + ')', result: tm }; w2.getCell(rr, ct + 1).numFmt = '#,##0.000';
        w2.getCell(rr, ct).font = { bold: true }; w2.getCell(rr, ct + 1).font = { bold: true }; w2.getCell(rr, ct).border = bd; w2.getCell(rr, ct + 1).border = bd;
        rr++;
      });
      w2.getCell(rr, 1).value = 'TOTAL';
      for (var c5 = 2; c5 <= nc; c5++) {
        var tot = 0; order.forEach(function (k) { var idx = Math.floor((c5 - 2) / 2), isM = (c5 - 2) % 2 === 1, nt = natures[idx]; if (nt === undefined) { Object.keys(by[k]).forEach(function (q) { tot += isM ? by[k][q].m : by[k][q].n; }); } else { var o = by[k][nt]; if (o) tot += isM ? o.m : o.n; } });
        var tc = w2.getCell(rr, c5); tc.value = { formula: 'SUM(' + colL(c5) + r0 + ':' + colL(c5) + (rr - 1) + ')', result: tot }; if ((c5 - 2) % 2 === 1) tc.numFmt = '#,##0.000';
      }
      for (var c6 = 1; c6 <= nc; c6++) { var x = w2.getCell(rr, c6); x.font = { bold: true }; x.border = bd; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } }; }
      return rr + 2;
    }
    var nx = 3;
    nx = cross(nx, 'RÉPARTITION PAR DIVISION ET PAR NATURE DE CARBURANT', divOf);
    nx = cross(nx, 'RÉPARTITION PAR STRUCTURE (division / subdivision) ET PAR NATURE DE CARBURANT', function (r) { return r.struct; });
    nx = table(nx, 'Par nature de carburant', function (r) { return r.nature; });
    nx = table(nx, 'Par division', divOf);
    nx = table(nx, 'Par structure (division / subdivision)', function (r) { return r.struct; });
    table(nx, 'Par demandeur', function (r) { return r.demandeur; });

    /* liste à plat */
    var w3 = wb.addWorksheet('Liste', { views: [{ state: 'frozen', ySplit: 1 }] });
    var h3 = ['Date', 'Mois', 'Demandeur', 'Véhicule', 'Structure', 'Utilisateur', 'Index début', 'Index actuel', 'Distance (km)', 'Litres', 'Taux (L/100 km)', 'Seuil', 'Observation', 'Montant consommé (DT)', 'Reste carte (DT)', 'Montant demandé (DT)', 'Missions accomplies', 'Programme des missions'];
    [12, 18, 22, 13, 40, 24, 12, 12, 12, 10, 12, 8, 14, 14, 12, 14, 50, 50].forEach(function (w, i) { w3.getColumn(i + 1).width = w; });
    h3.forEach(function (h, i) { var x = w3.getCell(1, i + 1); x.value = h; x.font = { bold: true, color: { argb: 'FFFFFFFF' } }; x.fill = HF; x.border = bd; x.alignment = { wrapText: true, vertical: 'middle' }; });
    w3.getRow(1).height = 32;
    recs.forEach(function (r, i) {
      [String(r.ts).slice(0, 10), r.mois, r.demandeur, r.mat, r.struct, r.nom, v(r.idxDeb), v(r.idxAct), v(r.dist), v(r.qty), isNum(r.taux) ? r.taux : (r.taux || null), v(r.seuil), (obs(r.taux, r.seuil) || {}).text || null, v(r.montant), v(r.reste), v(r.demande), r.missions, r.programme].forEach(function (val, j) {
        var x = w3.getCell(i + 2, j + 1); x.value = val; x.border = bd; if (j === 9 || j === 10) x.numFmt = '0.00'; if (j === 16 || j === 17) x.alignment = { wrapText: true, vertical: 'top' };
        if (j === 10 || j === 12) paintXl(x, statut(r.taux, r.seuil));
      });
    });
    w3.autoFilter = { from: { row: 1, column: 1 }, to: { row: Math.max(1, recs.length + 1), column: h3.length } };
    [w2, w3].forEach(function (w) { w.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 }; });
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

  window.DemandeComplement = { open: openModal, _calc: calc, _effFind: effFind, _buildWorkbook: buildWorkbook, _buildHistoryWorkbook: buildHistoryWorkbook, _findVeh: findVeh };
  if (typeof module !== 'undefined' && module.exports) module.exports = window.DemandeComplement;
})();
