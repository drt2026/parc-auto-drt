/* ==========================================================================
   CONTRÔLES DE SAISIE DES RÉPARATIONS — Parc Auto DRT Sfax — Tunisie Telecom
   BLOC ADDITIF — ne modifie AUCUNE fonction existante (saveRepair, scanner BL…).
   Actif à partir du 01/01/2027 (décision : nouvelle méthode dès janvier 2027).
   Avant cette date le module ne fait rien. Pour tester avant :
     localStorage.setItem('repairCtrl_force','1')   (retirer avec removeItem).

   À chaque enregistrement d'une intervention (formulaire manuel ET Scanner BL,
   qui passe par le même formulaire), avant la sauvegarde :
     1. ⚠️ Doublon possible : même véhicule + même date + même montant (ou même
        désignation) qu'une intervention déjà enregistrée.
     2. ⚠️ Kilométrage incohérent : inférieur au dernier km connu du véhicule,
        ou supérieur de plus de 20 000 km (faute de frappe probable).
   Un message permet de corriger (Annuler) ou d'enregistrer quand même (OK).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__repairControlesLoaded) return;
  window.__repairControlesLoaded = true;

  var START = '2027-01-01', MAX_ECART_KM = 20000;

  function actif() {
    try { if (localStorage.getItem('repairCtrl_force') === '1') return true; } catch (e) { }
    return new Date().toISOString().slice(0, 10) >= START;
  }
  function v(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function fmtDate(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : (iso || ''); }
  function nf(n) { return Number(n).toLocaleString('fr-FR'); }

  function verifier() {
    var pa = window.parcAuto, data = pa && pa.data; if (!data) return [];
    var mat = v('repair-matricule'), editId = v('repair-id'), date = v('repair-date');
    var km = parseInt(v('repair-km'), 10) || 0, montant = parseFloat(v('repair-montant')) || 0, des = norm(v('repair-designation'));
    if (!mat) return [];
    var autres = (data.repairs || []).filter(function (r) { return r.matricule === mat && r.id !== editId; });
    var msgs = [];

    // 1. Doublon
    var dup = autres.find(function (r) {
      if (!date || r.date !== date) return false;
      var memeMontant = montant > 0 && Math.abs((parseFloat(r.montant) || 0) - montant) < 0.005;
      var memeDes = des && norm(r.designation) === des;
      return memeMontant || memeDes;
    });
    if (dup) msgs.push('DOUBLON POSSIBLE : une intervention du ' + fmtDate(dup.date) + ' existe déjà pour ' + mat +
      ' (' + (dup.type || '') + ' — ' + (dup.designation || '—') + ' — ' + (parseFloat(dup.montant) || 0).toFixed(3) + ' TND).');

    // 2. Kilométrage
    var veh = (data.vehicles || []).find(function (x) { return x.matricule === mat; });
    var dernierKm = Math.max(0, parseInt(veh && veh.km, 10) || 0, Math.max.apply(null, [0].concat(autres.map(function (r) { return r.km || 0; }))));
    if (km > 0 && dernierKm > 0) {
      // une intervention ANCIENNE peut légitimement avoir un km plus bas : on compare à la dernière intervention datée avant
      var avant = autres.filter(function (r) { return r.date && date && r.date <= date && r.km; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
      var apres = autres.filter(function (r) { return r.date && date && r.date > date && r.km; }).sort(function (a, b) { return a.date > b.date ? 1 : -1; })[0];
      if (avant && km < avant.km) msgs.push('KILOMÉTRAGE INCOHÉRENT : ' + nf(km) + ' km est inférieur à ' + nf(avant.km) + ' km (intervention du ' + fmtDate(avant.date) + ').');
      else if (apres && km > apres.km) msgs.push('KILOMÉTRAGE INCOHÉRENT : ' + nf(km) + ' km est supérieur à ' + nf(apres.km) + ' km (intervention ultérieure du ' + fmtDate(apres.date) + ').');
      else if (!avant && !apres && km < dernierKm) msgs.push('KILOMÉTRAGE INCOHÉRENT : ' + nf(km) + ' km est inférieur au dernier km connu (' + nf(dernierKm) + ' km).');
      if (km - dernierKm > MAX_ECART_KM && (!apres)) msgs.push('ÉCART DE KILOMÉTRAGE IMPORTANT : +' + nf(km - dernierKm) + ' km par rapport au dernier km connu (' + nf(dernierKm) + ' km). Faute de frappe ?');
    }
    return msgs;
  }

  // Avant la soumission du formulaire (phase de capture : passe avant le traitement existant)
  document.addEventListener('submit', function (e) {
    if (!e.target || e.target.id !== 'repair-form' || !actif()) return;
    var msgs; try { msgs = verifier(); } catch (x) { return; }
    if (!msgs.length) return;
    var ok = window.confirm('⚠️ Vérification avant enregistrement\n\n• ' + msgs.join('\n• ') + '\n\nOK = enregistrer quand même\nAnnuler = revenir corriger');
    if (!ok) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  window.RepairControles = { verifier: verifier, actif: actif };
})();
