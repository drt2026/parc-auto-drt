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
    ['175-70-14', 'KANGO, BERLINGO, PARTNER, FORD FIGO, POLO'], ['185-R14', 'Mitsubishi'], ['195-14', 'FORD (Rang)'],
    ['195-65-15', 'CADY, GOLF'], ['215-(70)-15', 'Ford Ranger, JUMPY'], ['700-16', 'TOYOTA'],
    ['185-65-15', 'NEMO, Expresse, Fiorino, BIPPER'], ['245-70-16 MZ', 'MAZDA']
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
    lists.forEach(function (l) { (l || []).forEach(function (r) { if (!r || !r.id) return; var c = by[r.id]; if (!c || stamp(r) >= stamp(c)) by[r.id] = r; }); });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
  }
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
  function refOptions() {
    var p = pa(), sp = p && p.data && p.data.stockPneus, list = [];
    if (sp && sp.references && sp.references.length) sp.references.forEach(function (r) { list.push([r.dimension, r.modeles || '']); });
    else list = FALLBACK.slice();
    return list.sort(function (a, b) { return a[0].localeCompare(b[0]); });
  }
  function vehicleInfo(mat) {
    var p = pa(), v = p && p.data && Array.isArray(p.data.vehicles) ? p.data.vehicles : [];
    return v.find(function (x) { return (x.matricule || x.immat) === mat; }) || null;
  }

  var USER = null, ERR = null;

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
  function close() { document.getElementById('dp-overlay').classList.remove('active'); }
  function backToMenu() {
    close();
    if (typeof window.openTravauxModal === 'function') {
      window.openTravauxModal();
      if (typeof window._tr2Screen === 'function') window._tr2Screen('hub');
    }
  }
  function fail(m) { ERR.textContent = m; ERR.classList.add('show'); }

  function showForm() {
    var bd = document.getElementById('dp-bd');
    var mats = (window.TravauxAuth && typeof window.TravauxAuth.vehiclesFor === 'function') ? (window.TravauxAuth.vehiclesFor(USER) || []) : [];
    var matField = mats.length
      ? '<select id="dp-mat"><option value="">— Choisir votre véhicule —</option>' + mats.map(function (m) { return '<option value="' + esc(m) + '">' + esc(m) + '</option>'; }).join('') + '</select>'
      : '<input id="dp-mat" placeholder="Ex: 17-353430">';
    bd.innerHTML =
      '<div class="dp-err" id="dp-err"></div>' +
      '<div class="dp-f"><label>Demandeur</label><input value="' + esc(USER) + '" readonly style="background:#f1f5f9"></div>' +
      '<div class="dp-row"><div class="dp-f"><label>Matricule véhicule *</label>' + matField + '</div>' +
      '<div class="dp-f"><label>Marque</label><input id="dp-marq" readonly style="background:#f1f5f9" placeholder="Auto"></div></div>' +
      '<div class="dp-f"><label>Référence pneu *</label><select id="dp-ref"><option value="">— Choisir la référence —</option>' +
      refOptions().map(function (r) { return '<option value="' + esc(r[0]) + '">' + esc(r[0]) + (r[1] ? ' — ' + esc(r[1]) : '') + '</option>'; }).join('') + '</select></div>' +
      '<div class="dp-row"><div class="dp-f"><label>Quantité *</label><input id="dp-qte" type="number" min="1" max="6" value="1"></div>' +
      '<div class="dp-f"><label>Date *</label><input id="dp-date" type="date" value="' + todayISO() + '"></div></div>' +
      '<div class="dp-row"><div class="dp-f"><label>Index kilométrique</label><input id="dp-km" type="number" min="0"></div>' +
      '<div class="dp-f"><label>Motif *</label><select id="dp-motif">' + MOTIFS.map(function (m) { return '<option>' + m + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="dp-f"><label>Observations</label><textarea id="dp-obs" rows="2" placeholder="Position des pneus, état..."></textarea></div>' +
      '<button class="dp-btn dp-pri" id="dp-send">📨 Envoyer la demande</button>' +
      '<button class="dp-btn dp-sec" id="dp-hist">📁 Mes demandes de pneus</button>' +
      '<button class="dp-btn dp-sec" id="dp-menu">🏠 Menu principal</button>';
    ERR = document.getElementById('dp-err');
    document.getElementById('dp-mat').addEventListener('change', function () {
      var v = vehicleInfo(this.value.trim()); document.getElementById('dp-marq').value = v ? (v.marque || '') : '';
    });
    document.getElementById('dp-menu').addEventListener('click', backToMenu);
    document.getElementById('dp-hist').addEventListener('click', showHistory);
    document.getElementById('dp-send').addEventListener('click', send);
  }

  async function send() {
    var mat = document.getElementById('dp-mat').value.trim(), ref = document.getElementById('dp-ref').value;
    var qte = parseInt(document.getElementById('dp-qte').value, 10), date = document.getElementById('dp-date').value;
    if (!mat) return fail('Le matricule du véhicule est obligatoire.');
    if (!ref) return fail('Choisissez la référence du pneu.');
    if (!qte || qte < 1) return fail('La quantité doit être au moins 1.');
    if (!date) return fail('La date est obligatoire.');
    var btn = document.getElementById('dp-send'); btn.disabled = true; btn.textContent = 'Envoi…';
    var p = pa();
    var all = await loadAll();
    var info = {}; // division : reprise de la fiche du véhicule (aucune modification de demande_travaux_v2.js)
    var v = vehicleInfo(mat);
    var now = Date.now();
    var rec = {
      id: 'dp_' + now, numero: nextNumero(all), nom: USER,
      division: (v && (v.division || v.structure)) || '', matricule: mat, marque: (v && v.marque) || document.getElementById('dp-marq').value || '',
      date: date, km: document.getElementById('dp-km').value || '', reference: ref, quantite: qte,
      motif: document.getElementById('dp-motif').value, observations: document.getElementById('dp-obs').value.trim(),
      statut: 'EN ATTENTE', commentaire: '', ts: new Date(now).toISOString(), _maj: now
    };
    var ok = await pushShared(rec);
    var bd = document.getElementById('dp-bd');
    bd.innerHTML = '<div style="text-align:center;padding:14px 0"><div style="font-size:46px">' + (ok ? '✅' : '⚠️') + '</div>' +
      '<h3 style="margin:8px 0 4px;color:#1e293b">' + (ok ? 'Demande envoyée !' : 'Enregistrée sur cet appareil') + '</h3>' +
      '<div style="font-weight:700;color:#0f766e;font-size:18px">N° ' + esc(rec.numero) + '</div>' +
      '<p style="color:#64748b;font-size:13px">' + (ok ? 'Elle est enregistrée automatiquement dans la gestion de stock pneu et sera traitée par le chef de parc.' : 'La synchronisation a échoué : rouvrez « Mes demandes de pneus » avec une connexion pour la republier.') + '</p></div>' +
      '<button class="dp-btn dp-pri" id="dp-new">➕ Nouvelle demande</button>' +
      '<button class="dp-btn dp-sec" id="dp-hist2">📁 Mes demandes de pneus</button>' +
      '<button class="dp-btn dp-sec" id="dp-menu2">🏠 Menu principal</button>';
    document.getElementById('dp-new').addEventListener('click', showForm);
    document.getElementById('dp-hist2').addEventListener('click', showHistory);
    document.getElementById('dp-menu2').addEventListener('click', backToMenu);
  }

  async function showHistory() {
    var bd = document.getElementById('dp-bd');
    bd.innerHTML = '<p style="text-align:center;color:#64748b">Chargement…</p>';
    var all = (await loadAll()).filter(function (r) { return r.nom === USER; });
    // republier les demandes présentes localement mais absentes du cloud
    var p = pa(); if (p && typeof p.saveData === 'function' && all.length) { try { localSave(all); } catch (e) { } }
    bd.innerHTML = (all.length ? all.map(function (r) {
      var cls = r.statut === 'VALIDÉE' ? 'dp-ok' : r.statut === 'REJETÉE' ? 'dp-ko' : 'dp-wait';
      var lbl = r.statut === 'VALIDÉE' ? '✅ Validée' : r.statut === 'REJETÉE' ? '❌ Rejetée' : '⏳ En attente';
      return '<div class="dp-card"><div style="display:flex;justify-content:space-between"><strong>' + esc(r.numero) + '</strong><span class="dp-st ' + cls + '">' + lbl + '</span></div>' +
        '<div>' + esc(r.matricule) + ' · ' + esc(r.reference) + ' × ' + (r.quantite || 1) + '</div>' +
        '<div style="color:#64748b">' + fmtDate(r.date) + ' — ' + esc(r.motif || '') + '</div>' +
        (r.commentaire ? '<div style="margin-top:4px;color:#475569">💬 ' + esc(r.commentaire) + '</div>' : '') + '</div>';
    }).join('') : '<p style="text-align:center;color:#94a3b8">Aucune demande de pneus.</p>') +
      '<button class="dp-btn dp-pri" id="dp-new3">➕ Nouvelle demande</button><button class="dp-btn dp-sec" id="dp-menu3">🏠 Menu principal</button>';
    document.getElementById('dp-new3').addEventListener('click', showForm);
    document.getElementById('dp-menu3').addEventListener('click', backToMenu);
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
  window.DemandePneus = { open: open };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();
})();
