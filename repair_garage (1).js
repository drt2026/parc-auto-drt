/* ==========================================================================
   GARAGE DES RÉPARATIONS — Parc Auto DRT Sfax — Tunisie Telecom
   BLOC ADDITIF — ne modifie AUCUNE fonction existante du code de base.
   Ajoute à l'onglet Réparations :
     • un champ « Garage » dans le formulaire d'intervention, avec un bouton
       « ➕ Garage » qui ouvre une fenêtre pour ajouter / modifier / supprimer
       les garages (nom, ville, téléphone) ;
     • une colonne « Garage » dans l'historique des réparations.
   Données : parcAuto.data.garages = [{id, nom, ville, tel, supprime?}]
             chaque réparation reçoit  garageId  et  garage (nom).
   Les enveloppes ci-dessous (saveRepair, editRepair, renderRepairsTable)
   appellent d'abord la fonction d'origine, puis complètent.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__repairGarageLoaded) return;
  window.__repairGarageLoaded = true;

  var LS_KEY = 'rg_garages_v1';
  var SEED = ['SOREM', 'SIAS', 'IDEAL AUTO', 'STE Vega Sud'];   // fournisseurs déjà utilisés (suivi des travaux)

  function pa() { return window.parcAuto; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function uid() { return 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function toast(m, t) { var p = pa(); if (p && typeof p.showToast === 'function') p.showToast(m, t || 'success'); else alert(m); }
  function save() { var p = pa(); try { localStorage.setItem(LS_KEY, JSON.stringify(p.data.garages || [])); } catch (e) { } if (p && typeof p.saveData === 'function') return p.saveData(); }

  // Liste des garages : fusion données de l'application + copie locale (par identifiant), puis amorçage unique
  function garages() {
    var p = pa(); if (!p || !p.data) return [];
    var local = []; try { local = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch (e) { }
    var by = {}; (local || []).concat(p.data.garages || []).forEach(function (g) { if (g && g.id) by[g.id] = Object.assign(by[g.id] || {}, g); });
    var list = Object.keys(by).map(function (k) { return by[k]; });
    if (!p.data.garagesSeeded && !list.length) {
      SEED.forEach(function (n) { list.push({ id: uid(), nom: n, ville: '', tel: '' }); });
      p.data.garagesSeeded = true;
    }
    p.data.garages = list;
    return list;
  }
  function actifs() { return garages().filter(function (g) { return !g.supprime; }).sort(function (a, b) { return a.nom.localeCompare(b.nom); }); }
  function usage(id) { var p = pa(); return ((p && p.data && p.data.repairs) || []).filter(function (r) { return r.garageId === id; }).length; }

  // ── Champ « Garage » dans le formulaire ───────────────────────────────
  function injectField() {
    if (document.getElementById('repair-garage')) { fillSelect(); return true; }
    var ch = document.getElementById('repair-chauffeur'); if (!ch) return false;
    var row = ch.closest('.form-row'); if (!row) return false;
    var r2 = document.createElement('div'); r2.className = 'form-row';
    r2.innerHTML = '<div class="form-group"><label class="form-label">Garage</label>' +
      '<div style="display:flex;gap:8px;"><select class="form-select" id="repair-garage" style="flex:1"></select>' +
      '<button type="button" class="btn btn-secondary" id="repair-garage-add" style="white-space:nowrap">➕ Garage</button></div></div>';
    row.parentNode.insertBefore(r2, row.nextSibling);
    document.getElementById('repair-garage-add').addEventListener('click', openWindow);
    fillSelect(); return true;
  }
  function fillSelect(selected) {
    var s = document.getElementById('repair-garage'); if (!s) return;
    var cur = selected !== undefined ? selected : s.value;
    s.innerHTML = '<option value="">— Garage non précisé —</option>' + actifs().map(function (g) {
      return '<option value="' + esc(g.id) + '">' + esc(g.nom) + (g.ville ? ' (' + esc(g.ville) + ')' : '') + '</option>';
    }).join('');
    s.value = cur || '';
    if (s.value !== (cur || '')) s.value = '';
  }

  // ── Fenêtre « Garages » ───────────────────────────────────────────────
  function ensureOverlay() {
    var o = document.getElementById('rg-overlay'); if (o) return o;
    var css = document.createElement('style');
    css.textContent = '#rg-overlay{display:none;position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:9300;align-items:center;justify-content:center;padding:16px}' +
      '#rg-overlay.active{display:flex}#rg-box{background:#fff;border-radius:16px;width:min(560px,96vw);max-height:92vh;overflow-y:auto;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.3)}' +
      '#rg-box h3{margin:0 0 14px;font-size:17px;color:var(--primary)}#rg-box input{width:100%;padding:9px 11px;border:1.5px solid #e2e8f0;border-radius:9px;font-size:14px;box-sizing:border-box}' +
      '#rg-box .rg-row{display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap}#rg-box .rg-row>div{flex:1;min-width:120px}#rg-box label{display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px}' +
      '#rg-box .rg-err{display:none;background:#fee2e2;color:#991b1b;border-radius:9px;padding:8px 12px;font-size:13px;margin-bottom:10px}#rg-box .rg-err.show{display:block}' +
      '#rg-box table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}#rg-box td,#rg-box th{padding:7px 8px;border-bottom:1px solid #e2e8f0;text-align:left}';
    document.head.appendChild(css);
    o = document.createElement('div'); o.id = 'rg-overlay'; o.innerHTML = '<div id="rg-box"></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target === o) closeWindow(); });
    return o;
  }
  function closeWindow() { document.getElementById('rg-overlay').classList.remove('active'); fillSelect(); }
  function openWindow(editId) {
    var o = ensureOverlay(), box = document.getElementById('rg-box');
    var g = typeof editId === 'string' ? garages().find(function (x) { return x.id === editId; }) : null;
    box.innerHTML = '<h3>🏪 Garages des réparations</h3><div class="rg-err" id="rg-err"></div>' +
      '<div class="rg-row"><div style="flex:2"><label>Nom du garage *</label><input id="rg-nom" value="' + esc(g ? g.nom : '') + '" placeholder="Ex : IDEAL AUTO"></div>' +
      '<div><label>Ville</label><input id="rg-ville" value="' + esc(g ? g.ville : '') + '"></div>' +
      '<div><label>Téléphone</label><input id="rg-tel" value="' + esc(g ? g.tel : '') + '"></div></div>' +
      '<div style="display:flex;gap:8px;margin-bottom:14px;"><button type="button" class="btn btn-primary" id="rg-save">' + (g ? '💾 Enregistrer la modification' : '➕ Ajouter le garage') + '</button>' +
      (g ? '<button type="button" class="btn btn-secondary" id="rg-cancel-edit">Annuler</button>' : '') + '</div>' +
      '<table><thead><tr><th>Garage</th><th>Ville</th><th>Tél.</th><th>Réparations</th><th></th></tr></thead><tbody>' +
      (actifs().length ? actifs().map(function (x) {
        return '<tr><td><strong>' + esc(x.nom) + '</strong></td><td>' + esc(x.ville) + '</td><td>' + esc(x.tel) + '</td><td>' + usage(x.id) + '</td>' +
          '<td style="white-space:nowrap"><button type="button" class="btn btn-secondary btn-sm" data-rg-edit="' + esc(x.id) + '">✏️</button> ' +
          '<button type="button" class="btn btn-danger btn-sm" data-rg-del="' + esc(x.id) + '">🗑️</button></td></tr>';
      }).join('') : '<tr><td colspan="5" style="text-align:center;color:#94a3b8">Aucun garage</td></tr>') + '</tbody></table>' +
      '<div style="text-align:right;margin-top:14px"><button type="button" class="btn btn-secondary" id="rg-close">Fermer</button></div>';
    o.classList.add('active');
    document.getElementById('rg-close').addEventListener('click', closeWindow);
    var ce = document.getElementById('rg-cancel-edit'); if (ce) ce.addEventListener('click', function () { openWindow(); });
    box.querySelectorAll('[data-rg-edit]').forEach(function (b) { b.addEventListener('click', function () { openWindow(b.getAttribute('data-rg-edit')); }); });
    box.querySelectorAll('[data-rg-del]').forEach(function (b) { b.addEventListener('click', function () { delGarage(b.getAttribute('data-rg-del')); }); });
    document.getElementById('rg-save').addEventListener('click', function () {
      var nom = document.getElementById('rg-nom').value.trim(), err = document.getElementById('rg-err');
      if (!nom) { err.textContent = 'Le nom du garage est obligatoire.'; err.classList.add('show'); return; }
      if (actifs().some(function (x) { return x.id !== (g && g.id) && norm(x.nom) === norm(nom); })) { err.textContent = 'Ce garage existe déjà.'; err.classList.add('show'); return; }
      var ville = document.getElementById('rg-ville').value.trim(), tel = document.getElementById('rg-tel').value.trim(), newId;
      if (g) { g.nom = nom; g.ville = ville; g.tel = tel; newId = g.id;
        (pa().data.repairs || []).forEach(function (r) { if (r.garageId === g.id) r.garage = nom; }); }
      else { newId = uid(); pa().data.garages.push({ id: newId, nom: nom, ville: ville, tel: tel }); }
      save(); fillSelect(newId); openWindow(); toast(g ? 'Garage modifié : ' + nom : 'Garage ajouté : ' + nom);
      if (typeof pa().renderRepairsTable === 'function') pa().renderRepairsTable();
    });
  }
  function delGarage(id) {
    var g = garages().find(function (x) { return x.id === id; }); if (!g) return;
    var n = usage(id);
    if (!confirm('Supprimer le garage « ' + g.nom + ' » de la liste ?' + (n ? '\n\n' + n + ' réparation(s) gardent son nom dans leur historique.' : ''))) return;
    g.supprime = true; save(); fillSelect(); openWindow(); toast('Garage supprimé : ' + g.nom);
  }

  // ── Enveloppes autour des fonctions existantes ────────────────────────
  function wrap() {
    var p = pa(); if (!p || p.__rgWrapped || typeof p.saveRepair !== 'function') return false;
    p.__rgWrapped = true;
    var origSave = p.saveRepair, origEdit = p.editRepair, origTable = p.renderRepairsTable;
    p.saveRepair = async function () {
      var sel = document.getElementById('repair-garage'), gid = sel ? sel.value : '';
      var editId = (document.getElementById('repair-id') || {}).value || '';
      var before = {}; (this.data.repairs || []).forEach(function (r) { before[r.id] = 1; });
      var res = await origSave.apply(this, arguments);
      var rec = editId ? this.data.repairs.find(function (r) { return r.id === editId; }) : this.data.repairs.find(function (r) { return !before[r.id]; });
      if (rec && sel) {
        var g = garages().find(function (x) { return x.id === gid; });
        rec.garageId = g ? g.id : null; rec.garage = g ? g.nom : '';
        await save(); if (typeof this.renderRepairsTable === 'function') this.renderRepairsTable();
      }
      return res;
    };
    if (typeof origEdit === 'function') p.editRepair = function (id) {
      var res = origEdit.apply(this, arguments);
      injectField(); var r = (this.data.repairs || []).find(function (x) { return x.id === id; });
      fillSelect(r && r.garageId ? r.garageId : ''); return res;
    };
    if (typeof origTable === 'function') p.renderRepairsTable = function () {
      var res = origTable.apply(this, arguments); addColumn(); return res;
    };
    return true;
  }
  // Colonne « Garage » dans l'historique
  function addColumn() {
    var tb = document.getElementById('repairs-table-body'); if (!tb) return;
    var tr = tb.closest('table').querySelector('thead tr');
    if (tr && !tr.querySelector('.rg-th')) { var th = document.createElement('th'); th.className = 'rg-th'; th.textContent = 'Garage'; tr.insertBefore(th, tr.children[5] || null); }
    var reps = (pa().data && pa().data.repairs) || [];
    Array.prototype.forEach.call(tb.rows, function (row) {
      if (row.querySelector('.rg-td') || row.cells.length < 8) return;
      var btn = row.querySelector('[onclick*="editRepair"]'), m = btn && /editRepair\('([^']+)'\)/.exec(btn.getAttribute('onclick') || '');
      var r = m && reps.find(function (x) { return x.id === m[1]; });
      var td = document.createElement('td'); td.className = 'rg-td'; td.textContent = (r && r.garage) || '-';
      row.insertBefore(td, row.cells[5]);
    });
  }

  var tries = 0, iv = setInterval(function () {
    tries++; var a = injectField(), b = wrap();
    if (b && pa() && pa().data) { garages(); if (typeof pa().renderRepairsTable === 'function' && document.getElementById('repairs-table-body')) { try { pa().renderRepairsTable(); } catch (e) { } } }
    if ((a && b) || tries > 120) clearInterval(iv);
  }, 500);
  window.RepairGarage = { open: openWindow, list: actifs };
})();
