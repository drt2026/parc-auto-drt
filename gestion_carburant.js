/* ============================================================
   GESTION DE CARBURANT — onglet additif de l'admin « Parc Auto DRT Sfax »
   - Données initiales : gestion_carburant_data.js (window.GC_BASE), issues de
       · Carburant_30_11_2026_avec_Consommation_Division.xlsx (Consommation_Par_Division)
       · suivi_carburant_2026-12-11.xlsx (feuilles mensuelles Janv26 … Dec26 : historique des index)
   - Imports faits dans l'application : stockés à part (localStorage gc_donnees_v1 + sync cloud via
     parcAuto.data.gestionCarburant) et fusionnés aux données initiales.
   - Exports : rapport Excel (ExcelJS) et rapport PowerPoint (PptxGenJS) au format du fichier
     « Consommation par division ».
   Module strictement additif : aucune fonction existante n'est modifiée.
   ============================================================ */
(function () {
  'use strict';
  if (window.GestionCarburant) return;

  var LS_KEY = 'gc_donnees_v1';
  var CREATOR = 'Hamdi Ben Aouicha — Chef de Parc — DRT Sfax';
  var MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  var MOIS_C = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
  /* indices d'une ligne mensuelle */
  var R = { M: 0, MAT: 1, MARQUE: 2, CV: 3, MEC: 4, ENE: 5, PLA: 6, DIV: 7, QD: 8, ID: 9, QF: 10, IF: 11, RAV: 12, SOL: 13, PRIX: 14, QTY: 15, SEUIL: 16, OBS: 17 };
  var MAX_KM = 30000; /* au-delà : index à vérifier, exclu des totaux (règle du classeur) */

  var ST = { mon: [], bilan: null }; /* données importées : { mon:[lignes], bilan:null|groupes } */
  var CACHE = null;   /* lignes mensuelles fusionnées */
  var S = { view: 'bilan', mode: 'base', from: '', to: '', month: '', q: '', fDiv: '', fCat: '', ready: false };
  var PENDING = null; /* import en attente de confirmation */

  /* ---------- utilitaires ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(n, d) {
    if (n == null || n === '' || isNaN(n)) return '–';
    return Number(n).toLocaleString('fr-FR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  }
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : null;
    if (typeof v === 'string') {
      var t = v.replace(/[\s\u00a0]/g, '').replace(',', '.');
      if (/^-?\d+(\.\d+)?$/.test(t)) return parseFloat(t);
    }
    return null;
  }
  function pad(n) { return ('0' + n).slice(-2); }
  function mlabel(key, short) {
    var y = key.slice(0, 4), m = parseInt(key.slice(5, 7), 10) - 1;
    return (short ? MOIS_C[m] : MOIS[m]) + ' ' + (short ? y.slice(2) : y);
  }
  function norm(s) {
    return String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  /* ---------- stockage ---------- */
  function loadStore() {
    var raw = null;
    try { var pa = window.parcAuto; if (pa && pa.data && pa.data.gestionCarburant) raw = pa.data.gestionCarburant; } catch (e) { }
    if (!raw) { try { raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { } }
    ST = (raw && typeof raw === 'object') ? raw : {};
    if (!Array.isArray(ST.mon)) ST.mon = [];
    if (!ST.bilan || !Array.isArray(ST.bilan)) ST.bilan = null;
    CACHE = null;
  }
  function saveStore() {
    CACHE = null;
    try { localStorage.setItem(LS_KEY, JSON.stringify(ST)); }
    catch (e) { console.warn('[GestionCarburant] écriture localStorage échouée :', e); }
    try {
      var pa = window.parcAuto;
      if (pa && pa.data) { pa.data.gestionCarburant = ST; if (typeof pa.saveData === 'function') pa.saveData(); }
    } catch (e) { console.warn('[GestionCarburant] sync cloud échouée :', e); }
  }

  /* ---------- données ---------- */
  function monthKey(m) { return (typeof m === 'number') ? '2026-' + pad(m) : String(m); }
  function allRows() {
    if (CACHE) return CACHE;
    var map = {}, base = (window.GC_BASE && window.GC_BASE.mon) || [];
    function put(r) {
      var c = r.slice(); c[R.M] = monthKey(r[R.M]);
      map[c[R.M] + '|' + c[R.MAT]] = c;
    }
    base.forEach(put);
    (ST.mon || []).forEach(put);
    CACHE = Object.keys(map).map(function (k) { return map[k]; });
    return CACHE;
  }
  function months() {
    var set = {};
    allRows().forEach(function (r) { set[r[R.M]] = 1; });
    return Object.keys(set).sort();
  }
  function groupsBase() { return ST.bilan || ((window.GC_BASE && window.GC_BASE.groups) || []); }

  function dist(r) {
    var a = num(r[R.ID]), b = num(r[R.IF]);
    return (a == null || b == null) ? null : b - a;
  }
  function distOk(r) { var d = dist(r); return (d != null && d >= 0 && d <= MAX_KM) ? d : null; }
  function litres(r) {
    var q = num(r[R.QTY]);
    if (q != null) return q;
    var L = num(r[R.RAV]), O = num(r[R.PRIX]), H = num(r[R.QD]), J = num(r[R.QF]);
    if (L != null && O && H != null && J != null) return L / O + (H - J);
    return null;
  }
  function tauxRow(r) {
    var d = distOk(r), q = litres(r);
    return (d != null && d > 0 && q != null) ? q / d * 100 : null;
  }
  function remarque(taux, seuil) {
    if (taux == null || seuil == null) return '';
    var e = Math.abs(taux - seuil);
    return e <= 0.5 ? 'Conforme' : (e <= 0.8 ? 'À surveiller' : 'Dépassement');
  }
  function remCls(t) { return t === 'Conforme' ? 'success' : (t === 'À surveiller' ? 'warning' : (t ? 'danger' : 'info')); }

  /* ---------- bilan par division ---------- */
  var DIV_RULES = [
    ['direction r', 'DIRECTION RÉGIONALE SFAX', null],
    ['direction centrale', 'DIRECTION CENTRALE ZONE SUD', null],
    ['ressources humaines', 'DIVISION DES RESSOURCES HUMAINES', null],
    ['client', 'DIVISION CLIENTÈLE', 'csc'],
    ['commerciale', 'DIVISION COMMERCIALE', null],
    ['seaux', 'DIVISION DE RÉSEAUX', null],
    ['finances', 'DIVISION DES FINANCES ET MOYENS', null]
  ];
  var TOT_LABEL = {
    'DIRECTION RÉGIONALE SFAX': 'Total Direction Régionale Sfax', 'DIRECTION CENTRALE ZONE SUD': 'Total Direction Centrale Zone Sud',
    'DIVISION DES RESSOURCES HUMAINES': 'Total Division des Ressources Humaines', 'DIVISION COMMERCIALE': 'Total Division commerciale',
    'DIVISION DE RÉSEAUX': 'Total Division de réseaux', 'DIVISION DES FINANCES ET MOYENS': 'Total Division des Finances et Moyens'
  };
  function totLabel(name) { return TOT_LABEL[name] || ('Total ' + name.charAt(0) + name.slice(1).toLowerCase()); }
  function groupForDivision(div) {
    var d = norm(div);
    for (var i = 0; i < DIV_RULES.length; i++) {
      if (d.indexOf(DIV_RULES[i][0]) >= 0) {
        var sub = null;
        if (DIV_RULES[i][2]) {
          if (d.indexOf('sud') >= 0) sub = 'CSC Sfax Sud';
          else if (d.indexOf('medina') >= 0) sub = 'CSC Sfax Médina';
          else if (d.indexOf('nord') >= 0) sub = 'CSC Sfax Nord';
          else sub = 'CHEF DIVISION';
        }
        return { g: DIV_RULES[i][1], s: sub };
      }
    }
    return { g: 'AUTRES VÉHICULES', s: null };
  }

  function rowsByMat() {
    var by = {};
    allRows().forEach(function (r) { (by[r[R.MAT]] = by[r[R.MAT]] || []).push(r); });
    Object.keys(by).forEach(function (k) { by[k].sort(function (a, b) { return a[R.M] < b[R.M] ? -1 : 1; }); });
    return by;
  }

  /* calcule le bilan : renvoie { groups:[{name,rows,subs:[{name,rows,tot}],tot}], tot, label } */
  function computeBilan(mode, from, to) {
    var src = groupsBase();
    var by = rowsByMat();
    var inBase = {};
    function mk(b) {
      /* b = [mat, chauffeur, énergie, dt, agilis, km, taux, seuil, rép] (classeur) */
      var o = { mat: b[0], chauf: b[1] || '', ene: b[2] || '', dt: b[3], agilis: b[4], km: b[5], taux: b[6], seuil: b[7], rep: b[8] };
      inBase[o.mat] = 1;
      if (mode === 'calc') {
        var rs = (by[o.mat] || []).filter(function (r) { return (!from || r[R.M] >= from) && (!to || r[R.M] <= to); });
        var dt = 0, km = 0, L = 0, seuil = o.seuil, hasDt = false;
        rs.forEach(function (r) {
          var rv = num(r[R.RAV]); if (rv != null) { dt += rv; hasDt = true; }
          var d = distOk(r); if (d != null) km += d;
          var q = litres(r); if (q != null) L += q;
          if (num(r[R.SEUIL]) != null) seuil = num(r[R.SEUIL]);
        });
        o.dt = hasDt ? dt : 0; o.km = km; o.taux = km > 0 ? L / km * 100 : null; o.seuil = seuil; o.litres = L;
      } else {
        o.litres = (o.taux != null && o.km) ? o.taux * o.km / 100 : 0;
      }
      o.rem = remarque(o.taux, o.seuil);
      return o;
    }
    var groups = src.map(function (g) {
      return {
        name: g.name,
        rows: (g.rows || []).map(mk),
        subs: (g.subs || []).map(function (s) { return { name: s.name, rows: (s.rows || []).map(mk) }; })
      };
    });
    /* véhicules présents dans le suivi mensuel mais absents du bilan : rattachés par leur division */
    if (mode === 'calc') {
      Object.keys(by).forEach(function (mat) {
        if (inBase[mat]) return;
        var last = by[mat][by[mat].length - 1];
        var t = groupForDivision(last[R.DIV]);
        var g = groups.filter(function (x) { return x.name === t.g; })[0];
        if (!g) { g = { name: t.g, rows: [], subs: [] }; groups.push(g); }
        var tgt = g;
        if (t.s) {
          var sb = g.subs.filter(function (x) { return x.name === t.s; })[0];
          if (!sb) { sb = { name: t.s, rows: [] }; g.subs.push(sb); }
          tgt = sb;
        }
        tgt.rows.push(mk([mat, '', last[R.ENE], 0, 0, 0, null, num(last[R.SEUIL]), 0]));
      });
    }
    function tot(rows) {
      var t = { dt: 0, agilis: 0, km: 0, rep: 0, L: 0, n: rows.length };
      rows.forEach(function (o) {
        t.dt += o.dt || 0; t.agilis += o.agilis || 0; t.km += o.km || 0; t.rep += o.rep || 0;
        if (o.taux != null && o.km) t.L += o.taux * o.km / 100;
      });
      t.taux = t.km > 0 ? t.L / t.km * 100 : null;
      return t;
    }
    function merge(list) {
      var t = { dt: 0, agilis: 0, km: 0, rep: 0, L: 0, n: 0 };
      list.forEach(function (x) { t.dt += x.dt; t.agilis += x.agilis; t.km += x.km; t.rep += x.rep; t.L += x.L; t.n += x.n; });
      t.taux = t.km > 0 ? t.L / t.km * 100 : null;
      return t;
    }
    var all = [];
    groups.forEach(function (g) {
      g.subs.forEach(function (s) { s.tot = tot(s.rows); });
      g.own = tot(g.rows);
      g.tot = merge([g.own].concat(g.subs.map(function (s) { return s.tot; })));
      all.push(g.tot);
    });
    groups = groups.filter(function (g) { return g.tot.n > 0; });
    var label = mode === 'calc'
      ? 'Calculé depuis le suivi mensuel (' + (from ? mlabel(from) : 'début') + ' → ' + (to ? mlabel(to) : 'dernier mois') + ')'
      : (ST.bilan ? 'Bilan importé' : 'Classeur Carburant 30/11/2026');
    return { groups: groups, tot: merge(groups.map(function (g) { return g.tot; })), label: label };
  }

  function bilanVehicleRows(B) {
    var out = [];
    B.groups.forEach(function (g) {
      g.rows.forEach(function (o) { out.push(o); });
      g.subs.forEach(function (s) { s.rows.forEach(function (o) { out.push(o); }); });
    });
    return out;
  }

  /* ---------- synthèses mensuelles ---------- */
  function monthlySummary(from, to) {
    var by = {};
    allRows().forEach(function (r) {
      var k = r[R.M];
      if ((from && k < from) || (to && k > to)) return;
      var o = by[k] = by[k] || { m: k, n: 0, dt: 0, km: 0, L: 0, dep: 0 };
      o.n++;
      var rv = num(r[R.RAV]); if (rv != null) o.dt += rv;
      var d = distOk(r); if (d != null) o.km += d;
      var q = litres(r); if (q != null) o.L += q;
      var t = tauxRow(r), s = num(r[R.SEUIL]);
      if (t != null && s != null && Math.abs(t - s) > 0.8) o.dep++;
    });
    return Object.keys(by).sort().map(function (k) { by[k].taux = by[k].km > 0 ? by[k].L / by[k].km * 100 : null; return by[k]; });
  }
  function energySummary(from, to) {
    var by = {};
    allRows().forEach(function (r) {
      var k = r[R.M];
      if ((from && k < from) || (to && k > to)) return;
      var e = r[R.ENE] || '—';
      var o = by[e] = by[e] || { ene: e, mats: {}, dt: 0, km: 0, L: 0 };
      o.mats[r[R.MAT]] = 1;
      var rv = num(r[R.RAV]); if (rv != null) o.dt += rv;
      var d = distOk(r); if (d != null) o.km += d;
      var q = litres(r); if (q != null) o.L += q;
    });
    return Object.keys(by).map(function (k) {
      var o = by[k]; o.n = Object.keys(o.mats).length; o.taux = o.km > 0 ? o.L / o.km * 100 : null; return o;
    });
  }
  /* contrôle d'un mois : rupture de continuité d'index, distance invalide, taux hors seuil */
  function monthControl(key) {
    var by = rowsByMat(), out = [];
    Object.keys(by).forEach(function (mat) {
      var rs = by[mat], idx = -1;
      for (var i = 0; i < rs.length; i++) if (rs[i][R.M] === key) { idx = i; break; }
      if (idx < 0) return;
      var r = rs[idx], flags = [];
      var d = dist(r);
      if (d != null && d < 0) flags.push('Index fin < index début');
      else if (d != null && d > MAX_KM) flags.push('Distance > ' + fmt(MAX_KM) + ' km');
      var prev = null;
      for (var j = idx - 1; j >= 0; j--) { if (num(rs[j][R.IF]) != null) { prev = rs[j]; break; } }
      if (prev && num(r[R.ID]) != null && num(prev[R.IF]) != null && num(r[R.ID]) !== num(prev[R.IF])) {
        flags.push('Index début ≠ fin ' + mlabel(prev[R.M], true));
      }
      var t = tauxRow(r), s = num(r[R.SEUIL]), rem = remarque(t, s);
      if (rem === 'Dépassement') flags.push('Taux hors seuil');
      var idxFlags = flags.filter(function (f) { return f !== 'Taux hors seuil'; });
      out.push({ r: r, dist: d, taux: t, seuil: s, rem: rem, flags: flags, idx: idxFlags.length });
    });
    out.sort(function (a, b) { return b.idx - a.idx || b.flags.length - a.flags.length || (a.r[R.MAT] < b.r[R.MAT] ? -1 : 1); });
    return out;
  }

  /* ============================================================
     EXPORT EXCEL (ExcelJS) — même mise en forme que « Consommation_Par_Division »
     ============================================================ */
  var XC = { title: 'FF1F3864', head: 'FF2F5496', group: 'FF8EA9DB', sub: 'FFD9E1F2', tot: 'FFDDEBF7', grand: 'FFBDD7EE' };
  function xFill(c) { return { type: 'pattern', pattern: 'solid', fgColor: { argb: c } }; }
  var XB = { style: 'thin', color: { argb: 'FFBFBFBF' } };
  function xBorder() { return { top: XB, left: XB, bottom: XB, right: XB }; }

  function buildExcelWorkbook(ExcelJSLib, opt) {
    opt = opt || {};
    var mode = opt.mode || 'base', from = opt.from || '', to = opt.to || '';
    var B = computeBilan(mode, from, to);
    var wb = new ExcelJSLib.Workbook();
    wb.creator = CREATOR; wb.created = new Date();

    /* --- feuille 1 : Consommation_Par_Division --- */
    var ws = wb.addWorksheet('Consommation_Par_Division', { views: [{ state: 'frozen', ySplit: 3 }] });
    var NC = 10;
    ws.columns = [{ width: 16 }, { width: 28 }, { width: 20 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 22 }, { width: 14 }, { width: 20 }, { width: 16 }];
    ws.mergeCells(1, 1, 1, NC);
    var t = ws.getCell(1, 1);
    t.value = 'DRT SFAX – BILAN ANNUEL PAR DIVISION – CONSOMMATION CARBURANTS 2026';
    t.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
    t.fill = xFill(XC.title); t.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(1).height = 28;
    ws.mergeCells(2, 1, 2, NC);
    var st = ws.getCell(2, 1);
    st.value = 'Source : ' + B.label + '. Remarque (écart absolu taux – seuil) : « Conforme » ≤ 0,5 ; « À surveiller » > 0,5 et ≤ 0,8 ; « Dépassement » > 0,8.';
    st.font = { name: 'Calibri', size: 9, italic: true, color: { argb: 'FF595959' } };
    st.alignment = { wrapText: true, vertical: 'middle' };
    ws.getRow(2).height = 26;
    var heads = ['Matricule', 'Chauffeur', 'Énergie', 'Total consommation (DT)', 'Montant en DT AGILIS', 'Distance parcourue (km)', 'Taux de consommation moyen (L/100 km)', 'Seuil (L/100 km)', 'Dépenses 2026 – coût de réparation (DT HT)', 'Remarque'];
    heads.forEach(function (h, i) {
      var c = ws.getCell(3, i + 1);
      c.value = h; c.font = { name: 'Calibri', bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
      c.fill = xFill(XC.head); c.border = xBorder();
      c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
    });
    ws.getRow(3).height = 44;

    var rowN = 4;
    function secRow(name, color, bold) {
      ws.mergeCells(rowN, 1, rowN, NC);
      var c = ws.getCell(rowN, 1);
      c.value = name; c.font = { name: 'Calibri', bold: bold !== false, size: 11 }; c.fill = xFill(color);
      c.alignment = { vertical: 'middle' };
      rowN++;
    }
    function vehRows(rows) {
      var first = rowN;
      rows.forEach(function (o) {
        var vals = [o.mat, o.chauf, o.ene, o.dt, o.agilis, o.km, o.taux, o.seuil, o.rep, o.rem];
        vals.forEach(function (v, i) {
          var c = ws.getCell(rowN, i + 1);
          c.value = (v === undefined) ? null : v;
          c.border = xBorder(); c.font = { name: 'Calibri', size: 10 };
          if (i >= 3 && i <= 5) c.numFmt = '#,##0';
          if (i === 6) c.numFmt = '0.00';
          if (i === 8) c.numFmt = '#,##0.000';
          if (i >= 3 && i <= 8) c.alignment = { horizontal: 'right' };
          if (i === 9) {
            c.alignment = { horizontal: 'center' };
            if (v === 'Conforme') c.fill = xFill('FFC6EFCE');
            else if (v === 'À surveiller') c.fill = xFill('FFFFEB9C');
            else if (v === 'Dépassement') c.fill = xFill('FFFFC7CE');
          }
        });
        rowN++;
      });
      return rows.length ? [first, rowN - 1] : null;
    }
    function totRow(label, tt, rng, color, parts) {
      var cells = [label, null, null, tt.dt, tt.agilis, tt.km, tt.taux, null, tt.rep, null];
      cells.forEach(function (v, i) {
        var c = ws.getCell(rowN, i + 1);
        c.border = xBorder(); c.fill = xFill(color); c.font = { name: 'Calibri', size: 10, bold: true };
        var colL = String.fromCharCode(65 + i);
        if ((i === 3 || i === 4 || i === 5 || i === 8) && (rng || parts)) {
          var f = parts ? parts.map(function (p) { return colL + p; }).join('+') : 'SUM(' + colL + rng[0] + ':' + colL + rng[1] + ')';
          c.value = { formula: f, result: v || 0 };
        } else c.value = v;
        if (i >= 3 && i <= 5) c.numFmt = '#,##0';
        if (i === 6) c.numFmt = '0.00';
        if (i === 8) c.numFmt = '#,##0.000';
        if (i >= 3 && i <= 8) c.alignment = { horizontal: 'right' };
      });
      var r = rowN; rowN++; return r;
    }
    var grandParts = [];
    B.groups.forEach(function (g) {
      secRow(g.name, XC.group);
      if (!g.subs.length) {
        var rg = vehRows(g.rows);
        grandParts.push(totRow(totLabel(g.name), g.tot, rg, XC.tot));
      } else {
        var parts = [];
        if (g.rows.length) { var r0 = vehRows(g.rows); if (r0) parts.push(totRow('Total direct ' + g.name.toLowerCase(), g.own, r0, XC.tot)); }
        g.subs.forEach(function (s) {
          secRow(s.name, XC.sub);
          var rs2 = vehRows(s.rows);
          parts.push(totRow('Total ' + s.name, s.tot, rs2, XC.tot));
        });
        grandParts.push(totRow('TOTAL ' + g.name, g.tot, null, XC.grand, parts));
      }
      rowN++;
    });
    totRow('TOTAL FLOTTE – DRT SFAX', B.tot, null, XC.grand, grandParts);

    /* --- feuille 2 : Suivi_Index_Mensuel (historique des index) --- */
    var w2 = wb.addWorksheet('Suivi_Index_Mensuel', { views: [{ state: 'frozen', ySplit: 2 }] });
    var h2 = ['Mois', 'Matricule', 'Chauffeur', 'Marque', 'Énergie', 'Division', 'Qté réservoir début (L)', 'Index début', 'Qté réservoir fin (L)', 'Index fin', 'Distance parcourue (km)', 'Ravitaillement consommé (DT)', 'Solde restant (DT)', 'Prix du litre (DT)', 'Quantité consommée (L)', 'Taux (L/100 km)', 'Seuil (L/100 km)', 'Observations'];
    w2.columns = [14, 14, 26, 16, 20, 36, 12, 12, 12, 12, 14, 16, 12, 12, 14, 14, 12, 24].map(function (w) { return { width: w }; });
    w2.mergeCells(1, 1, 1, h2.length);
    var t2 = w2.getCell(1, 1);
    t2.value = 'DRT SFAX – HISTORIQUE DE SUIVI DES INDEX ET CARBURANT PAR VÉHICULE ET PAR MOIS' + (from || to ? ' (' + (from ? mlabel(from) : 'début') + ' → ' + (to ? mlabel(to) : 'dernier mois') + ')' : '');
    t2.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
    t2.fill = xFill(XC.title); t2.alignment = { vertical: 'middle', horizontal: 'center' };
    w2.getRow(1).height = 26;
    h2.forEach(function (h, i) {
      var c = w2.getCell(2, i + 1);
      c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 }; c.fill = xFill(XC.head);
      c.border = xBorder(); c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
    });
    w2.getRow(2).height = 40;
    var chaufBy = {};
    bilanVehicleRows(B).forEach(function (o) { chaufBy[o.mat] = o.chauf; });
    var rows2 = allRows().filter(function (r) { return (!from || r[R.M] >= from) && (!to || r[R.M] <= to); })
      .sort(function (a, b) { return a[R.MAT] < b[R.MAT] ? -1 : a[R.MAT] > b[R.MAT] ? 1 : (a[R.M] < b[R.M] ? -1 : 1); });
    var rr = 3;
    rows2.forEach(function (r) {
      var d = dist(r), q = litres(r), tx = tauxRow(r);
      var vals = [mlabel(r[R.M]), r[R.MAT], chaufBy[r[R.MAT]] || '', r[R.MARQUE], r[R.ENE], r[R.DIV],
        num(r[R.QD]), num(r[R.ID]), num(r[R.QF]), num(r[R.IF]), null, num(r[R.RAV]), num(r[R.SOL]), num(r[R.PRIX]), q, null, num(r[R.SEUIL]), r[R.OBS] || ''];
      vals.forEach(function (v, i) {
        var c = w2.getCell(rr, i + 1);
        c.value = v; c.border = xBorder(); c.font = { name: 'Calibri', size: 10 };
        if (i >= 6 && i <= 16) c.alignment = { horizontal: 'right' };
        if (i === 7 || i === 9 || i === 10) c.numFmt = '#,##0';
        if (i === 14 || i === 15) c.numFmt = '0.00';
      });
      /* distance et taux : formules comme dans le suivi carburant */
      w2.getCell(rr, 11).value = { formula: 'IF(AND(ISNUMBER(J' + rr + '),ISNUMBER(H' + rr + ')),J' + rr + '-H' + rr + ',"-")', result: d == null ? '-' : d };
      w2.getCell(rr, 16).value = { formula: 'IF(AND(ISNUMBER(O' + rr + '),ISNUMBER(K' + rr + '),K' + rr + '>0,K' + rr + '<=' + MAX_KM + '),O' + rr + '/K' + rr + '*100,"-")', result: tx == null ? '-' : tx };
      if (d != null && (d < 0 || d > MAX_KM)) w2.getCell(rr, 11).font = { name: 'Calibri', size: 10, color: { argb: 'FFC00000' }, bold: true };
      rr++;
    });
    w2.autoFilter = { from: { row: 2, column: 1 }, to: { row: Math.max(2, rr - 1), column: h2.length } };

    /* --- feuille 3 : Synthèse_Mensuelle --- */
    var w3 = wb.addWorksheet('Synthèse_Mensuelle');
    w3.columns = [{ width: 18 }, { width: 14 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 22 }];
    w3.mergeCells(1, 1, 1, 7);
    var t3 = w3.getCell(1, 1);
    t3.value = 'DRT SFAX – SYNTHÈSE MENSUELLE DU CARBURANT 2026';
    t3.font = { size: 13, bold: true, color: { argb: 'FFFFFFFF' } }; t3.fill = xFill(XC.title);
    t3.alignment = { horizontal: 'center', vertical: 'middle' }; w3.getRow(1).height = 26;
    ['Mois', 'Véhicules suivis', 'Ravitaillement (DT)', 'Distance (km)', 'Consommation (L)', 'Taux moyen (L/100 km)', 'Véhicules en dépassement'].forEach(function (h, i) {
      var c = w3.getCell(2, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
      c.fill = xFill(XC.head); c.border = xBorder(); c.alignment = { wrapText: true, horizontal: 'center', vertical: 'middle' };
    });
    w3.getRow(2).height = 32;
    var ms = monthlySummary(from, to), r3 = 3;
    ms.forEach(function (o) {
      [mlabel(o.m), o.n, o.dt, o.km, o.L, o.taux, o.dep].forEach(function (v, i) {
        var c = w3.getCell(r3, i + 1); c.value = v; c.border = xBorder(); c.font = { size: 10 };
        if (i >= 2 && i <= 4) c.numFmt = '#,##0'; if (i === 5) c.numFmt = '0.00';
        if (i >= 1) c.alignment = { horizontal: 'right' };
      });
      r3++;
    });
    r3 += 1;
    w3.mergeCells(r3, 1, r3, 7);
    var t4 = w3.getCell(r3, 1); t4.value = 'PAR ÉNERGIE'; t4.font = { bold: true }; t4.fill = xFill(XC.group); r3++;
    ['Énergie', 'Véhicules', 'Ravitaillement (DT)', 'Distance (km)', 'Consommation (L)', 'Taux moyen (L/100 km)'].forEach(function (h, i) {
      var c = w3.getCell(r3, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
      c.fill = xFill(XC.head); c.border = xBorder(); c.alignment = { wrapText: true, horizontal: 'center' };
    });
    r3++;
    energySummary(from, to).forEach(function (o) {
      [o.ene, o.n, o.dt, o.km, o.L, o.taux].forEach(function (v, i) {
        var c = w3.getCell(r3, i + 1); c.value = v; c.border = xBorder(); c.font = { size: 10 };
        if (i >= 2 && i <= 4) c.numFmt = '#,##0'; if (i === 5) c.numFmt = '0.00';
        if (i >= 1) c.alignment = { horizontal: 'right' };
      });
      r3++;
    });
    [ws, w2, w3].forEach(function (w) { w.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 }; });
    return { wb: wb, bilan: B };
  }

  /* ============================================================
     EXPORT POWERPOINT (PptxGenJS)
     ============================================================ */
  var C = { navy: '1E3A5F', midnight: '0F172A', ink: '1E293B', slate: '64748B', mist: 'E2E8F0', paper: 'FFFFFF', bg: 'F8FAFC', teal: '0EA5B7', amber: 'F59E0B', green: '10B981', red: 'EF4444', greenSoft: 'D1FAE5', amberSoft: 'FEF3C7', redSoft: 'FEE2E2', head: '2F5496', group: '8EA9DB', tot: 'DDEBF7' };

  function buildPptx(PptxCtor, opt) {
    opt = opt || {};
    var mode = opt.mode || 'base', from = opt.from || '', to = opt.to || '';
    var B = computeBilan(mode, from, to);
    var pres = new PptxCtor();
    pres.layout = 'LAYOUT_WIDE';
    pres.author = CREATOR; pres.company = 'DRT Sfax'; pres.title = 'Gestion de carburant — Consommation par division — DRT Sfax';
    var W = 13.33;
    var veh = bilanVehicleRows(B);
    var nDep = veh.filter(function (o) { return o.rem === 'Dépassement'; }).length;

    function header(s, title, sub) {
      s.background = { color: C.bg };
      s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.95, fill: { color: C.navy }, line: { type: 'none' } });
      s.addText(title, { x: 0.5, y: 0.12, w: 10.8, h: 0.5, fontSize: 22, bold: true, color: C.paper, fontFace: 'Cambria' });
      if (sub) s.addText(sub, { x: 0.5, y: 0.58, w: 11.5, h: 0.3, fontSize: 11, color: 'CBD5E1', fontFace: 'Calibri' });
      s.addText('DRT Sfax · Parc Auto', { x: 10.3, y: 0.3, w: 2.6, h: 0.35, fontSize: 10, color: 'CBD5E1', align: 'right', fontFace: 'Calibri' });
    }
    function footer(s, txt) {
      s.addText(txt || B.label, { x: 0.5, y: 7.05, w: 9, h: 0.3, fontSize: 9, color: C.slate, fontFace: 'Calibri' });
    }

    /* 1 — titre */
    var s1 = pres.addSlide();
    s1.background = { color: C.midnight };
    s1.addShape(pres.shapes.OVAL, { x: 9.6, y: -2.2, w: 6, h: 6, fill: { color: C.navy }, line: { type: 'none' } });
    s1.addShape(pres.shapes.OVAL, { x: 10.6, y: 4.6, w: 4.2, h: 4.2, fill: { color: C.teal, transparency: 82 }, line: { type: 'none' } });
    s1.addText('GESTION DE CARBURANT — DRT SFAX', { x: 0.7, y: 1.75, w: 9, h: 0.5, fontSize: 14, color: C.teal, bold: true, charSpacing: 3, fontFace: 'Calibri' });
    s1.addText('Consommation par division', { x: 0.65, y: 2.25, w: 11, h: 1.2, fontSize: 44, color: C.paper, bold: true, fontFace: 'Cambria' });
    s1.addText('Bilan 2026 · ' + B.label, { x: 0.7, y: 3.5, w: 11, h: 0.55, fontSize: 18, color: 'CBD5E1', fontFace: 'Calibri' });
    s1.addShape(pres.shapes.LINE, { x: 0.7, y: 4.3, w: 3.2, h: 0, line: { color: C.teal, width: 2 } });
    s1.addText('Établi le ' + today() + ' — ' + CREATOR, { x: 0.7, y: 4.5, w: 11, h: 0.4, fontSize: 12, color: '94A3B8', fontFace: 'Calibri' });

    /* 2 — synthèse */
    var s2 = pres.addSlide();
    header(s2, 'Synthèse de la flotte', B.label);
    var kp = [
      [String(B.tot.n), 'véhicules suivis', C.navy],
      [fmt(B.tot.dt) + ' DT', 'consommation carburant', C.teal],
      [fmt(B.tot.agilis) + ' DT', 'montant cartes Agilis', C.amber],
      [fmt(B.tot.km) + ' km', 'distance parcourue', C.green],
      [fmt(B.tot.taux, 2), 'taux moyen (L/100 km)', C.navy],
      [String(nDep), 'véhicules en dépassement', C.red]
    ];
    kp.forEach(function (k, i) {
      var x = 0.5 + (i % 3) * 4.15, y = 1.35 + Math.floor(i / 3) * 1.9;
      s2.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x, y: y, w: 3.9, h: 1.6, fill: { color: C.paper }, line: { color: C.mist, width: 1 }, rectRadius: 0.1 });
      s2.addShape(pres.shapes.RECTANGLE, { x: x, y: y + 0.2, w: 0.09, h: 1.2, fill: { color: k[2] }, line: { type: 'none' } });
      s2.addText(k[0], { x: x + 0.3, y: y + 0.25, w: 3.5, h: 0.7, fontSize: 28, bold: true, color: k[2], fontFace: 'Cambria' });
      s2.addText(k[1], { x: x + 0.3, y: y + 0.95, w: 3.5, h: 0.4, fontSize: 13, color: C.slate, fontFace: 'Calibri' });
    });
    s2.addText('Total réparation (DT HT) : ' + fmt(B.tot.rep, 0) + ' · Remarque : écart absolu taux – seuil (Conforme ≤ 0,5 ; À surveiller ≤ 0,8 ; Dépassement > 0,8).', { x: 0.5, y: 5.35, w: 12.3, h: 0.5, fontSize: 11, color: C.slate, fontFace: 'Calibri' });
    footer(s2);

    /* 3 — par division */
    var s3 = pres.addSlide();
    header(s3, 'Consommation par division', 'Total consommation (DT) et taux moyen (L/100 km)');
    var gl = B.groups.map(function (g) { return g.name.replace(/^DIVISION (DES |DE |D')?/i, '').replace(/^DIRECTION /i, 'Dir. '); });
    gl = B.groups.map(function (g) { var n = g.name.toLowerCase(); return n.charAt(0).toUpperCase() + n.slice(1); });
    s3.addChart(pres.charts.BAR, [{ name: 'Consommation (DT)', labels: gl, values: B.groups.map(function (g) { return Math.round(g.tot.dt); }) }], {
      x: 0.4, y: 1.15, w: 7.3, h: 5.7, barDir: 'bar', chartColors: [C.navy],
      catAxisLabelColor: C.ink, catAxisLabelFontSize: 9, valAxisLabelColor: C.slate, valAxisLabelFontSize: 9, catAxisOrientation: 'maxMin',
      valGridLine: { color: C.mist, size: 0.75 }, catGridLine: { style: 'none' },
      showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: C.ink, dataLabelFontSize: 9, dataLabelFormatCode: '#,##0', showLegend: false
    });
    var trs = [[
      { text: 'Division', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 9 } },
      { text: 'DT', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 9, align: 'right' } },
      { text: 'km', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 9, align: 'right' } },
      { text: 'Taux', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 9, align: 'right' } }
    ]];
    B.groups.forEach(function (g, i) {
      var f = i % 2 ? C.bg : C.paper;
      trs.push([
        { text: gl[i], options: { fontSize: 9, fill: { color: f }, color: C.ink } },
        { text: fmt(g.tot.dt), options: { fontSize: 9, fill: { color: f }, align: 'right', color: C.ink } },
        { text: fmt(g.tot.km), options: { fontSize: 9, fill: { color: f }, align: 'right', color: C.ink } },
        { text: fmt(g.tot.taux, 2), options: { fontSize: 9, fill: { color: f }, align: 'right', bold: true, color: C.navy } }
      ]);
    });
    trs.push([
      { text: 'TOTAL FLOTTE', options: { bold: true, fontSize: 9, fill: { color: C.tot }, color: C.navy } },
      { text: fmt(B.tot.dt), options: { bold: true, fontSize: 9, fill: { color: C.tot }, align: 'right', color: C.navy } },
      { text: fmt(B.tot.km), options: { bold: true, fontSize: 9, fill: { color: C.tot }, align: 'right', color: C.navy } },
      { text: fmt(B.tot.taux, 2), options: { bold: true, fontSize: 9, fill: { color: C.tot }, align: 'right', color: C.navy } }
    ]);
    s3.addTable(trs, { x: 7.9, y: 1.25, w: 5.0, colW: [2.2, 0.95, 0.95, 0.9], border: { pt: 0.5, color: C.mist }, valign: 'middle', rowH: 0.42, fontFace: 'Calibri' });
    footer(s3);

    /* 4 — évolution mensuelle */
    var ms = monthlySummary(from, to);
    if (ms.length) {
      var s4 = pres.addSlide();
      header(s4, 'Évolution mensuelle', 'Ravitaillement (DT) et taux de consommation moyen (L/100 km) — suivi mensuel des index');
      var lab = ms.map(function (o) { return mlabel(o.m, true); });
      s4.addChart(pres.charts.BAR, [{ name: 'Ravitaillement (DT)', labels: lab, values: ms.map(function (o) { return Math.round(o.dt); }) }], {
        x: 0.4, y: 1.15, w: 6.4, h: 5.5, barDir: 'col', chartColors: [C.navy], showTitle: true, title: 'Ravitaillement (DT)', titleFontSize: 12, titleColor: C.ink,
        catAxisLabelColor: C.slate, catAxisLabelFontSize: 9, valAxisLabelColor: C.slate, valAxisLabelFontSize: 9, valGridLine: { color: C.mist, size: 0.75 }, catGridLine: { style: 'none' },
        showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 8, dataLabelFormatCode: '#,##0', showLegend: false
      });
      s4.addChart(pres.charts.LINE, [{ name: 'Taux (L/100 km)', labels: lab, values: ms.map(function (o) { return o.taux == null ? 0 : Number(o.taux.toFixed(2)); }) }], {
        x: 6.9, y: 1.15, w: 6.0, h: 5.5, chartColors: [C.amber], lineSize: 3, lineDataSymbol: 'circle', lineDataSymbolSize: 7, showTitle: true, title: 'Taux moyen (L/100 km)', titleFontSize: 12, titleColor: C.ink,
        catAxisLabelColor: C.slate, catAxisLabelFontSize: 9, valAxisLabelColor: C.slate, valAxisLabelFontSize: 9, valGridLine: { color: C.mist, size: 0.75 }, catGridLine: { style: 'none' },
        showValue: true, dataLabelPosition: 't', dataLabelFontSize: 8, dataLabelFormatCode: '0.0', showLegend: false
      });
      footer(s4, 'Distances > ' + fmt(MAX_KM) + ' km ou négatives exclues des totaux (index à vérifier).');
    }

    /* 5+ — détail par division / subdivision (même tableau que le classeur) */
    var blocks = [];
    B.groups.forEach(function (g) {
      if (g.rows.length || !g.subs.length) blocks.push({ title: g.name, rows: g.rows, tot: g.own || g.tot, totLabel: totLabel(g.name) });
      g.subs.forEach(function (s) { blocks.push({ title: g.name + ' — ' + s.name, rows: s.rows, tot: s.tot, totLabel: 'Total ' + s.name }); });
      if (g.subs.length) blocks.push({ title: g.name + ' — total', rows: [], tot: g.tot, totLabel: 'TOTAL ' + g.name, onlyTot: true });
    });
    var PER = 11;
    var hd = ['Matricule', 'Chauffeur', 'Énergie', 'Conso (DT)', 'Agilis (DT)', 'Distance (km)', 'Taux (L/100)', 'Seuil', 'Réparation (DT HT)', 'Remarque'];
    var colW = [1.15, 2.35, 1.25, 1.0, 1.0, 1.15, 1.0, 0.7, 1.3, 1.3];
    function hdrRow() {
      return hd.map(function (h, i) { return { text: h, options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 9, align: i > 2 && i < 9 ? 'right' : 'center' } }; });
    }
    blocks.forEach(function (b) {
      var pages = Math.max(1, Math.ceil(b.rows.length / PER));
      for (var p = 0; p < pages; p++) {
        var s = pres.addSlide();
        header(s, b.title, 'Consommation, distance, taux et seuil par véhicule — ' + B.label + (pages > 1 ? ' (' + (p + 1) + '/' + pages + ')' : ''));
        var tr = [hdrRow()];
        b.rows.slice(p * PER, (p + 1) * PER).forEach(function (o, i) {
          var f = i % 2 ? C.bg : C.paper;
          var rf = o.rem === 'Conforme' ? C.greenSoft : (o.rem === 'À surveiller' ? C.amberSoft : (o.rem ? C.redSoft : f));
          var op = function (al, extra) { return Object.assign({ fontSize: 9, fill: { color: f }, color: C.ink, align: al }, extra || {}); };
          tr.push([
            { text: o.mat, options: op('left') }, { text: o.chauf, options: op('left') }, { text: o.ene, options: op('left') },
            { text: fmt(o.dt), options: op('right') }, { text: fmt(o.agilis), options: op('right') }, { text: fmt(o.km), options: op('right') },
            { text: fmt(o.taux, 2), options: op('right', { bold: true, color: C.navy }) }, { text: o.seuil == null ? '–' : fmt(o.seuil), options: op('right') },
            { text: fmt(o.rep, 2), options: op('right') }, { text: o.rem || '–', options: op('center', { fill: { color: rf }, bold: true }) }
          ]);
        });
        if (p === pages - 1) {
          var tt = b.tot, to2 = { bold: true, fontSize: 9, fill: { color: C.tot }, color: C.navy };
          tr.push([
            { text: b.totLabel, options: Object.assign({ colspan: 3 }, to2) },
            { text: fmt(tt.dt), options: Object.assign({ align: 'right' }, to2) }, { text: fmt(tt.agilis), options: Object.assign({ align: 'right' }, to2) },
            { text: fmt(tt.km), options: Object.assign({ align: 'right' }, to2) }, { text: fmt(tt.taux, 2), options: Object.assign({ align: 'right' }, to2) },
            { text: '', options: to2 }, { text: fmt(tt.rep, 2), options: Object.assign({ align: 'right' }, to2) }, { text: '', options: to2 }
          ]);
        }
        s.addTable(tr, { x: 0.5, y: 1.2, w: colW.reduce(function (a, c) { return a + c; }, 0), colW: colW, border: { pt: 0.5, color: C.mist }, valign: 'middle', rowH: 0.42, fontFace: 'Calibri' });
        footer(s);
      }
    });

    /* dernier — plus forts écarts au seuil */
    var worst = veh.filter(function (o) { return o.taux != null && o.seuil != null; })
      .sort(function (a, b) { return Math.abs(b.taux - b.seuil) - Math.abs(a.taux - a.seuil); }).slice(0, 10);
    if (worst.length) {
      var sw = pres.addSlide();
      header(sw, 'Véhicules à surveiller', 'Les 10 plus forts écarts entre taux de consommation et seuil — ' + B.label);
      var tw = [[
        { text: 'Matricule', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 10 } },
        { text: 'Chauffeur', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 10 } },
        { text: 'Énergie', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 10 } },
        { text: 'Distance (km)', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 10, align: 'right' } },
        { text: 'Taux', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 10, align: 'right' } },
        { text: 'Seuil', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 10, align: 'right' } },
        { text: 'Écart', options: { bold: true, color: C.paper, fill: { color: C.head }, fontSize: 10, align: 'right' } }
      ]];
      worst.forEach(function (o, i) {
        var f = i % 2 ? C.bg : C.paper, e = o.taux - o.seuil;
        var op = function (al, ex) { return Object.assign({ fontSize: 10, fill: { color: f }, color: C.ink, align: al }, ex || {}); };
        tw.push([{ text: o.mat, options: op('left') }, { text: o.chauf, options: op('left') }, { text: o.ene, options: op('left') },
          { text: fmt(o.km), options: op('right') }, { text: fmt(o.taux, 2), options: op('right', { bold: true }) }, { text: fmt(o.seuil), options: op('right') },
          { text: (e > 0 ? '+' : '') + fmt(e, 2), options: op('right', { bold: true, color: e > 0 ? C.red : '1D4ED8' }) }]);
      });
      sw.addTable(tw, { x: 0.5, y: 1.3, w: 12.3, colW: [1.6, 3.4, 1.9, 1.5, 1.3, 1.2, 1.4], border: { pt: 0.5, color: C.mist }, valign: 'middle', rowH: 0.44, fontFace: 'Calibri' });
      footer(sw);
    }
    return pres;
  }

  /* ============================================================
     IMPORTS (Excel)
     ============================================================ */
  function monthFromSheetName(name) {
    var n = norm(name), m = null;
    var map = [['janv', 1], ['jan', 1], ['fev', 2], ['mars', 3], ['mar', 3], ['avr', 4], ['mai', 5], ['juin', 6], ['juil', 7], ['aout', 8], ['sept', 9], ['sep', 9], ['oct', 10], ['nov', 11], ['dec', 12]];
    for (var i = 0; i < map.length; i++) { if (n.indexOf(map[i][0]) === 0) { m = map[i][1]; break; } }
    if (!m) return null;
    var y = n.match(/(\d{4})\s*$/);
    var yy = y ? y[1] : (n.match(/(\d{2})\s*$/) ? '20' + n.match(/(\d{2})\s*$/)[1] : null);
    return yy ? (yy + '-' + pad(m)) : null;
  }
  function parseMonthlySheet(ws, XL) {
    var aoa = XL.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
    var h = -1;
    for (var i = 0; i < Math.min(aoa.length, 15); i++) { if (aoa[i] && aoa[i][0] != null && norm(aoa[i][0]).indexOf('immat') === 0) { h = i; break; } }
    if (h < 0) return null;
    var head = aoa[h].map(norm);
    function col(keys, dflt) {
      for (var j = 0; j < head.length; j++) {
        if (head[j].indexOf('agilis') >= 0) continue; /* colonnes « … Agilis » ignorées : le taux part de la consommation déclarée par l'utilisateur */
        for (var k = 0; k < keys.length; k++) { if (head[j].indexOf(keys[k]) >= 0) return j; }
      }
      return dflt;
    }
    var c = {
      mat: 0, marque: col(['marque'], 1), cv: col(['cv'], 2), mec: col(['m.e.c', 'mec'], 3), ene: col(['energie'], 4), pla: col(['places'], 5), div: col(['division'], 6),
      qd: col(['reservoir debut'], 7), id: col(['index debut'], 8), qf: col(['reservoir fin'], 9), if_: col(['index fin'], 10),
      rav: col(['consommation declaree par utilisateur'], col(['ravitaillement'], 11)), /* consommation déclarée par l'utilisateur en priorité */ sol: col(['solde'], 12), prix: col(['prix'], 14), qty: col(['quantite consommee'], 15), seuil: col(['seuil'], 17), obs: col(['observ'], 18)
    };
    var out = [];
    for (var r = h + 1; r < aoa.length; r++) {
      var row = aoa[r];
      if (!row || row[0] == null || String(row[0]).trim() === '') continue;
      var mec = row[c.mec];
      if (mec instanceof Date) mec = mec.getFullYear() + '-' + pad(mec.getMonth() + 1) + '-' + pad(mec.getDate());
      var o = [null, String(row[0]).trim(), row[c.marque] || '', num(row[c.cv]) != null ? num(row[c.cv]) : row[c.cv], mec || '', row[c.ene] || '', num(row[c.pla]), row[c.div] || '',
        num(row[c.qd]), num(row[c.id]), num(row[c.qf]), num(row[c.if_]), num(row[c.rav]), num(row[c.sol]), num(row[c.prix]), num(row[c.qty]), num(row[c.seuil]), row[c.obs] ? String(row[c.obs]) : ''];
      if (o[R.QTY] == null) {
        var L = o[R.RAV], O = o[R.PRIX], H = o[R.QD], J = o[R.QF];
        if (L != null && O && H != null && J != null) o[R.QTY] = Math.round((L / O + (H - J)) * 1000) / 1000;
      }
      out.push(o);
    }
    return out;
  }
  function parseBilanSheet(ws, XL) {
    var aoa = XL.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
    var h = -1;
    for (var i = 0; i < Math.min(aoa.length, 15); i++) { if (aoa[i] && norm(aoa[i][0]) === 'matricule' && norm(aoa[i][1]) === 'chauffeur') { h = i; break; } }
    if (h < 0) return null;
    var groups = [], cur = null, sub = null;
    var TOP = ['direction regionale sfax', 'direction centrale zone sud', 'division des ressources humaines', 'division clientele', 'division commerciale', 'division de reseaux', 'division des finances et moyens'];
    for (var r = h + 1; r < aoa.length; r++) {
      var row = aoa[r];
      if (!row || row[0] == null) continue;
      var a = String(row[0]).trim(), n = norm(a);
      if (n.indexOf('total') === 0) continue;
      var empty = row.slice(1, 9).every(function (v) { return v == null || v === ''; });
      if (empty) {
        var isTop = TOP.indexOf(n) >= 0 || (a === a.toUpperCase() && n.indexOf('chef division') !== 0);
        if (isTop) { cur = { name: a, rows: [], subs: [] }; groups.push(cur); sub = null; }
        else if (cur) { sub = { name: a, rows: [] }; cur.subs.push(sub); }
        continue;
      }
      if (!cur) continue;
      var b = [a, row[1] || '', row[2] || '', num(row[3]) || 0, num(row[4]) || 0, num(row[5]) || 0, num(row[6]), num(row[7]), num(row[8]) || 0];
      (sub || cur).rows.push(b);
    }
    return groups.length ? groups : null;
  }

  function readFile(file, cb) {
    if (!window.XLSX) { alert('Bibliothèque Excel (XLSX) non chargée.'); return; }
    var fr = new FileReader();
    fr.onload = function (e) {
      var wb;
      try { wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array', cellDates: true }); }
      catch (err) { alert('Fichier illisible : ' + err.message); return; }
      cb(wb);
    };
    fr.readAsArrayBuffer(file);
  }

  /* ============================================================
     INTERFACE
     ============================================================ */
  function root() { return document.getElementById('tab-gestion-carburant'); }
  function css() {
    return '<style>' +
      '#tab-gestion-carburant .gc-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap}' +
      '#tab-gestion-carburant .gc-sel,#tab-gestion-carburant .gc-inp{padding:9px 12px;border:1px solid var(--border);border-radius:10px;background:#fff;font-size:14px;color:var(--text);max-width:100%}' +
      '#tab-gestion-carburant .gc-note{font-size:12.5px;color:var(--secondary);margin-top:6px}' +
      '#tab-gestion-carburant .stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:14px}' +
      '#tab-gestion-carburant .stat-card{padding:14px;gap:12px}' +
      '#tab-gestion-carburant .stat-icon{width:44px;height:44px;font-size:21px;flex-shrink:0}' +
      '#tab-gestion-carburant .gc-wrap{overflow:auto;max-height:600px;border:1px solid var(--border);border-radius:12px}' +
      '#tab-gestion-carburant .gc-wrap table{min-width:980px}' +
      '#tab-gestion-carburant .gc-wrap th,#tab-gestion-carburant .gc-wrap td{padding:8px 10px;font-size:12.5px;white-space:nowrap}' +
      '#tab-gestion-carburant .gc-wrap thead th{position:sticky;top:0;z-index:2;background:#2f5496;color:#fff}' +
      '#tab-gestion-carburant .num{text-align:right}' +
      '#tab-gestion-carburant tr.gc-g td{background:#8ea9db;font-weight:700}' +
      '#tab-gestion-carburant tr.gc-s td{background:#d9e1f2;font-weight:700}' +
      '#tab-gestion-carburant tr.gc-t td{background:#ddebf7;font-weight:700}' +
      '#tab-gestion-carburant tr.gc-gt td{background:#bdd7ee;font-weight:800}' +
      '#tab-gestion-carburant tr.gc-v{cursor:pointer}' +
      '#tab-gestion-carburant .gc-seg{display:inline-flex;border:1px solid var(--border);border-radius:10px;overflow:hidden}' +
      '#tab-gestion-carburant .gc-seg button{padding:9px 14px;border:0;background:#fff;cursor:pointer;font-size:13.5px;font-weight:600;color:var(--secondary)}' +
      '#tab-gestion-carburant .gc-seg button.on{background:#1e3a5f;color:#fff}' +
      '#tab-gestion-carburant .bad{color:#b91c1c;font-weight:700}' +
      '#gc-modal{position:fixed;inset:0;background:rgba(15,23,42,.55);display:none;align-items:center;justify-content:center;z-index:9999;padding:16px}' +
      '#gc-modal.open{display:flex}' +
      '#gc-modal .box{background:#fff;border-radius:16px;max-width:880px;width:100%;max-height:92vh;overflow:auto;padding:22px;box-shadow:var(--shadow-lg)}' +
      '</style>';
  }

  function shell() {
    var el = root(); if (!el) return false;
    el.innerHTML = css() +
      '<div class="card">' +
        '<div class="card-header" style="flex-wrap:wrap;gap:12px">' +
          '<div><div class="card-title">⛽ Gestion de carburant</div><div class="card-subtitle" id="gc-sub"></div></div>' +
          '<div class="gc-seg" id="gc-seg">' +
            '<button data-v="bilan" onclick="GestionCarburant.setView(\'bilan\')">Consommation par division</button>' +
            '<button data-v="suivi" onclick="GestionCarburant.setView(\'suivi\')">Suivi des index</button>' +
          '</div>' +
        '</div>' +
        '<div class="gc-bar">' +
          '<button class="btn btn-primary btn-sm" onclick="GestionCarburant.pick(\'mensuel\')">📤 Importer les données mensuelles</button>' +
          '<button class="btn btn-secondary btn-sm" onclick="GestionCarburant.pick(\'bilan\')">📊 Importer le bilan par division</button>' +
          '<button class="btn btn-success btn-sm" onclick="GestionCarburant.exportXlsx()">📥 Rapport Excel</button>' +
          '<button class="btn btn-success btn-sm" onclick="GestionCarburant.exportPptx()">📽️ Rapport PowerPoint</button>' +
          '<button class="btn btn-secondary btn-sm" onclick="GestionCarburant.exportTemplate()">🧾 Modèle mensuel</button>' +
          '<button class="btn btn-secondary btn-sm" onclick="GestionCarburant.resetData()">↩️ Données d’origine</button>' +
          '<input type="file" id="gc-file-mensuel" accept=".xlsx,.xls" style="display:none" onchange="GestionCarburant.onFile(this,\'mensuel\')">' +
          '<input type="file" id="gc-file-bilan" accept=".xlsx,.xls" style="display:none" onchange="GestionCarburant.onFile(this,\'bilan\')">' +
        '</div>' +
        '<div class="gc-bar" style="margin-top:12px">' +
          '<label style="font-size:13px;color:var(--secondary)">Source du bilan :</label>' +
          '<select id="gc-mode" class="gc-sel" onchange="GestionCarburant.setMode(this.value)">' +
            '<option value="base">Classeur Carburant (valeurs publiées)</option>' +
            '<option value="calc">Recalculé depuis le suivi mensuel</option>' +
          '</select>' +
          '<span id="gc-period" style="display:none"><label style="font-size:13px;color:var(--secondary)">Période :</label> ' +
          '<select id="gc-from" class="gc-sel" onchange="GestionCarburant.setPeriod()"></select> → ' +
          '<select id="gc-to" class="gc-sel" onchange="GestionCarburant.setPeriod()"></select></span>' +
        '</div>' +
        '<div class="gc-note" id="gc-info"></div>' +
      '</div>' +
      '<div class="stats-grid" id="gc-kpis"></div>' +
      '<div id="gc-body"></div>' +
      '<div id="gc-modal" onclick="if(event.target===this)GestionCarburant.closeModal()"><div class="box" id="gc-modal-box"></div></div>';
    return true;
  }

  function kpiCard(icon, bg, label, value) {
    return '<div class="stat-card"><div class="stat-icon" style="background:' + bg + '">' + icon + '</div>' +
      '<div><div class="stat-value" style="font-size:22px;font-weight:800">' + value + '</div>' +
      '<div class="stat-label" style="font-size:13px;color:var(--secondary)">' + label + '</div></div></div>';
  }

  function fillPeriod() {
    var ms = months(), h = '';
    ms.forEach(function (k) { h += '<option value="' + k + '">' + esc(mlabel(k)) + '</option>'; });
    var f = document.getElementById('gc-from'), t = document.getElementById('gc-to');
    f.innerHTML = h; t.innerHTML = h;
    if (!S.from || ms.indexOf(S.from) < 0) S.from = ms[0] || '';
    if (!S.to || ms.indexOf(S.to) < 0) S.to = ms[ms.length - 1] || '';
    if (!S.month || ms.indexOf(S.month) < 0) S.month = ms[ms.length - 1] || '';
    f.value = S.from; t.value = S.to;
  }

  function render() {
    if (!root()) return;
    if (!S.ready) { loadStore(); if (!shell()) return; S.ready = true; }
    fillPeriod();
    document.getElementById('gc-mode').value = S.mode;
    document.getElementById('gc-period').style.display = S.mode === 'calc' ? 'inline' : 'none';
    var btns = document.querySelectorAll('#gc-seg button');
    for (var i = 0; i < btns.length; i++) btns[i].className = btns[i].getAttribute('data-v') === S.view ? 'on' : '';
    var ms = months();
    document.getElementById('gc-sub').textContent = 'Données : Carburant 30/11/2026 (bilan par division) et suivi carburant (historique des index, ' + (ms.length ? mlabel(ms[0], true) + ' → ' + mlabel(ms[ms.length - 1], true) : 'aucun mois') + ')';
    var B = computeBilan(S.mode, S.from, S.to);
    var veh = bilanVehicleRows(B), nDep = veh.filter(function (o) { return o.rem === 'Dépassement'; }).length;
    document.getElementById('gc-kpis').innerHTML =
      kpiCard('🚗', '#dbeafe', 'Véhicules suivis', fmt(B.tot.n)) +
      kpiCard('💰', '#d1fae5', 'Consommation (DT)', fmt(B.tot.dt)) +
      kpiCard('💳', '#fef3c7', 'Montant Agilis (DT)', fmt(B.tot.agilis)) +
      kpiCard('🛣️', '#e0e7ff', 'Distance (km)', fmt(B.tot.km)) +
      kpiCard('📈', '#cffafe', 'Taux moyen (L/100 km)', fmt(B.tot.taux, 2)) +
      kpiCard('⚠️', '#fee2e2', 'En dépassement', fmt(nDep));
    document.getElementById('gc-info').textContent = 'Source affichée : ' + B.label + '. Remarque = écart absolu taux – seuil (Conforme ≤ 0,5 ; À surveiller ≤ 0,8 ; Dépassement > 0,8).';
    if (S.view === 'bilan') renderBilan(B); else renderSuivi();
  }

  function renderBilan(B) {
    var h = '<div class="card"><div class="card-header" style="flex-wrap:wrap;gap:12px"><div class="card-title">📊 Consommation par division — bilan annuel 2026</div>' +
      '<div class="gc-bar"><input id="gc-q" class="gc-inp" type="search" placeholder="Matricule, chauffeur…" value="' + esc(S.q) + '" oninput="GestionCarburant.setQ(this.value)">' +
      '<select id="gc-cat" class="gc-sel" onchange="GestionCarburant.setCat(this.value)">' +
      '<option value="">Toutes les remarques</option><option value="Conforme">Conforme</option><option value="À surveiller">À surveiller</option><option value="Dépassement">Dépassement</option></select></div></div>' +
      '<div class="gc-wrap"><table class="data-table"><thead><tr>' +
      '<th>Matricule</th><th>Chauffeur</th><th>Énergie</th><th class="num">Total consommation (DT)</th><th class="num">Montant AGILIS (DT)</th><th class="num">Distance (km)</th><th class="num">Taux moyen (L/100 km)</th><th class="num">Seuil</th><th class="num">Réparation 2026 (DT HT)</th><th>Remarque</th>' +
      '</tr></thead><tbody id="gc-tbody"></tbody></table></div></div>';
    document.getElementById('gc-body').innerHTML = h;
    document.getElementById('gc-cat').value = S.fCat;
    fillBilanBody(B);
  }
  function fillBilanBody(B) {
    B = B || computeBilan(S.mode, S.from, S.to);
    var q = norm(S.q), cat = S.fCat, h = '';
    function vr(o) {
      if (q && norm(o.mat + ' ' + o.chauf).indexOf(q) < 0) return '';
      if (cat && o.rem !== cat) return '';
      return '<tr class="gc-v" onclick="GestionCarburant.openVehicle(\'' + esc(o.mat) + '\')"><td>' + esc(o.mat) + '</td><td>' + esc(o.chauf) + '</td><td>' + esc(o.ene) + '</td>' +
        '<td class="num">' + fmt(o.dt) + '</td><td class="num">' + fmt(o.agilis) + '</td><td class="num">' + fmt(o.km) + '</td><td class="num"><b>' + fmt(o.taux, 2) + '</b></td>' +
        '<td class="num">' + (o.seuil == null ? '–' : fmt(o.seuil)) + '</td><td class="num">' + fmt(o.rep, 2) + '</td>' +
        '<td>' + (o.rem ? '<span class="badge badge-' + remCls(o.rem) + '">' + o.rem + '</span>' : '–') + '</td></tr>';
    }
    function tr(label, t, cls) {
      return '<tr class="' + cls + '"><td colspan="3">' + esc(label) + '</td><td class="num">' + fmt(t.dt) + '</td><td class="num">' + fmt(t.agilis) + '</td><td class="num">' + fmt(t.km) + '</td><td class="num">' + fmt(t.taux, 2) + '</td><td></td><td class="num">' + fmt(t.rep, 2) + '</td><td></td></tr>';
    }
    B.groups.forEach(function (g) {
      var inner = '';
      g.rows.forEach(function (o) { inner += vr(o); });
      var subs = '';
      g.subs.forEach(function (s) {
        var sv = ''; s.rows.forEach(function (o) { sv += vr(o); });
        if (sv || (!q && !cat)) subs += '<tr class="gc-s"><td colspan="10">' + esc(s.name) + '</td></tr>' + sv + tr('Total ' + s.name, s.tot, 'gc-t');
      });
      if (!inner && !subs) return;
      h += '<tr class="gc-g"><td colspan="10">' + esc(g.name) + '</td></tr>' + inner;
      if (g.subs.length) { if (g.rows.length) h += tr('Total direct', g.own, 'gc-t'); h += subs + tr('TOTAL ' + g.name, g.tot, 'gc-gt'); }
      else h += tr(totLabel(g.name), g.tot, 'gc-t');
    });
    h += tr('TOTAL FLOTTE – DRT SFAX', B.tot, 'gc-gt');
    document.getElementById('gc-tbody').innerHTML = h;
  }

  function renderSuivi() {
    var ms = months(), opts = '';
    ms.slice().reverse().forEach(function (k) { opts += '<option value="' + k + '"' + (k === S.month ? ' selected' : '') + '>' + esc(mlabel(k)) + '</option>'; });
    var ctl = monthControl(S.month), nAnom = ctl.filter(function (c) { return c.idx; }).length, nSeuil = ctl.filter(function (c) { return c.rem === 'Dépassement'; }).length;
    var tot = { dt: 0, km: 0, L: 0 };
    ctl.forEach(function (c) { var rv = num(c.r[R.RAV]); if (rv != null) tot.dt += rv; var d = distOk(c.r); if (d != null) tot.km += d; var q = litres(c.r); if (q != null) tot.L += q; });
    var h = '<div class="card"><div class="card-header" style="flex-wrap:wrap;gap:12px"><div class="card-title">🔎 Suivi des index — contrôle du mois</div>' +
      '<div class="gc-bar"><label style="font-size:13px;color:var(--secondary)">Mois :</label><select class="gc-sel" onchange="GestionCarburant.setMonth(this.value)">' + opts + '</select>' +
      '<input class="gc-inp" type="search" placeholder="Matricule, marque, division…" value="' + esc(S.q) + '" oninput="GestionCarburant.setQ(this.value,true)"></div></div>' +
      '<div class="gc-note" style="margin:0 0 10px">' + ctl.length + ' véhicules relevés · ' + fmt(tot.dt) + ' DT · ' + fmt(tot.km) + ' km · ' + fmt(tot.L) + ' L · <b>' + nAnom + '</b> index à vérifier (rupture de continuité ou distance invalide) · <b>' + nSeuil + '</b> hors seuil. Cliquer sur une ligne pour l’historique du véhicule.</div>' +
      '<div class="gc-wrap"><table class="data-table"><thead><tr><th>Matricule</th><th>Marque</th><th>Énergie</th><th>Division</th><th class="num">Index début</th><th class="num">Index fin</th><th class="num">Distance (km)</th>' +
      '<th class="num">Ravitaillement (DT)</th><th class="num">Solde (DT)</th><th class="num">Litres</th><th class="num">Taux</th><th class="num">Seuil</th><th>Contrôle</th></tr></thead><tbody id="gc-tbody-suivi"></tbody></table></div></div>';
    document.getElementById('gc-body').innerHTML = h;
    fillSuiviBody(ctl);
  }
  function fillSuiviBody(ctl) {
    ctl = ctl || monthControl(S.month);
    var q = norm(S.q), h = '';
    ctl.forEach(function (c) {
      var r = c.r;
      if (q && norm(r[R.MAT] + ' ' + r[R.MARQUE] + ' ' + r[R.DIV]).indexOf(q) < 0) return;
      var bad = c.dist != null && (c.dist < 0 || c.dist > MAX_KM);
      h += '<tr class="gc-v" onclick="GestionCarburant.openVehicle(\'' + esc(r[R.MAT]) + '\')"><td>' + esc(r[R.MAT]) + '</td><td>' + esc(r[R.MARQUE]) + '</td><td>' + esc(r[R.ENE]) + '</td><td>' + esc(r[R.DIV]) + '</td>' +
        '<td class="num">' + fmt(num(r[R.ID])) + '</td><td class="num">' + fmt(num(r[R.IF])) + '</td><td class="num' + (bad ? ' bad' : '') + '">' + fmt(c.dist) + '</td>' +
        '<td class="num">' + fmt(num(r[R.RAV])) + '</td><td class="num">' + fmt(num(r[R.SOL])) + '</td><td class="num">' + fmt(litres(r), 1) + '</td><td class="num"><b>' + fmt(c.taux, 2) + '</b></td><td class="num">' + (c.seuil == null ? '–' : fmt(c.seuil)) + '</td>' +
        '<td>' + (c.flags.length ? '<span class="badge badge-' + (c.idx ? 'danger' : 'warning') + '" title="' + esc(c.flags.join(' · ')) + '">' + esc(c.flags[0]) + (c.flags.length > 1 ? ' +' + (c.flags.length - 1) : '') + '</span>' : '<span class="badge badge-success">OK</span>') + '</td></tr>';
    });
    var el = document.getElementById('gc-tbody-suivi'); if (el) el.innerHTML = h || '<tr><td colspan="13" style="text-align:center;padding:24px;color:var(--secondary)">Aucun relevé pour ce mois.</td></tr>';
  }

  /* historique d'un véhicule (modal) */
  function openVehicle(mat) {
    var rs = rowsByMat()[mat] || [];
    var chauf = '';
    bilanVehicleRows(computeBilan('base')).forEach(function (o) { if (o.mat === mat) chauf = o.chauf; });
    var last = rs[rs.length - 1] || [];
    var h = '<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><div style="font-size:18px;font-weight:800">' + esc(mat) + ' — ' + esc(chauf || '') + '</div>' +
      '<div class="gc-note">' + esc(last[R.MARQUE] || '') + ' · ' + esc(last[R.ENE] || '') + ' · ' + esc(last[R.DIV] || '') + '</div></div>' +
      '<button class="btn btn-secondary btn-sm" onclick="GestionCarburant.closeModal()">✕</button></div>' +
      '<div class="gc-wrap" style="margin-top:14px"><table class="data-table" style="min-width:820px"><thead><tr><th>Mois</th><th class="num">Index début</th><th class="num">Index fin</th><th class="num">Distance</th><th class="num">Ravitaillement (DT)</th><th class="num">Solde (DT)</th><th class="num">Prix litre</th><th class="num">Litres</th><th class="num">Taux</th><th class="num">Seuil</th><th>Obs.</th></tr></thead><tbody>';
    var t = { dt: 0, km: 0, L: 0 };
    rs.forEach(function (r) {
      var d = dist(r), bad = d != null && (d < 0 || d > MAX_KM), tx = tauxRow(r);
      var rv = num(r[R.RAV]); if (rv != null) t.dt += rv; var dk = distOk(r); if (dk != null) t.km += dk; var q = litres(r); if (q != null) t.L += q;
      h += '<tr><td>' + esc(mlabel(r[R.M])) + '</td><td class="num">' + fmt(num(r[R.ID])) + '</td><td class="num">' + fmt(num(r[R.IF])) + '</td><td class="num' + (bad ? ' bad' : '') + '">' + fmt(d) + '</td>' +
        '<td class="num">' + fmt(rv) + '</td><td class="num">' + fmt(num(r[R.SOL])) + '</td><td class="num">' + fmt(num(r[R.PRIX]), 3) + '</td><td class="num">' + fmt(q, 1) + '</td><td class="num"><b>' + fmt(tx, 2) + '</b></td><td class="num">' + (num(r[R.SEUIL]) == null ? '–' : fmt(num(r[R.SEUIL]))) + '</td><td>' + esc(r[R.OBS] || '') + '</td></tr>';
    });
    h += '<tr class="gc-gt"><td>Total</td><td></td><td></td><td class="num">' + fmt(t.km) + '</td><td class="num">' + fmt(t.dt) + '</td><td></td><td></td><td class="num">' + fmt(t.L, 1) + '</td><td class="num">' + fmt(t.km > 0 ? t.L / t.km * 100 : null, 2) + '</td><td></td><td></td></tr></tbody></table></div>' +
      '<div class="gc-note">Distances négatives ou &gt; ' + fmt(MAX_KM) + ' km : index à vérifier, exclues des totaux.</div>';
    document.getElementById('gc-modal-box').innerHTML = h;
    document.getElementById('gc-modal').className = 'open';
  }
  function closeModal() { var m = document.getElementById('gc-modal'); if (m) m.className = ''; PENDING = null; }

  /* ---------- imports : interface ---------- */
  function pick(kind) { var el = document.getElementById('gc-file-' + kind); if (el) { el.value = ''; el.click(); } }
  function onFile(input, kind) {
    var f = input.files && input.files[0]; if (!f) return;
    readFile(f, function (wb) { if (kind === 'bilan') importBilan(wb); else previewMensuel(wb, f.name); });
  }
  function importBilan(wb) {
    var g = null, name = '';
    for (var i = 0; i < wb.SheetNames.length && !g; i++) { g = parseBilanSheet(wb.Sheets[wb.SheetNames[i]], XLSX); name = wb.SheetNames[i]; }
    if (!g) { alert('Aucune feuille « Consommation par division » reconnue (colonnes attendues : Matricule, Chauffeur, Énergie, Total consommation…).'); return; }
    var n = 0; g.forEach(function (x) { n += x.rows.length; x.subs.forEach(function (s) { n += s.rows.length; }); });
    if (!confirm('Remplacer le bilan par division par celui de la feuille « ' + name + ' » (' + n + ' véhicules) ?')) return;
    ST.bilan = g; saveStore(); S.mode = 'base'; render();
    alert('Bilan importé : ' + n + ' véhicules.');
  }
  function previewMensuel(wb, fname) {
    var items = [];
    wb.SheetNames.forEach(function (sn) {
      var rows = parseMonthlySheet(wb.Sheets[sn], XLSX);
      if (rows && rows.length) items.push({ sheet: sn, key: monthFromSheetName(sn), rows: rows });
    });
    if (!items.length) { alert('Aucune feuille mensuelle reconnue. La première colonne doit s’intituler « IMMAT. » (format du fichier suivi carburant).'); return; }
    PENDING = items;
    var known = {}; allRows().forEach(function (r) { known[r[R.MAT]] = 1; });
    var ys = {}; months().forEach(function (k) { ys[k.slice(0, 4)] = 1; }); ys['2026'] = 1; ys['2027'] = 1;
    var h = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div><div style="font-size:18px;font-weight:800">📤 Importer les données mensuelles</div><div class="gc-note">' + esc(fname) + ' — vérifiez le mois de chaque feuille ; les relevés déjà présents pour le même mois et le même véhicule seront remplacés.</div></div>' +
      '<button class="btn btn-secondary btn-sm" onclick="GestionCarburant.closeModal()">✕</button></div>' +
      '<div class="gc-wrap" style="margin-top:12px"><table class="data-table" style="min-width:560px"><thead><tr><th>Feuille</th><th>Véhicules</th><th>Nouveaux</th><th>Mois à enregistrer</th></tr></thead><tbody>';
    items.forEach(function (it, i) {
      var nw = it.rows.filter(function (r) { return !known[r[R.MAT]]; }).length;
      var cur = it.key ? it.key.slice(5) : '', cy = it.key ? it.key.slice(0, 4) : '2026';
      var mo = '<option value="">— ignorer —</option>';
      for (var m = 1; m <= 12; m++) mo += '<option value="' + pad(m) + '"' + (cur === pad(m) ? ' selected' : '') + '>' + MOIS[m - 1] + '</option>';
      var yo = Object.keys(ys).sort().map(function (y) { return '<option' + (y === cy ? ' selected' : '') + '>' + y + '</option>'; }).join('');
      h += '<tr><td>' + esc(it.sheet) + '</td><td class="num">' + it.rows.length + '</td><td class="num">' + nw + '</td><td><select class="gc-sel" id="gc-pm-' + i + '">' + mo + '</select> <select class="gc-sel" id="gc-py-' + i + '">' + yo + '</select></td></tr>';
    });
    h += '</tbody></table></div><div class="gc-bar" style="margin-top:14px;justify-content:flex-end"><button class="btn btn-secondary" onclick="GestionCarburant.closeModal()">Annuler</button><button class="btn btn-primary" onclick="GestionCarburant.confirmMensuel()">✅ Importer</button></div>';
    document.getElementById('gc-modal-box').innerHTML = h;
    document.getElementById('gc-modal').className = 'open';
  }
  function confirmMensuel() {
    if (!PENDING) return;
    var added = 0, used = {}, last = '';
    PENDING.forEach(function (it, i) {
      var m = document.getElementById('gc-pm-' + i).value, y = document.getElementById('gc-py-' + i).value;
      if (!m) return;
      var key = y + '-' + m;
      if (used[key]) { alert('Le mois ' + mlabel(key) + ' est sélectionné pour deux feuilles. Corrigez avant d’importer.'); added = -1; return; }
      used[key] = 1;
    });
    if (added < 0) return;
    PENDING.forEach(function (it, i) {
      var m = document.getElementById('gc-pm-' + i).value, y = document.getElementById('gc-py-' + i).value;
      if (!m) return;
      var key = y + '-' + m;
      it.rows.forEach(function (r) {
        var c = r.slice(); c[R.M] = key;
        ST.mon = ST.mon.filter(function (x) { return !(monthKey(x[R.M]) === key && x[R.MAT] === c[R.MAT]); });
        ST.mon.push(c); added++;
      });
      if (key > last) last = key;
    });
    PENDING = null;
    if (!added) { alert('Aucune feuille sélectionnée.'); return; }
    saveStore();
    S.mode = 'calc'; S.from = ''; S.to = ''; S.month = last;
    closeModal(); S.view = 'suivi'; render();
    alert(added + ' relevés mensuels importés. Le bilan est désormais recalculé depuis le suivi mensuel.');
  }
  function resetData() {
    if (!confirm('Supprimer tous les imports faits dans l’application et revenir aux données d’origine (Carburant 30/11/2026 + suivi carburant 11/12/2026) ?')) return;
    ST = { mon: [], bilan: null }; saveStore(); S.mode = 'base'; S.from = ''; S.to = ''; S.month = ''; render();
  }

  /* ---------- exports : téléchargement ---------- */
  function download(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  async function exportXlsx() {
    if (!window.ExcelJS) { alert('Bibliothèque ExcelJS non chargée.'); return; }
    try {
      var r = buildExcelWorkbook(window.ExcelJS, { mode: S.mode, from: S.from, to: S.to });
      var buf = await r.wb.xlsx.writeBuffer();
      download(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Gestion_Carburant_DRT_Sfax_' + today() + '.xlsx');
    } catch (e) { console.error(e); alert('Export Excel impossible : ' + e.message); }
  }
  async function exportPptx() {
    if (!window.PptxGenJS) { alert('Bibliothèque PptxGenJS non chargée.'); return; }
    try {
      var pres = buildPptx(window.PptxGenJS, { mode: S.mode, from: S.from, to: S.to });
      await pres.writeFile({ fileName: 'Gestion_Carburant_DRT_Sfax_' + today() + '.pptx' });
    } catch (e) { console.error(e); alert('Export PowerPoint impossible : ' + e.message); }
  }
  /* modèle de saisie du mois : mêmes colonnes que les feuilles du suivi carburant */
  function exportTemplate() {
    if (!window.XLSX) { alert('Bibliothèque XLSX non chargée.'); return; }
    var ms = months(), lastKey = ms[ms.length - 1] || '2026-12';
    var y = parseInt(lastKey.slice(0, 4), 10), m = parseInt(lastKey.slice(5, 7), 10) + 1; if (m > 12) { m = 1; y++; }
    var key = y + '-' + pad(m);
    var by = rowsByMat(), head = ['IMMAT.', 'MARQUE', 'CV', 'M.E.C', 'ENERGIE', 'PLACES', 'DIVISION', 'Quantité Réservoir\nDébut du mois (L)', 'Index\nDébut du mois', 'Quantité Réservoir\nFin du mois (L)', 'Index\nFin du mois', 'Total ravitaillement\nconsommé (DT)', 'Solde Restant\n(DT)', 'Distance\nParcourue (km)', 'Prix du Litre\n(DT)', 'Quantité Consommée\n(L)', 'Taux Consommation\n(L/100 km)', 'Seuil\n(L/100 km)', 'Observations'];
    var aoa = [head];
    Object.keys(by).forEach(function (mat) {
      var l = by[mat][by[mat].length - 1], n = aoa.length + 1;
      aoa.push([mat, l[R.MARQUE], l[R.CV], l[R.MEC], l[R.ENE], l[R.PLA], l[R.DIV], null, num(l[R.IF]), null, null, null, null,
        { f: 'IF(AND(ISNUMBER(K' + n + '),ISNUMBER(I' + n + ')),K' + n + '-I' + n + ',"-")' }, num(l[R.PRIX]), null,
        { f: 'IF(AND(ISNUMBER(P' + n + '),ISNUMBER(N' + n + '),N' + n + '<>0),P' + n + '/N' + n + '*100,"-")' }, num(l[R.SEUIL]), '']);
    });
    var ws = XLSX.utils.aoa_to_sheet(aoa), wb = XLSX.utils.book_new();
    ws['!cols'] = [14, 16, 6, 12, 20, 8, 40, 14, 12, 14, 12, 16, 12, 12, 12, 14, 14, 10, 24].map(function (w) { return { wch: w }; });
    XLSX.utils.book_append_sheet(wb, ws, MOIS_C[m - 1].replace('.', '') + String(y).slice(2));
    XLSX.writeFile(wb, 'Modele_suivi_carburant_' + key + '.xlsx');
  }

  /* ---------- interactions ---------- */
  function setView(v) { S.view = v; render(); }
  function setMode(v) { S.mode = v; render(); }
  function setPeriod() {
    S.from = document.getElementById('gc-from').value; S.to = document.getElementById('gc-to').value;
    if (S.from > S.to) { var t = S.from; S.from = S.to; S.to = t; }
    render();
  }
  function setMonth(k) { S.month = k; renderSuivi(); }
  function setQ(v, suivi) { S.q = v; if (suivi || S.view === 'suivi') fillSuiviBody(); else fillBilanBody(); }
  function setCat(v) { S.fCat = v; fillBilanBody(); }

  window.GestionCarburant = {
    render: function () { var bc = document.getElementById('breadcrumb-current'); if (bc) bc.textContent = 'Gestion de carburant'; render(); },
    setView: setView, setMode: setMode, setPeriod: setPeriod, setMonth: setMonth, setQ: setQ, setCat: setCat,
    pick: pick, onFile: onFile, confirmMensuel: confirmMensuel, closeModal: closeModal, openVehicle: openVehicle,
    exportXlsx: exportXlsx, exportPptx: exportPptx, exportTemplate: exportTemplate, resetData: resetData,
    /* exposé pour les tests / rapport_global */
    _core: { computeBilan: computeBilan, buildExcelWorkbook: buildExcelWorkbook, buildPptx: buildPptx, monthControl: monthControl, monthlySummary: monthlySummary,
      parseMonthlySheet: parseMonthlySheet, parseBilanSheet: parseBilanSheet, monthFromSheetName: monthFromSheetName, months: months, setStore: function (s) { ST = s; CACHE = null; }, loadStore: loadStore, tauxRow: tauxRow, litres: litres }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = window.GestionCarburant;
})();
