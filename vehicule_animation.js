/* ==========================================================================
   VEHICULE_ANIMATION.JS — Parc Auto DRT Sfax — Tunisie Telecom
   BLOC ADDITIF — animations de la fiche « Mon Véhicule » (consultation par l'utilisateur).
   Ne modifie AUCUNE fonction existante : le module observe l'apparition de la carte
   .vehicle-detail-card (rendue par app.js) et l'enrichit.

   • En-tête : la voiture 🚗 devient une petite scène animée (la voiture arrive,
     roule sur une route qui défile, roues qui tournent, phares, rebond léger).
   • Les blocs de la fiche apparaissent en cascade.
   • Les barres de progression (vidange, chaîne) se remplissent ; pulsation si critique.
   • Le bloc « Alertes actives » attire l'œil (sirène clignotante).
   • Les kilométrages « 270 750 km » comptent de 0 jusqu'à la valeur.
   Respecte « réduire les animations » du téléphone (aucune animation dans ce cas).
   Désactivation rapide : localStorage.setItem('va_off','1')
   ========================================================================== */
(function () {
  'use strict';
  if (window.__vehiculeAnimationLoaded) return;
  window.__vehiculeAnimationLoaded = true;

  function reduced() { try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function off() { try { return localStorage.getItem('va_off') === '1'; } catch (e) { return false; } }

  var CSS = [
    '.va-scene{display:block;margin:0 auto 6px;width:230px;max-width:80%;height:auto;overflow:visible}',
    '.va-road-dash{stroke-dasharray:14 12;animation:va-road .55s linear infinite}',
    '@keyframes va-road{to{stroke-dashoffset:-26}}',
    '.va-car{animation:va-enter .95s cubic-bezier(.2,.9,.25,1) both}',
    '.va-car.va-noenter{animation:none}',
    '@keyframes va-enter{from{transform:translateX(-150px);opacity:0}60%{opacity:1}to{transform:translateX(0);opacity:1}}',
    '.va-body{animation:va-bounce .9s ease-in-out infinite;transform-origin:center bottom}',
    '@keyframes va-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}',
    '.va-wheel{transform-box:fill-box;transform-origin:center;animation:va-spin .6s linear infinite}',
    '@keyframes va-spin{to{transform:rotate(360deg)}}',
    '.va-speed{animation:va-speed .7s ease-out infinite;opacity:0}',
    '.va-speed.s2{animation-delay:.23s}.va-speed.s3{animation-delay:.46s}',
    '@keyframes va-speed{0%{opacity:.75;transform:translateX(0)}100%{opacity:0;transform:translateX(-26px)}}',
    '.va-beam{animation:va-beam 1.4s ease-in-out infinite}',
    '@keyframes va-beam{0%,100%{opacity:.35}50%{opacity:.7}}',
    '.va-in{opacity:0;transform:translateY(14px);animation:va-up .5s cubic-bezier(.2,.8,.2,1) forwards}',
    '@keyframes va-up{to{opacity:1;transform:none}}',
    '.va-siren{display:inline-block;animation:va-siren .9s ease-in-out infinite}',
    '@keyframes va-siren{0%,100%{transform:scale(1);filter:none}50%{transform:scale(1.25) rotate(-8deg);filter:drop-shadow(0 0 5px #ef4444)}}',
    '.va-alert{animation:va-up .5s cubic-bezier(.2,.8,.2,1) forwards,va-glow 2.2s ease-in-out 1s infinite}',
    '@keyframes va-glow{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,0)}50%{box-shadow:0 0 0 5px rgba(239,68,68,.22)}}',
    '.va-pulse{animation:va-pulse 1.6s ease-in-out infinite}',
    '@keyframes va-pulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.25) saturate(1.2)}}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('va-style')) return;
    var st = document.createElement('style'); st.id = 'va-style'; st.textContent = CSS; document.head.appendChild(st);
  }

  /* Scène : route + voiture (carrosserie rouge, vitres, phares, roues) */
  function sceneSvg(noEnter) {
    return '<svg class="va-scene" viewBox="0 0 240 110" role="img" aria-label="Véhicule" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="va-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f87171"/><stop offset="1" stop-color="#dc2626"/></linearGradient>' +
      '<linearGradient id="va-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fde68a" stop-opacity=".9"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></linearGradient></defs>' +
      '<rect x="0" y="88" width="240" height="22" rx="4" fill="rgba(15,23,42,.35)"/>' +
      '<line class="va-road-dash" x1="0" y1="99" x2="240" y2="99" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>' +
      '<g class="va-car' + (noEnter ? ' va-noenter' : '') + '"><g class="va-body">' +
      '<g stroke="#bfdbfe" stroke-width="2" stroke-linecap="round"><line class="va-speed" x1="52" y1="58" x2="36" y2="58"/><line class="va-speed s2" x1="50" y1="68" x2="30" y2="68"/><line class="va-speed s3" x1="54" y1="78" x2="40" y2="78"/></g>' +
      '<path d="M60 80 L60 66 Q60 60 66 58 L88 54 L104 38 Q108 34 114 34 L152 34 Q158 34 162 38 L178 54 L190 58 Q198 60 198 68 L198 80 Z" fill="url(#va-g)"/>' +
      '<path d="M100 54 L111 40 Q113 38 116 38 L128 38 L128 54 Z" fill="#dbeafe"/><path d="M134 38 L151 38 Q154 38 156 41 L168 54 L134 54 Z" fill="#dbeafe"/>' +
      '<rect x="128" y="38" width="6" height="16" fill="#b91c1c"/>' +
      '<rect x="180" y="62" width="14" height="7" rx="2" fill="#fef9c3"/><rect x="62" y="62" width="9" height="6" rx="2" fill="#fca5a5"/>' +
      '<path class="va-beam" d="M194 63 L238 52 L238 78 L194 69 Z" fill="url(#va-b)"/>' +
      '<rect x="60" y="76" width="138" height="5" rx="2" fill="#991b1b"/>' +
      '<g><circle cx="94" cy="82" r="13" fill="#0f172a"/><g class="va-wheel"><circle cx="94" cy="82" r="8" fill="#cbd5e1"/><path d="M94 74 V90 M86 82 H102 M88.3 76.3 L99.7 87.7 M99.7 76.3 L88.3 87.7" stroke="#64748b" stroke-width="1.6"/></g><circle cx="94" cy="82" r="2.4" fill="#475569"/></g>' +
      '<g><circle cx="164" cy="82" r="13" fill="#0f172a"/><g class="va-wheel"><circle cx="164" cy="82" r="8" fill="#cbd5e1"/><path d="M164 74 V90 M156 82 H172 M158.3 76.3 L169.7 87.7 M169.7 76.3 L158.3 87.7" stroke="#64748b" stroke-width="1.6"/></g><circle cx="164" cy="82" r="2.4" fill="#475569"/></g>' +
      '</g></g></svg>';
  }

  var seen = {}; // matricule → dernier affichage (évite de rejouer toute l'animation à chaque rafraîchissement)

  function countUp(el) {
    var node = null;
    for (var i = 0; i < el.childNodes.length; i++) { if (el.childNodes[i].nodeType === 3 && /^\s*\d[\d\s\u00a0\u202f]*\s*km\s*$/i.test(el.childNodes[i].nodeValue)) { node = el.childNodes[i]; break; } }
    if (!node) return;
    var original = node.nodeValue, target = parseInt(original.replace(/[^\d]/g, ''), 10);
    if (!(target > 0)) return;
    var t0 = null, dur = 900;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node.nodeValue = p >= 1 ? original : Math.round(target * e).toLocaleString('fr-FR') + ' km';
      if (p < 1) requestAnimationFrame(step);
    }
    node.nodeValue = '0 km'; requestAnimationFrame(step);
  }

  function enhance(card) {
    if (card.getAttribute('data-va')) return;
    card.setAttribute('data-va', '1');
    if (off() || reduced()) return;
    injectCss();
    var h2 = card.querySelector('.vehicle-detail-header h2'), mat = h2 ? h2.textContent.trim() : '';
    var repeat = mat && seen[mat] && (Date.now() - seen[mat] < 60000);
    if (mat) seen[mat] = Date.now();

    // 1. scène animée à la place de l'icône 🚗
    var icon = card.querySelector('.vehicle-icon-big');
    if (icon) { icon.innerHTML = sceneSvg(repeat); icon.style.fontSize = '0'; icon.style.marginBottom = '4px'; }
    if (repeat) return; // rafraîchissement rapide (ex. après modification du km) : pas de rejeu

    // 2. alertes actives
    var body = card.querySelector('.vehicle-detail-body'), alertBox = null;
    if (body) {
      for (var i = 0; i < body.children.length; i++) { var c = body.children[i]; if (/Alertes actives/.test(c.textContent) && !c.classList.contains('detail-section')) { alertBox = c; break; } }
      if (alertBox) {
        alertBox.classList.add('va-alert');
        var title = alertBox.firstElementChild; if (title) title.innerHTML = title.innerHTML.replace('🚨', '<span class="va-siren">🚨</span>');
      }
    }
    // 3. apparition en cascade
    var blocks = card.querySelectorAll('.detail-section, .detail-item'), n = 0;
    Array.prototype.forEach.call(blocks, function (b) { if (b.closest('.va-in')) return; b.classList.add('va-in'); b.style.animationDelay = (0.25 + n * 0.07) + 's'; n++; });
    // 4. barres de progression
    Array.prototype.forEach.call(card.querySelectorAll('.km-progress-fill'), function (f) {
      var w = f.style.width || '0%'; f.style.width = '0%'; f.style.transition = 'width 1.1s cubic-bezier(.2,.8,.2,1) .5s';
      requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.width = w; }); });
      if (f.classList.contains('danger')) setTimeout(function () { f.classList.add('va-pulse'); }, 1800);
    });
    // 5. compteurs de kilométrage
    Array.prototype.forEach.call(card.querySelectorAll('.detail-item-value'), countUp);
  }

  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.classList && root.classList.contains('vehicle-detail-card')) { enhance(root); return; }
    var cards = root.querySelectorAll ? root.querySelectorAll('.vehicle-detail-card') : [];
    Array.prototype.forEach.call(cards, enhance);
  }

  function start() {
    scan(document.body);
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, scan); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.VehiculeAnimation = { enhance: enhance, sceneSvg: sceneSvg };
})();
