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
  function renderBlock() {
    var b = ensureBlock(); if (!b) return;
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
      return '<div class="tr2v-card" style="border-color:#99f6e4"><div class="tr2v-card-hd"><span class="tr2v-card-num">🛞 ' + esc(d.numero) + '</span><span class="tr2v-card-date">' + fmtDate(d.date) + '</span></div>' +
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
      return '<div style="padding:4px 0;border-bottom:1px solid #e2e8f0;">' + (d.statut === 'VALIDÉE' ? '✅' : '❌') + ' <strong>' + esc(d.numero) + '</strong> · ' + esc(d.nom) + ' · ' + esc(d.matricule) + ' · ' + esc(d.reference) + ' × ' + (d.quantite || 1) + (d.commentaire ? ' · 💬 ' + esc(d.commentaire) : '') + '</div>';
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
    if (a === 'ok' || a === 'ko') decide(btn.getAttribute('data-id'), a === 'ok');
  }
  // Surveillance : affiche le bloc dès que l'écran validateur est ouvert, actualise toutes les ~25 s
  setInterval(function () { if (ensureBlock()) { if (!document.getElementById('dpv-box').dataset.init) { document.getElementById('dpv-box').dataset.init = '1'; renderBlock(); } refreshValidator(false); } }, 4000);
  // Bouton « 🔄 Actualiser » existant du validateur : actualise aussi les demandes de pneus
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#tr2v-refresh-btn')) setTimeout(function () { refreshValidator(true); }, 400); });

  window.DemandePneus = { open: open };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();
})();
