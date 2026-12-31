/* ============================================================
   BLOC ADDITIF — MODULE DEMANDE DE TRAVAUX v2
   Fichier : demande_travaux_v2.js
   Stockage : même Gist que l'app (this.data.demandesTravaux)
   Côté utilisateur : formulaire protégé par mot de passe
   Côté admin     : onglet dédié avec validation / rejet / export
   À inclure dans admin.html ET index.html après app.js :
   <script src="demande_travaux_v2.js"></script>
   ============================================================ */

(function () {
  'use strict';

  // ── Table des utilisateurs (mot de passe → nom complet) ──
  const TRAVAUX_USERS = {
    'KM-2026':  'Kais Mejdoub',
    'KMS-2026': 'Karim Mestiri',
    '71342':  'Zied Ouledabdallah',
    '71348':  'Mongia El Mekki',
    'HMZ-2026': 'Hichem Mzid',
    'MA-2026':  'Mourad Ammar',
    'ZJ-2026':  'Zaher Jemni',
    'BC-2026':  'Bassem Chaari',
    'ABJ-2026': 'Anis Ben Jemaa',
    'AJ-2026':  'Aref Jarraya',
    'SL-2026':  'Sabeur Louhichi',
    'MK-2026':  'Makram Makhlouf',
    'AWS-2026': 'Abdelwaheb Saadaoui',
    'WM-2026':  'Walid Masmoudi',
    'HA-2026':  'Hichem Abdelmoula',
    'WB-2026':  'Wissem Bouguecha',
    'ST-2026':  'Salma Trigui',
    'FK-2026':  'Fakher Krichen',
    'JG-2026':  'Jesser Gharbi',
    'FBS-2026': 'Fethi Ben Salem',
    'SC-2026':  'Sami Chaari',
    '71348':  'Mongia El Mekki',
    'NB-2026':  'Nabil Ben Jemaa',
    'HF-2026':  'Hanen Feki',
    'ND-2026':  'Nabil Derouiche',
    'KH-2026':  'Kais Hassayoun',
    'SH-2026':  'Sameh Hentati'   // BLOC ADDITIF — Mme Sameh Hentati (CFRT)
  };
  // ── Table des véhicules autorisés par utilisateur (mot de passe → matricules) ──
  const TRAVAUX_USER_VEHICLES = {
    'KM-2026':  ['17-349945','17-349213','17-354454','17-355702','17-357079','17-368832'],
    'KMS-2026': ['17-349945','17-349213','17-354454','17-355702','17-357079','17-368832'],
    '71342':  ['17-353430','17-357146','17-349212','17-355884','17-371048','17-346876'],
    'HMZ-2026': ['17-351899'],
    'MA-2026':  ['17-357077','17-357076','17-357075','17-354453'],
    'ZJ-2026':  ['17-370280','17-370309','17-368829','17-368834','17-367822','17-355695','17-355697','17-355700','17-355703','17-355556','17-355557','17-351511','17-351301','17-349624','17-349762','17-344534','17-17-357076'],
    'BC-2026':  ['17-345137','17-346875','17-351255','17-355699','17-355704','17-357075','17-357143','17-357144','17-357148','17-367820','17-367821','17-368831','17-370279'],
    'ABJ-2026': ['17-344532','17-346799','17-349623','17-349763','17-351512','17-354453','17-355455','17-355558','17-355698','17-355701','17-355705','17-367818','17-367819','17-368830','17-370281'],
    'AJ-2026':  ['17-351890','17-354452','17-354455','17-354456','17-355456','17-355555','17-355696','17-356835','17-357074','17-357078','17-357145','17-357149','17-368833','17-363395','17-369453','17-370307','17-370308'],
    'SL-2026':  ['17-351890','17-354452','17-354455','17-354456','17-355456','17-355555','17-355696','17-356835','17-357074','17-357078','17-357145','17-357149','17-368833','17-363395','17-369453','17-370307','17-370308'],
    'MK-2026':  ['17-357149','17-370307','17-357145'],
    'AWS-2026': ['17-369453'],
    'WM-2026':  ['17-357074'],
    'HA-2026':  ['17-349945','17-349213','17-354454','17-355702','17-357079','17-368832'],
    'WB-2026':  ['17-349935'],
    'ST-2026':  ['17-351435'],
    'FK-2026':  ['17-351401'],
    'JG-2026':  ['17-370280','17-370309','17-368829','17-368834','17-367822','17-355695','17-355697','17-355700','17-355703','17-355556','17-355557','17-351511','17-351301','17-349624','17-349762','17-344534','17-357076'],
    'FBS-2026': ['17-344532','17-346799','17-349623','17-349763','17-351512','17-354453','17-355455','17-355558','17-355698','17-355701','17-355705','17-367818','17-367819','17-368830','17-370281'],
    'SC-2026':  ['17-345137','17-346875','17-346876','17-351255','17-355699','17-355704','17-357075','17-357143','17-357144','17-357148','17-367820','17-367821','17-368831','17-370279'],
    '71348':  ['17-349212','17-357146','17-371048','17-353430','17-356884','17-346876'],
    'NB-2026':  ['17-356842'],
    'HF-2026':  ['17-349212'],
    'ND-2026':  ['17-349212','17-371048'],
    'KH-2026':  ['17-355881'],
    'SH-2026':  ['17-348917']     // BLOC ADDITIF — Polo 6
  };

  // ── Résoudre la liste des véhicules selon le nom d'utilisateur ──
  // (cherche d'abord par mot de passe par défaut, fallback via nom)
  function getVehiclesForUser(nom) {
    // Chercher la clé (mot de passe par défaut) correspondant au nom
    for (var pwd in TRAVAUX_USERS) {
      if (TRAVAUX_USERS[pwd] === nom && TRAVAUX_USER_VEHICLES[pwd]) {
        return TRAVAUX_USER_VEHICLES[pwd];
      }
    }
    return null; // null = pas de restriction (accès libre)
  }

  // BLOC ADDITIF — Ordre de Mission : accès à tous les véhicules du parc
  TRAVAUX_USERS['NG-2026'] = 'Noureddine Guellali';
  TRAVAUX_USER_VEHICLES['NG-2026'] = [];
  const OM_TOUT_PARC = ['Zied Ouledabdallah', 'Noureddine Guellali']; // 71342 et NG-2026
  const OM_SEULEMENT = ['Noureddine Guellali']; // pas d'accès aux autres modules
  function getOMVehiclesForUser(nom) {
    if (OM_TOUT_PARC.indexOf(nom) === -1) return getVehiclesForUser(nom);
    var pa = window.parcAuto;
    var veh = (pa && pa.data && pa.data.vehicles) || [];
    var mats = veh.map(function (v) { return v && v.matricule; }).filter(Boolean);
    return mats.filter(function (m, i) { return mats.indexOf(m) === i; }).sort();
  }
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — Récupérer la marque/modèle d'un véhicule depuis parcAuto.data.vehicles
  function getMarqueFromMat(mat) {
    try {
      var pa = window.parcAuto;
      var veh = pa && pa.data && pa.data.vehicles;
      if (!veh || !mat) return '';
      var norm = function(s) { return String(s||'').trim().toUpperCase().replace(/[\s\-]/g,''); };
      var matN = norm(mat);
      var found = veh.find(function(v) { return norm(v.matricule||'') === matN; });
      return found ? (found.modele || '') : '';
    } catch(e) { return ''; }
  }

  // BLOC ADDITIF — Récupérer le chauffeur habituel d'un véhicule depuis parcAuto.data.vehicles
  // Corrections de fautes de frappe connues sur des noms de chauffeurs (saisies dans la fiche
  // du parc) : la clé est le nom tel qu'il apparaît (mal orthographié), la valeur le nom correct.
  // Pour ajouter une correction : ajouter une ligne "faute": "nom correct" ci-dessous.
  var NOM_CHAUFFEUR_CORRECTIONS = {
    'Riadh Akni': 'Riadh Makni'
  };
  var NOM_CHAUFFEUR_CORRECTIONS_NORM = {};
  Object.keys(NOM_CHAUFFEUR_CORRECTIONS).forEach(function (k) {
    NOM_CHAUFFEUR_CORRECTIONS_NORM[k.trim().toLowerCase()] = NOM_CHAUFFEUR_CORRECTIONS[k];
  });
  function correctChauffeurNom(nom) {
    if (!nom) return nom;
    var key = nom.trim().toLowerCase();
    return NOM_CHAUFFEUR_CORRECTIONS_NORM[key] || nom;
  }
  function getChauffeurForVehicle(mat) {
    try {
      var pa = window.parcAuto;
      var veh = pa && pa.data && pa.data.vehicles;
      if (!veh || !mat) return '';
      var norm = function(s) { return String(s||'').trim().toUpperCase().replace(/[\s\-]/g,''); };
      var matN = norm(mat);
      var found = veh.find(function(v) { return norm(v.matricule||'') === matN; });
      return found ? correctChauffeurNom(found.chauffeur || '') : '';
    } catch(e) { return ''; }
  }
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — CIN / Grade automatiques (fiche "Parc Auto DRT Sfax" + trombinoscope)
  // Source PRIMAIRE : table indexée par MATRICULE, extraite des colonnes CIN/GRADE du
  // fichier Parc_AUTO_DRT_SFAX_2026_updated.xlsx (source la plus fiable — chaque véhicule
  // y a son chauffeur, son CIN et son grade). Pour mettre à jour : reprendre les colonnes
  // "N° IMMAT", "CIN", "GRADE" du fichier à jour et régénérer les lignes ci-dessous.
  var CIN_GRADE_BY_MATRICULE = {
    "17-356884": { cin: "8843782", grade: "خبير تقني مساعد" },
    "17-351899": { cin: "05281319", grade: "متصرف عام" },
    "17-344532": { cin: "11068217", grade: "مساعد تقني" },
    "17-370280": { cin: "11064484", grade: "مساعد تقني" },
    "17-346875": { cin: "05251611", grade: "خبير تقني رئيس" },
    "17-346876": { cin: "04767231", grade: "خبير تقني رئيس" },
    "17-349623": { cin: "08789824", grade: "مساعد تقني" },
    "17-370309": { cin: "11055468", grade: "مساعد تقني" },
    "17-368829": { cin: "11014978", grade: "خبير تقني مساعد" },
    "17-349763": { cin: "01309901", grade: "خبير تقني عام" },
    "17-368834": { cin: "11049063", grade: "مساعد تقني" },
    "17-367822": { cin: "04708020", grade: "مهندس عام" },
    "17-351512": { cin: "01316943", grade: "تقني" },
    "17-354453": { cin: "05283185", grade: "مهندس عام" },
    "17-355455": { cin: "08186401", grade: "مهندس عام" },
    "17-357076": { cin: "01333434", grade: "مهندس عام" },
    "17-355558": { cin: "06157302", grade: "خبير تقني رئيس" },
    "17-355695": { cin: "05241162", grade: "خبير تقني" },
    "17-355697": { cin: "05268575", grade: "خبير تقني" },
    "17-355698": { cin: "05247067", grade: "مهندس عام" },
    "17-355699": { cin: "05284533", grade: "تقني" },
    "17-355703": { cin: "01290138", grade: "خبير تقني" },
    "17-355701": { cin: "01297583", grade: "خبير تقني عام" },
    "17-355700": { cin: "04903948", grade: "خبير تقني مساعد" },
    "17-355704": { cin: "08791663", grade: "مساعد تقني" },
    "17-355705": { cin: "05252068", grade: "خبير تقني مساعد" },
    "17-357075": { cin: "05338366", grade: "خبير تقني رئيس" },
    "17-355557": { cin: "04903948", grade: "خبير تقني مساعد" },
    "17-357077": { cin: "05329654", grade: "مهندس عام" },
    "17-357143": { cin: "11806574", grade: "مساعد تقني" },
    "17-357148": { cin: "05236120", grade: "مهندس عام" },
    "17-367818": { cin: "08830198", grade: "تقني" },
    "17-367819": { cin: "05245475", grade: "خبير تقني رئيس" },
    "17-367820": { cin: "08821061", grade: "خبير تقني مساعد" },
    "17-367821": { cin: "09241825", grade: "مساعد تقني" },
    "17-351511": { cin: "11046234", grade: "خبير تقني مساعد" },
    "17-351301": { cin: "01278600", grade: "خبير تقني رئيس" },
    "17-368830": { cin: "08195255", grade: "خبير تقني رئيس" },
    "17-368831": { cin: "11044932", grade: "خبير تقني مساعد" },
    "17-349624": { cin: "", grade: "مساعد تقني" },
    "17-349762": { cin: "05343292", grade: "خبير تقني" },
    "17-370281": { cin: "08792372", grade: "خبير تقني مساعد" },
    "17-344534": { cin: "01332760", grade: "مهندس عام" },
    "17-349213": { cin: "08410886", grade: "مهندس عام" },
    "17-349945": { cin: "08809661", grade: "خبير في الإعلامية" },
    "17-354454": { cin: "05283907", grade: "متصرف عام" },
    "17-355702": { cin: "05309377", grade: "متصرف عام" },
    "17-357079": { cin: "05279960", grade: "إعلامي عام" },
    "17-368832": { cin: "05333896", grade: "متصرف رئيس" },
    "17-351890": { cin: "05248612", grade: "عون مختص درجة ثالثة" },
    "17-354452": { cin: "01331778", grade: "مهندس عام" },
    "17-354455": { cin: "05291417", grade: "إعلامي عام" },
    "17-354456": { cin: "08414613", grade: "تقني" },
    "17-355456": { cin: "05312334", grade: "مهندس عام" },
    "17-355555": { cin: "05330713", grade: "مهندس عام" },
    "17-355696": { cin: "05362076", grade: "مهندس رئيس" },
    "17-356835": { cin: "05378069", grade: "مهندس عام" },
    "17-357074": { cin: "05362455", grade: "خبير تقني" },
    "17-357078": { cin: "08843782", grade: "خبير تقني مساعد" },
    "17-357145": { cin: "05317339", grade: "خبير تقني" },
    "17-368833": { cin: "01320172", grade: "مهندس عام" },
    "17-363395": { cin: "11058518", grade: "تقني" },
    "17-369453": { cin: "05306069", grade: "مهندس عام" },
    "17-370307": { cin: "05305504", grade: "مهندس رئيس" },
    "17-349212": { cin: "08171056", grade: "تقني تجاري" },
    "17-357146": { cin: "05272823", grade: "خبير في التصرف" },
    "17-371048": { cin: "05265229", grade: "خبير تقني مساعد" }
  };

  // Source SECONDAIRE (fallback) : trombinoscope du personnel extrait de "Hamdi.xlsx"
  // (nom arabe, nom français, grade, CIN), utilisé par nom quand le matricule n'a pas
  // (encore) de CIN/GRADE renseigné dans le fichier du parc. Pour mettre à jour :
  // reprendre les colonnes nom/الاسم و اللقب/grd/cin du fichier et ajouter une ligne ici.
  var CIN_GRADE_ROSTER = [
    { nomFr: "Abdelwaheb Saadaoui", nomAr: "عبد الوهاب السعداوي", grade: "مهندس عام", cin: "05306069" },
    { nomFr: "Sami Châari", nomAr: "سامي الشعري", grade: "مهندس عام", cin: "05236120" },
    { nomFr: "Aref Jarrya", nomAr: "عارف الجراية", grade: "مهندس عام", cin: "05378069" },
    { nomFr: "Sabeur Louhichi", nomAr: "صابر الوحيشي", grade: "مهندس عام", cin: "01320172" },
    { nomFr: "Mourad Ammar", nomAr: "مراد عمار", grade: "مهندس عام", cin: "05329654" },
    { nomFr: "Walid Chakroun", nomAr: "وليد شقرون", grade: "مهندس عام", cin: "05330713" },
    { nomFr: "Ridha Ayouni", nomAr: "رضا العيوني", grade: "مهندس عام", cin: "01332760" },
    { nomFr: "Faouzi Charfeddine", nomAr: "فوزي شرف الدين", grade: "خبير تقني عام", cin: "01297583" },
    { nomFr: "Fathi Ben Salem", nomAr: "فتحي بن سالم", grade: "مهندس عام", cin: "05247067" },
    { nomFr: "Hichem Abdelmoula", nomAr: "هشام عبد المولى", grade: "إعلامي عام", cin: "05279960" },
    { nomFr: "Zied Ouled Abdallah", nomAr: "زياد أولاد عبد الله", grade: "متصرف عام", cin: "05312131" },
    { nomFr: "Anis Ben Jemaa", nomAr: "انيس بن جامع", grade: "مهندس عام", cin: "05283185" },
    { nomFr: "Nawel Ben Ameur", nomAr: "نوال بن عامر", grade: "مهندس عام", cin: "08186401" },
    { nomFr: "Kais Mejdoub", nomAr: "قيس المجدوب", grade: "متصرف عام", cin: "05283907" },
    { nomFr: "Imed Haj Kacem", nomAr: "عماد الحاج قاسم", grade: "متصرف عام", cin: "05309377" },
    { nomFr: "Hichem Mzid", nomAr: "هشام مزيد", grade: "متصرف عام", cin: "05281319" },
    { nomFr: "Hela Suissi", nomAr: "هالة السويسي", grade: "مهندس عام", cin: "04708020" },
    { nomFr: "Badreddine Hamza", nomAr: "بدر الدين حمزة", grade: "خبير تقني عام", cin: "01309901" },
    { nomFr: "Moez Boudaouara", nomAr: "معز بودوارة", grade: "مهندس عام", cin: "01331778" },
    { nomFr: "Zaher Jomni", nomAr: "زاهر الجمني", grade: "مهندس عام", cin: "01333434" },
    { nomFr: "Ramzi Taktak", nomAr: "رمزي تقتق", grade: "مهندس عام", cin: "08410886" },
    { nomFr: "Kamel H'lioui", nomAr: "كمال الحليوي", grade: "إعلامي عام", cin: "05291417" },
    { nomFr: "Walid M'hiri", nomAr: "وليد المهيري", grade: "مهندس عام", cin: "05312334" },
    { nomFr: "Makram Makhlouf", nomAr: "مكرم مخلوف", grade: "مهندس رئيس", cin: "05305504" },
    { nomFr: "Aref Abdelmoula", nomAr: "عارف عبد المولى", grade: "خبير تقني رئيس", cin: "01278600" },
    { nomFr: "Bassem Châari", nomAr: "بسام الشعري", grade: "خبير تقني رئيس", cin: "05338366" },
    { nomFr: "Med El Jeid", nomAr: "محمد الجيد", grade: "مهندس رئيس", cin: "05362076" },
    { nomFr: "Naceur Aissaoui", nomAr: "الناصر العيساوي", grade: "خبير تقني رئيس", cin: "06157302" },
    { nomFr: "Kais Ezzedine", nomAr: "قيس عز الدين", grade: "خبير تقني رئيس", cin: "04767231" },
    { nomFr: "Karim Mestouri", nomAr: "كريم المستوري", grade: "متصرف رئيس", cin: "05333896" },
    { nomFr: "Walid Bouaziz", nomAr: "وليد بو عزيز", grade: "خبير تقني رئيس", cin: "05324767" },
    { nomFr: "Ahmed Chaabouni", nomAr: "احمد الشعبوني", grade: "خبير تقني رئيس", cin: "05245475" },
    { nomFr: "Mejid Assili", nomAr: "ماجد العسيلي", grade: "خبير تقني رئيس", cin: "08195255" },
    { nomFr: "Lotfi Daoued", nomAr: "لطفي داود", grade: "خبير تقني رئيس", cin: "05251611" },
    { nomFr: "Ali Ellouze", nomAr: "علي اللوز", grade: "خبير تقني رئيس", cin: "08170716" },
    { nomFr: "Walid Masmoudi", nomAr: "وليد المصمودي", grade: "خبير تقني", cin: "05362455" },
    { nomFr: "Med Banneni", nomAr: "محمد البناني", grade: "خبير تقني", cin: "05317339" },
    { nomFr: "Atef Driss", nomAr: "عاطف ادريس", grade: "خبير تقني", cin: "05268575" },
    { nomFr: "Hamdi Ben Aouicha", nomAr: "حمدى بن عويشة", grade: "خبير في التصرف", cin: "05272823" },
    { nomFr: "Slim Boussarsar", nomAr: "سليم بو صرصار", grade: "خبير تقني", cin: "05241162" },
    { nomFr: "Riadh Makni", nomAr: "رياض مقني", grade: "تقني تجاري", cin: "08171056" },
    { nomFr: "Thameur Ben Naouar", nomAr: "ثامر بن نوار", grade: "خبير تقني مساعد", cin: "05265229" },
    { nomFr: "Hassan Bejaoui", nomAr: "حسن البجاوي", grade: "خبير تقني مساعد", cin: "8843782" },
    { nomFr: "Nabil Allouche", nomAr: "نبيل علوش", grade: "خبير تقني مساعد", cin: "05252068" },
    { nomFr: "Walid Ben Oun", nomAr: "وليد بنعون", grade: "خبير تقني مساعد", cin: "04903948" },
    { nomFr: "Jesser Gharbi", nomAr: "جاسر الغربي", grade: "خبير تقني مساعد", cin: "11014978" },
    { nomFr: "Mahmoud Khalfallah", nomAr: "محمود خلف الله", grade: "خبير تقني مساعد", cin: "11046234" },
    { nomFr: "Ameur Ben Mansour", nomAr: "عامر بن منصور", grade: "خبير تقني مساعد", cin: "08792372" },
    { nomFr: "Hamza Bettoumia", nomAr: "حمزة بالتومية", grade: "خبير تقني مساعد", cin: "11044932" },
    { nomFr: "Tarek Ben Mbarek", nomAr: "طارق بن مبارك", grade: "خبير تقني مساعد", cin: "08821061" },
    { nomFr: "Safwen Ben Nsir", nomAr: "صفوان بن نصير", grade: "تقني", cin: "11058518" },
    { nomFr: "Houssem Hssayen", nomAr: "حسام حسييّن", grade: "تقني", cin: "11095183" },
    { nomFr: "Kamel Ksibi", nomAr: "كمال الكسيبي", grade: "تقني", cin: "08414613" },
    { nomFr: "Moez Hammemi", nomAr: "معز الحمامي", grade: "عون مختص درجة ثالثة", cin: "05248612" },
    { nomFr: "Hamadi Zneidi", nomAr: "حمادي الزنايدي", grade: "تقني", cin: "01316943" },
    { nomFr: "Moez Remida", nomAr: "معز رميدة", grade: "تقني", cin: "08830198" },
    { nomFr: "Adnen Amri", nomAr: "عدنان العامري", grade: "تقني", cin: "05284533" },
    { nomFr: "Taha Abdelhak Hamli", nomAr: "طه عبد الحق حملي", grade: "مساعد تقني", cin: "11055468" },
    { nomFr: "Med Ali Montassar", nomAr: "محمد علي منتصر", grade: "مساعد تقني", cin: "11049063" },
    { nomFr: "Wardi Dali", nomAr: "وردي الدالي", grade: "مساعد تقني", cin: "11064484" },
    { nomFr: "Hatem Kolsi", nomAr: "حاتم القلسي", grade: "مساعد تقني", cin: "08791663" },
    { nomFr: "Saifeddine Ayouni", nomAr: "سيف الدين العيوني", grade: "مساعد تقني", cin: "09241825" },
    { nomFr: "Karim Ben Hamza", nomAr: "كريم بن حمزة", grade: "مساعد تقني", cin: "11068217" },
    { nomFr: "Amin Ben Hsan", nomAr: "أمين بن حسن", grade: "مساعد تقني", cin: "11806574" },
    { nomFr: "Ghazi Wali", nomAr: "غازي والي", grade: "مساعد تقني", cin: "08789824" },
    // BLOC ADDITIF — 3 entrées manquantes identifiées via Parc_AUTO_DRT_SFAX_2026_updated.xlsx
    // (noms arabes fournis directement par l'utilisateur, non déduits/translittérés)
    { nomFr: "Fathi Mselmeni", nomAr: "فتحي مسلماني", grade: "خبير تقني", cin: "01290138" },
    { nomFr: "Ammar Ben khammar", nomAr: "عمار بن خمار", grade: "خبير تقني", cin: "05343292" },
    { nomFr: "Slimen Ghalleb", nomAr: "سليمان غلاب", grade: "خبير في الإعلامية", cin: "08809661" },
    // BLOC ADDITIF — Chauffeurs/agents manquants (ordres de mission du compte KM-2026,
    // fichier Copie_de_Ordre_Mission-2022.xlsx) : nom arabe + CIN uniquement.
    // nomFr vide et grade vide = non fournis ; la recherche se fait donc par le nom arabe.
    { nomFr: "", nomAr: "رضوان الحديجي", grade: "", cin: "05290526" },
    { nomFr: "", nomAr: "مروى المشاني", grade: "", cin: "08882663" },
    { nomFr: "", nomAr: "أيمن برهوم", grade: "", cin: "08839495" },
    { nomFr: "", nomAr: "ساسي بن فرحات", grade: "", cin: "08151529" },
    { nomFr: "", nomAr: "كمال علوي", grade: "", cin: "05236347" },
    { nomFr: "", nomAr: "أميرة كمون", grade: "", cin: "08895164" },
    { nomFr: "", nomAr: "محمد معز الحشيشسة", grade: "", cin: "11001789" },
    { nomFr: "", nomAr: "أحمد حمادي", grade: "", cin: "08784618" },
    { nomFr: "", nomAr: "محمد الطرابلسي", grade: "", cin: "08855359" },
    { nomFr: "", nomAr: "عادل الطهاري", grade: "", cin: "08767525" },
    { nomFr: "", nomAr: "بلال لندة", grade: "", cin: "08835769" },
    { nomFr: "", nomAr: "نورة مؤنس", grade: "", cin: "05355893" },
    { nomFr: "", nomAr: "أحمد جبران", grade: "", cin: "08826128" },
    { nomFr: "", nomAr: "أحمد قدورة", grade: "", cin: "11084619" },
    { nomFr: "", nomAr: "نوفل الطرابلسي", grade: "", cin: "05399943" },
    { nomFr: "", nomAr: "محمد عادل الطياشي", grade: "", cin: "11085704" },
    { nomFr: "", nomAr: "سمية بن براهيم", grade: "", cin: "08791024" },
    { nomFr: "", nomAr: "رفيق النوري", grade: "", cin: "08801844" },
    { nomFr: "", nomAr: "زياد المزغني", grade: "", cin: "08861130" },
    { nomFr: "", nomAr: "معز الخنيسي", grade: "", cin: "08871947" },
    { nomFr: "", nomAr: "مكرم بن غزلان", grade: "", cin: "05296853" },
    { nomFr: "", nomAr: "سليم السويسي", grade: "", cin: "05376301" },
    { nomFr: "", nomAr: "حمدي شقرون", grade: "", cin: "08795878" },
    { nomFr: "", nomAr: "هاجر خشلوف", grade: "", cin: "08774158" },
    { nomFr: "", nomAr: "عبد الهادي عروس", grade: "", cin: "05259830" },
    { nomFr: "", nomAr: "صابر الدردوري", grade: "", cin: "08405577" },
    { nomFr: "", nomAr: "صابرين شرف الدين", grade: "", cin: "08862021" }
    // FIN BLOC ADDITIF

  ];

  function normMat(s) { return String(s || '').trim().toUpperCase().replace(/[\s]/g, ''); }

  // Normalise un nom français/latin : minuscule, accents retirés, tirets/espaces
  // multiples réduits, préfixes de civilité retirés.
  function normNomFr(s) {
    return String(s || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .trim().toLowerCase()
      .replace(/^(mr|mme|melle|m\.)[\s\-\.]*/i, '')
      .replace(/[\s\-']+/g, ' ')
      .trim();
  }
  // Normalise un nom arabe : espaces multiples réduits (les caractères arabes
  // n'ont pas de casse ni de diacritiques à retirer ici).
  function normNomAr(s) {
    return String(s || '').trim().replace(/[\s]+/g, ' ');
  }

  function tokenize(s) { return s ? s.split(' ').filter(Boolean) : []; }
  // Forme "compacte" (sans espaces ni apostrophes) pour comparer des noms écrits
  // parfois en un seul mot, parfois en plusieurs (ex: "Benaouicha" / "Ben Aouicha").
  function compactNom(s) { return String(s || '').replace(/[^a-z0-9\u0600-\u06FF]/g, ''); }

  // Cherche la personne correspondant à un nom de chauffeur (FR ou AR) dans le
  // trombinoscope, avec tolérance sur l'ordre des mots / accents / espacement / variantes.
  function findRosterEntry(chauffeurNom) {
    if (!chauffeurNom) return null;
    var inFr = normNomFr(chauffeurNom);
    var inAr = normNomAr(chauffeurNom);
    var inFrTokens = tokenize(inFr);
    var inCompact = compactNom(inFr) || compactNom(inAr);
    var best = null, bestScore = 0;
    CIN_GRADE_ROSTER.forEach(function (e) {
      var eFr = normNomFr(e.nomFr);
      var eAr = normNomAr(e.nomAr);
      var eCompact = compactNom(eFr) || compactNom(eAr);
      var score = 0;
      if (inFr && eFr === inFr) score = 100;
      else if (inAr && eAr && eAr === inAr) score = 100;
      else if (inCompact && eCompact && inCompact === eCompact) score = 95;
      else if (inFr && eFr && (eFr.indexOf(inFr) !== -1 || inFr.indexOf(eFr) !== -1)) score = 80;
      else if (inAr && eAr && (eAr.indexOf(inAr) !== -1 || inAr.indexOf(eAr) !== -1)) score = 80;
      else if (inCompact && eCompact && inCompact.length >= 6 && eCompact.length >= 6 &&
               (eCompact.indexOf(inCompact) !== -1 || inCompact.indexOf(eCompact) !== -1)) score = 75;
      else if (inFrTokens.length) {
        var eTokens = tokenize(eFr);
        var common = inFrTokens.filter(function (t) { return t.length >= 3 && eTokens.indexOf(t) !== -1; });
        if (common.length && common.length === Math.min(inFrTokens.length, eTokens.length)) score = 60;
      }
      if (score > bestScore) { bestScore = score; best = e; }
    });
    return bestScore >= 60 ? best : null;
  }

  // Récupère {cin, grade} pour un véhicule/chauffeur donné, dans l'ordre de priorité :
  // 1) table CIN_GRADE_BY_MATRICULE (fiche du parc, clé matricule — source la plus fiable)
  // 2) trombinoscope du personnel (CIN_GRADE_ROSTER), recherche par nom du chauffeur (fallback)
  // 3) champs cin/grade déjà présents sur la fiche véhicule (parcAuto.data.vehicles), si un jour ajoutés
  function getCinGradeInfo(mat, chauffeurNom) {
    try {
      var matN = normMat(mat);
      if (matN && CIN_GRADE_BY_MATRICULE[matN]) {
        var e = CIN_GRADE_BY_MATRICULE[matN];
        if (e.cin || e.grade) return { cin: e.cin || '', grade: e.grade || '' };
      }
      if (chauffeurNom) {
        var entry = findRosterEntry(chauffeurNom);
        if (entry && (entry.cin || entry.grade)) {
          return { cin: entry.cin || '', grade: entry.grade || '' };
        }
      }
      var pa = window.parcAuto;
      var veh = pa && pa.data && pa.data.vehicles;
      if (veh && mat) {
        var found = veh.find(function (v) { return normMat(v.matricule || '') === matN; });
        if (found && (found.cin || found.grade)) {
          return { cin: found.cin || '', grade: found.grade || '' };
        }
      }
      return null;
    } catch (e) { return null; }
  }

  // Remplit CIN + Rang (= GRADE) automatiquement pour un véhicule/chauffeur ; si rien
  // n'est trouvé dans le trombinoscope, on retombe sur le dernier ordre de ce chauffeur
  // (comportement existant, inchangé) — le champ Fonction n'est jamais touché ici.
  function autofillCinGrade(mat, chauffeurNom, force) {
    var cinEl = document.getElementById('tr4-cin');
    var rangEl = document.getElementById('tr4-rang');
    var info = getCinGradeInfo(mat, chauffeurNom);
    if (info) {
      if (cinEl && (force || !cinEl.value) && info.cin) cinEl.value = info.cin;
      if (rangEl && (force || !rangEl.value) && info.grade) rangEl.value = info.grade;
    }
    if (!info || (!info.cin && !info.grade)) {
      if (chauffeurNom) prefillFromLastOM(chauffeurNom, force);
    }
  }
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — Liste des noms de chauffeurs/agents (choix libre) + CIN/Grade selon le NOM choisi
  // Noms = trombinoscope (FR, sinon AR) + chauffeurs de la fiche du parc, sans doublon.
  function getAllDriverNames() {
    var seen = {}, out = [];
    function add(n) {
      n = String(n || '').trim();
      if (!n) return;
      var k = normNomFr(n) || n;
      if (seen[k]) return;
      seen[k] = true;
      out.push(n);
    }
    CIN_GRADE_ROSTER.forEach(function (e) { add(e.nomFr || e.nomAr); });
    try {
      var veh = window.parcAuto && window.parcAuto.data && window.parcAuto.data.vehicles;
      (veh || []).forEach(function (v) { add(correctChauffeurNom(v.chauffeur || '')); });
    } catch (e) {}
    out.sort(function (a, b) { return a.localeCompare(b, 'fr', { sensitivity: 'base' }); });
    return out;
  }

  // CIN + Grade correspondant à un NOM (le nom choisi prime sur le véhicule) :
  // 1) trombinoscope  2) fiche du parc : véhicule dont ce nom est le chauffeur  3) null
  function getCinGradeByName(nom) {
    if (!nom) return null;
    var entry = findRosterEntry(nom);
    if (entry && (entry.cin || entry.grade)) return { cin: entry.cin || '', grade: entry.grade || '' };
    try {
      var veh = window.parcAuto && window.parcAuto.data && window.parcAuto.data.vehicles;
      var nN = normNomFr(nom);
      var found = (veh || []).find(function (v) { return normNomFr(correctChauffeurNom(v.chauffeur || '')) === nN; });
      if (found) {
        var e2 = CIN_GRADE_BY_MATRICULE[normMat(found.matricule || '')];
        if (e2 && (e2.cin || e2.grade)) return { cin: e2.cin || '', grade: e2.grade || '' };
        if (found.cin || found.grade) return { cin: found.cin || '', grade: found.grade || '' };
      }
    } catch (e) {}
    return null;
  }
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — Rang fonctionnel / Fonction automatique selon le NOM du chauffeur
  // Pour ajouter une fonction : une ligne { nom: "Prénom Nom", fonction: "..." } ci-dessous
  // (ou un champ fonction: "..." sur l'entrée du trombinoscope CIN_GRADE_ROSTER).
  var FONCTION_BY_NOM = [
    { nom: "Mongia El Mekki",    fonction: "Chef Subdivision MOYENS GENERAUX" },
    { nom: "Zied Ouledabdallah", fonction: "Chef Division Affaires Financières" },
    { nom: "Kais Hassayoun",     fonction: "Directeur Régional" }
  ];
  function getFonctionByName(nom) {
    if (!nom) return '';
    try {
      var nFr = normNomFr(nom), nC = compactNom(nFr) || compactNom(normNomAr(nom));
      var hit = FONCTION_BY_NOM.find(function (e) {
        var eFr = normNomFr(e.nom);
        return (nFr && eFr === nFr) || (nC && compactNom(eFr) === nC);
      });
      if (hit && hit.fonction) return hit.fonction;
      var entry = findRosterEntry(nom);
      if (entry && entry.fonction) return entry.fonction;
    } catch (e) {}
    return '';
  }
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — Civilité (Mme / Mr) devant le nom, pour l'AFFICHAGE uniquement
  // (les noms stockés ne sont jamais modifiés : ils servent de clés de rapprochement).
  // Pour ajouter une femme : ajouter son nom dans NOMS_FEMININS ; tous les autres noms => « Mr ».
  var NOMS_FEMININS = ["Mongia El Mekki", "Salma Trigui", "Hanen Feki"];
  function avecCivilite(nom) {
    if (!nom) return nom;
    var s = String(nom).trim();
    if (!s || s === '-' || s === '—' || s === 'Validateur') return nom;
    if (/[\u0600-\u06FF]/.test(s)) return nom;                 // nom arabe : inchangé
    if (/^(mr|mme|melle|m\.)[\s\.]/i.test(s)) return nom;        // déjà une civilité
    var n = normNomFr(s), c = compactNom(n);
    var fem = NOMS_FEMININS.some(function (e) {
      var f = normNomFr(e);
      return f === n || compactNom(f) === c;
    });
    return (fem ? 'Mme ' : 'Mr ') + s;
  }
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — Motifs prédéfinis pour "Motif / Objet de la mission"
  var OM_MOTIFS_PRESET = [
    'زيارة حريف',
    'متابعة حريف',
    'معالجة شكوى',
    'متابعة ملف إداري',
    'إيداع/استلام وثائق',
    'مهمة لدى إدارة أو مؤسسة خارجية',
    'مهمة لدى البنك أو البريد',
    'اجتماع أو جلسة عمل',
    'معاينة ميدانية',
    'متابعة عقد أو اشتراك',
    'متابعة ملف مالي',
    'متابعة ملف الموارد البشرية',
    'تسليم أو استلام معدات',
    'مهمة مرتبطة بالمبيعات',
    'مهمة مرتبطة بالحرفاء',
    'مهمة إدارية عامة',
    'مهمة مستعجلة',
    'أخرى – يحدد السبب'
  ];

  // Remplit un <select> de motifs prédéfinis et copie le choix dans le <textarea> associé
  // (le textarea reste par ailleurs librement modifiable — saisie manuelle toujours possible).
  function initMotifPreset(selectId, textareaId) {
    var sel = document.getElementById(selectId);
    var txt = document.getElementById(textareaId);
    if (!sel || !txt) return;
    sel.innerHTML = '<option value="">— Choisir un motif prédéfini (ou saisir librement ci-dessous) —</option>' +
      OM_MOTIFS_PRESET.map(function (m) {
        return '<option value="' + m.replace(/"/g, '&quot;') + '">' + m + '</option>';
      }).join('');
    sel.addEventListener('change', function () {
      if (!sel.value) return;
      // Option "Autre – à préciser" : on vide le champ pour laisser saisir librement
      if (sel.value === 'أخرى – يحدد السبب') { txt.value = ''; txt.focus(); return; }
      txt.value = sel.value;
    });
  }
  // FIN BLOC ADDITIF

  // Remplir le champ Marque selon le matricule sélectionné/saisi
  function syncMarqueField(mat) {
    var marqEl = document.getElementById('tr2-marq');
    if (!marqEl) return;
    if (!mat) { marqEl.value = ''; return; }
    var marque = getMarqueFromMat(mat);
    marqEl.value = marque || '';
  }
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — Export Suivi Carburant au format "Consommation Carburants"
  // Récupère les infos fixes d'un véhicule (immat déjà connu) depuis parcAuto.data.vehicles.
  // Champs réellement présents sur l'objet véhicule (voir app.js > saveVehicle) :
  //   matricule, modele, chauffeur, km, dateCirculation, energie, genre, constructeur, ...
  // Il n'existe PAS de champ CV / PLACES / Seuil / Prix du litre sur le véhicule : ces colonnes
  // restent donc vides à l'export (à compléter manuellement si besoin), sans rien changer à l'app.
  function getVehicleFull(mat) {
    try {
      var pa = window.parcAuto;
      var veh = pa && pa.data && pa.data.vehicles;
      var norm = function(s) { return String(s||'').trim().toUpperCase().replace(/[\s\-]/g,''); };
      if (!veh || !mat) return {};
      var matN = norm(mat);
      var v = veh.find(function(x) { return norm(x.matricule||'') === matN; });
      if (!v) return {};
      return {
        marque:    v.modele || '',
        cv:        '',                       // absent du modèle de données véhicule
        mec:       v.dateCirculation || '',   // "Mise En Circulation"
        energie:   v.energie || '',
        places:    '',                        // absent du modèle de données véhicule
        division:  getDivisionForVehicle(mat),
        prixLitre: '',                        // absent du modèle de données véhicule
        seuil:     '',                        // absent du modèle de données véhicule
        // BLOC ADDITIF — champs issus de l'import du fichier « Parc AUTO » (admin → Import)
        marqueParc: v.marque || '',
        cvParc: (v.cv != null ? v.cv : ''),
        placesParc: (v.places != null ? v.places : ''),
        energieParc: v.energieParc || '',
        mecParc: v.mecParc || '',
        divisionParc: [v.division, v.subdivision].filter(function(x) { return x && String(x).trim(); })
          .map(function(x) { return String(x).replace(/\s+/g, ' ').trim(); })
          .filter(function(x, i, a) { return a.indexOf(x) === i; }).join(' - ')
        // FIN BLOC ADDITIF
      };
    } catch (e) { return {}; }
  }

  // BLOC ADDITIF — Division/Subdivision d'un véhicule déduite du/des employé(s) qui l'utilisent,
  // via les tables TRAVAUX_USER_VEHICLES / TRAVAUX_USERS / TRAVAUX_USER_INFO déjà existantes.
  function getDivisionForVehicle(mat) {
    try {
      var norm = function(s) { return String(s||'').trim().toUpperCase().replace(/[\s\-]/g,''); };
      var matN = norm(mat);
      for (var pwd in TRAVAUX_USER_VEHICLES) {
        var list = TRAVAUX_USER_VEHICLES[pwd] || [];
        var found = list.some(function(m) { return norm(m) === matN; });
        if (found) {
          var nom = TRAVAUX_USERS[pwd];
          var info = nom && TRAVAUX_USER_INFO[nom];
          if (info) {
            return (info.subdivision && info.subdivision !== info.division)
              ? info.division + ' - ' + info.subdivision
              : info.division;
          }
        }
      }
    } catch (e) {}
    return '';
  }
  // FIN BLOC ADDITIF

  // Prix du litre par défaut selon le type d'énergie (utilisé si le véhicule n'a pas de prix propre)
  var TR3_PRIX_LITRE_DEFAUT = {
    'GASOIL': 1.985,
    'DIESEL': 1.985,
    'GASOIL SANS SOUFRE': 2.205,
    'SUPER SP': 2.525,
    'ESSENCE': 2.525,
    'SANS PLOMB': 2.525
  };
  function getPrixLitre(energie, override) {
    if (override) {
      var n = parseFloat(override);
      if (!isNaN(n) && n > 0) return n;
    }
    var key = String(energie || '').trim().toUpperCase();
    if (TR3_PRIX_LITRE_DEFAUT[key] !== undefined) return TR3_PRIX_LITRE_DEFAUT[key];
    return '';
  }

  // BLOC ADDITIF — Taux de consommation (L/100 km) coloré dans le tableau Suivi Carburant.
  // Seuil par véhicule (L/100 km) et prix du litre repris du classeur Consommation_Carburants_2026.
  // Vert  : taux <= seuil | Orange : jusqu'à +10 % au-dessus du seuil | Rouge : au-delà.
  var TR3_SEUILS = {"17-351899":11,"17-357077":11,"17-345137":12,"17-346875":10,"17-346876":10,"17-351255":10,"17-355699":9,"17-355704":9,"17-357075":11,"17-357143":8,"17-357144":8,"17-357148":8,"17-367820":8,"17-367821":8,"17-368831":8,"17-370279":8,"17-344534":12,"17-349624":12,"17-349762":10,"17-351301":9,"17-351511":12,"17-355556":8,"17-355695":9,"17-355697":9,"17-355700":9,"17-355703":9,"17-357076":11,"17-363395":14,"17-367822":8,"17-368829":8,"17-368834":8,"17-370280":8,"17-370309":8,"17-344532":12,"17-349623":12,"17-349763":10,"17-351512":12,"17-354453":11,"17-355455":11,"17-355557":8,"17-355558":8,"17-355698":9,"17-355701":9,"17-355705":9,"17-367818":8,"17-367819":8,"17-368830":8,"17-370281":8,"17-349213":10,"17-349945":10,"17-354454":11,"17-355702":9,"17-357079":11,"17-368832":8,"17-351890":13,"17-354452":11,"17-354455":11,"17-354456":11,"17-355456":11,"17-355555":8,"17-355696":9,"17-356835":11,"17-357074":11,"17-357078":11,"17-357145":8,"17-357149":8,"17-368833":8,"17-369453":8,"17-370307":8,"17-370308":8,"17-349212":10,"17-356884":20,"17-357146":8,"17-371048":8,"17-346799":12,"17-353430":10,"17-348917":8,"17-351401":8,"17-351435":8};
  // Prix du litre par véhicule (Gasoil 1.985 / Gasoil sans soufre 2.205 / Super SP 2.525) : l'application
  // ne stocke que "Diesel"/"Essence", ce qui ne permet pas de distinguer le gasoil sans soufre.
  var TR3_PRIX_VEH = {"17-351899":2.525,"17-357077":2.525,"17-345137":1.985,"17-346875":1.985,"17-346876":1.985,"17-351255":1.985,"17-355699":2.205,"17-355704":2.205,"17-357075":2.525,"17-357143":2.205,"17-357144":2.205,"17-357148":2.205,"17-367820":2.205,"17-367821":2.205,"17-368831":2.205,"17-370279":2.205,"17-344534":1.985,"17-349624":1.985,"17-349762":1.985,"17-351301":2.525,"17-351511":1.985,"17-355556":2.205,"17-355695":2.205,"17-355697":2.205,"17-355700":2.205,"17-355703":2.205,"17-357076":2.525,"17-363395":1.985,"17-367822":2.205,"17-368829":2.205,"17-368834":2.205,"17-370280":2.205,"17-370309":2.205,"17-344532":1.985,"17-349623":1.985,"17-349763":1.985,"17-351512":1.985,"17-354453":2.525,"17-355455":2.525,"17-355557":2.205,"17-355558":2.205,"17-355698":2.205,"17-355701":2.205,"17-355705":2.205,"17-367818":2.205,"17-367819":2.205,"17-368830":2.205,"17-370281":2.205,"17-349213":1.985,"17-349945":1.985,"17-354454":2.525,"17-355702":2.205,"17-357079":2.525,"17-368832":2.205,"17-351890":1.985,"17-354452":2.525,"17-354455":2.525,"17-354456":2.525,"17-355456":2.525,"17-355555":2.205,"17-355696":2.205,"17-356835":2.525,"17-357074":2.525,"17-357078":2.525,"17-357145":2.205,"17-357149":2.205,"17-368833":2.205,"17-369453":2.205,"17-370307":2.205,"17-370308":2.205,"17-349212":1.985,"17-353430":2.525,"17-356884":1.985,"17-357146":2.205,"17-371048":2.205,"17-348917":2.525,"17-351401":2.525,"17-351435":2.525,"17-346799":1.985};
  var TR3_TOLERANCE_ORANGE = 0.10;   // ancien repère (+10 %) — plus utilisé pour la couleur
  var TR3_ECART_SEUIL = 0.5;          // ancien repère (±1) remplacé par tr3StatutTaux : vert ±0,5 | orange -0,8 à -0,5 | rouge au-delà
  function tr3NormMat(m) { return String(m || '').trim().toUpperCase().replace(/[\s\-]/g, ''); }
  function tr3Lookup(map, mat) {
    var n = tr3NormMat(mat);
    for (var k in map) { if (tr3NormMat(k) === n) return map[k]; }
    return null;
  }
  function tr3GetSeuil(mat) { return tr3Lookup(TR3_SEUILS, mat); }
  // Même formule que le classeur Consommation (colonne "Quantité consommée en litre") :
  // conso (L) = Total ravitaillement consommé (DT) / Prix du litre + (Qté réservoir début - Qté réservoir fin).
  // Le Total ravitaillement consommé est la SEULE valeur divisée par le prix du litre ; le Solde restant
  // n'intervient pas dans le calcul. taux (L/100 km) = conso x 100 / distance.
  // Retourne { taux, missing } ; taux = null si une donnée manque.
  function tr3TauxState(mat, qDeb, qFin, deb, fin, ravit, solde, prixSaisi) {
    var d = parseFloat(deb), f = parseFloat(fin), q0 = parseFloat(qDeb), q1 = parseFloat(qFin), r = parseFloat(ravit);   // 'solde' conservé dans la signature (compatibilité) mais non utilisé
    var missing = [];
    if (isNaN(q0)) missing.push('Qté début');
    if (isNaN(d)) missing.push('Index début');
    if (isNaN(q1)) missing.push('Qté fin');
    if (isNaN(f)) missing.push('Index fin');
    if (isNaN(r)) missing.push('Montant consommé du mois');
    if (missing.length) return { taux: null, missing: missing };
    var dist = f - d;
    if (!(dist > 0)) return { taux: null, missing: ['Index fin > début'] };
    var prix = parseFloat(prixSaisi);
    if (!(prix > 0)) prix = parseFloat(tr3Lookup(TR3_PRIX_VEH, mat));
    if (!(prix > 0)) { var v = getVehicleFull(mat) || {}; prix = parseFloat(getPrixLitre(v.energie, v.prixLitre)); }
    if (!(prix > 0)) return { taux: null, missing: ['Prix du litre'] };
    var conso = r / prix + (q0 - q1);
    var taux = conso * 100 / dist;
    return isFinite(taux) ? { taux: taux, missing: [] } : { taux: null, missing: [] };
  }
  function tr3CalcTaux(mat, qDeb, qFin, deb, fin, ravit, solde, prixSaisi) {
    return tr3TauxState(mat, qDeb, qFin, deb, fin, ravit, solde, prixSaisi).taux;
  }
  // Règle commune à tous les seuils (taux arrondi à 2 décimales) :
  //   Vert   « Conforme »     : seuil - 0,50 <= taux <= seuil + 0,50      (ex. seuil 8 : 7,50 à 8,50)
  //   Orange « À surveiller » : seuil - 0,80 <= taux <  seuil - 0,50      (ex. seuil 8 : 7,20 à 7,49)
  //   Rouge  « Dépassement »  : taux > seuil + 0,50 ou taux < seuil - 0,80 (ex. seuil 8 : >= 8,51 ou <= 7,19)
  function tr3StatutTaux(taux, seuil) {
    var r = function (x) { return Math.round(x * 100 + 1e-9) / 100; };
    var t = r(taux), s = parseFloat(seuil);
    if (t >= r(s - 0.5) && t <= r(s + 0.5)) return { cls: 'tr3-taux-ok', label: 'Conforme' };
    if (t >= r(s - 0.8) && t < r(s - 0.5)) return { cls: 'tr3-taux-warn', label: 'À surveiller' };
    return { cls: 'tr3-taux-bad', label: 'Dépassement' };
  }
  function tr3TauxHtml(mat, st) {
    if (!st || st.taux == null) {
      var m = st && st.missing && st.missing.length ? st.missing : [];
      var txt = m.length ? (m.length > 1 ? m.length + ' champs' : m[0]) : '—';
      var tip = m.length ? 'À renseigner : ' + m.join(', ') : 'Taux non calculable';
      return '<span class="tr3-taux tr3-taux-na" title="' + tip + '">' + (m.length ? '⏳ ' : '') + txt + '</span>';
    }
    var taux = st.taux, seuil = tr3GetSeuil(mat), cls = 'tr3-taux-na', tip2 = 'Seuil non défini', statut = '';
    if (seuil != null) {
      var inf = tr3StatutTaux(taux, seuil);
      cls = inf.cls; statut = inf.label;
      tip2 = 'Seuil : ' + seuil + ' % — ' + inf.label +
        ' (Conforme : ' + (seuil - 0.5).toFixed(2) + ' à ' + (seuil + 0.5).toFixed(2) +
        ' | À surveiller : ' + (seuil - 0.8).toFixed(2) + ' à ' + (seuil - 0.51).toFixed(2) +
        ' | Dépassement : > ' + (seuil + 0.5).toFixed(2) + ' ou < ' + (seuil - 0.8).toFixed(2) + ')';
    }
    return '<span class="tr3-taux ' + cls + '" title="' + tip2 + '">' + taux.toFixed(2) + ' %</span>' +
      (statut ? '<span class="tr3-statut ' + cls + '" title="' + tip2 + '">' + statut + '</span>' : '');   // 2 décimales, comme le classeur Excel (ex. 7,98)
  }
  // FIN BLOC ADDITIF

  var TR3_MOIS_ABBR = ['Janv','Fev','Mars','Avril','Mai','Juin','Juil','Aout','Sept','Oct','Nov','Dec'];
  function moisToSheetName(mois) {
    // mois est au format 'YYYY-MM'
    var parts = String(mois || '').split('-');
    if (parts.length < 2) return String(mois || 'Feuil');
    var y = parts[0].slice(2);
    var m = parseInt(parts[1], 10) - 1;
    var abbr = TR3_MOIS_ABBR[m] || parts[1];
    return abbr + y;
  }

  // BLOC ADDITIF — Export Excel stylé, même structure/mise en forme que le
  // classeur de référence "Consommation_Carburants_2026_12mois.xlsx" (en-têtes
  // bleu marine, lignes zébrées, bordures, formules, mise en forme conditionnelle
  // Taux/Seuil). Remplace l'ancien export "plat" (SheetJS/XLSX sans style) par
  // ExcelJS, qui supporte l'écriture de la mise en forme depuis le navigateur.
  var _tr3ExcelJSLoading = null;
  function ensureExcelJSLib(cb, errCb) {
    if (window.ExcelJS) { cb(); return; }
    if (_tr3ExcelJSLoading) { _tr3ExcelJSLoading.push(cb); return; }
    _tr3ExcelJSLoading = [cb];
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';
    s.onload = function() {
      var cbs = _tr3ExcelJSLoading || [];
      _tr3ExcelJSLoading = null;
      cbs.forEach(function(f) { f(); });
    };
    s.onerror = function() {
      _tr3ExcelJSLoading = null;
      if (typeof errCb === 'function') errCb();
      else if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
        window.parcAuto.showToast('Impossible de charger la librairie Excel (vérifiez la connexion internet)', 'error');
    };
    document.head.appendChild(s);
  }

  // Colonnes du tableau (mêmes 19 colonnes que le fichier de référence)
  var TR3_XLS_HEADERS = [
    'IMMAT.', 'MARQUE', 'CV', 'M.E.C', 'ENERGIE', 'PLACES', 'DIVISION',
    'Quantité Réservoir\nDébut du mois (L)', 'Index\nDébut du mois',
    'Quantité Réservoir\nFin du mois (L)', 'Index\nFin du mois',
    'Total ravitaillement\nconsommé (DT)', 'Solde Restant\n(DT)', 'Distance\nParcourue (km)',
    'Prix du Litre\n(DT)', 'Quantité Consommée\n(L)', 'Taux Consommation\n(L/100 km)',
    'Seuil\n(L/100 km)', 'Observations'
  ];
  var TR3_XLS_WIDTHS = [13, 20, 6, 11, 14, 22, 26, 13, 12, 13, 12, 15, 12, 12, 10, 12, 13, 9, 24];
  var TR3_HEADER_FILL   = 'FF1E3A5F'; // bleu marine
  var TR3_ROW_FILL_ALT  = 'FFF1F5F9'; // gris très clair (une ligne sur deux)
  var TR3_BORDER_COLOR  = 'FFE2E8F0';

  function tr3ThinBorder() {
    var side = { style: 'thin', color: { argb: TR3_BORDER_COLOR } };
    return { top: side, bottom: side, left: side, right: side };
  }

  // BLOC ADDITIF — Référentiel Marque / CV / M.E.C / Énergie / Places / Division
  // Issu de Copie_de_suivi_carburant_2026-11-16_ordre_parc (valeurs identiques sur tous les onglets mensuels).
  // Utilisé en priorité par l'export Excel du Suivi Carburant ; repli sur getVehicleFull() pour un
  // matricule absent de ce référentiel. Format : [marque, cv, mec (AAAA-MM-JJ), energie, places, division]
  var TR3_REF_VEH = {
    "17-351899": ["NEMO", 5, "2013-02-15", "Super sans plomb", 5, "Division des Ressources Humaines"],
    "17-354453": ["NEMO", 5, "2013-02-15", "Super sans plomb", 5, "Division clientèle - CSC Sfax Sud"],
    "17-355455": ["NEMO", 5, "2013-10-10", "Super sans plomb", 5, "Division clientèle - CSC Sfax Sud"],
    "17-355558": ["NEMO", 6, "2013-10-23", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Sud"],
    "17-344532": ["FORD Rang", 12, "2006-08-07", "Gasoil", 5, "Division clientèle - CSC Sfax Sud"],
    "17-349623": ["FORD Rang", 10, "2010-01-23", "Gasoil", 5, "Division clientèle - CSC Sfax Sud"],
    "17-351512": ["FORD Rang", 10, "2010-10-01", "Gasoil", 5, "Division clientèle - CSC Sfax Sud"],
    "17-349763": ["Mitsubishi", 10, "2009-12-10", "Gasoil", 5, "Division clientèle - CSC Sfax Sud"],
    "17-355698": ["Jampy", 5, "2013-11-11", "Gasoil sans soufre", 3, "Division clientèle - CSC Sfax Sud"],
    "17-355701": ["Jampy", 5, "2013-11-11", "Gasoil sans soufre", 3, "Division clientèle - CSC Sfax Sud"],
    "17-355705": ["Jampy", 5, "2013-11-12", "Gasoil sans soufre", 3, "Division clientèle - CSC Sfax Sud"],
    "17-367818": ["Renault Express", 5, "2022-08-12", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Sud"],
    "17-367819": ["Renault Express", 5, "2022-08-12", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Sud"],
    "17-370281": ["Renault Express", 5, "2024-11-29", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Sud"],
    "17-368830": ["FIAT FIORINO", 5, "2023-11-08", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Sud"],
    "17-357075": ["BIPPER", 5, "2014-08-28", "Super sans plomb", 5, "Division clientèle - CSC Sfax Médina"],
    "17-357143": ["BIPPER", 6, "2014-08-29", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Médina"],
    "17-357144": ["BIPPER", 6, "2014-08-29", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Médina"],
    "17-357148": ["BIPPER", 6, "2014-08-29", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Médina"],
    "17-346875": ["Mitsubishi", 10, "2008-02-11", "Gasoil", 2, "Division clientèle - CSC Sfax Médina"],
    "17-346876": ["Mitsubishi", 10, "2014-08-29", "Gasoil", 2, "Division clientèle - CSC Sfax Médina"],
    "17-345137": ["FORD Rang", 12, "2006-12-27", "Gasoil", 5, "Division clientèle - CSC Sfax Médina"],
    "17-351255": ["PARTNER", 7, "2010-08-04", "Gasoil", 2, "Division clientèle - CSC Sfax Médina"],
    "17-355699": ["Jampy", 5, "2013-11-12", "Gasoil sans soufre", 3, "Division clientèle - CSC Sfax Médina"],
    "17-355704": ["Jampy", 5, "2013-11-12", "Gasoil sans soufre", 3, "Division clientèle - CSC Sfax Médina"],
    "17-370279": ["Renault Express", 5, "2024-11-29", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Médina"],
    "17-367820": ["Renault Express", 5, "2022-08-12", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Médina"],
    "17-367821": ["Renault Express", 5, "2022-08-12", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Médina"],
    "17-368831": ["FIAT FIORINO", 5, "2023-11-08", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Médina"],
    "17-357076": ["BIPPER", 5, "2014-08-28", "Super sans plomb", 5, "Division clientèle - CSC Sfax Nord"],
    "17-370280": ["Renault Express", 5, "2024-11-29", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Nord"],
    "17-370309": ["Renault Express", 5, "2024-11-29", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Nord"],
    "17-367822": ["Renault Express", 5, "2022-08-12", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Nord"],
    "17-368829": ["FIAT FIORINO", 5, "2023-11-08", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Nord"],
    "17-368834": ["FIAT FIORINO", 5, "2023-11-08", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Nord"],
    "17-355695": ["Jampy", 5, "2013-11-12", "Gasoil sans soufre", 3, "Division clientèle - CSC Sfax Nord"],
    "17-355697": ["Jampy", 5, "2013-11-12", "Gasoil sans soufre", 3, "Division clientèle - CSC Sfax Nord"],
    "17-355703": ["Jampy", 5, "2013-11-12", "Gasoil sans soufre", 3, "Division clientèle - CSC Sfax Nord"],
    "17-355700": ["Jampy", 5, "2013-11-11", "Gasoil sans soufre", 3, "Division clientèle - CSC Sfax Nord"],
    "17-355556": ["NEMO", 6, "2013-10-23", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Nord"],
    "17-355557": ["NEMO", 6, "2013-10-23", "Gasoil sans soufre", 2, "Division clientèle - CSC Sfax Nord"],
    "17-351511": ["FORD Rang", 10, "2010-10-01", "Gasoil", 5, "Division clientèle - CSC Sfax Nord"],
    "17-349624": ["FORD Rang", 10, "2010-01-23", "Gasoil", 5, "Division clientèle - CSC Sfax Nord"],
    "17-344534": ["FORD Rang", 12, "2006-08-07", "Gasoil", 5, "Division clientèle - CSC Sfax Nord"],
    "17-351301": ["RENAULT", 5, "2010-08-03", "Super sans plomb", 5, "Division clientèle - CSC Sfax Nord"],
    "17-349762": ["Mitsubishi", 10, "2009-12-09", "Gasoil", 5, "Division clientèle - CSC Sfax Nord"],
    "17-354454": ["NEMO", 5, "2013-02-15", "Super sans plomb", 5, "Division commerciale"],
    "17-355702": ["Jampy", 5, "2013-11-11", "Gasoil sans soufre", 3, "Division commerciale - Subdivision vente indirecte"],
    "17-368832": ["FIAT FIORINO", 5, "2023-11-08", "Gasoil sans soufre", 2, "Division commerciale - Subdivision vente ACTELs"],
    "17-357079": ["BIPPER", 5, "2014-08-29", "Super sans plomb", 5, "Division commerciale - Subdivision vente entreprise"],
    "17-349213": ["CADDY", 8, "2009-05-07", "Gasoil", 2, "Division commerciale - Subdivision vente entreprise"],
    "17-356835": ["Ford FIGO", 5, "2014-06-26", "Super sans plomb", 5, "Division de réseaux"],
    "17-354456": ["NEMO", 5, "2013-02-15", "Super sans plomb", 5, "Division de réseaux - Energie"],
    "17-354452": ["NEMO", 5, "2013-02-15", "Super sans plomb", 5, "Division de réseaux - Core"],
    "17-354455": ["NEMO", 5, "2013-02-15", "Super sans plomb", 5, "Division de réseaux - Transport/Core"],
    "17-355456": ["NEMO", 5, "2013-10-10", "Super sans plomb", 5, "Division de réseaux - Radio"],
    "17-355555": ["NEMO", 6, "2013-10-23", "Gasoil sans soufre", 2, "Division de réseaux - Radio"],
    "17-351890": ["Mazda", 10, "2012-02-14", "Gasoil", 5, "Division de réseaux - Energie"],
    "17-357145": ["BIPPER", 6, "2014-08-29", "Gasoil sans soufre", 2, "Division de réseaux - Kerkennah"],
    "17-357149": ["BIPPER", 6, "2014-08-29", "Gasoil sans soufre", 2, "Division de réseaux - ROC"],
    "17-368833": ["FIAT FIORINO", 5, "2023-11-08", "Gasoil sans soufre", 2, "Division de réseaux - ROC"],
    "17-369453": ["FIAT FIORINO", 5, "2024-11-29", "Gasoil sans soufre", 2, "Division de réseaux - Subdivision déploiement réseaux"],
    "17-370307": ["Renault Express", 5, "2024-11-29", "Gasoil sans soufre", 2, "Division de réseaux - Transport"],
    "17-370308": ["Renault Express", 5, "2024-11-29", "Gasoil sans soufre", 2, "Division de réseaux - Core"],
    "17-348917": ["POLO 6", 5, "2009-04-01", "Super sans plomb", 5, "Direction Centrale Zone Sud - CFRT"],
    "17-351435": ["Polo 7", 5, "2010-09-14", "Super sans plomb", 5, "Direction Centrale Zone Sud"],
    "17-351401": ["POLO 7", 5, "2010-09-07", "Super sans plomb", 5, "Direction Centrale Zone Sud - Division commerciale zone Sud"],
    "17-357077": ["BIPPER", 5, "2014-08-29", "Super sans plomb", 5, "Division clientèle"],
    "17-349945": ["PARTNER", 7, "2009-12-24", "Gasoil", 2, "Division commerciale - Subdivision vente entreprise"],
    "17-355696": ["Jampy", 5, "2013-11-12", "Gasoil sans soufre", 3, "Division de réseaux - Jebeniana"],
    "17-357074": ["BIPPER", 5, "2014-08-29", "Super sans plomb", 5, "Division de réseaux - Subdivision déploiement réseaux"],
    "17-363395": ["FORD Rang", 10, "2009-07-03", "Gasoil", 2, "Division de réseaux - Subdivision déploiement réseaux"],
    "17-353430": ["BERLINGO", 6, "2012-04-12", "Super sans plomb", 5, "Division des Finances et Moyens"],
    "17-349212": ["CADDY", 8, "2009-05-07", "Gasoil", 2, "Division des Finances et Moyens - Magasin"],
    "17-357146": ["BIPPER", 6, "2014-08-29", "Gasoil sans soufre", 2, "Division des Finances et Moyens - Garage"],
    "17-356884": ["TOYOTA", 14, "2014-07-09", "Gasoil", 30, "Direction Régionale Sfax"],
    "17-346799": ["FORD Rang", 10, "2008-01-17", "Gasoil", 2, "Division clientèle - CSC Sfax Sud"],
    "17-371048": ["Renault Express", 5, "2025-07-14", "Gasoil sans soufre", 2, "Division des Finances et Moyens"],
    "17-357078": ["BIPPER", 5, "2014-08-27", "Super sans plomb", 5, "Division de réseaux - Subdivision planification et ingénierie"]
  };
  function tr3RefVeh(mat) {
    var n = tr3NormMat(mat);
    for (var k in TR3_REF_VEH) { if (tr3NormMat(k) === n) return TR3_REF_VEH[k]; }
    return null;
  }
  // FIN BLOC ADDITIF — Référentiel véhicules

  // BLOC ADDITIF — Véhicules du parc qui ne prennent PAS de carburant : exclus de l'EXPORT Excel du
  // Suivi Carburant uniquement (la saisie et les données de l'application ne sont pas modifiées).
  // Pour en ajouter un : ajouter son matricule dans la liste ci-dessous.
  var TR3_EXCLUS_CARBURANT = ['17-355884'];
  function tr3ExclCarb(mat) {
    var n = tr3NormMat(mat);
    for (var i = 0; i < TR3_EXCLUS_CARBURANT.length; i++) { if (tr3NormMat(TR3_EXCLUS_CARBURANT[i]) === n) return true; }
    return false;
  }
  // FIN BLOC ADDITIF — Exclusions carburant

  // Construit un onglet (un mois) avec le même style que le fichier de référence
  function buildCarburantSheet(workbook, sheetName, list) {
    var ws = workbook.addWorksheet(sheetName, { views: [{ state: 'frozen', xSplit: 1, ySplit: 1, showGridLines: false }] });
    ws.columns = TR3_XLS_WIDTHS.map(function(w) { return { width: w }; });

    var headerRow = ws.addRow(TR3_XLS_HEADERS);
    headerRow.height = 34;
    headerRow.eachCell(function(cell) {
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TR3_HEADER_FILL } };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = tr3ThinBorder();
    });

    list.forEach(function(e, idx) {
      var r = idx + 2; // ligne Excel (1 = en-tête)
      var v = getVehicleFull(e.matricule) || {};
      // BLOC CORRECTIF (bug Taux Consommation = 0 dans "Suivi index") — priorité au Prix du
      // Litre importé depuis le fichier source (e.prixLitre) ; le lookup dans la base véhicule
      // (getPrixLitre) ne sert plus que de repli si l'import ne l'a pas fourni. Avant ce
      // correctif, prixLitre venait UNIQUEMENT du lookup véhicule : un véhicule absent de
      // window.parcAuto.data.vehicles (ou énergie non reconnue) donnait un Prix du Litre vide,
      // ce qui forçait Quantité Consommée à 0 (formule ci-dessous) puis Taux Consommation à 0,
      // même quand les index de début/fin étaient correctement saisis.
      // CORRECTIF — même ordre de priorité que tr3TauxState et le classeur Consommation : prix importé,
      // puis prix du véhicule (Gasoil 1.985 / Gasoil sans soufre 2.205 / Super SP 2.525), puis repli par énergie.
      var prixLitre = e.prixLitre != null ? e.prixLitre : (tr3Lookup(TR3_PRIX_VEH, e.matricule) || getPrixLitre(v.energie, v.prixLitre) || '');
      var mec = v.mec;
      if (mec instanceof Date) mec = mec.toLocaleDateString('fr-FR');
      // BLOC CORRECTIF — Marque / CV / M.E.C / Énergie / Places / Division : valeurs du fichier
      // « ordre parc » en priorité (le modèle véhicule de l'application ne les renseigne pas
      // correctement : marque abrégée, CV et Places vides, énergie/division différentes).
      // Le prix du litre ci-dessus continue d'utiliser v.energie (inchangé).
      var rf = tr3RefVeh(e.matricule);
      // Priorité : données importées du fichier Parc AUTO (app) → référentiel TR3_REF_VEH → ancien modèle véhicule
      var _has = function(x) { return x != null && x !== ''; };
      var xMarque = v.marqueParc || (rf ? rf[0] : (v.marque || ''));
      var xCv     = _has(v.cvParc) ? v.cvParc : (rf ? rf[1] : (v.cv || ''));
      var xEnergie = v.energieParc || (rf ? rf[3] : (v.energie || ''));
      var xPlaces = _has(v.placesParc) ? v.placesParc : (rf ? rf[4] : (v.places || ''));
      // Division : libellé du référentiel (libellés harmonisés) puis division/subdivision importées
      var xDivision = rf ? rf[5] : (v.divisionParc || v.division || '');
      var xMec = mec || '';
      var _mecSrc = v.mecParc || (rf ? rf[2] : '');
      if (_mecSrc) {
        var _dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(_mecSrc);
        xMec = _dm ? new Date(Date.UTC(+_dm[1], +_dm[2] - 1, +_dm[3])) : _mecSrc;
      }
      // FIN BLOC CORRECTIF

      var row = ws.addRow([
        e.matricule || '', xMarque, xCv, xMec, xEnergie, xPlaces, xDivision,
        e.qteDebut != null ? e.qteDebut : '-', e.indexDebut != null ? e.indexDebut : '-',
        e.qteFin != null ? e.qteFin : '-', e.indexFin != null ? e.indexFin : '-',
        e.ravitaillement != null ? e.ravitaillement : '-',
        e.soldeCarte != null ? e.soldeCarte : '-',
        { formula: 'IF(AND(ISNUMBER(K' + r + '),ISNUMBER(I' + r + ')),K' + r + '-I' + r + ',"-")' },
        prixLitre,
        // BLOC CORRECTIF — Quantité Consommée : valeur importée en priorité (e.quantiteConsommee),
        // sinon recalcul par formule  Total ravitaillement consommé (DT) / Prix du Litre
        // + (Quantité réservoir début - Quantité réservoir fin), identique au classeur Excel de
        // référence (colonne "Quantité consommée en litre"). Le Solde Restant n'est PAS retranché.
        // Repli sur "-" (et non 0) si le Prix du Litre ou l'une des quantités de réservoir est
        // indisponible, pour ne plus fausser le Taux Consommation.
        e.quantiteConsommee != null
          ? e.quantiteConsommee
          : { formula: 'IF(AND(ISNUMBER(L' + r + '),ISNUMBER(O' + r + '),O' + r + '<>0,ISNUMBER(H' + r + '),ISNUMBER(J' + r + ')),L' + r + '/O' + r + '+(H' + r + '-J' + r + '),"-")' },
        // BLOC CORRECTIF — Taux Consommation : valeur importée en priorité (e.tauxConsommation),
        // sinon recalcul par formule Quantité Consommée / Distance x 100 (L/100 km), comme le classeur.
        // CORRECTIF — le Taux est TOUJOURS recalculé en L/100 km (Qté consommée / Distance x 100) à
        // l'export : la valeur stockée (e.tauxConsommation) pouvait être un ancien ratio L/km
        // (ex. 0,105 au lieu de 10,51) et s'exportait telle quelle, faussant tous les mois.
        { formula: 'IF(AND(ISNUMBER(P' + r + '),ISNUMBER(N' + r + '),N' + r + '<>0),P' + r + '/N' + r + '*100,"-")' },
        // FIN BLOC CORRECTIF
        v.seuil || tr3GetSeuil(e.matricule) || '', e.observations || ''
      ]);

      var isAlt = idx % 2 === 1;
      row.eachCell({ includeEmpty: true }, function(cell, colNum) {
        cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF1E293B' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isAlt ? TR3_ROW_FILL_ALT : 'FFFFFFFF' } };
        cell.border = tr3ThinBorder();
        cell.alignment = { vertical: 'middle' };
        if (colNum === 4 && cell.value instanceof Date) cell.numFmt = 'dd/mm/yyyy'; // M.E.C
        if (colNum === 12 || colNum === 13) cell.numFmt = '#,##0.00';    // Ravitaillement / Solde
        if (colNum === 14) cell.numFmt = '#,##0';                        // Distance
        if (colNum === 15) cell.numFmt = '0.000';                        // Prix du litre
        if (colNum === 16) cell.numFmt = '#,##0.00';                     // Qté consommée
        if (colNum === 17) cell.numFmt = '0.00" %"';                          // Taux consommation (L/100 km)
        if (colNum === 18) cell.numFmt = '0.00" %"';                          // Seuil (L/100 km)
      });
    });

    var lastRow = list.length + 1;
    if (lastRow > 1) {
      // Mise en forme conditionnelle : Taux (Q) vs Seuil (R) — vert = seuil ±0,50 | orange = seuil -0,80 à -0,51 | rouge = au-delà
      var _ok = 'AND(ISNUMBER($Q2),ISNUMBER($R2),';
      ws.addConditionalFormatting({
        ref: 'Q2:R' + lastRow,
        rules: [
          { type: 'expression', priority: 1,
            formulae: [_ok + 'ROUND($Q2,2)>=ROUND($R2-0.5,2),ROUND($Q2,2)<=ROUND($R2+0.5,2))'],
            style: { font: { color: { argb: 'FF065F46' } }, fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFC6EFCE' } } } },
          { type: 'expression', priority: 2,
            formulae: [_ok + 'ROUND($Q2,2)>=ROUND($R2-0.8,2),ROUND($Q2,2)<ROUND($R2-0.5,2))'],
            style: { font: { bold: true, color: { argb: 'FF7F3F00' } }, fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFC000' } } } },
          { type: 'expression', priority: 3,
            formulae: [_ok + 'OR(ROUND($Q2,2)>ROUND($R2+0.5,2),ROUND($Q2,2)<ROUND($R2-0.8,2)))'],
            style: { font: { bold: true, color: { argb: 'FF991B1B' } }, fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFEE2E2' } } } }
        ]
      });
    }
    return ws;
  }

  // BLOC ADDITIF — Ordre Parc pour l'export Excel du Suivi Carburant
  // Ordre issu de Copie_de_suivi_carburant_2026-11-16_ordre_parc (identique sur les 11 onglets Janv26 → Nov26).
  // Les matricules absents de cette liste sont placés en fin d'onglet (ordre alphabétique conservé).
  var TR3_ORDRE_PARC = ["17-356884", "17-348917", "17-351435", "17-351401", "17-351899", "17-357077", "17-354453", "17-355455", "17-355558", "17-344532", "17-346799", "17-349623", "17-351512", "17-349763", "17-355698", "17-355701", "17-355705", "17-367818", "17-367819", "17-370281", "17-368830", "17-357075", "17-357143", "17-357144", "17-357148", "17-346875", "17-346876", "17-345137", "17-351255", "17-355699", "17-355704", "17-370279", "17-367820", "17-367821", "17-368831", "17-357076", "17-370280", "17-370309", "17-367822", "17-368829", "17-368834", "17-355695", "17-355697", "17-355703", "17-355700", "17-355556", "17-355557", "17-351511", "17-349624", "17-344534", "17-351301", "17-349762", "17-354454", "17-355702", "17-368832", "17-357079", "17-349213", "17-349945", "17-356835", "17-354456", "17-354452", "17-354455", "17-355456", "17-355555", "17-355696", "17-351890", "17-357074", "17-357078", "17-357145", "17-357149", "17-368833", "17-369453", "17-363395", "17-370307", "17-370308", "17-353430", "17-371048", "17-349212", "17-357146"];
  var TR3_ORDRE_PARC_IDX = {};
  TR3_ORDRE_PARC.forEach(function(m, i) { TR3_ORDRE_PARC_IDX[tr3NormMat(m)] = i; });
  function tr3RangParc(mat) {
    var k = tr3NormMat(mat);
    return Object.prototype.hasOwnProperty.call(TR3_ORDRE_PARC_IDX, k) ? TR3_ORDRE_PARC_IDX[k] : 1e9;
  }
  // FIN BLOC ADDITIF — Ordre Parc

  // Génère et télécharge le classeur Excel stylé (un onglet par mois saisi)
  function downloadCarburantWorkbook(list, filenamePrefix) {
    // BLOC ADDITIF — véhicules sans carburant exclus de l'export
    list = (list || []).filter(function(e) { return !tr3ExclCarb(e.matricule); });
    // FIN BLOC ADDITIF
    if (!list.length) {
      if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
        window.parcAuto.showToast('Aucune donnée de suivi carburant à exporter', 'error');
      return;
    }
    var sorted = list.slice().sort(function(a, b) {
      if (a.mois !== b.mois) return a.mois < b.mois ? -1 : 1;
      // BLOC CORRECTIF — ordre Parc (au lieu de l'ordre alphabétique des matricules)
      var ra = tr3RangParc(a.matricule), rb = tr3RangParc(b.matricule);
      if (ra !== rb) return ra - rb;
      return (a.matricule || '').localeCompare(b.matricule || '');
    });
    ensureExcelJSLib(function() {
      try {
        var byMois = {};
        sorted.forEach(function(e) { (byMois[e.mois] = byMois[e.mois] || []).push(e); });
        var workbook = new window.ExcelJS.Workbook();
        workbook.creator = 'Parc Auto DRT Sfax — Tunisie Telecom';
        Object.keys(byMois).sort().forEach(function(mois) {
          buildCarburantSheet(workbook, moisToSheetName(mois), byMois[mois]);
        });
        workbook.xlsx.writeBuffer().then(function(buffer) {
          var blob = new Blob([buffer], { type: 'application/octet-stream' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = filenamePrefix + '_' + new Date().toISOString().slice(0, 10) + '.xlsx';
          a.click();
          URL.revokeObjectURL(url);
        });
      } catch (e) {
        console.warn('[TR3 export xlsx]', e);
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
          window.parcAuto.showToast('Erreur lors de la génération du fichier Excel', 'error');
      }
    });
  }
  // FIN BLOC ADDITIF — Export Suivi Carburant

  // ── Mettre à jour le champ matricule selon les véhicules autorisés ──
  function updateMatriculeField(nom) {
    var matEl = document.getElementById('tr2-mat');
    if (!matEl) return;
    var vehicles = getVehiclesForUser(nom);
    if (!vehicles || vehicles.length === 0) {
      // Pas de restriction → champ texte libre
      if (matEl.tagName === 'SELECT') {
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.id   = 'tr2-mat';
        inp.placeholder = 'Ex: 17-353430';
        inp.style.cssText = matEl.style.cssText;
        inp.className = matEl.className;
        matEl.parentNode.replaceChild(inp, matEl);
        matEl = inp;
      }
      // BLOC ADDITIF — auto-remplir marque même en saisie libre
      matEl.addEventListener('input', function() { syncMarqueField(this.value); });
      matEl.addEventListener('change', function() { syncMarqueField(this.value); });
      // FIN BLOC ADDITIF
      return;
    }
    // Remplacer par un <select> si ce n'est pas déjà le cas
    if (matEl.tagName !== 'SELECT') {
      var sel = document.createElement('select');
      sel.id = 'tr2-mat';
      sel.style.cssText = matEl.style.cssText || '';
      sel.className = matEl.className || '';
      matEl.parentNode.replaceChild(sel, matEl);
      matEl = sel;
    }
    // Remplir les options
    matEl.innerHTML = '<option value="">— Sélectionnez un véhicule —</option>' +
      vehicles.map(function(v){
        var marq = getMarqueFromMat(v);
        var label = v + (marq ? '  —  ' + marq : '');
        return '<option value="' + v + '">' + label + '</option>';
      }).join('');
    // Appliquer le style CSS des champs formulaire
    matEl.style.width = '100%';
    matEl.style.boxSizing = 'border-box';
    matEl.style.padding = '10px 13px';
    matEl.style.border = '1.5px solid #e2e8f0';
    matEl.style.borderRadius = '9px';
    matEl.style.fontSize = '14px';
    matEl.style.color = '#1e293b';
    matEl.style.background = '#f8fafc';
    matEl.style.outline = 'none';
    matEl.style.fontFamily = 'inherit';
    // BLOC ADDITIF — auto-remplir marque au changement de sélection
    matEl.addEventListener('change', function() { syncMarqueField(this.value); });
    // Si une valeur est déjà présélectionnée, synchroniser immédiatement
    if (matEl.value) syncMarqueField(matEl.value);
    // FIN BLOC ADDITIF
  }

  // BLOC ADDITIF — Division et Subdivision par employé
  const TRAVAUX_USER_INFO = {
    'Kais Mejdoub':         { division: 'Division commerciale',            subdivision: 'Commerciale' },
    'Karim Mestiri':        { division: 'Division commerciale',            subdivision: 'Subdivision vente ACTELs' },
    'Zied Ouledabdallah':   { division: 'DAF',                            subdivision: 'Division Affaires Financières' },
    'Hichem Mzid':          { division: 'RH',                              subdivision: 'RH' },
    'Mourad Ammar':         { division: 'Division clientèle',              subdivision: 'Division clientèle' },
    'Zaher Jemni':          { division: 'Division clientèle',              subdivision: 'CSC Sfax Nord' },
    'Bassem Chaari':        { division: 'Division clientèle',              subdivision: 'CSC Sfax Medina' },
    'Anis Ben Jemaa':       { division: 'Division clientèle',              subdivision: 'CSC Sfax Sud' },
    'Aref Jarraya':         { division: 'Division de réseaux',             subdivision: 'Division de réseaux' },
    'Sabeur Louhichi':      { division: 'Division de réseaux',             subdivision: 'ROC' },
    'Makram Makhlouf':      { division: 'Division de réseaux',             subdivision: 'Transport' },
    'Abdelwaheb Saadaoui':  { division: 'Division de réseaux',             subdivision: 'Subdivision déploiement' },
    'Walid Masmoudi':       { division: 'Division de réseaux',             subdivision: 'Subdivision déploiement' },
    'Hichem Abdelmoula':    { division: 'Division commerciale',            subdivision: 'Subdivision vente entreprise' },
    'Wissem Bouguecha':     { division: 'Centre logistique du sud',        subdivision: 'Centre logistique du sud' },
    'Salma Trigui':         { division: 'Direction centrale zone sud',     subdivision: 'Direction centrale zone sud' },
    'Fakher Krichen':       { division: 'Direction centrale zone sud',     subdivision: 'Division commerciale zone Sud' },
    'Jesser Gharbi':        { division: 'Division clientèle',              subdivision: 'CSC Sfax Nord' },
    'Fethi Ben Salem':      { division: 'Division clientèle',              subdivision: 'CSC Sfax Sud' },
    'Sami Chaari':          { division: 'Division clientèle',              subdivision: 'CSC Sfax Medina' },
    'Mongia El Mekki':         { division: 'DAF',                            subdivision: ' MOYENS GENERAUX' },
    'Nabil Ben Jemaa':      { division: 'DRT Sfax',                        subdivision: 'DRT Sfax' },
    'Hanen Feki':           { division: 'DAF',                            subdivision: 'Magasin' },
    'Nabil Derouiche':      { division: 'Supply Chain',                   subdivision: 'Supply Chain' },
    'Kais Hassayoun':       { division: 'DRT Sfax',                        subdivision: 'DRT Sfax' },
    'Sameh Hentati':        { division: 'CFRT',                            subdivision: 'CFRT' }   // BLOC ADDITIF
  };
  // FIN BLOC ADDITIF

  const SESSION_KEY   = 'tr_sess_v2';
  const SESSION_TTL   = 8 * 3600 * 1000;

  // ── Table des validateurs (mot de passe → nom complet) ───
  // BLOC ADDITIF — Compte Validateur
  const VALIDATEUR_USERS = {
    '71348': 'Mongia El Mekki',
    '71342': 'Zied Ouledabdallah'
  };
  // Titre/fonction de chaque validateur
  const VALIDATEUR_TITRES = {
    'Mongia El Mekki':      'Chef Subdivision  MOYENS GENERAUX',
    'Zied Ouledabdallah': 'Chef Division Affaires Financières'
  };
  function getTitreValidateur(nom) {
    return VALIDATEUR_TITRES[nom] || 'Validateur';
  }
  const VALID_SESS_KEY = 'tr_valid_sess_v2';
  const VALID_SESS_TTL = 4 * 3600 * 1000; // 4h

  function getValidSess()  { try { var s = JSON.parse(sessionStorage.getItem(VALID_SESS_KEY)||'null'); return s && Date.now() < s.e ? s : null; } catch(e){ return null; } }
  function setValidSess(nom) { sessionStorage.setItem(VALID_SESS_KEY, JSON.stringify({ e: Date.now() + VALID_SESS_TTL, nom: nom })); }
  function delValidSess()  { sessionStorage.removeItem(VALID_SESS_KEY); }
  // FIN BLOC ADDITIF — Compte Validateur

  // BLOC ADDITIF — Compte Chef Garage
  const CHEF_GARAGE_USERS = {
    'CG-2026': 'Hamdi Ben Aouicha'
  };
  const CHEF_GARAGE_TITRE = 'Chef de Parc';
  const CG_SESS_KEY  = 'tr_cg_sess_v2';
  const CG_SESS_TTL  = 8 * 3600 * 1000;
  function getCGSess()  { try { var s = JSON.parse(sessionStorage.getItem(CG_SESS_KEY)||'null'); return s && Date.now() < s.e ? s : null; } catch(e){ return null; } }
  function setCGSess(nom) { sessionStorage.setItem(CG_SESS_KEY, JSON.stringify({ e: Date.now() + CG_SESS_TTL, nom: nom })); }
  function delCGSess()  { sessionStorage.removeItem(CG_SESS_KEY); }
  function resolveCG(pwd) {
    var data = getData();
    if (data && data.chefGaragePasswords) {
      for (var n in data.chefGaragePasswords) { if (data.chefGaragePasswords[n] === pwd) return n; }
    }
    var defNom = CHEF_GARAGE_USERS[pwd];
    if (defNom) {
      // BLOC CORRECTIF — même correction que resolveUser() : une entrée vide ne bloque pas le mdp par défaut
      if (data && data.chefGaragePasswords && data.chefGaragePasswords[defNom]) return null;
      return defNom;
    }
    return null;
  }
  // FIN BLOC ADDITIF — Compte Chef Garage

  // BLOC ADDITIF — Accès réservé par appareil (Validateur / Chef Garage)
  // Un appareil (téléphone) n'obtient le bouton "Validateur" ou "Chef Garage"
  // qu'après avoir saisi une fois le bon mot de passe. Cette autorisation est
  // mémorisée durablement (localStorage) pour que les autres utilisateurs ne
  // voient jamais ces boutons ni ne reçoivent les bips de notification.
  var VALID_DEVICE_KEY = 'tr2_device_validateur_ok';
  var CG_DEVICE_KEY    = 'tr2_device_chefgarage_ok';
  function isValidDevice()    { try { return localStorage.getItem(VALID_DEVICE_KEY) === '1'; } catch(e){ return false; } }
  function setValidDevice()   { try { localStorage.setItem(VALID_DEVICE_KEY, '1'); } catch(e){} }
  function clearValidDevice() { try { localStorage.removeItem(VALID_DEVICE_KEY); } catch(e){} }
  function isCGDevice()       { try { return localStorage.getItem(CG_DEVICE_KEY) === '1'; } catch(e){ return false; } }
  function setCGDevice()      { try { localStorage.setItem(CG_DEVICE_KEY, '1'); } catch(e){} }
  function clearCGDevice()    { try { localStorage.removeItem(CG_DEVICE_KEY); } catch(e){} }
  // FIN BLOC ADDITIF — Accès réservé par appareil

  // BLOC ADDITIF — Accès réservé "Suivi Index G.Electrogène" (5 personnes autorisées uniquement)
  const GE_USERS = {
    'ZO-2026': 'Zied Ouledabdallah',
    'MM-2026': 'Mongia El Mekki',
    'SL-2026': 'Sabeur Louhichi',
    'AJ-2026': 'Aref Jarraya',
    'KK-2026': 'Kamel Ksibi'
  };
  var GE_DEVICE_KEY = 'tr2_device_ge_ok';
  function isGEDevice()  { try { return localStorage.getItem(GE_DEVICE_KEY) === '1'; } catch(e){ return false; } }
  function setGEDevice() { try { localStorage.setItem(GE_DEVICE_KEY, '1'); } catch(e){} }
  function checkGEAccess() {
    if (isGEDevice()) return true;
    var pwd = prompt('🔌 Suivi Index G.Electrogène — Accès réservé.\nSaisissez votre mot de passe :');
    if (pwd === null) return false;
    var nom = GE_USERS[String(pwd || '').trim().toUpperCase()];
    if (!nom) { alert('❌ Mot de passe incorrect ou accès non autorisé pour ce module.'); return false; }
    setGEDevice();
    return true;
  }
  // FIN BLOC ADDITIF — Accès réservé "Suivi Index G.Electrogène"

  // ── Utilitaires session ───────────────────────────────────
  function getSess()  { try { var s = JSON.parse(sessionStorage.getItem(SESSION_KEY)||'null'); return s && Date.now() < s.e ? s : null; } catch(e){ return null; } }
  function setSess(nom)  { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ e: Date.now() + SESSION_TTL, nom: nom })); }
  function delSess()  { sessionStorage.removeItem(SESSION_KEY); }

  // ── Accès données via parcAuto ────────────────────────────
  function getData() {
    var pa = window.parcAuto;
    if (!pa || !pa.data) return null;
    if (!pa.data.demandesTravaux) pa.data.demandesTravaux = [];
    if (!pa.data.ordresDeMission) pa.data.ordresDeMission = []; // BLOC ADDITIF — Ordre de Mission
    return pa.data;
  }

  function saveData() {
    var pa = window.parcAuto;
    if (pa && typeof pa.saveData === 'function') pa.saveData();
  }

  // BLOC ADDITIF — marqueur de suppression d'une saisie Suivi Carburant (voir fusion dans app.js) :
  // empêche qu'une ligne supprimée soit ressuscitée par la fusion avec la copie d'un autre appareil
  function addSuiviTombstone(mat, mois) {
    var d = getData();
    if (!d) return;
    if (!Array.isArray(d.suiviCarburantSupprimes)) d.suiviCarburantSupprimes = [];
    var k = mat + '|' + mois;
    d.suiviCarburantSupprimes = d.suiviCarburantSupprimes.filter(function (t) { return t.k !== k; });
    d.suiviCarburantSupprimes.push({ k: k, t: Date.now() });
  }
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — Purge des matricules à ne plus afficher dans le Suivi Carburant
  // (17-368820 supprimé ; 17-367820 conservé). Retire toutes les saisies existantes et pose
  // un marqueur de suppression par mois pour qu'elles ne reviennent pas via la synchronisation.
  var SUIVI_MATRICULES_PURGES = ['17-368820'];
  function purgeSuiviMatricules() {
    var d = getData();
    if (!d || !Array.isArray(d.suiviCarburant)) return false;
    var changed = false;
    SUIVI_MATRICULES_PURGES.forEach(function (mat) {
      d.suiviCarburant.filter(function (e) { return e && e.matricule === mat; }).forEach(function (e) {
        addSuiviTombstone(mat, e.mois);
        changed = true;
      });
      var avant = d.suiviCarburant.length;
      d.suiviCarburant = d.suiviCarburant.filter(function (e) { return !(e && e.matricule === mat); });
      if (d.suiviCarburant.length !== avant) changed = true;
    });
    if (changed) {
      if (typeof syncVehiclesKmFromSuiviCarburant === 'function') syncVehiclesKmFromSuiviCarburant();
      saveData();
    }
    return true;
  }
  (function attendreDonneesPurge() {
    var essais = 0;
    var t = setInterval(function () {
      essais++;
      var pa = window.parcAuto;
      if (pa && pa.data && Array.isArray(pa.data.suiviCarburant)) {
        setTimeout(purgeSuiviMatricules, 1500);
        setTimeout(purgeSuiviMatricules, 8000);
        clearInterval(t);
      } else if (essais > 120) { clearInterval(t); }
    }, 500);
  })();
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — Synchronise le KM de chaque véhicule (Parc Véhicules) avec le dernier
  // "Index Fin" connu dans le Suivi Carburant (celui du mois le plus récent où un index
  // fin a été saisi/importé pour ce véhicule). Lecture seule sur data.suiviCarburant,
  // écriture uniquement sur data.vehicles[].km — aucun autre champ véhicule n'est touché.
  function syncVehiclesKmFromSuiviCarburant() {
    var data = getData();
    if (!data || !Array.isArray(data.vehicles) || !Array.isArray(data.suiviCarburant)) return;
    var latestByMat = {};
    data.suiviCarburant.forEach(function (e) {
      if (!e || !e.matricule) return;
      var fin = parseFloat(e.indexFin);
      if (e.indexFin === undefined || e.indexFin === null || e.indexFin === '' || isNaN(fin)) return;
      var mois = String(e.mois || '');
      var cur = latestByMat[e.matricule];
      if (!cur || mois > cur.mois) latestByMat[e.matricule] = { mois: mois, indexFin: fin };
    });
    data.vehicles.forEach(function (v) {
      var latest = latestByMat[v.matricule];
      if (latest) v.km = latest.indexFin;
    });
  }
  // FIN BLOC ADDITIF

  // ── Bip d'alerte 3 BIP × 3 FOIS ────────────────────────────
  // Contexte audio unique partagé — créé lors du premier clic utilisateur
  // pour contourner la restriction Android (autoplay policy)
  var _tr2AudioCtx = null;
  function _getAudioCtx() {
    try {
      if (!_tr2AudioCtx || _tr2AudioCtx.state === 'closed') {
        _tr2AudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      // Android : le contexte démarre en "suspended" → le résumer
      if (_tr2AudioCtx.state === 'suspended') {
        _tr2AudioCtx.resume();
      }
      return _tr2AudioCtx;
    } catch(e) { return null; }
  }

  // Pré-chauffer le contexte au premier clic sur n'importe quel bouton
  // (obligatoire sur Android Chrome pour débloquer l'audio)
  document.addEventListener('click', function() { _getAudioCtx(); }, { once: true });
  document.addEventListener('touchend', function() { _getAudioCtx(); }, { once: true });

  // BLOC ADDITIF — S'assurer que les toasts restent visibles au-dessus des modals Demande de Travaux
  (function ensureToastAboveModals() {
    var style = document.createElement('style');
    style.textContent = '.toast-container { z-index: 9999 !important; }';
    document.head.appendChild(style);
  })();
  // FIN BLOC ADDITIF

  function bipAlert3(type) {
    var ctx = _getAudioCtx();
    if (!ctx) return;
    var freq   = type === 'valid' ? 880 : 660;
    var bipDur = 0.12;  // durée d'un bip (s)
    var bipGap = 0.18;  // silence entre bips dans une séquence
    var seqGap = 650;   // pause entre séquences (ms)
    var seq    = 0;
    function playSeq() {
      if (seq >= 3) return;
      seq++;
      // Résumer si suspendu (Android peut le re-suspendre)
      if (ctx.state === 'suspended') ctx.resume();
      var t = ctx.currentTime;
      for (var i = 0; i < 3; i++) {
        var osc  = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        var s = t + i * (bipDur + bipGap);
        gain.gain.setValueAtTime(0, s);
        gain.gain.linearRampToValueAtTime(0.5, s + 0.01);
        gain.gain.linearRampToValueAtTime(0, s + bipDur);
        osc.start(s);
        osc.stop(s + bipDur + 0.02);
      }
      if (seq < 3) setTimeout(playSeq, seqGap);
    }
    playSeq();
  }

  // ── Gestion mots de passe personnalisés (stockés dans Gist) ──
  // Principe : data.travauxPasswords = { 'Nom Complet': 'nouveauMdp', ... }
  // data.validateurPasswords = { 'Nom Complet': 'nouveauMdp', ... }
  // Si un mdp personnalisé existe → il prime sur le mdp par défaut du code

  function resolveUser(pwd, defaultTable, customKey) {
    // 1. Chercher dans les mots de passe personnalisés (Gist)
    var data = getData();
    if (data && data[customKey]) {
      var customs = data[customKey]; // { 'Nom': 'mdp' }
      for (var nom in customs) {
        if (customs[nom] === pwd) return nom;
      }
    }
    // 2. Fallback : mots de passe par défaut du code
    //    MAIS seulement si aucun mdp personnalisé n'existe pour cet utilisateur
    var nomParDefaut = defaultTable[pwd];
    if (nomParDefaut) {
      // Vérifier si cet utilisateur a déjà un mdp personnalisé → si oui, le mdp par défaut est désactivé
      // BLOC CORRECTIF — une entrée vide/vidée (ex: "" ou null) ne doit PAS désactiver le mdp par
      // défaut : sinon, dès qu'une entrée vide existe dans data[customKey] pour ce nom (ex. après
      // une manipulation côté admin), le mdp par défaut ET l'ancien mdp personnalisé deviennent
      // tous les deux inutilisables. Seule une vraie chaîne non vide désactive le mdp par défaut.
      if (data && data[customKey] && data[customKey][nomParDefaut]) {
        return null; // mdp par défaut remplacé par un vrai mdp personnalisé
      }
      // FIN BLOC CORRECTIF
      return nomParDefaut;
    }
    return null;
  }

  // BLOC ADDITIF — API en lecture seule pour « Demande de complément carburant » (demande_complement.js) :
  // mêmes mots de passe que le demandeur de travaux (mots de passe personnalisés inclus), sans dupliquer la table.
  window.TravauxAuth = {
    resolve: function (pwd) { var n = resolveUser(String(pwd || '').trim(), TRAVAUX_USERS, 'travauxPasswords'); return OM_SEULEMENT.indexOf(n) === -1 ? n : null; },
    vehiclesFor: function (nom) { return getVehiclesForUser(nom); }
  };
  // FIN BLOC ADDITIF

  function changePassword(nom, newPwd, customKey) {
    var data = getData();
    if (!data) return false;
    if (!data[customKey]) data[customKey] = {};
    data[customKey][nom] = newPwd;
    saveData();
    return true;
  }

  // ── Modal changement de mot de passe (partagée) ──────────
  function showChangePwdModal(nom, customKey, onSuccess) {
    // Supprimer si déjà présent
    var old = document.getElementById('tr2-chpwd-overlay');
    if (old) old.parentNode.removeChild(old);

    var el = document.createElement('div');
    el.id = 'tr2-chpwd-overlay';
    el.style.cssText = 'display:flex;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);align-items:center;justify-content:center;';
    el.innerHTML =
      '<div style="background:#fff;border-radius:16px;width:min(420px,94vw);box-shadow:0 20px 60px rgba(0,0,0,.25);animation:tr2Up .25s cubic-bezier(.22,1,.36,1);">' +
        '<div style="background:linear-gradient(135deg,#003087,#1a4a9a);border-radius:16px 16px 0 0;padding:18px 22px;display:flex;justify-content:space-between;align-items:center;">' +
          '<div>' +
            '<div style="color:#fff;font-size:16px;font-weight:700;">🔑 Changer mon mot de passe</div>' +
            '<div style="color:#94a3b8;font-size:12px;margin-top:2px;">👤 ' + nom + '</div>' +
          '</div>' +
          '<button id="tr2-chpwd-close" style="background:rgba(255,255,255,.15);border:none;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px;">✕</button>' +
        '</div>' +
        '<div style="padding:22px;">' +
          '<div id="tr2-chpwd-err" style="display:none;background:#FEE2E2;color:#991b1b;border-radius:8px;padding:9px 13px;font-size:13px;margin-bottom:14px;"></div>' +
          '<div id="tr2-chpwd-ok" style="display:none;background:#D1FAE5;color:#065f46;border-radius:8px;padding:9px 13px;font-size:13px;margin-bottom:14px;text-align:center;font-weight:700;"></div>' +
          '<div style="margin-bottom:13px;">' +
            '<label style="display:block;font-size:11px;font-weight:700;color:#374151;text-transform:uppercase;letter-spacing:.5px;margin-bottom:5px;">Nouveau mot de passe <span style="color:#E2701A">*</span></label>' +
            '<input type="password" id="tr2-chpwd-new" placeholder="Minimum 6 caractères" style="width:100%;box-sizing:border-box;padding:10px 13px;border:1.5px solid #e2e8f0;border-radius:9px;font-size:14px;outline:none;font-family:inherit;">' +
          '</div>' +
          '<div style="margin-bottom:18px;">' +
            '<label style="display:block;font-size:11px;font-weight:700;color:#374151;text-transform:uppercase;letter-spacing:.5px;margin-bottom:5px;">Confirmer le mot de passe <span style="color:#E2701A">*</span></label>' +
            '<input type="password" id="tr2-chpwd-conf" placeholder="Répétez le nouveau mot de passe" style="width:100%;box-sizing:border-box;padding:10px 13px;border:1.5px solid #e2e8f0;border-radius:9px;font-size:14px;outline:none;font-family:inherit;">' +
          '</div>' +
          '<button id="tr2-chpwd-save" style="width:100%;padding:13px;background:linear-gradient(135deg,#E2701A,#c05a10);color:#fff;border:none;border-radius:11px;font-size:15px;font-weight:700;cursor:pointer;">💾 Enregistrer</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);

    function closeChPwd() { el.parentNode && el.parentNode.removeChild(el); }
    document.getElementById('tr2-chpwd-close').addEventListener('click', closeChPwd);
    el.addEventListener('click', function(e){ if (e.target === el) closeChPwd(); });

    // Focus
    setTimeout(function(){ var i = document.getElementById('tr2-chpwd-new'); if(i) i.focus(); }, 100);

    function doSave() {
      var errEl = document.getElementById('tr2-chpwd-err');
      var okEl  = document.getElementById('tr2-chpwd-ok');
      var newP  = (document.getElementById('tr2-chpwd-new')  || {}).value || '';
      var confP = (document.getElementById('tr2-chpwd-conf') || {}).value || '';

      errEl.style.display = 'none';
      okEl.style.display  = 'none';

      if (newP.length < 6) {
        errEl.textContent = 'Le mot de passe doit contenir au moins 6 caractères.';
        errEl.style.display = 'block'; return;
      }
      if (newP !== confP) {
        errEl.textContent = 'Les deux mots de passe ne correspondent pas.';
        errEl.style.display = 'block'; return;
      }

      var ok = changePassword(nom, newP, customKey);
      if (ok) {
        okEl.textContent = '✅ Mot de passe modifié avec succès !';
        okEl.style.display = 'block';
        document.getElementById('tr2-chpwd-new').value  = '';
        document.getElementById('tr2-chpwd-conf').value = '';
        if (typeof onSuccess === 'function') onSuccess();
        setTimeout(closeChPwd, 1800);
      } else {
        errEl.textContent = 'Erreur : application non prête. Réessayez.';
        errEl.style.display = 'block';
      }
    }

    document.getElementById('tr2-chpwd-save').addEventListener('click', doSave);
    [document.getElementById('tr2-chpwd-new'), document.getElementById('tr2-chpwd-conf')].forEach(function(inp) {
      if (inp) inp.addEventListener('keydown', function(e){ if (e.key === 'Enter') doSave(); });
    });
  }

  // Numéro séquentiel
  function nextNumero() {
    var data = getData();
    if (!data) return 'DT-' + Date.now().toString().slice(-6);
    var year  = new Date().getFullYear();
    var demandes = (data.demandesTravaux || []);
    var max = 0;
    demandes.forEach(function(d) {
      var m = d.numero && d.numero.match(/DT-\d{4}-(\d+)/);
      if (m) { var n = parseInt(m[1], 10); if (n > max) max = n; }
    });
    return 'DT-' + year + '-' + String(max + 1).padStart(3, '0');
  }

  // BLOC ADDITIF — Numéro séquentiel Ordre de Mission
  function nextOMNumero() {
    var data = getData();
    if (!data) return 'OM-' + Date.now().toString().slice(-6);
    var year = new Date().getFullYear();
    var list = (data.ordresDeMission || []);
    var max = 0;
    list.forEach(function(d) {
      var m = d.numero && d.numero.match(/OM-\d{4}-(\d+)/);
      if (m) { var n = parseInt(m[1], 10); if (n > max) max = n; }
    });
    return 'OM-' + year + '-' + String(max + 1).padStart(3, '0');
  }
  // FIN BLOC ADDITIF

  // ── CSS global ───────────────────────────────────────────
  var css = document.createElement('style');
  css.textContent = `
    /* ── overlay / modal ── */
    #tr2-overlay { display:none; position:fixed; inset:0; z-index:9100;
      background:rgba(0,0,0,0.55); backdrop-filter:blur(4px);
      align-items:center; justify-content:center; }
    #tr2-overlay.open { display:flex; }
    #tr2-modal { background:#fff; border-radius:20px; width:min(560px,95vw);
      max-height:93vh; overflow-y:auto;
      box-shadow:0 24px 64px rgba(0,0,0,0.22);
      animation:tr2Up .28s cubic-bezier(.22,1,.36,1); }
    @keyframes tr2Up { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
    .tr2-hd { background:linear-gradient(135deg,#1A1A2E,#16213E);
      border-radius:20px 20px 0 0; padding:22px 26px;
      display:flex; align-items:center; justify-content:space-between; }
    .tr2-hd h2 { color:#fff; margin:0; font-size:17px; font-weight:700; }
    .tr2-hd p  { color:#94a3b8; margin:2px 0 0; font-size:12px; }
    .tr2-x { background:rgba(255,255,255,.13); border:none; color:#fff;
      width:32px; height:32px; border-radius:50%; cursor:pointer;
      font-size:17px; display:flex; align-items:center; justify-content:center; }
    .tr2-x:hover { background:rgba(255,255,255,.22); }
    .tr2-bd { padding:22px 26px; }
    /* ── champs ── */
    .tr2-f { margin-bottom:14px; }
    .tr2-f label { display:block; font-size:11px; font-weight:700; color:#374151;
      text-transform:uppercase; letter-spacing:.5px; margin-bottom:5px; }
    .tr2-f label em { color:#E67E22; font-style:normal; }
    .tr2-f input,.tr2-f textarea,.tr2-f select {
      width:100%; box-sizing:border-box; padding:10px 13px;
      border:1.5px solid #e2e8f0; border-radius:9px; font-size:14px;
      color:#1e293b; background:#f8fafc; outline:none; font-family:inherit;
      transition:border-color .2s; }
    .tr2-f input:focus,.tr2-f textarea:focus,.tr2-f select:focus { border-color:#E67E22; background:#fff; }
    .tr2-f input.err,.tr2-f textarea.err { border-color:#C0392B; }
    .tr2-f textarea { resize:vertical; min-height:80px; }
    .tr2-row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
    @media(max-width:460px){ .tr2-row{grid-template-columns:1fr;} }
    /* ── boutons ── */
    .tr2-btn { width:100%; padding:13px; border:none; border-radius:11px;
      font-size:15px; font-weight:700; cursor:pointer; transition:opacity .2s,transform .15s; margin-top:6px; }
    .tr2-btn:hover:not(:disabled){ opacity:.88; transform:translateY(-1px); }
    .tr2-btn:disabled { opacity:.45; cursor:not-allowed; }
    .tr2-btn-primary { background:linear-gradient(135deg,#E67E22,#d35400); color:#fff; }
    .tr2-btn-sec { background:#f1f5f9; color:#374151; }
    /* ── messages ── */
    .tr2-err { background:#FDECEA; color:#C0392B; border-radius:8px;
      padding:9px 13px; font-size:13px; margin-bottom:12px; display:none; }
    .tr2-err.show { display:block; }
    /* ── succès ── */
    .tr2-ok { text-align:center; padding:16px 0; }
    .tr2-ok .ic { font-size:52px; margin-bottom:10px; }
    .tr2-ok h3  { color:#1e293b; font-size:17px; margin:0 0 5px; }
    .tr2-ok p   { color:#64748b; font-size:13px; margin:0 0 16px; }
    .tr2-num  { display:inline-block; background:#E67E22; color:#fff;
      padding:4px 18px; border-radius:20px; font-size:13px; font-weight:700; margin-bottom:14px; }

    /* ── onglet admin ── */
    #tab-travaux { display:none; }
    #tab-travaux.active { display:block; }
    .tr2-admin-header { display:flex; align-items:center; justify-content:space-between;
      flex-wrap:wrap; gap:12px; margin-bottom:20px; }
    .tr2-admin-header h2 { margin:0; font-size:20px; font-weight:700; color:#1e293b; }
    .tr2-stats-bar { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:20px; }
    .tr2-stat-card { flex:1; min-width:110px; background:#fff; border-radius:12px;
      padding:14px 18px; border:1px solid #e2e8f0; text-align:center; }
    .tr2-stat-card .num { font-size:26px; font-weight:800; }
    .tr2-stat-card .lbl { font-size:11px; color:#64748b; text-transform:uppercase; letter-spacing:.5px; }
    .tr2-stat-card.pending .num { color:#E67E22; }
    .tr2-stat-card.valid   .num { color:#27AE60; }
    .tr2-stat-card.reject  .num { color:#C0392B; }
    .tr2-stat-card.total   .num { color:#1A1A2E; }

    /* ── filtre ── */
    .tr2-filter-bar { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px; align-items:center; }
    .tr2-filter-btn { padding:6px 14px; border-radius:20px; border:1.5px solid #e2e8f0;
      background:#fff; font-size:12px; font-weight:600; cursor:pointer; transition:all .2s; }
    .tr2-filter-btn.active { border-color:#1A1A2E; background:#1A1A2E; color:#fff; }
    .tr2-search { flex:1; min-width:180px; padding:7px 13px; border:1.5px solid #e2e8f0;
      border-radius:20px; font-size:13px; outline:none; }
    .tr2-search:focus { border-color:#E67E22; }

    /* ── table ── */
    .tr2-table-wrap { overflow-x:auto; border-radius:12px; border:1px solid #e2e8f0; }
    .tr2-table { width:100%; border-collapse:collapse; font-size:13px; }
    .tr2-table th { background:#1A1A2E; color:#fff; padding:11px 14px;
      text-align:left; font-size:11px; text-transform:uppercase; letter-spacing:.5px; white-space:nowrap; }
    .tr2-table td { padding:11px 14px; border-bottom:1px solid #f1f5f9;
      vertical-align:middle; }
    .tr2-table tr:last-child td { border-bottom:none; }
    .tr2-table tr:hover td { background:#fafbfc; }
    /* BLOC ADDITIF — lisibilité du tableau Suivi Carburant (scrollbar visible + colonnes figées + indice de défilement, desktop et mobile) */
    .tr2-table-scroll-hint { display:flex; align-items:center; gap:6px; font-size:12px; font-weight:700;
      color:#92400e; background:#FEF3E2; border:1px solid #fde68a; border-radius:10px; padding:7px 12px; margin-bottom:8px; }
    .tr2-table-wrap.tr2-sticky-cols { overflow-x:auto; scrollbar-width:auto; }
    .tr2-table-wrap.tr2-sticky-cols::-webkit-scrollbar { height:12px; }
    .tr2-table-wrap.tr2-sticky-cols::-webkit-scrollbar-track { background:#f1f5f9; }
    .tr2-table-wrap.tr2-sticky-cols::-webkit-scrollbar-thumb { background:#ED7D31; border-radius:6px; }
    .tr2-table-wrap.tr2-sticky-cols::-webkit-scrollbar-thumb:hover { background:#c96420; }
    .tr2-table-wrap.tr2-sticky-cols .tr2-table th:nth-child(1),
    .tr2-table-wrap.tr2-sticky-cols .tr2-table td:nth-child(1) {
      position:sticky; left:0; z-index:2; background:#fff; box-shadow:2px 0 4px rgba(0,0,0,.08);
    }
    .tr2-table-wrap.tr2-sticky-cols .tr2-table th:nth-child(2),
    .tr2-table-wrap.tr2-sticky-cols .tr2-table td:nth-child(2) {
      position:sticky; left:56px; z-index:2; background:#fff; box-shadow:2px 0 4px rgba(0,0,0,.08);
    }
    .tr2-table-wrap.tr2-sticky-cols .tr2-table th:nth-child(1),
    .tr2-table-wrap.tr2-sticky-cols .tr2-table th:nth-child(2) { z-index:3; background:#1A1A2E; }
    .tr2-table-wrap.tr2-sticky-cols .tr2-table tr:hover td:nth-child(1),
    .tr2-table-wrap.tr2-sticky-cols .tr2-table tr:hover td:nth-child(2) { background:#fafbfc; }
    /* FIN BLOC ADDITIF */
    .tr2-badge { display:inline-block; padding:3px 10px; border-radius:20px;
      font-size:11px; font-weight:700; white-space:nowrap; }
    .tr2-badge.en-attente { background:#FEF3E2; color:#92400e; }
    .tr2-badge.validee    { background:#D1FAE5; color:#065f46; }
    .tr2-badge.rejetee    { background:#FEE2E2; color:#991b1b; }
    /* ── actions ── */
    .tr2-action-btns { display:flex; gap:6px; flex-wrap:nowrap; }
    .tr2-act { padding:5px 10px; border:none; border-radius:7px;
      font-size:12px; font-weight:600; cursor:pointer; white-space:nowrap; transition:opacity .2s; }
    .tr2-act:hover { opacity:.8; }
    .tr2-act-detail  { background:#EFF6FF; color:#1d4ed8; }
    .tr2-act-valid   { background:#D1FAE5; color:#065f46; }
    .tr2-act-reject  { background:#FEE2E2; color:#991b1b; }
    .tr2-empty { text-align:center; padding:40px; color:#94a3b8; font-size:14px; }

    /* ── modale détail ── */
    #tr2-detail-overlay { display:none; position:fixed; inset:0; z-index:9200;
      background:rgba(0,0,0,0.5); backdrop-filter:blur(3px);
      align-items:center; justify-content:center; }
    #tr2-detail-overlay.open { display:flex; }
    #tr2-detail-modal { background:#fff; border-radius:16px; width:min(520px,94vw);
      max-height:90vh; overflow-y:auto; box-shadow:0 20px 60px rgba(0,0,0,.2);
      animation:tr2Up .22s cubic-bezier(.22,1,.36,1); }
    .tr2-detail-hd { background:linear-gradient(135deg,#1A1A2E,#16213E);
      border-radius:16px 16px 0 0; padding:18px 22px;
      display:flex; justify-content:space-between; align-items:center; }
    .tr2-detail-hd h3 { color:#fff; margin:0; font-size:16px; }
    .tr2-detail-bd { padding:20px 22px; }
    .tr2-info-row { display:flex; padding:10px 0; border-bottom:1px solid #f1f5f9; gap:12px; }
    .tr2-info-row:last-child { border-bottom:none; }
    .tr2-info-lbl { min-width:140px; font-size:11px; text-transform:uppercase;
      letter-spacing:.5px; color:#64748b; font-weight:600; padding-top:2px; }
    .tr2-info-val { font-size:14px; color:#1e293b; font-weight:500; flex:1; }
    .tr2-nature-box { background:#FEF3E2; border-left:4px solid #E67E22;
      border-radius:0 8px 8px 0; padding:14px 16px; margin:14px 0; }
    .tr2-nature-box .lbl { font-size:11px; text-transform:uppercase; color:#92400e; font-weight:700; }
    .tr2-nature-box .val { font-size:14px; color:#1e293b; margin-top:6px; line-height:1.6; }
    .tr2-comment-box { background:#f8fafc; border-radius:9px; padding:10px 13px;
      font-size:13px; color:#1e293b; border:1.5px solid #e2e8f0; width:100%;
      box-sizing:border-box; min-height:70px; resize:vertical; font-family:inherit; outline:none; }
    .tr2-comment-box:focus { border-color:#E67E22; }
    .tr2-detail-actions { display:flex; gap:10px; padding:0 22px 20px; flex-wrap:wrap; }
    .tr2-det-btn { flex:1; padding:11px; border:none; border-radius:10px;
      font-size:14px; font-weight:700; cursor:pointer; transition:opacity .2s; }
    .tr2-det-btn:hover { opacity:.85; }
    .tr2-det-valid  { background:#27AE60; color:#fff; }
    .tr2-det-reject { background:#C0392B; color:#fff; }
    .tr2-det-close  { background:#f1f5f9; color:#374151; }
    /* BLOC ADDITIF — Impression */
    .tr2-det-print  { background:#1A1A2E; color:#fff; }
    .tr2-det-capture { background:#2563eb; color:#fff; }
    @media print {
      body > *:not(#tr2-print-frame) { display:none !important; }
      #tr2-print-frame { display:block !important; position:fixed; inset:0; background:#fff; z-index:99999; }
    }

    /* ── badge nav ── */
    .tr2-nav-badge { display:inline-block; background:#E67E22; color:#fff;
      border-radius:10px; font-size:10px; font-weight:700;
      padding:1px 6px; margin-left:6px; vertical-align:middle; }

    /* ── export btn ── */
    .tr2-export-btn { padding:8px 16px; background:#27AE60; color:#fff; border:none;
      border-radius:9px; font-size:13px; font-weight:600; cursor:pointer; transition:opacity .2s; }
    .tr2-export-btn:hover { opacity:.85; }

    /* ── BLOC ADDITIF — Interface Validateur ── */
    #tr2v-overlay { display:none; position:fixed; inset:0; z-index:9300;
      background:rgba(0,0,0,0.6); backdrop-filter:blur(5px);
      align-items:center; justify-content:center; }
    #tr2v-overlay.open { display:flex; }
    #tr2v-modal { background:#fff; border-radius:20px; width:min(680px,97vw);
      max-height:95vh; overflow-y:auto; overflow-x:hidden;
      box-shadow:0 28px 72px rgba(0,0,0,0.28);
      animation:tr2Up .28s cubic-bezier(.22,1,.36,1); }
    /* BLOC ADDITIF — Fenêtre agrandie pour l'écran Suivi Carburant (toutes les colonnes visibles) */
    #tr2v-modal.tr2v-modal-wide { width:min(1320px,97vw); }
    /* FIN BLOC ADDITIF */
    .tr2v-hd { background:linear-gradient(135deg,#1A1A2E,#2d4a7a);
      border-radius:20px 20px 0 0; padding:20px 26px;
      display:flex; align-items:center; justify-content:space-between; }
    .tr2v-hd h2 { color:#fff; margin:0; font-size:17px; font-weight:700; }
    .tr2v-hd p  { color:#94a3b8; margin:2px 0 0; font-size:12px; }
    .tr2v-x { background:rgba(255,255,255,.13); border:none; color:#fff;
      width:32px; height:32px; border-radius:50%; cursor:pointer;
      font-size:17px; display:flex; align-items:center; justify-content:center; }
    .tr2v-x:hover { background:rgba(255,255,255,.22); }
    .tr2v-bd { padding:20px 24px; }
    .tr2v-user-bar { display:flex; align-items:center; justify-content:space-between;
      background:#EFF6FF; border-radius:10px; padding:10px 16px; margin-bottom:18px; }
    .tr2v-user-bar span { color:#1d4ed8; font-weight:600; font-size:13px; }
    .tr2v-logout { background:#FEE2E2; color:#991b1b; border:none; border-radius:7px;
      padding:5px 11px; font-size:12px; font-weight:600; cursor:pointer; }
    .tr2v-logout:hover { opacity:.8; }
    .tr2v-stats { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px; }
    .tr2v-stat { flex:1; min-width:90px; text-align:center; border-radius:10px;
      padding:12px 8px; border:1px solid #e2e8f0; }
    .tr2v-stat .n { font-size:24px; font-weight:800; }
    .tr2v-stat .l { font-size:10px; color:#64748b; text-transform:uppercase; letter-spacing:.5px; }
    .tr2v-stat.pending .n { color:#E67E22; }
    .tr2v-stat.valid   .n { color:#27AE60; }
    .tr2v-stat.reject  .n { color:#C0392B; }
    .tr2v-stat.total   .n { color:#1A1A2E; }
    .tr2v-empty { text-align:center; padding:40px 20px; color:#94a3b8; font-size:14px; }
    .tr2v-card { background:#fff; border:1.5px solid #e2e8f0; border-radius:12px;
      margin-bottom:12px; overflow:hidden; transition:border-color .2s; }
    .tr2v-card:hover { border-color:#cbd5e1; }
    .tr2v-card-hd { display:flex; align-items:center; justify-content:space-between;
      padding:12px 16px; background:#f8fafc; border-bottom:1px solid #f1f5f9; gap:8px; flex-wrap:wrap; }
    .tr2v-card-num  { font-weight:800; color:#1A1A2E; font-size:14px; }
    .tr2v-card-date { font-size:12px; color:#64748b; }
    .tr2v-card-body { padding:14px 16px; }
    .tr2v-card-row  { display:grid; grid-template-columns:1fr 1fr; gap:8px 16px; margin-bottom:8px; }
    @media(max-width:460px){ .tr2v-card-row{grid-template-columns:1fr;} }
    .tr2v-lbl { font-size:10px; text-transform:uppercase; letter-spacing:.5px; color:#64748b; font-weight:600; margin-bottom:2px; }
    .tr2v-val { font-size:13px; color:#1e293b; font-weight:500; }
    .tr2v-nat  { background:#FEF3E2; border-left:4px solid #E67E22;
      border-radius:0 8px 8px 0; padding:10px 14px; margin:10px 0; }
    .tr2v-nat .l { font-size:10px; text-transform:uppercase; color:#92400e; font-weight:700; }
    .tr2v-nat .v { font-size:13px; color:#1e293b; margin-top:4px; line-height:1.5; }
    .tr2v-actions { display:flex; gap:8px; padding:0 16px 14px; flex-wrap:wrap; }
    .tr2v-btn-ok  { flex:1; padding:9px; background:#27AE60; color:#fff; border:none;
      border-radius:9px; font-size:13px; font-weight:700; cursor:pointer; transition:opacity .2s; }
    .tr2v-btn-ko  { flex:1; padding:9px; background:#C0392B; color:#fff; border:none;
      border-radius:9px; font-size:13px; font-weight:700; cursor:pointer; transition:opacity .2s; }
    .tr2v-btn-ok:hover,.tr2v-btn-ko:hover { opacity:.85; }
    .tr2v-btn-ok:disabled,.tr2v-btn-ko:disabled { opacity:.4; cursor:default; }
    .tr2v-treated { background:#f8fafc; border-radius:7px; padding:8px 12px;
      font-size:12px; font-style:italic; color:#64748b; }
    .tr2v-badge-ok { display:inline-block; background:#D1FAE5; color:#065f46;
      border-radius:20px; padding:3px 10px; font-size:11px; font-weight:700; }
    .tr2v-badge-ko { display:inline-block; background:#FEE2E2; color:#991b1b;
      border-radius:20px; padding:3px 10px; font-size:11px; font-weight:700; }
    .tr2v-badge-wait { display:inline-block; background:#FEF3E2; color:#92400e;
      border-radius:20px; padding:3px 10px; font-size:11px; font-weight:700; }
    .tr2v-filter-bar { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:14px; }
    .tr2v-fb { padding:5px 12px; border-radius:20px; border:1.5px solid #e2e8f0;
      background:#fff; font-size:12px; font-weight:600; cursor:pointer; transition:all .2s; }
    .tr2v-fb.active { border-color:#1A1A2E; background:#1A1A2E; color:#fff; }
    /* reject textarea */
    .tr2v-reject-wrap { background:#FEF2F2; border-radius:10px; padding:12px 14px; margin-bottom:8px; }
    .tr2v-reject-wrap label { font-size:11px; font-weight:700; color:#991b1b;
      text-transform:uppercase; letter-spacing:.5px; display:block; margin-bottom:6px; }
    .tr2v-reject-txt { width:100%; box-sizing:border-box; padding:8px 11px;
      border:1.5px solid #FECACA; border-radius:8px; font-size:13px;
      font-family:inherit; resize:vertical; min-height:60px; outline:none; }
    .tr2v-reject-txt:focus { border-color:#C0392B; }
    /* floating open button (index.html) */
    /* ── Barre fixe bas : Validateur + Chef Garage ── */
    /* BLOC CORRECTIF — bande masquée à la demande : l'accès se fait désormais
       uniquement via la carte "Espace Réservé" (voir window.openReserveAccess).
       Les boutons restent créés en mémoire (utilisés par .click() en interne)
       mais ne sont plus jamais affichés à l'écran. */
    #tr2-bottom-bar { display:none !important; }
    /* FIN BLOC CORRECTIF */
    #tr2v-open-btn {
      flex:1; height:44px;
      background:linear-gradient(135deg,#1A1A2E,#2d4a7a); color:#fff;
      border:none; border-radius:12px;
      font-size:12px; font-weight:700; cursor:pointer;
      display:flex; align-items:center; justify-content:center; gap:7px;
      position:relative; transition:opacity .2s,transform .15s; }
    #tr2v-open-btn:hover { opacity:.92; transform:scale(1.02); }
    #tr2v-open-btn .badge {
      position:absolute; top:-6px; right:-5px;
      background:#E67E22; color:#fff; border-radius:10px;
      font-size:10px; padding:1px 6px; font-weight:800;
      border:2px solid #fff; }
    /* ── bouton déconnexion demandeur ── */
    .tr2-logout-btn { width:100%; padding:11px; border:none; border-radius:11px;
      font-size:14px; font-weight:700; cursor:pointer; transition:opacity .2s,transform .15s;
      margin-top:6px; background:#FEE2E2; color:#991b1b; }
    .tr2-logout-btn:hover { opacity:.88; transform:translateY(-1px); }

    /* ── Écran Historique Validateur ── */
    #tr2v-sc-historique { display:none; }
    .tr2v-hist-back-bar { display:flex; align-items:center; gap:10px; margin-bottom:16px; flex-wrap:wrap; }
    .tr2v-hist-back-btn { display:flex; align-items:center; gap:6px; padding:8px 16px;
      background:#1A1A2E; color:#fff; border:none; border-radius:10px;
      font-size:13px; font-weight:700; cursor:pointer; transition:opacity .2s; }
    .tr2v-hist-back-btn:hover { opacity:.85; }
    .tr2v-hist-title { font-size:16px; font-weight:800; color:#1e293b; }
    .tr2v-hist-filter-bar { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:14px; }
    .tr2v-hist-fb { padding:5px 12px; border-radius:20px; border:1.5px solid #e2e8f0;
      background:#fff; font-size:12px; font-weight:600; cursor:pointer; transition:all .2s; }
    .tr2v-hist-fb.active { border-color:#1A1A2E; background:#1A1A2E; color:#fff; }

    /* FIN BLOC ADDITIF — Interface Validateur */

    /* BLOC ADDITIF — Interface Chef Garage */
    #tr2cg-overlay { display:none; position:fixed; inset:0; z-index:9400;
      background:rgba(0,0,0,0.65); backdrop-filter:blur(5px);
      align-items:center; justify-content:center; }
    #tr2cg-overlay.open { display:flex; }
    #tr2cg-modal { background:#fff; border-radius:20px; width:min(700px,97vw);
      max-height:95vh; overflow-y:auto;
      box-shadow:0 28px 72px rgba(0,0,0,0.28);
      animation:tr2Up .28s cubic-bezier(.22,1,.36,1); }
    .tr2cg-hd { background:linear-gradient(135deg,#064e3b,#065f46);
      border-radius:20px 20px 0 0; padding:20px 26px;
      display:flex; align-items:center; justify-content:space-between; }
    .tr2cg-hd h2 { color:#fff; margin:0; font-size:17px; font-weight:700; }
    .tr2cg-hd p  { color:#6ee7b7; margin:2px 0 0; font-size:12px; }
    .tr2cg-x { background:rgba(255,255,255,.13); border:none; color:#fff;
      width:32px; height:32px; border-radius:50%; cursor:pointer;
      font-size:17px; display:flex; align-items:center; justify-content:center; }
    .tr2cg-x:hover { background:rgba(255,255,255,.22); }
    .tr2cg-bd { padding:20px 24px; }
    .tr2cg-user-bar { display:flex; align-items:center; justify-content:space-between;
      background:#ECFDF5; border-radius:10px; padding:10px 16px; margin-bottom:16px; }
    .tr2cg-user-bar span { color:#065f46; font-weight:700; font-size:13px; }
    .tr2cg-logout { background:#FEE2E2; color:#991b1b; border:none; border-radius:7px;
      padding:5px 11px; font-size:12px; font-weight:600; cursor:pointer; }
    .tr2cg-stats { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px; }
    .tr2cg-stat { flex:1; min-width:90px; text-align:center; border-radius:10px;
      padding:12px 8px; border:1px solid #e2e8f0; }
    .tr2cg-stat .n { font-size:24px; font-weight:800; }
    .tr2cg-stat .l { font-size:10px; color:#64748b; text-transform:uppercase; letter-spacing:.5px; }
    .tr2cg-stat.total  .n { color:#064e3b; }
    .tr2cg-stat.new    .n { color:#E67E22; }
    .tr2cg-stat.done   .n { color:#27AE60; }
    .tr2cg-filter-bar { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:14px; }
    .tr2cg-fb { padding:5px 12px; border-radius:20px; border:1.5px solid #e2e8f0;
      background:#fff; font-size:12px; font-weight:600; cursor:pointer; transition:all .2s; }
    .tr2cg-fb.active { border-color:#064e3b; background:#064e3b; color:#fff; }
    .tr2cg-card { background:#fff; border:1.5px solid #e2e8f0; border-radius:12px;
      margin-bottom:10px; overflow:hidden; }
    .tr2cg-card.new-card { border-color:#E67E22; }
    .tr2cg-card-hd { display:flex; align-items:center; gap:8px; flex-wrap:wrap;
      padding:11px 16px; background:#f8fafc; border-bottom:1px solid #f1f5f9; }
    .tr2cg-card-body { padding:12px 16px; }
    .tr2cg-card-row { display:grid; grid-template-columns:1fr 1fr; gap:8px 16px; margin-bottom:8px; }
    @media(max-width:460px){ .tr2cg-card-row{grid-template-columns:1fr;} }
    .tr2cg-lbl { font-size:10px; text-transform:uppercase; letter-spacing:.5px; color:#64748b; font-weight:600; margin-bottom:2px; }
    .tr2cg-val { font-size:13px; color:#1e293b; font-weight:500; }
    .tr2cg-nat { background:#FEF3E2; border-left:4px solid #E67E22;
      border-radius:0 8px 8px 0; padding:10px 14px; margin:8px 0; }
    .tr2cg-obs { background:#EFF6FF; border-left:4px solid #3b82f6;
      border-radius:0 8px 8px 0; padding:10px 14px; margin:8px 0; }
    .tr2cg-done-btn { background:#ECFDF5; color:#065f46; border:1.5px solid #6ee7b7;
      border-radius:8px; padding:6px 14px; font-size:12px; font-weight:700; cursor:pointer; }
    .tr2cg-done-btn.done { background:#D1FAE5; border-color:#34d399; }
    /* BLOC ADDITIF — Observation & Réponse Chef Garage */
    .tr2cg-rep-btn { background:linear-gradient(135deg,#7c3aed,#6d28d9); color:#fff;
      border:none; border-radius:8px; padding:6px 14px; font-size:12px; font-weight:700; cursor:pointer; margin-left:6px; }
    .tr2cg-rep-btn:hover { opacity:.88; }
    .tr2cg-cgobs { background:#F3E8FF; border-left:4px solid #7c3aed;
      border-radius:0 8px 8px 0; padding:10px 14px; margin:8px 0; }
    #tr2cg-obs-modal { display:none; position:fixed; inset:0; z-index:9600;
      background:rgba(0,0,0,.6); backdrop-filter:blur(4px);
      align-items:center; justify-content:center; }
    #tr2cg-obs-modal.open { display:flex; }
    #tr2cg-obs-box { background:#fff; border-radius:16px; width:min(520px,96vw);
      padding:26px; box-shadow:0 24px 60px rgba(0,0,0,.25);
      animation:tr2Up .25s cubic-bezier(.22,1,.36,1); }
    .tr2-cgr-badge { display:inline-block; background:#7c3aed; color:#fff;
      border-radius:12px; padding:2px 9px; font-size:11px; font-weight:700; margin-left:6px; }
    /* FIN BLOC ADDITIF */
    #tr2cg-open-btn {
      flex:1; height:44px;
      background:linear-gradient(135deg,#064e3b,#065f46); color:#fff;
      border:none; border-radius:12px;
      font-size:12px; font-weight:700; cursor:pointer;
      display:flex; align-items:center; justify-content:center; gap:7px;
      position:relative; transition:opacity .2s,transform .15s; }
    #tr2cg-open-btn:hover { opacity:.92; transform:scale(1.02); }
    #tr2cg-open-btn .badge {
      position:absolute; top:-6px; right:-5px;
      background:#E67E22; color:#fff; border-radius:10px;
      font-size:10px; padding:1px 6px; font-weight:800;
      border:2px solid #fff; }
    /* FIN BLOC ADDITIF — Interface Chef Garage */
  `;
  document.head.appendChild(css);

  // ══════════════════════════════════════════════════════════
  // PARTIE 1 — FORMULAIRE UTILISATEUR (index.html)
  // ══════════════════════════════════════════════════════════
  function initUserForm() {
    // Injecter la modal formulaire
    var overlayEl = document.createElement('div');
    overlayEl.id = 'tr2-overlay';
    overlayEl.innerHTML = `
      <div id="tr2-modal" role="dialog" aria-modal="true" aria-label="Demande de Travaux &amp; Suivi Carburant">
        <div class="tr2-hd">
          <div>
            <h2 id="tr2-main-title">🔧 Demande de Travaux &amp; Suivi Carburant</h2>
            <p>Parc Auto DRT Sfax — Tunisie Telecom</p>
          </div>
          <button class="tr2-x" id="tr2-close" aria-label="Fermer">✕</button>
        </div>
        <div class="tr2-bd">

          <!-- Écran login -->
          <div id="tr2-sc-login">
            <div style="text-align:center;padding:10px 0 18px">
              <div style="font-size:44px;margin-bottom:10px">🔒</div>
              <h3 style="color:#1e293b;font-size:16px;font-weight:700;margin:0 0 4px">Accès restreint</h3>
              <p style="color:#64748b;font-size:13px;margin:0 0 20px">Entrez le mot de passe pour accéder</p>
            </div>
            <div class="tr2-err" id="tr2-login-err"></div>
            <div class="tr2-f">
              <label>Mot de passe <em>*</em></label>
              <input type="password" id="tr2-pwd" placeholder="••••••••••" autocomplete="current-password">
            </div>
            <button class="tr2-btn tr2-btn-primary" id="tr2-login-btn">Accéder</button>
          </div>

          <!-- Écran menu (BLOC ADDITIF — Suivi Carburant) -->
          <div id="tr2-sc-hub" style="display:none">
            <div style="text-align:center;padding:6px 0 18px">
              <div style="font-size:40px;margin-bottom:8px">👋</div>
              <h3 style="color:#1e293b;font-size:16px;font-weight:700;margin:0 0 4px" id="tr2-hub-user">—</h3>
              <p style="color:#64748b;font-size:13px;margin:0">Que souhaitez-vous faire ?</p>
            </div>
            <button class="tr2-btn tr2-btn-primary" id="tr2-hub-travaux-btn">🔧 Demande de Travaux</button>
            <button class="tr2-btn tr2-btn-primary" id="tr2-hub-carburant-btn" style="margin-top:10px;background:linear-gradient(135deg,#ED7D31,#c96420)">⛽ Suivi Carburant</button>
            <!-- BLOC ADDITIF — Ordre de Mission -->
            <button class="tr2-btn tr2-btn-primary" id="tr2-hub-om-btn" style="margin-top:10px;background:linear-gradient(135deg,#7C3AED,#5b21b6)">📋 Ordre de Mission</button>
            <!-- FIN BLOC ADDITIF -->
            <button class="tr2-logout-btn" id="tr2-hub-logout-btn">🚪 Se déconnecter</button>
          </div>
          <!-- FIN BLOC ADDITIF -->

          <!-- Écran formulaire -->
          <div id="tr2-sc-form" style="display:none">
            <div class="tr2-err" id="tr2-form-err"></div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Nom du demandeur <em>*</em></label>
                <input type="text" id="tr2-nom" placeholder="Rempli automatiquement" readonly style="background:#f1f5f9;color:#374151;cursor:default;">
              </div>
              <div class="tr2-f">
                <label>Division <em>*</em></label>
                <input type="text" id="tr2-div" placeholder="Ex: Division Réseau">
              </div>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Subdivision <em>*</em></label>
                <input type="text" id="tr2-subdiv" placeholder="Ex: Subdivision Sfax Nord">
              </div>
              <div class="tr2-f"></div>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Matricule véhicule <em>*</em></label>
                <input type="text" id="tr2-mat" placeholder="Ex: 17-353430">
              </div>
              <div class="tr2-f">
                <label>Marque <em>*</em></label>
                <input type="text" id="tr2-marq" placeholder="Rempli automatiquement" readonly
                  style="background:#f1f5f9;color:#374151;cursor:default;">
              </div>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Date de la demande <em>*</em></label>
                <input type="date" id="tr2-date">
              </div>
              <div class="tr2-f">
                <label>Index kilométrique <em>*</em></label>
                <input type="number" id="tr2-km" placeholder="Ex: 45200" min="0">
              </div>
            </div>
            <div class="tr2-f">
              <label>Nature de l'intervention <em>*</em></label>
              <textarea id="tr2-nat" placeholder="Décrivez les travaux à effectuer…"></textarea>
            </div>
            <button class="tr2-btn tr2-btn-primary" id="tr2-submit-btn">📨 Soumettre la demande</button>
            <button class="tr2-btn tr2-btn-sec" id="tr2-lock-btn" style="margin-top:6px">🔒 Verrouiller</button>
            <button class="tr2-btn tr2-btn-sec" id="tr2-chpwd-btn" style="margin-top:6px;background:#EFF6FF;color:#1d4ed8;">🔑 Changer mon mot de passe</button>
            <button class="tr2-btn tr2-btn-sec" id="tr2-hist-btn" style="margin-top:6px;background:#F3E8FF;color:#6b21a8;">📁 Historique de mes demandes</button>
            <button class="tr2-btn tr2-btn-sec" id="tr2-form-menu-btn" style="margin-top:6px;background:#FFF1E6;color:#9a4a13;">🏠 Menu principal</button>
            <button class="tr2-logout-btn" id="tr2-form-logout-btn">🚪 Se déconnecter</button>
          </div>

          <!-- Écran succès -->
          <div id="tr2-sc-ok" style="display:none">
            <div class="tr2-ok">
              <div class="ic">✅</div>
              <h3>Demande soumise !</h3>
              <div class="tr2-num" id="tr2-num-ok"></div>
              <p>Votre demande a été enregistrée et sera traitée par le chef de parc.</p>
              <button class="tr2-btn tr2-btn-primary" id="tr2-new-btn">➕ Nouvelle demande</button>
            </div>
          </div>

          <!-- Écran notification statut (BLOC ADDITIF) -->
          <div id="tr2-sc-notif" style="display:none">
            <div class="tr2-hd" style="border-radius:0">
              <div><h2>📋 Mes Demandes</h2><p id="tr2-notif-user">—</p></div>
              <button class="tr2-x" id="tr2-notif-close" aria-label="Fermer">✕</button>
            </div>
            <div class="tr2-bd" id="tr2-notif-list"></div>
            <div style="padding:0 26px 20px;display:flex;gap:8px;flex-direction:column">
              <button class="tr2-btn tr2-btn-primary" id="tr2-notif-new-btn">➕ Nouvelle demande</button>
              <!-- BLOC ADDITIF — Bouton Actualiser -->
              <button class="tr2-btn" id="tr2-notif-refresh-btn" style="background:linear-gradient(135deg,#0ea5e9,#0284c7);color:#fff;margin-top:0">🔄 Actualiser</button>
              <!-- FIN BLOC ADDITIF -->
              <button class="tr2-btn" id="tr2-notif-back-btn" style="background:#f1f5f9;color:#374151;margin-top:0">⬅️ Retour au formulaire</button>
              <button class="tr2-btn" id="tr2-notif-menu-btn" style="background:#FFF1E6;color:#9a4a13;margin-top:0">🏠 Menu principal</button>
              <button class="tr2-btn" id="tr2-notif-clear-btn" style="background:#FEE2E2;color:#991b1b;margin-top:0">🗑️ Effacer l'historique</button>
              <button class="tr2-logout-btn" id="tr2-notif-logout-btn">🚪 Se déconnecter</button>
            </div>
          </div>

        </div>
      </div>`;
    document.body.appendChild(overlayEl);

    function trScreen(n) {
      document.getElementById('tr2-sc-login').style.display = n==='login' ? '' : 'none';
      document.getElementById('tr2-sc-hub').style.display   = n==='hub'   ? '' : 'none'; // BLOC ADDITIF — Suivi Carburant
      // BLOC ADDITIF — menu limité à l'Ordre de Mission pour certains comptes
      var _s = getSess();
      document.getElementById('tr2-sc-hub').classList.toggle('om-seul', !!(_s && OM_SEULEMENT.indexOf(_s.nom) !== -1));
      if (!document.getElementById('om-seul-css')) {
        var _c = document.createElement('style'); _c.id = 'om-seul-css';
        _c.textContent = '#tr2-sc-hub.om-seul button:not(#tr2-hub-om-btn):not(#tr2-hub-logout-btn){display:none!important}';
        document.head.appendChild(_c);
      }
      // FIN BLOC ADDITIF
      document.getElementById('tr2-sc-form').style.display  = n==='form'  ? '' : 'none';
      document.getElementById('tr2-sc-ok').style.display    = n==='ok'    ? '' : 'none';
      document.getElementById('tr2-sc-notif').style.display = n==='notif' ? '' : 'none';
    }
    window._tr2Screen = trScreen; // BLOC ADDITIF — accessible depuis le module Suivi Carburant

    // BLOC ADDITIF — Aller à l'écran "Demande de Travaux" (historique si demandes existantes, sinon formulaire vierge)
    function goToDemandeForm(nom) {
      var data = getData();
      var hasPrev = data && data.demandesTravaux && data.demandesTravaux.some(function(d){ return d.nomDemandeur === nom; });
      if (hasPrev) {
        renderNotifScreen(nom);
        trScreen('notif');
      } else {
        trScreen('form');
        setTimeout(function(){ document.getElementById('tr2-mat').focus(); }, 100);
      }
    }
    window._tr2GoToDemandeForm = goToDemandeForm;
    // FIN BLOC ADDITIF

    // ── Rendu écran notification demandeur ────────────────────
    var _notifSelected = null; // id de la demande sélectionnée

    function renderNotifScreen(nom) {
      var data = getData();
      var demandes = (data && data.demandesTravaux)
        ? data.demandesTravaux.filter(function(d){ return d.nomDemandeur === nom; }).slice().reverse()
        : [];
      document.getElementById('tr2-notif-user').textContent = '👤 ' + nom;
      var listEl = document.getElementById('tr2-notif-list');
      if (!demandes.length) {
        listEl.innerHTML = '<p style="color:#64748b;font-size:13px;text-align:center;padding:10px 0">Aucune demande pour le moment.</p>';
        return;
      }

      // Déterminer si le validateur est connecté (peut valider)
      var validSess = getValidSess ? getValidSess() : null;
      var isValidateur = !!validSess;

      listEl.innerHTML = demandes.map(function(d) {
        var isOk  = d.statut === 'VALIDÉE';
        var isKo  = d.statut === 'REJETÉE';
        var isPending = d.statut === 'EN ATTENTE';
        var bg    = isOk ? '#D1FAE5' : isKo ? '#FEE2E2' : '#FEF3E2';
        var color = isOk ? '#065f46' : isKo ? '#991b1b' : '#92400e';
        var icon  = isOk ? '✅' : isKo ? '❌' : '⏳';
        var label = isOk ? 'Validée' : isKo ? 'Rejetée' : 'En attente';
        var extra = '';
        if ((isOk || isKo) && d.validePar) extra += '<div style="font-size:11px;color:#64748b;margin-top:3px">Par : ' + avecCivilite(d.validePar) + (d.dateTraitement ? ' — ' + formatDate(d.dateTraitement) : '') + '</div>';
        // BLOC ADDITIF — Réponse Chef Garage visible par le demandeur
        if (d.cgReponse) extra += '<div style="background:#EDE9FE;border-left:3px solid #7c3aed;border-radius:0 6px 6px 0;padding:7px 11px;margin-top:7px;font-size:12px;"><span style=\"font-weight:700;color:#5b21b6;\">🏗️ Chef de Garage :</span> <span style=\"color:#1e293b;\">' + d.cgReponse + '</span></div>';
        // FIN BLOC ADDITIF
        if (isKo && d.commentaire) extra += '<div style="font-size:12px;color:#991b1b;margin-top:4px;background:#FEE2E2;padding:6px 10px;border-radius:7px">💬 ' + d.commentaire + '</div>';

        var isSelected = _notifSelected === d.id;

        // Panel validateur inline (uniquement si sélectionnée + validateur connecté + en attente)
        var validPanel = '';
        if (isSelected && isValidateur && isPending) {
          validPanel =
            '<div id="tr2-notif-valid-panel-' + d.id + '" style="margin-top:10px;border-top:1.5px solid ' + color + '44;padding-top:10px">' +
              '<div style="font-size:11px;font-weight:700;color:#1A1A2E;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">⚡ Action validateur — ' + validSess.nom + '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
                '<button id="tr2-notif-vok-' + d.id + '" style="flex:1;padding:8px;background:#27AE60;color:#fff;border:none;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer">✅ Valider</button>' +
                '<button id="tr2-notif-vko-' + d.id + '" style="flex:1;padding:8px;background:#FEE2E2;color:#991b1b;border:none;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer">❌ Rejeter</button>' +
              '</div>' +
              '<div id="tr2-notif-reject-wrap-' + d.id + '" style="display:none;margin-top:8px;background:#FEF2F2;border-radius:9px;padding:10px">' +
                '<label style="font-size:11px;font-weight:700;color:#991b1b;text-transform:uppercase;letter-spacing:.5px;display:block;margin-bottom:5px">Motif de rejet (optionnel)</label>' +
                '<textarea id="tr2-notif-rtxt-' + d.id + '" style="width:100%;box-sizing:border-box;padding:7px 10px;border:1.5px solid #FECACA;border-radius:7px;font-size:13px;font-family:inherit;resize:vertical;min-height:55px;outline:none" placeholder="Précisez le motif…"></textarea>' +
                '<button id="tr2-notif-rconf-' + d.id + '" style="margin-top:7px;width:100%;padding:8px;background:#C0392B;color:#fff;border:none;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer">❌ Confirmer le rejet</button>' +
              '</div>' +
            '</div>';
        }

        // Indicateur "cliquer pour détails" si validateur connecté et en attente
        var clickHint = '';
        if (isValidateur && isPending && !isSelected) {
          clickHint = '<div style="font-size:10px;color:#1A1A2E88;margin-top:6px;text-align:right">👆 Cliquez pour valider / rejeter</div>';
        }

        var selectedStyle = isSelected
          ? 'border:2px solid ' + color + ';box-shadow:0 4px 16px ' + color + '33;'
          : 'border:1.5px solid ' + color + '33;';

        return '<div data-notif-id="' + d.id + '" style="' + selectedStyle + 'border-radius:11px;padding:12px 14px;margin-bottom:10px;background:' + bg + '22;cursor:pointer;transition:box-shadow .2s,border .15s">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">' +
            '<span style="font-weight:800;font-size:14px;color:#1A1A2E">' + (d.numero||'—') + '</span>' +
            '<span style="background:' + bg + ';color:' + color + ';border-radius:20px;padding:3px 10px;font-size:11px;font-weight:700">' + icon + ' ' + label + '</span>' +
            '<button id="tr2-notif-print-' + d.id + '" style="background:#003087;color:#fff;border:none;border-radius:7px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;">🖨️</button>' +
          '</div>' +
          '<div style="font-size:12px;color:#64748b;margin-bottom:4px">' + formatDate(d.dateDemande) + ' — ' + (d.matricule||'') + ' ' + (d.marque||'') + '</div>' +
          '<div style="font-size:13px;color:#374151;line-height:1.4">' + (d.natureIntervention||'') + '</div>' +
          extra + clickHint + validPanel +
        '</div>';
      }).join('');

      // ── Événements clic sur les cartes ──────────────────────
      demandes.forEach(function(d) {
        var card = listEl.querySelector('[data-notif-id="' + d.id + '"]');
        if (!card) return;

        // Bouton impression
        var btnPrintNotif = document.getElementById('tr2-notif-print-' + d.id);
        if (btnPrintNotif) btnPrintNotif.addEventListener('click', function(e) {
          e.stopPropagation();
          printDemandeShared(d);
        });

        // Clic sur la carte → sélectionner / désélectionner
        card.addEventListener('click', function(e) {
          // Ne pas déclencher si clic sur un bouton dans la carte
          if (e.target.tagName === 'BUTTON' || e.target.tagName === 'TEXTAREA') return;
          _notifSelected = (_notifSelected === d.id) ? null : d.id;
          renderNotifScreen(nom);
        });

        // Actions validateur
        if (!isValidateur || d.statut !== 'EN ATTENTE') return;

        var btnOk = document.getElementById('tr2-notif-vok-' + d.id);
        var btnKo = document.getElementById('tr2-notif-vko-' + d.id);
        var rWrap = document.getElementById('tr2-notif-reject-wrap-' + d.id);
        var rConf = document.getElementById('tr2-notif-rconf-' + d.id);

        if (btnOk) btnOk.addEventListener('click', function(e) {
          e.stopPropagation();
          notifValidaterAction(d.id, 'VALIDÉE', '', nom);
        });

        if (btnKo) btnKo.addEventListener('click', function(e) {
          e.stopPropagation();
          if (rWrap) rWrap.style.display = rWrap.style.display === 'none' ? '' : 'none';
          if (btnOk) btnOk.disabled = rWrap && rWrap.style.display !== 'none';
        });

        if (rConf) rConf.addEventListener('click', function(e) {
          e.stopPropagation();
          var motif = (document.getElementById('tr2-notif-rtxt-' + d.id) || {}).value || '';
          notifValidaterAction(d.id, 'REJETÉE', motif, nom);
        });
      });
    }

    // ── Action valider/rejeter depuis l'écran notif ──────────
    function notifValidaterAction(id, newStatut, comment, nom) {
      var data = getData();
      if (!data) return;
      var d = (data.demandesTravaux || []).find(function(x){ return x.id === id; });
      if (!d) return;
      d.statut         = newStatut;
      d.commentaire    = comment || d.commentaire || '';
      d.dateTraitement = new Date().toISOString();
      var sess = getValidSess ? getValidSess() : null;
      d.validePar      = sess ? sess.nom : 'Validateur';
      d.valideParTitre = sess ? getTitreValidateur(sess.nom) : '';
      saveData();
      _notifSelected = null;
      if (window.parcAuto && typeof window.parcAuto.showToast === 'function') {
        window.parcAuto.showToast(
          newStatut === 'VALIDÉE' ? '✅ Demande ' + (d.numero||'') + ' validée' : '❌ Demande ' + (d.numero||'') + ' rejetée',
          newStatut === 'VALIDÉE' ? 'success' : 'error'
        );
      }
      renderNotifScreen(nom);
    }

    // Invalider les anciennes sessions sans nom utilisateur
    (function() {
      var sess = getSess();
      if (sess && !sess.nom) delSess();
    })();

    window.openTravauxModal = function() {
      document.getElementById('tr2-overlay').classList.add('open');
      var sess = getSess();
      if (sess) {
        document.getElementById('tr2-date').value = new Date().toISOString().slice(0,10);
        if (sess.nom) document.getElementById('tr2-nom').value = sess.nom;
        // BLOC ADDITIF — Pré-remplir division/subdivision à l'ouverture
        var _oi = TRAVAUX_USER_INFO[sess.nom] || {};
        var _od = document.getElementById('tr2-div');
        var _os = document.getElementById('tr2-subdiv');
        if (_od && _oi.division)    { _od.value = _oi.division;    _od.readOnly = true; _od.style.background = '#f1f5f9'; _od.style.color = '#374151'; }
        if (_os && _oi.subdivision) { _os.value = _oi.subdivision; _os.readOnly = true; _os.style.background = '#f1f5f9'; _os.style.color = '#374151'; }
        // FIN BLOC ADDITIF
        // BLOC ADDITIF — Restreindre le champ matricule aux véhicules autorisés (session existante)
        updateMatriculeField(sess.nom);
        // FIN BLOC ADDITIF
        // BLOC ADDITIF — Menu de choix (Demande de Travaux / Suivi Carburant)
        document.getElementById('tr2-hub-user').textContent = '👤 ' + sess.nom;
        trScreen('hub');
        // FIN BLOC ADDITIF
      } else {
        trScreen('login');
        document.getElementById('tr2-pwd').value = '';
        document.getElementById('tr2-login-err').classList.remove('show');
        setTimeout(function(){ document.getElementById('tr2-pwd').focus(); }, 100);
      }
    };

    window.closeTravauxModal = function() {
      document.getElementById('tr2-overlay').classList.remove('open');
    };

    // Fermer
    document.getElementById('tr2-close').addEventListener('click', window.closeTravauxModal);
    document.getElementById('tr2-overlay').addEventListener('click', function(e) {
      if (e.target.id === 'tr2-overlay') window.closeTravauxModal();
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && document.getElementById('tr2-overlay').classList.contains('open'))
        window.closeTravauxModal();
    });

    // Login
    function doLogin() {
      var pwd = document.getElementById('tr2-pwd').value.trim();
      var err = document.getElementById('tr2-login-err');
      var nom = resolveUser(pwd, TRAVAUX_USERS, 'travauxPasswords');
      if (nom) {
        setSess(nom);
        err.classList.remove('show');
        document.getElementById('tr2-date').value = new Date().toISOString().slice(0,10);
        document.getElementById('tr2-nom').value = nom;
        // BLOC ADDITIF — Pré-remplir division et subdivision
        var _info = TRAVAUX_USER_INFO[nom] || {};
        var _divEl    = document.getElementById('tr2-div');
        var _subdivEl = document.getElementById('tr2-subdiv');
        if (_divEl    && _info.division)    { _divEl.value    = _info.division;    _divEl.readOnly    = true; _divEl.style.background    = '#f1f5f9'; _divEl.style.color = '#374151'; }
        if (_subdivEl && _info.subdivision) { _subdivEl.value = _info.subdivision; _subdivEl.readOnly = true; _subdivEl.style.background = '#f1f5f9'; _subdivEl.style.color = '#374151'; }
        // FIN BLOC ADDITIF
        // BLOC ADDITIF — Restreindre le champ matricule aux véhicules autorisés
        updateMatriculeField(nom);
        // FIN BLOC ADDITIF
        // BLOC ADDITIF — Menu de choix (Demande de Travaux / Suivi Carburant)
        document.getElementById('tr2-hub-user').textContent = '👤 ' + nom;
        trScreen('hub');
        // FIN BLOC ADDITIF
      } else {
        err.textContent = 'Mot de passe incorrect. Veuillez réessayer.';
        err.classList.add('show');
        document.getElementById('tr2-pwd').value = '';
      }
    }
    document.getElementById('tr2-login-btn').addEventListener('click', doLogin);
    document.getElementById('tr2-pwd').addEventListener('keydown', function(e) {
      if (e.key === 'Enter') doLogin();
    });

    // BLOC ADDITIF — Boutons du menu (Demande de Travaux / Suivi Carburant)
    document.getElementById('tr2-hub-travaux-btn').addEventListener('click', function() {
      var sess = getSess();
      if (sess && sess.nom) goToDemandeForm(sess.nom);
    });
    document.getElementById('tr2-hub-carburant-btn').addEventListener('click', function() {
      var sess = getSess();
      if (sess && sess.nom && typeof window.openSuiviCarburantModal === 'function') {
        window.closeTravauxModal();
        window.openSuiviCarburantModal(sess.nom);
      }
    });
    // BLOC ADDITIF — Ordre de Mission
    document.getElementById('tr2-hub-om-btn').addEventListener('click', function() {
      var sess = getSess();
      if (sess && sess.nom && typeof window.openOrdreMissionModal === 'function') {
        window.closeTravauxModal();
        window.openOrdreMissionModal(sess.nom);
      }
    });
    // FIN BLOC ADDITIF
    document.getElementById('tr2-hub-logout-btn').addEventListener('click', function() {
      if (!confirm('Se déconnecter ? Vous devrez entrer votre mot de passe à nouveau.')) return;
      delSess();
      document.getElementById('tr2-pwd').value = '';
      document.getElementById('tr2-login-err').classList.remove('show');
      trScreen('login');
      setTimeout(function(){ document.getElementById('tr2-pwd').focus(); }, 100);
    });
    // FIN BLOC ADDITIF

    // Verrouiller
    document.getElementById('tr2-lock-btn').addEventListener('click', function() {
      delSess(); trScreen('login');
      document.getElementById('tr2-pwd').value = '';
    });

    // 🚪 Déconnexion depuis écran formulaire
    document.getElementById('tr2-form-logout-btn').addEventListener('click', function() {
      if (!confirm('Se déconnecter ? Vous devrez entrer votre mot de passe à nouveau.')) return;
      delSess();
      document.getElementById('tr2-pwd').value = '';
      document.getElementById('tr2-login-err').classList.remove('show');
      trScreen('login');
      setTimeout(function(){ document.getElementById('tr2-pwd').focus(); }, 100);
    });

    // 🚪 Déconnexion depuis écran "Mes Demandes"
    document.getElementById('tr2-notif-logout-btn').addEventListener('click', function() {
      if (!confirm('Se déconnecter ? Vous devrez entrer votre mot de passe à nouveau.')) return;
      delSess();
      document.getElementById('tr2-pwd').value = '';
      document.getElementById('tr2-login-err').classList.remove('show');
      trScreen('login');
      setTimeout(function(){ document.getElementById('tr2-pwd').focus(); }, 100);
    });

    // Changer mot de passe utilisateur
    document.getElementById('tr2-chpwd-btn').addEventListener('click', function() {
      var sess = getSess();
      if (!sess || !sess.nom) return;
      showChangePwdModal(sess.nom, 'travauxPasswords');
    });

    // 📁 Bouton Historique depuis l'écran formulaire
    document.getElementById('tr2-hist-btn').addEventListener('click', function() {
      var sess = getSess();
      if (sess && sess.nom) {
        renderNotifScreen(sess.nom);
        trScreen('notif');
      }
    });

    // BLOC ADDITIF — Boutons "🏠 Menu principal"
    document.getElementById('tr2-form-menu-btn').addEventListener('click', function() {
      var sess = getSess();
      if (sess && sess.nom) { document.getElementById('tr2-hub-user').textContent = '👤 ' + sess.nom; }
      trScreen('hub');
    });
    document.getElementById('tr2-notif-menu-btn').addEventListener('click', function() {
      var sess = getSess();
      if (sess && sess.nom) { document.getElementById('tr2-hub-user').textContent = '👤 ' + sess.nom; }
      trScreen('hub');
    });
    // FIN BLOC ADDITIF

    // BLOC ADDITIF — Polling demandeur : détecte validation/réponse chef garage
    var _demPollPrev = {};
    var _demPollFirstRun = true;
    setInterval(function() {
      try {
      var sess = getSess();
      if (!sess || !sess.nom) return;
      if (typeof window._tr2FetchAndInject !== 'function') return;
      window._tr2FetchAndInject(function() {
        var data = getData();
        var mesDemandes = (data && data.demandesTravaux||[]).filter(function(d){ return d.nomDemandeur===sess.nom; });
        var changed = false;
        var lastChangeMsg = '';
        mesDemandes.forEach(function(d) {
          var prev = _demPollPrev[d.id] || {};
          // Changement de statut (ignoré au tout premier passage pour éviter un faux positif)
          if (!_demPollFirstRun && prev.statut && prev.statut !== d.statut) {
            changed = true;
            if (d.statut === 'VALIDÉE') lastChangeMsg = '✅ Demande ' + d.numero + ' validée par ' + (d.validateur||'le validateur');
            else if (d.statut === 'REJETÉE') lastChangeMsg = '❌ Demande ' + d.numero + ' rejetée';
            else lastChangeMsg = 'ℹ️ Demande ' + d.numero + ' mise à jour';
            bipAlert3(d.statut === 'VALIDÉE' ? 'valid' : 'new');
          }
          // Nouvelle réponse chef garage
          if (!_demPollFirstRun && prev.cgReponse !== undefined && prev.cgReponse !== d.cgReponse && d.cgReponse) {
            changed = true;
            lastChangeMsg = '🔧 Nouvelle réponse du Chef Garage sur ' + d.numero;
            bipAlert3('new');
          }
          _demPollPrev[d.id] = { statut: d.statut, cgReponse: d.cgReponse };
        });
        _demPollFirstRun = false;
        if (changed) {
          // BLOC ADDITIF — rafraîchir l'écran quel que soit l'écran actif (form ou notif)
          var notifScreen = document.getElementById('tr2-sc-notif');
          var isNotifVisible = notifScreen && notifScreen.style.display !== 'none';
          if (isNotifVisible) {
            renderNotifScreen(sess.nom);
          }
          // Toast visuel, visible même si l'utilisateur est sur le formulaire ou ailleurs dans l'app
          if (window.parcAuto && typeof window.parcAuto.showToast === 'function' && lastChangeMsg) {
            window.parcAuto.showToast(lastChangeMsg, 'success');
          }
          // FIN BLOC ADDITIF
        }
      });
      } catch(e) { console.warn('[TR2 poll demandeur]', e); }
    }, 15000);
    // FIN BLOC ADDITIF — Polling demandeur

    // Boutons écran notification (BLOC ADDITIF)
    document.getElementById('tr2-notif-close').addEventListener('click', window.closeTravauxModal);

        // ⬅️ Bouton Retour au formulaire depuis l'historique
    document.getElementById('tr2-notif-back-btn').addEventListener('click', function() {
      trScreen('form');
      setTimeout(function(){ document.getElementById('tr2-div').focus(); }, 100);
    });

    // BLOC ADDITIF — Bouton Actualiser (rechargement forcé depuis Gist/localStorage)
    document.getElementById('tr2-notif-refresh-btn').addEventListener('click', function() {
      var btn = document.getElementById('tr2-notif-refresh-btn');
      var sess = getSess();
      if (!sess || !sess.nom) return;

      // Animation pendant le chargement
      btn.disabled = true;
      btn.textContent = '⏳ Chargement…';

      var pa = window.parcAuto;

      function afterRefresh(fromGist) {
        renderNotifScreen(sess.nom);
        btn.disabled = false;
        btn.textContent = '🔄 Actualiser';
        if (pa && typeof pa.showToast === 'function') {
          pa.showToast(fromGist ? '✅ Données actualisées depuis le serveur' : '✅ Données actualisées (local)', 'success');
        }
      }

      function refreshFromLocalStorage() {
        try {
          var raw = localStorage.getItem('parcAutoData_v3');
          if (raw) {
            var parsed = JSON.parse(raw);
            if (pa && pa.data && parsed && parsed.demandesTravaux) {
              pa.data.demandesTravaux = parsed.demandesTravaux;
            }
          }
        } catch(e) {}
        afterRefresh(false);
      }

      // BLOC CORRECTIF — ce bouton écrasait auparavant pa.data.demandesTravaux
      // avec la version brute renvoyée par le Worker (freshData.demandesTravaux),
      // sans aucune fusion ni comparaison de dates. Toute modification locale pas
      // encore poussée vers le cloud (écriture en cours, réseau lent, autre onglet
      // ouvert) était alors silencieusement perdue au profit d'une version cloud
      // potentiellement plus ancienne. On délègue désormais à tr2FetchAndInject,
      // qui fusionne demande par demande (conserve la version la plus récente par
      // id via dateTraitement/dateDemande) au lieu d'écraser tout le tableau.
      var workerUrl = window.WORKER_URL || null;
      if (!workerUrl && pa) {
        workerUrl = pa.WORKER_URL || pa.workerUrl || pa._workerUrl || pa.apiUrl || pa.API_URL || null;
        if (!workerUrl && window.PARC_CONFIG) {
          workerUrl = window.PARC_CONFIG.workerUrl || window.PARC_CONFIG.WORKER_URL || null;
        }
        if (!workerUrl) {
          Object.keys(pa).forEach(function(k) {
            if (!workerUrl && typeof pa[k] === 'string' && pa[k].includes('workers.dev')) {
              workerUrl = pa[k];
            }
          });
        }
      }

      if (typeof window._tr2FetchAndInject === 'function') {
        window._tr2FetchAndInject(function() {
          afterRefresh(!!workerUrl);
        });
      } else {
        // Filet de sécurité si tr2FetchAndInject n'est pas encore chargé
        refreshFromLocalStorage();
      }
      // FIN BLOC CORRECTIF
    });
    // FIN BLOC ADDITIF — Bouton Actualiser

    // Effacer l'historique
    document.getElementById('tr2-notif-clear-btn').addEventListener('click', function() {
      var sess = getSess();
      if (!sess || !sess.nom) return;
      if (!confirm('Supprimer toutes vos demandes de l\'historique ? Cette action est irréversible.')) return;
      var data = getData();
      if (!data) return;
      data.demandesTravaux = (data.demandesTravaux || []).filter(function(d) {
        return d.nomDemandeur !== sess.nom;
      });
      saveData();
      _notifSelected = null;
      renderNotifScreen(sess.nom);
      if (window.parcAuto && typeof window.parcAuto.showToast === 'function') {
        window.parcAuto.showToast('🗑️ Historique effacé', 'info');
      }
    });

    document.getElementById('tr2-notif-new-btn').addEventListener('click', function() {
      var sess = getSess();
      ['tr2-div','tr2-subdiv','tr2-marq','tr2-km','tr2-nat'].forEach(function(id) {
        var el = document.getElementById(id);
        el.value = '';
        // BLOC ADDITIF — remettre les champs division/subdivision en lecture seule si session active
        if (id === 'tr2-div' || id === 'tr2-subdiv') {
          var infoR = sess ? (TRAVAUX_USER_INFO[sess.nom] || {}) : {};
          var valR  = id === 'tr2-div' ? infoR.division : infoR.subdivision;
          if (valR) { el.value = valR; el.readOnly = true; el.style.background = '#f1f5f9'; el.style.color = '#374151'; }
          else      { el.readOnly = false; el.style.background = ''; el.style.color = ''; }
        }
        // FIN BLOC ADDITIF
      });
      // Réinitialiser le matricule (recréer select ou vider)
      var matEl = document.getElementById('tr2-mat');
      if (matEl) matEl.value = matEl.tagName === 'SELECT' ? '' : '';
      document.getElementById('tr2-nom').value = sess && sess.nom ? sess.nom : '';
      document.getElementById('tr2-date').value = new Date().toISOString().slice(0,10);
      document.getElementById('tr2-form-err').classList.remove('show');
      if (sess && sess.nom) updateMatriculeField(sess.nom);
      trScreen('form');
      setTimeout(function(){ document.getElementById('tr2-div').focus(); }, 100);
    });

    // Soumettre
    document.getElementById('tr2-submit-btn').addEventListener('click', function() {
      var ids  = ['tr2-nom','tr2-div','tr2-subdiv','tr2-mat','tr2-marq','tr2-date','tr2-km','tr2-nat'];
      var vals = {};
      var ok   = true;
      ids.forEach(function(id) {
        var el = document.getElementById(id);
        var v  = el.value.trim();
        if (!v) { el.classList.add('err'); ok = false; }
        else      el.classList.remove('err');
        vals[id] = v;
      });
      var errEl = document.getElementById('tr2-form-err');
      if (!ok) {
        errEl.textContent = 'Tous les champs sont obligatoires.';
        errEl.classList.add('show');
        return;
      }
      errEl.classList.remove('show');

      // Attendre que parcAuto soit prêt
      var waitCount = 0;
      function trySubmit() {
        var data = getData();
        if (!data && waitCount < 20) { waitCount++; setTimeout(trySubmit, 300); return; }
        if (!data) {
          errEl.textContent = 'Application non prête. Rechargez la page.';
          errEl.classList.add('show');
          return;
        }
        // BLOC ADDITIF — Vérification sécurité : le matricule doit être autorisé pour cet utilisateur
        var sessCheck = getSess();
        if (sessCheck && sessCheck.nom) {
          var allowedVehicles = getVehiclesForUser(sessCheck.nom);
          if (allowedVehicles && allowedVehicles.length > 0) {
            var matSaisi = vals['tr2-mat'];
            if (allowedVehicles.indexOf(matSaisi) === -1) {
              errEl.textContent = '⛔ Véhicule non autorisé. Vous ne pouvez soumettre une demande que pour vos véhicules assignés.';
              errEl.classList.add('show');
              return;
            }
          }
        }
        // FIN BLOC ADDITIF
        var num = nextNumero();
        var demande = {
          id:                 'dt_' + Date.now(),
          numero:             num,
          nomDemandeur:       vals['tr2-nom'],
          division:           vals['tr2-div'],
          subdivision:        vals['tr2-subdiv'],
          matricule:          vals['tr2-mat'],
          marque:             vals['tr2-marq'],
          dateDemande:        vals['tr2-date'],
          indexKm:            vals['tr2-km'],
          natureIntervention: vals['tr2-nat'],
          statut:             'EN ATTENTE',
          dateCreation:       new Date().toISOString(),
          commentaire:        ''
        };
        data.demandesTravaux.push(demande);
        saveData();
        bipAlert3('new'); // 🔔 bip × 3 nouvelle demande
        document.getElementById('tr2-num-ok').textContent = 'N° ' + num;
        // Afficher l'écran succès puis rediriger vers notif après 2s
        trScreen('ok');
        setTimeout(function() {
          var s = getSess();
          if (s && s.nom) { renderNotifScreen(s.nom); trScreen('notif'); }
        }, 2200);
      }
      trySubmit();
    });

    // Nouvelle demande (depuis écran succès)
    document.getElementById('tr2-new-btn').addEventListener('click', function() {
      ['tr2-div','tr2-subdiv','tr2-marq','tr2-km','tr2-nat'].forEach(function(id) {
        var el = document.getElementById(id);
        el.value = '';
        // BLOC ADDITIF — remettre les champs division/subdivision en lecture seule si session active
        if (id === 'tr2-div' || id === 'tr2-subdiv') {
          var sessR = getSess();
          var infoR = sessR ? (TRAVAUX_USER_INFO[sessR.nom] || {}) : {};
          var valR  = id === 'tr2-div' ? infoR.division : infoR.subdivision;
          if (valR) { el.value = valR; el.readOnly = true; el.style.background = '#f1f5f9'; el.style.color = '#374151'; }
          else      { el.readOnly = false; el.style.background = ''; el.style.color = ''; }
        }
        // FIN BLOC ADDITIF
      });
      // Réinitialiser le champ matricule selon les droits
      var sess = getSess();
      var matEl = document.getElementById('tr2-mat');
      if (matEl) matEl.value = matEl.tagName === 'SELECT' ? '' : '';
      document.getElementById('tr2-nom').value = sess && sess.nom ? sess.nom : '';
      document.getElementById('tr2-date').value = new Date().toISOString().slice(0,10);
      document.getElementById('tr2-form-err').classList.remove('show');
      if (sess && sess.nom) updateMatriculeField(sess.nom);
      trScreen('form');
      setTimeout(function(){ document.getElementById('tr2-div').focus(); }, 100);
    });
  }

  // ══════════════════════════════════════════════════════════
  // BLOC ADDITIF — MODULE SUIVI CARBURANT
  // Réutilise les mêmes mots de passe / véhicules que Demande de Travaux
  // (TRAVAUX_USERS, TRAVAUX_USER_VEHICLES). Accessible depuis le menu
  // affiché après connexion dans la fenêtre "Demande de Travaux".
  // Stockage : même Gist que l'app (data.suiviCarburant)
  // ══════════════════════════════════════════════════════════
  function initSuiviCarburantModal() {
    if (document.getElementById('tr3-overlay')) return; // déjà injecté

    var el = document.createElement('div');
    el.id = 'tr3-overlay';
    el.innerHTML = `
      <div id="tr3-modal" role="dialog" aria-modal="true" aria-label="Suivi Carburant">
        <div class="tr2-hd">
          <div>
            <h2>⛽ Suivi Carburant</h2>
            <p id="tr3-user">—</p>
          </div>
          <button class="tr2-x" id="tr3-close" aria-label="Fermer">✕</button>
        </div>
        <div class="tr2-bd">
          <div class="tr2-f">
            <label>Mois <em>*</em></label>
            <input type="month" id="tr3-mois">
          </div>
          <div class="tr2-err" id="tr3-err"></div>
          <div id="tr3-ok" style="display:none;background:#DCFCE7;color:#15803d;font-size:13px;text-align:center;padding:8px 10px;border-radius:8px;margin:6px 0 10px;"></div>
          <div id="tr3-table-wrap"></div>
          <button class="tr2-btn tr2-btn-primary" id="tr3-save-btn" style="margin-top:8px">💾 Enregistrer le suivi du mois</button>
          <button class="tr2-btn tr2-btn-sec" id="tr3-back-btn" style="margin-top:6px">🏠 Menu principal</button>
        </div>
      </div>`;
    document.body.appendChild(el);

    // ── CSS spécifique (réutilise .tr2-btn / .tr2-f / .tr2-err / .tr2-hd / .tr2-bd déjà définis) ──
    var css = document.createElement('style');
    css.textContent = `
      #tr3-overlay { display:none; position:fixed; inset:0; z-index:9150;
        background:rgba(0,0,0,0.55); backdrop-filter:blur(4px);
        align-items:center; justify-content:center; }
      #tr3-overlay.open { display:flex; }
      /* BLOC ADDITIF — Interface Suivi Carburant agrandie pour faciliter la saisie */
      /* BLOC CORRECTIF — feuille élargie pour que les colonnes de droite (Index Fin,
         Ravitaillement, Solde, Distance, Observations, Actions) restent visibles sans
         avoir à deviner qu'il faut défiler horizontalement. */
      #tr3-modal { background:#fff; border-radius:20px; width:min(1600px,98vw);
        max-height:95vh; overflow-y:auto;
        box-shadow:0 24px 64px rgba(0,0,0,0.22);
        animation:tr2Up .28s cubic-bezier(.22,1,.36,1); }
      #tr3-table-wrap table { width:100%; border-collapse:collapse; font-size:13.5px; margin:10px 0; }
      /* FIN BLOC CORRECTIF */
      #tr3-table-wrap thead tr { background:#1F3864; color:#fff; }
      #tr3-table-wrap th { padding:10px 8px; text-align:left; font-weight:600; }
      #tr3-table-wrap td { padding:7px 6px; border-bottom:1px solid #e2e8f0; }
      #tr3-table-wrap td input[type=number] { width:92px; padding:8px 9px; border:1.5px solid #e2e8f0;
        border-radius:8px; font-size:13.5px; font-family:inherit; }
      #tr3-table-wrap td input[type=text] { width:150px; padding:8px 9px; border:1.5px solid #e2e8f0;
        border-radius:8px; font-size:13.5px; font-family:inherit; }
      #tr3-table-wrap td input[readonly] { background:#f1f5f9; color:#374151; }
      #tr3-table-wrap tr:hover { background:#fafbfc; }
      /* BLOC ADDITIF — Verrouillage anti-double-saisie + erreur index */
      #tr3-table-wrap tr.tr3-row-locked { background:#f8fafc; }
      #tr3-table-wrap tr.tr3-row-locked td input { background:#eef2f7; color:#64748b; cursor:not-allowed; }
      #tr3-table-wrap .tr3-locked-badge { display:inline-block; margin-top:3px; font-size:10.5px; font-weight:700;
        color:#0369a1; background:#e0f2fe; border-radius:6px; padding:1px 7px; white-space:nowrap; }
      #tr3-table-wrap td input.tr3-input-error { border-color:#dc2626 !important; background:#fef2f2 !important;
        color:#991b1b !important; }
      /* FIN BLOC ADDITIF */
      /* BLOC ADDITIF — Boutons Modifier / Supprimer (utilisateur) */
      #tr3-table-wrap .tr3-edit-btn, #tr3-table-wrap .tr3-del-btn {
        border:none; border-radius:7px; padding:6px 10px; font-size:12px; font-weight:700;
        cursor:pointer; white-space:nowrap; margin:2px 3px 2px 0; font-family:inherit;
      }
      #tr3-table-wrap .tr3-edit-btn { background:#DBEAFE; color:#1e40af; }
      #tr3-table-wrap .tr3-edit-btn:hover { background:#BFDBFE; }
      #tr3-table-wrap .tr3-del-btn { background:#FEE2E2; color:#991b1b; }
      #tr3-table-wrap .tr3-del-btn:hover { background:#FECACA; }
      /* FIN BLOC ADDITIF */
      /* BLOC ADDITIF — Taux de consommation coloré (remplace la colonne Actions) */
      #tr3-table-wrap .tr3-taux { display:inline-block; min-width:54px; white-space:nowrap; text-align:center; padding:5px 10px;
        border-radius:999px; font-weight:800; font-size:13.5px; }
      #tr3-table-wrap .tr3-taux-ok   { background:#D1FAE5; color:#065F46; }
      #tr3-table-wrap .tr3-taux-warn { background:#FED7AA; color:#9A3412; }
      #tr3-table-wrap .tr3-statut { display:inline-block; margin-left:6px; padding:3px 8px; border-radius:6px; font-weight:700; font-size:11.5px; white-space:nowrap; }
      #tr3-table-wrap .tr3-taux-bad  { background:#FEE2E2; color:#991B1B; }
      #tr3-table-wrap .tr3-taux-na   { background:#F1F5F9; color:#94A3B8; font-weight:600; }
      #tr3-table-wrap .tr3-actions { margin-left:6px; white-space:nowrap; }
      #tr3-table-wrap .tr3-actions .tr3-edit-btn, #tr3-table-wrap .tr3-actions .tr3-del-btn { padding:4px 7px; }
      /* FIN BLOC ADDITIF */
      @media(max-width:700px){
        #tr3-table-wrap table { font-size:13px; }
        #tr3-table-wrap td input[type=number] { width:90px; font-size:13px; }
        #tr3-table-wrap td input[type=text] { width:130px; font-size:13px; }
        /* BLOC ADDITIF */
        #tr3-table-wrap .tr3-edit-btn, #tr3-table-wrap .tr3-del-btn { display:block; width:100%; margin:3px 0; }
        /* FIN BLOC ADDITIF */
      }
      /* FIN BLOC ADDITIF */
    `;
    document.head.appendChild(css);

    function currentMonthStr() {
      var d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0');
    }

    function getSuiviList() {
      var data = getData();
      if (!data) return [];
      if (!data.suiviCarburant) data.suiviCarburant = [];
      return data.suiviCarburant;
    }

    function findEntry(mat, mois) {
      return getSuiviList().find(function(e){ return e.matricule === mat && e.mois === mois; });
    }

    // Dernier index de fin connu avant le mois donné (continuité automatique)
    function getLastIndexFin(mat, avantMois) {
      var list = getSuiviList().filter(function(e){ return e.matricule === mat && e.mois < avantMois; });
      if (!list.length) return null;
      list.sort(function(a,b){ return a.mois < b.mois ? 1 : -1; });
      return list[0].indexFin;
    }

    // BLOC ADDITIF — Dernière quantité de fin de mois connue (continuité automatique, même logique que l'index)
    function getLastQteFin(mat, avantMois) {
      var list = getSuiviList().filter(function(e){ return e.matricule === mat && e.mois < avantMois; });
      if (!list.length) return null;
      list.sort(function(a,b){ return a.mois < b.mois ? 1 : -1; });
      return (list[0].qteFin != null) ? list[0].qteFin : null;
    }
    // FIN BLOC ADDITIF

    // BLOC ADDITIF — Suppression d'une saisie utilisateur (libère le véhicule/mois)
    function deleteEntry(mat, mois) {
      var list = getSuiviList();
      var idx = list.findIndex(function(e) { return e.matricule === mat && e.mois === mois; });
      if (idx !== -1) { list.splice(idx, 1); addSuiviTombstone(mat, mois); } // BLOC ADDITIF — tombstone
      syncVehiclesKmFromSuiviCarburant(); // BLOC ADDITIF — recalcule le KM (retombe sur le mois précédent si besoin)
      saveData();
    }
    // FIN BLOC ADDITIF

    function renderTable(nom, mois) {
      var vehicles = getVehiclesForUser(nom);
      var wrap = document.getElementById('tr3-table-wrap');
      if (!vehicles || !vehicles.length) {
        wrap.innerHTML = '<p style="color:#64748b;font-size:13px;text-align:center;padding:16px 0">Aucun véhicule associé à votre compte.</p>';
        return;
      }
      var rowsHtml = vehicles.map(function(mat) {
        var marque = getMarqueFromMat(mat) || '';
        var entry = findEntry(mat, mois);
        var lastIdx = getLastIndexFin(mat, mois);
        var lastQte = getLastQteFin(mat, mois); // BLOC ADDITIF
        // BLOC ADDITIF — Anti-double-saisie : un véhicule déjà enregistré ce mois-ci
        // est intégralement verrouillé (lecture seule) pour empêcher une 2e saisie/écrasement.
        // L'utilisateur peut toutefois débloquer sa propre saisie via le bouton "✏️ Modifier"
        // ou l'effacer via "🗑️ Supprimer" (voir boutons Actions ci-dessous).
        // BLOC CORRECTIF — une entrée n'est considérée "déjà enregistrée" que si elle a
        // réellement été complétée (indexFin renseigné). Une entrée importée/chaînée qui ne
        // contient que l'index début (valeur de départ du mois) ne doit PAS verrouiller la
        // ligne : le conducteur n'a encore rien saisi ce mois-ci.
        var alreadySaisi = !!(entry && entry.indexFin != null);
        // FIN BLOC CORRECTIF
        // Index Début toujours automatique = valeur déjà connue pour ce mois (import/saisie
        // partielle) sinon index fin du mois précédent (jamais modifiable manuellement dès
        // qu'une valeur est connue ; libre uniquement si vraiment aucune donnée n'existe).
        var debVal = (entry && entry.indexDebut != null) ? entry.indexDebut : (lastIdx != null ? lastIdx : '');
        var debReadonly = (entry && entry.indexDebut != null) || (lastIdx != null);
        var finVal = alreadySaisi ? entry.indexFin : '';
        var qDebVal = (entry && entry.qteDebut != null) ? entry.qteDebut : (lastQte != null ? lastQte : '');
        var qDebReadonly = (entry && entry.qteDebut != null) || (lastQte != null);
        var qFinVal = (alreadySaisi && entry.qteFin != null) ? entry.qteFin : '';
        var ravitVal = (alreadySaisi && entry.ravitaillement != null) ? entry.ravitaillement : '';
        var soldeVal = (alreadySaisi && entry.soldeCarte != null) ? entry.soldeCarte : '';
        var obsVal = alreadySaisi ? String(entry.observations || '').replace(/"/g, '&quot;') : '';
        var lockAttr = alreadySaisi ? ' readonly disabled' : '';
        var badge = alreadySaisi ? '<br><span class="tr3-locked-badge">🔒 Déjà enregistré</span>' : '';
        // BLOC ADDITIF — Boutons Modifier / Supprimer (uniquement si une saisie existe déjà)
        var actionsCell = alreadySaisi
          ? '<button type="button" class="tr3-edit-btn" title="Modifier cette saisie">✏️</button>' +
            '<button type="button" class="tr3-del-btn" title="Supprimer cette saisie">🗑️</button>'
          : '';
        var tauxInit = tr3TauxState(mat, qDebVal, qFinVal, debVal, finVal, ravitVal, soldeVal, entry && entry.prixLitre);
        // FIN BLOC ADDITIF
        var distTxt = (entry && entry.indexFin != null && entry.indexDebut != null) ? (entry.indexFin - entry.indexDebut) : '—';
        return '<tr data-mat="' + mat + '"' + (alreadySaisi ? ' class="tr3-row-locked"' : '') + '>' +
          '<td style="font-weight:600">' + mat + badge + '</td>' +
          '<td>' + marque + '</td>' +
          '<td><input type="number" class="tr3-qdeb" value="' + qDebVal + '"' + (qDebReadonly ? ' readonly' : '') + (alreadySaisi ? ' disabled' : '') + '></td>' +
          '<td><input type="number" class="tr3-deb" value="' + debVal + '"' + (debReadonly ? ' readonly' : '') + (alreadySaisi ? ' disabled' : '') + '></td>' +
          '<td><input type="number" class="tr3-qfin" value="' + qFinVal + '"' + lockAttr + '></td>' +
          '<td><input type="number" class="tr3-fin" value="' + finVal + '" placeholder="Ex: 45230"' + lockAttr + '></td>' +
          '<td><input type="number" class="tr3-ravit" value="' + ravitVal + '" placeholder="DT"' + lockAttr + '></td>' +
          '<td><input type="number" class="tr3-solde" value="' + soldeVal + '" placeholder="DT"' + lockAttr + '></td>' +
          '<td class="tr3-dist" style="text-align:center">' + distTxt + '</td>' +
          '<td><input type="text" class="tr3-obs" value="' + obsVal + '" placeholder="Optionnel" style="width:150px"' + lockAttr + '></td>' +
          '<td class="tr3-seuil" style="text-align:center;font-weight:700">' + (tr3GetSeuil(mat) != null ? tr3GetSeuil(mat) + ' %' : '—') + '</td>' +
          '<td class="tr3-taux-cell" style="white-space:nowrap"><span class="tr3-taux-wrap">' + tr3TauxHtml(mat, tauxInit) + '</span>' +
            '<span class="tr3-actions">' + actionsCell + '</span></td>' +
          '</tr>';
      }).join('');
      wrap.innerHTML = '<div style="overflow-x:auto"><table style="min-width:1260px"><thead><tr>' +
        '<th>Matricule</th><th>Marque</th><th>Qté Début <span style="color:#fca5a5">*</span></th><th>Index Début <span style="color:#fca5a5">*</span></th><th>Qté Fin <span style="color:#fca5a5">*</span></th>' +
        '<th>Index Fin <span style="color:#fca5a5">*</span></th><th>Montant consommé du mois (DT) <span style="color:#fca5a5">*</span></th><th>Solde Carte (DT) <span style="color:#fca5a5">*</span></th><th>Distance</th><th>Observations</th><th>Seuil (%)</th><th>Taux conso. (%)</th>' +
        '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';

      wrap.querySelectorAll('tr[data-mat]').forEach(function(tr) {
        var debInp = tr.querySelector('.tr3-deb');
        var finInp = tr.querySelector('.tr3-fin');
        var distEl = tr.querySelector('.tr3-dist');
        function recalc() {
          var d = parseFloat(debInp.value), f = parseFloat(finInp.value);
          // BLOC ADDITIF — l'index fin doit toujours être supérieur à l'index début
          if (!isNaN(d) && !isNaN(f) && f < d) {
            finInp.classList.add('tr3-input-error');
          } else {
            finInp.classList.remove('tr3-input-error');
          }
          // FIN BLOC ADDITIF
          if (!isNaN(d) && !isNaN(f)) {
            distEl.textContent = (f - d);
            distEl.style.color = (f < d) ? '#dc2626' : '#15803d';
          } else {
            distEl.textContent = '—';
            distEl.style.color = '';
          }
        }
        // BLOC ADDITIF — recalcul en direct du taux coloré
        var tauxWrap = tr.querySelector('.tr3-taux-wrap');
        var mat = tr.getAttribute('data-mat');
        function recalcTaux() {
          var g = function(sel) { var el = tr.querySelector(sel); return el ? el.value : ''; };
          var entryNow = findEntry(mat, mois);
          var t = tr3TauxState(mat, g('.tr3-qdeb'), g('.tr3-qfin'), g('.tr3-deb'), g('.tr3-fin'), g('.tr3-ravit'), g('.tr3-solde'), entryNow && entryNow.prixLitre);
          if (tauxWrap) tauxWrap.innerHTML = tr3TauxHtml(mat, t);
        }
        ['.tr3-qdeb', '.tr3-deb', '.tr3-qfin', '.tr3-fin', '.tr3-ravit', '.tr3-solde'].forEach(function(sel) {
          var el = tr.querySelector(sel);
          if (el) el.addEventListener('input', recalcTaux);
        });
        // BLOC ADDITIF — retire le surlignage rouge « case obligatoire » dès que la case est remplie
        ['.tr3-qdeb', '.tr3-deb', '.tr3-qfin', '.tr3-ravit', '.tr3-solde', '.tr3-obs'].forEach(function(sel) {
          var el = tr.querySelector(sel);
          if (el) el.addEventListener('input', function () { if (String(el.value).trim() !== '') el.classList.remove('tr3-input-error'); });
        });
        // FIN BLOC ADDITIF
        debInp.addEventListener('input', recalc);
        finInp.addEventListener('input', recalc);
      });

      // BLOC ADDITIF — Actions "Modifier" / "Supprimer" pour l'utilisateur
      // BLOC CORRECTIF — « Modification en cours… » restait bloqué : les cases gardaient l'attribut
      // `readonly` (seul `disabled` était retiré). Désormais TOUTES les cases (Qté Début, Index Début,
      // Qté Fin, Index Fin, Ravitaillement, Solde, Observations) sont réellement modifiables et chaque
      // changement valide est enregistré automatiquement (temps réel), sans repasser par le bouton du bas.
      wrap.querySelectorAll('.tr3-edit-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var tr = btn.closest('tr[data-mat]');
          var mat = tr.getAttribute('data-mat');
          tr.classList.remove('tr3-row-locked');
          var SELS = ['.tr3-qdeb', '.tr3-deb', '.tr3-qfin', '.tr3-fin', '.tr3-ravit', '.tr3-solde', '.tr3-obs'];
          SELS.forEach(function(sel) {
            var inp = tr.querySelector(sel);
            if (!inp) return;
            inp.disabled = false;
            inp.readOnly = false;
            inp.removeAttribute('readonly');
            inp.removeAttribute('disabled');
          });
          var actionsCell = tr.querySelector('.tr3-actions');
          var statusEl = null;
          if (actionsCell) {
            actionsCell.innerHTML = '<span class="tr3-live-status" style="color:#0369a1;font-weight:600;font-size:12.5px">✏️ Modifiez les cases : enregistrement automatique</span>';
            statusEl = actionsCell.querySelector('.tr3-live-status');
          }
          var badgeEl = tr.querySelector('.tr3-locked-badge');
          if (badgeEl) badgeEl.textContent = '✏️ Modification en direct';
          function setStatus(txt, color) { if (statusEl) { statusEl.textContent = txt; statusEl.style.color = color; } }
          var timer = null;
          function commitLive() {
            clearTimeout(timer);
            var vals = {};
            var manque = [];
            [['.tr3-qdeb','Qté début'],['.tr3-deb','Index début'],['.tr3-qfin','Qté fin'],['.tr3-fin','Index fin'],['.tr3-ravit','Montant consommé du mois'],['.tr3-solde','Solde carte']].forEach(function(rf) {
              var inp = tr.querySelector(rf[0]);
              var v = inp ? String(inp.value).trim() : '';
              var n = parseFloat(v);
              if (v === '' || isNaN(n)) manque.push(rf[1]); else vals[rf[0]] = n;
            });
            if (manque.length) { setStatus('⏳ En attente : ' + manque.join(', '), '#9a3412'); return; }
            if (vals['.tr3-fin'] < vals['.tr3-deb']) { setStatus('❌ Index fin < index début — non enregistré', '#dc2626'); return; }
            var entry = findEntry(mat, mois);
            var sess = getSess();
            if (!entry) { setStatus('❌ Saisie introuvable', '#dc2626'); return; }
            entry.qteDebut = vals['.tr3-qdeb'];
            entry.indexDebut = vals['.tr3-deb'];
            entry.qteFin = vals['.tr3-qfin'];
            entry.indexFin = vals['.tr3-fin'];
            entry.ravitaillement = vals['.tr3-ravit'];
            entry.soldeCarte = vals['.tr3-solde'];
            entry.observations = (tr.querySelector('.tr3-obs') || {}).value || '';
            entry.quantiteConsommee = null; entry.tauxConsommation = null; // recalculés à l'export
            entry._maj = Date.now(); // horodatage pour la fusion cloud
            if (sess && sess.nom) entry.saisiPar = sess.nom;
            entry.dateSaisie = new Date().toISOString();
            try { syncVehiclesKmFromSuiviCarburant(); } catch (e) {}
            saveData();
            setStatus('✅ Enregistré ' + new Date().toLocaleTimeString('fr-FR'), '#15803d');
          }
          SELS.forEach(function(sel) {
            var inp = tr.querySelector(sel);
            if (!inp) return;
            inp.addEventListener('input', function() { setStatus('⏳ …', '#64748b'); clearTimeout(timer); timer = setTimeout(commitLive, 700); });
            inp.addEventListener('change', commitLive);
          });
        });
      });
      // FIN BLOC CORRECTIF

      wrap.querySelectorAll('.tr3-del-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var tr = btn.closest('tr[data-mat]');
          var mat = tr.getAttribute('data-mat');
          if (!confirm('Supprimer la saisie carburant de ' + mat + ' pour ' + mois + ' ? Cette action est irréversible.')) return;
          deleteEntry(mat, mois);
          var okEl = document.getElementById('tr3-ok');
          if (okEl) {
            okEl.textContent = '🗑️ Saisie supprimée pour ' + mat + ' (' + mois + ').';
            okEl.style.display = 'block';
            setTimeout(function(){ okEl.style.display = 'none'; }, 3500);
          }
          var sess = getSess();
          renderTable(sess ? sess.nom : nom, mois);
        });
      });
      // FIN BLOC ADDITIF
    }

    window.openSuiviCarburantModal = function(nom) {
      document.getElementById('tr3-user').textContent = '👤 ' + nom;
      document.getElementById('tr3-err').classList.remove('show');
      document.getElementById('tr3-ok').style.display = 'none';
      var moisEl = document.getElementById('tr3-mois');
      if (!moisEl.value) moisEl.value = currentMonthStr();
      renderTable(nom, moisEl.value);
      document.getElementById('tr3-overlay').classList.add('open');
    };

    function closeSuivi() {
      document.getElementById('tr3-overlay').classList.remove('open');
    }
    document.getElementById('tr3-close').addEventListener('click', closeSuivi);
    document.getElementById('tr3-overlay').addEventListener('click', function(e) {
      if (e.target.id === 'tr3-overlay') closeSuivi();
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && document.getElementById('tr3-overlay').classList.contains('open')) closeSuivi();
    });

    document.getElementById('tr3-mois').addEventListener('change', function() {
      var sess = getSess();
      if (sess && sess.nom) renderTable(sess.nom, this.value);
    });

    document.getElementById('tr3-back-btn').addEventListener('click', function() {
      closeSuivi();
      var sess = getSess();
      if (sess && sess.nom && typeof window.openTravauxModal === 'function') {
        window.openTravauxModal();
        if (typeof window._tr2Screen === 'function') window._tr2Screen('hub');
      }
    });

    document.getElementById('tr3-save-btn').addEventListener('click', function() {
      var errEl = document.getElementById('tr3-err');
      var okEl  = document.getElementById('tr3-ok');
      errEl.classList.remove('show');
      okEl.style.display = 'none';

      var sess = getSess();
      if (!sess || !sess.nom) return;
      var mois = document.getElementById('tr3-mois').value;
      if (!mois) {
        errEl.textContent = 'Veuillez sélectionner un mois.';
        errEl.classList.add('show');
        return;
      }

      var rows = document.querySelectorAll('#tr3-table-wrap tr[data-mat]');
      var toSave = [];
      var errMats = []; // BLOC ADDITIF — liste des véhicules en erreur (message précis)
      var missingMsgs = []; // BLOC ADDITIF — cases obligatoires non remplies
      rows.forEach(function(tr) {
        // BLOC ADDITIF — Anti-double-saisie : ignorer les véhicules déjà enregistrés ce mois-ci
        if (tr.classList.contains('tr3-row-locked')) return;
        // FIN BLOC ADDITIF
        var mat = tr.getAttribute('data-mat');
        // BLOC ADDITIF — SAISIE OBLIGATOIRE de toutes les cases (Qté début, Index début, Qté fin,
        // Index fin, Ravitaillement, Solde carte) pour chaque véhicule non encore enregistré.
        // Pour rendre aussi « Observations » obligatoire : TR3_OBS_OBLIGATOIRE = true.
        // BLOC ADDITIF — saisie partielle : un véhicule auquel on n'a pas touché est ignoré
        var touche = Array.prototype.some.call(
          tr.querySelectorAll('.tr3-qdeb, .tr3-deb, .tr3-qfin, .tr3-fin, .tr3-ravit, .tr3-solde, .tr3-obs'),
          function (inp) { return String(inp.value).trim() !== String(inp.defaultValue).trim(); });
        if (!touche) {
          tr.querySelectorAll('.tr3-input-error').forEach(function (inp) { inp.classList.remove('tr3-input-error'); });
          return;
        }
        // FIN BLOC ADDITIF
        var TR3_OBS_OBLIGATOIRE = false;
        var reqFields = [
          ['.tr3-qdeb', 'Qté début'], ['.tr3-deb', 'Index début'],
          ['.tr3-qfin', 'Qté fin'],   ['.tr3-fin', 'Index fin'],
          ['.tr3-ravit', 'Montant consommé du mois'], ['.tr3-solde', 'Solde carte']
        ];
        if (TR3_OBS_OBLIGATOIRE) reqFields.push(['.tr3-obs', 'Observations']);
        var manque = [];
        reqFields.forEach(function (rf) {
          var inp = tr.querySelector(rf[0]);
          var v = inp ? String(inp.value).trim() : '';
          var bad = (v === '') || (rf[0] !== '.tr3-obs' && isNaN(parseFloat(v)));
          if (inp) { if (bad) inp.classList.add('tr3-input-error'); else if (rf[0] !== '.tr3-fin') inp.classList.remove('tr3-input-error'); }
          if (bad) manque.push(rf[1]);
        });
        if (manque.length) { missingMsgs.push(mat + ' (' + manque.join(', ') + ')'); return; }
        // FIN BLOC ADDITIF
        var debRaw = tr.querySelector('.tr3-deb').value;
        var finRaw = tr.querySelector('.tr3-fin').value;
        var fin = parseFloat(finRaw);
        var deb = parseFloat(debRaw);
        // BLOC ADDITIF — l'index fin doit toujours être strictement supérieur à l'index début
        if (fin < deb) { errMats.push(mat); return; }
        // FIN BLOC ADDITIF
        // BLOC ADDITIF — lecture des champs Quantité / Ravitaillement / Solde / Observations
        var qDebRaw   = tr.querySelector('.tr3-qdeb').value;
        var qFinRaw   = tr.querySelector('.tr3-qfin').value;
        var ravitRaw  = tr.querySelector('.tr3-ravit').value;
        var soldeRaw  = tr.querySelector('.tr3-solde').value;
        var obsRaw    = tr.querySelector('.tr3-obs').value;
        toSave.push({
          mat: mat, deb: deb, fin: fin,
          qDeb:  qDebRaw  === '' ? null : parseFloat(qDebRaw),
          qFin:  qFinRaw  === '' ? null : parseFloat(qFinRaw),
          ravit: ravitRaw === '' ? null : parseFloat(ravitRaw),
          solde: soldeRaw === '' ? null : parseFloat(soldeRaw),
          obs:   obsRaw || ''
        });
        // FIN BLOC ADDITIF
      });

      // BLOC ADDITIF — Blocage si une case obligatoire est vide : rien n'est enregistré
      if (missingMsgs.length) {
        errEl.textContent = '❌ Toutes les cases sont obligatoires. À compléter : ' + missingMsgs.join(' ; ') + '.';
        errEl.classList.add('show');
        return;
      }
      // FIN BLOC ADDITIF
      // BLOC ADDITIF — Blocage prioritaire si au moins un index fin < index début
      if (errMats.length) {
        errEl.textContent = "❌ Index de fin inférieur à l'index de début pour : " + errMats.join(', ') + '. Vérifiez la saisie (faute de frappe).';
        errEl.classList.add('show');
        return;
      }
      // FIN BLOC ADDITIF

      if (!toSave.length) {
        // BLOC ADDITIF — message adapté si tous les véhicules sont déjà verrouillés ce mois-ci
        var totalRows = rows.length;
        var lockedRows = document.querySelectorAll('#tr3-table-wrap tr.tr3-row-locked').length;
        if (totalRows > 0 && lockedRows === totalRows) {
          errEl.textContent = 'Tous vos véhicules ont déjà été saisis pour ce mois. Aucune nouvelle saisie possible.';
        } else {
          errEl.textContent = 'Veuillez saisir au moins un véhicule.';
        }
        // FIN BLOC ADDITIF
        errEl.classList.add('show');
        return;
      }

      var list = getSuiviList();
      toSave.forEach(function(item) {
        var existing = list.find(function(e){ return e.matricule === item.mat && e.mois === mois; });
        if (existing) {
          existing.indexDebut     = item.deb;
          existing.indexFin       = item.fin;
          existing.qteDebut       = item.qDeb;       // BLOC ADDITIF
          existing.qteFin         = item.qFin;       // BLOC ADDITIF
          existing.ravitaillement = item.ravit;      // BLOC ADDITIF
          existing.soldeCarte     = item.solde;      // BLOC ADDITIF
          existing.observations   = item.obs;        // BLOC ADDITIF
          existing.quantiteConsommee = null;         // BLOC CORRECTIF — recalculé à l'export (nouvelle formule)
          existing.tauxConsommation  = null;         // BLOC CORRECTIF
          existing.saisiPar   = sess.nom;
          existing.dateSaisie = new Date().toISOString();
        } else {
          list.push({
            matricule: item.mat, mois: mois,
            indexDebut: item.deb, indexFin: item.fin,
            qteDebut: item.qDeb, qteFin: item.qFin,           // BLOC ADDITIF
            ravitaillement: item.ravit, soldeCarte: item.solde, // BLOC ADDITIF
            observations: item.obs,                           // BLOC ADDITIF
            saisiPar: sess.nom, dateSaisie: new Date().toISOString()
          });
        }
      });
      // BLOC ADDITIF — synchronise le KM Parc Véhicules avec les nouveaux index fin saisis
      syncVehiclesKmFromSuiviCarburant();
      // FIN BLOC ADDITIF
      saveData();

      okEl.textContent = '✅ Suivi carburant enregistré pour ' + mois + ' (' + toSave.length + ' véhicule(s)).';
      okEl.style.display = 'block';
      renderTable(sess.nom, mois);
      setTimeout(function(){ okEl.style.display = 'none'; }, 3500);
    });
  }
  // FIN BLOC ADDITIF — MODULE SUIVI CARBURANT

  // ══════════════════════════════════════════════════════════
  // BLOC ADDITIF — MODULE ORDRE DE MISSION
  // Réutilise les mêmes mots de passe / véhicules que Demande de Travaux
  // (TRAVAUX_USERS, TRAVAUX_USER_VEHICLES). Accessible depuis le menu
  // affiché après connexion dans la fenêtre "Demande de Travaux".
  // Stockage : même Gist que l'app (data.ordresDeMission)
  // Export : classeur Excel reproduisant le formulaire officiel
  // "إذن بمأمورية لاستعمال عربة مصلحة" (ordre_de_mission.xlsx)
  // ══════════════════════════════════════════════════════════
  // BLOC ADDITIF — Modèle officiel "إذن بمأمورية لاستعمال عربة مصلحة" (Tunisie Telecom)
  // encodé en base64 pour permettre a l'export de reproduire EXACTEMENT le fichier
  // fourni (ordre_de_mission.xlsx) : memes polices, couleurs, bordures, fusions.
  var OM_TEMPLATE_B64 = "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";
  // FIN BLOC ADDITIF

  function initOrdreMissionModal() {
    if (document.getElementById('tr4-overlay')) return; // déjà injecté

    var el = document.createElement('div');
    el.id = 'tr4-overlay';
    el.innerHTML = `
      <div id="tr4-modal" role="dialog" aria-modal="true" aria-label="Ordre de Mission">
        <div class="tr2-hd">
          <div>
            <h2>📋 Ordre de Mission</h2>
            <p id="tr4-user">—</p>
          </div>
          <button class="tr2-x" id="tr4-close" aria-label="Fermer">✕</button>
        </div>
        <div class="tr2-bd">

          <!-- Écran choix de méthode -->
          <div id="tr4-sc-mode">
            <p style="text-align:center;color:#64748b;font-size:13.5px;margin:0 0 16px">Comment voulez-vous établir l'ordre de mission ?</p>
            <button class="tr4-mode-btn" id="tr4-mode-single-btn">
              <span class="ic">🚗</span>
              <span class="tx"><b>Un seul véhicule</b><small>Choisissez un matricule — le nom du chauffeur s'affiche automatiquement</small></span>
            </button>
            <button class="tr4-mode-btn" id="tr4-mode-team-btn" style="background:linear-gradient(135deg,#0EA5E9,#0369a1)">
              <span class="ic">👥</span>
              <span class="tx"><b>Toute l'équipe</b><small>Génère un ordre de mission pour chaque véhicule de ce mot de passe</small></span>
            </button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-mode-hist-btn" style="margin-top:14px;background:#F3E8FF;color:#6b21a8;">📁 Mes ordres de mission</button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-mode-menu-btn" style="margin-top:6px;background:#FFF1E6;color:#9a4a13;">🏠 Menu principal</button>
          </div>

          <!-- Écran formulaire — un seul véhicule -->
          <div id="tr4-sc-form" style="display:none">
            <div class="tr2-err" id="tr4-err"></div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Matricule véhicule <em>*</em>
                  <a href="#" id="tr4-mat-toggle" class="tr4-link">✏️ Saisie manuelle</a>
                </label>
                <select id="tr4-mat"></select>
                <input type="text" id="tr4-mat-manual" placeholder="Ex: 17-123456" style="display:none;margin-top:6px">
              </div>
              <div class="tr2-f">
                <label>Marque</label>
                <input type="text" id="tr4-marq" placeholder="Rempli automatiquement" readonly
                  style="background:#f1f5f9;color:#374151;cursor:default;">
              </div>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Nom du chauffeur <em>*</em>
                  <a href="#" id="tr4-nom-toggle" class="tr4-link">✏️ Saisie manuelle</a>
                </label>
                <select id="tr4-nom-sel"></select>
                <input type="text" id="tr4-nom" autocomplete="off" placeholder="Saisir le nom du chauffeur" style="display:none;margin-top:6px">
              </div>
              <div class="tr2-f">
                <label>N° Carte d'Identité Nationale</label>
                <input type="text" id="tr4-cin" placeholder="Ex: 04123456">
              </div>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Rang ou Catégorie</label>
                <input type="text" id="tr4-rang" placeholder="Ex: Technicien Principal">
              </div>
              <div class="tr2-f">
                <label>Rang fonctionnel / Fonction</label>
                <input type="text" id="tr4-fonction" placeholder="Ex: Chef d'équipe">
              </div>
            </div>
            <div class="tr2-f">
              <label>Motif / Objet de la mission <em>*</em></label>
              <select id="tr4-motif-preset" class="tr4-motif-preset"></select>
              <textarea id="tr4-motif" placeholder="Ex: Réunion, dépannage, livraison…"></textarea>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Lieu de départ <em>*</em></label>
                <input type="text" id="tr4-depart" placeholder="Ex: Sfax">
              </div>
              <div class="tr2-f">
                <label>Lieu de destination <em>*</em></label>
                <input type="text" id="tr4-destination" placeholder="Ex: Tunis">
              </div>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Valable à partir du
                  <a href="#" id="tr4-date-toggle" class="tr4-link">✏️ Saisie manuelle</a>
                </label>
                <input type="text" id="tr4-validite-debut" readonly style="background:#f1f5f9;color:#374151;cursor:default;">
                <input type="date" id="tr4-validite-debut-manual" style="display:none;margin-top:6px">
              </div>
              <div class="tr2-f">
                <label>Valable jusqu'au <em>*</em></label>
                <input type="date" id="tr4-validite-fin">
              </div>
            </div>
            <div class="tr2-f">
              <label>Accompagnateurs (facultatif — 4 maximum)</label>
              <div id="tr4-accomp-wrap"></div>
              <button type="button" class="tr2-btn tr2-btn-sec" id="tr4-accomp-add" style="margin-top:2px">➕ Ajouter un accompagnateur</button>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Charge / Chargement (facultatif)</label>
                <input type="text" id="tr4-charge" placeholder="Ex: Matériel réseau">
              </div>
              <div class="tr2-f" style="display:flex;align-items:flex-end;padding-bottom:11px">
                <label style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:13px;font-weight:600;color:#374151;margin:0">
                  <input type="checkbox" id="tr4-hors-heures" style="width:17px;height:17px;margin:0">
                  Autoriser hors heures de travail / dimanches / jours fériés
                </label>
              </div>
            </div>
            <button class="tr2-btn tr2-btn-primary" id="tr4-submit-btn">📨 Générer l'ordre de mission</button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-back-mode-btn" style="margin-top:6px">◀️ Autre méthode</button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-menu-btn" style="margin-top:6px;background:#FFF1E6;color:#9a4a13;">🏠 Menu principal</button>
          </div>

          <!-- Écran formulaire — toute l'équipe -->
          <div id="tr4-sc-team" style="display:none">
            <div class="tr2-err" id="tr4-team-err"></div>
            <p style="font-size:12.5px;color:#64748b;margin:0 0 8px">Décochez les véhicules à exclure. Le nom du chauffeur est repris automatiquement depuis la fiche du véhicule.</p>
            <div id="tr4-team-list" class="tr4-team-list"></div>
            <div class="tr2-f" style="margin-top:12px">
              <label>Motif / Objet de la mission <em>*</em></label>
              <select id="tr4-team-motif-preset" class="tr4-motif-preset"></select>
              <textarea id="tr4-team-motif" placeholder="Ex: Tournée d'entretien réseau…"></textarea>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Lieu de départ <em>*</em></label>
                <input type="text" id="tr4-team-depart" placeholder="Ex: Sfax">
              </div>
              <div class="tr2-f">
                <label>Lieu de destination <em>*</em></label>
                <input type="text" id="tr4-team-destination" placeholder="Ex: Régional">
              </div>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Valable à partir du
                  <a href="#" id="tr4-team-date-toggle" class="tr4-link">✏️ Saisie manuelle</a>
                </label>
                <input type="text" id="tr4-team-validite-debut" readonly style="background:#f1f5f9;color:#374151;cursor:default;">
                <input type="date" id="tr4-team-validite-debut-manual" style="display:none;margin-top:6px">
              </div>
              <div class="tr2-f">
                <label>Valable jusqu'au <em>*</em></label>
                <input type="date" id="tr4-team-validite-fin">
              </div>
            </div>
            <div class="tr2-row">
              <div class="tr2-f">
                <label>Charge / Chargement (facultatif)</label>
                <input type="text" id="tr4-team-charge" placeholder="Ex: Matériel réseau">
              </div>
              <div class="tr2-f" style="display:flex;align-items:flex-end;padding-bottom:11px">
                <label style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:13px;font-weight:600;color:#374151;margin:0">
                  <input type="checkbox" id="tr4-team-hors-heures" style="width:17px;height:17px;margin:0">
                  Autoriser hors heures / dimanches / fêtes
                </label>
              </div>
            </div>
            <button class="tr2-btn tr2-btn-primary" id="tr4-team-submit-btn" style="background:linear-gradient(135deg,#0EA5E9,#0369a1)">🚀 Générer pour l'équipe sélectionnée</button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-team-back-btn" style="margin-top:6px">◀️ Autre méthode</button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-team-menu-btn" style="margin-top:6px;background:#FFF1E6;color:#9a4a13;">🏠 Menu principal</button>
          </div>

          <!-- Écran succès — un seul véhicule -->
          <div id="tr4-sc-ok" style="display:none">
            <div class="tr2-ok">
              <div class="ic">✅</div>
              <h3>Ordre de mission généré !</h3>
              <div class="tr2-num" id="tr4-num-ok"></div>
              <p style="color:#15803d;font-weight:700">Validé — prêt à imprimer</p>
              <p>Téléchargez le document ci-dessous. Aucune validation supplémentaire n'est requise.</p>
              <button class="tr2-btn tr2-btn-primary" id="tr4-download-btn" style="background:linear-gradient(135deg,#7C3AED,#5b21b6)">⬇️ Télécharger (Excel)</button>
              <button class="tr2-btn tr2-btn-sec" id="tr4-print-btn" style="margin-top:6px">🖨️ Imprimer</button>
              <button class="tr2-btn tr2-btn-sec" id="tr4-new-btn" style="margin-top:6px">➕ Nouvel ordre de mission</button>
              <button class="tr2-btn tr2-btn-sec" id="tr4-ok-menu-btn" style="margin-top:6px;background:#FFF1E6;color:#9a4a13;">🏠 Menu principal</button>
            </div>
          </div>

          <!-- Écran succès — lot équipe -->
          <div id="tr4-sc-batch-ok" style="display:none">
            <div class="tr2-ok" style="margin-bottom:6px">
              <div class="ic">✅</div>
              <h3>Ordres de mission générés !</h3>
              <p id="tr4-batch-count" style="color:#15803d;font-weight:700"></p>
            </div>
            <div id="tr4-batch-list"></div>
            <button class="tr2-btn tr2-btn-primary" id="tr4-batch-dl-all-btn" style="background:linear-gradient(135deg,#0EA5E9,#0369a1)">⬇️ Télécharger tout</button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-batch-print-btn" style="margin-top:6px">🖨️ Imprimer tout</button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-batch-new-btn" style="margin-top:6px">➕ Nouveau lot</button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-batch-menu-btn" style="margin-top:6px;background:#FFF1E6;color:#9a4a13;">🏠 Menu principal</button>
          </div>

          <!-- Écran historique -->
          <div id="tr4-sc-hist" style="display:none">
            <div id="tr4-hist-list"></div>
            <button class="tr2-btn tr2-btn-sec" id="tr4-hist-back-btn" style="margin-top:10px">◀️ Autre méthode</button>
            <button class="tr2-btn tr2-btn-sec" id="tr4-hist-menu-btn" style="margin-top:6px;background:#FFF1E6;color:#9a4a13;">🏠 Menu principal</button>
          </div>

        </div>
      </div>`;
    document.body.appendChild(el);

    // BLOC ADDITIF — Initialiser les listes déroulantes de motifs prédéfinis
    initMotifPreset('tr4-motif-preset', 'tr4-motif');
    initMotifPreset('tr4-team-motif-preset', 'tr4-team-motif');
    // FIN BLOC ADDITIF

    // ── CSS spécifique (réutilise .tr2-btn / .tr2-f / .tr2-err / .tr2-hd / .tr2-bd déjà définis) ──
    var css = document.createElement('style');
    css.textContent = `
      #tr4-overlay { display:none; position:fixed; inset:0; z-index:9160;
        background:rgba(0,0,0,0.55); backdrop-filter:blur(4px);
        align-items:center; justify-content:center; }
      #tr4-overlay.open { display:flex; }
      #tr4-modal { background:#fff; border-radius:20px; width:min(600px,95vw);
        max-height:93vh; overflow-y:auto;
        box-shadow:0 24px 64px rgba(0,0,0,0.22);
        animation:tr2Up .28s cubic-bezier(.22,1,.36,1); }
      .tr4-mode-btn { display:flex; align-items:center; gap:14px; width:100%; box-sizing:border-box;
        padding:16px 18px; border:none; border-radius:14px; cursor:pointer; margin-bottom:12px;
        background:linear-gradient(135deg,#7C3AED,#5b21b6); color:#fff; text-align:right; }
      .tr4-mode-btn .ic { font-size:28px; flex:0 0 auto; }
      .tr4-mode-btn .tx { display:flex; flex-direction:column; gap:3px; text-align:left; }
      .tr4-mode-btn .tx b { font-size:15px; }
      .tr4-mode-btn .tx small { font-size:11.5px; opacity:.85; font-weight:400; }
      .tr4-link { font-size:11px; font-weight:700; color:#7C3AED; text-decoration:underline;
        margin-left:8px; cursor:pointer; text-transform:none; letter-spacing:0; }
      .tr4-link:hover { color:#5b21b6; }
      .tr4-team-list { max-height:260px; overflow-y:auto; border:1.5px solid #e2e8f0; border-radius:12px; padding:6px; }
      .tr4-team-row { display:grid; grid-template-columns:auto 1fr 1fr 1.2fr; align-items:center; gap:10px;
        padding:8px 10px; border-bottom:1px solid #f1f5f9; cursor:pointer; font-size:12.5px; }
      .tr4-team-row:last-child { border-bottom:none; }
      .tr4-team-row input[type=checkbox] { width:17px; height:17px; }
      .tr4-team-mat { font-weight:700; color:#1e293b; }
      .tr4-team-marq { color:#64748b; }
      .tr4-team-chauffeur { color:#5b21b6; font-weight:600; text-align:left; }
      .tr4-motif-preset { width:100%; box-sizing:border-box; padding:9px 12px; margin-bottom:8px;
        border:1.5px solid #e2e8f0; border-radius:9px; font-size:13.5px; font-family:inherit;
        color:#374151; background:#fff; direction:rtl; text-align:right; }
      .tr4-motif-preset:focus { border-color:#7C3AED; outline:none; }
      @media(max-width:460px){ .tr4-team-row{grid-template-columns:auto 1fr; row-gap:2px;}
        .tr4-team-marq, .tr4-team-chauffeur { grid-column:2; } }
      .tr4-accomp-row { display:grid; grid-template-columns:1fr 1fr auto; gap:8px; margin-bottom:8px; align-items:center; }
      @media(max-width:460px){ .tr4-accomp-row{grid-template-columns:1fr;} }
      .tr4-accomp-row input { width:100%; box-sizing:border-box; padding:9px 12px;
        border:1.5px solid #e2e8f0; border-radius:9px; font-size:13.5px; font-family:inherit; outline:none; }
      .tr4-accomp-row input:focus { border-color:#7C3AED; }
      .tr4-accomp-del { background:#FEE2E2; color:#991b1b; border:none; border-radius:8px;
        padding:9px 11px; font-size:12px; font-weight:700; cursor:pointer; white-space:nowrap; }
      .tr4-accomp-del:hover { background:#FECACA; }
      #tr4-hist-list .tr4-card, #tr4-batch-list .tr4-card { background:#fff; border:1.5px solid #e2e8f0; border-radius:12px;
        margin-bottom:12px; overflow:hidden; }
      #tr4-hist-list .tr4-card-hd, #tr4-batch-list .tr4-card-hd { display:flex; align-items:center; justify-content:space-between;
        padding:11px 15px; background:#F5F3FF; border-bottom:1px solid #ede9fe; gap:8px; flex-wrap:wrap; }
      #tr4-hist-list .tr4-card-num, #tr4-batch-list .tr4-card-num { font-weight:800; color:#5b21b6; font-size:13.5px; }
      #tr4-hist-list .tr4-card-date { font-size:11.5px; color:#64748b; }
      #tr4-hist-list .tr4-card-badge { font-size:10.5px; font-weight:800; color:#15803d; background:#DCFCE7;
        padding:2px 8px; border-radius:99px; }
      #tr4-hist-list .tr4-card-bd, #tr4-batch-list .tr4-card-bd { padding:12px 15px; font-size:13px; color:#1e293b; }
      #tr4-hist-list .tr4-card-row, #tr4-batch-list .tr4-card-row { display:flex; justify-content:space-between; gap:10px; padding:3px 0; }
      #tr4-hist-list .tr4-card-row .l, #tr4-batch-list .tr4-card-row .l { color:#64748b; font-weight:600; }
      #tr4-hist-list .tr4-card-actions, #tr4-batch-list .tr4-card-actions { display:flex; gap:8px; padding:0 15px 13px; }
      #tr4-hist-list .tr4-card-actions button, #tr4-batch-list .tr4-card-actions button { flex:1; padding:8px; border:none; border-radius:8px;
        font-size:12.5px; font-weight:700; cursor:pointer; }
      #tr4-hist-list .tr4-dl-btn, #tr4-batch-list .tr4-dl-btn { background:#EDE9FE; color:#5b21b6; }
      #tr4-hist-list .tr4-dl-btn:hover, #tr4-batch-list .tr4-dl-btn:hover { background:#DDD6FE; }
      #tr4-hist-list .tr4-pr-btn, #tr4-batch-list .tr4-pr-btn { background:#E0F2FE; color:#0369a1; }
      #tr4-hist-list .tr4-pr-btn:hover, #tr4-batch-list .tr4-pr-btn:hover { background:#BAE6FD; }
      #tr4-hist-list .tr4-del-btn { background:#FEE2E2; color:#991b1b; }
      #tr4-hist-list .tr4-del-btn:hover { background:#FECACA; }
      #tr4-hist-empty { text-align:center; padding:30px 10px; color:#94a3b8; font-size:13.5px; }
    `;
    document.head.appendChild(css);

    function trScreen4(n) {
      var map = {
        mode: 'tr4-sc-mode', form: 'tr4-sc-form', team: 'tr4-sc-team',
        ok: 'tr4-sc-ok', 'batch-ok': 'tr4-sc-batch-ok', hist: 'tr4-sc-hist'
      };
      Object.keys(map).forEach(function (key) {
        var scEl = document.getElementById(map[key]);
        if (scEl) scEl.style.display = (key === n) ? '' : 'none';
      });
    }

    function backToMainMenu() {
      closeOM();
      var sess = getSess();
      if (sess && sess.nom && typeof window.openTravauxModal === 'function') {
        window.openTravauxModal();
        if (typeof window._tr2Screen === 'function') window._tr2Screen('hub');
      }
    }

    // ── Dates utilitaires (calcul en heure locale pour éviter tout décalage UTC) ──
    function pad2(n) { return String(n).padStart(2, '0'); }
    function todayISO() {
      var d = new Date();
      return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }
    function lastDayOfMonthISO() {
      var d = new Date();
      var end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      return end.getFullYear() + '-' + pad2(end.getMonth() + 1) + '-' + pad2(end.getDate());
    }

    // ── Restreindre le champ matricule aux véhicules autorisés par ce mot de passe ──
    function updateOMMatriculeField(nom) {
      var selEl = document.getElementById('tr4-mat');
      if (!selEl) return;
      var vehicles = getOMVehiclesForUser(nom);
      if (!vehicles || !vehicles.length) {
        selEl.innerHTML = '<option value="">— Aucun véhicule associé —</option>';
        return;
      }
      selEl.innerHTML = '<option value="">— Sélectionnez un véhicule —</option>' +
        vehicles.map(function (v) {
          var marq = getMarqueFromMat(v);
          var label = v + (marq ? '  —  ' + marq : '');
          return '<option value="' + v + '">' + label + '</option>';
        }).join('');
    }
    // Applique la marque + suggère le chauffeur pour un matricule donné (select OU saisie manuelle)
    function applyMatriculeSuggestion(mat) {
      var marqEl = document.getElementById('tr4-marq');
      var nomEl = document.getElementById('tr4-nom');
      if (marqEl) marqEl.value = mat ? (getMarqueFromMat(mat) || '') : '';
      if (nomEl) {
        var sess = getSess();
        var chauffeur = mat ? getChauffeurForVehicle(mat) : '';
        nomEl.value = chauffeur || (mat && sess ? sess.nom : '');
        nomEl.placeholder = 'Choisissez un nom dans la liste (modifiable)';
      }
      // BLOC ADDITIF — CIN / Rang (Grade) automatiques depuis la fiche du parc (fallback : dernier ordre)
      syncNomSelect();
      var finalNom = nomEl ? nomEl.value : '';
      if (finalNom) autofillCinGrade(mat, finalNom, true);
      var fctElM = document.getElementById('tr4-fonction');
      if (fctElM && finalNom) { var fctM = getFonctionByName(finalNom); if (fctM) fctElM.value = fctM; }
      // FIN BLOC ADDITIF
    }
    document.getElementById('tr4-mat').addEventListener('change', function () {
      applyMatriculeSuggestion(this.value);
    });

    // BLOC ADDITIF — Liste déroulante des chauffeurs + CIN / Rang automatiques selon le nom choisi
    var _tr4NomManual = false;
    function populateNomList() {
      var sel = document.getElementById('tr4-nom-sel');
      if (!sel) return;
      var cur = document.getElementById('tr4-nom').value.trim();
      var names = getAllDriverNames();
      if (cur && names.indexOf(cur) === -1) names.unshift(cur);
      sel.innerHTML = '<option value="">— Sélectionnez un chauffeur —</option>' +
        names.map(function (n) {
          var e = String(n).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
          return '<option value="' + e + '">' + e + '</option>';
        }).join('');
      sel.value = cur;
    }
    // Aligne la liste déroulante sur la valeur du champ nom (ex. chauffeur habituel d'un véhicule)
    function syncNomSelect() {
      var sel = document.getElementById('tr4-nom-sel');
      var cur = document.getElementById('tr4-nom').value.trim();
      if (!sel) return;
      if (cur) {
        var has = Array.prototype.some.call(sel.options, function (o) { return o.value === cur; });
        if (!has) { var o = document.createElement('option'); o.value = cur; o.textContent = cur; sel.appendChild(o); }
      }
      sel.value = cur;
    }
    function applyNomSelection() {
      var nomEl = document.getElementById('tr4-nom');
      var cinEl = document.getElementById('tr4-cin');
      var rangEl = document.getElementById('tr4-rang');
      var fctEl = document.getElementById('tr4-fonction');
      var nom = nomEl.value.trim();
      cinEl.value = ''; rangEl.value = ''; fctEl.value = '';
      if (!nom) return;
      var info = getCinGradeByName(nom);
      if (info && info.cin) cinEl.value = info.cin;
      if (info && info.grade) rangEl.value = info.grade;
      if (!cinEl.value || !rangEl.value) prefillFromLastOM(nom, false);
      var d = getData();
      var fctAuto = getFonctionByName(nom);
      if (fctAuto) fctEl.value = fctAuto;
      var mine = (!fctAuto && d) ? (d.ordresDeMission || []).filter(function (o) { return o.nom === nom && o.fonction; }) : [];
      if (mine.length) {
        mine.sort(function (a, b) { return (b.dateCreation || '').localeCompare(a.dateCreation || ''); });
        fctEl.value = mine[0].fonction;
      }
    }
    document.getElementById('tr4-nom-sel').addEventListener('change', function () {
      document.getElementById('tr4-nom').value = this.value;
      applyNomSelection();
    });
    document.getElementById('tr4-nom').addEventListener('change', function () { applyNomSelection(); });
    document.getElementById('tr4-nom-toggle').addEventListener('click', function (e) {
      e.preventDefault();
      _tr4NomManual = !_tr4NomManual;
      var selEl = document.getElementById('tr4-nom-sel');
      var inEl = document.getElementById('tr4-nom');
      selEl.style.display = _tr4NomManual ? 'none' : '';
      inEl.style.display = _tr4NomManual ? '' : 'none';
      this.textContent = _tr4NomManual ? '📋 Choisir dans la liste' : '✏️ Saisie manuelle';
      if (_tr4NomManual) { inEl.focus(); } else { syncNomSelect(); }
    });
    // FIN BLOC ADDITIF

    // BLOC ADDITIF — Saisie manuelle du matricule (véhicule non listé / remplacement)
    var _tr4MatManual = false;
    document.getElementById('tr4-mat-toggle').addEventListener('click', function (e) {
      e.preventDefault();
      _tr4MatManual = !_tr4MatManual;
      var selEl = document.getElementById('tr4-mat');
      var manEl = document.getElementById('tr4-mat-manual');
      selEl.style.display = _tr4MatManual ? 'none' : '';
      manEl.style.display = _tr4MatManual ? '' : 'none';
      this.textContent = _tr4MatManual ? '📋 Choisir dans la liste' : '✏️ Saisie manuelle';
      if (_tr4MatManual) {
        manEl.value = '';
        manEl.focus();
        applyMatriculeSuggestion('');
      } else {
        applyMatriculeSuggestion(selEl.value);
      }
    });
    document.getElementById('tr4-mat-manual').addEventListener('input', function () {
      applyMatriculeSuggestion(this.value.trim());
    });
    // Retourne le matricule actif, que le champ soit en mode liste ou saisie manuelle
    function getSelectedMatricule() {
      return _tr4MatManual
        ? document.getElementById('tr4-mat-manual').value.trim()
        : document.getElementById('tr4-mat').value;
    }
    // FIN BLOC ADDITIF

    // BLOC ADDITIF — Saisie manuelle de la date de l'ordre de mission (formulaire véhicule + équipe)
    // Par défaut : date du jour (automatique). En saisie manuelle : date choisie par l'utilisateur.
    var _tr4DateManual = false;
    var _tr4TeamDateManual = false;
    function bindOMDateToggle(toggleId, autoId, manualId, getFlag, setFlag) {
      document.getElementById(toggleId).addEventListener('click', function (e) {
        e.preventDefault();
        var manual = !getFlag();
        setFlag(manual);
        var autoEl = document.getElementById(autoId);
        var manEl = document.getElementById(manualId);
        autoEl.style.display = manual ? 'none' : '';
        manEl.style.display = manual ? '' : 'none';
        this.textContent = manual ? '📅 Date du jour' : '✏️ Saisie manuelle';
        manEl.classList.remove('err');
        if (manual) { manEl.value = todayISO(); manEl.focus(); } else { manEl.value = ''; }
      });
    }
    bindOMDateToggle('tr4-date-toggle', 'tr4-validite-debut', 'tr4-validite-debut-manual',
      function () { return _tr4DateManual; }, function (v) { _tr4DateManual = v; });
    bindOMDateToggle('tr4-team-date-toggle', 'tr4-team-validite-debut', 'tr4-team-validite-debut-manual',
      function () { return _tr4TeamDateManual; }, function (v) { _tr4TeamDateManual = v; });
    // Date de l'ordre de mission retenue (ISO) : manuelle si saisie, sinon date du jour
    function getOMDateISO() {
      if (_tr4DateManual) {
        var v = document.getElementById('tr4-validite-debut-manual').value;
        if (v) return v;
      }
      return todayISO();
    }
    function getTeamOMDateISO() {
      if (_tr4TeamDateManual) {
        var v = document.getElementById('tr4-team-validite-debut-manual').value;
        if (v) return v;
      }
      return todayISO();
    }
    // FIN BLOC ADDITIF

    // ── Lignes accompagnateurs dynamiques (4 max) ──
    var MAX_ACCOMP = 4;
    function addAccompRow(nomVal, cinVal) {
      var wrap = document.getElementById('tr4-accomp-wrap');
      if (wrap.children.length >= MAX_ACCOMP) return;
      var row = document.createElement('div');
      row.className = 'tr4-accomp-row';
      row.innerHTML =
        '<input type="text" class="tr4-accomp-nom" placeholder="Nom accompagnateur" value="' + (nomVal ? String(nomVal).replace(/"/g, '&quot;') : '') + '">' +
        '<input type="text" class="tr4-accomp-cin" placeholder="N° CIN" value="' + (cinVal ? String(cinVal).replace(/"/g, '&quot;') : '') + '">' +
        '<button type="button" class="tr4-accomp-del" title="Retirer">🗑️</button>';
      row.querySelector('.tr4-accomp-del').addEventListener('click', function () { row.remove(); });
      wrap.appendChild(row);
    }
    document.getElementById('tr4-accomp-add').addEventListener('click', function () { addAccompRow(); });

    function resetAccompRows() {
      document.getElementById('tr4-accomp-wrap').innerHTML = '';
    }

    function getAccompagnateurs() {
      var rows = document.querySelectorAll('#tr4-accomp-wrap .tr4-accomp-row');
      var list = [];
      rows.forEach(function (r) {
        var nom = r.querySelector('.tr4-accomp-nom').value.trim();
        var cin = r.querySelector('.tr4-accomp-cin').value.trim();
        if (nom) list.push({ nom: nom, cin: cin });
      });
      return list;
    }

    // ── Pré-remplir CIN / Rang / Fonction depuis le dernier ordre de mission de ce chauffeur ──
    function prefillFromLastOM(nom, force) {
      var data = getData();
      if (!data) return;
      var mine = (data.ordresDeMission || []).filter(function (o) { return o.nom === nom; });
      if (!mine.length) return;
      mine.sort(function (a, b) { return (b.dateCreation || '').localeCompare(a.dateCreation || ''); });
      var last = mine[0];
      var cinEl = document.getElementById('tr4-cin');
      var rangEl = document.getElementById('tr4-rang');
      var fctEl = document.getElementById('tr4-fonction');
      if (cinEl && (force || !cinEl.value) && last.cin) cinEl.value = last.cin;
      if (rangEl && (force || !rangEl.value) && last.rang) rangEl.value = last.rang;
      if (fctEl && (force || !fctEl.value) && last.fonction) fctEl.value = last.fonction;
    }

    function resetForm(nom) {
      ['tr4-motif', 'tr4-depart', 'tr4-destination', 'tr4-charge', 'tr4-cin', 'tr4-rang', 'tr4-fonction'].forEach(function (id) {
        var e = document.getElementById(id);
        if (e) e.value = '';
      });
      document.getElementById('tr4-hors-heures').checked = false;
      document.getElementById('tr4-marq').value = '';
      document.getElementById('tr4-nom').value = '';
      document.getElementById('tr4-nom').placeholder = 'Choisissez un nom dans la liste (modifiable)';
      document.getElementById('tr4-validite-debut').value = fmtDateFr(todayISO());
      document.getElementById('tr4-validite-fin').value = lastDayOfMonthISO();
      resetAccompRows();
      updateOMMatriculeField(nom);
      _tr4NomManual = false;
      document.getElementById('tr4-nom-sel').style.display = '';
      document.getElementById('tr4-nom').style.display = 'none';
      document.getElementById('tr4-nom-toggle').textContent = '✏️ Saisie manuelle';
      populateNomList(); // BLOC ADDITIF — liste des noms
      // BLOC ADDITIF — Revenir au mode liste (désactive la saisie manuelle) à chaque réinitialisation
      _tr4MatManual = false;
      document.getElementById('tr4-mat').style.display = '';
      document.getElementById('tr4-mat-manual').style.display = 'none';
      document.getElementById('tr4-mat-manual').value = '';
      document.getElementById('tr4-mat-toggle').textContent = '✏️ Saisie manuelle';
      // FIN BLOC ADDITIF
      // BLOC ADDITIF — Date de l'ordre de mission : retour au mode automatique à chaque réinitialisation
      _tr4DateManual = false;
      document.getElementById('tr4-validite-debut').style.display = '';
      document.getElementById('tr4-validite-debut-manual').style.display = 'none';
      document.getElementById('tr4-validite-debut-manual').value = '';
      document.getElementById('tr4-date-toggle').textContent = '✏️ Saisie manuelle';
      // FIN BLOC ADDITIF
      document.getElementById('tr4-err').classList.remove('show');
    }

    // ── Écran "Toute l'équipe" ──
    function renderTeamVehicleList(nom) {
      var listEl = document.getElementById('tr4-team-list');
      var vehicles = getOMVehiclesForUser(nom) || [];
      if (!vehicles.length) {
        listEl.innerHTML = '<div id="tr4-hist-empty">Aucun véhicule associé à ce mot de passe.</div>';
        return;
      }
      listEl.innerHTML = vehicles.map(function (v) {
        var marq = getMarqueFromMat(v) || '—';
        var chauffeur = getChauffeurForVehicle(v) || nom;
        return '' +
          '<label class="tr4-team-row">' +
          '<input type="checkbox" class="tr4-team-chk" value="' + v + '"' + (OM_TOUT_PARC.indexOf(nom) === -1 ? ' checked' : '') + '>' +
          '<span class="tr4-team-mat">' + v + '</span>' +
          '<span class="tr4-team-marq">' + marq + '</span>' +
          '<span class="tr4-team-chauffeur">' + chauffeur + '</span>' +
          '</label>';
      }).join('');
    }

    function resetTeamForm(nom) {
      ['tr4-team-motif', 'tr4-team-depart', 'tr4-team-destination', 'tr4-team-charge'].forEach(function (id) {
        var e = document.getElementById(id);
        if (e) e.value = '';
      });
      document.getElementById('tr4-team-hors-heures').checked = false;
      document.getElementById('tr4-team-validite-debut').value = fmtDateFr(todayISO());
      document.getElementById('tr4-team-validite-fin').value = lastDayOfMonthISO();
      // BLOC ADDITIF — Date de l'ordre de mission : retour au mode automatique à chaque réinitialisation
      _tr4TeamDateManual = false;
      document.getElementById('tr4-team-validite-debut').style.display = '';
      document.getElementById('tr4-team-validite-debut-manual').style.display = 'none';
      document.getElementById('tr4-team-validite-debut-manual').value = '';
      document.getElementById('tr4-team-date-toggle').textContent = '✏️ Saisie manuelle';
      // FIN BLOC ADDITIF
      document.getElementById('tr4-team-err').classList.remove('show');
    }

    // ── Rendu de l'historique (tous les ordres établis via ce mot de passe) ──
    function renderOMHistory(nom) {
      var data = getData();
      var listEl = document.getElementById('tr4-hist-list');
      var vehicles = getOMVehiclesForUser(nom) || [];
      var mine = data ? (data.ordresDeMission || []).filter(function (o) {
        return o.nom === nom || o.creePar === nom || (o.matricule && vehicles.indexOf(o.matricule) !== -1);
      }) : [];
      mine.sort(function (a, b) { return (b.dateCreation || '').localeCompare(a.dateCreation || ''); });
      if (!mine.length) {
        listEl.innerHTML = '<div id="tr4-hist-empty">📋 Aucun ordre de mission enregistré pour l\u2019instant.</div>';
        return;
      }
      listEl.innerHTML = mine.map(function (o) {
        var debut = o.dateValiditeDebut || o.dateDepart;
        var fin = o.dateValiditeFin || o.dateRetour;
        var periode = debut ? (fmtDateFr(debut) + (fin && fin !== debut ? ' → ' + fmtDateFr(fin) : '')) : '—';
        return '' +
          '<div class="tr4-card">' +
          '<div class="tr4-card-hd"><span class="tr4-card-num">' + o.numero + '</span><span class="tr4-card-badge">✅ Validé</span></div>' +
          '<div class="tr4-card-bd">' +
          '<div class="tr4-card-row"><span class="l">Chauffeur</span><span>' + (o.nom || '—') + '</span></div>' +
          '<div class="tr4-card-row"><span class="l">Véhicule</span><span>' + (o.matricule || '—') + (o.marque ? ' — ' + o.marque : '') + '</span></div>' +
          '<div class="tr4-card-row"><span class="l">Validité</span><span>' + periode + '</span></div>' +
          '<div class="tr4-card-row"><span class="l">Motif</span><span>' + (o.motif ? (o.motif.length > 40 ? o.motif.slice(0, 40) + '…' : o.motif) : '—') + '</span></div>' +
          '</div>' +
          '<div class="tr4-card-actions">' +
          '<button class="tr4-dl-btn" data-id="' + o.id + '">⬇️ Télécharger</button>' +
          '<button class="tr4-mod-btn" data-id="' + o.id + '">✏️ Modifier</button>' +
          '<button class="tr4-pr-btn" data-id="' + o.id + '">🖨️ Imprimer</button>' +
          '<button class="tr4-del-btn" data-id="' + o.id + '">🗑️ Supprimer</button>' +
          '</div>' +
          '</div>';
      }).join('');

      listEl.querySelectorAll('.tr4-dl-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var d = getData();
          var o = (d.ordresDeMission || []).find(function (x) { return x.id === btn.getAttribute('data-id'); });
          if (o) downloadOrdreMission(o);
        });
      });
      // BLOC ADDITIF — Imprimer depuis l'historique
      listEl.querySelectorAll('.tr4-pr-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var d = getData();
          var o = (d.ordresDeMission || []).find(function (x) { return x.id === btn.getAttribute('data-id'); });
          if (o) printOrdres([o]);
        });
      });
      // FIN BLOC ADDITIF
      // BLOC ADDITIF — Modifier les informations avant impression, depuis l'historique
      listEl.querySelectorAll('.tr4-mod-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var d = getData();
          var o = (d.ordresDeMission || []).find(function (x) { return x.id === btn.getAttribute('data-id'); });
          if (o) openOmEditModal(o, function (edited) { printOrdres([edited]); });
        });
      });
      // FIN BLOC ADDITIF
      listEl.querySelectorAll('.tr4-del-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!confirm('Supprimer cet ordre de mission ?')) return;
          var d = getData();
          var idx = (d.ordresDeMission || []).findIndex(function (x) { return x.id === btn.getAttribute('data-id'); });
          if (idx !== -1) {
            d.ordresDeMission.splice(idx, 1);
            saveData();
            var sess = getSess();
            if (sess && sess.nom) renderOMHistory(sess.nom);
          }
        });
      });
    }

    // ── Rendu de l'écran succès "lot équipe" ──
    var _tr4LastBatch = [];
    function renderBatchSuccess(list) {
      var el = document.getElementById('tr4-batch-list');
      el.innerHTML = list.map(function (o) {
        return '' +
          '<div class="tr4-card">' +
          '<div class="tr4-card-hd"><span class="tr4-card-num">' + o.numero + '</span><span class="tr4-card-badge">✅ Validé</span></div>' +
          '<div class="tr4-card-bd">' +
          '<div class="tr4-card-row"><span class="l">Chauffeur</span><span>' + o.nom + '</span></div>' +
          '<div class="tr4-card-row"><span class="l">Véhicule</span><span>' + o.matricule + (o.marque ? ' — ' + o.marque : '') + '</span></div>' +
          '</div>' +
          '<div class="tr4-card-actions">' +
          '<button class="tr4-dl-btn" data-id="' + o.id + '">⬇️ Télécharger</button>' +
          '<button class="tr4-mod-btn" data-id="' + o.id + '">✏️ Modifier</button>' +
          '<button class="tr4-pr-btn" data-id="' + o.id + '">🖨️ Imprimer</button>' +
          '</div>' +
          '</div>';
      }).join('');
      el.querySelectorAll('.tr4-dl-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var o = list.find(function (x) { return x.id === btn.getAttribute('data-id'); });
          if (o) downloadOrdreMission(o);
        });
      });
      // BLOC ADDITIF — Imprimer depuis le lot
      el.querySelectorAll('.tr4-pr-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var o = list.find(function (x) { return x.id === btn.getAttribute('data-id'); });
          if (o) printOrdres([o]);
        });
      });
      // FIN BLOC ADDITIF
      // BLOC ADDITIF — Modifier les informations avant impression, depuis le lot
      el.querySelectorAll('.tr4-mod-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var o = list.find(function (x) { return x.id === btn.getAttribute('data-id'); });
          if (o) openOmEditModal(o, function (edited) { printOrdres([edited]); });
        });
      });
      // FIN BLOC ADDITIF
      var countEl = document.getElementById('tr4-batch-count');
      if (countEl) countEl.textContent = list.length + ' ordre' + (list.length > 1 ? 's' : '') + ' de mission généré' + (list.length > 1 ? 's' : '') + ', validés et prêts à imprimer.';
    }

    // ── Ouverture / fermeture ──
    window.openOrdreMissionModal = function (nom) {
      document.getElementById('tr4-user').textContent = '👤 ' + nom;
      trScreen4('mode');
      document.getElementById('tr4-overlay').classList.add('open');
    };

    function closeOM() {
      document.getElementById('tr4-overlay').classList.remove('open');
    }
    document.getElementById('tr4-close').addEventListener('click', closeOM);
    document.getElementById('tr4-overlay').addEventListener('click', function (e) {
      if (e.target.id === 'tr4-overlay') closeOM();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.getElementById('tr4-overlay').classList.contains('open')) closeOM();
    });

    // ── Navigation ──
    document.getElementById('tr4-mode-menu-btn').addEventListener('click', backToMainMenu);
    document.getElementById('tr4-menu-btn').addEventListener('click', backToMainMenu);
    document.getElementById('tr4-ok-menu-btn').addEventListener('click', backToMainMenu);
    document.getElementById('tr4-hist-menu-btn').addEventListener('click', backToMainMenu);
    document.getElementById('tr4-team-menu-btn').addEventListener('click', backToMainMenu);
    document.getElementById('tr4-batch-menu-btn').addEventListener('click', backToMainMenu);

    document.getElementById('tr4-back-mode-btn').addEventListener('click', function () { trScreen4('mode'); });
    document.getElementById('tr4-team-back-btn').addEventListener('click', function () { trScreen4('mode'); });
    document.getElementById('tr4-hist-back-btn').addEventListener('click', function () { trScreen4('mode'); });

    document.getElementById('tr4-mode-single-btn').addEventListener('click', function () {
      var sess = getSess();
      if (sess && sess.nom) resetForm(sess.nom);
      trScreen4('form');
    });
    document.getElementById('tr4-mode-team-btn').addEventListener('click', function () {
      var sess = getSess();
      if (sess && sess.nom) { resetTeamForm(sess.nom); renderTeamVehicleList(sess.nom); }
      trScreen4('team');
    });
    document.getElementById('tr4-mode-hist-btn').addEventListener('click', function () {
      var sess = getSess();
      if (sess && sess.nom) { renderOMHistory(sess.nom); trScreen4('hist'); }
    });
    document.getElementById('tr4-new-btn').addEventListener('click', function () {
      var sess = getSess();
      if (sess && sess.nom) resetForm(sess.nom);
      trScreen4('form');
    });
    document.getElementById('tr4-batch-new-btn').addEventListener('click', function () {
      var sess = getSess();
      if (sess && sess.nom) { resetTeamForm(sess.nom); renderTeamVehicleList(sess.nom); }
      trScreen4('team');
    });

    var _tr4LastCreated = null;
    document.getElementById('tr4-download-btn').addEventListener('click', function () {
      if (_tr4LastCreated) downloadOrdreMission(_tr4LastCreated);
    });
    document.getElementById('tr4-batch-dl-all-btn').addEventListener('click', function () {
      (_tr4LastBatch || []).forEach(function (o, i) {
        setTimeout(function () { downloadOrdreMission(o); }, i * 500);
      });
    });
    // BLOC ADDITIF — Boutons Imprimer (1 ordre / lot complet)
    document.getElementById('tr4-print-btn').addEventListener('click', function () {
      if (_tr4LastCreated) printOrdres([_tr4LastCreated]);
    });
    document.getElementById('tr4-batch-print-btn').addEventListener('click', function () {
      printOrdres(_tr4LastBatch || []);
    });
    // FIN BLOC ADDITIF
    // BLOC ADDITIF — Bouton "Modifier avant impression" sur l'écran de succès (1 ordre)
    // Inséré dynamiquement à côté du bouton Imprimer existant : pas de dépendance à une
    // modification du HTML statique de la page.
    (function () {
      var printBtn = document.getElementById('tr4-print-btn');
      if (printBtn && !document.getElementById('tr4-print-edit-btn')) {
        var modBtn = document.createElement('button');
        modBtn.id = 'tr4-print-edit-btn';
        modBtn.type = 'button';
        modBtn.className = printBtn.className;
        modBtn.textContent = '✏️ Modifier avant impression';
        printBtn.insertAdjacentElement('afterend', modBtn);
        modBtn.addEventListener('click', function () {
          if (_tr4LastCreated) openOmEditModal(_tr4LastCreated, function (edited) { printOrdres([edited]); });
        });
      }
    })();
    // FIN BLOC ADDITIF

    // ── Soumission — un seul véhicule ──
    document.getElementById('tr4-submit-btn').addEventListener('click', function () {
      var errEl = document.getElementById('tr4-err');
      errEl.classList.remove('show');

      var sess = getSess();
      if (!sess || !sess.nom) return;

      var ids = ['tr4-motif', 'tr4-depart', 'tr4-destination', 'tr4-validite-fin'];
      var vals = {};
      var ok = true;
      ids.forEach(function (id) {
        var e = document.getElementById(id);
        var v = e.value.trim();
        if (!v) { e.classList.add('err'); ok = false; } else { e.classList.remove('err'); }
        vals[id] = v;
      });
      var matSelected = getSelectedMatricule();
      var matEl = _tr4MatManual ? document.getElementById('tr4-mat-manual') : document.getElementById('tr4-mat');
      if (!matSelected) { matEl.classList.add('err'); ok = false; } else { matEl.classList.remove('err'); }
      vals['tr4-mat'] = matSelected;
      var chauffeurNom = document.getElementById('tr4-nom').value.trim();
      if (!chauffeurNom) ok = false;
      if (!ok) {
        errEl.textContent = 'Tous les champs obligatoires (*) doivent être remplis.';
        errEl.classList.add('show');
        return;
      }

      // Sécurité : le véhicule doit être autorisé pour ce mot de passe
      // (ignoré en saisie manuelle — choix volontaire pour un véhicule de remplacement)
      var allowedVehicles = getOMVehiclesForUser(sess.nom);
      if (!_tr4MatManual && allowedVehicles && allowedVehicles.length > 0 && allowedVehicles.indexOf(vals['tr4-mat']) === -1) {
        errEl.textContent = '⛔ Véhicule non autorisé. Vous ne pouvez établir un ordre de mission que pour vos véhicules assignés, ou utilisez la saisie manuelle.';
        errEl.classList.add('show');
        return;
      }

      var todayIso = todayISO();
      if (vals['tr4-validite-fin'] < todayIso) {
        errEl.textContent = '❌ La date de fin de validité ne peut pas être antérieure à aujourd\u2019hui.';
        errEl.classList.add('show');
        return;
      }
      // BLOC ADDITIF — Date de l'ordre de mission (manuelle ou du jour)
      var omDateIso = getOMDateISO();
      if (_tr4DateManual) {
        var _dm = document.getElementById('tr4-validite-debut-manual');
        if (!_dm.value) {
          _dm.classList.add('err');
          errEl.textContent = 'Saisissez la date de l\u2019ordre de mission.';
          errEl.classList.add('show');
          return;
        }
        _dm.classList.remove('err');
        if (vals['tr4-validite-fin'] < omDateIso) {
          errEl.textContent = '❌ La date de fin de validité ne peut pas être antérieure à la date de l\u2019ordre de mission.';
          errEl.classList.add('show');
          return;
        }
      }
      // FIN BLOC ADDITIF

      var data = getData();
      if (!data) {
        errEl.textContent = 'Application non prête. Rechargez la page.';
        errEl.classList.add('show');
        return;
      }

      var num = nextOMNumero();
      var om = {
        id: 'om_' + Date.now(),
        numero: num,
        nom: chauffeurNom,
        cin: document.getElementById('tr4-cin').value.trim(),
        rang: document.getElementById('tr4-rang').value.trim(),
        fonction: document.getElementById('tr4-fonction').value.trim(),
        matricule: vals['tr4-mat'],
        marque: document.getElementById('tr4-marq').value || getMarqueFromMat(vals['tr4-mat']) || '',
        motif: vals['tr4-motif'],
        lieuDepart: vals['tr4-depart'],
        lieuDestination: vals['tr4-destination'],
        dateValiditeDebut: omDateIso,
        dateValiditeFin: vals['tr4-validite-fin'],
        dateDepart: omDateIso,
        heureDepart: '',
        dateRetour: vals['tr4-validite-fin'],
        heureRetour: '',
        accompagnateurs: getAccompagnateurs(),
        charge: document.getElementById('tr4-charge').value.trim(),
        horsHeures: document.getElementById('tr4-hors-heures').checked,
        statut: 'Validé',
        creePar: sess.nom,
        dateRedaction: omDateIso,
        dateCreation: new Date().toISOString()
      };
      data.ordresDeMission.push(om);
      saveData();
      bipAlert3('new');

      _tr4LastCreated = om;
      document.getElementById('tr4-num-ok').textContent = 'N° ' + num;
      trScreen4('ok');
    });

    // ── Soumission — toute l'équipe ──
    document.getElementById('tr4-team-submit-btn').addEventListener('click', function () {
      var errEl = document.getElementById('tr4-team-err');
      errEl.classList.remove('show');

      var sess = getSess();
      if (!sess || !sess.nom) return;

      var checked = [];
      document.querySelectorAll('.tr4-team-chk:checked').forEach(function (c) { checked.push(c.value); });
      if (!checked.length) {
        errEl.textContent = 'Sélectionnez au moins un véhicule.';
        errEl.classList.add('show');
        return;
      }

      var motif = document.getElementById('tr4-team-motif').value.trim();
      var depart = document.getElementById('tr4-team-depart').value.trim();
      var destination = document.getElementById('tr4-team-destination').value.trim();
      var validiteFin = document.getElementById('tr4-team-validite-fin').value;
      if (!motif || !depart || !destination || !validiteFin) {
        errEl.textContent = 'Tous les champs obligatoires (*) doivent être remplis.';
        errEl.classList.add('show');
        return;
      }

      var todayIso = todayISO();
      if (validiteFin < todayIso) {
        errEl.textContent = '❌ La date de fin de validité ne peut pas être antérieure à aujourd\u2019hui.';
        errEl.classList.add('show');
        return;
      }
      // BLOC ADDITIF — Date de l'ordre de mission (manuelle ou du jour)
      var omDateIso = getTeamOMDateISO();
      if (_tr4TeamDateManual) {
        var _dm = document.getElementById('tr4-team-validite-debut-manual');
        if (!_dm.value) {
          _dm.classList.add('err');
          errEl.textContent = 'Saisissez la date de l\u2019ordre de mission.';
          errEl.classList.add('show');
          return;
        }
        _dm.classList.remove('err');
        if (validiteFin < omDateIso) {
          errEl.textContent = '❌ La date de fin de validité ne peut pas être antérieure à la date de l\u2019ordre de mission.';
          errEl.classList.add('show');
          return;
        }
      }
      // FIN BLOC ADDITIF

      var data = getData();
      if (!data) {
        errEl.textContent = 'Application non prête. Rechargez la page.';
        errEl.classList.add('show');
        return;
      }

      var charge = document.getElementById('tr4-team-charge').value.trim();
      var horsHeures = document.getElementById('tr4-team-hors-heures').checked;

      var created = [];
      checked.forEach(function (mat) {
        var chauffeur = getChauffeurForVehicle(mat) || sess.nom;
        var num = nextOMNumero();
        var om = {
          id: 'om_' + Date.now() + '_' + mat.replace(/[^0-9]/g, ''),
          numero: num,
          nom: chauffeur,
          cin: '', rang: '', fonction: '',
          matricule: mat,
          marque: getMarqueFromMat(mat) || '',
          motif: motif,
          lieuDepart: depart,
          lieuDestination: destination,
          dateValiditeDebut: omDateIso,
          dateValiditeFin: validiteFin,
          dateDepart: omDateIso,
          heureDepart: '',
          dateRetour: validiteFin,
          heureRetour: '',
          accompagnateurs: [],
          charge: charge,
          horsHeures: horsHeures,
          statut: 'Validé',
          creePar: sess.nom,
          dateRedaction: omDateIso,
          dateCreation: new Date().toISOString()
        };
        // BLOC ADDITIF — CIN / Rang (Grade) automatiques depuis la fiche du parc (priorité),
        // sinon on retombe sur le dernier ordre de ce chauffeur (comportement existant).
        var cgInfo = getCinGradeInfo(mat, chauffeur);
        if (cgInfo && (cgInfo.cin || cgInfo.grade)) {
          om.cin = cgInfo.cin || '';
          om.rang = cgInfo.grade || '';
        }
        // FIN BLOC ADDITIF
        var prevs = (data.ordresDeMission || []).filter(function (o) { return o.nom === chauffeur; });
        if (prevs.length) {
          prevs.sort(function (a, b) { return (b.dateCreation || '').localeCompare(a.dateCreation || ''); });
          if (!om.cin) om.cin = prevs[0].cin || '';
          if (!om.rang) om.rang = prevs[0].rang || '';
          om.fonction = prevs[0].fonction || '';
        }
        om.fonction = getFonctionByName(chauffeur) || om.fonction || '';
        data.ordresDeMission.push(om);
        created.push(om);
      });
      saveData();
      bipAlert3('new');

      _tr4LastBatch = created;
      renderBatchSuccess(created);
      trScreen4('batch-ok');
    });

    // ══════════════════════════════════════════════════════════
    // Export Excel — remplit le VRAI formulaire officiel arabe
    // "إذن بمأمورية لاستعمال عربة مصلحة" (Tunisie Telecom), à l'identique
    // du fichier fourni (ordre_de_mission.xlsx), en n'écrivant que dans
    // les zones vierges déjà prévues par le modèle (aucune mise en forme
    // recréée : on garde exactement les polices, couleurs, bordures et
    // fusions d'origine).
    // ══════════════════════════════════════════════════════════
    function fmtDateFr(iso) {
      if (!iso) return '';
      var p = iso.split('-');
      return p.length === 3 ? (p[2] + '/' + p[1] + '/' + p[0]) : iso;
    }

    function base64ToArrayBuffer(b64) {
      var binary = atob(b64);
      var len = binary.length;
      var bytes = new Uint8Array(len);
      for (var i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
      return bytes.buffer;
    }

    // Remplit les cellules vierges du modèle avec les données de l'ordre de mission
    // (coordonnées repérées directement dans ordre_de_mission.xlsx — feuille "Feuil1")
    function fillOrdreMissionTemplate(ws, om) {
      // BLOC CORRECTIF — auteur du fichier Excel (remplace celui du modèle)
      ws.workbook.creator = 'Hamdi Ben Aouicha';
      ws.workbook.lastModifiedBy = 'Hamdi Ben Aouicha';
      function setVal(addr, val) {
        var c = ws.getCell(addr);
        c.value = (val === undefined || val === null) ? '' : val;
      }
      function safeMerge(range) {
        try { ws.mergeCells(range); } catch (e) { /* déjà fusionné */ }
      }

      // Période de validité du permis de circuler ("صالح من ... إلى ...")
      setVal('K7', fmtDateFr(om.dateValiditeDebut || om.dateDepart));
      setVal('E7', fmtDateFr(om.dateValiditeFin || om.dateRetour));

      // Identité du chauffeur
      // BLOC ADDITIF — Nom en arabe automatique (trombinoscope) sur le document officiel arabe,
      // avec repli sur le nom tel que saisi si la personne n'est pas trouvée dans le trombinoscope.
      var rosterMatch = findRosterEntry(om.nom);
      var nomAffiche = (rosterMatch && rosterMatch.nomAr) ? rosterMatch.nomAr : om.nom;
      setVal('D9', nomAffiche);                               // يرخص السيد : ____
      // FIN BLOC ADDITIF
      safeMerge('E10:L10');
      setVal('E10', om.cin);                                  // صاحب بطاقة التعريف الوطنية عدد ____
      setVal('D11', om.rang);                                 // الرتبة أو الصنف
      setVal('D12', om.fonction);                              // الرتبة الوظيفية

      // Véhicule (matricule tunisien type "17-349945")
      var matParts = String(om.matricule || '').split('-');
      setVal('H13', (matParts[0] || '17') + '-');
      safeMerge('I13:N13');
      setVal('I13', matParts[1] || matParts[0] || '');
      setVal('D14', om.motif);                                 // الغاية من استعمال العربة

      // Départ (ligne 15) : lieu / date / heure
      setVal('J15', om.lieuDepart);
      setVal('D15', fmtDateFr(om.dateDepart));
      setVal('A15', om.heureDepart);

      // Destination + retour (ligne 16) : lieu / date / heure
      setVal('J16', om.lieuDestination);
      setVal('D16', fmtDateFr(om.dateRetour));
      setVal('A16', om.heureRetour);

      // Accompagnateurs (jusqu'à 4 lignes, 17 à 20) — on ne touche que les
      // lignes réellement renseignées ; les autres gardent les pointillés d'origine.
      var accompRows = [17, 18, 19, 20];
      (om.accompagnateurs || []).slice(0, 4).forEach(function (acc, i) {
        var r = accompRows[i];
        if (acc.nom) setVal('J' + r, acc.nom);
        if (acc.cin) setVal('A' + r, acc.cin);
      });

      // Charge / chargement
      if (om.charge) setVal('J21', om.charge);

      // Date de rédaction ("بصفاقس في:")
      setVal('D22', fmtDateFr(om.dateRedaction));

      // Autorisation hors heures / dimanches / fêtes — le texte est déjà
      // imprimé dans le modèle ; on l'efface uniquement si la case n'a pas
      // été cochée par l'utilisateur.
      if (!om.horsHeures) setVal('K22', '');
    }

    // ══════════════════════════════════════════════════════════
    // BLOC ADDITIF — Impression (1 ordre ou plusieurs à la fois)
    // Remplit le VRAI modèle officiel (même moteur que downloadOrdreMission, via
    // fillOrdreMissionTemplate) puis convertit la feuille Excel obtenue en tableau
    // HTML fidèle (mêmes cellules, fusions, alignements, polices, bordures) pour
    // l'impression — au lieu d'une reconstitution manuelle approximative.
    // ══════════════════════════════════════════════════════════
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }

    function colLetterToNum(letters) {
      var n = 0;
      for (var i = 0; i < letters.length; i++) n = n * 26 + (letters.charCodeAt(i) - 64);
      return n;
    }

    function excelArgbToCss(argb) {
      if (!argb) return '';
      var rgb = argb.length === 8 ? argb.slice(2) : argb;
      return '#' + rgb;
    }

    function borderSideCss(side) {
      if (!side || !side.style) return '';
      var styleMap = {
        thin: '1px solid #000', medium: '2px solid #000', thick: '2.5px solid #000',
        double: '3px double #000', hair: '0.5px solid #000',
        dotted: '1px dotted #000', dashed: '1px dashed #000'
      };
      return styleMap[side.style] || '1px solid #000';
    }

    // Convertit une feuille ExcelJS déjà remplie en tableau HTML visuellement fidèle
    // (fusions, largeurs de colonnes, alignements, gras, bordures, taille de police).
    function worksheetToHtml(ws) {
      var maxRow = ws.rowCount || ws.actualRowCount || 30;
      var maxCol = ws.columnCount || ws.actualColumnCount || 20;

      var mergeTopLeft = {};
      var mergedSkip = {};
      ((ws.model && ws.model.merges) || []).forEach(function (rangeStr) {
        var m = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(rangeStr);
        if (!m) return;
        var c1 = colLetterToNum(m[1]), r1 = parseInt(m[2], 10);
        var c2 = colLetterToNum(m[3]), r2 = parseInt(m[4], 10);
        mergeTopLeft[r1 + ',' + c1] = { rowspan: r2 - r1 + 1, colspan: c2 - c1 + 1, r1: r1, c1: c1, r2: r2, c2: c2 };
        for (var rr = r1; rr <= r2; rr++) {
          for (var cc = c1; cc <= c2; cc++) {
            if (rr === r1 && cc === c1) continue;
            mergedSkip[rr + ',' + cc] = true;
          }
        }
      });

      // BLOC ADDITIF — Bordures d'une plage fusionnée : Excel répartit les bordures
      // sur les cellules aux extrémités (bord droit sur la colonne la plus à droite,
      // bord bas sur la ligne la plus basse, etc.) et non sur la seule cellule maîtresse.
      // On scanne donc chaque bord de la plage pour reconstituer la bordure complète.
      function getMergedBorder(r1, c1, r2, c2) {
        var out = {};
        ['top', 'left', 'bottom', 'right'].forEach(function (side) {
          var rr0 = r1, rr1 = r2, cc0 = c1, cc1 = c2;
          if (side === 'top') rr1 = r1;
          if (side === 'bottom') rr0 = r2;
          if (side === 'left') cc1 = c1;
          if (side === 'right') cc0 = c2;
          for (var rr = rr0; rr <= rr1; rr++) {
            for (var cc = cc0; cc <= cc1; cc++) {
              var bb = (ws.getRow(rr).getCell(cc).border || {})[side];
              if (bb && bb.style) { out[side] = bb; return; }
            }
          }
        });
        return out;
      }
      // FIN BLOC ADDITIF

      var colWidths = [];
      for (var c = 1; c <= maxCol; c++) {
        var col = ws.getColumn(c);
        colWidths.push((col && col.width) ? col.width : 8.43);
      }
      var totalW = colWidths.reduce(function (a, b) { return a + b; }, 0) || 1;

      var html = '<table class="om-xls"><colgroup>' +
        colWidths.map(function (w) { return '<col style="width:' + (w / totalW * 100).toFixed(3) + '%">'; }).join('') +
        '</colgroup>';

      for (var r = 1; r <= maxRow; r++) {
        var row = ws.getRow(r);
        var hpx = row.height ? (row.height * 1.333).toFixed(1) + 'px' : '';
        html += '<tr' + (hpx ? ' style="height:' + hpx + '"' : '') + '>';
        for (var cc2 = 1; cc2 <= maxCol; cc2++) {
          var key = r + ',' + cc2;
          if (mergedSkip[key]) continue;
          var cell = row.getCell(cc2);
          var span = mergeTopLeft[key];
          var val = cell.value;
          if (val instanceof Date) val = fmtDateFr(val);
          else if (val && typeof val === 'object') {
            if (val.richText) val = val.richText.map(function (rt) { return rt.text; }).join('');
            else if (val.error !== undefined) val = '';
            else if (val.result !== undefined) val = (val.result && typeof val.result === 'object') ? (val.result.error !== undefined ? '' : '') : val.result;
            else val = '';
          }
          if (val && typeof val === 'object') val = '';
          var text = (val === null || val === undefined) ? '' : String(val);
          var al = cell.alignment || {};
          var font = cell.font || {};
          var b = span ? getMergedBorder(span.r1, span.c1, span.r2, span.c2) : (cell.border || {});
          var fill = cell.fill;
          var sp = [];
          if (al.horizontal) sp.push('text-align:' + al.horizontal);
          var va = al.vertical === 'top' ? 'top' : al.vertical === 'bottom' ? 'bottom' : 'middle';
          sp.push('vertical-align:' + va);
          if (font.bold) sp.push('font-weight:700');
          if (font.size) sp.push('font-size:' + Math.round(font.size * 0.98) + 'pt');
          if (font.color && font.color.argb) sp.push('color:' + excelArgbToCss(font.color.argb));
          if (al.wrapText) sp.push('white-space:pre-wrap');
          ['top', 'left', 'bottom', 'right'].forEach(function (side) {
            var css = borderSideCss(b[side]);
            if (css) sp.push('border-' + side + ':' + css);
          });
          if (fill && fill.pattern === 'solid' && fill.fgColor && fill.fgColor.argb) {
            sp.push('background:' + excelArgbToCss(fill.fgColor.argb));
          }
          html += '<td' + (span ? ' colspan="' + span.colspan + '" rowspan="' + span.rowspan + '"' : '') +
            (sp.length ? ' style="' + sp.join(';') + '"' : '') + '>' + esc(text).replace(/\n/g, '<br>') + '</td>';
        }
        html += '</tr>';
      }
      html += '</table>';
      return html;
    }

    // ═══════════════════════════════════════════════════════
    // BLOC ADDITIF — Modification ponctuelle des informations avant impression
    // (nom & prénom, CIN, rang, fonction, matricule, lieux, motif). N'écrase jamais
    // l'ordre de mission enregistré : seule la copie envoyée à l'impression est modifiée.
    // ═══════════════════════════════════════════════════════
    function _omClone(om) {
      var c = {};
      for (var k in om) { if (Object.prototype.hasOwnProperty.call(om, k)) c[k] = om[k]; }
      return c;
    }

    function ensureOmEditModal() {
      if (document.getElementById('om-edit-overlay')) return;
      var css =
        '.om-edit-overlay{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:99999;display:none;align-items:center;justify-content:center;}' +
        '.om-edit-overlay.open{display:flex;}' +
        '.om-edit-box{background:#fff;border-radius:14px;padding:22px;width:92%;max-width:420px;max-height:86vh;overflow:auto;font-family:Arial,sans-serif;}' +
        '.om-edit-box h3{margin:0 0 14px;color:#1E3A5F;font-size:17px;}' +
        '.om-edit-box label{display:block;font-size:12px;color:#64748b;margin:10px 0 4px;font-weight:600;}' +
        '.om-edit-box input,.om-edit-box textarea{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;font-family:Arial,sans-serif;}' +
        '.om-edit-actions{display:flex;gap:10px;margin-top:18px;}' +
        '.om-edit-actions button{flex:1;padding:10px;border:none;border-radius:8px;font-weight:700;cursor:pointer;font-size:14px;}' +
        '.om-edit-cancel{background:#e2e8f0;color:#334155;}' +
        '.om-edit-save{background:#EF6C00;color:#fff;}';
      var st = document.createElement('style');
      st.textContent = css;
      document.head.appendChild(st);

      var html =
        '<div class="om-edit-overlay" id="om-edit-overlay">' +
          '<div class="om-edit-box">' +
            '<h3>\u270F\uFE0F Modifier avant impression</h3>' +
            '<label>Nom &amp; pr\u00E9nom</label><input id="om-edit-nom">' +
            '<label>CIN</label><input id="om-edit-cin">' +
            '<label>Rang / grade</label><input id="om-edit-rang">' +
            '<label>Fonction</label><input id="om-edit-fonction">' +
            '<label>Matricule v\u00E9hicule</label><input id="om-edit-matricule">' +
            '<label>Lieu de d\u00E9part</label><input id="om-edit-lieuDepart">' +
            '<label>Lieu de destination</label><input id="om-edit-lieuDestination">' +
            '<label>Motif</label><textarea id="om-edit-motif" rows="2"></textarea>' +
            '<div class="om-edit-actions">' +
              '<button type="button" class="om-edit-cancel" id="om-edit-cancel-btn">Annuler</button>' +
              '<button type="button" class="om-edit-save" id="om-edit-save-btn">\u2705 Valider et imprimer</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.insertAdjacentHTML('beforeend', html);

      document.getElementById('om-edit-cancel-btn').addEventListener('click', function () {
        document.getElementById('om-edit-overlay').classList.remove('open');
      });
      document.getElementById('om-edit-overlay').addEventListener('click', function (e) {
        if (e.target.id === 'om-edit-overlay') document.getElementById('om-edit-overlay').classList.remove('open');
      });
    }

    var OM_EDIT_FIELDS = ['nom', 'cin', 'rang', 'fonction', 'matricule', 'lieuDepart', 'lieuDestination', 'motif'];

    function openOmEditModal(om, onConfirm) {
      ensureOmEditModal();
      OM_EDIT_FIELDS.forEach(function (f) {
        document.getElementById('om-edit-' + f).value = om[f] || '';
      });
      document.getElementById('om-edit-overlay').classList.add('open');
      document.getElementById('om-edit-save-btn').onclick = function () {
        var edited = _omClone(om);
        OM_EDIT_FIELDS.forEach(function (f) {
          edited[f] = document.getElementById('om-edit-' + f).value;
        });
        document.getElementById('om-edit-overlay').classList.remove('open');
        onConfirm(edited);
      };
    }
    // FIN BLOC ADDITIF

    // BLOC ADDITIF — Choix du format d'impression : Excel ou PDF
    function choisirFormatOM(list) {
      var old = document.getElementById('om-format-choix');
      if (old) old.remove();
      var ov = document.createElement('div');
      ov.id = 'om-format-choix';
      ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px';
      var box = document.createElement('div');
      box.style.cssText = 'background:#fff;color:#1E3A5F;border-radius:12px;padding:18px;width:100%;max-width:300px;text-align:center;font-family:Arial,sans-serif';
      var titre = document.createElement('p');
      titre.textContent = 'Imprimer l\u2019ordre de mission en :';
      titre.style.cssText = 'font-weight:700;margin:0 0 12px';
      box.appendChild(titre);
      function bouton(label, couleur, action) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.style.cssText = 'display:block;width:100%;margin-top:8px;padding:11px;border:none;border-radius:8px;color:#fff;font-weight:700;cursor:pointer;background:' + couleur;
        b.addEventListener('click', function () { ov.remove(); if (action) action(); });
        box.appendChild(b);
      }
      bouton('Excel (.xlsx)', '#2e7d32', function () {
        list.forEach(function (o, i) { setTimeout(function () { downloadOrdreMission(o); }, i * 500); });
      });
      bouton('PDF', '#c62828', function () { imprimerOrdresPDF(list); });
      bouton('Annuler', '#64748b', null);
      ov.appendChild(box);
      document.body.appendChild(ov);
    }

    function printOrdres(list) {
      list = (list || []).filter(Boolean);
      if (!list.length) return;
      choisirFormatOM(list);
    }
    // FIN BLOC ADDITIF

    function imprimerOrdresPDF(list) {
      ensureExcelJSLib(function () {
        Promise.all(list.map(function (om) {
          var buf = base64ToArrayBuffer(OM_TEMPLATE_B64);
          var workbook = new window.ExcelJS.Workbook();
          return workbook.xlsx.load(buf).then(function () {
            var ws = workbook.getWorksheet('Feuil1') || workbook.worksheets[0];
            fillOrdreMissionTemplate(ws, om);
            return worksheetToHtml(ws);
          });
        })).then(function (blocks) {
          var body = blocks.map(function (h) { return '<div class="om-page">' + h + '</div>'; }).join('<div class="om-pagebreak"></div>');
          var win = window.open('', '_blank', 'width=950,height=1150');
          if (!win) {
            if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
              window.parcAuto.showToast('Autorisez les pop-ups pour imprimer', 'error');
            return;
          }
          win.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>Ordre de mission</title><style>' +
            /* BLOC ADDITIF — RTL corrigé : le modèle Excel source n'est PAS en vue RTL
               (sheetView.rightToLeft absent), donc la colonne A est bien la plus à gauche et
               la dernière colonne la plus à droite, comme dans Excel. dir="rtl" sur la <table>
               provoque un miroir de l'ORDRE PHYSIQUE des colonnes dans les navigateurs (1re
               colonne du code envoyée tout à droite), ce qui inversait l'en-tête et la case
               d'avertissement. On force donc direction:ltr sur la table (ordre des colonnes
               = ordre Excel) et on laisse chaque cellule s'aligner via son text-align propre
               (déjà lu depuis al.horizontal d'Excel), ce qui suffit à afficher l'arabe
               correctement sans déplacer les colonnes. */
            /* BLOC ADDITIF — Mise en page à l'impression, v2 : table-layout:fixed empêchait le
               débordement hors page mais coupait les mots arabes au milieu dans les colonnes
               étroites (comportement illisible). On revient à table-layout:auto + nowrap (comme
               Excel : chaque texte reste sur une seule ligne, les colonnes s'élargissent selon
               leur contenu), et on compense le risque de dépassement de la largeur imprimable en
               réduisant l'échelle globale du tableau (zoom) au moment de l'impression — comme le
               ferait "Ajuster à une page" dans Excel. Aucune coupure de mot, aucun dépassement. */
            '*{box-sizing:border-box;} body{font-family:Arial,"Traditional Arabic",sans-serif;color:#000;padding:0;margin:0;background:#fff;}' +
            '.om-page{max-width:900px;margin:14px auto;padding:8px;}' +
            '.om-xls{width:100%;border-collapse:collapse;table-layout:auto;font-size:9.5pt;direction:ltr;}' +
            '.om-xls td{padding:2px 5px;white-space:nowrap;unicode-bidi:plaintext;}' +
            '.om-pagebreak{page-break-after:always;}' +
            /* BLOC ADDITIF — barre Portrait/Paysage : évite d'aller chercher l'orientation dans
               "Plus de paramètres" de la boîte de dialogue d'impression du navigateur. Masquée
               à l'impression via .no-print. */
            '.om-toolbar{position:sticky;top:0;z-index:9;display:flex;gap:8px;align-items:center;justify-content:center;' +
              'padding:10px;background:#1E3A5F;box-shadow:0 2px 6px rgba(0,0,0,.15);}' +
            '.om-toolbar button{font-family:Arial,sans-serif;font-size:13px;font-weight:700;border:none;border-radius:8px;' +
              'padding:9px 16px;cursor:pointer;}' +
            '.om-orient-btn{background:#fff;color:#1E3A5F;}' +
            '.om-orient-btn.active{background:#EF6C00;color:#fff;}' +
            '.om-print-btn{background:#2e7d32;color:#fff;}' +
            '@media print{ .no-print{display:none!important;} .om-page{max-width:100%;margin:0;padding:0;page-break-inside:avoid;} }' +
            '</style></head><body>' +
            '<div class="om-toolbar no-print">' +
              '<button type="button" class="om-orient-btn active" id="om-btn-portrait" onclick="omSetOrient(\'portrait\')">\uD83D\uDCC4 Portrait</button>' +
              '<button type="button" class="om-orient-btn" id="om-btn-landscape" onclick="omSetOrient(\'landscape\')">\uD83D\uDCC3 Paysage</button>' +
              '<button type="button" class="om-print-btn" onclick="window.print()">\uD83D\uDDA8\uFE0F Imprimer</button>' +
            '</div>' +
            '<style id="om-page-size">@page{size:A4 portrait;margin:8mm;}</style>' +
            body +
            '<script>' +
            /* BLOC ADDITIF — logique Portrait/Paysage : recalcule la largeur imprimable cible
               selon l'orientation choisie (A4 portrait ≈733px vs paysage ≈1063px de contenu
               à 96dpi, marges 8mm déduites) et réapplique la mise à l'échelle du tableau. */
            /* BLOC CORRECTIF — impression multiple : querySelector() ne renvoyait que le tout
               premier ".om-xls", donc seule la 1re page (sur plusieurs ordres imprimés à la
               suite) recevait la mise à l'échelle ; les pages suivantes gardaient leur largeur
               naturelle et débordaient. querySelectorAll() + boucle applique le même ajustement
               à CHAQUE tableau/page. */
            'var omPortraitW=733, omLandscapeW=1063, omOrient="portrait";' +
            'function omFitTable(targetW){try{var ts=document.querySelectorAll(".om-xls");for(var i=0;i<ts.length;i++){var t=ts[i];t.style.zoom=1;var n=t.scrollWidth;if(n>targetW){t.style.zoom=(targetW/n);}}}catch(e){}}' +
            'function omSetOrient(o){omOrient=o;' +
              'document.getElementById("om-page-size").textContent="@page{size:A4 "+o+";margin:8mm;}";' +
              'document.getElementById("om-btn-portrait").classList.toggle("active",o==="portrait");' +
              'document.getElementById("om-btn-landscape").classList.toggle("active",o==="landscape");' +
              'omFitTable(o==="portrait"?omPortraitW:omLandscapeW);}' +
            'window.onload=function(){setTimeout(function(){omFitTable(omPortraitW);},300);};' +
            '<\/script></body></html>');
          win.document.close();
          win.focus();
        }).catch(function (e) {
          console.warn('[OM print]', e);
          if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
            window.parcAuto.showToast('Erreur lors de la préparation de l\'impression', 'error');
        });
      });
    }
    // FIN BLOC ADDITIF

    function downloadOrdreMission(om) {
      ensureExcelJSLib(function () {
        try {
          var buf = base64ToArrayBuffer(OM_TEMPLATE_B64);
          var workbook = new window.ExcelJS.Workbook();
          workbook.xlsx.load(buf).then(function () {
            var ws = workbook.getWorksheet('Feuil1') || workbook.worksheets[0];
            fillOrdreMissionTemplate(ws, om);
            return workbook.xlsx.writeBuffer();
          }).then(function (buffer) {
            var blob = new Blob([buffer], { type: 'application/octet-stream' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'Ordre_Mission_' + (om.numero || 'OM') + '_' + (om.matricule || '').replace(/[^0-9A-Za-z-]/g, '') + '.xlsx';
            a.click();
            URL.revokeObjectURL(url);
          }).catch(function (e) {
            console.warn('[OM export xlsx]', e);
            if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
              window.parcAuto.showToast('Erreur lors de la génération du fichier Excel', 'error');
          });
        } catch (e) {
          console.warn('[OM export xlsx]', e);
          if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
            window.parcAuto.showToast('Erreur lors de la génération du fichier Excel', 'error');
        }
      });
    }
  }
  // FIN BLOC ADDITIF — MODULE ORDRE DE MISSION

  // ══════════════════════════════════════════════════════════
  // PARTIE 2 — TABLEAU DE BORD ADMIN (admin.html)
  // ══════════════════════════════════════════════════════════
  function initAdminTab() {

    // ── Injecter l'onglet dans la navigation sidebar ────────
    function injectNavItem() {
      var navItems = document.querySelectorAll('.nav-item[data-nav]');
      if (!navItems.length) { setTimeout(injectNavItem, 500); return; }

      // Ne pas injecter deux fois
      if (document.querySelector('.nav-item[data-nav="travaux"]')) return;

      var lastNav = navItems[navItems.length - 1];
      var navItem = document.createElement('div');
      navItem.className = 'nav-item';
      navItem.setAttribute('data-nav', 'travaux');
      navItem.innerHTML = `<span class="nav-icon">🔧</span>
        <span class="nav-label">Demandes Travaux<span class="tr2-nav-badge" id="tr2-nav-badge" style="display:none">0</span></span>`;
      lastNav.parentNode.insertBefore(navItem, lastNav.nextSibling);

      navItem.addEventListener('click', function() {
        if (window.parcAuto && typeof window.parcAuto.showTab === 'function') {
          window.parcAuto.showTab('travaux');
        }
        renderAdminTab();
      });
    }

    // ── Injecter le contenu de l'onglet ────────────────────
    function injectTabContent() {
      if (document.getElementById('tab-travaux')) return;
      var tabContainer = document.querySelector('.tab-content')
        || document.querySelector('#tab-dashboard')
        || document.querySelector('[id^="tab-"]');
      if (!tabContainer) { setTimeout(injectTabContent, 500); return; }

      var tabEl = document.createElement('div');
      tabEl.id        = 'tab-travaux';
      tabEl.className = 'tab-content';
      tabEl.innerHTML = `
        <div class="tr2-admin-header">
          <h2>🔧 Demandes de Travaux</h2>
          <button class="tr2-export-btn" id="tr2-export-btn">📊 Exporter Excel</button>
        </div>

        <div class="tr2-stats-bar" id="tr2-stats-bar">
          <div class="tr2-stat-card total">
            <div class="num" id="tr2-st-total">0</div>
            <div class="lbl">Total</div>
          </div>
          <div class="tr2-stat-card pending">
            <div class="num" id="tr2-st-pending">0</div>
            <div class="lbl">En attente</div>
          </div>
          <div class="tr2-stat-card valid">
            <div class="num" id="tr2-st-valid">0</div>
            <div class="lbl">Validées</div>
          </div>
          <div class="tr2-stat-card reject">
            <div class="num" id="tr2-st-reject">0</div>
            <div class="lbl">Rejetées</div>
          </div>
        </div>

        <div class="tr2-filter-bar">
          <button class="tr2-filter-btn active" data-filter="TOUS">Toutes</button>
          <button class="tr2-filter-btn" data-filter="EN ATTENTE">⏳ En attente</button>
          <button class="tr2-filter-btn" data-filter="VALIDÉE">✅ Validées</button>
          <button class="tr2-filter-btn" data-filter="REJETÉE">❌ Rejetées</button>
          <input type="text" class="tr2-search" id="tr2-search" placeholder="🔍 Rechercher…">
        </div>

        <div class="tr2-table-wrap">
          <table class="tr2-table">
            <thead>
              <tr>
                <th>N°</th>
                <th>Date</th>
                <th>Demandeur</th>
                <th>Division</th>
                <th>Subdivision</th>
                <th>Matricule</th>
                <th>Marque</th>
                <th>Km</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="tr2-tbody"></tbody>
          </table>
        </div>`;
      tabContainer.parentNode.insertBefore(tabEl, tabContainer.nextSibling);

      // Filtres
      var currentFilter = 'TOUS';
      tabEl.querySelectorAll('.tr2-filter-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          tabEl.querySelectorAll('.tr2-filter-btn').forEach(function(b){ b.classList.remove('active'); });
          btn.classList.add('active');
          currentFilter = btn.dataset.filter;
          renderTable(currentFilter, document.getElementById('tr2-search').value);
        });
      });
      document.getElementById('tr2-search').addEventListener('input', function() {
        renderTable(currentFilter, this.value);
      });

      // Export Excel
      document.getElementById('tr2-export-btn').addEventListener('click', exportExcel);
    }

    // ── Rendu du tableau ────────────────────────────────────
    var _currentFilter = 'TOUS';
    var _currentSearch = '';

    function renderTable(filter, search) {
      _currentFilter = filter || 'TOUS';
      _currentSearch = search || '';
      var data = getData();
      var demandes = (data && data.demandesTravaux) ? data.demandesTravaux.slice().reverse() : [];

      if (_currentFilter !== 'TOUS') {
        demandes = demandes.filter(function(d) { return d.statut === _currentFilter; });
      }
      if (_currentSearch.trim()) {
        var q = _currentSearch.trim().toLowerCase();
        demandes = demandes.filter(function(d) {
          return (d.numero||'').toLowerCase().includes(q)
            || (d.nomDemandeur||'').toLowerCase().includes(q)
            || (d.matricule||'').toLowerCase().includes(q)
            || (d.division||'').toLowerCase().includes(q)
            || (d.marque||'').toLowerCase().includes(q);
        });
      }

      var tbody = document.getElementById('tr2-tbody');
      if (!tbody) return;

      if (!demandes.length) {
        tbody.innerHTML = '<tr><td colspan="9" class="tr2-empty">Aucune demande trouvée</td></tr>';
        return;
      }

      tbody.innerHTML = demandes.map(function(d) {
        var badgeCls = d.statut === 'VALIDÉE' ? 'validee' : d.statut === 'REJETÉE' ? 'rejetee' : 'en-attente';
        var badgeTxt = d.statut === 'VALIDÉE' ? '✅ Validée' : d.statut === 'REJETÉE' ? '❌ Rejetée' : '⏳ En attente';
        var km = parseInt(d.indexKm||0).toLocaleString('fr-FR');
        var actions = d.statut === 'EN ATTENTE'
          ? `<div class="tr2-action-btns">
               <button class="tr2-act tr2-act-detail" data-id="${d.id}">👁 Voir</button>
               <button class="tr2-act tr2-act-valid"  data-id="${d.id}">✅</button>
               <button class="tr2-act tr2-act-reject" data-id="${d.id}">❌</button>
             </div>`
          : `<button class="tr2-act tr2-act-detail" data-id="${d.id}">👁 Voir</button>`;
        return `<tr>
          <td><strong style="color:#E67E22">${d.numero||'-'}</strong></td>
          <td style="white-space:nowrap">${formatDate(d.dateDemande)}</td>
          <td>${avecCivilite(d.nomDemandeur||'-')}</td>
          <td>${d.division||'-'}</td>
          <td>${d.subdivision||'-'}</td>
          <td><strong>${d.matricule||'-'}</strong></td>
          <td>${d.marque||'-'}</td>
          <td style="white-space:nowrap">${km} km</td>
          <td><span class="tr2-badge ${badgeCls}">${badgeTxt}</span></td>
          <td>${actions}</td>
        </tr>`;
      }).join('');

      // Events boutons
      tbody.querySelectorAll('.tr2-act-detail').forEach(function(btn) {
        btn.addEventListener('click', function() { openDetail(btn.dataset.id); });
      });
      tbody.querySelectorAll('.tr2-act-valid').forEach(function(btn) {
        btn.addEventListener('click', function() { changeStatut(btn.dataset.id, 'VALIDÉE', ''); });
      });
      tbody.querySelectorAll('.tr2-act-reject').forEach(function(btn) {
        btn.addEventListener('click', function() { openDetail(btn.dataset.id, 'reject'); });
      });
    }

    function renderStats() {
      var data = getData();
      var demandes = (data && data.demandesTravaux) ? data.demandesTravaux : [];
      var pending = demandes.filter(function(d){ return d.statut === 'EN ATTENTE'; }).length;
      var valid   = demandes.filter(function(d){ return d.statut === 'VALIDÉE'; }).length;
      var reject  = demandes.filter(function(d){ return d.statut === 'REJETÉE'; }).length;

      setText('tr2-st-total',   demandes.length);
      setText('tr2-st-pending', pending);
      setText('tr2-st-valid',   valid);
      setText('tr2-st-reject',  reject);

      // Badge nav
      var badge = document.getElementById('tr2-nav-badge');
      if (badge) {
        badge.style.display = pending > 0 ? '' : 'none';
        badge.textContent   = pending;
      }
    }

    function setText(id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    }

    function renderAdminTab() {
      renderStats();
      renderTable(_currentFilter, _currentSearch);
    }

    // ── Modale détail ───────────────────────────────────────
    var detailOverlay = document.createElement('div');
    detailOverlay.id = 'tr2-detail-overlay';
    detailOverlay.innerHTML = `
      <div id="tr2-detail-modal">
        <div class="tr2-detail-hd">
          <h3 id="tr2-detail-titre">Détail de la demande</h3>
          <button class="tr2-x" id="tr2-detail-close">✕</button>
        </div>
        <div class="tr2-detail-bd" id="tr2-detail-bd"></div>
        <div class="tr2-detail-actions" id="tr2-detail-actions"></div>
      </div>`;
    document.body.appendChild(detailOverlay);

    document.getElementById('tr2-detail-close').addEventListener('click', function() {
      detailOverlay.classList.remove('open');
    });
    detailOverlay.addEventListener('click', function(e) {
      if (e.target === detailOverlay) detailOverlay.classList.remove('open');
    });

    function openDetail(id, mode) {
      var data = getData();
      var d = (data && data.demandesTravaux || []).find(function(x){ return x.id === id; });
      if (!d) return;

      document.getElementById('tr2-detail-titre').textContent = 'Demande ' + (d.numero||'');

      var km = parseInt(d.indexKm||0).toLocaleString('fr-FR');
      var statutHtml = d.statut === 'VALIDÉE'
        ? '<span class="tr2-badge validee">✅ Validée</span>'
        : d.statut === 'REJETÉE'
        ? '<span class="tr2-badge rejetee">❌ Rejetée</span>'
        : '<span class="tr2-badge en-attente">⏳ En attente</span>';

      document.getElementById('tr2-detail-bd').innerHTML = `
        <div class="tr2-info-row"><div class="tr2-info-lbl">Demandeur</div><div class="tr2-info-val">${avecCivilite(d.nomDemandeur||'-')}</div></div>
        <div class="tr2-info-row"><div class="tr2-info-lbl">Division</div><div class="tr2-info-val">${d.division||'-'}</div></div>
        <div class="tr2-info-row"><div class="tr2-info-lbl">Subdivision</div><div class="tr2-info-val">${d.subdivision||'-'}</div></div>
        <div class="tr2-info-row"><div class="tr2-info-lbl">Matricule</div><div class="tr2-info-val"><strong>${d.matricule||'-'}</strong></div></div>
        <div class="tr2-info-row"><div class="tr2-info-lbl">Marque</div><div class="tr2-info-val">${d.marque||'-'}</div></div>
        <div class="tr2-info-row"><div class="tr2-info-lbl">Date demande</div><div class="tr2-info-val">${formatDate(d.dateDemande)}</div></div>
        <div class="tr2-info-row"><div class="tr2-info-lbl">Index km</div><div class="tr2-info-val">${km} km</div></div>
        <div class="tr2-info-row"><div class="tr2-info-lbl">Statut</div><div class="tr2-info-val">${statutHtml}</div></div>
        <div class="tr2-nature-box">
          <div class="lbl">Nature de l'intervention</div>
          <div class="val">${d.natureIntervention||'-'}</div>
        </div>
        ${d.commentaire ? `<div class="tr2-info-row"><div class="tr2-info-lbl">Commentaire</div><div class="tr2-info-val">${d.commentaire}</div></div>` : ''}
        ${d.statut === 'EN ATTENTE' ? `
          <div class="tr2-f" style="margin-top:12px">
            <label>Commentaire (optionnel)</label>
            <textarea class="tr2-comment-box" id="tr2-comment-input" placeholder="Ajouter un commentaire…"></textarea>
          </div>` : ''}`;

      var actionsEl = document.getElementById('tr2-detail-actions');
      if (d.statut === 'EN ATTENTE') {
        actionsEl.innerHTML = `
          <button class="tr2-det-btn tr2-det-valid"  id="tr2-det-valid-btn">✅ Valider</button>
          <button class="tr2-det-btn tr2-det-reject" id="tr2-det-reject-btn">❌ Rejeter</button>
          <button class="tr2-det-btn tr2-det-print"   id="tr2-det-print-btn">🖨️ Imprimer</button>
          <button class="tr2-det-btn tr2-det-capture" id="tr2-det-capture-btn">📸 Image</button>
          <button class="tr2-det-btn tr2-det-close"   id="tr2-det-close-btn">Fermer</button>`;
        document.getElementById('tr2-det-valid-btn').addEventListener('click', function() {
          var comment = (document.getElementById('tr2-comment-input')||{}).value || '';
          changeStatut(id, 'VALIDÉE', comment);
          detailOverlay.classList.remove('open');
        });
        document.getElementById('tr2-det-reject-btn').addEventListener('click', function() {
          var comment = (document.getElementById('tr2-comment-input')||{}).value || '';
          changeStatut(id, 'REJETÉE', comment);
          detailOverlay.classList.remove('open');
        });
        document.getElementById('tr2-det-close-btn').addEventListener('click', function() {
          detailOverlay.classList.remove('open');
        });
        document.getElementById('tr2-det-print-btn').addEventListener('click', function() { printDemandeShared(d); });
        document.getElementById('tr2-det-capture-btn').addEventListener('click', function() { captureDemande(d); });
        // Focus automatique si mode rejet
        if (mode === 'reject') {
          setTimeout(function() {
            var ci = document.getElementById('tr2-comment-input');
            if (ci) ci.focus();
          }, 150);
        }
      } else {
        actionsEl.innerHTML = `
          <button class="tr2-det-btn tr2-det-print"   id="tr2-det-print-btn">🖨️ Imprimer</button>
          <button class="tr2-det-btn tr2-det-capture" id="tr2-det-capture-btn">📸 Image</button>
          <button class="tr2-det-btn tr2-det-close"   id="tr2-det-close-btn">Fermer</button>`;
        document.getElementById('tr2-det-close-btn').addEventListener('click', function() {
          detailOverlay.classList.remove('open');
        });
        document.getElementById('tr2-det-capture-btn').addEventListener('click', function() { captureDemande(d); });
        var printBtnClosed = document.getElementById('tr2-det-print-btn');
        if (printBtnClosed) printBtnClosed.addEventListener('click', function() { printDemandeShared(d); });
      }

      detailOverlay.classList.add('open');
    }

    // BLOC ADDITIF — Capture JPEG de la demande
    function captureDemande(d) {
      // Charger html2canvas si pas déjà chargé
      function doCapture() {
        var km = parseInt(d.indexKm||0).toLocaleString('fr-FR');
        var statutColor = d.statut === 'VALIDÉE' ? '#27AE60' : d.statut === 'REJETÉE' ? '#C0392B' : '#E67E22';
        var statutLabel = d.statut === 'VALIDÉE' ? '✅ Validée' : d.statut === 'REJETÉE' ? '❌ Rejetée' : '⏳ En attente';
        var now = new Date();
        var dateImpression = now.toLocaleDateString('fr-FR') + ' à ' + now.toLocaleTimeString('fr-FR', {hour:'2-digit',minute:'2-digit'});

        // Créer un div temporaire hors écran pour le rendu
        var wrap = document.createElement('div');
        wrap.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:700px;background:#fff;padding:24px;font-family:Arial,sans-serif;color:#1e293b;z-index:-1;';
        wrap.innerHTML =
          '<div style="background:#1A1A2E;color:#fff;padding:20px 24px;border-radius:10px 10px 0 0;display:flex;align-items:center;justify-content:space-between;margin-bottom:0;">' +
            '<div><div style="font-size:18px;font-weight:700;margin-bottom:3px;">🔧 Demande de Travaux</div><div style="font-size:11px;opacity:.7;">Parc Auto DRT Sfax — Tunisie Telecom</div></div>' +
            '<div style="background:#E67E22;color:#fff;padding:5px 16px;border-radius:20px;font-size:13px;font-weight:700;">' + (d.numero||'') + '</div>' +
          '</div>' +
          '<div style="border:1px solid #e2e8f0;border-top:none;border-radius:0 0 10px 10px;margin-bottom:16px;">' +
            '<div style="display:flex;border-bottom:1px solid #f1f5f9;">' +
              '<div style="flex:1;padding:10px 14px;"><div style="font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;">Demandeur</div><div style="font-size:13px;font-weight:600;">' + avecCivilite(d.nomDemandeur||'-') + '</div></div>' +
              '<div style="flex:1;padding:10px 14px;"><div style="font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;">Division</div><div style="font-size:13px;font-weight:600;">' + (d.division||'-') + '</div></div>' +
            '</div>' +
            '<div style="display:flex;border-bottom:1px solid #f1f5f9;">' +
              '<div style="flex:1;padding:10px 14px;"><div style="font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;">Matricule</div><div style="font-size:13px;font-weight:600;">' + (d.matricule||'-') + '</div></div>' +
              '<div style="flex:1;padding:10px 14px;"><div style="font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;">Marque</div><div style="font-size:13px;font-weight:600;">' + (d.marque||'-') + '</div></div>' +
            '</div>' +
            '<div style="display:flex;border-bottom:1px solid #f1f5f9;">' +
              '<div style="flex:1;padding:10px 14px;"><div style="font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;">Date demande</div><div style="font-size:13px;font-weight:600;">' + formatDate(d.dateDemande) + '</div></div>' +
              '<div style="flex:1;padding:10px 14px;"><div style="font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;">Index km</div><div style="font-size:13px;font-weight:600;">' + km + ' km</div></div>' +
            '</div>' +
            '<div style="display:flex;">' +
              '<div style="flex:1;padding:10px 14px;"><div style="font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;">Statut</div><div style="font-size:13px;font-weight:700;color:' + statutColor + ';">' + statutLabel + '</div></div>' +
              '<div style="flex:1;padding:10px 14px;"><div style="font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;">Date création</div><div style="font-size:13px;font-weight:600;">' + formatDate(d.dateCreation) + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div style="background:#FEF3E2;border-left:4px solid #E67E22;padding:12px 16px;margin-bottom:16px;">' +
            '<div style="font-size:9px;text-transform:uppercase;color:#92400e;font-weight:700;margin-bottom:4px;">Nature de l\'intervention</div>' +
            '<div style="font-size:13px;line-height:1.6;">' + (d.natureIntervention||'-') + '</div>' +
          '</div>' +
          (d.commentaire ? '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px;margin-bottom:16px;"><div style="font-size:9px;text-transform:uppercase;color:#94a3b8;margin-bottom:4px;">Commentaire / Décision</div><div style="font-size:13px;">' + d.commentaire + '</div></div>' : '') +
          '<div style="text-align:center;font-size:9px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:12px;">Généré le ' + dateImpression + '<br>Parc Auto DRT Sfax — Tunisie Telecom — Direction Régionale de Sfax</div>';

        document.body.appendChild(wrap);

        html2canvas(wrap, { scale: 2, backgroundColor: '#ffffff', useCORS: true }).then(function(canvas) {
          document.body.removeChild(wrap);
          var link = document.createElement('a');
          link.download = 'DT-' + (d.numero||d.id||'demande') + '.jpg';
          link.href = canvas.toDataURL('image/jpeg', 0.95);
          link.click();
        }).catch(function(err) {
          document.body.removeChild(wrap);
          console.error('Capture error:', err);
          alert('Erreur lors de la capture. Utilisez Imprimer à la place.');
        });
      }

      // Charger html2canvas si nécessaire
      if (typeof html2canvas === 'undefined') {
        var s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
        s.onload = doCapture;
        s.onerror = function() { alert('Impossible de charger html2canvas. Vérifiez votre connexion.'); };
        document.head.appendChild(s);
      } else {
        doCapture();
      }
    }

    // BLOC ADDITIF — Impression demande (sans popup)
    function printDemande(d) {
      var km = parseInt(d.indexKm||0).toLocaleString('fr-FR');
      var statutColor = d.statut === 'VALIDÉE' ? '#27AE60' : d.statut === 'REJETÉE' ? '#C0392B' : '#E67E22';
      var statutLabel = d.statut === 'VALIDÉE' ? '✅ Validée' : d.statut === 'REJETÉE' ? '❌ Rejetée' : '⏳ En attente';
      var now = new Date();
      var dateImpression = now.toLocaleDateString('fr-FR') + ' à ' + now.toLocaleTimeString('fr-FR', {hour:'2-digit',minute:'2-digit'});

      // Supprimer ancienne frame si existante
      var old = document.getElementById('tr2-print-frame');
      if (old) old.parentNode.removeChild(old);

      // Créer un div caché qui s'affiche uniquement à l\'impression
      var frame = document.createElement('div');
      frame.id = 'tr2-print-frame';
      frame.style.cssText = 'display:none;';
      frame.innerHTML =
        '<style id="tr2-print-style">' +
        '@media print {' +
          'body > *:not(#tr2-print-frame) { display:none !important; }' +
          '#tr2-print-frame { display:block !important; }' +
          '.tr2-pg { font-family:Arial,sans-serif; color:#1e293b; max-width:700px; margin:0 auto; padding:24px; }' +
          '.tr2-ph { background:#1A1A2E; color:#fff; padding:20px 24px; border-radius:10px 10px 0 0; display:flex; align-items:center; justify-content:space-between; margin-bottom:0; }' +
          '.tr2-ph h1 { font-size:18px; margin:0 0 3px; }' +
          '.tr2-ph p  { font-size:11px; opacity:.7; margin:0; }' +
          '.tr2-pnum { background:#E67E22; color:#fff; padding:5px 16px; border-radius:20px; font-size:13px; font-weight:700; }' +
          '.tr2-psec { border:1px solid #e2e8f0; border-radius:0 0 10px 10px; overflow:hidden; margin-bottom:16px; }' +
          '.tr2-prow { display:flex; border-bottom:1px solid #f1f5f9; }' +
          '.tr2-prow:last-child { border-bottom:none; }' +
          '.tr2-pcell { flex:1; padding:10px 14px; }' +
          '.tr2-plbl { font-size:9px; text-transform:uppercase; color:#94a3b8; letter-spacing:.5px; margin-bottom:2px; }' +
          '.tr2-pval { font-size:13px; font-weight:600; }' +
          '.tr2-pnat { background:#FEF3E2; border-left:4px solid #E67E22; padding:12px 16px; margin-bottom:16px; }' +
          '.tr2-pnat .l { font-size:9px; text-transform:uppercase; color:#92400e; font-weight:700; margin-bottom:4px; }' +
          '.tr2-pnat .v { font-size:13px; line-height:1.6; }' +
          '.tr2-pcom { background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px 14px; margin-bottom:16px; }' +
          '.tr2-pst  { display:inline-block; padding:3px 12px; border-radius:20px; font-size:11px; font-weight:700; }' +
          '.tr2-pfoot { text-align:center; font-size:9px; color:#94a3b8; border-top:1px solid #e2e8f0; padding-top:12px; }' +
        '}' +
        '</style>' +
        '<div class="tr2-pg">' +
          '<div class="tr2-ph">' +
            '<div><h1>🔧 Demande de Travaux</h1><p>Parc Auto DRT Sfax — Tunisie Telecom</p></div>' +
            '<div class="tr2-pnum">' + (d.numero||'') + '</div>' +
          '</div>' +
          '<div class="tr2-psec">' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Demandeur</div><div class="tr2-pval">' + avecCivilite(d.nomDemandeur||'-') + '</div></div>' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Division</div><div class="tr2-pval">' + (d.division||'-') + '</div></div>' +
            '</div>' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Subdivision</div><div class="tr2-pval">' + (d.subdivision||'-') + '</div></div>' +
              '<div class="tr2-pcell"></div>' +
            '</div>' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Matricule véhicule</div><div class="tr2-pval">' + (d.matricule||'-') + '</div></div>' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Marque</div><div class="tr2-pval">' + (d.marque||'-') + '</div></div>' +
            '</div>' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Date de la demande</div><div class="tr2-pval">' + formatDate(d.dateDemande) + '</div></div>' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Index kilométrique</div><div class="tr2-pval">' + km + ' km</div></div>' +
            '</div>' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Statut</div><div class="tr2-pval"><span class="tr2-pst" style="background:' + statutColor + '22;color:' + statutColor + ';border:1px solid ' + statutColor + '44">' + statutLabel + '</span></div></div>' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Date création</div><div class="tr2-pval">' + formatDate(d.dateCreation) + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="tr2-pnat"><div class="l">Nature de l\'intervention demandée</div><div class="v">' + (d.natureIntervention||'-') + '</div></div>' +
          (d.commentaire ? '<div class="tr2-pcom"><div class="tr2-plbl">Commentaire / Décision</div><div style="font-size:13px;margin-top:4px">' + d.commentaire + '</div></div>' : '') +
          // BLOC ADDITIF — Nom du Chef de Parc
          '<div style=\"text-align:center;margin:14px 0 8px;font-size:10px;color:#475569;\"><strong style=\"color:#003087;\">Hamdi Ben Aouicha</strong> — Chef de Parc Auto DRT Sfax — Tél : 98 230 530</div>' +

          '<div class="tr2-pfoot">Imprimé le ' + dateImpression + '<br>Parc Auto DRT Sfax — Tunisie Telecom — Direction Régionale de Sfax</div>' +
        '</div>';

      document.body.appendChild(frame);

      // Utiliser iframe pour contourner le blocage de window.print()
      var iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;border:none;z-index:99999;';
      iframe.srcdoc = '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>' +
        'body{font-family:Arial,sans-serif;color:#1e293b;margin:0;padding:24px;}' +
        '.tr2-pg{max-width:700px;margin:0 auto;}' +
        '.tr2-ph{background:#1A1A2E;color:#fff;padding:20px 24px;border-radius:10px 10px 0 0;display:flex;align-items:center;justify-content:space-between;}' +
        '.tr2-ph h1{font-size:18px;margin:0 0 3px;}' +
        '.tr2-ph p{font-size:11px;opacity:.7;margin:0;}' +
        '.tr2-pnum{background:#E67E22;color:#fff;padding:5px 16px;border-radius:20px;font-size:13px;font-weight:700;}' +
        '.tr2-psec{border:1px solid #e2e8f0;border-radius:0 0 10px 10px;overflow:hidden;margin-bottom:16px;}' +
        '.tr2-prow{display:flex;border-bottom:1px solid #f1f5f9;}' +
        '.tr2-prow:last-child{border-bottom:none;}' +
        '.tr2-pcell{flex:1;padding:10px 14px;}' +
        '.tr2-plbl{font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;}' +
        '.tr2-pval{font-size:13px;font-weight:600;}' +
        '.tr2-pnat{background:#FEF3E2;border-left:4px solid #E67E22;padding:12px 16px;margin-bottom:16px;}' +
        '.tr2-pnat .l{font-size:9px;text-transform:uppercase;color:#92400e;font-weight:700;margin-bottom:4px;}' +
        '.tr2-pnat .v{font-size:13px;line-height:1.6;}' +
        '.tr2-pcom{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px;margin-bottom:16px;}' +
        '.tr2-pst{display:inline-block;padding:3px 12px;border-radius:20px;font-size:11px;font-weight:700;}' +
        '.tr2-pfoot{text-align:center;font-size:9px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:12px;}' +
        '.no-print{text-align:center;margin-bottom:16px;}' +
        '.print-btn{background:#1A1A2E;color:#fff;border:none;padding:10px 28px;border-radius:8px;font-size:14px;cursor:pointer;margin-right:8px;}' +
        '.close-btn{background:#f1f5f9;color:#374151;border:none;padding:10px 28px;border-radius:8px;font-size:14px;cursor:pointer;}' +
        '@media print{.no-print{display:none!important;}}' +
        '</style></head><body>' +
        '<div class="no-print">' +
          '<button class="print-btn" onclick="window.print()">\uD83D\uDDA8\uFE0F Lancer l\'impression</button>' +
          '<button class="close-btn" onclick="parent.document.getElementById(\'tr2-iframe-wrap\').remove()">✕ Fermer</button>' +
        '</div>' +
        '<div class="tr2-pg">' +
          '<div class="tr2-ph">' +
            '<div><h1>🔧 Demande de Travaux</h1><p>Parc Auto DRT Sfax — Tunisie Telecom</p></div>' +
            '<div class="tr2-pnum">' + (d.numero||'') + '</div>' +
          '</div>' +
          '<div class="tr2-psec">' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Demandeur</div><div class="tr2-pval">' + avecCivilite(d.nomDemandeur||'-') + '</div></div>' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Division</div><div class="tr2-pval">' + (d.division||'-') + '</div></div>' +
            '</div>' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Subdivision</div><div class="tr2-pval">' + (d.subdivision||'-') + '</div></div>' +
              '<div class="tr2-pcell"></div>' +
            '</div>' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Matricule</div><div class="tr2-pval">' + (d.matricule||'-') + '</div></div>' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Marque</div><div class="tr2-pval">' + (d.marque||'-') + '</div></div>' +
            '</div>' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Date demande</div><div class="tr2-pval">' + formatDate(d.dateDemande) + '</div></div>' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Index km</div><div class="tr2-pval">' + km + ' km</div></div>' +
            '</div>' +
            '<div class="tr2-prow">' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Statut</div><div class="tr2-pval"><span class="tr2-pst" style="background:' + statutColor + '22;color:' + statutColor + '">' + statutLabel + '</span></div></div>' +
              '<div class="tr2-pcell"><div class="tr2-plbl">Date création</div><div class="tr2-pval">' + formatDate(d.dateCreation) + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="tr2-pnat"><div class="l">Nature de l\'intervention</div><div class="v">' + (d.natureIntervention||'-') + '</div></div>' +
          (d.commentaire ? '<div class="tr2-pcom"><div class="tr2-plbl">Commentaire</div><div style="font-size:13px;margin-top:4px">' + d.commentaire + '</div></div>' : '') +
          // BLOC ADDITIF — Nom du Chef de Parc
          '<div style=\"text-align:center;margin:14px 0 8px;font-size:10px;color:#475569;\"><strong style=\"color:#003087;\">Hamdi Ben Aouicha</strong> — Chef de Parc Auto DRT Sfax — Tél : 98 230 530</div>' +

          '<div class="tr2-pfoot">Imprimé le ' + dateImpression + ' — Parc Auto DRT Sfax — Tunisie Telecom</div>' +
        '</div></body></html>';

      // Wrapper pour pouvoir fermer
      var wrap = document.createElement('div');
      wrap.id = 'tr2-iframe-wrap';
      wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;';
      wrap.appendChild(iframe);
      document.body.appendChild(wrap);

      // Nettoyer le div caché
      var f = document.getElementById('tr2-print-frame');
      if (f) f.parentNode.removeChild(f);
    }
    // FIN BLOC ADDITIF — Impression

    function changeStatut(id, newStatut, comment) {
      var data = getData();
      if (!data) return;
      var d = (data.demandesTravaux || []).find(function(x){ return x.id === id; });
      if (!d) return;
      d.statut      = newStatut;
      d.commentaire = comment || d.commentaire || '';
      d.dateTraitement = new Date().toISOString();
      saveData();
      renderAdminTab();

      // Toast
      var msg = newStatut === 'VALIDÉE' ? '✅ Demande validée' : '❌ Demande rejetée';
      if (window.parcAuto && typeof window.parcAuto.showToast === 'function') {
        window.parcAuto.showToast(msg, newStatut === 'VALIDÉE' ? 'success' : 'error');
      }
    }

    // ── Export Excel ────────────────────────────────────────
    function exportExcel() {
      var data = getData();
      var demandes = (data && data.demandesTravaux) ? data.demandesTravaux : [];
      if (!demandes.length) {
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
          window.parcAuto.showToast('Aucune demande à exporter', 'error');
        return;
      }

      // Construction CSV avec BOM UTF-8
      var bom = '\uFEFF';
      var header = ['N°','Date demande','Demandeur','Division','Subdivision','Matricule','Marque','Index km','Nature intervention','Statut','Commentaire','Date création','Date traitement'];
      var rows = demandes.slice().reverse().map(function(d) {
        return [
          d.numero||'',
          d.dateDemande||'',
          d.nomDemandeur||'',
          d.division||'',
          d.subdivision||'',
          d.matricule||'',
          d.marque||'',
          d.indexKm||'',
          '"' + (d.natureIntervention||'').replace(/"/g,'""') + '"',
          d.statut||'',
          '"' + (d.commentaire||'').replace(/"/g,'""') + '"',
          formatDate(d.dateCreation),
          d.dateTraitement ? formatDate(d.dateTraitement) : ''
        ].join(';');
      });

      var csv = bom + header.join(';') + '\n' + rows.join('\n');
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url  = URL.createObjectURL(blob);
      var a    = document.createElement('a');
      a.href     = url;
      a.download = 'demandes_travaux_' + new Date().toISOString().slice(0,10) + '.csv';
      a.click();
      URL.revokeObjectURL(url);
    }

    // ── Patch showTab pour inclure travaux ──────────────────
    function patchShowTab() {
      var pa = window.parcAuto;
      if (!pa) { setTimeout(patchShowTab, 500); return; }
      var origShowTab = pa.showTab.bind(pa);
      pa.showTab = function(tabName) {
        origShowTab(tabName);
        // Ajouter le titre dans breadcrumb
        var bc = document.getElementById('breadcrumb-current');
        if (tabName === 'travaux' && bc) bc.textContent = 'Demandes de Travaux';
        if (tabName === 'travaux') {
          var tab = document.getElementById('tab-travaux');
          if (tab) tab.classList.add('active');
          renderAdminTab();
        } else {
          var tab2 = document.getElementById('tab-travaux');
          if (tab2) tab2.classList.remove('active');
        }
      };

      // Patch renderAll pour mettre à jour le badge
      var origRenderAll = pa.renderAll.bind(pa);
      pa.renderAll = function() {
        origRenderAll();
        renderStats();
        if (pa.currentTab === 'travaux') renderTable(_currentFilter, _currentSearch);
      };
    }

    // Init
    injectNavItem();
    injectTabContent();
    patchShowTab();

    // Mise à jour badge au démarrage
    setTimeout(renderStats, 2000);
  }

  // ══════════════════════════════════════════════════════════
  // BLOC ADDITIF — ONGLET ADMIN "SUIVI CARBURANT" (export)
  // Module totalement isolé : n'injecte que son propre onglet et
  // ne touche à aucune fonction/écran existant de Demande de Travaux.
  // ══════════════════════════════════════════════════════════
  function initSuiviCarburantAdminTab() {
    function injectNavItem() {
      var navItems = document.querySelectorAll('.nav-item[data-nav]');
      if (!navItems.length) { setTimeout(injectNavItem, 500); return; }
      if (document.querySelector('.nav-item[data-nav="carburant"]')) return;

      var refNav = document.querySelector('.nav-item[data-nav="travaux"]') || navItems[navItems.length - 1];
      var navItem = document.createElement('div');
      navItem.className = 'nav-item';
      navItem.setAttribute('data-nav', 'carburant');
      navItem.innerHTML = '<span class="nav-icon">⛽</span><span class="nav-label">Suivi Carburant</span>';
      refNav.parentNode.insertBefore(navItem, refNav.nextSibling);

      navItem.addEventListener('click', function() {
        if (window.parcAuto && typeof window.parcAuto.showTab === 'function') {
          window.parcAuto.showTab('carburant');
        }
        renderCarburantTable(document.getElementById('tr4-search') ? document.getElementById('tr4-search').value : '');
      });
    }

    function injectTabContent() {
      if (document.getElementById('tab-carburant')) return;
      var tabContainer = document.querySelector('.tab-content')
        || document.querySelector('#tab-dashboard')
        || document.querySelector('[id^="tab-"]');
      if (!tabContainer) { setTimeout(injectTabContent, 500); return; }

      var tabEl = document.createElement('div');
      tabEl.id = 'tab-carburant';
      tabEl.className = 'tab-content';
      tabEl.innerHTML = `
        <div class="tr2-admin-header">
          <h2>⛽ Suivi Carburant — Index saisis</h2>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <!-- BLOC ADDITIF — Import historique (fichier 12 mois "Consommation Carburants") -->
            <input type="file" id="tr4-import-input" accept=".xlsx,.xls" style="display:none">
            <button class="tr2-export-btn" id="tr4-import-btn" style="background:#0EA5B7">📥 Importer historique (12 mois)</button>
            <!-- FIN BLOC ADDITIF -->
            <button class="tr2-export-btn" id="tr4-export-btn">📊 Exporter Excel</button>
            <!-- BLOC ADDITIF — Resynchronisation manuelle du KM Parc Véhicules (rattrapage des données déjà importées) -->
            <button class="tr2-export-btn" id="tr4-sync-km-btn" style="background:#1E3A5F" title="Met à jour le KM de chaque véhicule (onglet Parc Véhicules) avec le dernier Index Fin connu dans ce tableau">🔄 Resynchroniser KM Parc</button>
            <!-- FIN BLOC ADDITIF -->
          </div>
        </div>
        <!-- BLOC ADDITIF — statut de l'import -->
        <div id="tr4-import-status" style="font-size:12.5px;color:#475569;margin:-6px 0 10px"></div>
        <!-- FIN BLOC ADDITIF -->
        <div class="tr2-filter-bar">
          <!-- BLOC ADDITIF — Filtre par mois (en plus de la recherche libre) -->
          <input type="month" class="tr2-search" id="tr4-mois-filter" style="max-width:170px">
          <!-- FIN BLOC ADDITIF -->
          <input type="text" class="tr2-search" id="tr4-search" placeholder="🔍 Rechercher (matricule, mois, agent)…">
        </div>
        <!-- BLOC ADDITIF — indice de défilement + colonnes figées -->
        <div class="tr2-table-scroll-hint">👉 Faites défiler le tableau vers la droite pour voir toutes les colonnes (Mois et Matricule restent visibles). ✏️ Toutes les cases sont modifiables directement : chaque changement est enregistré automatiquement.</div>
        <!-- FIN BLOC ADDITIF -->
        <div class="tr2-table-wrap tr2-sticky-cols" style="overflow-x:auto">
          <table class="tr2-table" style="min-width:1220px">
            <thead>
              <tr>
                <th>Mois</th><th>Matricule</th><th>Marque</th><th>Qté Début</th><th>Index Début</th>
                <th>Qté Fin</th><th>Index Fin</th><th>Montant consommé du mois (DT)</th><th>Solde Carte (DT)</th>
                <th>Distance</th><th>Observations</th><th>Saisi par</th><th>Date saisie</th><th>Actions</th>
              </tr>
            </thead>
            <tbody id="tr4-tbody"></tbody>
          </table>
        </div>`;
      tabContainer.parentNode.insertBefore(tabEl, tabContainer.nextSibling);

      document.getElementById('tr4-search').addEventListener('input', function() {
        renderCarburantTable(this.value);
      });
      // BLOC ADDITIF — Resynchronisation manuelle du KM Parc Véhicules
      document.getElementById('tr4-sync-km-btn').addEventListener('click', function() {
        syncVehiclesKmFromSuiviCarburant();
        saveData();
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function') {
          window.parcAuto.showToast('✅ KM du Parc Véhicules resynchronisé avec le dernier Index Fin de chaque véhicule', 'success');
        } else {
          alert('✅ KM du Parc Véhicules resynchronisé avec le dernier Index Fin de chaque véhicule.');
        }
      });
      // FIN BLOC ADDITIF
      // BLOC ADDITIF — Filtre par mois
      document.getElementById('tr4-mois-filter').addEventListener('change', function() {
        renderCarburantTable(document.getElementById('tr4-search') ? document.getElementById('tr4-search').value : '');
      });
      // FIN BLOC ADDITIF
      document.getElementById('tr4-export-btn').addEventListener('click', exportCarburantExcel);
      // BLOC ADDITIF — Import historique
      document.getElementById('tr4-import-btn').addEventListener('click', function() {
        if (!confirm('Importer ce fichier va ajouter/mettre à jour les saisies Suivi Carburant pour tous les mois détectés dans le fichier (les saisies existantes pour les mêmes véhicules/mois seront remplacées). Continuer ?')) return;
        document.getElementById('tr4-import-input').click();
      });
      document.getElementById('tr4-import-input').addEventListener('change', importHistoriqueCarburant);
      // FIN BLOC ADDITIF
    }

    function getSuivi() {
      var data = getData();
      return (data && data.suiviCarburant) ? data.suiviCarburant : [];
    }

    // BLOC ADDITIF — Suppression d'une saisie (admin) : libère le véhicule/mois
    // pour une nouvelle saisie et met à jour la continuité des mois suivants.
    function deleteSuiviEntry(mat, mois) {
      var data = getData();
      if (!data || !data.suiviCarburant) return;
      var idx = data.suiviCarburant.findIndex(function(e) { return e.matricule === mat && e.mois === mois; });
      if (idx !== -1) { data.suiviCarburant.splice(idx, 1); addSuiviTombstone(mat, mois); } // BLOC ADDITIF — tombstone
      syncVehiclesKmFromSuiviCarburant(); // BLOC ADDITIF — recalcule le KM (retombe sur le mois précédent si besoin)
      saveData();
    }
    // FIN BLOC ADDITIF

    // BLOC ADDITIF — Modification d'une saisie (admin)
    function updateSuiviEntry(mat, mois, patch) {
      var data = getData();
      if (!data || !data.suiviCarburant) return false;
      var entry = data.suiviCarburant.find(function(e) { return e.matricule === mat && e.mois === mois; });
      if (!entry) return false;
      Object.keys(patch).forEach(function(k) { entry[k] = patch[k]; });
      entry._maj = Date.now(); // BLOC ADDITIF — horodatage de modification (fusion Suivi Carburant)
      syncVehiclesKmFromSuiviCarburant(); // BLOC ADDITIF — recalcule le KM du véhicule si l'index fin a changé
      saveData();
      return true;
    }

    function editSuiviEntryPrompt(mat, mois) {
      var data = getData();
      var entry = (data && data.suiviCarburant) ? data.suiviCarburant.find(function(e){ return e.matricule === mat && e.mois === mois; }) : null;
      if (!entry) return;
      var qteFin = prompt('Qté Fin pour ' + mat + ' (' + mois + ') :', entry.qteFin != null ? entry.qteFin : '');
      if (qteFin === null) return; // annulé
      var indexFin = prompt('Index Fin pour ' + mat + ' (' + mois + ') :', entry.indexFin != null ? entry.indexFin : '');
      if (indexFin === null) return;
      var ravit = prompt('Montant consommé du mois (DT) pour ' + mat + ' (' + mois + ') :', entry.ravitaillement != null ? entry.ravitaillement : '');
      if (ravit === null) return;
      var solde = prompt('Solde Carte (DT) pour ' + mat + ' (' + mois + ') :', entry.soldeCarte != null ? entry.soldeCarte : '');
      if (solde === null) return;
      var obs = prompt('Observations pour ' + mat + ' (' + mois + ') :', entry.observations || '');
      if (obs === null) return;

      var fin = indexFin === '' ? null : parseFloat(indexFin);
      if (fin != null && entry.indexDebut != null && fin < entry.indexDebut) {
        alert("❌ L'index de fin doit être supérieur ou égal à l'index de début (" + entry.indexDebut.toLocaleString('fr-FR') + ').');
        return;
      }
      updateSuiviEntry(mat, mois, {
        qteFin: qteFin === '' ? null : parseFloat(qteFin),
        indexFin: fin,
        ravitaillement: ravit === '' ? null : parseFloat(ravit),
        soldeCarte: solde === '' ? null : parseFloat(solde),
        observations: obs,
        quantiteConsommee: null, tauxConsommation: null // BLOC CORRECTIF — recalculés à l'export (nouvelle formule)
      });
    }
    // FIN BLOC ADDITIF

    function renderCarburantTable(search) {
      var tbody = document.getElementById('tr4-tbody');
      if (!tbody) return;
      var list = getSuivi().slice().sort(function(a,b){
        if (a.mois !== b.mois) return a.mois < b.mois ? 1 : -1;
        return (a.matricule||'').localeCompare(b.matricule||'');
      });
      // BLOC ADDITIF — Filtre par mois
      var moisFilterEl = document.getElementById('tr4-mois-filter');
      var moisFilter = moisFilterEl ? moisFilterEl.value : '';
      if (moisFilter) {
        list = list.filter(function(e) { return e.mois === moisFilter; });
      }
      // FIN BLOC ADDITIF
      var q = (search||'').trim().toLowerCase();
      if (q) {
        list = list.filter(function(e) {
          return (e.matricule||'').toLowerCase().indexOf(q) !== -1 ||
                 (e.mois||'').toLowerCase().indexOf(q) !== -1 ||
                 (e.saisiPar||'').toLowerCase().indexOf(q) !== -1;
        });
      }
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="14" style="text-align:center;color:#94a3b8;padding:20px">Aucune saisie pour le moment.</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(function(e) {
        var marque = getMarqueFromMat(e.matricule) || '';
        var dist = (e.indexFin != null && e.indexDebut != null) ? (e.indexFin - e.indexDebut) : '';
        return '<tr>' +
          '<td>' + (e.mois||'') + '</td>' +
          '<td>' + (e.matricule||'') + '</td>' +
          '<td>' + marque + '</td>' +
          '<td>' + (e.qteDebut != null ? e.qteDebut : '') + '</td>' +
          '<td>' + (e.indexDebut != null ? e.indexDebut.toLocaleString('fr-FR') : '') + '</td>' +
          '<td>' + (e.qteFin != null ? e.qteFin : '') + '</td>' +
          '<td>' + (e.indexFin != null ? e.indexFin.toLocaleString('fr-FR') : '') + '</td>' +
          '<td>' + (e.ravitaillement != null ? e.ravitaillement : '') + '</td>' +
          '<td>' + (e.soldeCarte != null ? e.soldeCarte : '') + '</td>' +
          '<td>' + dist + '</td>' +
          '<td>' + (e.observations||'') + '</td>' +
          '<td>' + (e.saisiPar||'') + '</td>' +
          '<td>' + formatDate(e.dateSaisie) + '</td>' +
          '<td style="white-space:nowrap">' +
            '<button type="button" class="tr4-edit-btn" data-mat="' + (e.matricule||'') + '" data-mois="' + (e.mois||'') + '" title="Modifier cette saisie" style="background:#DBEAFE;color:#1e40af;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit;margin:2px 4px 2px 0">✏️ Modifier</button>' +
            '<button type="button" class="tr4-del-btn" data-mat="' + (e.matricule||'') + '" data-mois="' + (e.mois||'') + '" title="Supprimer cette saisie" style="background:#FEE2E2;color:#991b1b;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit">🗑️ Supprimer</button>' +
          '</td>' +
          '</tr>';
      }).join('');

      // BLOC ADDITIF — Action Modifier (admin)
      tbody.querySelectorAll('.tr4-edit-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var mat = btn.getAttribute('data-mat');
          var mois = btn.getAttribute('data-mois');
          editSuiviEntryPrompt(mat, mois);
          renderCarburantTable(document.getElementById('tr4-search') ? document.getElementById('tr4-search').value : '');
        });
      });
      // FIN BLOC ADDITIF

      // BLOC ADDITIF — Action Supprimer (admin)
      tbody.querySelectorAll('.tr4-del-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var mat = btn.getAttribute('data-mat');
          var mois = btn.getAttribute('data-mois');
          if (!confirm('Supprimer la saisie carburant de ' + mat + ' pour ' + mois + ' ?\n⚠️ Cette action est irréversible et libère ce véhicule/mois pour une nouvelle saisie.')) return;
          deleteSuiviEntry(mat, mois);
          renderCarburantTable(document.getElementById('tr4-search') ? document.getElementById('tr4-search').value : '');
        });
      });
      // FIN BLOC ADDITIF

      tr4LiveEdit(tbody); // BLOC ADDITIF — cases modifiables en direct (temps réel)
    }

    // BLOC ADDITIF — Export au format "Consommation Carburants" (vrai .xlsx, un onglet par mois)
    function exportCarburantExcel() {
      downloadCarburantWorkbook(getSuivi(), 'suivi_carburant');
    }
    // FIN BLOC ADDITIF

    // ══════════════════════════════════════════════════════════
    // BLOC ADDITIF — Import historique complet (fichier 12 mois, un onglet
    // par mois "Janv26"…"Dec26", même format que l'export "Consommation
    // Carburants"). Alimente data.suiviCarburant, donc consultable ensuite
    // par l'admin (cet onglet), le validateur (onglet Suivi Carburant) et
    // le conducteur (chaînage automatique de l'index début du mois suivant).
    // ══════════════════════════════════════════════════════════
    var _tr4XlsxReadLoading = null;
    function ensureXLSXReadLib(cb) {
      if (window.XLSX) { cb(); return; }
      if (_tr4XlsxReadLoading) { _tr4XlsxReadLoading.push(cb); return; }
      _tr4XlsxReadLoading = [cb];
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      s.onload = function() {
        var cbs = _tr4XlsxReadLoading || [];
        _tr4XlsxReadLoading = null;
        cbs.forEach(function(f) { f(); });
      };
      s.onerror = function() {
        _tr4XlsxReadLoading = null;
        var status = document.getElementById('tr4-import-status');
        if (status) status.textContent = '❌ Impossible de charger la librairie Excel (vérifiez la connexion internet)';
      };
      document.head.appendChild(s);
    }

    // BLOC CORRECTIF — noms d'onglets complets ajoutés ("Juillet26", "Septembre26",
    // "Octobre26", "Novembre26", "Decembre26") : seules les abréviations étaient
    // reconnues, donc ces onglets étaient ignorés silencieusement à l'import.
    var TR4_MOIS_ABBR = {
      'janv': '01', 'jan': '01', 'janvier': '01', 'fev': '02', 'févr': '02', 'fevr': '02', 'fevrier': '02', 'février': '02',
      'mars': '03', 'mar': '03',
      'avril': '04', 'avr': '04', 'mai': '05', 'juin': '06', 'juil': '07', 'juillet': '07',
      'aout': '08', 'août': '08', 'sept': '09', 'sep': '09', 'septembre': '09', 'oct': '10', 'octobre': '10',
      'nov': '11', 'novembre': '11', 'dec': '12', 'déc': '12', 'decembre': '12', 'décembre': '12'
    };
    // FIN BLOC CORRECTIF

    // Convertit un nom d'onglet ("Janv26", "Fev26"…) en clé mois "YYYY-MM"
    function parseSheetNameToMois(sheetName) {
      var m = /^([A-Za-zéûàê]+)\s*(\d{2,4})$/.exec(String(sheetName || '').trim());
      if (!m) return null;
      var mm = TR4_MOIS_ABBR[m[1].toLowerCase()];
      if (!mm) return null;
      var yy = m[2];
      var yyyy = yy.length === 2 ? '20' + yy : yy;
      return yyyy + '-' + mm;
    }

    // BLOC ADDITIF — Support du format d'onglet "PARC AUTO_Jan", "PARC AUTO_Fev", …
    // (tableau de bord DRT Sfax). Ce format n'inclut pas l'année dans le nom de
    // l'onglet : elle est déduite du titre en cellule A1 de la feuille
    // (ex : "PARC AUTO — CONSOMMATION CARBURANT — JANVIER 2026 — DRT SFAX").
    function resolveSheetMois(sheetName, rows) {
      var direct = parseSheetNameToMois(sheetName);
      if (direct) return direct;
      var m = /^PARC\s*AUTO[_\s-]+([A-Za-zéûàê]+)\s*$/i.exec(String(sheetName || '').trim());
      if (!m) return null;
      var mm = TR4_MOIS_ABBR[m[1].toLowerCase()];
      if (!mm) return null;
      var yyyy = null;
      for (var i = 0; i < Math.min(rows.length, 3) && !yyyy; i++) {
        var cell = String((rows[i] && rows[i][0]) || '');
        var ym = /(20\d{2})/.exec(cell);
        if (ym) yyyy = ym[1];
      }
      if (!yyyy) yyyy = String(new Date().getFullYear());
      return yyyy + '-' + mm;
    }
    // FIN BLOC ADDITIF

    function importHistoriqueCarburant(evt) {
      var file = evt.target.files[0];
      if (!file) return;
      var status = document.getElementById('tr4-import-status');
      if (status) status.textContent = '⏳ Lecture du fichier…';

      var reader = new FileReader();
      reader.onload = function(e) {
        ensureXLSXReadLib(function() {
          try {
            var wb = window.XLSX.read(e.target.result, { type: 'array' });
            var data = getData();
            if (!data) { if (status) status.textContent = '❌ Application non prête, réessayez.'; return; }
            if (!data.suiviCarburant) data.suiviCarburant = [];
            var list = data.suiviCarburant;

            var num = function(v) {
              if (v === '' || v === undefined || v === null || v === '-') return null;
              var n = parseFloat(v);
              return isNaN(n) ? null : n;
            };
            var findCol = function(headerRow, regex) {
              for (var i = 0; i < headerRow.length; i++) {
                // Les en-têtes du fichier contiennent souvent un retour à la ligne
                // (ex: "Quantité Réservoir\r\nDébut du mois (L)") — on le normalise
                // en espace pour que la détection fonctionne quel que soit le format.
                var h = String(headerRow[i] || '').replace(/\s+/g, ' ');
                if (regex.test(h)) return i;
              }
              return -1;
            };

            var monthsDone = 0, rowsImported = 0, rowsSkipped = 0;

            wb.SheetNames.forEach(function(sheetName) {
              var sheet = wb.Sheets[sheetName];
              var rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
              if (!rows.length) return;

              var mois = resolveSheetMois(sheetName, rows);
              if (!mois) return; // ignore "Synthèse Annuelle" / "Taux d'Avancement…" et tout onglet non reconnu

              // BLOC ADDITIF — La ligne d'en-tête n'est pas toujours la 1ère ligne
              // (le format "PARC AUTO_Jan" a un titre en ligne 1 et une ligne
              // vide en ligne 2 avant les en-têtes). On la recherche parmi les
              // 6 premières lignes de la feuille.
              var headerRowIdx = -1, headerRow = null;
              for (var hr = 0; hr < Math.min(rows.length, 6); hr++) {
                var isHeader = rows[hr].some(function(c) { return /immat/i.test(String(c || '').replace(/\s+/g, ' ')); });
                if (isHeader) { headerRowIdx = hr; headerRow = rows[hr]; break; }
              }
              if (headerRowIdx === -1) return; // onglet non reconnu, on l'ignore silencieusement
              // FIN BLOC ADDITIF

              var iImmat  = findCol(headerRow, /immat/i);
              var iQteDeb = findCol(headerRow, /(quantit|qt[ée])\s*.*d.but/i);
              var iIdxDeb = findCol(headerRow, /index.*d.but/i);
              var iQteFin = findCol(headerRow, /(quantit|qt[ée])\s*.*fin/i);
              var iIdxFin = findCol(headerRow, /index.*fin/i);
              // BLOC CORRECTIF — l'ancienne regex ancrée (^ravitaillement) exigeait que la
              // colonne commence EXACTEMENT par "Ravitaillement". Or certains fichiers sources
              // (ex: "Consommation_Carburants_2026...") utilisent un intitulé du type
              // "Total ravitaillement Initial + Hors quota (en DT)", qui ne matchait pas :
              // la colonne n'était jamais trouvée et le ravitaillement restait vide pour tout
              // le fichier. On cherche maintenant "ravitaillement" n'importe où dans l'intitulé,
              // à condition qu'il ne s'agisse pas d'une colonne GOLD/CASH séparée (gérées juste
              // après par iRavitGold/iRavitCash).
              // BLOC CORRECTIF — CONSOMMATION DÉCLARÉE PAR L'UTILISATEUR (et non Agilis) : si le fichier contient la
              // colonne « Consommation déclarée par utilisateur (DT) » (onglet Nov26 et suivants), elle sert de montant
              // consommé du mois (base du Quantité Consommée et du Taux), à la place de « Ravitaillement du mois ».
              // Les colonnes « … Agilis » (montant, solde, taux) sont ignorées. Anciens onglets : comportement inchangé.
              var findColHorsAgilis = function(headerRow, regex) {
                for (var i = 0; i < headerRow.length; i++) {
                  var h = String(headerRow[i] || '').replace(/\s+/g, ' ');
                  if (regex.test(h) && !/agilis/i.test(h)) return i;
                }
                return -1;
              };
              var iConsoDecl = findColHorsAgilis(headerRow, /consommation.*d[ée]clar.*utilisateur/i);
              var iRavit  = iConsoDecl !== -1 ? iConsoDecl : findColHorsAgilis(headerRow, /ravitaillement(?!.*(gold|cash))/i);
              // FIN BLOC CORRECTIF
              // BLOC ADDITIF — Format "PARC AUTO_Jan" : le ravitaillement est
              // réparti en 2 colonnes distinctes "Ravit. GOLD (DT)" / "Ravit. CASH (DT)"
              // au lieu d'une seule colonne "Ravitaillement (DT)". On les additionne.
              var iRavitGold = findCol(headerRow, /ravit.*gold/i);
              var iRavitCash = findCol(headerRow, /ravit.*cash/i);
              // FIN BLOC ADDITIF
              var iSolde  = findColHorsAgilis(headerRow, /solde/i); // CORRECTIF — jamais « Solde restant déclaré Agilis"
              var iObs    = findCol(headerRow, /observation/i);
              // BLOC CORRECTIF (bug Taux Consommation = 0 dans "Suivi index") — le fichier
              // source contient déjà le Prix du Litre, la Quantité consommée et le Taux de
              // consommation calculés (voir feuille "Janv26"…). On les capte désormais à
              // l'import au lieu de les laisser recalculer à l'export via une recherche dans
              // window.parcAuto.data.vehicles (base véhicule non synchronisée avec l'import,
              // qui renvoyait un Prix du Litre vide -> Quantité Consommée forcée à 0 -> Taux à 0
              // pour toutes les lignes, même quand les index étaient correctement saisis).
              var iPrixLitre  = findCol(headerRow, /prix.*litre/i);
              var iQteConso   = findColHorsAgilis(headerRow, /quantit.*consomm/i);
              var iTauxConso  = findColHorsAgilis(headerRow, /taux.*consomm/i); // CORRECTIF — jamais « Taux Consommation Agilis"
              // CORRECTIF — le taux est désormais stocké et exporté en L/100 km (ex. 17,13), comme le classeur.
              // Seuls les anciens exports (en-tête sans "100 km", ratio L/km : 0,1713) sont convertis à l'import.
              var tauxEnL100 = iTauxConso !== -1 && /100\s*km/i.test(String(headerRow[iTauxConso] || ''));
              // FIN BLOC CORRECTIF

              monthsDone++;
              for (var r = headerRowIdx + 1; r < rows.length; r++) {
                var row = rows[r];
                var immat = String(row[iImmat] || '').trim();
                if (!immat || /^immat/i.test(immat)) continue;

                var qteDebut     = iQteDeb !== -1 ? num(row[iQteDeb]) : null;
                var indexDebut   = iIdxDeb !== -1 ? num(row[iIdxDeb]) : null;
                var qteFin       = iQteFin !== -1 ? num(row[iQteFin]) : null;
                var indexFin     = iIdxFin !== -1 ? num(row[iIdxFin]) : null;
                // BLOC ADDITIF — ravitaillement = colonne unique si présente,
                // sinon somme GOLD + CASH (format "PARC AUTO_Jan")
                var ravitaillement;
                if (iRavit !== -1) {
                  ravitaillement = num(row[iRavit]);
                } else if (iRavitGold !== -1 || iRavitCash !== -1) {
                  var rg = iRavitGold !== -1 ? num(row[iRavitGold]) : null;
                  var rc = iRavitCash !== -1 ? num(row[iRavitCash]) : null;
                  ravitaillement = (rg == null && rc == null) ? null : (rg || 0) + (rc || 0);
                } else {
                  ravitaillement = null;
                }
                // FIN BLOC ADDITIF
                var soldeCarte   = iSolde !== -1 ? num(row[iSolde]) : null;
                var observations = iObs !== -1 ? String(row[iObs] || '').trim() : '';
                // BLOC CORRECTIF — valeurs déjà calculées dans le fichier source, conservées
                // telles quelles (voir bloc de détection des colonnes ci-dessus).
                var prixLitreImp  = iPrixLitre !== -1 ? num(row[iPrixLitre]) : null;
                var qteConsoImp   = iQteConso  !== -1 ? num(row[iQteConso])  : null;
                var tauxConsoImp  = iTauxConso !== -1 ? num(row[iTauxConso]) : null;
                if (tauxConsoImp != null && !tauxEnL100) tauxConsoImp = tauxConsoImp * 100; // CORRECTIF : ancien export (ratio) -> L/100 km
                // FIN BLOC CORRECTIF

                // Ligne totalement vide (véhicule non renseigné ce mois-ci) → on l'ignore
                if (indexDebut == null && indexFin == null && qteDebut == null && qteFin == null && !observations) {
                  rowsSkipped++; continue;
                }

                var existing = list.find(function(e) { return e.matricule === immat && e.mois === mois; });
                if (existing) {
                  existing.qteDebut       = qteDebut;
                  existing.indexDebut     = indexDebut;
                  existing.qteFin         = qteFin;
                  existing.indexFin       = indexFin;
                  existing.ravitaillement = ravitaillement;
                  existing.soldeCarte     = soldeCarte;
                  existing.observations   = observations;
                  existing.prixLitre           = prixLitreImp;   // BLOC CORRECTIF
                  existing.quantiteConsommee    = qteConsoImp;    // BLOC CORRECTIF
                  existing.tauxConsommation      = tauxConsoImp;   // BLOC CORRECTIF
                  existing.saisiPar       = 'Import historique (admin)';
                  existing.dateSaisie     = new Date().toISOString();
                } else {
                  list.push({
                    matricule: immat, mois: mois,
                    qteDebut: qteDebut, indexDebut: indexDebut,
                    qteFin: qteFin, indexFin: indexFin,
                    ravitaillement: ravitaillement, soldeCarte: soldeCarte,
                    observations: observations,
                    prixLitre: prixLitreImp, quantiteConsommee: qteConsoImp, tauxConsommation: tauxConsoImp, // BLOC CORRECTIF
                    saisiPar: 'Import historique (admin)', dateSaisie: new Date().toISOString()
                  });
                }
                rowsImported++;
              }
            });

            syncVehiclesKmFromSuiviCarburant(); // BLOC ADDITIF — synchronise le KM avec les index fin importés
            saveData();
            if (status) {
              status.textContent = monthsDone
                ? '✅ ' + rowsImported + ' saisie(s) importée(s) sur ' + monthsDone + ' mois détecté(s)' +
                  (rowsSkipped ? ' (' + rowsSkipped + ' lignes vides ignorées)' : '') + '.'
                : '❌ Aucun onglet mensuel reconnu dans ce fichier (attendu : Janv26, Fev26, … ou PARC AUTO_Jan, PARC AUTO_Fev, …).';
            }
            renderCarburantTable(document.getElementById('tr4-search') ? document.getElementById('tr4-search').value : '');
            evt.target.value = ''; // permet de réimporter le même fichier si besoin
          } catch (err) {
            console.error('[TR4 import historique]', err);
            if (status) status.textContent = '❌ Erreur de lecture du fichier — ' + err.message;
          }
        });
      };
      reader.readAsArrayBuffer(file);
    }
    // FIN BLOC ADDITIF — Import historique complet

    // ── Patch showTab (composé avec le patch existant, sans le remplacer) ──
    function patchShowTabCarburant() {
      var pa = window.parcAuto;
      if (!pa || typeof pa.showTab !== 'function') { setTimeout(patchShowTabCarburant, 500); return; }
      var prevShowTab = pa.showTab.bind(pa);
      pa.showTab = function(tabName) {
        prevShowTab(tabName);
        var bc = document.getElementById('breadcrumb-current');
        var tab = document.getElementById('tab-carburant');
        if (tabName === 'carburant') {
          if (bc) bc.textContent = 'Suivi Carburant';
          if (tab) tab.classList.add('active');
          renderCarburantTable(document.getElementById('tr4-search') ? document.getElementById('tr4-search').value : '');
        } else if (tab) {
          tab.classList.remove('active');
        }
      };
    }

    injectNavItem();
    injectTabContent();
    patchShowTabCarburant();
  }
  // FIN BLOC ADDITIF — ONGLET ADMIN "SUIVI CARBURANT"

  // ══════════════════════════════════════════════════════════
  // BLOC ADDITIF — ONGLET ADMIN "SUIVI INDEX G.ELECTROGENE"
  // Module totalement isolé et séparé du module Suivi Carburant
  // ci-dessus (aucune fonction/variable partagée, aucune modification
  // du module Carburant ni de Demande de Travaux). Même principe :
  // 12 mois, saisie du mois qui affiche la valeur reportée du mois
  // précédent (Charge Mois Précédent / Situation Mois Précédent).
  // Stockage : data.suiviGE (tableau, un enregistrement par site/mois).
  // ══════════════════════════════════════════════════════════
  function initSuiviIndexGEAdminTab() {
    function injectNavItem() {
      var navItems = document.querySelectorAll('.nav-item[data-nav]');
      if (!navItems.length) { setTimeout(injectNavItem, 500); return; }
      if (document.querySelector('.nav-item[data-nav="suivige"]')) return;

      var refNav = document.querySelector('.nav-item[data-nav="carburant"]')
                || document.querySelector('.nav-item[data-nav="travaux"]')
                || navItems[navItems.length - 1];
      var navItem = document.createElement('div');
      navItem.className = 'nav-item';
      navItem.setAttribute('data-nav', 'suivige');
      navItem.innerHTML = '<span class="nav-icon">🔌</span><span class="nav-label">Suivi Index G.Electrogène</span>';
      refNav.parentNode.insertBefore(navItem, refNav.nextSibling);

      navItem.addEventListener('click', function() {
        if (!checkGEAccess()) return;
        if (window.parcAuto && typeof window.parcAuto.showTab === 'function') {
          window.parcAuto.showTab('suivige');
        }
        renderGETable(document.getElementById('tr5-search') ? document.getElementById('tr5-search').value : '');
      });
    }

    function injectTabContent() {
      if (document.getElementById('tab-suivige')) return;
      var tabContainer = document.querySelector('.tab-content')
        || document.querySelector('#tab-dashboard')
        || document.querySelector('[id^="tab-"]');
      if (!tabContainer) { setTimeout(injectTabContent, 500); return; }

      var tabEl = document.createElement('div');
      tabEl.id = 'tab-suivige';
      tabEl.className = 'tab-content';
      tabEl.innerHTML = `
        <div class="tr2-admin-header">
          <h2>🔌 Suivi Index G.Electrogène — Situation Gazoil</h2>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <input type="file" id="tr5-import-input" accept=".xlsx,.xls" style="display:none">
            <button class="tr2-export-btn" id="tr5-import-btn" style="background:#0EA5B7">📥 Importer historique (12 mois)</button>
            <button class="tr2-export-btn" id="tr5-export-btn">📊 Exporter Excel</button>
          </div>
        </div>
        <div id="tr5-import-status" style="font-size:12.5px;color:#475569;margin:-6px 0 10px"></div>
        <div class="tr2-filter-bar">
          <input type="month" class="tr2-search" id="tr5-mois-filter" style="max-width:170px">
          <input type="text" class="tr2-search" id="tr5-search" placeholder="🔍 Rechercher (site, mois)…">
        </div>
        <div class="tr2-table-scroll-hint">👉 Faites défiler le tableau vers la droite pour voir toutes les colonnes (Mois et Site restent visibles)</div>
        <div class="tr2-table-wrap tr2-sticky-cols" style="overflow-x:auto">
          <table class="tr2-table" style="min-width:1500px">
            <thead>
              <tr>
                <th>Mois</th><th>Site</th><th>Puiss (kVA)</th><th>N° Carte</th>
                <th>Charge Précéd. (DT)</th><th>Charge Précéd. (L)</th>
                <th>Charge Cours (DT)</th><th>Charge Cours (L)</th>
                <th>Sortie (DT)</th><th>Sortie (L)</th>
                <th>Restant Carte (DT)</th><th>Restant Carte (L)</th>
                <th>Sit. Précéd. (L)</th><th>Ravit. (L)</th>
                <th>Heures Marche</th><th>Conso/H (L)</th><th>Conso/Mois (L)</th>
                <th>Restant Gazoil (L)</th><th>Observations</th><th>Actions</th>
              </tr>
            </thead>
            <tbody id="tr5-tbody"></tbody>
          </table>
        </div>`;
      tabContainer.parentNode.insertBefore(tabEl, tabContainer.nextSibling);

      document.getElementById('tr5-search').addEventListener('input', function() {
        renderGETable(this.value);
      });
      document.getElementById('tr5-mois-filter').addEventListener('change', function() {
        renderGETable(document.getElementById('tr5-search') ? document.getElementById('tr5-search').value : '');
      });
      document.getElementById('tr5-export-btn').addEventListener('click', exportGEExcel);
      document.getElementById('tr5-import-btn').addEventListener('click', function() {
        if (!confirm('Importer ce fichier va ajouter/mettre à jour les saisies Suivi Index G.Electrogène pour tous les mois détectés (les saisies existantes pour les mêmes sites/mois seront remplacées). Continuer ?')) return;
        document.getElementById('tr5-import-input').click();
      });
      document.getElementById('tr5-import-input').addEventListener('change', importHistoriqueGE);
    }

    function getSuiviGE() {
      var data = getData();
      return (data && data.suiviGE) ? data.suiviGE : [];
    }

    function deleteGEEntry(site, mois) {
      var data = getData();
      if (!data || !data.suiviGE) return;
      var idx = data.suiviGE.findIndex(function(e) { return e.site === site && e.mois === mois; });
      if (idx !== -1) data.suiviGE.splice(idx, 1);
      saveData();
    }

    function updateGEEntry(site, mois, patch) {
      var data = getData();
      if (!data || !data.suiviGE) return false;
      var entry = data.suiviGE.find(function(e) { return e.site === site && e.mois === mois; });
      if (!entry) return false;
      Object.keys(patch).forEach(function(k) { entry[k] = patch[k]; });
      saveData();
      return true;
    }

    function editGEEntryPrompt(site, mois) {
      var data = getData();
      var entry = (data && data.suiviGE) ? data.suiviGE.find(function(e){ return e.site === site && e.mois === mois; }) : null;
      if (!entry) return;
      var sortieL = prompt('Sortie carte (L) pour ' + site + ' (' + mois + ') :', entry.sortieL != null ? entry.sortieL : '');
      if (sortieL === null) return;
      var ravitL = prompt('Ravitaillement gazoil (L) pour ' + site + ' (' + mois + ') :', entry.ravitL != null ? entry.ravitL : '');
      if (ravitL === null) return;
      var nbrH = prompt('Nombre heures de marche pour ' + site + ' (' + mois + ') :', entry.nbrH != null ? entry.nbrH : '');
      if (nbrH === null) return;
      var consH = prompt('Consommation par heure (L) pour ' + site + ' (' + mois + ') :', entry.consH != null ? entry.consH : '');
      if (consH === null) return;
      var obs = prompt('Observations pour ' + site + ' (' + mois + ') :', entry.observations || '');
      if (obs === null) return;

      var sL = sortieL === '' ? null : parseFloat(sortieL);
      var rL = ravitL === '' ? null : parseFloat(ravitL);
      var nH = nbrH === '' ? null : parseFloat(nbrH);
      var cH = consH === '' ? null : parseFloat(consH);
      var consMois = (nH != null && cH != null) ? nH * cH : entry.consMois;
      var restantGazoil = (entry.sitPrecL != null && rL != null && consMois != null)
        ? entry.sitPrecL + rL - consMois
        : entry.restantGazoilL;

      updateGEEntry(site, mois, {
        sortieL: sL, ravitL: rL, nbrH: nH, consH: cH,
        consMois: consMois, restantGazoilL: restantGazoil,
        observations: obs
      });
    }

    function renderGETable(search) {
      var tbody = document.getElementById('tr5-tbody');
      if (!tbody) return;
      var list = getSuiviGE().slice().sort(function(a,b){
        if (a.mois !== b.mois) return a.mois < b.mois ? 1 : -1;
        return (a.site||'').localeCompare(b.site||'');
      });
      var moisFilterEl = document.getElementById('tr5-mois-filter');
      var moisFilter = moisFilterEl ? moisFilterEl.value : '';
      if (moisFilter) list = list.filter(function(e) { return e.mois === moisFilter; });

      var q = (search||'').trim().toLowerCase();
      if (q) {
        list = list.filter(function(e) {
          return (e.site||'').toLowerCase().indexOf(q) !== -1 ||
                 (e.mois||'').toLowerCase().indexOf(q) !== -1;
        });
      }
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center;color:#94a3b8;padding:20px">Aucune saisie pour le moment.</td></tr>';
        return;
      }
      var fmt = function(n) { return n != null ? Number(n).toLocaleString('fr-FR', {maximumFractionDigits: 2}) : ''; };
      tbody.innerHTML = list.map(function(e) {
        return '<tr>' +
          '<td>' + (e.mois||'') + '</td>' +
          '<td>' + (e.site||'') + '</td>' +
          '<td>' + (e.puiss != null ? e.puiss : '') + '</td>' +
          '<td>' + (e.carte||'') + '</td>' +
          '<td>' + fmt(e.chargePrecDT) + '</td>' +
          '<td>' + fmt(e.chargePrecL) + '</td>' +
          '<td>' + fmt(e.chargeCoursDT) + '</td>' +
          '<td>' + fmt(e.chargeCoursL) + '</td>' +
          '<td>' + fmt(e.sortieDT) + '</td>' +
          '<td>' + fmt(e.sortieL) + '</td>' +
          '<td>' + fmt(e.restantCarteDT) + '</td>' +
          '<td>' + fmt(e.restantCarteL) + '</td>' +
          '<td>' + fmt(e.sitPrecL) + '</td>' +
          '<td>' + fmt(e.ravitL) + '</td>' +
          '<td>' + fmt(e.nbrH) + '</td>' +
          '<td>' + fmt(e.consH) + '</td>' +
          '<td>' + fmt(e.consMois) + '</td>' +
          '<td>' + fmt(e.restantGazoilL) + '</td>' +
          '<td>' + (e.observations||'') + '</td>' +
          '<td style="white-space:nowrap">' +
            '<button type="button" class="tr5-edit-btn" data-site="' + (e.site||'') + '" data-mois="' + (e.mois||'') + '" title="Modifier cette saisie" style="background:#DBEAFE;color:#1e40af;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit;margin:2px 4px 2px 0">✏️ Modifier</button>' +
            '<button type="button" class="tr5-del-btn" data-site="' + (e.site||'') + '" data-mois="' + (e.mois||'') + '" title="Supprimer cette saisie" style="background:#FEE2E2;color:#991b1b;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit">🗑️ Supprimer</button>' +
          '</td>' +
          '</tr>';
      }).join('');

      tbody.querySelectorAll('.tr5-edit-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          editGEEntryPrompt(btn.getAttribute('data-site'), btn.getAttribute('data-mois'));
          renderGETable(document.getElementById('tr5-search') ? document.getElementById('tr5-search').value : '');
        });
      });
      tbody.querySelectorAll('.tr5-del-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var site = btn.getAttribute('data-site'), mois = btn.getAttribute('data-mois');
          if (!confirm('Supprimer la saisie G.Electrogène de ' + site + ' pour ' + mois + ' ?\n⚠️ Cette action est irréversible.')) return;
          deleteGEEntry(site, mois);
          renderGETable(document.getElementById('tr5-search') ? document.getElementById('tr5-search').value : '');
        });
      });
    }

    // ── Export Excel stylé (même charte que Suivi Carburant) ──
    var TR5_XLS_HEADERS = [
      'SITE', 'PUISS (kVA)', 'N° CARTE AGILIS',
      'Charge Précéd.\n(DT)', 'Charge Précéd.\n(L)', 'Charge Cours\n(DT)', 'Charge Cours\n(L)',
      'Total Charge\n(DT)', 'Total Charge\n(L)', 'Sortie\n(DT)', 'Sortie\n(L)',
      'Restant Carte\n(DT)', 'Restant Carte\n(L)', 'Situation Précéd.\n(L)', 'Ravitaillement\n(L)',
      'Total Gazoil\n(L)', 'Heures Marche\n/Mois', 'Conso/H\n(L)', 'Conso/Mois\n(L)',
      'Restant Gazoil\n(L)', 'Observations'
    ];
    var TR5_XLS_WIDTHS = [18, 11, 20, 11, 11, 11, 11, 11, 11, 9, 9, 12, 12, 13, 11, 12, 12, 9, 11, 13, 22];
    var TR5_HEADER_FILL = 'FF1E3A5F';
    var TR5_ROW_FILL_ALT = 'FFF1F5F9';
    var TR5_BORDER_COLOR = 'FFE2E8F0';

    function tr5ThinBorder() {
      var side = { style: 'thin', color: { argb: TR5_BORDER_COLOR } };
      return { top: side, bottom: side, left: side, right: side };
    }

    function buildGESheet(workbook, sheetName, list) {
      var ws = workbook.addWorksheet(sheetName, { views: [{ state: 'frozen', xSplit: 1, ySplit: 1, showGridLines: false }] });
      ws.columns = TR5_XLS_WIDTHS.map(function(w) { return { width: w }; });

      var headerRow = ws.addRow(TR5_XLS_HEADERS);
      headerRow.height = 34;
      headerRow.eachCell(function(cell) {
        cell.font = { name: 'Calibri', size: 9.5, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TR5_HEADER_FILL } };
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = tr5ThinBorder();
      });

      list.forEach(function(e, idx) {
        var r = idx + 2;
        var row = ws.addRow([
          e.site || '', e.puiss != null ? e.puiss : '', e.carte || '',
          e.chargePrecDT != null ? e.chargePrecDT : '-', e.chargePrecL != null ? e.chargePrecL : '-',
          e.chargeCoursDT != null ? e.chargeCoursDT : '-', e.chargeCoursL != null ? e.chargeCoursL : '-',
          { formula: 'IF(AND(ISNUMBER(D' + r + '),ISNUMBER(F' + r + ')),D' + r + '+F' + r + ',"-")' },
          { formula: 'IF(AND(ISNUMBER(E' + r + '),ISNUMBER(G' + r + ')),E' + r + '+G' + r + ',"-")' },
          e.sortieDT != null ? e.sortieDT : '-', e.sortieL != null ? e.sortieL : '-',
          { formula: 'IF(AND(ISNUMBER(H' + r + '),ISNUMBER(J' + r + ')),H' + r + '-J' + r + ',"-")' },
          { formula: 'IF(AND(ISNUMBER(I' + r + '),ISNUMBER(K' + r + ')),I' + r + '-K' + r + ',"-")' },
          e.sitPrecL != null ? e.sitPrecL : '-', e.ravitL != null ? e.ravitL : '-',
          { formula: 'IF(AND(ISNUMBER(N' + r + '),ISNUMBER(O' + r + ')),N' + r + '+O' + r + ',"-")' },
          e.nbrH != null ? e.nbrH : '-', e.consH != null ? e.consH : '-',
          e.consMois != null ? e.consMois : { formula: 'IF(AND(ISNUMBER(Q' + r + '),ISNUMBER(R' + r + ')),Q' + r + '*R' + r + ',"-")' },
          e.restantGazoilL != null ? e.restantGazoilL : { formula: 'IF(AND(ISNUMBER(P' + r + '),ISNUMBER(S' + r + ')),P' + r + '-S' + r + ',"-")' },
          e.observations || ''
        ]);

        var isAlt = idx % 2 === 1;
        row.eachCell({ includeEmpty: true }, function(cell, colNum) {
          cell.font = { name: 'Calibri', size: 9.5, color: { argb: 'FF1E293B' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isAlt ? TR5_ROW_FILL_ALT : 'FFFFFFFF' } };
          cell.border = tr5ThinBorder();
          cell.alignment = { vertical: 'middle', horizontal: colNum <= 3 ? 'left' : 'center' };
          if (colNum >= 4 && colNum <= 13) cell.numFmt = '#,##0.00';
          if (colNum >= 14 && colNum <= 20) cell.numFmt = '#,##0.00';
        });
      });
      return ws;
    }

    function downloadGEWorkbook(list, filenamePrefix) {
      if (!list.length) {
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
          window.parcAuto.showToast('Aucune donnée Suivi Index G.Electrogène à exporter', 'error');
        return;
      }
      var sorted = list.slice().sort(function(a, b) {
        if (a.mois !== b.mois) return a.mois < b.mois ? -1 : 1;
        return (a.site || '').localeCompare(b.site || '');
      });
      ensureExcelJSLib(function() {
        try {
          var byMois = {};
          sorted.forEach(function(e) { (byMois[e.mois] = byMois[e.mois] || []).push(e); });
          var workbook = new window.ExcelJS.Workbook();
          workbook.creator = 'Parc Auto DRT Sfax — Tunisie Telecom';
          Object.keys(byMois).sort().forEach(function(mois) {
            buildGESheet(workbook, moisToSheetName(mois), byMois[mois]);
          });
          workbook.xlsx.writeBuffer().then(function(buffer) {
            var blob = new Blob([buffer], { type: 'application/octet-stream' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = filenamePrefix + '_' + new Date().toISOString().slice(0, 10) + '.xlsx';
            a.click();
            URL.revokeObjectURL(url);
          });
        } catch (e) {
          console.warn('[TR5 export xlsx]', e);
          if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
            window.parcAuto.showToast('Erreur lors de la génération du fichier Excel', 'error');
        }
      });
    }

    function exportGEExcel() {
      downloadGEWorkbook(getSuiviGE(), 'suivi_index_ge');
    }

    // ── Import historique (fichier 12 mois, colonnes fixes SITE…RESTANT GAZOIL) ──
    var TR5_MOIS_ABBR = {
      'janv': '01', 'jan': '01', 'fev': '02', 'févr': '02', 'fevr': '02', 'mars': '03', 'mar': '03',
      'avril': '04', 'avr': '04', 'mai': '05', 'juin': '06', 'juil': '07', 'juillet': '07',
      'aout': '08', 'août': '08', 'sept': '09', 'sep': '09', 'septembre': '09', 'oct': '10', 'octobre': '10',
      'nov': '11', 'novembre': '11', 'dec': '12', 'déc': '12', 'decembre': '12', 'décembre': '12'
    };
    function parseSheetNameToMoisGE(sheetName) {
      var m = /^([A-Za-zéûàê]+)\s*(\d{2,4})$/.exec(String(sheetName || '').trim());
      if (!m) return null;
      var mm = TR5_MOIS_ABBR[m[1].toLowerCase()];
      if (!mm) return null;
      var yy = m[2];
      var yyyy = yy.length === 2 ? '20' + yy : yy;
      return yyyy + '-' + mm;
    }

    function importHistoriqueGE(evt) {
      var file = evt.target.files[0];
      if (!file) return;
      var status = document.getElementById('tr5-import-status');
      if (status) status.textContent = '⏳ Lecture du fichier…';

      var reader = new FileReader();
      reader.onload = function(e) {
        ensureXLSXReadLibGE(function() {
          try {
            var wb = window.XLSX.read(e.target.result, { type: 'array' });
            var data = getData();
            if (!data) { if (status) status.textContent = '❌ Application non prête, réessayez.'; return; }
            if (!data.suiviGE) data.suiviGE = [];
            var list = data.suiviGE;

            var num = function(v) {
              if (v === '' || v === undefined || v === null || v === '-') return null;
              var n = parseFloat(v);
              return isNaN(n) ? null : n;
            };

            var monthsDone = 0, rowsImported = 0, rowsSkipped = 0;

            wb.SheetNames.forEach(function(sheetName) {
              var sheet = wb.Sheets[sheetName];
              var rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
              if (!rows.length) return;

              var mois = parseSheetNameToMoisGE(sheetName);
              if (!mois) return;

              // Colonnes fixes (A…T), en-tête sur 2 lignes : on cherche la ligne
              // dont la 1ère colonne vaut "SITE" (insensible à la casse).
              var headerRowIdx = -1;
              for (var hr = 0; hr < Math.min(rows.length, 10); hr++) {
                if (/^site$/i.test(String((rows[hr] && rows[hr][0]) || '').trim())) { headerRowIdx = hr; break; }
              }
              if (headerRowIdx === -1) return; // onglet non reconnu (ex: Recapitulatif_Annuel), ignoré

              var dataStart = headerRowIdx + 2; // +1 = ligne sous-en-tête DINAR/LITRE, +1 = 1ère ligne de données
              monthsDone++;

              for (var r = dataStart; r < rows.length; r++) {
                var row = rows[r];
                var site = String(row[0] || '').trim();
                if (!site || /^total$/i.test(site)) continue;

                var puiss = num(row[1]);
                var carte = String(row[2] || '').trim();
                var chargePrecDT = num(row[3]), chargePrecL = num(row[4]);
                var chargeCoursDT = num(row[5]), chargeCoursL = num(row[6]);
                var sortieDT = num(row[9]), sortieL = num(row[10]);
                var restantCarteDT = num(row[11]), restantCarteL = num(row[12]);
                var sitPrecL = num(row[13]);
                var ravitL = num(row[14]);
                var nbrH = num(row[16]);
                var consH = num(row[17]);
                var consMois = num(row[18]);
                var restantGazoilL = num(row[19]);

                if (chargePrecDT == null && chargeCoursDT == null && sitPrecL == null &&
                    ravitL == null && nbrH == null) { rowsSkipped++; continue; }

                var totalChargeDT = (chargePrecDT != null && chargeCoursDT != null) ? chargePrecDT + chargeCoursDT : null;
                var totalChargeL  = (chargePrecL  != null && chargeCoursL  != null) ? chargePrecL  + chargeCoursL  : null;
                if (restantCarteDT == null && totalChargeDT != null && sortieDT != null) restantCarteDT = totalChargeDT - sortieDT;
                if (restantCarteL  == null && totalChargeL  != null && sortieL  != null) restantCarteL  = totalChargeL  - sortieL;
                if (consMois == null && nbrH != null && consH != null) consMois = nbrH * consH;
                if (restantGazoilL == null && sitPrecL != null && ravitL != null && consMois != null)
                  restantGazoilL = sitPrecL + ravitL - consMois;

                var existing = list.find(function(e) { return e.site === site && e.mois === mois; });
                var payload = {
                  site: site, mois: mois, puiss: puiss, carte: carte,
                  chargePrecDT: chargePrecDT, chargePrecL: chargePrecL,
                  chargeCoursDT: chargeCoursDT, chargeCoursL: chargeCoursL,
                  totalChargeDT: totalChargeDT, totalChargeL: totalChargeL,
                  sortieDT: sortieDT, sortieL: sortieL,
                  restantCarteDT: restantCarteDT, restantCarteL: restantCarteL,
                  sitPrecL: sitPrecL, ravitL: ravitL,
                  nbrH: nbrH, consH: consH, consMois: consMois, restantGazoilL: restantGazoilL,
                  observations: '',
                  saisiPar: 'Import historique (admin)', dateSaisie: new Date().toISOString()
                };
                if (existing) { Object.keys(payload).forEach(function(k) { existing[k] = payload[k]; }); }
                else { list.push(payload); }
                rowsImported++;
              }
            });

            saveData();
            if (status) {
              status.textContent = monthsDone
                ? '✅ ' + rowsImported + ' saisie(s) importée(s) sur ' + monthsDone + ' mois détecté(s)' +
                  (rowsSkipped ? ' (' + rowsSkipped + ' lignes vides ignorées)' : '') + '.'
                : '❌ Aucun onglet mensuel reconnu dans ce fichier (attendu : Janv26, Fev26, … avec colonne SITE).';
            }
            renderGETable(document.getElementById('tr5-search') ? document.getElementById('tr5-search').value : '');
            evt.target.value = '';
          } catch (err) {
            console.error('[TR5 import historique]', err);
            if (status) status.textContent = '❌ Erreur de lecture du fichier — ' + err.message;
          }
        });
      };
      reader.readAsArrayBuffer(file);
    }

    var _tr5XlsxReadLoading = null;
    function ensureXLSXReadLibGE(cb) {
      if (window.XLSX) { cb(); return; }
      if (_tr5XlsxReadLoading) { _tr5XlsxReadLoading.push(cb); return; }
      _tr5XlsxReadLoading = [cb];
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      s.onload = function() {
        var cbs = _tr5XlsxReadLoading || [];
        _tr5XlsxReadLoading = null;
        cbs.forEach(function(f) { f(); });
      };
      s.onerror = function() {
        _tr5XlsxReadLoading = null;
        var status = document.getElementById('tr5-import-status');
        if (status) status.textContent = '❌ Impossible de charger la librairie Excel (vérifiez la connexion internet)';
      };
      document.head.appendChild(s);
    }

    function patchShowTabGE() {
      var pa = window.parcAuto;
      if (!pa || typeof pa.showTab !== 'function') { setTimeout(patchShowTabGE, 500); return; }
      var prevShowTab = pa.showTab.bind(pa);
      pa.showTab = function(tabName) {
        prevShowTab(tabName);
        var bc = document.getElementById('breadcrumb-current');
        var tab = document.getElementById('tab-suivige');
        if (tabName === 'suivige') {
          if (!isGEDevice()) {
            // Accès non autorisé sur cet appareil pour ce module : écran non affiché.
            if (tab) tab.classList.remove('active');
            return;
          }
          if (bc) bc.textContent = 'Suivi Index G.Electrogène';
          if (tab) tab.classList.add('active');
          renderGETable(document.getElementById('tr5-search') ? document.getElementById('tr5-search').value : '');
        } else if (tab) {
          tab.classList.remove('active');
        }
      };
    }

    injectNavItem();
    injectTabContent();
    patchShowTabGE();
  }
  // FIN BLOC ADDITIF — ONGLET ADMIN "SUIVI INDEX G.ELECTROGENE"

  // ══════════════════════════════════════════════════════════
  // BLOC ADDITIF — SUIVI CARBURANT (admin) : MODIFICATION EN DIRECT (temps réel)
  // Transforme les cases du tableau « Index saisis » en champs modifiables pour TOUTES les
  // saisies de tous les utilisateurs : Qté Début, Index Début, Qté Fin, Index Fin,
  // Ravitaillement, Solde Carte, Observations. Chaque modification est enregistrée
  // automatiquement (≈ 0,7 s après la frappe, ou dès qu'on quitte la case) et synchronisée
  // via saveData() ; le KM du Parc Véhicules et la Distance sont recalculés aussitôt.
  // Garde-fou conservé : Index Fin ne peut pas être inférieur à Index Début.
  // ══════════════════════════════════════════════════════════
  function tr4LiveEdit(tbody) {
    if (!tbody) return;
    var FIELDS = [
      { col: 3,  key: 'qteDebut',       num: true  },
      { col: 4,  key: 'indexDebut',     num: true  },
      { col: 5,  key: 'qteFin',         num: true  },
      { col: 6,  key: 'indexFin',       num: true  },
      { col: 7,  key: 'ravitaillement', num: true  },
      { col: 8,  key: 'soldeCarte',     num: true  },
      { col: 10, key: 'observations',   num: false }
    ];
    function findEntry(mat, mois) {
      var d = getData();
      return (d && Array.isArray(d.suiviCarburant))
        ? d.suiviCarburant.find(function (e) { return e.matricule === mat && e.mois === mois; }) : null;
    }
    function hhmmss() { return new Date().toLocaleTimeString('fr-FR'); }
    tbody.querySelectorAll('tr').forEach(function (tr) {
      var del = tr.querySelector('.tr4-del-btn');
      if (!del) return;
      var mat = del.getAttribute('data-mat'), mois = del.getAttribute('data-mois');
      var entry0 = findEntry(mat, mois);
      if (!entry0) return;
      var tds = tr.children;
      var editBtn = tr.querySelector('.tr4-edit-btn');
      if (editBtn) editBtn.style.display = 'none'; // remplacé par l'édition directe dans les cases
      var status = document.createElement('div');
      status.style.cssText = 'font-size:11px;margin-top:3px;min-height:14px;color:#64748b';
      del.parentNode.appendChild(status);
      FIELDS.forEach(function (f) {
        var td = tds[f.col];
        if (!td) return;
        var inp = document.createElement('input');
        inp.type = f.num ? 'number' : 'text';
        if (f.num) inp.step = 'any';
        inp.value = entry0[f.key] != null ? entry0[f.key] : '';
        inp.style.cssText = 'width:' + (f.num ? '88px' : '150px') + ';padding:6px 7px;border:1.5px solid #cbd5e1;' +
          'border-radius:7px;font-size:13px;font-family:inherit;background:#fff;';
        td.textContent = '';
        td.appendChild(inp);
        var timer = null;
        function commit() {
          clearTimeout(timer);
          var entry = findEntry(mat, mois);
          if (!entry) { status.style.color = '#dc2626'; status.textContent = '❌ Saisie introuvable (supprimée ?)'; return; }
          var raw = String(inp.value).trim(), val;
          if (f.num) {
            if (raw === '') val = null;
            else {
              val = parseFloat(raw);
              if (isNaN(val)) { inp.style.borderColor = '#dc2626'; status.style.color = '#dc2626'; status.textContent = '❌ Valeur invalide'; return; }
            }
          } else { val = inp.value; }
          var deb = (f.key === 'indexDebut') ? val : entry.indexDebut;
          var fin = (f.key === 'indexFin')   ? val : entry.indexFin;
          if (deb != null && fin != null && fin < deb) {
            inp.style.borderColor = '#dc2626';
            status.style.color = '#dc2626';
            status.textContent = '❌ Index fin < index début — non enregistré';
            return;
          }
          inp.style.borderColor = '#cbd5e1';
          var cur = entry[f.key];
          if ((cur == null ? '' : cur) === (val == null ? '' : val)) { status.textContent = ''; return; } // rien changé
          entry[f.key] = val;
          entry._maj = Date.now(); // horodatage pour la fusion cloud (évite l'écrasement)
          entry.quantiteConsommee = null; entry.tauxConsommation = null; // recalculés à l'export
          try { syncVehiclesKmFromSuiviCarburant(); } catch (e) {}
          saveData();
          if (tds[9]) tds[9].textContent = (entry.indexFin != null && entry.indexDebut != null) ? (entry.indexFin - entry.indexDebut) : '';
          inp.style.background = '#ecfdf5';
          setTimeout(function () { inp.style.background = '#fff'; }, 900);
          status.style.color = '#15803d';
          status.textContent = '✅ Enregistré ' + hhmmss();
        }
        inp.addEventListener('input', function () {
          status.style.color = '#64748b'; status.textContent = '⏳ …';
          clearTimeout(timer); timer = setTimeout(commit, 700);
        });
        inp.addEventListener('change', commit);
        inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); inp.blur(); } });
      });
    });
  }
  // FIN BLOC ADDITIF — modification en direct

  // ── Utilitaires ──────────────────────────────────────────
  function formatDate(str) {
    if (!str) return '-';
    try {
      var d = new Date(str);
      if (isNaN(d)) return str;
      return d.toLocaleDateString('fr-FR');
    } catch(e) { return str; }
  }

  // ── Logo Tunisie Telecom (image réelle base64) ──
  var TT_LOGO_SVG = '<img src="data:image/png;base64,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" width="80" height="55" style="object-fit:contain;display:block;" alt="Tunisie Telecom" />';

  // ── Fonction d'impression partagée (utilisateur + validateur + admin) ──
  function printDemandeShared(d) {
    var km = parseInt(d.indexKm||0).toLocaleString('fr-FR');
    var isOk  = d.statut === 'VALIDÉE';
    var isKo  = d.statut === 'REJETÉE';
    var statutColor = isOk ? '#27AE60' : isKo ? '#C0392B' : '#E67E22';
    var statutBg    = isOk ? '#D1FAE5' : isKo ? '#FEE2E2' : '#FEF3E2';
    var statutLabel = isOk ? '✅ DEMANDE VALIDÉE' : isKo ? '❌ DEMANDE REJETÉE' : '⏳ EN ATTENTE';
    var now = new Date();
    var dateImpression = now.toLocaleDateString('fr-FR') + ' à ' + now.toLocaleTimeString('fr-FR', {hour:'2-digit',minute:'2-digit'});

    // Bandeau statut final (visible seulement si validée ou rejetée)
    var statutBanner = (isOk || isKo)
      ? '<div style="background:' + statutBg + ';border:2.5px solid ' + statutColor + ';border-radius:10px;padding:14px 20px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;">' +
          '<div>' +
            '<div style="font-size:18px;font-weight:900;color:' + statutColor + ';letter-spacing:1px;">' + statutLabel + '</div>' +
            (d.validePar ? '<div style="font-size:12px;color:#374151;margin-top:3px;">Par : <strong>' + avecCivilite(d.validePar) + '</strong>' + (d.valideParTitre || getTitreValidateur(d.validePar) ? ' <span style=\"color:#64748b;font-size:11px;\">(' + (d.valideParTitre || getTitreValidateur(d.validePar)) + ')</span>' : '') + (d.dateTraitement ? '  —  Le ' + formatDate(d.dateTraitement) : '') + '</div>' : '') +
            (isKo && d.commentaire ? '<div style="font-size:12px;color:#991b1b;margin-top:4px;">Motif : ' + d.commentaire + '</div>' : '') +
          '</div>' +
          '<div style="font-size:40px;line-height:1;">' + (isOk ? '✅' : '❌') + '</div>' +
        '</div>'
      : '';

    var iframeContent = '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>' +
      'body{font-family:Arial,sans-serif;color:#1e293b;margin:0;padding:24px;}' +
      '.pg{max-width:720px;margin:0 auto;}' +
      '.entete{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;background:#003087;border-radius:10px 10px 0 0;margin-bottom:0;}' +
      '.entete-centre{text-align:center;flex:1;}' +
      '.entete-titre{font-size:16px;font-weight:900;color:#fff;letter-spacing:.5px;}' +
      '.entete-sous{font-size:11px;color:#94a3b8;margin-top:3px;}' +
      '.entete-num{background:#E2701A;color:#fff;padding:5px 16px;border-radius:20px;font-size:13px;font-weight:800;white-space:nowrap;}' +
      '.sous-entete{background:#E2701A;color:#fff;text-align:center;padding:6px;font-size:10px;font-weight:700;letter-spacing:1px;margin-bottom:16px;border-radius:0 0 6px 6px;}' +
      '.sec{border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin-bottom:14px;}' +
      '.row{display:flex;border-bottom:1px solid #f1f5f9;}' +
      '.row:last-child{border-bottom:none;}' +
      '.cell{flex:1;padding:9px 13px;}' +
      '.lbl{font-size:9px;text-transform:uppercase;color:#94a3b8;letter-spacing:.5px;margin-bottom:2px;}' +
      '.val{font-size:13px;font-weight:600;}' +
      '.nat-box{background:#FEF3E2;border-left:4px solid #E2701A;padding:12px 16px;margin-bottom:14px;border-radius:0 8px 8px 0;}' +
      '.nat-box .l{font-size:9px;text-transform:uppercase;color:#92400e;font-weight:700;margin-bottom:4px;}' +
      '.nat-box .v{font-size:13px;line-height:1.6;}' +
      '.foot{text-align:center;font-size:9px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:10px;margin-top:4px;}' +
      '.no-print{text-align:center;margin-bottom:16px;}' +
      '.pbtn{background:#003087;color:#fff;border:none;padding:10px 28px;border-radius:8px;font-size:14px;cursor:pointer;margin-right:8px;font-weight:700;}' +
      '.cbtn{background:#f1f5f9;color:#374151;border:none;padding:10px 28px;border-radius:8px;font-size:14px;cursor:pointer;}' +
      '@media print{.no-print{display:none!important;}}' +
      '</style></head><body>' +

      '<div class="no-print">' +
        '<button class="pbtn" onclick="window.print()">🖨️ Imprimer</button>' +
        '<button class="cbtn" onclick="parent.document.getElementById(\'tr2-prt-wrap\').remove()">✕ Fermer</button>' +
      '</div>' +

      '<div class="pg">' +
        // En-tête avec logo
        '<div class="entete">' +
          '<div>' + TT_LOGO_SVG + '</div>' +
          '<div class="entete-centre">' +
            '<div class="entete-titre">🔧 DEMANDE DE TRAVAUX</div>' +
            '<div class="entete-sous">Tunisie Telecom — Direction Régionale Sfax</div>' +
          '</div>' +
          '<div class="entete-num">' + (d.numero||'') + '</div>' +
        '</div>' +
        '<div class="sous-entete">PARC AUTO DRT SFAX</div>' +

        // Bandeau statut (si validée/rejetée)
        statutBanner +

        // Informations
        '<div class="sec">' +
          '<div class="row">' +
            '<div class="cell"><div class="lbl">Demandeur</div><div class="val">' + avecCivilite(d.nomDemandeur||'-') + '</div></div>' +
            '<div class="cell"><div class="lbl">Division</div><div class="val">' + (d.division||'-') + '</div></div>' +
          '</div>' +
          '<div class="row">' +
            '<div class="cell"><div class="lbl">Subdivision</div><div class="val">' + (d.subdivision||'-') + '</div></div>' +
            '<div class="cell"></div>' +
          '</div>' +
          '<div class="row">' +
            '<div class="cell"><div class="lbl">Matricule véhicule</div><div class="val">' + (d.matricule||'-') + '</div></div>' +
            '<div class="cell"><div class="lbl">Marque</div><div class="val">' + (d.marque||'-') + '</div></div>' +
          '</div>' +
          '<div class="row">' +
            '<div class="cell"><div class="lbl">Date de la demande</div><div class="val">' + formatDate(d.dateDemande) + '</div></div>' +
            '<div class="cell"><div class="lbl">Index kilométrique</div><div class="val">' + km + ' km</div></div>' +
          '</div>' +
          (!isOk && !isKo ? '<div class="row"><div class="cell"><div class="lbl">Statut</div><div class="val" style="color:' + statutColor + ';font-weight:700;">⏳ En attente de validation</div></div></div>' : '') +
        '</div>' +

        '<div class="nat-box"><div class="l">Nature de l\'intervention demandée</div><div class="v">' + (d.natureIntervention||'-') + '</div></div>' +

        (isKo && d.commentaire ? '<div style="background:#FEE2E2;border-left:4px solid #C0392B;border-radius:0 8px 8px 0;padding:10px 14px;margin-bottom:14px;"><div style="font-size:9px;text-transform:uppercase;color:#991b1b;font-weight:700;margin-bottom:4px;">❌ Motif de rejet</div><div style="font-size:13px;color:#1e293b;">' + d.commentaire + '</div></div>' : '') +
        (d.cgReponse ? '<div style="background:#EDE9FE;border-left:4px solid #7c3aed;border-radius:0 8px 8px 0;padding:10px 14px;margin-bottom:14px;"><div style="font-size:9px;text-transform:uppercase;color:#5b21b6;font-weight:700;margin-bottom:4px;">&#127959; Réponse Chef de Garage</div><div style="font-size:13px;color:#1e293b;">' + d.cgReponse + '</div></div>' : '') +

        '<div style="display:flex;gap:12px;margin-bottom:14px;">' +
          '<div style="flex:1;border:1px solid ' + statutColor + ';border-radius:8px;padding:12px 14px;min-height:70px;background:' + statutBg + '22;">' +
            '<div style="font-size:9px;text-transform:uppercase;color:' + statutColor + ';font-weight:700;margin-bottom:6px;">' + (d.valideParTitre || (d.validePar ? getTitreValidateur(d.validePar) : 'Visa Approbateur')) + '</div>' +
            (d.validePar ? '<div style="font-size:12px;font-weight:600;color:#1e293b;">' + avecCivilite(d.validePar) + '</div>' : '<div style="font-size:11px;color:#94a3b8;font-style:italic;">En attente</div>') +
          '</div>' +
          '<div style="flex:1;border:1.5px solid #e2e8f0;border-radius:8px;padding:10px 14px;min-height:70px;">' +
            '<div style="font-size:9px;text-transform:uppercase;color:#64748b;font-weight:700;margin-bottom:6px;">Signature et cachet du demandeur</div>' +
            (d.signatureDataUrl ? '<img src="' + d.signatureDataUrl + '" style="max-width:100%;max-height:60px;display:block;margin-top:4px;" alt="Signature"/>' : '<div style="font-size:11px;color:#e53e3e;font-style:italic;font-weight:700;margin-top:4px;">OBLIGATOIRE</div>') +
          '</div>' +
        '</div>' +

        // BLOC ADDITIF — Nom du Chef de Parc en bas de la feuille imprimée
        '<div style=\"text-align:center;margin:14px 0 8px;font-size:10px;color:#475569;\"><strong style=\"color:#003087;\">Hamdi Ben Aouicha</strong> — Chef de Parc Auto DRT Sfax — Tél : 98 230 530</div>' +

        '<div class="foot">Imprimé le ' + dateImpression + ' — Parc Auto DRT Sfax — Tunisie Telecom — Direction Régionale Sfax</div>' +
      '</div></body></html>';

    // Supprimer wrapper précédent si existant
    var old = document.getElementById('tr2-prt-wrap');
    if (old) old.parentNode.removeChild(old);

    var iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;border:none;z-index:99999;';
    iframe.srcdoc = iframeContent;

    var wrap = document.createElement('div');
    wrap.id = 'tr2-prt-wrap';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;';
    wrap.appendChild(iframe);
    document.body.appendChild(wrap);
  }

  // ══════════════════════════════════════════════════════════
  // BLOC ADDITIF — INTERFACE VALIDATEUR (index.html)
  // Deux mots de passe pour Hamdi / Admin DRT
  // Accessible via bouton flottant + modale dédiée
  // ══════════════════════════════════════════════════════════
  // BLOC ADDITIF — tr2FetchAndInject : fonction partagée (validateur + chef garage)
  // BLOC ADDITIF — tr2FetchAndInject corrigée : lit window.WORKER_URL exposé par app.js
  function tr2FetchAndInject(cb) {
    var pa = window.parcAuto;
    // Priorité : window.WORKER_URL (exposé par app.js) — puis fallback sur propriétés parcAuto
    var workerUrl = window.WORKER_URL || null;
    var appKey    = window.APP_KEY    || null;
    if (!workerUrl && pa) {
      workerUrl = pa.WORKER_URL || pa.workerUrl || pa._workerUrl || pa.apiUrl || pa.API_URL || null;
      if (!workerUrl && window.PARC_CONFIG) workerUrl = window.PARC_CONFIG.workerUrl || window.PARC_CONFIG.WORKER_URL || null;
      if (!workerUrl) {
        try {
          Object.keys(pa).forEach(function(k){
            if (!workerUrl && typeof pa[k]==='string' && pa[k].includes('workers.dev')) workerUrl = pa[k];
          });
        } catch(e) {}
      }
    }
    function inject(freshData) {
      if (pa && pa.data && freshData && freshData.demandesTravaux) {
        // Fusion intelligente : conserver la version la plus récente demande par demande
        var byId = {};
        (freshData.demandesTravaux || []).forEach(function(d) { byId[d.id] = d; });
        (pa.data.demandesTravaux || []).forEach(function(d) {
          var existing = byId[d.id];
          if (!existing) { byId[d.id] = d; return; }
          var tExisting = existing.dateTraitement ? new Date(existing.dateTraitement).getTime()
                        : (existing.dateDemande ? new Date(existing.dateDemande).getTime() : 0);
          var tLocal = d.dateTraitement ? new Date(d.dateTraitement).getTime()
                     : (d.dateDemande ? new Date(d.dateDemande).getTime() : 0);
          // BLOC CORRECTIF — >= au lieu de > : en cas d'égalité de timestamp
          // (dateTraitement non mise à jour par une action antérieure), on
          // privilégie désormais la version locale plutôt que d'écraser
          // systématiquement par la version distante fraîchement récupérée.
          if (tLocal >= tExisting) byId[d.id] = d;
        });
        var merged = Object.values(byId);
        pa.data.demandesTravaux = merged;
        try {
          var s = JSON.parse(localStorage.getItem('parcAutoData_v3') || '{}');
          s.demandesTravaux = merged;
          localStorage.setItem('parcAutoData_v3', JSON.stringify(s));
        } catch(e) {}
      }
      if (cb) cb();
    }
    function fromLS() {
      try {
        var r = localStorage.getItem('parcAutoData_v3');
        if (r) {
          var p = JSON.parse(r);
          if (pa && pa.data && p && p.demandesTravaux) pa.data.demandesTravaux = p.demandesTravaux;
        }
      } catch(e) {}
      if (cb) cb();
    }
    // BLOC CORRECTIF — retry réseau avant repli silencieux sur les données locales.
    // Constat : en cas d'échec ponctuel du fetch (coupure réseau, cold start du
    // Worker, timeout), l'ancien code retombait immédiatement sur fromLS() sans
    // aucune nouvelle tentative ni indication visible. Côté Chef Garage — qui ne
    // dépend QUE de ce fetch direct (il ne passe pas par la boucle autoSync de
    // app.js, laquelle ne démarre que si data.currentUser est défini) — un simple
    // aléa réseau suffisait donc à figer durablement sa liste sur d'anciennes
    // données, sans que rien ne le signale : d'où l'impression de « chef garage
    // qui ne répond pas » alors que Demandeur/Validateur semblaient à jour.
    window._tr2LastFetchOk = window._tr2LastFetchOk !== false; // état initial optimiste
    function attemptFetch(remaining) {
      if (!workerUrl) { fromLS(); return; }
      var fetchOpts = { cache: 'no-store' };
      if (appKey) fetchOpts.headers = { 'X-App-Key': appKey };
      fetch(workerUrl + (workerUrl.includes('?') ? '&' : '?') + '_nc=' + Date.now(), fetchOpts)
        .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function(freshData) {
          window._tr2LastFetchOk = true;
          inject(freshData);
        })
        .catch(function(e) {
          if (remaining > 0) {
            setTimeout(function() { attemptFetch(remaining - 1); }, 1500);
          } else {
            console.warn('[TR2] échec fetch cloud après plusieurs tentatives', e);
            window._tr2LastFetchOk = false;
            fromLS();
          }
        });
    }
    attemptFetch(2); // 1 essai initial + 2 nouvelles tentatives (3 au total)
    // FIN BLOC CORRECTIF
  }
  // FIN BLOC ADDITIF — tr2FetchAndInject corrigée
  // FIN BLOC ADDITIF — tr2FetchAndInject partagée
  // BLOC ADDITIF — exposer globalement pour éviter tout problème de scope/cache
  window._tr2FetchAndInject = tr2FetchAndInject;
  // FIN BLOC ADDITIF

  // BLOC ADDITIF — Carte "Espace Réservé" (Validateur / Chef Garage)
  // Le bouton visible dans le menu principal (#tr2-reserve-btn, ajouté dans
  // index.html) ouvre une seule fenêtre avec un champ mot de passe. Selon le
  // mot de passe saisi, l'appareil devient autorisé pour le rôle Validateur
  // OU Chef Garage, et l'interface correspondante s'ouvre directement.
  // Une fois l'appareil autorisé pour un rôle, la carte "Espace Réservé" est
  // masquée automatiquement (le bouton complet du rôle suffit désormais).
  function buildReserveOverlay() {
    if (document.getElementById('tr2-reserve-overlay')) return;

    var ov = document.createElement('div');
    ov.id = 'tr2-reserve-overlay';
    ov.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99999;align-items:center;justify-content:center;padding:20px;';
    ov.innerHTML =
      '<div style="background:#fff;border-radius:16px;padding:22px;max-width:320px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:inherit;">' +
        '<h3 style="margin:0 0 4px;font-size:16px;color:#1e293b;">🔐 Espace Réservé</h3>' +
        '<p style="margin:0 0 14px;font-size:12.5px;color:#64748b;">Validateur / Chef Garage — Parc Auto DRT Sfax</p>' +
        '<div id="tr2-reserve-err" style="display:none;background:#FEE2E2;color:#991b1b;border-radius:8px;padding:8px 12px;font-size:12.5px;margin-bottom:10px;"></div>' +
        '<input type="password" id="tr2-reserve-pwd" placeholder="Mot de passe" autocomplete="current-password" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #e2e8f0;border-radius:9px;font-size:14px;outline:none;margin-bottom:12px;font-family:inherit;">' +
        '<div style="display:flex;gap:8px;">' +
          '<button id="tr2-reserve-cancel" style="flex:1;padding:10px;border-radius:9px;border:1.5px solid #e2e8f0;background:#fff;color:#475569;font-weight:600;cursor:pointer;">Annuler</button>' +
          '<button id="tr2-reserve-ok" style="flex:1;padding:10px;border-radius:9px;border:none;background:#1A1A2E;color:#fff;font-weight:700;cursor:pointer;">Valider</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);

    function closeReserve() { ov.style.display = 'none'; }
    document.getElementById('tr2-reserve-cancel').addEventListener('click', closeReserve);
    ov.addEventListener('click', function(e){ if (e.target === ov) closeReserve(); });

    function tryReserveLogin() {
      var pwd = (document.getElementById('tr2-reserve-pwd').value || '').trim();
      if (!pwd) return;
      var errEl = document.getElementById('tr2-reserve-err');

      // Essai côté Validateur
      var nomV = resolveUser(pwd, VALIDATEUR_USERS, 'validateurPasswords');
      if (nomV) {
        setValidDevice();
        setValidSess(nomV);
        closeReserve();
        updateReserveCardVisibility();
        initValidateurInterface();
        var vBtn = document.getElementById('tr2v-open-btn');
        if (vBtn) vBtn.click();
        return;
      }

      // Essai côté Chef Garage
      var nomCG = resolveCG(pwd);
      if (nomCG) {
        setCGDevice();
        setCGSess(nomCG);
        closeReserve();
        updateReserveCardVisibility();
        initChefGarageInterface();
        var cgBtn2 = document.getElementById('tr2cg-open-btn');
        if (cgBtn2) cgBtn2.click();
        return;
      }

      errEl.textContent = 'Mot de passe incorrect.';
      errEl.style.display = 'block';
      document.getElementById('tr2-reserve-pwd').value = '';
      setTimeout(function(){ var el = document.getElementById('tr2-reserve-pwd'); if (el) el.focus(); }, 50);
    }
    document.getElementById('tr2-reserve-ok').addEventListener('click', tryReserveLogin);
    document.getElementById('tr2-reserve-pwd').addEventListener('keydown', function(e){ if (e.key === 'Enter') tryReserveLogin(); });
  }

  function updateReserveCardVisibility() {
    var card = document.getElementById('tr2-reserve-btn');
    if (!card) return;
    // BLOC CORRECTIF — la carte reste toujours visible : c'est désormais l'unique
    // point d'accès Validateur/Chef Garage (la bande flottante en bas d'écran a été retirée).
    card.style.display = '';
    // FIN BLOC CORRECTIF
  }

  // Fonction globale appelée par le onclick du bouton dans index.html
  window.openReserveAccess = function() {
    // BLOC CORRECTIF — accès direct si une session est déjà active (évite de
    // redemander le mot de passe maintenant que la bande flottante a disparu)
    var sessV = getValidSess();
    if (sessV) {
      initValidateurInterface();
      var vBtn = document.getElementById('tr2v-open-btn');
      if (vBtn) vBtn.click();
      return;
    }
    var sessCG = getCGSess();
    if (sessCG) {
      initChefGarageInterface();
      var cgBtn = document.getElementById('tr2cg-open-btn');
      if (cgBtn) cgBtn.click();
      return;
    }
    // FIN BLOC CORRECTIF
    buildReserveOverlay();
    var ov = document.getElementById('tr2-reserve-overlay');
    document.getElementById('tr2-reserve-pwd').value = '';
    document.getElementById('tr2-reserve-err').style.display = 'none';
    ov.style.display = 'flex';
    setTimeout(function(){ var el = document.getElementById('tr2-reserve-pwd'); if (el) el.focus(); }, 80);
  };

  function initReserveAccessCard() {
    updateReserveCardVisibility();
  }
  // FIN BLOC ADDITIF — Carte "Espace Réservé"

  function initValidateurInterface() {
    // Ne pas injecter si déjà présent
    if (document.getElementById('tr2v-overlay')) return;

    // ── Bouton flottant ─────────────────────────────────────
    var openBtn = document.createElement('button');
    openBtn.id = 'tr2v-open-btn';
    openBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d=\"M12 2L3 7v6c0 5.25 3.75 10.15 9 11.25C17.25 23.15 21 18.25 21 13V7L12 2z\"/><polyline points=\"9 12 11.5 14.5 15.5 10.5\"/></svg> Validateur <span class="badge" id="tr2v-float-badge" style="display:none">0</span>';
    var _tr2BottomBar = document.getElementById('tr2-bottom-bar');
    if (!_tr2BottomBar) { _tr2BottomBar = document.createElement('div'); _tr2BottomBar.id = 'tr2-bottom-bar'; document.body.appendChild(_tr2BottomBar); }
    _tr2BottomBar.appendChild(openBtn);

    // ── Modale principale ───────────────────────────────────
    var ov = document.createElement('div');
    ov.id = 'tr2v-overlay';
    ov.innerHTML = `
      <div id="tr2v-modal" role="dialog" aria-modal="true" aria-label="Interface Validateur">

        <!-- Écran login -->
        <div id="tr2v-sc-login">
          <div class="tr2v-hd">
            <div><h2>🛡️ Espace Validateur</h2><p>Parc Auto DRT Sfax — Accès restreint</p></div>
            <button class="tr2v-x" id="tr2v-close-login" aria-label="Fermer">✕</button>
          </div>
          <div class="tr2v-bd">
            <div style="text-align:center;padding:8px 0 20px">
              <div style="font-size:50px;margin-bottom:10px">🔐</div>
              <h3 style="color:#1e293b;font-size:16px;font-weight:700;margin:0 0 4px">Accès Validateur</h3>
              <p style="color:#64748b;font-size:13px;margin:0 0 20px">Entrez votre mot de passe pour accéder à l'interface de validation</p>
            </div>
            <div class="tr2-err" id="tr2v-login-err"></div>
            <div class="tr2-f">
              <label>Mot de passe <em style="color:#E67E22">*</em></label>
              <input type="password" id="tr2v-pwd" placeholder="••••••••••••" autocomplete="current-password">
            </div>
            <button class="tr2-btn tr2-btn-primary" id="tr2v-login-btn" style="margin-top:8px">🔓 Accéder</button>
          </div>
        </div>

        <!-- BLOC ADDITIF — Écran Menu (Hub) Validateur : 2 onglets comme côté demandeur -->
        <div id="tr2v-sc-hub" style="display:none">
          <div class="tr2v-hd">
            <div><h2>🛡️ Espace Validateur</h2><p>Parc Auto DRT Sfax — Accès restreint</p></div>
            <button class="tr2v-x" id="tr2v-close-hub" aria-label="Fermer">✕</button>
          </div>
          <div class="tr2v-bd">
            <div style="text-align:center;padding:6px 0 18px">
              <div style="font-size:40px;margin-bottom:8px">👋</div>
              <h3 style="color:#1e293b;font-size:16px;font-weight:700;margin:0 0 4px" id="tr2v-hub-user">—</h3>
              <p style="color:#64748b;font-size:13px;margin:0">Que souhaitez-vous faire ?</p>
            </div>
            <button class="tr2-btn tr2-btn-primary" id="tr2v-hub-travaux-btn">🔧 Demande de Travaux</button>
            <button class="tr2-btn tr2-btn-primary" id="tr2v-hub-carburant-btn" style="margin-top:10px;background:linear-gradient(135deg,#ED7D31,#c96420)">⛽ Suivi Carburant</button>
            <button class="tr2-logout-btn" id="tr2v-hub-logout-btn">🚪 Se déconnecter</button>
          </div>
        </div>
        <!-- FIN BLOC ADDITIF — Écran Menu (Hub) Validateur -->

        <!-- Écran validateur -->
        <div id="tr2v-sc-main" style="display:none">
          <div class="tr2v-hd">
            <div><h2>🛡️ Validation Demandes Travaux &amp; Suivi Carburant</h2><p id="tr2v-hd-sub">Parc Auto DRT Sfax</p></div>
            <button class="tr2v-x" id="tr2v-close-main" aria-label="Fermer">✕</button>
          </div>
          <div class="tr2v-bd">
            <div class="tr2v-user-bar">
              <span id="tr2v-user-name">—</span>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                <!-- BLOC ADDITIF — Bouton Menu (retour au hub) -->
                <button class="tr2v-logout" id="tr2v-menu-btn" style="background:#E0E7FF;color:#3730a3">🏠 Menu</button>
                <!-- FIN BLOC ADDITIF -->
                <!-- BLOC ADDITIF — Bouton Actualiser validateur -->
                <button class="tr2v-logout" id="tr2v-refresh-btn" style="background:linear-gradient(135deg,#0ea5e9,#0284c7);color:#fff;">🔄 Actualiser</button>
                <!-- FIN BLOC ADDITIF -->
                <button class="tr2v-logout" id="tr2v-historique-btn" style="background:#F3E8FF;color:#6b21a8">📁 Historique</button>
                <button class="tr2v-logout" id="tr2v-chpwd-btn" style="background:#EFF6FF;color:#1d4ed8">🔑 Mot de passe</button>
                <button class="tr2v-logout" id="tr2v-export-btn" style="background:#D1FAE5;color:#065f46">📊 Excel</button>
                <button class="tr2v-logout" id="tr2v-logout-btn">🔒 Déconnecter</button>
                <button class="tr2v-logout" id="tr2v-forget-btn" style="background:#FEF3C7;color:#92400e">📴 Oublier l'appareil</button>
              </div>
            </div>
            <div class="tr2v-stats" id="tr2v-stats"></div>
            <div id="tr2v-list"></div>
          </div>
        </div>

        <!-- Écran Historique -->
        <div id="tr2v-sc-historique" style="display:none">
          <div class="tr2v-hd">
            <div><h2>📁 Historique des Décisions</h2><p>Demandes traitées — Parc Auto DRT Sfax</p></div>
            <button class="tr2v-x" id="tr2v-close-hist" aria-label="Fermer">✕</button>
          </div>
          <div class="tr2v-bd">
            <div class="tr2v-hist-back-bar">
              <button class="tr2v-hist-back-btn" id="tr2v-back-btn">⬅️ Retour aux demandes en attente</button>
              <span class="tr2v-hist-title" id="tr2v-hist-count"></span>
              <button id="tr2v-hist-del-btn" style="margin-left:auto;background:#FEE2E2;color:#991b1b;border:none;border-radius:10px;padding:7px 13px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px;white-space:nowrap;">🗑️ Supprimer l'historique</button>
            </div>
            <div class="tr2v-hist-filter-bar" id="tr2v-hist-filter-bar">
              <button class="tr2v-hist-fb active" data-hf="TOUS">Toutes</button>
              <button class="tr2v-hist-fb" data-hf="VALIDÉE">✅ Validées</button>
              <button class="tr2v-hist-fb" data-hf="REJETÉE">❌ Rejetées</button>
            </div>
            <div id="tr2v-hist-list"></div>
          </div>
        </div>

        <!-- BLOC ADDITIF — Écran Suivi Carburant (Validateur) -->
        <div id="tr2v-sc-carburant" style="display:none">
          <div class="tr2v-hd">
            <div><h2>⛽ Suivi Carburant — Index saisis</h2><p>Historique complet — Parc Auto DRT Sfax</p></div>
            <button class="tr2v-x" id="tr2v-close-carb" aria-label="Fermer">✕</button>
          </div>
          <div class="tr2v-bd">
            <div class="tr2v-hist-back-bar">
              <button class="tr2v-hist-back-btn" id="tr2v-carb-back-btn">⬅️ Retour au menu</button>
              <button class="tr2-export-btn" id="tr2v-carb-export-btn" style="margin-left:auto">📊 Exporter Excel</button>
            </div>
            <div class="tr2-filter-bar">
              <!-- BLOC ADDITIF — Filtre par mois (en plus de la recherche libre) -->
              <input type="month" class="tr2-search" id="tr2v-carb-mois-filter" style="max-width:170px">
              <!-- FIN BLOC ADDITIF -->
              <input type="text" class="tr2-search" id="tr2v-carb-search" placeholder="🔍 Rechercher (matricule, mois, agent)…">
            </div>
            <!-- BLOC ADDITIF — indice de défilement + colonnes figées -->
            <div class="tr2-table-scroll-hint">👉 Faites défiler le tableau vers la droite pour voir toutes les colonnes (Mois et Matricule restent visibles)</div>
            <!-- FIN BLOC ADDITIF -->
            <div class="tr2-table-wrap tr2-sticky-cols" style="overflow-x:auto">
              <table class="tr2-table" style="min-width:1220px">
                <thead>
                  <tr>
                    <th>Mois</th><th>Matricule</th><th>Marque</th><th>Qté Début</th><th>Index Début</th>
                    <th>Qté Fin</th><th>Index Fin</th><th>Montant consommé du mois (DT)</th><th>Solde Carte (DT)</th>
                    <th>Distance</th><th>Observations</th><th>Saisi par</th><th>Date saisie</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody id="tr2v-carb-tbody"></tbody>
              </table>
            </div>
          </div>
        </div>
        <!-- FIN BLOC ADDITIF — Écran Suivi Carburant (Validateur) -->

      </div>`;
    document.body.appendChild(ov);

    // ── Helpers écran ────────────────────────────────────────
    function vScreen(n) {
      document.getElementById('tr2v-sc-login').style.display      = n === 'login'      ? '' : 'none';
      document.getElementById('tr2v-sc-hub').style.display        = n === 'hub'        ? '' : 'none'; // BLOC ADDITIF
      document.getElementById('tr2v-sc-main').style.display       = n === 'main'       ? '' : 'none';
      document.getElementById('tr2v-sc-historique').style.display = n === 'historique' ? '' : 'none';
      document.getElementById('tr2v-sc-carburant').style.display  = n === 'carburant'  ? '' : 'none'; // BLOC ADDITIF
      // BLOC ADDITIF — Fenêtre plus grande pour l'écran Suivi Carburant (toutes les colonnes visibles)
      var modalEl = document.getElementById('tr2v-modal');
      if (modalEl) modalEl.classList.toggle('tr2v-modal-wide', n === 'carburant');
      // FIN BLOC ADDITIF
    }

    function closeModal() {
      document.getElementById('tr2v-overlay').classList.remove('open');
    }

    // ── Ouvrir ───────────────────────────────────────────────
    openBtn.addEventListener('click', function() {
      document.getElementById('tr2v-overlay').classList.add('open');
      var sess = getValidSess();
      if (sess) {
        document.getElementById('tr2v-user-name').textContent = '👤 ' + sess.nom;
        document.getElementById('tr2v-hd-sub').textContent = 'Connecté : ' + sess.nom;
        document.getElementById('tr2v-hub-user').textContent = '👤 ' + sess.nom; // BLOC ADDITIF
        vScreen('hub'); // BLOC ADDITIF — deux onglets (Demande de Travaux / Suivi Carburant)
      } else {
        vScreen('login');
        document.getElementById('tr2v-pwd').value = '';
        document.getElementById('tr2v-login-err').classList.remove('show');
        setTimeout(function(){ document.getElementById('tr2v-pwd').focus(); }, 100);
      }
    });

    // ── Fermer ───────────────────────────────────────────────
    document.getElementById('tr2v-close-login').addEventListener('click', closeModal);
    document.getElementById('tr2v-close-hub').addEventListener('click', closeModal); // BLOC ADDITIF
    document.getElementById('tr2v-close-main').addEventListener('click', closeModal);
    document.getElementById('tr2v-close-hist').addEventListener('click', closeModal);
    document.getElementById('tr2v-close-carb').addEventListener('click', closeModal); // BLOC ADDITIF
    document.getElementById('tr2v-overlay').addEventListener('click', function(e) {
      if (e.target.id === 'tr2v-overlay') closeModal();
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && document.getElementById('tr2v-overlay').classList.contains('open'))
        closeModal();
    });

    // ── Login validateur ─────────────────────────────────────
    function doValidLogin() {
      var pwd = document.getElementById('tr2v-pwd').value.trim();
      var err = document.getElementById('tr2v-login-err');
      var nom = resolveUser(pwd, VALIDATEUR_USERS, 'validateurPasswords');
      if (nom) {
        setValidSess(nom);
        err.classList.remove('show');
        document.getElementById('tr2v-user-name').textContent = '👤 ' + nom;
        document.getElementById('tr2v-hd-sub').textContent = 'Connecté : ' + nom;
        document.getElementById('tr2v-hub-user').textContent = '👤 ' + nom; // BLOC ADDITIF
        vScreen('hub'); // BLOC ADDITIF — deux onglets (Demande de Travaux / Suivi Carburant)
      } else {
        err.textContent = 'Mot de passe incorrect.';
        err.classList.add('show');
        document.getElementById('tr2v-pwd').value = '';
        setTimeout(function(){ document.getElementById('tr2v-pwd').focus(); }, 50);
      }
    }
    document.getElementById('tr2v-login-btn').addEventListener('click', doValidLogin);
    document.getElementById('tr2v-pwd').addEventListener('keydown', function(e) {
      if (e.key === 'Enter') doValidLogin();
    });

    // ── Déconnexion ──────────────────────────────────────────
    document.getElementById('tr2v-logout-btn').addEventListener('click', function() {
      delValidSess();
      vScreen('login');
      document.getElementById('tr2v-pwd').value = '';
    });

    // BLOC ADDITIF — Écran Menu (Hub) : deux onglets Demande de Travaux / Suivi Carburant
    document.getElementById('tr2v-hub-travaux-btn').addEventListener('click', function() {
      _vFilter = 'EN ATTENTE';
      vScreen('main');
      renderValidList(_vFilter);
      renderValidStats();
    });
    document.getElementById('tr2v-hub-carburant-btn').addEventListener('click', function() {
      vScreen('carburant');
      document.getElementById('tr2v-carb-search').value = '';
      renderCarburantTableV('');
    });
    document.getElementById('tr2v-hub-logout-btn').addEventListener('click', function() {
      delValidSess();
      vScreen('login');
      document.getElementById('tr2v-pwd').value = '';
    });
    // ── Bouton Menu (retour au hub depuis l'écran Demande de Travaux) ──
    document.getElementById('tr2v-menu-btn').addEventListener('click', function() {
      var sess = getValidSess();
      if (sess) document.getElementById('tr2v-hub-user').textContent = '👤 ' + sess.nom;
      vScreen('hub');
    });
    // FIN BLOC ADDITIF — Écran Menu (Hub)

    // BLOC ADDITIF — Oublier l'appareil (retire l'autorisation Validateur de ce téléphone)
    document.getElementById('tr2v-forget-btn').addEventListener('click', function() {
      if (!confirm("Oublier cet appareil ? Le bouton Validateur disparaîtra et un mot de passe sera de nouveau nécessaire pour le réactiver sur ce téléphone.")) return;
      clearValidDevice();
      delValidSess();
      closeModal();
      openBtn.remove();
      ov.remove();
      updateReserveCardVisibility();
    });
    // FIN BLOC ADDITIF — Oublier l'appareil

    // BLOC ADDITIF — Bouton Actualiser validateur
    document.getElementById('tr2v-refresh-btn').addEventListener('click', function() {
      var btn = document.getElementById('tr2v-refresh-btn');
      var sess = getValidSess();
      if (!sess) return;
      btn.disabled = true;
      btn.textContent = '⏳ Chargement…';
      window._tr2FetchAndInject(function() {
        renderValidStats();
        renderValidList(_vFilter);
        btn.disabled = false;
        btn.textContent = '🔄 Actualiser';
        bipAlert3('valid');
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
          window.parcAuto.showToast('✅ Données actualisées', 'success');
      });
    });
    // FIN BLOC ADDITIF — Bouton Actualiser validateur

    // ── Changer mot de passe validateur ─────────────────────
    document.getElementById('tr2v-chpwd-btn').addEventListener('click', function() {
      var sess = getValidSess();
      if (!sess || !sess.nom) return;
      showChangePwdModal(sess.nom, 'validateurPasswords');
    });

    // ── Export Excel validateur ──────────────────────────────
    document.getElementById('tr2v-export-btn').addEventListener('click', function() {
      var data = getData();
      var demandes = (data && data.demandesTravaux) ? data.demandesTravaux : [];
      if (!demandes.length) {
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
          window.parcAuto.showToast('Aucune demande à exporter', 'error');
        return;
      }
      var bom = '\uFEFF';
      var header = ['N°','Date demande','Demandeur','Division','Subdivision','Matricule','Marque','Index km','Nature intervention','Statut','Motif rejet/commentaire','Validé par','Date création','Date traitement'];
      var rows = demandes.slice().reverse().map(function(d) {
        return [
          d.numero||'',
          d.dateDemande||'',
          d.nomDemandeur||'',
          d.division||'',
          d.subdivision||'',
          d.matricule||'',
          d.marque||'',
          d.indexKm||'',
          '"' + (d.natureIntervention||'').replace(/"/g,'""') + '"',
          d.statut||'',
          '"' + (d.commentaire||'').replace(/"/g,'""') + '"',
          d.validePar||'',
          formatDate(d.dateCreation),
          d.dateTraitement ? formatDate(d.dateTraitement) : ''
        ].join(';');
      });
      var csv = bom + header.join(';') + '\n' + rows.join('\n');
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url  = URL.createObjectURL(blob);
      var a    = document.createElement('a');
      a.href     = url;
      a.download = 'validation_travaux_' + new Date().toISOString().slice(0,10) + '.csv';
      a.click();
      URL.revokeObjectURL(url);
    });

    // BLOC ADDITIF — Onglet Suivi Carburant (Validateur : 71342 / HF-VALID-2026)
    // Ouvre un écran avec l'historique complet (recherche + tableau), comme côté admin,
    // avec un bouton d'export Excel dédié (même format "Consommation Carburants").
    function getSuiviV() {
      var data = getData();
      return (data && data.suiviCarburant) ? data.suiviCarburant : [];
    }

    // BLOC ADDITIF — Modification / Suppression d'une saisie (validateur)
    function deleteSuiviEntryV(mat, mois) {
      var data = getData();
      if (!data || !data.suiviCarburant) return;
      var idx = data.suiviCarburant.findIndex(function(e) { return e.matricule === mat && e.mois === mois; });
      if (idx !== -1) { data.suiviCarburant.splice(idx, 1); addSuiviTombstone(mat, mois); } // BLOC ADDITIF — tombstone
      syncVehiclesKmFromSuiviCarburant(); // BLOC ADDITIF
      saveData();
    }

    function updateSuiviEntryV(mat, mois, patch) {
      var data = getData();
      if (!data || !data.suiviCarburant) return false;
      var entry = data.suiviCarburant.find(function(e) { return e.matricule === mat && e.mois === mois; });
      if (!entry) return false;
      Object.keys(patch).forEach(function(k) { entry[k] = patch[k]; });
      entry._maj = Date.now(); // BLOC ADDITIF — horodatage de modification (fusion Suivi Carburant)
      syncVehiclesKmFromSuiviCarburant(); // BLOC ADDITIF
      saveData();
      return true;
    }

    function editSuiviEntryPromptV(mat, mois) {
      var data = getData();
      var entry = (data && data.suiviCarburant) ? data.suiviCarburant.find(function(e){ return e.matricule === mat && e.mois === mois; }) : null;
      if (!entry) return;
      var qteFin = prompt('Qté Fin pour ' + mat + ' (' + mois + ') :', entry.qteFin != null ? entry.qteFin : '');
      if (qteFin === null) return;
      var indexFin = prompt('Index Fin pour ' + mat + ' (' + mois + ') :', entry.indexFin != null ? entry.indexFin : '');
      if (indexFin === null) return;
      var ravit = prompt('Montant consommé du mois (DT) pour ' + mat + ' (' + mois + ') :', entry.ravitaillement != null ? entry.ravitaillement : '');
      if (ravit === null) return;
      var solde = prompt('Solde Carte (DT) pour ' + mat + ' (' + mois + ') :', entry.soldeCarte != null ? entry.soldeCarte : '');
      if (solde === null) return;
      var obs = prompt('Observations pour ' + mat + ' (' + mois + ') :', entry.observations || '');
      if (obs === null) return;

      var fin = indexFin === '' ? null : parseFloat(indexFin);
      if (fin != null && entry.indexDebut != null && fin < entry.indexDebut) {
        alert("❌ L'index de fin doit être supérieur ou égal à l'index de début (" + entry.indexDebut.toLocaleString('fr-FR') + ').');
        return;
      }
      updateSuiviEntryV(mat, mois, {
        qteFin: qteFin === '' ? null : parseFloat(qteFin),
        indexFin: fin,
        ravitaillement: ravit === '' ? null : parseFloat(ravit),
        soldeCarte: solde === '' ? null : parseFloat(solde),
        observations: obs,
        quantiteConsommee: null, tauxConsommation: null // BLOC CORRECTIF — recalculés à l'export (nouvelle formule)
      });
    }
    // FIN BLOC ADDITIF

    function renderCarburantTableV(search) {
      var tbody = document.getElementById('tr2v-carb-tbody');
      if (!tbody) return;
      var list = getSuiviV().slice().sort(function(a,b){
        if (a.mois !== b.mois) return a.mois < b.mois ? 1 : -1;
        return (a.matricule||'').localeCompare(b.matricule||'');
      });
      // BLOC ADDITIF — Filtre par mois
      var moisFilterEl = document.getElementById('tr2v-carb-mois-filter');
      var moisFilter = moisFilterEl ? moisFilterEl.value : '';
      if (moisFilter) {
        list = list.filter(function(e) { return e.mois === moisFilter; });
      }
      // FIN BLOC ADDITIF
      var q = (search||'').trim().toLowerCase();
      if (q) {
        list = list.filter(function(e) {
          return (e.matricule||'').toLowerCase().indexOf(q) !== -1 ||
                 (e.mois||'').toLowerCase().indexOf(q) !== -1 ||
                 (e.saisiPar||'').toLowerCase().indexOf(q) !== -1;
        });
      }
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="14" style="text-align:center;color:#94a3b8;padding:20px">Aucune saisie pour le moment.</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(function(e) {
        var marque = getMarqueFromMat(e.matricule) || '';
        var dist = (e.indexFin != null && e.indexDebut != null) ? (e.indexFin - e.indexDebut) : '';
        return '<tr>' +
          '<td>' + (e.mois||'') + '</td>' +
          '<td>' + (e.matricule||'') + '</td>' +
          '<td>' + marque + '</td>' +
          '<td>' + (e.qteDebut != null ? e.qteDebut : '') + '</td>' +
          '<td>' + (e.indexDebut != null ? e.indexDebut.toLocaleString('fr-FR') : '') + '</td>' +
          '<td>' + (e.qteFin != null ? e.qteFin : '') + '</td>' +
          '<td>' + (e.indexFin != null ? e.indexFin.toLocaleString('fr-FR') : '') + '</td>' +
          '<td>' + (e.ravitaillement != null ? e.ravitaillement : '') + '</td>' +
          '<td>' + (e.soldeCarte != null ? e.soldeCarte : '') + '</td>' +
          '<td>' + dist + '</td>' +
          '<td>' + (e.observations||'') + '</td>' +
          '<td>' + (e.saisiPar||'') + '</td>' +
          '<td>' + formatDate(e.dateSaisie) + '</td>' +
          '<td style="white-space:nowrap">' +
            '<button type="button" class="tr2v-carb-edit-btn" data-mat="' + (e.matricule||'') + '" data-mois="' + (e.mois||'') + '" title="Modifier cette saisie" style="background:#DBEAFE;color:#1e40af;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit;margin:2px 4px 2px 0">✏️ Modifier</button>' +
            '<button type="button" class="tr2v-carb-del-btn" data-mat="' + (e.matricule||'') + '" data-mois="' + (e.mois||'') + '" title="Supprimer cette saisie" style="background:#FEE2E2;color:#991b1b;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit">🗑️ Supprimer</button>' +
          '</td>' +
          '</tr>';
      }).join('');

      // BLOC ADDITIF — Actions Modifier / Supprimer (validateur)
      tbody.querySelectorAll('.tr2v-carb-edit-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var mat = btn.getAttribute('data-mat');
          var mois = btn.getAttribute('data-mois');
          editSuiviEntryPromptV(mat, mois);
          renderCarburantTableV(document.getElementById('tr2v-carb-search') ? document.getElementById('tr2v-carb-search').value : '');
        });
      });
      tbody.querySelectorAll('.tr2v-carb-del-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var mat = btn.getAttribute('data-mat');
          var mois = btn.getAttribute('data-mois');
          if (!confirm('Supprimer la saisie carburant de ' + mat + ' pour ' + mois + ' ?\n⚠️ Cette action est irréversible et libère ce véhicule/mois pour une nouvelle saisie.')) return;
          deleteSuiviEntryV(mat, mois);
          renderCarburantTableV(document.getElementById('tr2v-carb-search') ? document.getElementById('tr2v-carb-search').value : '');
        });
      });
      // FIN BLOC ADDITIF
    }

    document.getElementById('tr2v-carb-search').addEventListener('input', function() {
      renderCarburantTableV(this.value);
    });
    // BLOC ADDITIF — Filtre par mois (validateur)
    document.getElementById('tr2v-carb-mois-filter').addEventListener('change', function() {
      renderCarburantTableV(document.getElementById('tr2v-carb-search') ? document.getElementById('tr2v-carb-search').value : '');
    });
    // FIN BLOC ADDITIF

    document.getElementById('tr2v-carb-export-btn').addEventListener('click', function() {
      var list = getSuiviV();
      if (!list.length) {
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
          window.parcAuto.showToast('Aucune donnée de suivi carburant à exporter', 'error');
        return;
      }
      downloadCarburantWorkbook(list, 'suivi_carburant');
    });

    document.getElementById('tr2v-carb-back-btn').addEventListener('click', function() {
      var sess = getValidSess();
      if (sess) document.getElementById('tr2v-hub-user').textContent = '👤 ' + sess.nom;
      vScreen('hub');
    });
    // FIN BLOC ADDITIF
    var _vFilter = 'EN ATTENTE'; // par défaut : en attente
    var _histFilter = 'TOUS';

    // ── Bouton Historique ────────────────────────────────────
    document.getElementById('tr2v-historique-btn').addEventListener('click', function() {
      _histFilter = 'TOUS';
      vScreen('historique');
      // ✅ CORRECTION : délai pour laisser le DOM se mettre à jour (display:none → display:block)
      setTimeout(function() {
        // Forcer le reflow du parent pour s'assurer que l'élément est visible
        var histScreen = document.getElementById('tr2v-sc-historique');
        if (histScreen) {
          histScreen.style.display = 'block';
          void histScreen.offsetHeight; // force reflow
        }
        renderHistoriqueList(_histFilter);
      }, 100);
    });

    // ── Bouton Retour depuis Historique ──────────────────────
    document.getElementById('tr2v-back-btn').addEventListener('click', function() {
      _vFilter = 'EN ATTENTE';
      vScreen('main');
      renderValidList(_vFilter);
      renderValidStats();
    });

    // ── Supprimer l'historique (Validateur) ─────────────────
    document.getElementById('tr2v-hist-del-btn').addEventListener('click', function() {
      var data = getData();
      if (!data || !data.demandesTravaux) return;
      var traitees = data.demandesTravaux.filter(function(d){ return d.statut !== 'EN ATTENTE'; });
      if (!traitees.length) {
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
          window.parcAuto.showToast('Aucune demande traitée à supprimer', 'info');
        return;
      }
      if (!confirm('Supprimer les ' + traitees.length + ' demande(s) traitée(s) de l\'historique ?\n⚠️ Cette action est irréversible.')) return;
      data.demandesTravaux = data.demandesTravaux.filter(function(d){ return d.statut === 'EN ATTENTE'; });
      saveData();
      if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
        window.parcAuto.showToast('🗑️ Historique supprimé (' + traitees.length + ' entrée(s))', 'info');
      renderHistoriqueList(_histFilter);
      renderValidStats();
    });

    // ── Filtres Historique ───────────────────────────────────
    document.getElementById('tr2v-hist-filter-bar').querySelectorAll('.tr2v-hist-fb').forEach(function(btn) {
      btn.addEventListener('click', function() {
        document.getElementById('tr2v-hist-filter-bar').querySelectorAll('.tr2v-hist-fb')
          .forEach(function(b){ b.classList.remove('active'); });
        btn.classList.add('active');
        _histFilter = btn.dataset.hf;
        renderHistoriqueList(_histFilter);
      });
    });

    // ── Rendu Historique (validées + rejetées) ───────────────
    function renderHistoriqueList(filter) {
      var data = getData();
      var all = (data && data.demandesTravaux) ? data.demandesTravaux.slice().reverse() : [];
      // Exclure EN ATTENTE
      var demandes = all.filter(function(d){ return d.statut !== 'EN ATTENTE'; });
      if (filter && filter !== 'TOUS') {
        demandes = demandes.filter(function(d){ return d.statut === filter; });
      }

      var countEl = document.getElementById('tr2v-hist-count');
      if (countEl) countEl.textContent = demandes.length + ' demande(s) traitée(s)';

      var list = document.getElementById('tr2v-hist-list');
      if (!list) {
        console.error('[TR2V] ERREUR : tr2v-hist-list introuvable');
        return;
      }
      // ✅ S'assurer que le parent est visible avant d'écrire
      var histScreen = document.getElementById('tr2v-sc-historique');
      if (histScreen) {
        histScreen.style.display = 'block';
        void histScreen.offsetHeight;
      }
      if (!demandes.length) {
        list.innerHTML = '<div class="tr2v-empty">📭 Aucune demande traitée' + (filter && filter !== 'TOUS' ? ' dans cette catégorie' : '') + '</div>';
        return;
      }

      list.innerHTML = demandes.map(function(d) {
        var badgeHtml = d.statut === 'VALIDÉE'
          ? '<span class="tr2v-badge-ok">✅ Validée</span>'
          : '<span class="tr2v-badge-ko">❌ Rejetée</span>';

        var infoTraitement = '<div class="tr2v-treated">' +
          (d.commentaire ? '💬 ' + d.commentaire : (d.statut === 'VALIDÉE' ? '✅ Demande validée' : '❌ Demande rejetée')) +
          (d.dateTraitement ? ' — le ' + formatDate(d.dateTraitement) : '') +
          (d.validePar ? ' par <strong>' + avecCivilite(d.validePar) + '</strong>' : '') +
        '</div>';

        return '<div class="tr2v-card" id="hist-card-' + d.id + '">' +
          '<div class="tr2v-card-hd">' +
            '<span class="tr2v-card-num">' + (d.numero||'—') + '</span>' +
            badgeHtml +
            '<span class="tr2v-card-date">' + formatDate(d.dateDemande) + '</span>' +
            '<button id="tr2v-hist-print-' + d.id + '" style="background:#003087;color:#fff;border:none;border-radius:7px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;">🖨️ Imprimer</button>' +
          '</div>' +
          '<div class="tr2v-card-body">' +
            '<div class="tr2v-card-row">' +
              '<div><div class="tr2v-lbl">Demandeur</div><div class="tr2v-val">' + avecCivilite(d.nomDemandeur||'—') + '</div></div>' +
              '<div><div class="tr2v-lbl">Division</div><div class="tr2v-val">' + (d.division||'—') + '</div></div>' +
            '</div>' +
            '<div class="tr2v-card-row">' +
              '<div><div class="tr2v-lbl">Matricule</div><div class="tr2v-val">' + (d.matricule||'—') + '</div></div>' +
              '<div><div class="tr2v-lbl">Marque / Km</div><div class="tr2v-val">' + (d.marque||'—') + (d.indexKm ? ' — ' + d.indexKm + ' km' : '') + '</div></div>' +
            '</div>' +
            '<div class="tr2v-nat"><div class="l">Nature de l\'intervention</div><div class="v">' + (d.natureIntervention||'—') + '</div></div>' +
            (d.cgReponse ? '<div style="background:#EDE9FE;border-left:3px solid #7c3aed;border-radius:0 7px 7px 0;padding:8px 12px;margin:6px 0;"><div style="font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:#5b21b6;font-weight:700;margin-bottom:3px;">🏗️ Réponse Chef de Garage</div><div style="font-size:13px;color:#1e293b;">' + d.cgReponse + '</div></div>' : '') +
          '</div>' +
          infoTraitement +
        '</div>';
      }).join('');

      // Attacher boutons impression
      demandes.forEach(function(d) {
        var btnPrint = document.getElementById('tr2v-hist-print-' + d.id);
        if (btnPrint) btnPrint.addEventListener('click', function() { printDemandeShared(d); });
      });
    }

    // ── Stats ────────────────────────────────────────────────
    function renderValidStats() {
      var data = getData();
      var demandes = (data && data.demandesTravaux) ? data.demandesTravaux : [];
      var total   = demandes.length;
      var pending = demandes.filter(function(d){ return d.statut === 'EN ATTENTE'; }).length;
      var valid   = demandes.filter(function(d){ return d.statut === 'VALIDÉE'; }).length;
      var reject  = demandes.filter(function(d){ return d.statut === 'REJETÉE'; }).length;

      document.getElementById('tr2v-stats').innerHTML =
        '<div class="tr2v-stat total"><div class="n">' + total   + '</div><div class="l">Total</div></div>' +
        '<div class="tr2v-stat pending"><div class="n">' + pending + '</div><div class="l">En attente</div></div>' +
        '<div class="tr2v-stat valid"><div class="n">' + valid   + '</div><div class="l">Validées</div></div>' +
        '<div class="tr2v-stat reject"><div class="n">' + reject  + '</div><div class="l">Rejetées</div></div>';

      // Badge bouton flottant
      var badge = document.getElementById('tr2v-float-badge');
      if (badge) {
        badge.style.display = pending > 0 ? '' : 'none';
        badge.textContent = pending;
      }
    }

    // ── Liste des demandes (EN ATTENTE uniquement) ───────────
    function renderValidList(filter) {
      var data = getData();
      var demandes = (data && data.demandesTravaux) ? data.demandesTravaux.slice().reverse() : [];
      // Toujours filtrer : seules les EN ATTENTE s'affichent ici
      demandes = demandes.filter(function(d){ return d.statut === 'EN ATTENTE'; });

      var list = document.getElementById('tr2v-list');
      if (!demandes.length) {
        list.innerHTML = '<div class="tr2v-empty">✅ Aucune demande en attente — <button onclick="document.getElementById(\'tr2v-historique-btn\').click()" style="background:#F3E8FF;color:#6b21a8;border:none;border-radius:8px;padding:6px 14px;font-size:13px;font-weight:700;cursor:pointer;margin-top:8px">📁 Voir l\'historique</button></div>';
        return;
      }

      list.innerHTML = demandes.map(function(d) {
        var badgeHtml = '<span class="tr2v-badge-wait">⏳ En attente</span>';

        var actionsHtml =
          // Champ Observation pour le validateur
          '<div style="background:#EFF6FF;border-radius:10px;padding:12px 14px;margin-bottom:10px;border:1.5px solid #BFDBFE;">' +
            '<label style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase;letter-spacing:.5px;display:block;margin-bottom:6px;">📝 Observation / Remarque (optionnel)</label>' +
            '<textarea class="tr2v-reject-txt" id="obs-' + d.id + '" style="border-color:#BFDBFE;background:#fff;" placeholder="Ajoutez une observation, remarque ou instruction…"></textarea>' +
          '</div>' +
          '<div class="tr2v-reject-wrap" id="rw-' + d.id + '" style="display:none">' +
            '<label>Motif de rejet (optionnel)</label>' +
            '<textarea class="tr2v-reject-txt" id="rtxt-' + d.id + '" placeholder="Précisez le motif de rejet…"></textarea>' +
            '<button class="tr2v-btn-ko" style="margin-top:8px;width:100%" id="rconf-' + d.id + '" data-id="' + d.id + '">❌ Confirmer le rejet</button>' +
          '</div>' +
          '<div class="tr2v-actions">' +
            '<button class="tr2v-btn-ok" data-id="' + d.id + '" id="vok-' + d.id + '">✅ Valider</button>' +
            '<button class="tr2v-btn-ko" data-id="' + d.id + '" id="vko-' + d.id + '" style="background:#f1f5f9;color:#374151">❌ Rejeter</button>' +
          '</div>';

        return '<div class="tr2v-card" id="card-' + d.id + '">' +
          '<div class="tr2v-card-hd">' +
            '<span class="tr2v-card-num">' + (d.numero||'—') + '</span>' +
            badgeHtml +
            '<span class="tr2v-card-date">' + formatDate(d.dateDemande) + '</span>' +
            '<button id="tr2v-print-' + d.id + '" style="background:#003087;color:#fff;border:none;border-radius:7px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;">🖨️ Imprimer</button>' +
          '</div>' +
          '<div class="tr2v-card-body">' +
            '<div class="tr2v-card-row">' +
              '<div><div class="tr2v-lbl">Demandeur</div><div class="tr2v-val">' + avecCivilite(d.nomDemandeur||'—') + '</div></div>' +
              '<div><div class="tr2v-lbl">Division</div><div class="tr2v-val">' + (d.division||'—') + '</div></div>' +
            '</div>' +
            '<div class="tr2v-card-row">' +
              '<div><div class="tr2v-lbl">Matricule</div><div class="tr2v-val">' + (d.matricule||'—') + '</div></div>' +
              '<div><div class="tr2v-lbl">Marque / Km</div><div class="tr2v-val">' + (d.marque||'—') + (d.indexKm ? ' — ' + d.indexKm + ' km' : '') + '</div></div>' +
            '</div>' +
            '<div class="tr2v-nat"><div class="l">Nature de l\'intervention</div><div class="v">' + (d.natureIntervention||'—') + '</div></div>' +
            (d.cgReponse ? '<div style="background:#EDE9FE;border-left:3px solid #7c3aed;border-radius:0 7px 7px 0;padding:8px 12px;margin:6px 0;"><div style="font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:#5b21b6;font-weight:700;margin-bottom:3px;">🏗️ Réponse Chef de Garage</div><div style="font-size:13px;color:#1e293b;">' + d.cgReponse + '</div></div>' : '') +
          '</div>' +
          actionsHtml +
        '</div>';
      }).join('');

      // Attacher les événements
      demandes.forEach(function(d) {
        // Bouton impression
        var btnPrint = document.getElementById('tr2v-print-' + d.id);
        if (btnPrint) btnPrint.addEventListener('click', function() { printDemandeShared(d); });

        // Valider — récupère aussi l'observation
        var btnOk = document.getElementById('vok-' + d.id);
        if (btnOk) btnOk.addEventListener('click', function() {
          var observation = (document.getElementById('obs-' + d.id) || {}).value || '';
          validaterAction(d.id, 'VALIDÉE', observation);
        });

        // Rejeter — afficher textarea
        var btnKo = document.getElementById('vko-' + d.id);
        if (btnKo) btnKo.addEventListener('click', function() {
          var rw = document.getElementById('rw-' + d.id);
          if (rw) { rw.style.display = rw.style.display === 'none' ? '' : 'none'; }
          if (btnOk) { btnOk.disabled = rw.style.display !== 'none'; }
        });

        // Confirmer rejet — récupère observation + motif
        var btnConf = document.getElementById('rconf-' + d.id);
        if (btnConf) btnConf.addEventListener('click', function() {
          var observation = (document.getElementById('obs-' + d.id) || {}).value || '';
          var motif = (document.getElementById('rtxt-' + d.id) || {}).value || '';
          var fullComment = observation ? (observation + (motif ? '\n---\nMotif rejet : ' + motif : '')) : motif;
          validaterAction(d.id, 'REJETÉE', fullComment);
        });
      });
    }

    // ── Action valider / rejeter ─────────────────────────────
    function validaterAction(id, newStatut, comment) {
      var data = getData();
      if (!data) return;
      var d = (data.demandesTravaux || []).find(function(x){ return x.id === id; });
      if (!d) return;
      d.statut           = newStatut;
      d.commentaire      = comment || d.commentaire || '';
      d.dateTraitement   = new Date().toISOString();
      var sess = getValidSess();
      d.validePar        = sess ? sess.nom : 'Validateur';
      d.valideParTitre   = sess ? getTitreValidateur(sess.nom) : '';
      // BLOC ADDITIF — notifier Chef Garage (reset flag lu)
      if (newStatut === 'VALIDÉE') { d.cgLu = false; d.cgTraite = false; }
      // FIN BLOC ADDITIF
      saveData();
      bipAlert3('valid'); // 🔔 bip × 3 validation/rejet
      _vLastBip = Date.now(); // BLOC CORRECTIF — repousse la prochaine série (évite un bip parasite pendant la synchronisation)

      if (window.parcAuto && typeof window.parcAuto.showToast === 'function') {
        window.parcAuto.showToast(
          newStatut === 'VALIDÉE' ? '✅ Demande ' + (d.numero||'') + ' validée' : '❌ Demande ' + (d.numero||'') + ' rejetée',
          newStatut === 'VALIDÉE' ? 'success' : 'error'
        );
      }
      renderValidStats();
      // ✅ Basculer automatiquement vers l'historique après validation/rejet
      _histFilter = newStatut; // afficher directement le bon filtre
      vScreen('historique');
      // Mettre à jour le bouton actif dans la barre de filtre historique
      document.getElementById('tr2v-hist-filter-bar').querySelectorAll('.tr2v-hist-fb').forEach(function(b){
        b.classList.toggle('active', b.dataset.hf === _histFilter);
      });
      // ✅ Délai pour laisser le DOM se mettre à jour
      setTimeout(function() {
        var histScreen = document.getElementById('tr2v-sc-historique');
        if (histScreen) {
          histScreen.style.display = 'block';
          void histScreen.offsetHeight;
        }
        renderHistoriqueList(_histFilter);
      }, 100);
    }

    // ── Mise à jour badge au démarrage ───────────────────────
    setTimeout(renderValidStats, 2500);

    // BLOC ADDITIF — Polling validateur avec fetch Gist + alerte sonore
    var _vPollLastCount = -1;
    // BLOC CORRECTIF — Bip répété tant qu'une demande reste "EN ATTENTE" (jusqu'à validation / rejet).
    // Avant : une seule série de bips à l'arrivée d'une nouvelle demande. Maintenant : cette série est
    // rejouée toutes les TR2_BIP_REPEAT_MS tant qu'il reste au moins une demande en attente ; elle s'arrête
    // dès que toutes les demandes sont validées ou rejetées. Pour changer le rythme : modifier la valeur ci-dessous.
    var TR2_BIP_REPEAT_MS = 30000;   // 30 secondes entre deux séries de bips
    var _vLastBip = 0;               // horodatage de la dernière série de bips (0 = aucune demande en attente)
    setInterval(function() {
      try {
      if (!isValidDevice()) return; // sécurité : jamais de bip sur un appareil non autorisé
      if (typeof window._tr2FetchAndInject !== 'function') return;
      window._tr2FetchAndInject(function() {
        var data = getData();
        var pendingCount = (data && data.demandesTravaux||[]).filter(function(d){ return d.statut==='EN ATTENTE'; }).length;
        if (_vPollLastCount >= 0 && pendingCount > _vPollLastCount) {
          bipAlert3('new');
          _vLastBip = Date.now(); // BLOC CORRECTIF — nouvelle demande : bip immédiat, puis répétition
          var vOverlay = document.getElementById('tr2v-overlay');
          if (vOverlay && vOverlay.classList.contains('open')) {
            var vSess = getValidSess();
            if (vSess) renderValidList('EN ATTENTE');
          }
        }
        // BLOC CORRECTIF — demandes toujours en attente : on rejoue la série de bips (aussi à l'ouverture de l'appli)
        else if (pendingCount > 0 && Date.now() - _vLastBip >= TR2_BIP_REPEAT_MS - 1000) {
          bipAlert3('new');
          _vLastBip = Date.now();
        }
        if (pendingCount === 0) _vLastBip = 0; // plus rien en attente : le bip s'arrête
        _vPollLastCount = pendingCount;
        renderValidStats();
      });
      } catch(e) { console.warn('[TR2 poll validateur]', e); }
    }, 15000);
    // FIN BLOC ADDITIF — Polling validateur
  }
  // FIN BLOC ADDITIF — INTERFACE VALIDATEUR

  // ══════════════════════════════════════════════════════════
  // BLOC ADDITIF — INTERFACE CHEF GARAGE
  // ══════════════════════════════════════════════════════════
  function initChefGarageInterface() {

    // ── Bouton flottant ──────────────────────────────────────
    var cgBtn = document.createElement('button');
    cgBtn.id = 'tr2cg-open-btn';
    cgBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.07 4.93a10 10 0 0 1 0 14.14\"/><path d=\"M4.93 4.93a10 10 0 0 0 0 14.14\"/><path d=\"M15.54 8.46a5 5 0 0 1 0 7.07\"/><path d=\"M8.46 8.46a5 5 0 0 0 0 7.07\"/></svg> Chef Garage <span class="badge" id="tr2cg-badge" style="display:none">0</span>';
    var _tr2Bar2 = document.getElementById('tr2-bottom-bar');
    if (!_tr2Bar2) { _tr2Bar2 = document.createElement('div'); _tr2Bar2.id = 'tr2-bottom-bar'; document.body.appendChild(_tr2Bar2); }
    _tr2Bar2.appendChild(cgBtn);

    // ── Modal Chef Garage ────────────────────────────────────
    var cgOverlay = document.createElement('div');
    cgOverlay.id = 'tr2cg-overlay';
    cgOverlay.innerHTML =
      '<div id="tr2cg-modal" role="dialog" aria-modal="true">' +
        '<div class="tr2cg-hd">' +
          '<div><h2>🏗️ Chef de Garage</h2><p id="tr2cg-user-lbl">Parc Auto DRT Sfax</p></div>' +
          '<button class="tr2cg-x" id="tr2cg-close">✕</button>' +
        '</div>' +
        '<div class="tr2cg-bd">' +

          // ── Écran Login Chef Garage ──
          '<div id="tr2cg-sc-login">' +
            '<div style="text-align:center;padding:10px 0 18px">' +
              '<div style="font-size:44px;margin-bottom:10px">🏗️</div>' +
              '<h3 style="color:#1e293b;font-size:16px;font-weight:700;margin:0 0 4px">Espace Chef de Garage</h3>' +
              '<p style="color:#64748b;font-size:13px;margin:0 0 20px">Accès aux demandes validées</p>' +
            '</div>' +
            '<div id="tr2cg-login-err" style="display:none;background:#FEE2E2;color:#991b1b;border-radius:8px;padding:9px 13px;font-size:13px;margin-bottom:12px;"></div>' +
            '<div style="margin-bottom:14px;">' +
              '<label style="display:block;font-size:11px;font-weight:700;color:#374151;text-transform:uppercase;letter-spacing:.5px;margin-bottom:5px;">Mot de passe</label>' +
              '<input type="password" id="tr2cg-pwd" placeholder="••••••••••" autocomplete="current-password" style="width:100%;box-sizing:border-box;padding:10px 13px;border:1.5px solid #e2e8f0;border-radius:9px;font-size:14px;outline:none;font-family:inherit;">' +
            '</div>' +
            '<button style="width:100%;padding:13px;background:linear-gradient(135deg,#064e3b,#065f46);color:#fff;border:none;border-radius:11px;font-size:15px;font-weight:700;cursor:pointer;" id="tr2cg-login-btn">🚪 Accéder</button>' +
          '</div>' +

          // ── Écran Principal Chef Garage ──
          '<div id="tr2cg-sc-main" style="display:none;">' +
            '<div class="tr2cg-user-bar">' +
              '<span>👷 <span id="tr2cg-nom-bar">—</span> — Chef de Parc</span>' +
              '<button class="tr2cg-logout" id="tr2cg-refresh-btn" style="background:#DBEAFE;color:#1e40af">🔄 Actualiser</button>' +
              '<button class="tr2cg-logout" id="tr2cg-hist-del-btn" style="background:#FEE2E2;color:#991b1b">🗑️ Effacer l&#39;historique</button>' +
              '<button class="tr2cg-logout" id="tr2cg-logout-btn">🚪 Déconnecter</button>' +
              '<button class="tr2cg-logout" id="tr2cg-forget-btn" style="background:#FEF3C7;color:#92400e">📴 Oublier l&#39;appareil</button>' +
            '</div>' +
            '<div class="tr2cg-stats">' +
              '<div class="tr2cg-stat total"><div class="n" id="tr2cg-st-total">0</div><div class="l">Reçues</div></div>' +
              '<div class="tr2cg-stat new"><div class="n" id="tr2cg-st-new">0</div><div class="l">Nouvelles</div></div>' +
              '<div class="tr2cg-stat done"><div class="n" id="tr2cg-st-done">0</div><div class="l">Traitées</div></div>' +
            '</div>' +
            '<div class="tr2cg-filter-bar">' +
              '<button class="tr2cg-fb active" data-cgf="TOUS">Toutes</button>' +
              '<button class="tr2cg-fb" data-cgf="NOUVEAU">🟠 Nouvelles</button>' +
              '<button class="tr2cg-fb" data-cgf="TRAITÉ">✅ Traitées</button>' +
            '</div>' +
            '<div id="tr2cg-list"></div>' +
          '</div>' +

        '</div>' +
      '</div>';
    document.body.appendChild(cgOverlay);

    // BLOC ADDITIF — Modal Observation + Réponse Chef Garage
    var cgObsModal = document.createElement('div');
    cgObsModal.id = 'tr2cg-obs-modal';
    cgObsModal.innerHTML =
      '<div id="tr2cg-obs-box">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">' +
          '<h3 style="margin:0;font-size:16px;font-weight:700;color:#1e293b;">✍️ Observation & Réponse</h3>' +
          '<button id="tr2cg-obs-close" style="background:#f1f5f9;border:none;border-radius:50%;width:30px;height:30px;cursor:pointer;font-size:16px;">✕</button>' +
        '</div>' +
        '<div id="tr2cg-obs-deminfo" style="background:#f8fafc;border-radius:10px;padding:10px 14px;margin-bottom:14px;font-size:13px;color:#374151;"></div>' +
        '<div style="margin-bottom:14px;">' +
          '<label style="display:block;font-size:11px;font-weight:700;color:#374151;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">📝 Observation du Chef de Garage</label>' +
          '<textarea id="tr2cg-obs-text" rows="4" placeholder="Saisissez votre observation sur cette demande…" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #e2e8f0;border-radius:9px;font-size:13px;font-family:inherit;resize:vertical;outline:none;"></textarea>' +
        '</div>' +
        '<div style="margin-bottom:18px;">' +
          '<label style="display:block;font-size:11px;font-weight:700;color:#7c3aed;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">💬 Réponse (visible demandeur + validateurs)</label>' +
          '<textarea id="tr2cg-rep-text" rows="3" placeholder="Réponse envoyée au demandeur et aux validateurs…" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #c4b5fd;border-radius:9px;font-size:13px;font-family:inherit;resize:vertical;outline:none;"></textarea>' +
        '</div>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
          '<button id="tr2cg-obs-cancel" style="background:#f1f5f9;color:#374151;border:none;border-radius:9px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer;">Annuler</button>' +
          '<button id="tr2cg-obs-save" style="background:linear-gradient(135deg,#064e3b,#065f46);color:#fff;border:none;border-radius:9px;padding:10px 20px;font-size:13px;font-weight:700;cursor:pointer;">💾 Enregistrer & Envoyer</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cgObsModal);

    var _cgObsCurrentId = null;

    function openCGObsModal(dem) {
      _cgObsCurrentId = dem.id;
      var info = document.getElementById('tr2cg-obs-deminfo');
      if (info) info.innerHTML =
        '<strong>' + (dem.numero||'—') + '</strong> — ' + avecCivilite(dem.nomDemandeur||'—') +
        ' &nbsp;|&nbsp; Matricule : <strong>' + (dem.matricule||'—') + '</strong>' +
        ' &nbsp;|&nbsp; Validé par : <strong>' + avecCivilite(dem.validePar||'—') + '</strong>';
      var obsEl = document.getElementById('tr2cg-obs-text');
      var repEl = document.getElementById('tr2cg-rep-text');
      if (obsEl) obsEl.value = dem.cgObservation || '';
      if (repEl) repEl.value = dem.cgReponse || '';
      cgObsModal.classList.add('open');
      setTimeout(function(){ if (obsEl) obsEl.focus(); }, 100);
    }

    function closeCGObsModal() {
      cgObsModal.classList.remove('open');
      _cgObsCurrentId = null;
    }

    document.getElementById('tr2cg-obs-close').addEventListener('click', closeCGObsModal);
    document.getElementById('tr2cg-obs-cancel').addEventListener('click', closeCGObsModal);
    cgObsModal.addEventListener('click', function(e){ if (e.target === cgObsModal) closeCGObsModal(); });

    document.getElementById('tr2cg-obs-save').addEventListener('click', function() {
      if (!_cgObsCurrentId) return;
      var data = getData();
      var dem = (data && data.demandesTravaux || []).find(function(x){ return x.id === _cgObsCurrentId; });
      if (!dem) return;
      var obsVal = (document.getElementById('tr2cg-obs-text') || {}).value || '';
      var repVal = (document.getElementById('tr2cg-rep-text') || {}).value || '';
      dem.cgObservation = obsVal.trim();
      dem.cgReponse     = repVal.trim();
      dem.cgReponsePar  = 'Chef de Parc';
      dem.cgReponseDate = new Date().toISOString();
      // BLOC CORRECTIF — la fusion (tr2FetchAndInject / loadData admin) détermine
      // la version la plus récente d'une demande via dateTraitement (ou à défaut
      // dateDemande). Cette fonction ne mettait jamais à jour dateTraitement : la
      // réponse du Chef Garage avait donc le même repère de fraîcheur que l'ancien
      // état "VALIDÉE" posé par le Validateur. En cas d'égalité de timestamp, la
      // comparaison stricte (tLocal > tExisting) fait toujours gagner la version
      // venant du fetch/cloud — la réponse locale pouvait disparaître au prochain
      // rafraîchissement sur n'importe quel appareil.
      dem.dateTraitement = new Date().toISOString();
      // FIN BLOC CORRECTIF
      saveData();
      closeCGObsModal();
      renderCGList(_cgFilter);
      if (window.parcAuto && typeof window.parcAuto.showToast === 'function') {
        window.parcAuto.showToast('✅ Observation et réponse enregistrées', 'success');
      }
      bipAlert3('valid'); // son confirmation réponse enregistrée
    });
    // FIN BLOC ADDITIF — Modal Observation + Réponse Chef Garage

    // ── Navigation écrans ────────────────────────────────────
    function cgScreen(n) {
      document.getElementById('tr2cg-sc-login').style.display = n === 'login' ? '' : 'none';
      document.getElementById('tr2cg-sc-main').style.display  = n === 'main'  ? '' : 'none';
    }

    // ── Stats + badge ────────────────────────────────────────
    function renderCGStats() {
      var data = getData();
      var all = (data && data.demandesTravaux || []).filter(function(d){ return d.statut === 'VALIDÉE'; });
      var newCount = all.filter(function(d){ return !d.cgLu; }).length;
      var doneCount = all.filter(function(d){ return d.cgTraite; }).length;
      var stTotal = document.getElementById('tr2cg-st-total');
      var stNew   = document.getElementById('tr2cg-st-new');
      var stDone  = document.getElementById('tr2cg-st-done');
      if (stTotal) stTotal.textContent = all.length;
      if (stNew)   stNew.textContent   = newCount;
      if (stDone)  stDone.textContent  = doneCount;
      // Badge flottant
      var badge = document.getElementById('tr2cg-badge');
      if (badge) {
        badge.textContent = newCount;
        badge.style.display = newCount > 0 ? 'inline-block' : 'none';
      }
      // BLOC CORRECTIF — bandeau visible si la dernière synchro cloud a échoué
      // (au lieu de rester silencieusement sur d'anciennes données locales)
      var syncWarn = document.getElementById('tr2cg-sync-warn');
      if (!syncWarn) {
        var mainSc = document.getElementById('tr2cg-sc-main');
        if (mainSc) {
          syncWarn = document.createElement('div');
          syncWarn.id = 'tr2cg-sync-warn';
          syncWarn.style.cssText = 'display:none;background:#FEE2E2;color:#991b1b;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:600;margin-bottom:10px;text-align:center;';
          syncWarn.textContent = '⚠️ Synchronisation impossible — données locales affichées, elles peuvent être obsolètes';
          mainSc.insertBefore(syncWarn, mainSc.firstChild);
        }
      }
      if (syncWarn) syncWarn.style.display = (window._tr2LastFetchOk === false) ? 'block' : 'none';
      // FIN BLOC CORRECTIF
    }

    // ── Rendu liste demandes validées ───────────────────────
    var _cgFilter = 'TOUS';

    function renderCGList(filter) {
      _cgFilter = filter || 'TOUS';
      var data = getData();
      var all = (data && data.demandesTravaux || [])
        .filter(function(d){ return d.statut === 'VALIDÉE'; })
        .slice().reverse();
      var demandes = all;
      if (_cgFilter === 'NOUVEAU') demandes = all.filter(function(d){ return !d.cgLu; });
      if (_cgFilter === 'TRAITÉ')  demandes = all.filter(function(d){ return !!d.cgTraite; });
      var list = document.getElementById('tr2cg-list');
      if (!list) return;
      if (!demandes.length) {
        list.innerHTML = '<div style="text-align:center;padding:40px 20px;color:#94a3b8;font-size:14px;">📭 Aucune demande' + (_cgFilter !== 'TOUS' ? ' dans cette catégorie' : ' validée pour le moment') + '</div>';
        return;
      }

      // Marquer comme lues
      demandes.forEach(function(d) {
        if (!d.cgLu) {
          d.cgLu = true;
          // pas de saveData ici pour ne pas spammer — on sauve à la fin
        }
      });
      saveData();
      renderCGStats();

      list.innerHTML = demandes.map(function(d) {
        var isNew  = !d.cgTraite;
        var km     = parseInt(d.indexKm||0).toLocaleString('fr-FR');
        var obsHtml = d.commentaire
          ? '<div class="tr2cg-obs"><div class="tr2cg-lbl" style="color:#1d4ed8;">💬 Observation du validateur</div><div style="font-size:13px;color:#1e293b;margin-top:4px;">' + d.commentaire + '</div></div>'
          : '';
        // BLOC ADDITIF — observation chef garage + réponse
        var cgObsHtml = d.cgObservation
          ? '<div class="tr2cg-cgobs"><div class="tr2cg-lbl" style="color:#7c3aed;">🏗️ Observation Chef de Garage</div><div style="font-size:13px;color:#1e293b;margin-top:4px;">' + d.cgObservation + '</div></div>'
          : '';
        var cgRepHtml = d.cgReponse
          ? '<div style="background:#EDE9FE;border-left:4px solid #7c3aed;border-radius:0 8px 8px 0;padding:10px 14px;margin:8px 0;">' +
              '<div class="tr2cg-lbl" style="color:#5b21b6;">💬 Réponse Chef de Garage</div>' +
              '<div style="font-size:13px;color:#1e293b;margin-top:4px;line-height:1.5;">' + d.cgReponse + '</div>' +
              '<div style="font-size:10px;color:#94a3b8;margin-top:4px;">' + formatDate(d.cgReponseDate) + '</div>' +
            '</div>'
          : '';
        var sigHtml = '';
        // FIN BLOC ADDITIF
        var traiteBadge = d.cgTraite
          ? '<span style="background:#D1FAE5;color:#065f46;border-radius:20px;padding:2px 10px;font-size:11px;font-weight:700;">✅ Traité</span>'
          : '<span style="background:#FEF3E2;color:#92400e;border-radius:20px;padding:2px 10px;font-size:11px;font-weight:700;">🟠 Nouveau</span>';
        return '<div class="tr2cg-card' + (isNew && !d.cgTraite ? ' new-card' : '') + '" id="cgcard-' + d.id + '">' +
          '<div class="tr2cg-card-hd">' +
            '<span style="font-weight:800;color:#064e3b;font-size:14px;">' + (d.numero||'—') + '</span>' +
            '<span class="tr2v-badge-ok">✅ Validée</span>' +
            traiteBadge +
            '<span style="font-size:12px;color:#64748b;flex:1;text-align:right;">' + formatDate(d.dateTraitement||d.dateDemande) + '</span>' +
            '<button id="tr2cg-print-' + d.id + '" style="background:#003087;color:#fff;border:none;border-radius:7px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">🖨️</button>' +
          '</div>' +
          '<div class="tr2cg-card-body">' +
            '<div class="tr2cg-card-row">' +
              '<div><div class="tr2cg-lbl">Demandeur</div><div class="tr2cg-val">' + avecCivilite(d.nomDemandeur||'—') + '</div></div>' +
              '<div><div class="tr2cg-lbl">Division / Subdivision</div><div class="tr2cg-val">' + (d.division||'—') + ' / ' + (d.subdivision||'—') + '</div></div>' +
            '</div>' +
            '<div class="tr2cg-card-row">' +
              '<div><div class="tr2cg-lbl">Matricule</div><div class="tr2cg-val">' + (d.matricule||'—') + '</div></div>' +
              '<div><div class="tr2cg-lbl">Marque / Km</div><div class="tr2cg-val">' + (d.marque||'—') + ' — ' + km + ' km</div></div>' +
            '</div>' +
            '<div class="tr2cg-card-row">' +
              '<div><div class="tr2cg-lbl">Validé par</div><div class="tr2cg-val">' + avecCivilite(d.validePar||'—') + '</div></div>' +
              '<div><div class="tr2cg-lbl">Date validation</div><div class="tr2cg-val">' + formatDate(d.dateTraitement) + '</div></div>' +
            '</div>' +
            '<div class="tr2cg-nat"><div class="tr2cg-lbl">Nature de l\'intervention</div><div style="font-size:13px;color:#1e293b;margin-top:4px;line-height:1.5;">' + (d.natureIntervention||'—') + '</div></div>' +
            obsHtml +
            cgObsHtml +
            cgRepHtml +
            sigHtml +
            '<div style="margin-top:10px;display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;">' +
              '<button class="tr2cg-rep-btn" id="tr2cg-obs-btn-' + d.id + '">✍️ Observation / Répondre' + (d.cgReponse ? '<span class="tr2-cgr-badge">✓</span>' : '') + '</button>' +
              '<button class="tr2cg-done-btn' + (d.cgTraite ? ' done' : '') + '" id="tr2cg-done-' + d.id + '" data-id="' + d.id + '">' + (d.cgTraite ? '✅ Traité' : '🔧 Marquer traité') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');

      // Événements
      demandes.forEach(function(d) {
        var btnPrint = document.getElementById('tr2cg-print-' + d.id);
        if (btnPrint) btnPrint.addEventListener('click', function() { printDemandeShared(d); });
        // BLOC ADDITIF — bouton Observation/Répondre
        var btnObs = document.getElementById('tr2cg-obs-btn-' + d.id);
        if (btnObs) btnObs.addEventListener('click', (function(dem) {
          return function() {
            // Recharger l'objet frais depuis getData()
            var fresh = (getData().demandesTravaux || []).find(function(x){ return x.id === dem.id; }) || dem;
            openCGObsModal(fresh);
          };
        })(d));
        // FIN BLOC ADDITIF
        var btnDone = document.getElementById('tr2cg-done-' + d.id);
        if (btnDone) btnDone.addEventListener('click', function() {
          var data2 = getData();
          var dem = (data2 && data2.demandesTravaux || []).find(function(x){ return x.id === d.id; });
          if (dem) {
            dem.cgTraite = !dem.cgTraite;
            saveData();
            renderCGList(_cgFilter);
            renderCGStats();
          }
        });
      });
    }

    // ── Login ────────────────────────────────────────────────
    function doCGLogin() {
      var pwd = (document.getElementById('tr2cg-pwd') || {}).value || '';
      var nom = resolveCG(pwd.trim());
      var errEl = document.getElementById('tr2cg-login-err');
      if (nom) {
        setCGSess(nom);
        errEl.style.display = 'none';
        document.getElementById('tr2cg-nom-bar').textContent = nom;
        cgScreen('main');
        renderCGStats();
        renderCGList('TOUS');
      } else {
        errEl.textContent = 'Mot de passe incorrect.';
        errEl.style.display = 'block';
        document.getElementById('tr2cg-pwd').value = '';
      }
    }

    // ── Ouverture modal ──────────────────────────────────────
    cgBtn.addEventListener('click', function() {
      cgOverlay.classList.add('open');
      var sess = getCGSess();
      if (sess) {
        document.getElementById('tr2cg-nom-bar').textContent = sess.nom;
        cgScreen('main');
        renderCGStats();
        renderCGList('TOUS');
      } else {
        cgScreen('login');
        document.getElementById('tr2cg-pwd').value = '';
        document.getElementById('tr2cg-login-err').style.display = 'none';
        setTimeout(function(){ document.getElementById('tr2cg-pwd').focus(); }, 120);
      }
    });

    document.getElementById('tr2cg-close').addEventListener('click', function() { cgOverlay.classList.remove('open'); });
    cgOverlay.addEventListener('click', function(e){ if (e.target === cgOverlay) cgOverlay.classList.remove('open'); });

    document.getElementById('tr2cg-login-btn').addEventListener('click', doCGLogin);
    document.getElementById('tr2cg-pwd').addEventListener('keydown', function(e){ if (e.key === 'Enter') doCGLogin(); });

    document.getElementById('tr2cg-logout-btn').addEventListener('click', function() {
      if (!confirm('Se déconnecter de l\'espace Chef Garage ?')) return;
      delCGSess();
      cgScreen('login');
      document.getElementById('tr2cg-pwd').value = '';
    });

    // BLOC ADDITIF — Oublier l'appareil (retire l'autorisation Chef Garage de ce téléphone)
    document.getElementById('tr2cg-forget-btn').addEventListener('click', function() {
      if (!confirm("Oublier cet appareil ? Le bouton Chef Garage disparaîtra et un mot de passe sera de nouveau nécessaire pour le réactiver sur ce téléphone.")) return;
      clearCGDevice();
      delCGSess();
      cgOverlay.classList.remove('open');
      cgBtn.remove();
      cgOverlay.remove();
      updateReserveCardVisibility();
    });
    // FIN BLOC ADDITIF — Oublier l'appareil

    // BLOC ADDITIF — Boutons "Actualiser" et "Effacer l'historique" (Chef Garage)
    document.getElementById('tr2cg-refresh-btn').addEventListener('click', function() {
      var btn = this;
      var oldHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '⏳ Actualisation…';
      function done(ok) {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
        renderCGList(_cgFilter);
        renderCGStats();
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function') {
          window.parcAuto.showToast(ok === false ? '⚠️ Actualisation impossible — données locales' : '🔄 Liste actualisée', ok === false ? 'error' : 'success');
        }
      }
      if (typeof window._tr2FetchAndInject === 'function') {
        window._tr2FetchAndInject(function() { done(window._tr2LastFetchOk !== false); });
      } else {
        done(false);
      }
    });

    document.getElementById('tr2cg-hist-del-btn').addEventListener('click', function() {
      var data = getData();
      if (!data || !data.demandesTravaux) return;
      var traitees = data.demandesTravaux.filter(function(d){ return d.statut === 'VALIDÉE' && d.cgTraite; });
      if (!traitees.length) {
        if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
          window.parcAuto.showToast('Aucune demande traitée à effacer', 'info');
        return;
      }
      if (!confirm('Effacer les ' + traitees.length + ' demande(s) traitée(s) de l\'historique Chef Garage ?\n⚠️ Cette action est irréversible.')) return;
      data.demandesTravaux = data.demandesTravaux.filter(function(d){ return !(d.statut === 'VALIDÉE' && d.cgTraite); });
      saveData();
      renderCGList(_cgFilter);
      renderCGStats();
      if (window.parcAuto && typeof window.parcAuto.showToast === 'function')
        window.parcAuto.showToast('🗑️ Historique effacé (' + traitees.length + ' entrée(s))', 'info');
    });
    // FIN BLOC ADDITIF — Boutons Actualiser / Effacer l'historique

    // ── Filtres ──────────────────────────────────────────────
    cgOverlay.querySelectorAll('.tr2cg-fb').forEach(function(btn) {
      btn.addEventListener('click', function() {
        cgOverlay.querySelectorAll('.tr2cg-fb').forEach(function(b){ b.classList.remove('active'); });
        btn.classList.add('active');
        renderCGList(btn.dataset.cgf);
      });
    });

    // ── Polling badge toutes les 10s ─────────────────────────
    var _cgPollLastNew = -1;
    setInterval(function() {
      try {
      if (!isCGDevice()) return; // sécurité : jamais de bip sur un appareil non autorisé
      if (typeof window._tr2FetchAndInject !== 'function') return;
      window._tr2FetchAndInject(function() {
        var data = getData();
        var newCount = (data && data.demandesTravaux||[]).filter(function(d){ return d.statut==='VALIDÉE' && !d.cgLu; }).length;
        if (_cgPollLastNew >= 0 && newCount > _cgPollLastNew) {
          bipAlert3('new');
          var cgo = document.getElementById('tr2cg-overlay');
          if (cgo && cgo.classList.contains('open')) {
            var cgs = getCGSess();
            if (cgs) renderCGList(_cgFilter);
          }
        }
        _cgPollLastNew = newCount;
        renderCGStats();
      });
      } catch(e) { console.warn('[TR2 poll chef garage]', e); }
    }, 15000);
    setTimeout(renderCGStats, 3000);
  }
  // FIN BLOC ADDITIF — INTERFACE CHEF GARAGE

  // BLOC ADDITIF — Renommer la tuile d'accueil "Demande de Travaux" (index.html)
  // La tuile est définie directement dans index.html (pas dans ce fichier), on
  // ne peut donc pas modifier son HTML source. On corrige son libellé ici, de
  // façon additive, en repérant le bouton qui ouvre le formulaire
  // (onclick="window.openTravauxModal()") et en réécrivant son titre/sous-titre.
  function renameHomeTileTravaux() {
    var candidates = document.querySelectorAll('[onclick*="openTravauxModal"], [onClick*="openTravauxModal"]');
    if (!candidates.length) {
      // Repli : chercher une carte dont le titre est exactement "Demande de Travaux"
      candidates = Array.prototype.filter.call(document.querySelectorAll('*'), function(el) {
        return el.children.length === 0 && el.textContent.trim() === 'Demande de Travaux';
      }).map(function(el) { return el.closest('[onclick], .card, li, button, a') || el; });
    }
    candidates.forEach(function(card) {
      if (!card) return;
      // Titre exact "Demande de Travaux" → "Demande de Travaux & Suivi Carburant"
      var walker = document.createTreeWalker(card, NodeFilter.SHOW_ELEMENT, null);
      var node;
      while ((node = walker.nextNode())) {
        if (node.children.length === 0) {
          var t = node.textContent.trim();
          if (t === 'Demande de Travaux') node.textContent = 'Demande de Travaux & Suivi Carburant';
          else if (t === "Soumettre une demande d'intervention") node.textContent = "Intervention ou suivi carburant véhicule";
        }
      }
    });
  }
  // FIN BLOC ADDITIF — Renommer la tuile d'accueil

  // ══════════════════════════════════════════════════════════
  // INIT — détecter le contexte (admin ou user)
  // ══════════════════════════════════════════════════════════
  function init() {
    var isAdmin = !!document.querySelector('.nav-item[data-nav]')
               || window.location.href.includes('admin');

    if (isAdmin) {
      initAdminTab();
      initSuiviCarburantAdminTab(); // BLOC ADDITIF — Onglet Suivi Carburant (isolé, admin uniquement)
      initSuiviIndexGEAdminTab(); // BLOC ADDITIF — Onglet Suivi Index G.Electrogène (isolé, admin uniquement, séparé du Suivi Carburant)
    }

    // Formulaire utilisateur (index.html) — bouton déjà dans index.html
    if (document.getElementById('tr2-overlay') === null) {
      initUserForm();
      initSuiviCarburantModal(); // BLOC ADDITIF — Suivi Carburant
      initOrdreMissionModal(); // BLOC ADDITIF — Ordre de Mission
    }

    // Interface validateur / Chef Garage (index.html uniquement)
    // BLOC ADDITIF — Accès réservé par appareil : les boutons "Validateur" et
    // "Chef Garage" ne sont créés que sur les appareils déjà autorisés. Sur
    // tous les autres, seule la carte "Espace Réservé" du menu est visible.
    if (!isAdmin) {
      if (isValidDevice()) initValidateurInterface();
      if (isCGDevice())    initChefGarageInterface();
      initReserveAccessCard();
      renameHomeTileTravaux(); // BLOC ADDITIF — Tuile "Demande de Travaux & Suivi Carburant"
    }
    // FIN BLOC ADDITIF
  }

  // BLOC ADDITIF — stub global anticipé (évite ReferenceError si clic avant DOMContentLoaded)
  if (typeof window.openTravauxModal !== 'function') {
    window.openTravauxModal = function() {
      // init() n'a pas encore tourné → on attend et on réessaie
      var attempts = 0;
      var retry = setInterval(function() {
        attempts++;
        var overlay = document.getElementById('tr2-overlay');
        if (overlay) {
          clearInterval(retry);
          overlay.classList.add('open');
        } else if (attempts > 20) {
          clearInterval(retry);
          console.warn('[TravauxV2] tr2-overlay introuvable après init');
        }
      }, 100);
    };
  }
  // FIN BLOC ADDITIF

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
/* FIN BLOC ADDITIF — demande_travaux_v2.js */
