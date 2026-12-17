// BLOC ADDITIF — stockage plein : supprime les messages WhatsApp en attente puis réessaie
(function () {
  var original = Storage.prototype.setItem;
  function purger() {
    var n = 0;
    Object.keys(localStorage).forEach(function (k) {
      if (k.indexOf('wa_pending_') === 0) { localStorage.removeItem(k); n++; }
    });
    return n;
  }
  Storage.prototype.setItem = function (cle, valeur) {
    try { return original.call(this, cle, valeur); }
    catch (e) {
      if (this !== window.localStorage || e.name !== 'QuotaExceededError' || !purger()) throw e;
      return original.call(this, cle, valeur);
    }
  };
  purger();
})();
// FIN BLOC ADDITIF

/* ============================================
   PARC AUTO DRT SFAX - LOGIQUE JAVASCRIPT
   AVEC SYNCHRONISATION CLOUD VIA CLOUDFLARE WORKER
   ============================================ */

// ============================================
// 🔧 TTS MANAGER GLOBAL — Arrêt robuste multi-plateforme
// ============================================
const TTSManager = {
  _utterance: null,
  _isSpeaking: false,

  stopAll() {
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.pause();
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        window.speechSynthesis.cancel();
      }
    } catch(e) { console.warn('TTS stop error:', e); }
    this._isSpeaking = false;
    this._utterance = null;
  },

  speak(text, options = {}) {
    this.stopAll();
    if (!window.speechSynthesis) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = options.lang || 'fr-FR';
    utter.rate = options.rate || 1.0;
    utter.pitch = options.pitch || 1.0;
    utter.volume = options.volume || 1.0;
    this._utterance = utter;
    this._isSpeaking = true;
    utter.onend = () => { this._isSpeaking = false; this._utterance = null; };
    utter.onerror = () => { this._isSpeaking = false; this._utterance = null; };
    window.speechSynthesis.speak(utter);
  }
};

function stopAllTTS() {
  TTSManager.stopAll();
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
    setTimeout(() => window.speechSynthesis.cancel(), 100);
    setTimeout(() => window.speechSynthesis.cancel(), 300);
  }
}

// ============================================
// CONFIGURATION WORKER (aucun secret ici)
// ============================================
const WORKER_URL = 'https://wandering-sound-cd2f.drtsfaxparauto.workers.dev';
// 🔒 Clé d'application envoyée au Worker (header X-App-Key). DOIT être identique
// au secret APP_KEY configuré côté Cloudflare Worker.
const APP_KEY = 'cd0fb78d46e86d8d8cf493cea6378e1495985edc3038a0c58e7926e69d8c3b16';
// BLOC ADDITIF — exposer sur window pour que demande_travaux_v2.js puisse y accéder
window.WORKER_URL = WORKER_URL;
window.APP_KEY    = APP_KEY;
// FIN BLOC ADDITIF

// ============================================
// DONNÉES PAR DÉFAUT
// ============================================
const DEFAULT_DATA = {
  "vehicles": [
    {
      "id": "v_1_17-351511",
      "matricule": "17-351511",
      "matriculeAgent": "75970",
      "modele": "Ford Ranger",
      "chauffeur": "Mr .Mahmoud Khalfallah",
      "whatsappChauffeur": "21698716355",
      "km": 277803,
      "prochaineVidange": 283503,
      "prochaineChaine": 309042,
      "prochaineVisite": "",
      "dateChangementBatterie": "2023-05-16",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_2_17-351512",
      "matricule": "17-351512",
      "matriculeAgent": "76004",
      "modele": "Ford Ranger",
      "chauffeur": "Mr .Hammadi Znaidi",
      "whatsappChauffeur": "21698230415",
      "km": 180739,
      "prochaineVidange": 272138,
      "prochaineChaine": 321687,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-09-25",
      "indiceBatterie": "256857",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_3_17-356835",
      "matricule": "17-356835",
      "matriculeAgent": "72858",
      "modele": "Ford Figo",
      "chauffeur": "Mr . Aref Jarraya",
      "whatsappChauffeur": "2167974000",
      "km": 229604,
      "prochaineVidange": 220047,
      "prochaineChaine": 250137,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-12-02",
      "indiceBatterie": "215557",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_4_17-356842",
      "matricule": "17-356842",
      "matriculeAgent": "71620",
      "modele": "Ford Figo",
      "chauffeur": "Mr . Nabil Ben Jemaa",
      "whatsappChauffeur": "21698830250",
      "km": 0,
      "prochaineVidange": 179386,
      "prochaineChaine": 190140,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-02-08",
      "indiceBatterie": "154094",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_5_17-357074",
      "matricule": "17-357074",
      "matriculeAgent": "72726",
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Walid Masmoudi",
      "whatsappChauffeur": "21698916314",
      "km": 262963,
      "prochaineVidange": 267630,
      "prochaineChaine": 317630,
      "prochaineVisite": "",
      "dateChangementBatterie": "2023-08-10",
      "indiceBatterie": "198228",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_6_17-357075",
      "matricule": "17-357075",
      "matriculeAgent": "71393",
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Bassem Chaari",
      "whatsappChauffeur": "21698436555",
      "km": 114820,
      "prochaineVidange": 123220,
      "prochaineChaine": 115441,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-05-15",
      "indiceBatterie": "113220",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_7_17-357076",
      "matricule": "17-357076",
      "matriculeAgent": "59095",
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Zaher Jemni",
      "whatsappChauffeur": "21698458017",
      "km": 168363,
      "prochaineVidange": 163075,
      "prochaineChaine": 192473,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-03-16",
      "indiceBatterie": "14894",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_8_17-357077",
      "matricule": "17-357077",
      "matriculeAgent": "72184",
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Mourad Ammar",
      "whatsappChauffeur": "21698656356",
      "km": 162400,
      "prochaineVidange": 160430,
      "prochaineChaine": 197749,
      "prochaineVisite": "",
      "dateChangementBatterie": "2022-06-17",
      "indiceBatterie": "111921",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_9_17-357078",
      "matricule": "17-357078",
      "matriculeAgent": "72386",
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Niza Haj Kacem",
      "whatsappChauffeur": "21698413000",
      "km": 164215,
      "prochaineVidange": 170962,
      "prochaineChaine": 173473,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-11-08",
      "indiceBatterie": "151955",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_10_17-357079",
      "matricule": "17-357079",
      "matriculeAgent": "60057",
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Hichem Abdelmoula",
      "whatsappChauffeur": "21699412890",
      "km": 115885,
      "prochaineVidange": 117105,
      "prochaineChaine": 139585,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_11_17-357143",
      "matricule": "17-357143",
      "matriculeAgent": "70983",
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Med Amin BenHassan",
      "whatsappChauffeur": null,
      "km": 91410,
      "prochaineVidange": 98286,
      "prochaineChaine": 70000,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-11-24",
      "indiceBatterie": "66776",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_12_17357144",
      "matricule": "17357144",
      "matriculeAgent": null,
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Kais Ezzeddine",
      "whatsappChauffeur": null,
      "km": 0,
      "prochaineVidange": null,
      "prochaineChaine": null,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_13_17-357145",
      "matricule": "17-357145",
      "matriculeAgent": "70756",
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Med Banneni",
      "whatsappChauffeur": "21695272971",
      "km": 249232,
      "prochaineVidange": 250827,
      "prochaineChaine": 261155,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-10-11",
      "indiceBatterie": "211500",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_14_17-357146",
      "matricule": "17-357146",
      "matriculeAgent": "70876",
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Hamdi Ben Aouicha",
      "whatsappChauffeur": "21698230530",
      "km": 262243,
      "prochaineVidange": 268780,
      "prochaineChaine": 271557,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-02-24",
      "indiceBatterie": "237280",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_15_17-357148",
      "matricule": "17-357148",
      "matriculeAgent": null,
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Sami Chaari",
      "whatsappChauffeur": "21698266314",
      "km": 140825,
      "prochaineVidange": 150739,
      "prochaineChaine": 192334,
      "prochaineVisite": "",
      "dateChangementBatterie": "2022-07-28",
      "indiceBatterie": "79789",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_16_17-357149",
      "matricule": "17-357149",
      "matriculeAgent": null,
      "modele": "Peugeot  Bipper",
      "chauffeur": "Mr .Tahar Tyar",
      "whatsappChauffeur": null,
      "km": 244024,
      "prochaineVidange": 244231,
      "prochaineChaine": 290785,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-01-06",
      "indiceBatterie": "176570",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_17_17-354452",
      "matricule": "17-354452",
      "matriculeAgent": null,
      "modele": "Citroen Nemo",
      "chauffeur": "Mr .Moez Boudawara",
      "whatsappChauffeur": "21698312799",
      "km": 182752,
      "prochaineVidange": 188082,
      "prochaineChaine": 202198,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-10-08",
      "indiceBatterie": "175900",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_18_17-354453",
      "matricule": "17-354453",
      "matriculeAgent": "70378",
      "modele": "Citroen Nemo",
      "chauffeur": "Mr . Anis Ben Jemaa",
      "whatsappChauffeur": "21698221000",
      "km": 172281,
      "prochaineVidange": 171402,
      "prochaineChaine": 221402,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-03-15",
      "indiceBatterie": "153560",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_19_17-354454",
      "matricule": "17-354454",
      "matriculeAgent": "71339",
      "modele": "Citroen Nemo",
      "chauffeur": "Mr .Kais Majdoub",
      "whatsappChauffeur": "21699419519",
      "km": 191872,
      "prochaineVidange": null,
      "prochaineChaine": null,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_20_17-354455",
      "matricule": "17-354455",
      "matriculeAgent": "72858",
      "modele": "Citroen Nemo",
      "chauffeur": "Mr .Aref Jarraya",
      "whatsappChauffeur": "2167974000",
      "km": 238416,
      "prochaineVidange": 244460,
      "prochaineChaine": 243012,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-09-25",
      "indiceBatterie": "217190",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_21_17-354456",
      "matricule": "17-354456",
      "matriculeAgent": "75487",
      "modele": "Citroen Nemo",
      "chauffeur": "Mr . Kamel Ksibi",
      "whatsappChauffeur": "21698382888",
      "km": 220570,
      "prochaineVidange": 229250,
      "prochaineChaine": 263923,
      "prochaineVisite": "",
      "dateChangementBatterie": "2026-02-22",
      "indiceBatterie": "169864",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_22_17-351899",
      "matricule": "17-351899",
      "matriculeAgent": "70540",
      "modele": "Citroen Nemo",
      "chauffeur": "Mr .Hichem Mzid",
      "whatsappChauffeur": "21698230106",
      "km": 0,
      "prochaineVidange": 264029,
      "prochaineChaine": 276100,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-04-19",
      "indiceBatterie": "246031",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_23_17-355455",
      "matricule": "17-355455",
      "matriculeAgent": null,
      "modele": "Citroen Nemo",
      "chauffeur": "Mm .Nawel Ben Ameur",
      "whatsappChauffeur": "21699266306",
      "km": 163700,
      "prochaineVidange": 173943,
      "prochaineChaine": 154074,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-06-02",
      "indiceBatterie": "160052",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_24_17-355456",
      "matricule": "17-355456",
      "matriculeAgent": null,
      "modele": "Citroen Nemo",
      "chauffeur": "Mr .Walid Mhiri",
      "whatsappChauffeur": "21698352339",
      "km": 220570,
      "prochaineVidange": 226146,
      "prochaineChaine": 186000,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-05-09",
      "indiceBatterie": "193906",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_25_17-355555",
      "matricule": "17-355555",
      "matriculeAgent": "73388",
      "modele": "Citroen Nemo",
      "chauffeur": "Mr .Walid Chakroun",
      "whatsappChauffeur": "21698951715",
      "km": 228055,
      "prochaineVidange": 235380,
      "prochaineChaine": 290515,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-06-03",
      "indiceBatterie": "185746",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_26_17-355556",
      "matricule": "17-355556",
      "matriculeAgent": "72309",
      "modele": "Citroen Nemo",
      "chauffeur": "Mr .Khaled Hamza",
      "whatsappChauffeur": "21698916250",
      "km": 159857,
      "prochaineVidange": 160237,
      "prochaineChaine": 187840,
      "prochaineVisite": "",
      "dateChangementBatterie": "2023-11-01",
      "indiceBatterie": "120229",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_27_17-355557",
      "matricule": "17-355557",
      "matriculeAgent": "74712",
      "modele": "Citroen Nemo",
      "chauffeur": "Mr .Walid Ben Aoun",
      "whatsappChauffeur": "21698716355",
      "km": 160484,
      "prochaineVidange": 158810,
      "prochaineChaine": 181542,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-09-25",
      "indiceBatterie": "152000",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_28_17-355558",
      "matricule": "17-355558",
      "matriculeAgent": "72721",
      "modele": "Citroen Nemo",
      "chauffeur": "Mr .Naceur Issaoui",
      "whatsappChauffeur": "21698385186",
      "km": 205193,
      "prochaineVidange": 210820,
      "prochaineChaine": 246820,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-09-07",
      "indiceBatterie": "176830",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_29_17-355695",
      "matricule": "17-355695",
      "matriculeAgent": "70871",
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Slim Boussarsar",
      "whatsappChauffeur": "21696808008",
      "km": 262581,
      "prochaineVidange": 197607,
      "prochaineChaine": 232400,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-09-25",
      "indiceBatterie": "180028",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_30_17-355696",
      "matricule": "17-355696",
      "matriculeAgent": "71685",
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Med Jedaied",
      "whatsappChauffeur": "21698628820",
      "km": 262581,
      "prochaineVidange": 272360,
      "prochaineChaine": 291238,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-10-25",
      "indiceBatterie": "236278",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_31_17-355697",
      "matricule": "17-355697",
      "matriculeAgent": null,
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Atef Driss",
      "whatsappChauffeur": "21698571450",
      "km": 150412,
      "prochaineVidange": 150137,
      "prochaineChaine": 171412,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-01-07",
      "indiceBatterie": "137730",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_32_17-355698",
      "matricule": "17-355698",
      "matriculeAgent": null,
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Fethi Ben Salem",
      "whatsappChauffeur": "21693261407",
      "km": 133291,
      "prochaineVidange": null,
      "prochaineChaine": null,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_33_17-355699",
      "matricule": "17-355699",
      "matriculeAgent": null,
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Adnen El Amri",
      "whatsappChauffeur": "21698242401",
      "km": 254366,
      "prochaineVidange": 250000,
      "prochaineChaine": 272624,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-09-03",
      "indiceBatterie": "251694",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_34_17-355700",
      "matricule": "17-355700",
      "matriculeAgent": null,
      "modele": "Citroen Jumpy",
      "chauffeur": "",
      "whatsappChauffeur": null,
      "km": 134438,
      "prochaineVidange": 143560,
      "prochaineChaine": 156045,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-07-14",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_35_17-355701",
      "matricule": "17-355701",
      "matriculeAgent": null,
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Faouzi Charfeddine",
      "whatsappChauffeur": "21699888808",
      "km": 102470,
      "prochaineVidange": 109888,
      "prochaineChaine": 155051,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-07-10",
      "indiceBatterie": "92000",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_36_17-355702",
      "matricule": "17-355702",
      "matriculeAgent": null,
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Imed Haj Kacem",
      "whatsappChauffeur": "21697646333",
      "km": 198303,
      "prochaineVidange": 195914,
      "prochaineChaine": 207658,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-02-12",
      "indiceBatterie": "154480",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_37_17-355703",
      "matricule": "17-355703",
      "matriculeAgent": null,
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Fethi Ben Salem",
      "whatsappChauffeur": "21698231045",
      "km": 169005,
      "prochaineVidange": 176150,
      "prochaineChaine": 208144,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-09-09",
      "indiceBatterie": "161000",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_38_17-355704",
      "matricule": "17-355704",
      "matriculeAgent": null,
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Hatem Kolsi",
      "whatsappChauffeur": "21695934016",
      "km": 119364,
      "prochaineVidange": 129671,
      "prochaineChaine": 151574,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-09-02",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_39_17-355705",
      "matricule": "17-355705",
      "matriculeAgent": null,
      "modele": "Citroen Jumpy",
      "chauffeur": "Mr .Nabil Allouche",
      "whatsappChauffeur": "21698700613",
      "km": 212398,
      "prochaineVidange": 222000,
      "prochaineChaine": 226648,
      "prochaineVisite": "",
      "dateChangementBatterie": "2023-10-02",
      "indiceBatterie": "180053",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_40_17-346875",
      "matricule": "17-346875",
      "matriculeAgent": null,
      "modele": "Mitsubishi L200",
      "chauffeur": "Mr .Lotfi Daoued",
      "whatsappChauffeur": "21697053553",
      "km": 149222,
      "prochaineVidange": 144224,
      "prochaineChaine": 131751,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-06-03",
      "indiceBatterie": "127874",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_41_17-346876",
      "matricule": "17-346876",
      "matriculeAgent": null,
      "modele": "Mitsubishi L200",
      "chauffeur": "Mr .Kais Ezzeddine",
      "whatsappChauffeur": null,
      "km": 19222,
      "prochaineVidange": 144224,
      "prochaineChaine": 131751,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-06-03",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_42_17-349762",
      "matricule": "17-349762",
      "matriculeAgent": null,
      "modele": "Mitsubishi L200",
      "chauffeur": "Mr .Ammar Khammar",
      "whatsappChauffeur": "21698801096",
      "km": 266062,
      "prochaineVidange": 271944,
      "prochaineChaine": 255462,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-02-05",
      "indiceBatterie": "195462",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_43_17-349763",
      "matricule": "17-349763",
      "matriculeAgent": null,
      "modele": "Mitsubishi L200",
      "chauffeur": "Mr .Badr Hamza",
      "whatsappChauffeur": "21696644829",
      "km": 170200,
      "prochaineVidange": 169868,
      "prochaineChaine": 196313,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_44_17-368829",
      "matricule": "17-368829",
      "matriculeAgent": null,
      "modele": "Fiar Fiorino",
      "chauffeur": "Mr .Jasser Gharbi",
      "whatsappChauffeur": "21693122800",
      "km": 33392,
      "prochaineVidange": 31952,
      "prochaineChaine": 150000,
      "prochaineVisite": "2025-11-07",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_45_17-368830",
      "matricule": "17-368830",
      "matriculeAgent": null,
      "modele": "Fiar Fiorino",
      "chauffeur": "Mr .Majed Assili",
      "whatsappChauffeur": "21698644901",
      "km": 46107,
      "prochaineVidange": 43000,
      "prochaineChaine": 150000,
      "prochaineVisite": "2025-11-07",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_46_17-368831",
      "matricule": "17-368831",
      "matriculeAgent": null,
      "modele": "Fiar Fiorino",
      "chauffeur": "Mr .Hamza Bettoumia",
      "whatsappChauffeur": "21694640117",
      "km": 34620,
      "prochaineVidange": 41215,
      "prochaineChaine": 150000,
      "prochaineVisite": "2025-11-07",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_47_17-368832",
      "matricule": "17-368832",
      "matriculeAgent": null,
      "modele": "Fiar Fiorino",
      "chauffeur": "Mr .Karim Mestiri",
      "whatsappChauffeur": "21699807070",
      "km": 50575,
      "prochaineVidange": 36230,
      "prochaineChaine": 150000,
      "prochaineVisite": "2025-11-07",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_48_17-368833",
      "matricule": "17-368833",
      "matriculeAgent": null,
      "modele": "Fiar Fiorino",
      "chauffeur": "Mr .Sabeur Louhichi",
      "whatsappChauffeur": "21698657258",
      "km": 41380,
      "prochaineVidange": 50964,
      "prochaineChaine": 150000,
      "prochaineVisite": "2025-11-07",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_49_17-368834",
      "matricule": "17-368834",
      "matriculeAgent": null,
      "modele": "Fiar Fiorino",
      "chauffeur": "Mr .Med Ali Montassar",
      "whatsappChauffeur": "21697273114",
      "km": 38801,
      "prochaineVidange": 39423,
      "prochaineChaine": 150000,
      "prochaineVisite": "2025-11-07",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_50_17-369453",
      "matricule": "17-369453",
      "matriculeAgent": null,
      "modele": "Fiar Fiorino",
      "chauffeur": "Mr .Abdelwaheb Saadaoui",
      "whatsappChauffeur": "21698508950",
      "km": 59580,
      "prochaineVidange": 64000,
      "prochaineChaine": 150000,
      "prochaineVisite": "2025-11-07",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_51_17-355881",
      "matricule": "17-355881",
      "matriculeAgent": null,
      "modele": "Volkswagen Golf 7",
      "chauffeur": "Mr Kais Hassayoun",
      "whatsappChauffeur": "21698258960",
      "km": 372363,
      "prochaineVidange": 375363,
      "prochaineChaine": 360000,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-01-30",
      "indiceBatterie": "320000",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_52_17-351435",
      "matricule": "17-351435",
      "matriculeAgent": null,
      "modele": "Volkswagen Polo 7",
      "chauffeur": "Mme .Salma Trigui",
      "whatsappChauffeur": "21694102000",
      "km": 294082,
      "prochaineVidange": 294092,
      "prochaineChaine": 485719,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-03-27",
      "indiceBatterie": "170355",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_53_17-351401",
      "matricule": "17-351401",
      "matriculeAgent": null,
      "modele": "Volkswagen Polo 7",
      "chauffeur": "Mr .Fakher Krichen",
      "whatsappChauffeur": "21698222994",
      "km": 364118,
      "prochaineVidange": null,
      "prochaineChaine": null,
      "prochaineVisite": "",
      "dateChangementBatterie": "2023-12-01",
      "indiceBatterie": "318037",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_54_17-348917",
      "matricule": "17-348917",
      "matriculeAgent": null,
      "modele": "Volkswagen Polo 6",
      "chauffeur": "Mme .Sameh Hentati",
      "whatsappChauffeur": "21695984984",
      "km": 156675,
      "prochaineVidange": 162741,
      "prochaineChaine": 200000,
      "prochaineVisite": "",
      "dateChangementBatterie": "2023-09-07",
      "indiceBatterie": "13625",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_55_17-349212",
      "matricule": "17-349212",
      "matriculeAgent": null,
      "modele": "Volkswagen Caddy",
      "chauffeur": "Mr .Riadh Makni",
      "whatsappChauffeur": "21698224994",
      "km": 386330,
      "prochaineVidange": 388140,
      "prochaineChaine": 440215,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-01-02",
      "indiceBatterie": "355955",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_56_17-349213",
      "matricule": "17-349213",
      "matriculeAgent": null,
      "modele": "Volkswagen Caddy",
      "chauffeur": "Mr . Ramzi Taktak",
      "whatsappChauffeur": "21696500003",
      "km": 0,
      "prochaineVidange": 167651,
      "prochaineChaine": 216317,
      "prochaineVisite": "",
      "dateChangementBatterie": "2023-07-18",
      "indiceBatterie": "146317",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_57_17-349935",
      "matricule": "17-349935",
      "matriculeAgent": null,
      "modele": "Partner",
      "chauffeur": "Mr .Wissem Bouguecha",
      "whatsappChauffeur": "21698605625",
      "km": 0,
      "prochaineVidange": 322936,
      "prochaineChaine": 376185,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-01-30",
      "indiceBatterie": "287000",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_58_17-349945",
      "matricule": "17-349945",
      "matriculeAgent": null,
      "modele": "Partner",
      "chauffeur": "Mr .Soulaimen Ghalleb",
      "whatsappChauffeur": "21697967000",
      "km": 96240,
      "prochaineVidange": 102533,
      "prochaineChaine": 165033,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-03-10",
      "indiceBatterie": "91001",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_59_17-351255",
      "matricule": "17-351255",
      "matriculeAgent": null,
      "modele": "Partner",
      "chauffeur": "Mr .Khaled Amara",
      "whatsappChauffeur": "21695960800",
      "km": 166818,
      "prochaineVidange": 176062,
      "prochaineChaine": 227500,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-03-12",
      "indiceBatterie": "160479",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_60_17-367818",
      "matricule": "17-367818",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .Moez Rmila",
      "whatsappChauffeur": "21698773531",
      "km": 45852,
      "prochaineVidange": 49742,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-05-02",
      "indiceBatterie": "33445",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_61_17-367819",
      "matricule": "17-367819",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .Med Chaabouni",
      "whatsappChauffeur": "21698242145",
      "km": 42318,
      "prochaineVidange": 49666,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_62_17-367820",
      "matricule": "17-367820",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .Tarak Ben Mbarek",
      "whatsappChauffeur": "21696979115",
      "km": 27610,
      "prochaineVidange": 34116,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_63_17-368821",
      "matricule": "17-368821",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .Sayef Ayouni",
      "whatsappChauffeur": "21698247065",
      "km": 88290,
      "prochaineVidange": 89919,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-11-13",
      "indiceBatterie": "80000",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_64_17-367822",
      "matricule": "17-367822",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mme .Hela Souissi",
      "whatsappChauffeur": "21698439936",
      "km": 41414,
      "prochaineVidange": 42705,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-09-18",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_65_17-370279",
      "matricule": "17-370279",
      "matriculeAgent": "6674",
      "modele": "Renaut Express",
      "chauffeur": "Mr .Anoir Daoued",
      "whatsappChauffeur": "21698500344",
      "km": 41414,
      "prochaineVidange": 20000,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_66_17-379280",
      "matricule": "17-379280",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .WARD Dali",
      "whatsappChauffeur": "21698231210",
      "km": 12600,
      "prochaineVidange": null,
      "prochaineChaine": null,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_67_17-370281",
      "matricule": "17-370281",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .Ameur Ben Mansour",
      "whatsappChauffeur": "21697756323",
      "km": 17821,
      "prochaineVidange": 20023,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_68_17-370307",
      "matricule": "17-370307",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .Makram Makhlouf",
      "whatsappChauffeur": "21699630999",
      "km": 24602,
      "prochaineVidange": 34827,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_69_17-370308",
      "matricule": "17-370308",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .Med Amin Feki",
      "whatsappChauffeur": "21698251366",
      "km": 17340,
      "prochaineVidange": 20035,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_70_17-370309",
      "matricule": "17-370309",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .Taha Hamil",
      "whatsappChauffeur": "21693122800",
      "km": 21079,
      "prochaineVidange": 19761,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_71_17-371048",
      "matricule": "17-371048",
      "matriculeAgent": null,
      "modele": "Renaut Express",
      "chauffeur": "Mr .Thameur Nawar",
      "whatsappChauffeur": "21698900002",
      "km": 19768,
      "prochaineVidange": 30519,
      "prochaineChaine": 150000,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_72_17-353430",
      "matricule": "17-353430",
      "matriculeAgent": null,
      "modele": "Citroen Berlingo",
      "chauffeur": "Mr .Zied Ouledabdallah",
      "whatsappChauffeur": "21698212898",
      "km": 218527,
      "prochaineVidange": 227155,
      "prochaineChaine": 194042,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-06-18",
      "indiceBatterie": "28145",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_73_17-351301",
      "matricule": "17-351301",
      "matriculeAgent": null,
      "modele": "Renault Kango",
      "chauffeur": "Mr .Aref Abdelmoula",
      "whatsappChauffeur": "21695886877",
      "km": 257637,
      "prochaineVidange": 258913,
      "prochaineChaine": 277121,
      "prochaineVisite": "",
      "dateChangementBatterie": "2023-09-18",
      "indiceBatterie": "26797",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_74_17-351890",
      "matricule": "17-351890",
      "matriculeAgent": null,
      "modele": "Mazda BT50",
      "chauffeur": "Mr .Moez Hammami",
      "whatsappChauffeur": "21698517121",
      "km": 306730,
      "prochaineVidange": 306180,
      "prochaineChaine": 213217,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-08-21",
      "indiceBatterie": "271774",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_75_17-363395",
      "matricule": "17-363395",
      "matriculeAgent": null,
      "modele": "Ford Rangrer",
      "chauffeur": "Mr .Safwen Ben Ncir",
      "whatsappChauffeur": null,
      "km": 204479,
      "prochaineVidange": 209964,
      "prochaineChaine": null,
      "prochaineVisite": "",
      "dateChangementBatterie": "",
      "indiceBatterie": "",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_76_17-344532",
      "matricule": "17-344532",
      "matriculeAgent": null,
      "modele": "Ford Ranger",
      "chauffeur": "Mr .Karim Ben Hamza",
      "whatsappChauffeur": null,
      "km": 269352,
      "prochaineVidange": 272138,
      "prochaineChaine": 251687,
      "prochaineVisite": "",
      "dateChangementBatterie": "2025-09-05",
      "indiceBatterie": "256857",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_77_17-344534",
      "matricule": "17-344534",
      "matriculeAgent": null,
      "modele": "Ford Ranger",
      "chauffeur": "Mr .Ridha Ayouni",
      "whatsappChauffeur": "21696361578",
      "km": 200045,
      "prochaineVidange": 202831,
      "prochaineChaine": 213919,
      "prochaineVisite": "",
      "dateChangementBatterie": "2024-06-18",
      "indiceBatterie": "188483",
      "dateChangementPneus": "",
      "statut": "actif"
    },
    {
      "id": "v_78_17-346799",
      "matricule": "17-346799",
      "matriculeAgent": null,
      "modele": "Ford Ranger",
      "chauffeur": "Mr .Med Abdelhedi",
      "whatsappChauffeur": "21695746838",
      "km": 219946,
      "prochaineVidange": 229368,
      "prochaineChaine": 229936,
      "prochaineVisite": "",
      "dateChangementBatterie": "2023-08-29",
      "indiceBatterie": "188850",
      "dateChangementPneus": "",
      "statut": "actif"
    }
  ],
  "repairs": [
    {
      "id": "rep_1",
      "matricule": "17-356835",
      "type": "Vidange",
      "designation": "Vidange complète + filtre à huile",
      "date": "2026-01-15",
      "km": 45000,
      "montant": 185.5,
      "chauffeur": "Mr . Aref Jarraya"
    },
    {
      "id": "rep_2",
      "matricule": "17-356835",
      "type": "Réparation",
      "designation": "Remplacement plaquettes de frein avant",
      "date": "2026-03-10",
      "km": 46500,
      "montant": 320.0,
      "chauffeur": "Mr . Aref Jarraya"
    },
    {
      "id": "rep_3",
      "matricule": "17-423100",
      "type": "Visite Technique",
      "designation": "Contrôle technique annuel",
      "date": "2026-02-20",
      "km": 84000,
      "montant": 95.0,
      "chauffeur": ""
    },
    {
      "id": "rep_4",
      "matricule": "17-512204",
      "type": "Pneus",
      "designation": "Remplacement 4 pneus Bridgestone 185/65R15",
      "date": "2026-04-05",
      "km": 144000,
      "montant": 680.0,
      "chauffeur": ""
    },
    {
      "id": "rep_5",
      "matricule": "17-512204",
      "type": "Batterie",
      "designation": "Remplacement batterie 55Ah Varta",
      "date": "2025-12-01",
      "km": 141000,
      "montant": 145.0,
      "chauffeur": ""
    }
  ],
  "settings": {
    "alerteVidange": 1000,
    "alerteChaine": 1000,
    "alerteVisite": 7,
    "entreprise": "Tunisie Telecom"
  },
  "activityLogs": []
};

// ============================================
// UTILISATEURS ADMIN
// ============================================
// ============================================
const ADMIN_USERS = [
  { email: 'admin@drt.tn', password: 'Tunisie70876@', role: 'admin', name: 'Administrateur', whatsapp: '21698230530' }
];

// ============================================
// CLASSE PRINCIPALE
// ============================================
class ParcAutoApp {
  constructor() {
    this.data = null;
    this.currentTab = 'dashboard';
    this.alertFilter = 'all';
    this.isCloudSync = false;
    this.init();
  }

  // ============================================
  // SYNCHRONISATION CLOUD GITHUB GIST
  // ============================================

  isCloudConfigured() {
    return WORKER_URL && !WORKER_URL.includes('PLACEHOLDER');
  }

  // Lire les données via Cloudflare Worker (token caché côté serveur)
  async readFromCloud() {
    if (!this.isCloudConfigured()) {
      console.log('Cloud non configuré');
      return null;
    }

    try {
      console.log('Lecture cloud via Worker...');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const response = await fetch(WORKER_URL, {
        method: 'GET',
        headers: { 'X-App-Key': APP_KEY },
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (!response.ok) {
        console.warn('Erreur lecture Worker:', response.status);
        return null;
      }

      const data = await response.json();
      console.log('✅ Données reçues via Worker');
      return data;
    } catch (e) {
      console.warn('Erreur connexion Worker:', e);
      return null;
    }
  }

  // ============================================
  // BLOC ADDITIF — FUSION SUIVI CARBURANT (anti-écrasement entre appareils)
  // Le Worker remplace tout le document à chaque écriture : sans fusion, un appareil
  // qui écrit avec une copie plus ancienne efface les saisies d'index faites ailleurs.
  // Clé de fusion = matricule|mois ; la saisie la plus récente gagne ; les suppressions
  // sont mémorisées (suiviCarburantSupprimes) pour ne pas ressusciter une ligne supprimée.
  // ============================================
  _suiviKey(e) { return ((e && e.matricule) || '') + '|' + ((e && e.mois) || ''); }
  _suiviTs(e) {
    const d = e && e.dateSaisie ? Date.parse(e.dateSaisie) : 0;
    return Math.max(isNaN(d) ? 0 : d, (e && e._maj) || 0);
  }
  // target = copie conservée (prioritaire à égalité) ; other = autre copie à intégrer
  _mergeSuiviCarburant(target, other) {
    if (!target || !other) return;
    const tombs = new Map();
    [].concat(other.suiviCarburantSupprimes || [], target.suiviCarburantSupprimes || []).forEach(t => {
      if (!t || !t.k) return;
      const p = tombs.get(t.k);
      if (p === undefined || (t.t || 0) > p) tombs.set(t.k, t.t || 0);
    });
    const byKey = new Map();
    (other.suiviCarburant || []).forEach(e => { if (e && e.matricule && e.mois) byKey.set(this._suiviKey(e), e); });
    (target.suiviCarburant || []).forEach(e => {
      if (!e || !e.matricule || !e.mois) return;
      const k = this._suiviKey(e);
      const ex = byKey.get(k);
      if (!ex || this._suiviTs(e) >= this._suiviTs(ex)) byKey.set(k, e);
    });
    const out = [];
    byKey.forEach((e, k) => {
      const tomb = tombs.get(k);
      if (tomb !== undefined && tomb >= this._suiviTs(e)) return; // supprimée après sa dernière saisie
      out.push(e);
    });
    target.suiviCarburant = out;
    const limite = Date.now() - 90 * 86400000;
    target.suiviCarburantSupprimes = Array.from(tombs, ([k, t]) => ({ k, t })).filter(x => x.t > limite);
  }
  // Intègre les saisies locales dans une copie cloud ; retourne true si le local avait des lignes absentes du cloud
  _mergeLocalSuiviInto(cloudData, localData) {
    if (!cloudData || !localData) return false;
    const keys = new Set((cloudData.suiviCarburant || []).map(e => this._suiviKey(e)));
    this._mergeSuiviCarburant(cloudData, {
      suiviCarburant: localData.suiviCarburant,
      suiviCarburantSupprimes: localData.suiviCarburantSupprimes
    });
    return (cloudData.suiviCarburant || []).some(e => !keys.has(this._suiviKey(e)));
  }
  // Restauration manuelle : parcAuto.restaurerSuiviCarburant(texteJsonDUneRevisionDuGist)
  // Ajoute les saisies absentes (ne remplace jamais une saisie plus récente existante).
  restaurerSuiviCarburant(jsonText) {
    let src;
    try { src = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText; } catch (e) { console.warn('JSON invalide', e); return -1; }
    const list = Array.isArray(src) ? src : (src && src.suiviCarburant) || [];
    const avant = (this.data.suiviCarburant || []).length;
    this._mergeSuiviCarburant(this.data, { suiviCarburant: list });
    const ajoutees = (this.data.suiviCarburant || []).length - avant;
    this.saveData();
    console.log('✅ Saisies restaurées : ' + ajoutees + ' (total ' + this.data.suiviCarburant.length + ')');
    return ajoutees;
  }
  // FIN BLOC ADDITIF — FUSION SUIVI CARBURANT

  async writeToCloud() {
    if (!this.isCloudConfigured()) {
      console.log('Cloud non configuré');
      return false;
    }

    // BLOC ADDITIF — lire le cloud juste avant d'écrire et y fusionner les saisies carburant des autres appareils
    try {
      const _cloudNow = await this.readFromCloud();
      if (_cloudNow && _cloudNow.vehicles) {
        this._mergeSuiviCarburant(this.data, _cloudNow);
        try { localStorage.setItem('parcAutoData_v3', JSON.stringify(this.data)); } catch (e) {}
      }
    } catch (e) { console.warn('Fusion Suivi Carburant avant écriture ignorée:', e); }
    // FIN BLOC ADDITIF

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        console.log(`Écriture cloud via Worker (tentative ${attempt + 1}/3)...`);
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000); // 30s

        // ⚠️ Ne jamais envoyer currentUser/userVehicle au cloud
        // activityLogs = INCLUS pour que l'admin voie l'activité des chauffeurs
        const { currentUser: _cu, userVehicle: _uv, ...cloudPayload } = this.data;
        const response = await fetch(WORKER_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Action': 'update', 'X-App-Key': APP_KEY },
          body: JSON.stringify(cloudPayload),
          signal: controller.signal
        });
        clearTimeout(timeout);

        if (!response.ok) {
          console.warn(`Erreur écriture Worker (tentative ${attempt + 1}):`, response.status);
          if (attempt < 1) await new Promise(r => setTimeout(r, 1000));
          continue;
        }

        console.log('✅ Données sauvegardées via Worker');
        return true;
      } catch (e) {
        const reason = e.name === 'AbortError' ? 'Timeout 12s' : e;
        console.warn(`Erreur écriture Worker (tentative ${attempt + 1}):`, reason);
        if (attempt < 2) await new Promise(r => setTimeout(r, 2000 * (attempt + 1)));
      }
    }
    console.warn('❌ Sync cloud échouée après 3 tentatives');
    return false;
  }

  // ============================================
  // CHARGEMENT / SAUVEGARDE
  // ============================================
  async loadData() {
    // Lire localStorage d'abord (référence locale)
    let localData = null;
    try {
      const saved = localStorage.getItem('parcAutoData_v3');
      if (saved) localData = JSON.parse(saved);
    } catch (e) {
      console.warn('Erreur chargement localStorage:', e);
    }

    // Si session admin active → lire le cloud pour avoir les dernières modifs des chauffeurs
    if (localData && localData.currentUser && localData.currentUser.role === 'admin') {
      if (this.isCloudConfigured()) {
        try {
          const cloudData = await this.readFromCloud();
          if (cloudData && cloudData.vehicles) {
            const cloudTs = cloudData._lastSaved || 0;
            const localTs = localData._lastSaved || 0;
            if (cloudTs >= localTs) {
              console.log('Admin: cloud plus récent ou égal au local — chargement cloud');
              this.isCloudSync = true;
              // Session = toujours depuis le LOCAL (jamais depuis le cloud)
              cloudData.currentUser = localData.currentUser;
              cloudData.userVehicle = localData.userVehicle || null;
              if (this._mergeLocalSuiviInto(cloudData, localData)) this._suiviNeedPush = true; // BLOC ADDITIF — Suivi Carburant
              // 🔧 FIX: Fusionner les logs cloud + locaux par id unique
              const _localLogs = localData.activityLogs || [];
              const _cloudLogs = cloudData.activityLogs || [];
              const _mergedLogs = [..._localLogs];
              const _existingIds = new Set(_mergedLogs.map(l => l.id));
              for (const cl of _cloudLogs) {
                if (!_existingIds.has(cl.id)) _mergedLogs.push(cl);
              }
              _mergedLogs.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
              cloudData.activityLogs = _mergedLogs.slice(0, 500);
              cloudData.settings = Object.assign(
                { alerteVidange: 1000, alerteChaine: 1000, alerteVisite: 7, entreprise: 'Tunisie Telecom' },
                cloudData.settings || {}
              );
              // 🛡️ Dédupliquer les véhicules du cloud
              if (cloudData.vehicles) {
                const seen = new Map();
                cloudData.vehicles = cloudData.vehicles.filter(v => {
                  if (seen.has(v.matricule)) return false;
                  seen.set(v.matricule, true);
                  return true;
                });
              }
              return cloudData;
            }
          }
        } catch(e) {
          console.warn('Admin: erreur lecture cloud au chargement, fallback local', e);
        }
      }
      return { ...DEFAULT_DATA, ...localData };
    }

    // Essayer le cloud
    if (this.isCloudConfigured()) {
      const cloudData = await this.readFromCloud();

      if (cloudData && cloudData.vehicles) {
        // Préférer la version la plus récente (timestamp _lastSaved)
        const cloudTs = cloudData._lastSaved || 0;
        const localTs = localData ? (localData._lastSaved || 0) : 0;

        if (localTs > cloudTs) {
          console.log('Local plus récent que cloud — utilisation du local');
          this.isCloudSync = true;
          // BLOC ADDITIF — fusionner demandesTravaux avant de pousser le local au démarrage
          // (évite d'écraser une validation faite ailleurs entre la fermeture et la réouverture)
          const byId = new Map();
          (cloudData.demandesTravaux || []).forEach(d => byId.set(d.id, d));
          (localData.demandesTravaux || []).forEach(d => {
            const existing = byId.get(d.id);
            const tExisting = existing ? (existing.dateTraitement ? new Date(existing.dateTraitement).getTime()
                              : (existing.dateDemande ? new Date(existing.dateDemande).getTime() : 0)) : -1;
            const tLocal = d.dateTraitement ? new Date(d.dateTraitement).getTime()
                          : (d.dateDemande ? new Date(d.dateDemande).getTime() : 0);
            if (!existing || tLocal > tExisting) byId.set(d.id, d);
          });
          localData.demandesTravaux = Array.from(byId.values());
          // FIN BLOC ADDITIF
          this._mergeSuiviCarburant(localData, cloudData); // BLOC ADDITIF — Suivi Carburant : garder aussi les saisies du cloud
          // Re-pousser le local vers le cloud en arrière-plan
          this.data = localData;
          this.writeToCloud().catch(() => {});
          return localData;
        }

        this.isCloudSync = true;
        // Session = toujours depuis le LOCAL
        if (localData) {
          cloudData.currentUser = localData.currentUser || null;
          cloudData.userVehicle = localData.userVehicle || null;
          if (this._mergeLocalSuiviInto(cloudData, localData)) this._suiviNeedPush = true; // BLOC ADDITIF — Suivi Carburant
        }
        cloudData.settings = Object.assign(
          { alerteVidange: 1000, alerteChaine: 1000, alerteVisite: 7, entreprise: 'Tunisie Telecom' },
          cloudData.settings || {}
        );
        return cloudData;
      }
    }

    // Fallback localStorage
    if (localData) {
      const merged = { ...DEFAULT_DATA, ...localData };
      merged.settings = Object.assign(
        { alerteVidange: 1000, alerteChaine: 1000, alerteVisite: 7, entreprise: 'Tunisie Telecom' },
        merged.settings || {}
      );
      return merged;
    }

    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  async saveData(modifiedVehicleId) {
    this.data._lastSaved = Date.now();
    // Horodater le véhicule spécifique modifié (pour merge partiel dans autoSync)
    if (modifiedVehicleId) {
      const v = this.data.vehicles?.find(v => v.id === modifiedVehicleId);
      if (v) v._lastModified = Date.now();
    }
    const _userVehicle = this.data.userVehicle;
    const _currentUser = this.data.currentUser;

    // 1. Sauvegarder IMMÉDIATEMENT en local
    try {
      localStorage.setItem('parcAutoData_v3', JSON.stringify(this.data));
    } catch (e) {
      console.warn('Erreur sauvegarde localStorage:', e);
    }

    // 2. Sync cloud fire & forget avec verrou anti-écrasement
    if (this.isCloudConfigured()) {
      this._isSaving = true;
      this.showSyncStatus('syncing');
      this._saveQueue = (this._saveQueue || Promise.resolve())
        .catch(() => {})
        .then(async () => {
          try {
            const success = await this.writeToCloud();
            this.data.userVehicle = this.data.userVehicle || _userVehicle;
            this.data.currentUser = this.data.currentUser || _currentUser;
            if (success) {
              this.showSyncStatus('synced');
              this._pendingSync = false;
            } else {
              console.warn('Sync cloud échouée — retry dans 15s');
              this.showSyncStatus('error');
              this._pendingSync = true;
              // Réessayer automatiquement dans 15 secondes
              setTimeout(async () => {
                if (this._pendingSync && !this._isSaving) {
                  console.log('🔄 Retry sync cloud...');
                  this.showSyncStatus('syncing');
                  const retry = await this.writeToCloud().catch(() => false);
                  this.showSyncStatus(retry ? 'synced' : 'error');
                  if (retry) this._pendingSync = false;
                }
              }, 15000);
            }
          } catch (e) {
            this.showSyncStatus('error');
          } finally {
            this._isSaving = false;
          }
        });
      // fire & forget — ne pas bloquer l'UI
    } else {
      this.showSyncStatus('synced');
    }
  }

  // ============================================
  // INITIALISATION
  // ============================================
  async init() {
    this.data = await this.loadData();
    if (this._suiviNeedPush) { this._suiviNeedPush = false; this.writeToCloud().catch(() => {}); } // BLOC ADDITIF — Suivi Carburant

    this.initHomePage();
    this.initAdminLogin();
    this.initUserLogin();
    this.initNavigation();
    this.initForms();
    this.initSearch();
    this.renderAll();
    // Activer les notifications push
    registerPushNotifications();

    if (this.data.currentUser) {
      this.startAutoSync(); // admin ET chauffeur
    }
  }

  startAutoSync() {
    if (!this.isCloudConfigured()) return;
    if (this._autoSyncInterval) {
      clearInterval(this._autoSyncInterval);
    }

    this._autoSyncInterval = setInterval(() => this._cloudSyncCheck(), 30000);

    // 🚨 Vérifier les chauffeurs inactifs avec alertes (toutes les 2 heures)
    setInterval(() => {
      this.checkInactiveDriversWithAlerts();
    }, 7200000);

    // Vérification immédiate au démarrage
    setTimeout(() => this.checkInactiveDriversWithAlerts(), 30000);

    // BLOC ADDITIF — resynchro immédiate quand l'appli revient au premier plan.
    // Sur Android, le navigateur suspend les setInterval en arrière-plan / écran
    // verrouillé : sans ce correctif, un compte (souvent l'admin, ouvert brièvement
    // puis mis en veille) peut rester bloqué sur d'anciennes données jusqu'à ce que
    // le timer de 30s se réexécute, ce qui peut prendre longtemps voire ne jamais
    // arriver si l'onglet reste suspendu.
    if (!this._foregroundResyncBound) {
      this._foregroundResyncBound = true;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') this._cloudSyncCheck();
      });
      window.addEventListener('pageshow', () => this._cloudSyncCheck());
    }
    // FIN BLOC ADDITIF
  }

  // BLOC ADDITIF — logique du check de sync extraite dans une méthode nommée
  // (identique à l'ancien callback du setInterval, juste réutilisable) pour pouvoir
  // être appelée aussi hors du timer, notamment au retour au premier plan sur Android
  async _cloudSyncCheck() {
      // 🔒 Ne pas écraser si une sauvegarde est en cours
      if (this._isSaving) {
        console.log('AutoSync: sauvegarde en cours, ignorée');
        return;
      }

      const cloudData = await this.readFromCloud();

      // 🔒 Re-vérifier après la requête réseau (peut avoir changé pendant le GET)
      if (this._isSaving) return;

      if (cloudData && cloudData.vehicles) {
        const cloudTs = cloudData._lastSaved || 0;
        const localTs = this.data._lastSaved || 0;

        // BLOC ADDITIF — fusionner demandesTravaux par demande individuelle, quel que soit
        // le sens de la synchro (évite qu'un appareil resté ouvert n'écrase la validation
        // faite ailleurs entre-temps : on garde toujours la version la plus à jour par id)
        const mergeDemandesTravaux = (localList, cloudList) => {
          const byId = new Map();
          (cloudList || []).forEach(d => byId.set(d.id, d));
          (localList || []).forEach(d => {
            const existing = byId.get(d.id);
            if (!existing) { byId.set(d.id, d); return; }
            // Comparer par dateTraitement (validation/rejet) puis dateDemande en repli
            const tExisting = existing.dateTraitement ? new Date(existing.dateTraitement).getTime()
                              : (existing.dateDemande ? new Date(existing.dateDemande).getTime() : 0);
            const tLocal = d.dateTraitement ? new Date(d.dateTraitement).getTime()
                          : (d.dateDemande ? new Date(d.dateDemande).getTime() : 0);
            if (tLocal > tExisting) byId.set(d.id, d);
          });
          return Array.from(byId.values());
        };
        const mergedDemandesTravaux = mergeDemandesTravaux(this.data.demandesTravaux, cloudData.demandesTravaux);
        // FIN BLOC ADDITIF

        if (localTs > cloudTs) {
          console.log('AutoSync: local plus récent que cloud — repush');
          // BLOC ADDITIF — préserver les demandes de travaux fusionnées avant le repush
          this.data.demandesTravaux = mergedDemandesTravaux;
          // FIN BLOC ADDITIF
          this._mergeSuiviCarburant(this.data, cloudData); // BLOC ADDITIF — Suivi Carburant
          this.writeToCloud().catch(() => {});
          return;
        }

        if (cloudTs > localTs) {
          // Cloud plus récent → merge par véhicule (évite d'écraser les modifs locales simultanées)
          const localVehicleMap = {};
          (this.data.vehicles || []).forEach(v => { localVehicleMap[v.id] = v; });

          cloudData.vehicles = (cloudData.vehicles || []).map(cv => {
            const lv = localVehicleMap[cv.id];
            // Garder la version locale si elle a un timestamp individuel plus récent
            if (lv && lv._lastModified && cv._lastModified && lv._lastModified > cv._lastModified) {
              return lv;
            }
            return cv;
          });

          // 🛡️ Dédupliquer les véhicules après merge
          const seenIds = new Map();
          cloudData.vehicles = (cloudData.vehicles || []).filter(v => {
            if (seenIds.has(v.matricule)) return false;
            seenIds.set(v.matricule, true);
            return true;
          });

          // ⚠️ Toujours préserver la session locale
          const localUserVehicle = this.data.userVehicle;
          const localCurrentUser = this.data.currentUser;
          const localActivityLogs = this.data.activityLogs || [];
          const cloudActivityLogs = cloudData.activityLogs || [];
          // BLOC ADDITIF — Suivi Carburant : ne pas perdre les saisies locales absentes du cloud
          const _suiviLocalNeedPush = this._mergeLocalSuiviInto(cloudData, this.data);
          // FIN BLOC ADDITIF

          this.data = cloudData;
          this.data.userVehicle = localUserVehicle;
          this.data.currentUser = localCurrentUser;
          // BLOC ADDITIF — appliquer la fusion des demandes de travaux (déjà calculée plus haut)
          this.data.demandesTravaux = mergedDemandesTravaux;
          // FIN BLOC ADDITIF
          if (_suiviLocalNeedPush) this.writeToCloud().catch(() => {}); // BLOC ADDITIF — Suivi Carburant

          // 🔧 FIX: Fusionner les logs cloud + locaux par id unique (évite les doublons)
          const mergedLogs = [...localActivityLogs];
          const existingIds = new Set(mergedLogs.map(l => l.id));
          for (const cl of cloudActivityLogs) {
            if (!existingIds.has(cl.id)) {
              mergedLogs.push(cl);
            }
          }
          // Trier par timestamp décroissant, garder 500 max
          mergedLogs.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          this.data.activityLogs = mergedLogs.slice(0, 500);
          try {
            localStorage.setItem('parcAutoData_v3', JSON.stringify(this.data));
          } catch(e) {}
          // Re-render selon le rôle
          if (localCurrentUser && localCurrentUser.role === 'admin') {
            if (typeof this.renderAll === 'function') this.renderAll();
          } else {
            this.renderUserVehicleDetail();
          }
        }
      }
  }
  // FIN BLOC ADDITIF

  // ============================================
  // PAGE D'ACCUEIL
  // ============================================
  initHomePage() {}

  // ============================================
  // LOGIN ADMIN
  // ============================================
  initAdminLogin() {
    const form = document.getElementById('admin-login-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('admin-email').value.trim().toLowerCase();
const password = document.getElementById('admin-password').value.trim();

const user = ADMIN_USERS.find(u => u.email === email && u.password === password);

      if (user) {
        // ✅ Mot de passe correct → étape OTP par email
        this._pendingAdminUser = user;
        await this.sendAdminOtp();
      } else {
        this.showToast('Email ou mot de passe incorrect', 'error');
      }
    });
  }

  // ============================================
  // OTP ADMIN (2e étape de connexion)
  // ============================================
  generateAdminOtp() {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    this._adminOtp = {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
      attempts: 0,
      maxAttempts: 5
    };
    return code;
  }

  async sendAdminOtp() {
    const user = this._pendingAdminUser;
    if (!user) return;

    // OTP local (utilisé seulement pour le fallback WhatsApp)
    const code = this.generateAdminOtp();

    try {
      const resp = await fetch(WORKER_URL + '/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-App-Key': APP_KEY },
        body: JSON.stringify({
          matricule: 'ADMIN',
          chauffeur: user.name
        })
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        this.sendAdminOtpViaWhatsApp(code, user);
        return;
      }

      const result = await resp.json();
      // Le Worker génère et envoie son propre code ; on garde le sessionToken
      // pour la vérification côté serveur (/verify-otp)
      this._adminOtp.sessionToken = result.sessionToken;
      this._adminOtp.serverVerified = true;

      this.showToast('📧 Code OTP envoyé par email', 'success');
      this.openOtpModal();
    } catch (e) {
      this.sendAdminOtpViaWhatsApp(code, user);
    }
  }

  // 🔧 Fallback: si l'email OTP échoue, envoyer le code via WhatsApp
  // (le code reste obligatoire — pas de connexion directe)
  sendAdminOtpViaWhatsApp(code, user) {
    // WhatsApp abandonné — afficher message d'erreur clair
    this.showToast('❌ Erreur envoi OTP par email. Vérifiez la configuration Resend.', 'error');
    this._pendingAdminUser = null;
  }

  async loginAdminDirect() {
    const user = this._pendingAdminUser;
    if (!user) return;

    this.data.currentUser = { email: user.email, role: user.role, name: user.name };
    this.data.userVehicle = null;

    const localData = JSON.parse(localStorage.getItem('parcAutoData_v3') || '{}');
    localData.currentUser = this.data.currentUser;
    localData.userVehicle = null;
    localStorage.setItem('parcAutoData_v3', JSON.stringify(localData));

    this.logActivity('ADMIN', 'login', {
      chauffeur: user.name,
      note: 'Connexion administrateur (fallback — OTP indisponible)'
    });
    await this.saveData();

    this._pendingAdminUser = null;
    window.location.replace('admin.html');
  }

  openOtpModal() {
    const overlay = document.getElementById('otp-modal-overlay');
    const inputs = overlay.querySelectorAll('.otp-digit');
    inputs.forEach(inp => inp.value = '');
    document.getElementById('otp-error').textContent = '';
    overlay.classList.add('open');

    // Navigation auto entre les cases
    inputs.forEach((inp, idx) => {
      inp.oninput = () => {
        inp.value = inp.value.replace(/[^0-9]/g, '');
        if (inp.value && idx < inputs.length - 1) inputs[idx + 1].focus();
        if (inp.value && idx === inputs.length - 1) {
          const all = Array.from(inputs).map(i => i.value).join('');
          if (all.length === 6) this.verifyAdminOtp();
        }
      };
      inp.onkeydown = (e) => {
        if (e.key === 'Backspace' && !inp.value && idx > 0) inputs[idx - 1].focus();
      };
    });

    setTimeout(() => inputs[0].focus(), 150);
    this.startOtpTimer();
  }

  startOtpTimer() {
    const resendBtn = document.getElementById('otp-resend-btn');
    const timerEl = document.getElementById('otp-timer');
    resendBtn.disabled = true;
    let remaining = 60;

    if (this._otpTimerInterval) clearInterval(this._otpTimerInterval);

    const update = () => {
      const min = Math.floor(remaining / 60).toString().padStart(2, '0');
      const sec = (remaining % 60).toString().padStart(2, '0');
      timerEl.textContent = `Code valable encore ${min}:${sec}`;
      if (remaining <= 0) {
        clearInterval(this._otpTimerInterval);
        resendBtn.disabled = false;
        timerEl.textContent = 'Le code a expiré — renvoyez un nouveau code';
      }
      remaining--;
    };
    update();
    this._otpTimerInterval = setInterval(update, 1000);
  }

  closeOtpModal() {
    document.getElementById('otp-modal-overlay').classList.remove('open');
    if (this._otpTimerInterval) clearInterval(this._otpTimerInterval);
    this._adminOtp = null;
    this._pendingAdminUser = null;
  }

  async verifyAdminOtp() {
    const overlay = document.getElementById('otp-modal-overlay');
    const inputs = overlay.querySelectorAll('.otp-digit');
    const entered = Array.from(inputs).map(i => i.value).join('');
    const errorEl = document.getElementById('otp-error');

    if (entered.length !== 6) {
      errorEl.textContent = 'Veuillez saisir les 6 chiffres';
      return;
    }

    if (!this._adminOtp) {
      errorEl.textContent = 'Session expirée, veuillez réessayer';
      return;
    }

    if (Date.now() > this._adminOtp.expiresAt) {
      errorEl.textContent = 'Code expiré — cliquez sur "Renvoyer le code"';
      return;
    }

    this._adminOtp.attempts++;
    if (this._adminOtp.attempts > this._adminOtp.maxAttempts) {
      errorEl.textContent = '🔒 Trop de tentatives. Veuillez relancer la connexion.';
      this.closeOtpModal();
      return;
    }

    let valid = false;
    if (this._adminOtp.serverVerified && this._adminOtp.sessionToken) {
      try {
        const resp = await fetch(WORKER_URL + '/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-App-Key': APP_KEY },
          body: JSON.stringify({ sessionToken: this._adminOtp.sessionToken, code: entered })
        });
        const result = await resp.json().catch(() => ({}));
        valid = resp.ok && result.ok;
        if (!valid && result.error) errorEl.textContent = `❌ ${result.error}`;
      } catch (e) {
        errorEl.textContent = '❌ Erreur de vérification (réseau). Réessayez.';
        return;
      }
    } else {
      // Fallback WhatsApp : vérification locale du code généré côté client
      valid = (entered === this._adminOtp.code);
      if (!valid) errorEl.textContent = `❌ Code incorrect (tentative ${this._adminOtp.attempts}/${this._adminOtp.maxAttempts})`;
    }

    if (!valid) {
      if (!errorEl.textContent) errorEl.textContent = `❌ Code incorrect (tentative ${this._adminOtp.attempts}/${this._adminOtp.maxAttempts})`;
      inputs.forEach(inp => inp.value = '');
      inputs[0].focus();
      return;
    }

    // ✅ OTP correct — connexion admin
    const user = this._pendingAdminUser;
    this.data.currentUser = { email: user.email, role: user.role, name: user.name };
    this.data.userVehicle = null;

    const localData = JSON.parse(localStorage.getItem('parcAutoData_v3') || '{}');
    localData.currentUser = this.data.currentUser;
    localData.userVehicle = null;
    localStorage.setItem('parcAutoData_v3', JSON.stringify(localData));

    this.logActivity('ADMIN', 'login', {
      chauffeur: user.name,
      note: 'Connexion administrateur (OTP vérifié)'
    });
    await this.saveData();

    this.closeOtpModal();
    window.location.replace('admin.html');
  }

  async resendAdminOtp() {
    document.getElementById('otp-error').textContent = '';
    await this.sendAdminOtp();
  }

  // ============================================
  // LOGIN UTILISATEUR (2 étapes : Agent + Véhicule)
  // ============================================
  // ============================================
  // LOGIN UTILISATEUR — matricule véhicule uniquement
  // ============================================
  initUserLogin() {
    const form = document.getElementById('user-login-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const vehicleInput = (document.getElementById('user-matricule')?.value || '').trim().toUpperCase();

      if (!vehicleInput) {
        this.showToast('Veuillez saisir le matricule du véhicule', 'error');
        return;
      }

      // Recharger depuis le cloud si configuré (forcer pour avoir les dernières modifs admin)
      if (this.isCloudConfigured()) {
        try {
          const cloudData = await this.readFromCloud();
          if (cloudData && cloudData.vehicles) {
            this.data.vehicles = cloudData.vehicles;
            this.data.repairs  = cloudData.repairs  || this.data.repairs  || [];
            this.data.settings = cloudData.settings || this.data.settings || {};
            // Mettre à jour localStorage avec les données fraîches du cloud
            try {
              const localRaw = JSON.parse(localStorage.getItem('parcAutoData_v3') || '{}');
              localRaw.vehicles = cloudData.vehicles;
              localRaw.repairs  = cloudData.repairs  || [];
              localRaw.settings = cloudData.settings || localRaw.settings || {};
              localRaw._lastSaved = cloudData._lastSaved || localRaw._lastSaved;
              localStorage.setItem('parcAutoData_v3', JSON.stringify(localRaw));
            } catch(e) {}
          }
        } catch(e) {
          console.warn('Login utilisateur: erreur lecture cloud, fallback local', e);
        }
      }

      if (!this.data.vehicles || this.data.vehicles.length === 0) {
        this.showToast("Aucun véhicule enregistré dans le système.", 'error');
        return;
      }

      // Rechercher le véhicule par matricule
      const vehicle = this.data.vehicles.find(v => {
        const dbMat    = v.matricule.toUpperCase().replace(/[\s-]/g, '');
        const inputMat = vehicleInput.replace(/[\s-]/g, '');
        return dbMat === inputMat;
      });

      if (!vehicle) {
        this.showToast('❌ Matricule véhicule non trouvé. Vérifiez votre saisie.', 'error');
        const f = document.getElementById('user-matricule');
        if (f) { f.style.borderColor = '#ef4444'; f.focus(); }
        return;
      }

      // Connexion directe — pas d'OTP pour les chauffeurs
      this.data.currentUser = { role: 'user', name: vehicle.chauffeur || 'Utilisateur' };
      this.data.userVehicle = vehicle.matricule;
      window._selectedMatricule = vehicle.matricule;

      // 📝 Logger la connexion chauffeur
      this.logActivity(vehicle.matricule, 'login', {
        chauffeur: vehicle.chauffeur || 'Utilisateur',
        matriculeAgent: vehicle.matriculeAgent || null,
        note: 'Connexion chauffeur'
      });

      await this.saveData();
      document.getElementById('login-user').style.display  = 'none';
      document.getElementById('user-choice-page').style.display = 'flex';
      setTimeout(() => {
        if (typeof checkAndNotifyAlerts === 'function') checkAndNotifyAlerts();
        this.startAutoSync();
      }, 500);
    });
  }

  // ============================================
  // NAVIGATION (Admin)
  // ============================================
  initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-nav]');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = item.dataset.nav;
        this.showTab(tab);
      });
    });
  }

  showTab(tabName) {
    document.querySelectorAll('.nav-item[data-nav]').forEach(item => {
      item.classList.toggle('active', item.dataset.nav === tabName);
    });

    document.querySelectorAll('.tab-content').forEach(tab => {
      tab.classList.toggle('active', tab.id === `tab-${tabName}`);
    });

    const breadcrumb = document.getElementById('breadcrumb-current');
    if (breadcrumb) {
      const titles = {
        dashboard: 'Tableau de bord',
        vehicles: 'Parc Véhicules',
        alerts: 'Alertes',
        repairs: 'Historique Réparations',
        'add-repair': 'Nouvelle Intervention',
        settings: 'Paramètres'
      };
      breadcrumb.textContent = titles[tabName] || tabName;
    }

    this.currentTab = tabName;
    this.renderAll();
  }

  // ============================================
  // FORMULAIRES
  // ============================================
  initForms() {
    const vehicleForm = document.getElementById('vehicle-form');
    if (vehicleForm) {
      vehicleForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.saveVehicle();
      });
    }

    const repairForm = document.getElementById('repair-form');
    if (repairForm) {
      repairForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveRepair();
      });
    }

    // 💡 BLOC ADDITIF — pré-suggestion des prochaines échéances (Vidange / Kit
    // Chaîne) dès que le type d'intervention et le kilométrage sont saisis.
    // Ne fait que PRÉ-REMPLIR les champs "Mise à jour automatique des
    // échéances" (déjà éditables manuellement) — l'utilisateur garde la main
    // et peut ajuster ou vider la valeur avant d'enregistrer. Ne pré-remplit
    // jamais un champ que l'utilisateur a déjà modifié lui-même.
    // Intervalles par défaut (ajustables ici si besoin) :
    const REPAIR_AUTO_INTERVAL_KM = { 'Vidange': 10000, 'Kit Chaîne': 60000 };
    const repairTypeEl = document.getElementById('repair-type');
    const repairKmEl = document.getElementById('repair-km');
    const nextVidangeEl = document.getElementById('repair-next-vidange');
    const nextChaineEl = document.getElementById('repair-next-chaine');
    const suggestNextEcheance = () => {
      const type = repairTypeEl?.value;
      const km = parseInt(repairKmEl?.value) || 0;
      if (!km) return;
      if (type === 'Vidange' && nextVidangeEl && !nextVidangeEl.dataset.userEdited) {
        nextVidangeEl.value = km + REPAIR_AUTO_INTERVAL_KM['Vidange'];
      }
      if (type === 'Kit Chaîne' && nextChaineEl && !nextChaineEl.dataset.userEdited) {
        nextChaineEl.value = km + REPAIR_AUTO_INTERVAL_KM['Kit Chaîne'];
      }
    };
    if (repairTypeEl) repairTypeEl.addEventListener('change', suggestNextEcheance);
    if (repairKmEl) repairKmEl.addEventListener('input', suggestNextEcheance);
    if (nextVidangeEl) nextVidangeEl.addEventListener('input', () => { nextVidangeEl.dataset.userEdited = '1'; });
    if (nextChaineEl) nextChaineEl.addEventListener('input', () => { nextChaineEl.dataset.userEdited = '1'; });
    if (repairForm) {
      repairForm.addEventListener('reset', () => {
        if (nextVidangeEl) delete nextVidangeEl.dataset.userEdited;
        if (nextChaineEl) delete nextChaineEl.dataset.userEdited;
      });
    }
    // FIN BLOC ADDITIF

    const settingsForm = document.getElementById('settings-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveSettings();
      });
    }
  }

  // ============================================
  // RECHERCHE
  // ============================================
  initSearch() {
    const searchVehicles = document.getElementById('search-vehicles');
    if (searchVehicles) {
      searchVehicles.addEventListener('input', () => this.renderVehiclesTable());
    }

    const searchRepairs = document.getElementById('search-repairs');
    if (searchRepairs) {
      searchRepairs.addEventListener('input', () => this.renderRepairsTable());
    }
  }

  // ============================================
  // RENDU GLOBAL
  // ============================================
  renderAll() {
    this.updateAlertCounts();
    this.renderStats();
    this.renderVehiclesTable();
    this.renderAlertsTable();
    this.renderRepairsTable();
    this.renderDashboardAlerts();
    this.renderDashboardRepairs();
    this.populateVehicleSelect();
    this.loadSettings();
    this.renderActivityLogsTable();
    this.renderActivitySummary();
  }

  // ============================================
  // STATISTIQUES
  // ============================================
  renderStats() {
    const container = document.getElementById('stats-container');
    if (!container) return;

    const totalVehicles = this.data.vehicles.length;
    const activeVehicles = this.data.vehicles.filter(v => v.statut === 'actif').length;
    const alertVehicles = this.getAlerts().length;
    const totalRepairs = this.data.repairs.length;

    container.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon blue">🚗</div>
        <div class="stat-info">
          <h3>${totalVehicles}</h3>
          <p>Véhicules total</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green">✅</div>
        <div class="stat-info">
          <h3>${activeVehicles}</h3>
          <p>Véhicules actifs</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon orange">🔧</div>
        <div class="stat-info">
          <h3>${totalRepairs}</h3>
          <p>Interventions</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red">🚨</div>
        <div class="stat-info">
          <h3>${alertVehicles}</h3>
          <p>Alertes actives</p>
        </div>
      </div>
    `;
  }

  // ============================================
  // ALERTES
  // ============================================
  // Génère un identifiant unique pour une alerte (vehicule + type + valeur seuil)
  _alertKey(vehicleId, type) {
    return `${vehicleId}__${type}`;
  }

  getAlerts(includeDismissed = false) {
    const alerts = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const settings = this.data.settings || { alerteVidange: 1000, alerteChaine: 1000, alerteVisite: 7 };
    const dismissed = this.data.dismissedAlerts || {};

    this.data.vehicles.forEach(v => {
      if (v.prochaineVidange && v.km >= v.prochaineVidange - settings.alerteVidange) {
        const kmRestant = v.prochaineVidange - v.km;
        const key = this._alertKey(v.id, 'Vidange');
        // L'alerte réapparaît automatiquement si le véhicule a été modifié depuis le masquage
        const isDismissed = dismissed[key] && dismissed[key].kmAtDismiss === v.km && dismissed[key].seuil === v.prochaineVidange;
        if (includeDismissed || !isDismissed) {
          alerts.push({
            key,
            vehicle: v,
            type: 'Vidange',
            detail: kmRestant <= 0 ? `DÉPASSÉE de ${Math.abs(kmRestant).toLocaleString()} km` : `${kmRestant.toLocaleString()} km restants`,
            priority: kmRestant <= 0 ? 'urgent' : 'warning',
            rawValue: kmRestant,
            dismissed: !!isDismissed
          });
        }
      }

      if (v.prochaineChaine && v.km >= v.prochaineChaine - settings.alerteChaine) {
        const kmRestant = v.prochaineChaine - v.km;
        const key = this._alertKey(v.id, 'Kit Chaîne');
        const isDismissed = dismissed[key] && dismissed[key].kmAtDismiss === v.km && dismissed[key].seuil === v.prochaineChaine;
        if (includeDismissed || !isDismissed) {
          alerts.push({
            key,
            vehicle: v,
            type: 'Kit Chaîne',
            detail: kmRestant <= 0 ? `DÉPASSÉE de ${Math.abs(kmRestant).toLocaleString()} km` : `${kmRestant.toLocaleString()} km restants`,
            priority: kmRestant <= 0 ? 'urgent' : 'warning',
            rawValue: kmRestant,
            dismissed: !!isDismissed
          });
        }
      }

      if (v.prochaineVisite) {
        const visiteDate = new Date(v.prochaineVisite);
        visiteDate.setHours(0, 0, 0, 0);
        const daysDiff = Math.ceil((visiteDate - today) / (1000 * 60 * 60 * 24));
        if (daysDiff <= settings.alerteVisite) {
          const key = this._alertKey(v.id, 'Visite Technique');
          const isDismissed = dismissed[key] && dismissed[key].dateAtDismiss === v.prochaineVisite;
          if (includeDismissed || !isDismissed) {
            alerts.push({
              key,
              vehicle: v,
              type: 'Visite Technique',
              detail: daysDiff < 0 ? `DÉPASSÉE de ${Math.abs(daysDiff)} jours` : `${daysDiff} jours restants`,
              priority: daysDiff < 0 ? 'urgent' : 'warning',
              rawValue: daysDiff,
              dismissed: !!isDismissed
            });
          }
        }
      }
    });

    return alerts;
  }

  async dismissAlert(key) {
    if (!this.data.dismissedAlerts) this.data.dismissedAlerts = {};
    // Retrouver le véhicule et type pour stocker les valeurs actuelles (permet le réveil auto)
    const [vehicleId, type] = key.split('__');
    const v = this.data.vehicles.find(x => x.id === vehicleId);
    if (!v) return;
    if (type === 'Vidange')          this.data.dismissedAlerts[key] = { kmAtDismiss: v.km, seuil: v.prochaineVidange };
    else if (type === 'Kit Chaîne')  this.data.dismissedAlerts[key] = { kmAtDismiss: v.km, seuil: v.prochaineChaine };
    else if (type === 'Visite Technique') this.data.dismissedAlerts[key] = { dateAtDismiss: v.prochaineVisite };
    await this.saveData();
    this.renderAlertsTable();
    this.updateAlertCounts();
    this.renderDashboardAlerts();
    this.showToast('✅ Alerte masquée — réapparaîtra si le véhicule change', 'success');
  }

  async restoreAllAlerts() {
    this.data.dismissedAlerts = {};
    await this.saveData();
    this.renderAlertsTable();
    this.updateAlertCounts();
    this.renderDashboardAlerts();
    this.showToast('🔄 Toutes les alertes restaurées', 'success');
  }

  updateAlertCounts() {
    const alerts = this.getAlerts();
    const navBadge = document.getElementById('nav-alert-count');
    if (navBadge) {
      navBadge.textContent = alerts.length;
      navBadge.style.display = alerts.length > 0 ? 'inline-flex' : 'none';
    }

    const notifDot = document.getElementById('notif-dot');
    if (notifDot) {
      notifDot.style.display = alerts.length > 0 ? 'block' : 'none';
    }

    const navVehicleCount = document.getElementById('nav-vehicle-count');
    if (navVehicleCount) {
      navVehicleCount.textContent = this.data.vehicles.length;
    }
  }

  renderAlertsTable() {
    const tbody = document.getElementById('alerts-table-body');
    if (!tbody) return;

    let alerts = this.getAlerts();

    if (this.alertFilter !== 'all') {
      alerts = alerts.filter(a => a.priority === this.alertFilter);
    }

    // Compter les alertes masquées (pour info)
    const dismissed = this.data.dismissedAlerts || {};
    const dismissedCount = Object.keys(dismissed).length;

    if (alerts.length === 0) {
      const msg = dismissedCount > 0
        ? `<div style="font-size:40px;margin-bottom:8px;">✅</div><strong>Aucune alerte active</strong><br><span style="font-size:13px;">${dismissedCount} alerte(s) masquée(s) — <a href="#" style="color:var(--primary);" onclick="event.preventDefault();parcAuto.restoreAllAlerts()">tout restaurer</a></span>`
        : `<div style="font-size:40px;margin-bottom:8px;">✅</div><strong>Aucune alerte</strong><br><span style="font-size:13px;">Tous les véhicules sont à jour</span>`;
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--secondary);">${msg}</td></tr>`;
      return;
    }

    tbody.innerHTML = alerts.map(a => `
      <tr>
        <td><strong>${a.vehicle.matricule}</strong></td>
        <td>${a.vehicle.chauffeur || '-'}</td>
        <td><span class="badge badge-${a.priority === 'urgent' ? 'danger' : 'warning'}">${a.priority === 'urgent' ? 'URGENT' : 'AVERTISSEMENT'}</span></td>
        <td>${a.type}</td>
        <td>${a.detail}</td>
        <td>${a.vehicle.km.toLocaleString()} km</td>
        <td>
          <button
            class="btn btn-sm"
            style="background:#fee2e2;color:#dc2626;border:1px solid #fca5a5;padding:4px 10px;font-size:12px;"
            onclick="parcAuto.dismissAlert('${a.key}')"
            title="Masquer cette alerte — réapparaîtra automatiquement si le km ou la date change">
            🗑️ Masquer
          </button>
        </td>
      </tr>
    `).join('');
  }

  renderDashboardAlerts() {
    const tbody = document.getElementById('dashboard-alerts-body');
    if (!tbody) return;

    const alerts = this.getAlerts().slice(0, 5);

    if (alerts.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--secondary);"><div style="font-size:32px;margin-bottom:8px;">✅</div>Aucune alerte active</td></tr>`;
      return;
    }

    tbody.innerHTML = alerts.map(a => `
      <tr>
        <td><strong>${a.vehicle.matricule}</strong></td>
        <td>${a.vehicle.chauffeur || '-'}</td>
        <td><span class="badge badge-${a.priority === 'urgent' ? 'danger' : 'warning'}">${a.type}</span></td>
        <td>${a.detail}</td>
        <td>${a.vehicle.km.toLocaleString()} km</td>
      </tr>
    `).join('');
  }

  // ============================================
  // VÉHICULES
  // ============================================
  renderVehiclesTable() {
    const tbody = document.getElementById('vehicles-table-body');
    if (!tbody) return;

    const search = document.getElementById('search-vehicles')?.value.toLowerCase() || '';
    let vehicles = this.data.vehicles;

    if (search) {
      vehicles = vehicles.filter(v =>
        v.matricule.toLowerCase().includes(search) ||
        v.modele.toLowerCase().includes(search) ||
        (v.chauffeur && v.chauffeur.toLowerCase().includes(search))
      );
    }

    if (vehicles.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--secondary);"><div style="font-size:40px;margin-bottom:8px;">🚗</div><strong>Aucun véhicule</strong><br><span style="font-size:13px;">Ajoutez un véhicule pour commencer</span></td></tr>`;
      return;
    }

    tbody.innerHTML = vehicles.map(v => {
      const alerts = this.getAlerts().filter(a => a.vehicle.id === v.id);
      const hasAlert = alerts.length > 0;
      const alertTypes = alerts.map(a => a.type).join(', ');

      return `
        <tr>
          <td><strong>${v.matricule}</strong></td>
          <td>${v.modele}</td>
          <td>${v.chauffeur || '-'}</td>
          <td>${v.km.toLocaleString()}</td>
          <td>${v.prochaineVidange ? v.prochaineVidange.toLocaleString() : '-'}</td>
          <td>${v.prochaineChaine ? v.prochaineChaine.toLocaleString() : '-'}</td>
          <td>${v.prochaineVisite || '-'}</td>
          <td><span class="badge badge-${hasAlert ? 'danger' : 'success'}">${hasAlert ? '⚠️ ' + alertTypes : '✅ OK'}</span></td>
          <td>
            <button class="action-btn edit" onclick="parcAuto.editVehicle('${v.id}')">✏️</button>
            <button class="action-btn delete" onclick="parcAuto.deleteVehicle('${v.id}')">🗑️</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  openVehicleModal(vehicleId = null) {
    const modal = document.getElementById('vehicle-modal');
    const title = document.getElementById('vehicle-modal-title');
    const form = document.getElementById('vehicle-form');

    form.reset();
    document.getElementById('vehicle-id').value = '';

    if (vehicleId) {
      const v = this.data.vehicles.find(v => v.id === vehicleId);
      if (v) {
        title.textContent = 'Modifier Véhicule';
        document.getElementById('vehicle-id').value = v.id;
        document.getElementById('vehicle-matricule').value = v.matricule;
        document.getElementById('vehicle-modele').value = v.modele;
        document.getElementById('vehicle-chauffeur').value = v.chauffeur || '';
        document.getElementById('vehicle-whatsapp').value = v.whatsappChauffeur || '';
        document.getElementById('vehicle-km').value = v.km;
        document.getElementById('vehicle-vidange').value = v.prochaineVidange || '';
        document.getElementById('vehicle-chaine').value = v.prochaineChaine || '';
        // BLOC ADDITIF — Ancienne vidange (index + date)
        const vvAncienIndex = document.getElementById('vehicle-vidange-ancien-index');
        if (vvAncienIndex) vvAncienIndex.value = v.ancienneVidangeIndex || '';
        const vvAncienDate = document.getElementById('vehicle-vidange-ancien-date');
        if (vvAncienDate) vvAncienDate.value = v.ancienneVidangeDate || '';
        // FIN BLOC ADDITIF
        document.getElementById('vehicle-visite').value = v.prochaineVisite || '';
        document.getElementById('vehicle-batterie-date').value = v.dateChangementBatterie || '';
        document.getElementById('vehicle-batterie-index').value = v.indiceBatterie || '';
        document.getElementById('vehicle-pneus-date').value = v.dateChangementPneus || '';
        // 📇 Caractéristiques carte grise (purement additif)
        const cgConstructeur = document.getElementById('vehicle-constructeur');
        if (cgConstructeur) cgConstructeur.value = v.constructeur || '';
        const cgType = document.getElementById('vehicle-type-commercial');
        if (cgType) cgType.value = v.typeCommercial || '';
        const cgNumSerie = document.getElementById('vehicle-num-serie');
        if (cgNumSerie) cgNumSerie.value = v.numSerie || '';
        const cgDateCirc = document.getElementById('vehicle-date-circulation');
        if (cgDateCirc) cgDateCirc.value = v.dateCirculation || '';
        const cgGenre = document.getElementById('vehicle-genre');
        if (cgGenre) cgGenre.value = v.genre || '';
        const cgEnergie = document.getElementById('vehicle-energie');
        if (cgEnergie) cgEnergie.value = v.energie || '';
      }
    } else {
      title.textContent = 'Nouveau Véhicule';
    }

    modal.classList.add('active');
  }

  async saveVehicle() {
    const id = document.getElementById('vehicle-id')?.value || '';
    const matricule = document.getElementById('vehicle-matricule')?.value?.trim() || '';
    const modele = document.getElementById('vehicle-modele')?.value?.trim() || '';
    if (!matricule) {
      this.showToast('⚠️ Matricule obligatoire', 'error');
      document.getElementById('vehicle-matricule')?.focus();
      return;
    }
    if (!modele) {
      this.showToast('⚠️ Modèle obligatoire', 'error');
      document.getElementById('vehicle-modele')?.focus();
      return;
    }
    const kmVal = parseInt(document.getElementById('vehicle-km')?.value) || 0;
    if (kmVal > 999999) {
      this.showToast('Kilométrage incohérent (max 999 999 km)', 'error');
      return;
    }
    const vehicle = {
      id: id || 'v' + Date.now(),
      matricule: matricule.toUpperCase(),
      modele: modele,
      chauffeur: document.getElementById('vehicle-chauffeur').value.trim(),
      whatsappChauffeur: document.getElementById('vehicle-whatsapp').value.replace(/\D/g,'').trim() || null,
      km: kmVal,
      prochaineVidange: parseInt(document.getElementById('vehicle-vidange').value) || null,
      prochaineChaine: parseInt(document.getElementById('vehicle-chaine').value) || null,
      // BLOC ADDITIF — Ancienne vidange (index + date), purement informatif
      ancienneVidangeIndex: parseInt(document.getElementById('vehicle-vidange-ancien-index')?.value) || null,
      ancienneVidangeDate: document.getElementById('vehicle-vidange-ancien-date')?.value || null,
      // FIN BLOC ADDITIF
      prochaineVisite: document.getElementById('vehicle-visite').value || null,
      dateChangementBatterie: document.getElementById('vehicle-batterie-date').value || null,
      indiceBatterie: document.getElementById('vehicle-batterie-index').value.trim() || null,
      dateChangementPneus: document.getElementById('vehicle-pneus-date').value || null,
      // 📇 Caractéristiques carte grise (purement additif — ne casse rien si champs absents du formulaire)
      constructeur: document.getElementById('vehicle-constructeur')?.value?.trim() || null,
      typeCommercial: document.getElementById('vehicle-type-commercial')?.value?.trim() || null,
      numSerie: document.getElementById('vehicle-num-serie')?.value?.trim() || null,
      dateCirculation: document.getElementById('vehicle-date-circulation')?.value || null,
      genre: document.getElementById('vehicle-genre')?.value?.trim() || null,
      energie: document.getElementById('vehicle-energie')?.value?.trim() || null,
      statut: 'actif'
    };

    // BLOC ADDITIF — conserver les champs « Parc AUTO » (absents du formulaire) lors d'une modification
    {
      const _old = this.data.vehicles.find(v => (id && v.id === id) || v.matricule === vehicle.matricule);
      if (_old) {
        ['marque','cv','places','energieParc','division','subdivision','entite','utilisateur','lieuParcage','ordreParc','mecParc']
          .forEach(k => { if (_old[k] !== undefined) vehicle[k] = _old[k]; });
        if (!vehicle.energie && _old.energie) vehicle.energie = _old.energie;
      }
    }
    // FIN BLOC ADDITIF

    if (id) {
      // Chercher d'abord par id, puis par matricule en fallback
      let index = this.data.vehicles.findIndex(v => v.id === id);
      if (index === -1) index = this.data.vehicles.findIndex(v => v.matricule === vehicle.matricule);
      if (index !== -1) {
        this.data.vehicles[index] = vehicle;
      } else {
        // Vraiment nouveau — vérifier qu'il n'existe pas déjà par matricule
        const dupIdx = this.data.vehicles.findIndex(v => v.matricule === vehicle.matricule);
        if (dupIdx === -1) this.data.vehicles.push(vehicle);
        else this.data.vehicles[dupIdx] = vehicle; // mettre à jour le doublon existant
      }
    } else {
      // Nouveau véhicule — vérifier doublon par matricule
      const dupIdx = this.data.vehicles.findIndex(v => v.matricule === vehicle.matricule);
      if (dupIdx === -1) {
        this.data.vehicles.push(vehicle);
      } else {
        // Matricule existe déjà — mettre à jour au lieu de créer un doublon
        vehicle.id = this.data.vehicles[dupIdx].id; // garder l'id existant
        this.data.vehicles[dupIdx] = vehicle;
      }
    }

    // 🛡️ Dédupliquer par matricule (sécurité anti-doublon)
    const seen = new Map();
    this.data.vehicles = this.data.vehicles.filter(v => {
      if (seen.has(v.matricule)) return false;
      seen.set(v.matricule, true);
      return true;
    });

    await this.saveData();
    this.renderAll();
    closeModal('vehicle-modal');
    this.showToast(id ? 'Véhicule modifié avec succès' : 'Véhicule ajouté avec succès', 'success');
  }

  editVehicle(id) {
    this.openVehicleModal(id);
  }

  async deleteVehicle(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce véhicule ? Cette action est irréversible.')) return;
    this.data.vehicles = this.data.vehicles.filter(v => v.id !== id);
    await this.saveData();
    this.renderAll();
    this.showToast('Véhicule supprimé', 'success');
  }

  // ============================================
  // RÉPARATIONS
  // ============================================
  renderRepairsTable() {
    const tbody = document.getElementById('repairs-table-body');
    if (!tbody) return;

    const search = document.getElementById('search-repairs')?.value.toLowerCase() || '';
    let repairs = [...this.data.repairs].sort((a, b) => new Date(b.date) - new Date(a.date));

    if (search) {
      repairs = repairs.filter(r =>
        r.matricule.toLowerCase().includes(search) ||
        r.type.toLowerCase().includes(search) ||
        r.designation.toLowerCase().includes(search)
      );
    }

    if (repairs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--secondary);"><div style="font-size:40px;margin-bottom:8px;">🔧</div><strong>Aucune intervention</strong><br><span style="font-size:13px;">Ajoutez une intervention pour commencer</span></td></tr>`;
      return;
    }

    tbody.innerHTML = repairs.map(r => `
      <tr>
        <td>${r.date}</td>
        <td><strong>${r.matricule}</strong></td>
        <td>${r.chauffeur || '-'}</td>
        <td><span class="badge badge-info">${r.type}</span></td>
        <td>${r.designation}</td>
        <td>${r.km.toLocaleString()}</td>
        <td>${r.montant ? r.montant.toFixed(2) + ' TND' : '-'}</td>
        <td>
          <button class="action-btn edit" onclick="parcAuto.editRepair('${r.id}')">✏️</button>
          <button class="action-btn delete" onclick="parcAuto.deleteRepair('${r.id}')">🗑️</button>
        </td>
      </tr>
    `).join('');
  }

  renderDashboardRepairs() {
    const tbody = document.getElementById('dashboard-repairs-body');
    if (!tbody) return;

    const recent = [...this.data.repairs]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    if (recent.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--secondary);"><p>Aucune intervention récente</p></td></tr>`;
      return;
    }

    tbody.innerHTML = recent.map(r => `
      <tr>
        <td>${r.date}</td>
        <td><strong>${r.matricule}</strong></td>
        <td><span class="badge badge-info">${r.type}</span></td>
        <td>${r.designation}</td>
        <td>${r.montant ? r.montant.toFixed(2) + ' TND' : '-'}</td>
      </tr>
    `).join('');
  }

  populateVehicleSelect() {
    const select = document.getElementById('repair-matricule');
    if (!select) return;

    const currentValue = select.value;
    select.innerHTML = '<option value="">Sélectionner un véhicule</option>' +
      this.data.vehicles.map(v => `<option value="${v.matricule}">${v.matricule} - ${v.modele}</option>`).join('');
    select.value = currentValue;
  }

  async saveRepair() {
    const matricule = document.getElementById('repair-matricule').value;
    if (!matricule) {
      this.showToast('Veuillez sélectionner un véhicule', 'error');
      return;
    }

    // BLOC ADDITIF — mode édition : si repair-id est renseigné, on modifie
    // l'intervention existante au lieu d'en créer une nouvelle
    const editId = document.getElementById('repair-id')?.value || '';

    const vehicle = this.data.vehicles.find(v => v.matricule === matricule);
    const kmVal = parseInt(document.getElementById('repair-km')?.value) || 0;

    const repair = {
      id: editId || ('r' + Date.now()),
      matricule: matricule,
      chauffeur: document.getElementById('repair-chauffeur').value.trim() || (vehicle ? vehicle.chauffeur : ''),
      type: document.getElementById('repair-type').value,
      date: document.getElementById('repair-date').value,
      km: kmVal,
      montant: parseFloat(document.getElementById('repair-montant').value) || 0,
      designation: document.getElementById('repair-designation').value.trim(),
      nextVidange: parseInt(document.getElementById('repair-next-vidange').value) || null,
      nextChaine: parseInt(document.getElementById('repair-next-chaine').value) || null,
      nextVisite: document.getElementById('repair-next-visite').value || null
    };

    if (vehicle) {
      // 🛡️ BLOC ADDITIF — ne mettre à jour le KM/échéances du véhicule que si cette
      // intervention est bien la plus récente (en KM) pour ce véhicule. Sans ce garde-fou,
      // modifier une ancienne intervention (ou en scanner une en désordre) ferait "reculer"
      // le kilométrage affiché dans Parc Véhicules.
      const otherRepairsKmMax = Math.max(
        0,
        ...this.data.repairs.filter(rp => rp.matricule === matricule && rp.id !== repair.id).map(rp => rp.km || 0)
      );
      if (repair.km >= otherRepairsKmMax) {
        vehicle.km = repair.km;
        if (repair.nextVidange) vehicle.prochaineVidange = repair.nextVidange;
        if (repair.nextChaine) vehicle.prochaineChaine = repair.nextChaine;
        if (repair.nextVisite) vehicle.prochaineVisite = repair.nextVisite;
      }
      // FIN BLOC ADDITIF

      // 🔋 BLOC ADDITIF — synchronisation Batterie / Pneus vers la fiche véhicule
      // (onglet "Mon véhicule"). Quand l'intervention enregistrée est de type
      // "Batterie" ou "Pneus", on répercute automatiquement la date sur
      // vehicle.dateChangementBatterie / vehicle.dateChangementPneus — au lieu
      // de devoir aller les modifier manuellement dans la fiche véhicule.
      // Même garde-fou anti-régression que pour le KM : on ne met à jour que si
      // cette intervention est bien la plus récente (en date) de son type pour
      // ce véhicule, pour ne pas "reculer" la date en cas de modification d'une
      // ancienne intervention ou d'un import dans le désordre.
      if (repair.date && repair.type === 'Batterie') {
        const otherDatesMax = this.data.repairs
          .filter(rp => rp.matricule === matricule && rp.id !== repair.id && rp.type === 'Batterie' && rp.date)
          .reduce((max, rp) => (rp.date > max ? rp.date : max), '');
        if (repair.date >= otherDatesMax) {
          vehicle.dateChangementBatterie = repair.date;
        }
      }
      if (repair.date && repair.type === 'Pneus') {
        const otherDatesMax = this.data.repairs
          .filter(rp => rp.matricule === matricule && rp.id !== repair.id && rp.type === 'Pneus' && rp.date)
          .reduce((max, rp) => (rp.date > max ? rp.date : max), '');
        if (repair.date >= otherDatesMax) {
          vehicle.dateChangementPneus = repair.date;
        }
      }
      // FIN BLOC ADDITIF
    }

    if (editId) {
      const idx = this.data.repairs.findIndex(rp => rp.id === editId);
      if (idx !== -1) this.data.repairs[idx] = repair;
      else this.data.repairs.push(repair);
    } else {
      this.data.repairs.push(repair);
    }

    await this.saveData();
    this.renderAll();

    document.getElementById('repair-form').reset();
    document.getElementById('repair-id').value = '';
    const titleEl = document.getElementById('repair-form-title');
    if (titleEl) titleEl.textContent = '🔧 Nouvelle intervention';
    this.showToast(editId ? 'Intervention modifiée avec succès' : 'Intervention enregistrée et véhicule mis à jour', 'success');
    this.showTab('repairs');
  }

  // BLOC ADDITIF — édition d'une intervention existante
  editRepair(id) {
    const r = this.data.repairs.find(rp => rp.id === id);
    if (!r) return;
    document.getElementById('repair-id').value = r.id;
    document.getElementById('repair-matricule').value = r.matricule;
    document.getElementById('repair-type').value = r.type;
    document.getElementById('repair-date').value = r.date;
    document.getElementById('repair-km').value = r.km;
    document.getElementById('repair-designation').value = r.designation;
    document.getElementById('repair-montant').value = r.montant || '';
    document.getElementById('repair-chauffeur').value = r.chauffeur || '';
    document.getElementById('repair-next-vidange').value = r.nextVidange || '';
    document.getElementById('repair-next-chaine').value = r.nextChaine || '';
    document.getElementById('repair-next-visite').value = r.nextVisite || '';
    const titleEl = document.getElementById('repair-form-title');
    if (titleEl) titleEl.textContent = '✏️ Modifier l\'intervention';
    this.showTab('add-repair');
  }
  // FIN BLOC ADDITIF

  async deleteRepair(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette intervention ?')) return;
    this.data.repairs = this.data.repairs.filter(r => r.id !== id);
    await this.saveData();
    this.renderAll();
    this.showToast('Intervention supprimée', 'success');
  }

  // ============================================
  // PARAMÈTRES
  // ============================================
  loadSettings() {
    const s = this.data.settings || { alerteVidange: 1000, alerteChaine: 1000, alerteVisite: 7, entreprise: 'Tunisie Telecom' };
    const elVidange = document.getElementById('setting-alerte-vidange');
    const elChaine = document.getElementById('setting-alerte-chaine');
    const elVisite = document.getElementById('setting-alerte-visite');
    const elEntreprise = document.getElementById('setting-entreprise');

    if (elVidange) elVidange.value = s.alerteVidange;
    if (elChaine) elChaine.value = s.alerteChaine;
    if (elVisite) elVisite.value = s.alerteVisite;
    if (elEntreprise) elEntreprise.value = s.entreprise;
  }

  async saveSettings() {
    this.data.settings = {
      alerteVidange: parseInt(document.getElementById('setting-alerte-vidange').value) || 1000,
      alerteChaine: parseInt(document.getElementById('setting-alerte-chaine').value) || 1000,
      alerteVisite: parseInt(document.getElementById('setting-alerte-visite').value) || 7,
      entreprise: document.getElementById('setting-entreprise').value.trim() || 'Tunisie Telecom'
    };
    await this.saveData();
    this.renderAll();
    this.showToast('Paramètres sauvegardés', 'success');
  }

  // ============================================
  // INTERFACE UTILISATEUR (Vue Véhicule)
  // ============================================
  renderUserVehicleDetail() {
    const container = document.getElementById('user-vehicle-detail');
    if (!container) return;

    // 🔧 FIX: Recharger depuis localStorage si le véhicule a disparu (écrasement cloud)
    if (!this.data.userVehicle || !this.data.vehicles) {
      try {
        const saved = localStorage.getItem('parcAutoData_v3');
        if (saved) {
          const localData = JSON.parse(saved);
          if (localData.userVehicle) {
            this.data.userVehicle = localData.userVehicle;
          }
          if (localData.vehicles) {
            this.data.vehicles = localData.vehicles;
          }
        }
      } catch(e) {}
    }

    const matricule = this.data.userVehicle;

    // 📝 Logger la consultation (une seule fois par session, pas à chaque re-render)
    if (matricule && !this._consultationLogged) {
      this._consultationLogged = true;
      this.logActivity(matricule, 'consultation', {
        chauffeur: this.data.currentUser?.name,
        note: 'Consultation fiche véhicule'
      });
    }
    if (!matricule) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🚗</div><h3>Aucun véhicule sélectionné</h3></div>`;
      return;
    }

    const vehicle = this.data.vehicles.find(v => v.matricule === matricule);
    if (!vehicle) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">❌</div><h3>Véhicule non trouvé</h3></div>`;
      return;
    }

    const alerts = this.getAlerts().filter(a => a.vehicle.id === vehicle.id);
    const repairs = this.data.repairs.filter(r => r.matricule === matricule)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    const vidangeProgress = vehicle.prochaineVidange ? Math.min(100, (vehicle.km / vehicle.prochaineVidange) * 100) : 0;
    const chaineProgress = vehicle.prochaineChaine ? Math.min(100, (vehicle.km / vehicle.prochaineChaine) * 100) : 0;

    const today = new Date();
    today.setHours(0,0,0,0);
    let visiteDaysLeft = null;
    if (vehicle.prochaineVisite) {
      const visiteDate = new Date(vehicle.prochaineVisite);
      visiteDate.setHours(0,0,0,0);
      visiteDaysLeft = Math.ceil((visiteDate - today) / (1000 * 60 * 60 * 24));
    }

    container.innerHTML = `
      <div class="vehicle-detail-card">
        <div class="vehicle-detail-header">
          <div class="vehicle-icon-big">🚗</div>
          <h2>${vehicle.matricule}</h2>
          <p>${vehicle.modele} — ${vehicle.chauffeur || 'Chauffeur non assigné'}</p>
        </div>

        <div class="vehicle-detail-body">
          ${alerts.length > 0 ? `
          <div style="background:#fee2e2;border:1px solid #fecaca;border-radius:8px;padding:16px;margin-bottom:24px;">
            <div style="font-weight:700;color:#991b1b;margin-bottom:8px;">🚨 Alertes actives</div>
            ${alerts.map(a => `
              <div style="font-size:13px;color:#7f1d1d;padding:4px 0;">
                • <strong>${a.type}</strong>: ${a.detail}
              </div>
            `).join('')}
          </div>
          ` : ''}

          <div class="detail-section">
            <div class="detail-section-title">📊 Informations générales</div>
            <div class="detail-grid">
              <div class="detail-item">
                <div class="detail-item-label">Kilométrage actuel</div>
                <div class="detail-item-value" style="display:flex;align-items:center;gap:10px;">
                  <span id="user-km-display">${vehicle.km.toLocaleString()} km</span>
                  <button onclick="openUserKmModal('${vehicle.matricule}', ${vehicle.km})"
                    ontouchend="event.preventDefault();openUserKmModal('${vehicle.matricule}', ${vehicle.km});"
                    style="background:linear-gradient(135deg,#10b981,#059669);color:white;border:none;
                    border-radius:7px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;
                    box-shadow:0 2px 8px rgba(16,185,129,0.3);min-height:36px;-webkit-tap-highlight-color:transparent;">
                    ✏️ Modifier
                  </button>
                </div>
              </div>
              <!-- BLOC ADDITIF — Ancienne vidange (index + date) : purement informatif -->
              <div class="detail-item">
                <div class="detail-item-label">Ancienne vidange</div>
                <div class="detail-item-value">${vehicle.ancienneVidangeIndex ? vehicle.ancienneVidangeIndex.toLocaleString() + ' km' : 'Non renseigné'}${vehicle.ancienneVidangeDate ? ' — ' + vehicle.ancienneVidangeDate : ''}</div>
              </div>
              <!-- FIN BLOC ADDITIF -->
              <div class="detail-item">
                <div class="detail-item-label">Prochaine vidange</div>
                <div class="detail-item-value ${vidangeProgress >= 90 ? 'alert' : vidangeProgress >= 70 ? 'warning' : 'ok'}">${vehicle.prochaineVidange ? vehicle.prochaineVidange.toLocaleString() + ' km' : 'Non défini'}</div>
                ${vehicle.prochaineVidange ? `
                <div class="km-progress">
                  <div class="km-progress-bar">
                    <div class="km-progress-fill ${vidangeProgress >= 90 ? 'danger' : vidangeProgress >= 70 ? 'warning' : 'ok'}" style="width:${vidangeProgress}%"></div>
                  </div>
                  <div class="km-progress-text">${(vehicle.prochaineVidange - vehicle.km).toLocaleString()} km restants</div>
                </div>
                ` : ''}
              </div>
              <div class="detail-item">
                <div class="detail-item-label">Prochain kit chaîne</div>
                <div class="detail-item-value ${chaineProgress >= 90 ? 'alert' : chaineProgress >= 70 ? 'warning' : 'ok'}">${vehicle.prochaineChaine ? vehicle.prochaineChaine.toLocaleString() + ' km' : 'Non défini'}</div>
                ${vehicle.prochaineChaine ? `
                <div class="km-progress">
                  <div class="km-progress-bar">
                    <div class="km-progress-fill ${chaineProgress >= 90 ? 'danger' : chaineProgress >= 70 ? 'warning' : 'ok'}" style="width:${chaineProgress}%"></div>
                  </div>
                  <div class="km-progress-text">${(vehicle.prochaineChaine - vehicle.km).toLocaleString()} km restants</div>
                </div>
                ` : ''}
              </div>
              <div class="detail-item">
                <div class="detail-item-label">Prochaine visite technique</div>
                <div class="detail-item-value ${visiteDaysLeft !== null && visiteDaysLeft <= 7 ? 'alert' : visiteDaysLeft !== null && visiteDaysLeft <= 30 ? 'warning' : 'ok'}" style="display:flex;align-items:center;gap:10px;">
                  <span id="user-visite-display">${vehicle.prochaineVisite || 'Non définie'}</span>
                  <button onclick="openUserVisiteModal('${vehicle.matricule}', '${vehicle.prochaineVisite || ''}')"
                    ontouchend="event.preventDefault();openUserVisiteModal('${vehicle.matricule}', '${vehicle.prochaineVisite || ''}');"
                    style="background:linear-gradient(135deg,#10b981,#059669);color:white;border:none;
                    border-radius:7px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;
                    box-shadow:0 2px 8px rgba(16,185,129,0.3);min-height:36px;-webkit-tap-highlight-color:transparent;">
                    ✏️ Modifier
                  </button>
                </div>
                ${visiteDaysLeft !== null ? `
                <div class="km-progress-text" style="text-align:left;margin-top:4px;">
                  ${visiteDaysLeft < 0 ? `<span style="color:var(--danger);">Dépassée de ${Math.abs(visiteDaysLeft)} jours</span>` : `${visiteDaysLeft} jours restants`}
                </div>
                ` : ''}
              </div>
              <div class="detail-item">
                <div class="detail-item-label">🔋 Date changement batterie</div>
                <div class="detail-item-value ${vehicle.dateChangementBatterie ? 'ok' : ''}">${vehicle.dateChangementBatterie || 'Non renseigné'}</div>
              </div>
              <div class="detail-item">
                <div class="detail-item-label">🔋 Indice batterie</div>
                <div class="detail-item-value">${vehicle.indiceBatterie || 'Non renseigné'}</div>
              </div>
              <div class="detail-item">
                <div class="detail-item-label">🛞 Date changement pneus</div>
                <div class="detail-item-value ${vehicle.dateChangementPneus ? 'ok' : ''}">${vehicle.dateChangementPneus || 'Non renseigné'}</div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <div class="detail-section-title">🔧 Historique des interventions</div>
            ${repairs.length === 0 ? '<p style="color:var(--secondary);font-size:14px;">Aucune intervention enregistrée</p>' : ''}
            ${repairs.map(r => `
              <div class="repair-list-item">
                <div class="repair-icon">🔧</div>
                <div class="repair-info">
                  <h4>${r.type}</h4>
                  <p>${r.designation}</p>
                </div>
                <div class="repair-meta">
                  <div class="date">${r.date}</div>
                  <div class="amount">${r.montant ? r.montant.toFixed(2) + ' TND' : '-'}</div>
                  <div style="font-size:11px;color:var(--secondary);margin-top:2px;">${r.km.toLocaleString()} km</div>
                </div>
              </div>
            `).join('')}
          </div>

          

<div style="text-align:center;padding-top:16px;border-top:1px solid var(--border);margin-top:16px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            <button onclick="exportVehiclePDF('${matricule}')"
              style="background:linear-gradient(135deg,#ef4444,#f97316);color:#fff;border:none;border-radius:10px;padding:11px 24px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:8px;">
              📄 Télécharger rapport PDF
            </button>
            <button onclick="exportVehicleHistoryCSV('${matricule}')"
              style="background:linear-gradient(135deg,#3b82f6,#2563eb);color:#fff;border:none;border-radius:10px;padding:11px 24px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:8px;">
              📊 Exporter historique CSV
            </button>
${(()=>{ const d=JSON.parse(localStorage.getItem('parcAutoData_v3')||'{}'); return d.currentUser&&d.currentUser.role==='admin' ? `<button onclick="sendWhatsAppAlert('${matricule}')" style="background:linear-gradient(135deg,#25d366,#128c7e);color:#fff;border:none;border-radius:10px;padding:11px 24px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:8px;">📲 Envoyer alerte WhatsApp</button>` : ''; })()}
            <p style="font-size:12px;color:var(--secondary);width:100%;margin-top:4px;">☁️ Données synchronisées avec le cloud • Mise à jour automatique</p>
          </div>
        </div>
      </div>
    `;

  }

  // ============================================
  // AFFICHAGE CARTE GRISE RECTO/VERSO
  // ============================================
  async loadCarteGriseImages(matricule) {
    const safeMat = matricule.replace(/[^a-zA-Z0-9-]/g, '_');
    const rectoEl = document.getElementById(`cg-recto-${matricule}`);
    const versoEl = document.getElementById(`cg-verso-${matricule}`);
    if (!rectoEl || !versoEl) return;

    // Helper to set image
    const setImage = (el, fileId, label) => {
      if (!fileId) return false;
      // Use Google Drive direct thumbnail URL - works without auth if file is public
      const thumbUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`;
      const viewUrl = `https://drive.google.com/file/d/${fileId}/view`;
      el.innerHTML = `<img src="${thumbUrl}" 
        alt="Carte grise ${label} ${matricule}" 
        style="width:100%;height:180px;object-fit:cover;border-radius:8px;cursor:pointer;"
        onerror="this.parentElement.innerHTML='<div class=\'carte-grise-placeholder\'><span style=\'font-size:32px\'>📷</span><span style=\'font-size:12px;color:#94a3b8;margin-top:6px;\'>${label} non disponible</span></div>'"
        onclick="window.open('${viewUrl}', '_blank')">`;
      return true;
    };

    // Try 1: Load from Drive cache (localStorage)
    try {
      const cacheRaw = localStorage.getItem('driveFileCache');
      if (cacheRaw) {
        const cache = JSON.parse(cacheRaw);
        const cgFiles = (cache.cache && cache.cache.CARTES_GRISES) || [];
        const rectoFile = cgFiles.find(f => f.name && f.name.includes(safeMat) && f.name.includes('_RECTO_'));
        const versoFile = cgFiles.find(f => f.name && f.name.includes(safeMat) && f.name.includes('_VERSO_'));
        if (rectoFile && rectoFile.id) setImage(rectoEl, rectoFile.id, 'Recto');
        if (versoFile && versoFile.id) setImage(versoEl, versoFile.id, 'Verso');
        if (rectoFile && versoFile) return; // Both found in cache, done
      }
    } catch(e) { console.warn('Cache carte grise error:', e); }

    // Try 2: If Drive is connected, fetch fresh
    if (window.driveManager && window.driveManager.isSignedIn) {
      try {
        const files = await window.driveManager.listFiles('CARTES_GRISES', matricule);
        const rectoFile = files.find(f => f.name && f.name.includes('_RECTO_'));
        const versoFile = files.find(f => f.name && f.name.includes('_VERSO_'));
        if (rectoFile && rectoFile.id) setImage(rectoEl, rectoFile.id, 'Recto');
        if (versoFile && versoFile.id) setImage(versoEl, versoFile.id, 'Verso');
      } catch(e) { console.warn('Drive carte grise error:', e); }
    }
  }

  // ============================================
  // LECTURE VOCALE DES ALERTES
  // ============================================
  speakAlerts(alerts) {
    if (!window.speechSynthesis || !alerts || alerts.length === 0) return;

    // DIAGNOSTIC
    console.log('=== SPEAKALERTS APPELÉ ===');
    console.log('Nombre d\'alertes reçues:', alerts.length);
    alerts.forEach((a, i) => console.log('  Alerte ' + (i+1) + ':', a.type, '-', a.detail));

    const alertTexts = alerts.map((a, i) => {
      let detailText = a.detail || '';
      return `Alerte ${i + 1}: ${a.type}. ${detailText}.`;
    });

    // FIX: Message singulier/pluriel correct - EXPLICITE
    let introText;
    if (alerts.length === 1) {
      introText = "Attention! Vous avez une seule alerte active.";
    } else if (alerts.length === 0) {
      introText = "Aucune alerte active.";
    } else {
      introText = `Attention! Vous avez ${alerts.length} alertes actives.`;
    }
    const fullText = introText + ' ' + alertTexts.join(' ');
    console.log('Texte TTS final:', fullText);

    const doSpeak = () => {
      TTSManager.stopAll();
      const utter = new SpeechSynthesisUtterance(fullText);
      utter.lang   = 'fr-FR';
      utter.rate   = 1.1;
      utter.pitch  = 1.0;
      utter.volume = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const frVoice = voices.find(v => v.lang === 'fr-FR')
                   || voices.find(v => v.lang.startsWith('fr'));
      if (frVoice) utter.voice = frVoice;
      TTSManager._utterance = utter;
      TTSManager._isSpeaking = true;
      utter.onend = () => { TTSManager._isSpeaking = false; TTSManager._utterance = null; };
      utter.onerror = () => { TTSManager._isSpeaking = false; TTSManager._utterance = null; };
      window.speechSynthesis.speak(utter);
    };

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      doSpeak();
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.onvoiceschanged = null;
        doSpeak();
      };
      setTimeout(doSpeak, 400);
    }
  }

  // ============================================
  // SYNCHRONISATION
  // ============================================
  async syncNow() {
    this.showSyncStatus('syncing');
    this.showToast('⏳ Synchronisation en cours...', 'success');

    if (this.isCloudConfigured()) {
      try {
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), 10000)
        );
        const cloudData = await Promise.race([this.readFromCloud(), timeoutPromise]);

        if (cloudData && cloudData.vehicles) {
          const cloudTs = cloudData._lastSaved || 0;
          const localTs = this.data._lastSaved || 0;
          if (localTs > cloudTs) {
            // BLOC ADDITIF — fusionner demandesTravaux avant le repush manuel
            const byId = new Map();
            (cloudData.demandesTravaux || []).forEach(d => byId.set(d.id, d));
            (this.data.demandesTravaux || []).forEach(d => {
              const existing = byId.get(d.id);
              const tExisting = existing ? (existing.dateTraitement ? new Date(existing.dateTraitement).getTime()
                                : (existing.dateDemande ? new Date(existing.dateDemande).getTime() : 0)) : -1;
              const tLocal = d.dateTraitement ? new Date(d.dateTraitement).getTime()
                            : (d.dateDemande ? new Date(d.dateDemande).getTime() : 0);
              if (!existing || tLocal > tExisting) byId.set(d.id, d);
            });
            this.data.demandesTravaux = Array.from(byId.values());
            // FIN BLOC ADDITIF
            await this.writeToCloud().catch(() => {});
            this.showSyncStatus('synced');
            this.showToast('✅ Données locales envoyées vers le cloud', 'success');
            return;
          }

          if (cloudTs > localTs) {
            const localUserVehicle = this.data.userVehicle;
            const localCurrentUser = this.data.currentUser;
            this.data = cloudData;
            this.data.userVehicle = localUserVehicle;
            this.data.currentUser = localCurrentUser;
            try { localStorage.setItem('parcAutoData_v3', JSON.stringify(this.data)); } catch(e) {}
            this.renderAll();
            const userInterface = document.getElementById('user-interface');
            if (userInterface && userInterface.style.display !== 'none') {
              this.renderUserVehicleDetail();
            }
          }

          this.showSyncStatus('synced');
          this.showToast('☁️ Synchronisation terminée', 'success');
          return;
        }
      } catch(e) {
        console.warn('Sync cloud échouée:', e.message);
        this.showSyncStatus('error');
        this.showToast('❌ Sync cloud échouée — données conservées localement', 'error');
        return;
      }
    }

    await this.saveData();
    this.renderAll();
    this.showSyncStatus('synced');
    this.showToast('✅ Données sauvegardées localement', 'success');
  }

  showSyncStatus(status) {
    const els = document.querySelectorAll('#sync-status .sync-status, .sync-mini');
    els.forEach(el => {
      if (el.classList.contains('sync-status')) {
        el.className = 'sync-status ' + status;
        if (status === 'synced') el.innerHTML = '🔄 Synchronisé';
        if (status === 'syncing') el.innerHTML = '⏳ Synchronisation...';
        if (status === 'error') el.innerHTML = '❌ Erreur';
      }
    });
  }

  // ============================================
  // IMPORT / EXPORT
  // ============================================
  exportData() {
    const dataStr = JSON.stringify(this.data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `parc-auto-drt-sfax-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    this.showToast('Données exportées avec succès', 'success');
  }

  importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.xlsx';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (file.name.endsWith('.xlsx')) {
        await this.importFromExcel(file);
      } else {
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const imported = JSON.parse(event.target.result);
            if (imported.vehicles && imported.repairs) {
              this.data = imported;
              await this.saveData();
              this.renderAll();
              this.showToast('Données JSON importées avec succès', 'success');
            } else {
              throw new Error('Format invalide');
            }
          } catch (err) {
            this.showToast('Erreur lors de l\'importation JSON', 'error');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }

  async importFromExcel(file) {
    try {
      if (!window.XLSX) {
        this.showToast('❌ Librairie Excel non chargée. Rafraîchissez la page.', 'error');
        return;
      }

      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array', cellDates: true });

      // BLOC ADDITIF — Fichier « Parc AUTO » (colonnes N° IMMAT / Marque / PCE / Nb Place / Division…)
      // Si le classeur n'a pas de feuille « Véhicules » mais contient ce format, on l'importe ici.
      if (!wb.Sheets['Véhicules'] && this._parcAutoFindSheet(wb)) {
        await this.importParcAutoFromWorkbook(wb);
        return;
      }
      // FIN BLOC ADDITIF

      // === FEUILLE VÉHICULES ===
      const wsVeh = wb.Sheets['Véhicules'];
      if (!wsVeh) throw new Error("Feuille 'Véhicules' introuvable");
      const rowsVeh = XLSX.utils.sheet_to_json(wsVeh, { header: 1, defval: '' });

      // Find header row (row index with 'Matricule')
      let headerIdx = -1;
      for (let i = 0; i < rowsVeh.length; i++) {
        if (String(rowsVeh[i][0]).includes('Matricule')) { headerIdx = i; break; }
      }
      if (headerIdx < 0) throw new Error("En-tête 'Matricule' introuvable");

      // Data starts 2 rows after header (skip hint row)
      const vehicles = [];
      // Détecter la présence de la colonne "Matricule Agent" dans les headers
      const _headerRow = rowsVeh[headerIdx] || [];
      const _hasAgentCol = _headerRow.some((h, idx) => idx > 0 && String(h || '').toLowerCase().includes('agent'));

      for (let i = headerIdx + 2; i < rowsVeh.length; i++) {
        const r = rowsVeh[i];
        const mat = String(r[0] || '').trim();
        if (!mat || mat.toLowerCase().includes('obligatoire')) continue;
        const fmtDate = (v) => {
          if (!v) return '';
          if (v instanceof Date) return v.toISOString().split('T')[0];
          return String(v).trim();
        };
        // Détecter si la colonne "Matricule Agent" est présente (col B)
        // En vérifiant le header: si r[1] header contient "Agent" → décalage de 1
        const hasAgentCol = _hasAgentCol;
        const o = hasAgentCol ? 1 : 0; // offset

        vehicles.push({
          id: 'v_' + Date.now() + '_' + i,
          matricule: mat,
          matriculeAgent: hasAgentCol ? String(r[1] || '').trim().toUpperCase() || null : null,
          modele: String(r[1 + o] || '').trim(),
          chauffeur: String(r[2 + o] || '').trim(),
          whatsappChauffeur: String(r[3 + o] || '').replace(/\D/g, '') || null,
          km: parseInt(r[4 + o]) || 0,
          prochaineVidange: parseInt(r[5 + o]) || 0,
          prochaineChaine: parseInt(r[6 + o]) || 0,
          prochaineVisite: fmtDate(r[7 + o]),
          dateChangementBatterie: fmtDate(r[8 + o]),
          indiceBatterie: String(r[9 + o] || '').trim(),
          dateChangementPneus: fmtDate(r[10 + o]),
          statut: String(r[11 + o] || 'actif').trim().toLowerCase() || 'actif'
        });
      }

      if (vehicles.length === 0) throw new Error('Aucun véhicule trouvé dans le fichier');

      // === FEUILLE RÉPARATIONS (optionnelle) ===
      const repairs = [...(this.data.repairs || [])];
      const wsRep = wb.Sheets['Réparations'];
      if (wsRep) {
        const rowsRep = XLSX.utils.sheet_to_json(wsRep, { header: 1, defval: '' });
        // Find header (row with 'Matricule')
        let repHeaderIdx = -1;
        for (let i = 0; i < rowsRep.length; i++) {
          if (String(rowsRep[i][0]).includes('Matricule')) { repHeaderIdx = i; break; }
        }
        if (repHeaderIdx >= 0) {
          const fmtDate = (v) => {
            if (!v) return '';
            if (v instanceof Date) return v.toISOString().split('T')[0];
            return String(v).trim();
          };
          for (let i = repHeaderIdx + 2; i < rowsRep.length; i++) {
            const r = rowsRep[i];
            const mat = String(r[0] || '').trim();
            if (!mat || mat.toLowerCase().includes('ex:')) continue;
            const repDate = fmtDate(r[3]);
            // Avoid duplicates: same matricule + type + date
            const isDup = repairs.some(ex => ex.matricule === mat && ex.date === repDate && ex.type === String(r[1]||'').trim());
            if (isDup) continue;
            repairs.push({
              id: 'rep_' + Date.now() + '_' + i,
              matricule: mat,
              type: String(r[1] || 'Réparation').trim(),
              designation: String(r[2] || '').trim(),
              date: repDate,
              km: parseInt(r[4]) || 0,
              montant: parseFloat(String(r[5]).replace(',', '.')) || 0,
              chauffeur: (vehicles.find(v => v.matricule === mat) || {}).chauffeur || ''
            });
          }
        }
      }

      // Merge with existing vehicles (keep existing, add new)
      const existingMats = new Set((this.data.vehicles || []).map(v => v.matricule));
      const newVehicles = [...(this.data.vehicles || [])];
      let added = 0, updated = 0;
      vehicles.forEach(v => {
        if (existingMats.has(v.matricule)) {
          const idx = newVehicles.findIndex(ex => ex.matricule === v.matricule);
          if (idx >= 0) { newVehicles[idx] = { ...newVehicles[idx], ...v, id: newVehicles[idx].id }; updated++; }
        } else {
          newVehicles.push(v); added++;
        }
      });

      this.data.vehicles = newVehicles;
      this.data.repairs = repairs;
      await this.saveData();
      this.renderAll();
      const repCount = wsRep ? repairs.filter(r => !this.data.repairs.includes(r)).length : 0;
      this.showToast(`✅ ${added} véhicule(s) ajouté(s), ${updated} mis à jour, ${repairs.length} réparation(s) importée(s)`, 'success');
    } catch (err) {
      console.error('Excel import error:', err);
      this.showToast('❌ Erreur import Excel : ' + err.message, 'error');
    }
  }

  // BLOC ADDITIF — Import du fichier « Parc AUTO » (toutes les données véhicule)
  // Colonnes lues (par nom d'en-tête) : N°, N° IMMAT, Marque, Energie, GENRE, Mise en SC, PCE (CV),
  // Nb Place, Division, subdivision, Central/CSC/ROC/Unité, Prénom, Nom, Lieu de Parcage.
  // Fusion par matricule : les champs existants (km, vidange, chauffeur, WhatsApp…) ne sont JAMAIS écrasés ;
  // les nouveaux champs sont ajoutés : marque, cv, places, genre, energieParc, dateCirculation,
  // division, subdivision, entite, utilisateur, lieuParcage, ordreParc.
  _parcAutoNorm(h) {
    return String(h == null ? '' : h).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  _parcAutoFindSheet(wb) {
    const names = ['Feuil1'].concat((wb.SheetNames || []).filter(n => n !== 'Feuil1'));
    for (const name of names) {
      const ws = wb.Sheets[name];
      if (!ws) continue;
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });
      for (let i = 0; i < Math.min(rows.length, 15); i++) {
        const cells = (rows[i] || []).map(c => this._parcAutoNorm(c));
        const iMat = cells.findIndex(c => c === 'n immat' || c === 'immat' || c === 'n immatriculation');
        if (iMat >= 0 && cells.includes('marque')) return { name, rows, headerIdx: i, cells };
      }
    }
    return null;
  }
  _parcAutoMatricule(v) {
    if (v == null || v === '') return '';
    if (typeof v === 'number') return '17-' + String(Math.round(v));
    const t = String(v).trim().toUpperCase().replace(/\s+/g, '');
    if (/^\d{5,7}$/.test(t)) return '17-' + t;
    return t;
  }
  _parcAutoDate(v) {
    if (!v) return '';
    if (v instanceof Date && !isNaN(v)) {
      const d = new Date(v.getTime() + 12 * 3600 * 1000); // +12 h : évite le décalage de fuseau
      return d.toISOString().split('T')[0];
    }
    const t = String(v).trim();
    const m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/.exec(t);
    if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    return /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0, 10) : '';
  }
  async importParcAutoFromWorkbook(wb) {
    const found = this._parcAutoFindSheet(wb);
    if (!found) throw new Error("Format « Parc AUTO » non reconnu (colonnes N° IMMAT / Marque introuvables)");
    // (re)lecture avec dates réelles
    const ws = wb.Sheets[found.name];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });
    const H = found.cells;
    const col = (...names) => { for (const n of names) { const i = H.indexOf(n); if (i >= 0) return i; } return -1; };
    const c = {
      ordre: col('n'), mat: col('n immat', 'immat', 'n immatriculation'), marque: col('marque'),
      energie: col('energie'), genre: col('genre'), mec: col('mise en sc', 'mec', 'mise en circulation'),
      cv: col('pce', 'cv'), places: col('nb place', 'nb places', 'places'),
      division: col('division'), subdivision: col('subdivision'),
      entite: H.findIndex(x => x.startsWith('central')),
      prenom: col('prenom'), nom: col('nom'), parcage: col('lieu de parcage')
    };
    const txt = (r, i) => (i >= 0 && r[i] != null) ? String(r[i]).replace(/\s+/g, ' ').trim() : '';
    const num = (r, i) => { if (i < 0) return null; const n = parseInt(String(r[i]).replace(/[^\d]/g, ''), 10); return isNaN(n) ? null : n; };

    // 1) Lecture + fusion des doublons éventuels (on garde les valeurs non vides)
    const byMat = new Map();
    for (let i = found.headerIdx + 1; i < rows.length; i++) {
      const r = rows[i] || [];
      const mat = this._parcAutoMatricule(r[c.mat]);
      if (!mat || !/^\d{2}-\d{4,7}$/.test(mat)) continue;
      const energieRaw = txt(r, c.energie);
      const rec = {
        matricule: mat,
        ordreParc: num(r, c.ordre),
        marque: txt(r, c.marque),
        energieParc: energieRaw,
        genre: txt(r, c.genre),
        dateCirculation: this._parcAutoDate(c.mec >= 0 ? r[c.mec] : ''),
        cv: num(r, c.cv),
        places: num(r, c.places),
        division: txt(r, c.division),
        subdivision: txt(r, c.subdivision),
        entite: txt(r, c.entite),
        utilisateur: (txt(r, c.prenom) + ' ' + txt(r, c.nom)).trim(),
        lieuParcage: txt(r, c.parcage)
      };
      const prev = byMat.get(mat);
      if (!prev) byMat.set(mat, rec);
      else Object.keys(rec).forEach(k => { if (prev[k] == null || prev[k] === '') prev[k] = rec[k]; });
    }
    if (byMat.size === 0) throw new Error('Aucun véhicule trouvé dans le fichier Parc AUTO');

    // 2) Fusion avec les véhicules existants (jamais d'écrasement des données de suivi)
    const normMat = (m) => String(m || '').trim().toUpperCase().replace(/[\s\-]/g, '');
    const existing = this.data.vehicles || [];
    const idxByMat = new Map(existing.map((v, i) => [normMat(v.matricule), i]));
    const energieForm = (e) => /super|essence|sans plomb/i.test(e) ? 'Essence' : (/gasoil|diesel/i.test(e) ? 'Diesel' : '');
    let added = 0, updated = 0;
    byMat.forEach((rec) => {
      const patch = {
        marque: rec.marque || null, cv: rec.cv, places: rec.places, genre: rec.genre || null,
        energieParc: rec.energieParc || null, division: rec.division || null,
        subdivision: rec.subdivision || null, entite: rec.entite || null,
        utilisateur: rec.utilisateur || null, lieuParcage: rec.lieuParcage || null,
        ordreParc: rec.ordreParc, mecParc: rec.dateCirculation || null
      };
      const k = normMat(rec.matricule);
      if (idxByMat.has(k)) {
        const i = idxByMat.get(k);
        const v = existing[i];
        existing[i] = { ...v, ...patch };
        // champs « carte grise » : on ne remplit que s'ils sont vides dans l'application
        if (!existing[i].dateCirculation && rec.dateCirculation) existing[i].dateCirculation = rec.dateCirculation;
        if (!existing[i].energie && energieForm(rec.energieParc)) existing[i].energie = energieForm(rec.energieParc);
        if (!existing[i].genre && rec.genre) existing[i].genre = rec.genre;
        updated++;
      } else {
        existing.push({
          id: 'v_' + Date.now() + '_' + added + '_' + rec.matricule,
          matricule: rec.matricule, matriculeAgent: null,
          modele: rec.marque || '', chauffeur: rec.utilisateur || '', whatsappChauffeur: null,
          km: 0, prochaineVidange: null, prochaineChaine: null, prochaineVisite: null,
          dateChangementBatterie: null, indiceBatterie: null, dateChangementPneus: null,
          dateCirculation: rec.dateCirculation || null, energie: energieForm(rec.energieParc) || null,
          statut: 'actif', ...patch
        });
        added++;
      }
    });
    this.data.vehicles = existing;
    await this.saveData();
    this.renderAll();
    const notInFile = existing.filter(v => !byMat.has(this._parcAutoMatricule(v.matricule)) &&
      !Array.from(byMat.keys()).some(m => normMat(m) === normMat(v.matricule))).length;
    this.showToast(`✅ Parc AUTO : ${added} véhicule(s) ajouté(s), ${updated} mis à jour` +
      (notInFile ? ` — ${notInFile} véhicule(s) de l'application absent(s) du fichier (conservés)` : ''), 'success');
  }
  // FIN BLOC ADDITIF — Import Parc AUTO

  // ============================================
  // EXPORT EXCEL (remplace l'export JSON dans l'UI)
  // ============================================
  exportExcel() {
    if (!window.XLSX) {
      this.showToast('❌ Librairie Excel non chargée. Rafraîchissez la page.', 'error');
      return;
    }

    const wb = XLSX.utils.book_new();

    // === Feuille Véhicules (mêmes colonnes que l'import Excel) ===
    const vehHeaders = ['Matricule', 'Matricule Agent', 'Modèle', 'Chauffeur', 'WhatsApp Chauffeur', 'KM', 'Prochaine Vidange', 'Prochaine Chaîne', 'Prochaine Visite', 'Date Changement Batterie', 'Indice Batterie', 'Date Changement Pneus', 'Statut'];
    const vehHint = ['(obligatoire)', '', '', '', '', '', '', '', '', '', '', '', ''];
    const vehRows = (this.data.vehicles || []).map(v => [
      v.matricule || '',
      v.matriculeAgent || '',
      v.modele || '',
      v.chauffeur || '',
      v.whatsappChauffeur || '',
      v.km || 0,
      v.prochaineVidange || '',
      v.prochaineChaine || '',
      v.prochaineVisite || '',
      v.dateChangementBatterie || '',
      v.indiceBatterie || '',
      v.dateChangementPneus || '',
      v.statut || 'actif'
    ]);
    const wsVeh = XLSX.utils.aoa_to_sheet([vehHeaders, vehHint, ...vehRows]);
    XLSX.utils.book_append_sheet(wb, wsVeh, 'Véhicules');

    // === Feuille Réparations (mêmes colonnes que l'import Excel) ===
    const repHeaders = ['Matricule', 'Type', 'Désignation', 'Date', 'KM', 'Montant'];
    const repHint = ['(ex: 17-123456)', '', '', '', '', ''];
    const repRows = (this.data.repairs || []).map(r => [
      r.matricule || '',
      r.type || '',
      r.designation || '',
      r.date || '',
      r.km || 0,
      r.montant || 0
    ]);
    const wsRep = XLSX.utils.aoa_to_sheet([repHeaders, repHint, ...repRows]);
    XLSX.utils.book_append_sheet(wb, wsRep, 'Réparations');

    XLSX.writeFile(wb, `parc-auto-drt-sfax-export-${new Date().toISOString().split('T')[0]}.xlsx`);
    this.showToast('✅ Export Excel effectué avec succès', 'success');
  }

  // ============================================
  // VÉRIFICATION DES DOUBLONS VÉHICULES
  // ============================================
  checkDoublons() {
    const vehicles = this.data.vehicles || [];
    const groups = [];

    // 1) Matricules strictement identiques
    const byMatricule = {};
    vehicles.forEach(v => {
      const m = (v.matricule || '').trim();
      if (!m) return;
      (byMatricule[m] = byMatricule[m] || []).push(v);
    });
    Object.values(byMatricule).forEach(g => {
      if (g.length > 1) groups.push({ reason: 'Matricule identique', vehicles: g });
    });

    // 2) Doublons probables : même KM + même WhatsApp chauffeur (saisie en double, matricule différent)
    const byKmWhatsapp = {};
    vehicles.forEach(v => {
      if (!v.whatsappChauffeur || !v.km) return;
      const key = v.km + '|' + v.whatsappChauffeur;
      (byKmWhatsapp[key] = byKmWhatsapp[key] || []).push(v);
    });
    Object.values(byKmWhatsapp).forEach(g => {
      if (g.length > 1) {
        const mats = new Set(g.map(v => v.matricule));
        if (mats.size > 1) groups.push({ reason: 'Même KM + même WhatsApp chauffeur (matricules différents)', vehicles: g });
      }
    });

    this.showDoublonsReport(groups);
  }

  showDoublonsReport(groups) {
    const existing = document.getElementById('doublons-report-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'doublons-report-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;padding:20px;';

    let bodyHtml;
    if (groups.length === 0) {
      bodyHtml = '<p style="font-size:14px;color:#16a34a;font-weight:600;">✅ Aucun doublon détecté parmi les véhicules.</p>';
    } else {
      bodyHtml = groups.map(g => `
        <div style="margin-bottom:16px;padding:12px;border:1px solid #fca5a5;background:#fef2f2;border-radius:10px;">
          <div style="font-size:12px;font-weight:700;color:#b91c1c;margin-bottom:8px;">⚠️ ${g.reason}</div>
          ${g.vehicles.map(v => `
            <div style="font-size:13px;color:#334155;padding:4px 0;border-top:1px solid #fecaca;">
              <strong>${v.matricule || '—'}</strong> — ${v.modele || '—'} — ${v.chauffeur || '—'} — ${v.km || 0} km
            </div>
          `).join('')}
        </div>
      `).join('');
    }

    overlay.innerHTML = `
      <div style="background:#fff;border-radius:16px;padding:24px;max-width:520px;width:100%;max-height:80vh;overflow-y:auto;box-shadow:0 24px 64px rgba(0,0,0,0.25);">
        <div style="font-size:17px;font-weight:700;color:#1e293b;margin-bottom:14px;">🔍 Vérification des doublons</div>
        ${bodyHtml}
        <button id="doublons-report-close" style="margin-top:8px;width:100%;padding:12px;border:none;border-radius:10px;background:#1E3A5F;color:#fff;font-size:14px;font-weight:700;cursor:pointer;">Fermer</button>
      </div>`;
    document.body.appendChild(overlay);
    document.getElementById('doublons-report-close').addEventListener('click', () => overlay.remove());
  }

  // ============================================
  // UTILITAIRES
  // ============================================
  showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span>${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️'}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // ============================================
  // SYSTÈME DE LOGS D'ACTIVITÉ CHAUFFEURS
  // ============================================

  /**
   * Enregistre une action utilisateur dans les logs
   * @param {string} matricule - Matricule du véhicule
   * @param {string} action - Type d'action: 'consultation', 'modification_km', 'modification_visite', 'login'
   * @param {Object} details - Détails supplémentaires
   */
  logActivity(matricule, action, details = {}) {
    if (!this.data.activityLogs) this.data.activityLogs = [];

    const logEntry = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      date: new Date().toISOString(),
      matricule: matricule,
      action: action,
      chauffeur: details.chauffeur || (this.data.vehicles.find(v => v.matricule === matricule)?.chauffeur) || 'Inconnu',
      matriculeAgent: details.matriculeAgent || (this.data.vehicles.find(v => v.matricule === matricule)?.matriculeAgent) || null,
      details: details,
      deviceInfo: {
        userAgent: navigator.userAgent,
        platform: navigator.platform
      }
    };

    this.data.activityLogs.unshift(logEntry);

    // Garder seulement les 500 derniers logs pour ne pas surcharger
    if (this.data.activityLogs.length > 500) {
      this.data.activityLogs = this.data.activityLogs.slice(0, 500);
    }

    // Sauvegarder immédiatement
    this.saveData();
    console.log('📝 Log activité:', action, '-', matricule);
  }

  /**
   * Vérifie si un chauffeur a consulté son véhicule récemment
   * @param {string} matricule 
   * @param {number} hoursAgo - Nombre d'heures à vérifier (défaut: 24)
   */
  hasDriverConsultedRecently(matricule, hoursAgo = 24) {
    if (!this.data.activityLogs) return false;
    const cutoff = Date.now() - (hoursAgo * 60 * 60 * 1000);
    return this.data.activityLogs.some(log => 
      log.matricule === matricule && 
      log.action === 'consultation' && 
      log.timestamp > cutoff
    );
  }

  /**
   * Récupère les logs pour l'interface admin
   * @param {Object} filters - Filtres optionnels
   */
  getActivityLogs(filters = {}) {
    if (!this.data.activityLogs) return [];
    let logs = [...this.data.activityLogs];

    if (filters.matricule) {
      logs = logs.filter(l => l.matricule === filters.matricule);
    }
    if (filters.action) {
      logs = logs.filter(l => l.action === filters.action);
    }
    if (filters.chauffeur) {
      logs = logs.filter(l => l.chauffeur?.toLowerCase().includes(filters.chauffeur.toLowerCase()));
    }
    if (filters.dateFrom) {
      const from = new Date(filters.dateFrom).getTime();
      logs = logs.filter(l => l.timestamp >= from);
    }
    if (filters.dateTo) {
      const to = new Date(filters.dateTo).getTime() + 86400000;
      logs = logs.filter(l => l.timestamp <= to);
    }

    return logs;
  }

  /**
   * Vérifie les chauffeurs qui n'ont pas consulté leur véhicule
   * malgré des alertes actives, et envoie notification au chef
   */
  async checkInactiveDriversWithAlerts() {
    const alerts = this.getAlerts();
    const urgentAlerts = alerts.filter(a => a.priority === 'urgent');

    const notificationsSent = [];

    for (const alert of urgentAlerts) {
      const matricule = alert.vehicle.matricule;
      const hasConsulted = this.hasDriverConsultedRecently(matricule, 48); // 48h

      if (!hasConsulted) {
        // Le chauffeur n'a pas consulté son véhicule depuis 48h malgré alerte urgente
        const vehicle = alert.vehicle;
        const today = new Date();

        // Vérifier si on a déjà notifié aujourd'hui (éviter spam)
        const todayStr = today.toISOString().split('T')[0];
        const dedupeKey = `chef_notif_${matricule}_${todayStr}`;
        if (localStorage.getItem(dedupeKey)) continue;

        // Envoyer WhatsApp au chef
        const msg = `🚨 *ALERTE CHAUFFEUR INACTIF — DRT SFAX*

📌 Véhicule : *${vehicle.matricule}*
🚙 Modèle : ${vehicle.modele}
👤 Chauffeur : ${vehicle.chauffeur || 'N/A'}
📱 WhatsApp : ${vehicle.whatsappChauffeur || 'Non enregistré'}

⚠️ *ALERTE URGENTE :* ${alert.type}
${alert.detail}

❌ *Le chauffeur n'a pas consulté son véhicule depuis 48h.*
🔴 *Aucune action n'a été prise.*

📅 Date : ${today.toLocaleDateString('fr-FR')}

_Parc Auto DRT Sfax — Tunisie Telecom_`;

        const waUrl = `https://wa.me/21698230530?text=${encodeURIComponent(msg)}`;

        // Notification cliquable
        if (Notification.permission === 'granted') {
          try {
            const notif = new Notification(`🚨 Chauffeur inactif — ${vehicle.matricule}`, {
              body: `${vehicle.chauffeur} n'a pas consulté son véhicule malgré alerte ${alert.type}`,
              icon: 'icon-192.png',
              tag: `inactive-${matricule}`,
              requireInteraction: true,
              data: { waUrl }
            });
            notif.onclick = function() {
              window.open(waUrl, '_blank');
              localStorage.setItem(dedupeKey, '1');
              notif.close();
            };
          } catch(e) {
            console.warn('Notification failed:', e);
          }
        }

        localStorage.setItem(dedupeKey, '1');
        notificationsSent.push({ matricule, chauffeur: vehicle.chauffeur, alert: alert.type });
      }
    }

    if (notificationsSent.length > 0) {
      console.log('Notifications chef envoyées:', notificationsSent);
    }
    return notificationsSent;
  }

  /**
   * Rendu du tableau des logs d'activité (interface admin)
   */
  renderActivityLogsTable() {
    const tbody = document.getElementById('activity-logs-table-body');
    if (!tbody) return;

    const filters = {
      matricule: document.getElementById('log-filter-matricule')?.value || '',
      action: document.getElementById('log-filter-action')?.value || '',
      chauffeur: document.getElementById('log-filter-chauffeur')?.value || '',
      dateFrom: document.getElementById('log-filter-date-from')?.value || '',
      dateTo: document.getElementById('log-filter-date-to')?.value || ''
    };

    let logs = this.getActivityLogs(filters);

    // Pagination simple (50 par page)
    const pageSize = 50;
    const currentPage = parseInt(document.getElementById('logs-current-page')?.dataset?.page || '1');
    const totalPages = Math.ceil(logs.length / pageSize) || 1;
    const start = (currentPage - 1) * pageSize;
    const pageLogs = logs.slice(start, start + pageSize);

    if (pageLogs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--secondary);"><div style="font-size:40px;margin-bottom:8px;">📋</div><strong>Aucun log</strong><br><span style="font-size:13px;">Aucune activité enregistrée pour ces critères</span></td></tr>`;
      return;
    }

    const actionLabels = {
      'consultation': { label: '👁️ Consultation', color: '#3b82f6' },
      'modification_km': { label: '✏️ Modif. KM', color: '#10b981' },
      'modification_visite': { label: '📋 Modif. Visite', color: '#f59e0b' },
      'login': { label: '🔐 Connexion', color: '#8b5cf6' }
    };

    tbody.innerHTML = pageLogs.map(log => {
      const actionInfo = actionLabels[log.action] || { label: log.action, color: '#64748b' };
      const date = new Date(log.timestamp);
      const dateStr = date.toLocaleDateString('fr-FR');
      const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

      let detailsHtml = '';
      if (log.details) {
        if (log.details.oldValue !== undefined && log.details.newValue !== undefined) {
          detailsHtml = `<span style="color:#64748b;font-size:12px;">${log.details.oldValue} → <strong style="color:#10b981;">${log.details.newValue}</strong></span>`;
        } else if (log.details.note) {
          detailsHtml = `<span style="color:#64748b;font-size:12px;">${log.details.note}</span>`;
        }
      }

      return `
        <tr>
          <td><strong>${dateStr}</strong><br><span style="font-size:11px;color:#94a3b8;">${timeStr}</span></td>
          <td><span style="display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;background:${actionInfo.color}15;color:${actionInfo.color};">${actionInfo.label}</span></td>
          <td><strong>${log.matricule}</strong></td>
          <td>${log.chauffeur || '-'}</td>
          <td>${log.matriculeAgent || '-'}</td>
          <td>${detailsHtml || '-'}</td>
        </tr>
      `;
    }).join('');

    // Mise à jour pagination
    const pageInfo = document.getElementById('logs-page-info');
    if (pageInfo) pageInfo.textContent = `Page ${currentPage} / ${totalPages} (${logs.length} logs)`;
  }

  /**
   * Rendu du résumé d'activité pour le dashboard admin
   */
  renderActivitySummary() {
    const container = document.getElementById('activity-summary');
    if (!container) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTs = today.getTime();
    const weekAgo = todayTs - (7 * 24 * 60 * 60 * 1000);

    const logs = this.data.activityLogs || [];

    // Stats du jour
    const todayLogs = logs.filter(l => l.timestamp >= todayTs);
    const todayConsultations = todayLogs.filter(l => l.action === 'consultation').length;
    const todayModifications = todayLogs.filter(l => l.action === 'modification_km' || l.action === 'modification_visite').length;

    // Stats de la semaine
    const weekLogs = logs.filter(l => l.timestamp >= weekAgo);
    const weekConsultations = weekLogs.filter(l => l.action === 'consultation').length;

    // Véhicules avec alerte non consultés aujourd'hui
    const alerts = this.getAlerts().filter(a => a.priority === 'urgent');
    let nonConsultedCount = 0;
    const nonConsultedList = [];

    for (const alert of alerts) {
      if (!this.hasDriverConsultedRecently(alert.vehicle.matricule, 24)) {
        nonConsultedCount++;
        nonConsultedList.push(alert.vehicle);
      }
    }

    container.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:20px;">
        <div style="background:linear-gradient(135deg,#3b82f6,#2563eb);color:#fff;border-radius:12px;padding:16px;">
          <div style="font-size:28px;font-weight:700;">${todayConsultations}</div>
          <div style="font-size:12px;opacity:.9;">Consultations aujourd'hui</div>
        </div>
        <div style="background:linear-gradient(135deg,#10b981,#059669);color:#fff;border-radius:12px;padding:16px;">
          <div style="font-size:28px;font-weight:700;">${todayModifications}</div>
          <div style="font-size:12px;opacity:.9;">Modifications aujourd'hui</div>
        </div>
        <div style="background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border-radius:12px;padding:16px;">
          <div style="font-size:28px;font-weight:700;">${weekConsultations}</div>
          <div style="font-size:12px;opacity:.9;">Consultations cette semaine</div>
        </div>
        <div style="background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff;border-radius:12px;padding:16px;${nonConsultedCount === 0 ? 'opacity:.7;' : ''}">
          <div style="font-size:28px;font-weight:700;">${nonConsultedCount}</div>
          <div style="font-size:12px;opacity:.9;">Alertes non consultées (24h)</div>
        </div>
      </div>

      ${nonConsultedCount > 0 ? `
      <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;margin-bottom:20px;">
        <div style="font-weight:700;color:#991b1b;margin-bottom:10px;font-size:14px;">🚨 Chauffeurs n'ayant pas consulté leur véhicule (alerte urgente)</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${nonConsultedList.map(v => `
            <span style="display:inline-flex;align-items:center;gap:6px;background:#fee2e2;color:#991b1b;padding:6px 12px;border-radius:20px;font-size:12px;font-weight:600;">
              🚗 ${v.matricule} — ${v.chauffeur || 'N/A'}
            </span>
          `).join('')}
        </div>
      </div>
      ` : ''}
    `;
  }
}

// ============================================
// DICTÉE VOCALE INTELLIGENTE — Adaptative par chauffeur
// ============================================
let voiceRecognition = null;
let isListening = false;

// Dictionnaire de prononciations connues (persisté dans localStorage)
function getVoiceCorrections() {
  try {
    return JSON.parse(localStorage.getItem('voiceCorrections') || '{}');
  } catch(e) { return {}; }
}

function saveVoiceCorrection(rawTranscript, correctedMatricule) {
  const corrections = getVoiceCorrections();
  const key = rawTranscript.toLowerCase().trim().replace(/\s+/g, ' ');
  corrections[key] = correctedMatricule;
  // Garder max 50 corrections
  const keys = Object.keys(corrections);
  if (keys.length > 50) {
    delete corrections[keys[0]];
  }
  localStorage.setItem('voiceCorrections', JSON.stringify(corrections));
  console.log('📝 Correction vocale enregistrée:', key, '→', correctedMatricule);
}

function findVoiceCorrection(transcript) {
  const corrections = getVoiceCorrections();
  const key = transcript.toLowerCase().trim().replace(/\s+/g, ' ');
  // Recherche exacte d'abord
  if (corrections[key]) return corrections[key];
  // Recherche floue: similarité des mots
  const words = key.split(' ');
  for (const [savedKey, savedMat] of Object.entries(corrections)) {
    const savedWords = savedKey.split(' ');
    let matchCount = 0;
    for (const w of words) {
      if (savedWords.includes(w)) matchCount++;
    }
    if (matchCount >= Math.max(2, words.length * 0.6)) {
      return savedMat;
    }
  }
  return null;
}

// Convertisseur numérique multi-modes
function numbersToDigits(text, mode = 'mixed') {
  let result = text.toUpperCase();

  // Mode 1: Nombres composés (trente-quatre → 34)
  const compoundNumbers = {
    'VINGTETUN': '21', 'VINGTETDEUX': '22', 'VINGTETTROIS': '23',
    'VINGTETQUATRE': '24', 'VINGTETCINQ': '25', 'VINGTETSIX': '26',
    'VINGTETSEPT': '27', 'VINGTETHUIT': '28', 'VINGTETNEUF': '29',
    'TRENTEETUN': '31', 'TRENTEETDEUX': '32', 'TRENTEETTROIS': '33',
    'TRENTEETQUATRE': '34', 'TRENTEETCINQ': '35', 'TRENTEETSIX': '36',
    'TRENTEETSEPT': '37', 'TRENTEETHUIT': '38', 'TRENTEETNEUF': '39',
    'QUARANTEETUN': '41', 'QUARANTEETDEUX': '42', 'QUARANTEETTROIS': '43',
    'QUARANTEETQUATRE': '44', 'QUARANTEETCINQ': '45', 'QUARANTEETSIX': '46',
    'QUARANTEETSEPT': '47', 'QUARANTEETHUIT': '48', 'QUARANTEETNEUF': '49',
    'CINQUANTEETUN': '51', 'CINQUANTEETDEUX': '52', 'CINQUANTEETTROIS': '53',
    'CINQUANTEETQUATRE': '54', 'CINQUANTEETCINQ': '55', 'CINQUANTEETSIX': '56',
    'CINQUANTEETSEPT': '57', 'CINQUANTEETHUIT': '58', 'CINQUANTEETNEUF': '59',
    'SOIXANTEETONZE': '71', 'SOIXANTEETDOUZE': '72', 'SOIXANTEETTREIZE': '73',
    'SOIXANTEQUATORZE': '74', 'SOIXANTEQUINZE': '75', 'SOIXANTESEIZE': '76',
    'SOIXANTEDIXSEPT': '77', 'SOIXANTEDIXHUIT': '78', 'SOIXANTEDIXNEUF': '79',
    'QUATREVINGTUN': '81', 'QUATREVINGTDEUX': '82', 'QUATREVINGTTROIS': '83',
    'QUATREVINGTQUATRE': '84', 'QUATREVINGTCINQ': '85', 'QUATREVINGTSIX': '86',
    'QUATREVINGTSEPT': '87', 'QUATREVINGTHUIT': '88', 'QUATREVINGTNEUF': '89',
    'QUATREVINGTDIX': '90', 'QUATREVINGTONZE': '91', 'QUATREVINGTDOUZE': '92',
    'QUATREVINGTTREIZE': '93', 'QUATREVINGTQUATORZE': '94', 'QUATREVINGTQUINZE': '95',
    'QUATREVINGTSEIZE': '96', 'QUATREVINGTDIXSEPT': '97', 'QUATREVINGTDIXHUIT': '98',
    'QUATREVINGTDIXNEUF': '99'
  };

  for (const [word, num] of Object.entries(compoundNumbers)) {
    result = result.replace(new RegExp(word, 'gi'), num);
  }

  // Mode 2: Dizaines isolées
  const tens = {
    'VINGT': '20', 'TRENTE': '30', 'QUARANTE': '40', 'CINQUANTE': '50',
    'SOIXANTE': '60', 'SOIXANTEDIX': '70', 'QUATREVINGT': '80', 'QUATREVINGTDIX': '90',
    'CENT': '100'
  };
  for (const [word, num] of Object.entries(tens)) {
    result = result.replace(new RegExp('\\b' + word + '\\b', 'gi'), num);
  }

  // Mode 3: Unités isolées
  const units = {
    'UN': '1', 'DEUX': '2', 'TROIS': '3', 'QUATRE': '4', 'CINQ': '5',
    'SIX': '6', 'SEPT': '7', 'HUIT': '8', 'NEUF': '9', 'DIX': '10',
    'ONZE': '11', 'DOUZE': '12', 'TREIZE': '13', 'QUATORZE': '14', 'QUINZE': '15',
    'SEIZE': '16', 'DIXSEPT': '17', 'DIXHUIT': '18', 'DIXNEUF': '19',
    'ZERO': '0', 'ZÉRO': '0'
  };
  for (const [word, num] of Object.entries(units)) {
    result = result.replace(new RegExp('\\b' + word + '\\b', 'gi'), num);
  }

  // Mode 4: Lettres O → 0 (zéro)
  result = result.replace(/\bO\b/g, '0');

  // Mode 5: Anglais (pour chauffeurs qui parlent anglais)
  const english = {
    'ONE': '1', 'TWO': '2', 'THREE': '3', 'FOUR': '4', 'FIVE': '5',
    'SIX': '6', 'SEVEN': '7', 'EIGHT': '8', 'NINE': '9', 'TEN': '10',
    'ELEVEN': '11', 'TWELVE': '12', 'THIRTEEN': '13', 'FOURTEEN': '14',
    'FIFTEEN': '15', 'SIXTEEN': '16', 'SEVENTEEN': '17', 'EIGHTEEN': '18',
    'NINETEEN': '19', 'TWENTY': '20', 'THIRTY': '30', 'FORTY': '40',
    'FIFTY': '50', 'SIXTY': '60', 'SEVENTY': '70', 'EIGHTY': '80', 'NINETY': '90',
    'ZERO': '0', 'OH': '0'
  };
  for (const [word, num] of Object.entries(english)) {
    result = result.replace(new RegExp('\\b' + word + '\\b', 'gi'), num);
  }

  // Mode 6: Arabe (translittération commune)
  const arabic = {
    'WAHED': '1', 'WAHID': '1', 'ITHNEN': '2', 'ETHNEN': '2', 'THALATHA': '3',
    'TALATA': '3', 'ARBA': '4', 'ARBAA': '4', 'KHAMSA': '5', 'SETTA': '6',
    'SABAA': '7', 'SEBAA': '7', 'THAMANIA': '8', 'TAMANIA': '8', 'TISA': '9',
    'TESAA': '9', 'ASARA': '10', 'SIFR': '0'
  };
  for (const [word, num] of Object.entries(arabic)) {
    result = result.replace(new RegExp('\\b' + word + '\\b', 'gi'), num);
  }

  return result;
}

// Extraction intelligente du matricule depuis le transcript brut
function extractMatriculeFromSpeech(transcript) {
  console.log('🎤 Raw transcript:', transcript);

  // Étape 1: Vérifier les corrections personnalisées
  const correction = findVoiceCorrection(transcript);
  if (correction) {
    console.log('✅ Correction personnalisée trouvée:', correction);
    return { result: correction, method: 'correction', raw: transcript };
  }

  // Étape 2: Nettoyage de base
  let cleaned = transcript.toUpperCase()
    .replace(/[,.;:!?]/g, ' ')      // ponctuation → espace
    .replace(/\s+/g, ' ')           // espaces multiples → simple
    .trim();

  // Étape 3: Conversion numérique
  cleaned = numbersToDigits(cleaned);
  console.log('🎤 Après conversion numérique:', cleaned);

  // Étape 4: Extraction des chiffres et tirets
  // Garder uniquement chiffres, lettres (A-Z), tirets
  let digitsOnly = cleaned.replace(/[^0-9A-Z\-]/g, '');
  console.log('🎤 Chiffres extraits:', digitsOnly);

  // Étape 5: Formatage matricule tunisien
  // Patterns valides: 17-345137, 17345137, 17 345 137, etc.
  let matricule = digitsOnly;

  // Si pas de tiret mais 7-8 chiffres, insérer tiret après les 2 premiers
  if (!matricule.includes('-') && /^\d{7,8}$/.test(matricule)) {
    matricule = matricule.slice(0, 2) + '-' + matricule.slice(2);
  }

  // Si format avec espaces: 17 345 137 → 17-345137
  matricule = matricule.replace(/\s/g, '');

  // Vérifier si c'est un matricule valide (format tunisien)
  const isValid = /^\d{2}-\d{6}$/.test(matricule) || /^\d{2}-\d{5}$/.test(matricule);

  return { 
    result: matricule, 
    method: isValid ? 'auto' : 'partial',
    raw: transcript,
    isValid: isValid
  };
}

function startVoiceInput(targetId, buttonId) {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    alert("❌ La reconnaissance vocale n'est pas supportée sur ce navigateur. Essayez Chrome ou Edge.");
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (voiceRecognition) {
    voiceRecognition.stop();
    voiceRecognition = null;
    isListening = false;
    updateVoiceButton(buttonId, false);
    return;
  }

  voiceRecognition = new SpeechRecognition();
  // 🔧 Détection auto de la langue (français par défaut, mais accepte l'arabe et l'anglais)
  voiceRecognition.lang = 'fr-FR';
  voiceRecognition.continuous = false;
  voiceRecognition.interimResults = true;  // 🔧 Résultats intermédiaires pour feedback
  voiceRecognition.maxAlternatives = 3;    // 🔧 3 alternatives pour meilleure reconnaissance

  let interimTranscript = '';

  voiceRecognition.onstart = () => {
    isListening = true;
    updateVoiceButton(buttonId, true);
    const target = document.getElementById(targetId);
    if (target) {
      target.placeholder = '🎤 Écoute en cours...';
      target.style.borderColor = '#ef4444';
      target.value = '';
    }
  };

  voiceRecognition.onresult = (event) => {
    interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    // Feedback temps réel
    const target = document.getElementById(targetId);
    if (target && interimTranscript) {
      target.value = '... ' + interimTranscript;
      target.style.color = '#94a3b8';
    }

    if (finalTranscript) {
      console.log('🎤 Final transcript:', finalTranscript);
      const extraction = extractMatriculeFromSpeech(finalTranscript);

      if (target) {
        target.value = extraction.result;
        target.style.color = extraction.isValid ? '#1e293b' : '#ef4444';
        target.placeholder = '';
        target.style.borderColor = extraction.isValid ? '#10b981' : '#f59e0b';
        target.focus();
      }

      // Feedback sonore
      if (window.speechSynthesis) {
        const msg = extraction.isValid 
          ? `Matricule ${extraction.result.replace('-', ' tiret ')} confirmé`
          : `J'ai entendu ${extraction.result}. Veuillez vérifier.`;
        const confirm = new SpeechSynthesisUtterance(msg);
        confirm.lang = 'fr-FR';
        confirm.rate = 1.1;
        window.speechSynthesis.speak(confirm);
      }

      // 🔧 Si non valide, proposer la correction
      if (!extraction.isValid) {
        showVoiceCorrectionModal(extraction);
      }
    }
  };

  voiceRecognition.onerror = (event) => {
    console.warn('Erreur reconnaissance vocale:', event.error);
    isListening = false;
    updateVoiceButton(buttonId, false);
    const target = document.getElementById(targetId);
    if (target) {
      target.placeholder = 'Entrez le matricule';
      target.style.borderColor = '#e2e8f0';
      target.style.color = '#1e293b';
    }
    if (event.error === 'not-allowed') {
      alert("❌ Permission micro refusée. Autorisez l'accès au micro dans les paramètres du navigateur.");
    }
  };

  voiceRecognition.onend = () => {
    isListening = false;
    updateVoiceButton(buttonId, false);
    const target = document.getElementById(targetId);
    if (target) {
      target.placeholder = 'Entrez le matricule';
      if (!target.value || target.value.startsWith('...')) {
        target.value = '';
      }
    }
    voiceRecognition = null;
  };

  voiceRecognition.start();
}

// 🔧 Modal de correction pour apprendre la prononciation du chauffeur
function showVoiceCorrectionModal(extraction) {
  // Supprimer modal existant
  document.getElementById('voice-correction-modal')?.remove();

  const overlay = document.createElement('div');
  overlay.id = 'voice-correction-modal';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.75);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;';

  overlay.innerHTML = `
    <div style="background:#fff;border-radius:20px;padding:28px 24px;max-width:400px;width:100%;text-align:center;box-shadow:0 24px 64px rgba(0,0,0,0.25);">
      <div style="font-size:44px;margin-bottom:12px;">🎤</div>
      <h2 style="font-size:18px;font-weight:700;color:#1e293b;margin-bottom:6px;">Vérification du matricule</h2>

      <div style="background:#f1f5f9;border-radius:12px;padding:14px;margin:16px 0;text-align:left;">
        <div style="font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;">Ce que j'ai entendu</div>
        <div style="font-size:14px;color:#1e293b;font-style:italic;">"${extraction.raw}"</div>
      </div>

      <div style="margin-bottom:16px;">
        <label style="display:block;font-size:12px;color:#64748b;margin-bottom:6px;text-align:left;">Matricule correct :</label>
        <input type="text" id="voice-correction-input" value="${extraction.result}" 
          style="width:100%;padding:12px 14px;border:2px solid #e2e8f0;border-radius:12px;font-size:18px;font-weight:700;color:#1e293b;outline:none;text-align:center;"
          placeholder="17-345137">
      </div>

      <button id="voice-save-btn" data-raw="${extraction.raw.replace(/"/g, '&quot;')}" data-result="${extraction.result.replace(/"/g, '&quot;')}"
        style="width:100%;padding:13px;border:none;border-radius:12px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 16px rgba(16,185,129,0.3);margin-bottom:10px;">
        ✅ Enregistrer ma prononciation
      </button>
      <button onclick="document.getElementById('voice-correction-modal')?.remove();"
        style="width:100%;padding:12px;border:1.5px solid #e2e8f0;border-radius:12px;background:#fff;color:#64748b;font-size:14px;font-weight:600;cursor:pointer;">
        ❌ Ignorer
      </button>

      <p style="font-size:11px;color:#94a3b8;margin-top:12px;">
        💡 La prochaine fois que vous direz "${extraction.raw}", le système reconnaîtra automatiquement ce matricule.
      </p>
    </div>`;

  document.body.appendChild(overlay);

  // Attach click handler safely (avoiding inline onclick issues)
  setTimeout(() => {
    const input = document.getElementById('voice-correction-input');
    input?.focus();
    input?.select();

    const saveBtn = document.getElementById('voice-save-btn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const raw = saveBtn.dataset.raw;
        saveVoiceCorrectionFromModalData(raw);
      });
    }
  }, 100);
}

function saveVoiceCorrectionFromModalData(rawTranscript) {
  const input = document.getElementById('voice-correction-input');
  const corrected = input?.value?.trim().toUpperCase();
  if (!corrected) return;

  saveVoiceCorrection(rawTranscript, corrected);

  // Mettre à jour le champ principal
  const mainInput = document.getElementById('user-matricule');
  if (mainInput) {
    mainInput.value = corrected;
    mainInput.style.color = '#1e293b';
    mainInput.style.borderColor = '#10b981';
  }

  document.getElementById('voice-correction-modal')?.remove();

  if (window.parcAuto) {
    parcAuto.showToast('✅ Prononciation enregistrée pour la prochaine fois', 'success');
  }
}

function updateVoiceButton(buttonId, listening) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;
  if (listening) {
    btn.innerHTML = '🎤';
    btn.classList.add('listening');
  } else {
    btn.innerHTML = '🎤';
    btn.classList.remove('listening');
  }
}

// ============================================
// FONCTIONS GLOBALES
// ============================================
let parcAuto;

document.addEventListener('DOMContentLoaded', () => {
  parcAuto = new ParcAutoApp();
  // 🔧 FIX: exposer l'instance sur window — de nombreuses fonctions (enregistrement
  // index/visite, alertes, export…) sont gardées par `if (!window.parcAuto) return;`.
  // Sans cette ligne, `window.parcAuto` reste undefined et ces actions ne font rien.
  window.parcAuto = parcAuto;
});

// Injecter le style CSS pour l'animation micro
(function injectVoiceStyles() {
  if (document.getElementById('voice-styles')) return;
  const style = document.createElement('style');
  style.id = 'voice-styles';
  style.textContent = `
    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.15); opacity: 0.8; }
    }
    .voice-input-wrapper {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
    }
    .voice-input-wrapper input {
      flex: 1;
    }
    .voice-btn {
      width: 44px;
      height: 44px;
      border: none;
      border-radius: 12px;
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: #fff;
      font-size: 18px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
      transition: all 0.2s ease;
      flex-shrink: 0;
    }
    .voice-btn:hover {
      transform: scale(1.05);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
    }
    .voice-btn:active {
      transform: scale(0.95);
    }
    .voice-btn.listening {
      background: linear-gradient(135deg, #ef4444, #dc2626) !important;
      animation: pulse 1s infinite;
    }
    .voice-hint {
      font-size: 11px;
      color: #64748b;
      text-align: center;
      margin-top: 6px;
    }
  `;
  document.head.appendChild(style);
})();

function showLogin(type) {
  // Définie aussi inline dans index.html — version de secours
  const homePage = document.getElementById('home-page');
  const loginAdmin = document.getElementById('login-admin');
  const loginUser = document.getElementById('login-user');
  if (homePage) homePage.style.display = 'none';
  if (type === 'admin' && loginAdmin) loginAdmin.style.display = 'flex';
  else if (loginUser) loginUser.style.display = 'flex';
}

function goHome() {
  document.getElementById('login-admin').style.display = 'none';
  document.getElementById('login-user').style.display = 'none';
  document.getElementById('user-interface').style.display = 'none';
  document.getElementById('home-page').style.display = 'flex';
}

function checkAdmin() {
  const data = JSON.parse(localStorage.getItem('parcAutoData_v3') || '{}');
  if (!data.currentUser || data.currentUser.role !== 'admin') {
    window.location.href = 'index.html';
    return false;
  }
  const adminName = document.getElementById('admin-name');
  if (adminName && data.currentUser.name) {
    adminName.textContent = data.currentUser.name;
  }
  return true;
}

function logout() {
  stopAllTTS();
  const data = JSON.parse(localStorage.getItem('parcAutoData_v3') || '{}');
  data.currentUser = null;
  data.userVehicle = null;
  localStorage.setItem('parcAutoData_v3', JSON.stringify(data));
  window.location.href = 'index.html';
}

function goBackToChoice() {
  stopAllTTS();
  document.getElementById('user-interface').style.display = 'none';
  document.getElementById('user-choice-page').style.display = 'flex';
}

function showTab(tabName) {
  if (parcAuto) parcAuto.showTab(tabName);
}

function openVehicleModal() {
  if (parcAuto) parcAuto.openVehicleModal();
}

function closeModal(modalId) {
  document.getElementById(modalId)?.classList.remove('active');
}

function syncNow() {
  if (parcAuto) parcAuto.syncNow();
}

function exportData() {
  if (parcAuto) parcAuto.exportData();
}

function importData() {
  if (parcAuto) parcAuto.importData();
}

function exportExcel() {
  if (parcAuto) parcAuto.exportExcel();
}

function checkDoublons() {
  if (parcAuto) parcAuto.checkDoublons();
}

function filterAlerts(type) {
  if (parcAuto) {
    parcAuto.alertFilter = type;
    parcAuto.renderAlertsTable();
  }
}

// ============================================
// 1. NOTIFICATIONS PUSH (Service Worker)
// ============================================
async function registerPushNotifications() {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') {
    showNotifPermissionBanner();
  } else if (Notification.permission === 'granted') {
    if ('serviceWorker' in navigator) {
      try { await navigator.serviceWorker.register('sw.js'); } catch(e) {}
    }
    scheduleDailyAlertCheck();
  }
}

function showNotifPermissionBanner() {
  const banner = document.createElement('div');
  banner.id = 'notif-permission-banner';
  banner.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.75);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:24px;';
  banner.innerHTML = `
    <div style="background:#fff;border-radius:20px;padding:32px 28px;max-width:380px;width:100%;text-align:center;box-shadow:0 24px 64px rgba(0,0,0,0.25);">
      <div style="font-size:52px;margin-bottom:16px;">🔔</div>
      <h2 style="font-size:19px;font-weight:700;color:#1e293b;margin-bottom:10px;">Notifications obligatoires</h2>
      <p style="font-size:13px;color:#64748b;line-height:1.7;margin-bottom:24px;">
        L'application <strong>Parc Auto DRT Sfax</strong> doit vous envoyer des alertes automatiques pour les maintenances de votre véhicule.<br><br>
        <strong style="color:#ef4444;">Ces notifications sont obligatoires</strong> pour recevoir les alertes du chef de parc.
      </p>
      <button id="btn-accept-notif" style="width:100%;padding:14px;border:none;border-radius:12px;background:linear-gradient(135deg,#ef4444,#f97316);color:#fff;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 16px rgba(239,68,68,0.3);">
        ✅ Accepter les notifications
      </button>
      <p style="font-size:11px;color:#94a3b8;margin-top:14px;">Sans notifications, vous ne recevrez pas les alertes de maintenance.</p>
    </div>`;
  document.body.appendChild(banner);

  document.getElementById('btn-accept-notif').addEventListener('click', async () => {
    const perm = await Notification.requestPermission();
    banner.remove();
    if (perm === 'granted') {
      if ('serviceWorker' in navigator) { try { await navigator.serviceWorker.register('sw.js'); } catch(e) {} }
      scheduleDailyAlertCheck();
      new Notification('✅ Parc Auto DRT Sfax', { body: 'Notifications activées. Vous recevrez les alertes de maintenance.', icon: 'icon-192.png' });
    } else {
      setTimeout(showNotifPermissionBanner, 5000);
    }
  });
}

function scheduleDailyAlertCheck() {
  checkAndNotifyAlerts();
  setInterval(checkAndNotifyAlerts, 3600000);
}

function checkAndNotifyAlerts() {
  try {
    const raw = localStorage.getItem('parcAutoData_v3');
    if (!raw) return;
    const data = JSON.parse(raw);
    const today = new Date(); today.setHours(0,0,0,0);
    const settings = data.settings || { alerteVidange: 1000, alerteChaine: 1000, alerteVisite: 7 };

    let totalAlerts = 0;
    const allMessages = [];

    (data.vehicles || []).forEach(v => {
      const vAlerts = [];

      // 1. Vidange
      if (v.prochaineVidange && v.km) {
        const rest = v.prochaineVidange - v.km;
        if (rest <= settings.alerteVidange) {
          totalAlerts++;
          const msg = `Vidange ${rest <= 0 ? 'DÉPASSÉE de ' + Math.abs(rest) + ' km' : 'dans ' + rest + ' km'}`;
          allMessages.push(`${v.matricule}: ${msg}`);
          vAlerts.push(msg);
        }
      }

      // 2. Kit Chaîne
      if (v.prochaineChaine && v.km) {
        const rest = v.prochaineChaine - v.km;
        if (rest <= settings.alerteChaine) {
          totalAlerts++;
          const msg = `Kit chaîne ${rest <= 0 ? 'DÉPASSÉE de ' + Math.abs(rest) + ' km' : 'dans ' + rest + ' km'}`;
          allMessages.push(`${v.matricule}: ${msg}`);
          vAlerts.push(msg);
        }
      }

      // 3. Visite Technique
      if (v.prochaineVisite) {
        const d = new Date(v.prochaineVisite); d.setHours(0,0,0,0);
        const days = Math.ceil((d - today) / 86400000);
        if (days <= settings.alerteVisite) {
          totalAlerts++;
          const msg = `Visite technique ${days < 0 ? 'DÉPASSÉE de ' + Math.abs(days) + ' j' : 'dans ' + days + ' j'}`;
          allMessages.push(`${v.matricule}: ${msg}`);
          vAlerts.push(msg);
        }
      }

      // 4. Batterie (> 24 mois)
      if (v.dateChangementBatterie) {
        const months = (today - new Date(v.dateChangementBatterie)) / (1000*60*60*24*30);
        if (months >= 24) { vAlerts.push(`Batterie: ${Math.floor(months)} mois sans remplacement`); totalAlerts++; }
      }

      // 5. Pneus (> 12 mois)
      if (v.dateChangementPneus) {
        const months = (today - new Date(v.dateChangementPneus)) / (1000*60*60*24*30);
        if (months >= 12) { vAlerts.push(`Pneus: ${Math.floor(months)} mois sans remplacement`); totalAlerts++; }
      }

      // ENVOI AUTOMATIQUE WHATSAPP
      if (vAlerts.length > 0) {
        if (v.whatsappChauffeur) {
          queueWhatsAppMessage(v, vAlerts, today, 'chauffeur');
        }
        queueWhatsAppMessage(v, vAlerts, today, 'chef');
      }
    });

    if (totalAlerts > 0 && Notification.permission === 'granted') {
      new Notification('🚨 Parc Auto DRT Sfax', {
        body: `${totalAlerts} alerte(s) active(s)\n${allMessages.slice(0,3).join('\n')}`,
        icon: 'icon-192.png',
        badge: 'icon-192.png',
        tag: 'parc-alert'
      });
    }
  } catch(e) { 
    console.warn('Notification error:', e); 
  }
}

// ============================================
// WHATSAPP — FILE D'ATTENTE ET ENVOI INTELLIGENT
// ============================================

/**
 * queueWhatsAppMessage: stocke les messages en attente dans localStorage
 * puis les envoie via notification cliquable. Le chauffeur/chef reçoit
 * l'alerte même s'il n'a pas ouvert l'application.
 */
function queueWhatsAppMessage(vehicle, alerts, today, recipient) {
  const todayStr = today.toISOString().split('T')[0];
  const dedupeKey = `wa_${recipient}_${vehicle.matricule}_${todayStr}`;
  if (localStorage.getItem(dedupeKey)) return;

  const dateStr = today.toLocaleDateString('fr-FR');
  const alertLines = alerts.map(a => `⚠️ ${a}`).join('\n');

  let phone, msg;

  if (recipient === 'chef') {
    phone = '21698230530';
    msg = `🚨 *ALERTE CHEF DE PARC — DRT SFAX*

📌 Véhicule : *${vehicle.matricule}*
🚙 Modèle : ${vehicle.modele}
👤 Chauffeur : ${vehicle.chauffeur || 'N/A'}
📱 WhatsApp chauffeur : ${vehicle.whatsappChauffeur || 'Non enregistré'}
📍 KM actuel : ${(vehicle.km || 0).toLocaleString()} km
📅 Date : ${dateStr}

⚠️ *ALERTES DÉTECTÉES :*
${alertLines}

🔴 *Action requise : contacter le chauffeur et planifier l'intervention.*

_Parc Auto DRT Sfax — Tunisie Telecom_`;
  } else {
    phone = String(vehicle.whatsappChauffeur || '').replace(/\D/g, '');
    if (!phone) return;
    msg = `🚗 *ALERTE MAINTENANCE — Parc Auto DRT Sfax*

📌 Véhicule : *${vehicle.matricule}*
🚙 Modèle : ${vehicle.modele}
👤 Chauffeur : ${vehicle.chauffeur || 'N/A'}
📍 KM actuel : ${(vehicle.km || 0).toLocaleString()} km
📅 Date : ${dateStr}

⚠️ *ACTIONS REQUISES :*
${alertLines}

🔴 *Merci de contacter le chef du parc.*
Contact : 98 230 530

_Parc Auto DRT Sfax — Tunisie Telecom_
_Ce message est généré automatiquement._`;
  }

  const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;

  // MÉTHODE 1 : Notification cliquable (fonctionne en arrière-plan)
  // Le clic sur la notification ouvre directement WhatsApp
  if (Notification.permission === 'granted') {
    const icon = recipient === 'chef' ? '🚨' : '📱';
    const label = recipient === 'chef' ? 'Chef de parc' : `Chauffeur ${vehicle.chauffeur}`;
    
    try {
      // Stocker l'URL WhatsApp pour que le service worker puisse l'ouvrir
      const pendingKey = `wa_pending_${vehicle.matricule}_${recipient}_${todayStr}`;
      localStorage.setItem(pendingKey, waUrl);

      const notif = new Notification(`${icon} Alerte WhatsApp — ${vehicle.matricule}`, {
        body: `Cliquez pour envoyer l'alerte WhatsApp à ${label}\n${alerts[0] || ''}`,
        icon: 'icon-192.png',
        badge: 'icon-192.png',
        tag: `wa-${recipient}-${vehicle.matricule}`,
        requireInteraction: true,
        data: { waUrl, pendingKey }
      });

      notif.onclick = function() {
        window.open(waUrl, '_blank');
        localStorage.setItem(dedupeKey, '1');
        localStorage.removeItem(pendingKey);
        notif.close();
      };

      localStorage.setItem(dedupeKey, '1');
      console.log(`✅ Notification WhatsApp créée pour ${vehicle.matricule} → ${recipient}`);
      return;
    } catch(e) {
      console.warn('Notification failed, fallback to direct open:', e);
    }
  }

  // MÉTHODE 2 (désactivée) : on n'ouvre plus WhatsApp automatiquement sans clic.
  // Avant : window.open(waUrl, '_blank') ici ouvrait un onglet WhatsApp pour
  // chaque véhicule en alerte, à chaque connexion d'un utilisateur — bloqué à la demande.
  console.log(`ℹ️ Alerte WhatsApp préparée pour ${vehicle.matricule} (${recipient}) — non ouverte automatiquement (notifications non autorisées).`);
}

// Compatibilité avec l'ancien code
function sendWhatsAppAlertToChef(vehicle, alerts, today) {
  queueWhatsAppMessage(vehicle, alerts, today, 'chef');
}
function autoSendWhatsAppToChauffeur(vehicle, alerts, today) {
  queueWhatsAppMessage(vehicle, alerts, today, 'chauffeur');
}

// ============================================
// 2. EXPORT PDF RAPPORT VÉHICULE
// ============================================
// ============================================
// EXPORT CSV HISTORIQUE VÉHICULE (Chauffeur)
// ============================================
function exportVehicleHistoryCSV(matricule) {
  const raw = localStorage.getItem('parcAutoData_v3');
  if (!raw) return;
  const data = JSON.parse(raw);
  const vehicle = data.vehicles.find(v => v.matricule === matricule);
  if (!vehicle) return;

  const repairs = (data.repairs || [])
    .filter(r => r.matricule === matricule)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const headers = ['Date', 'Type', 'Désignation', 'Kilométrage', 'Montant (TND)', 'Chauffeur'];
  const rows = repairs.map(r => [
    r.date,
    r.type,
    r.designation,
    r.km || 0,
    r.montant ? r.montant.toFixed(2) : '0.00',
    r.chauffeur || vehicle.chauffeur || ''
  ]);

  const csvContent = [headers, ...rows]
    .map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'historique-' + matricule + '-' + new Date().toISOString().split('T')[0] + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  if (window.parcAuto) {
    parcAuto.showToast('✅ Historique exporté en CSV', 'success');
  }
}

function exportVehiclePDF(matricule) {
  const raw = localStorage.getItem('parcAutoData_v3');
  if (!raw) return;
  const data = JSON.parse(raw);
  const vehicle = data.vehicles.find(v => v.matricule === matricule);
  if (!vehicle) return;

  const repairs = (data.repairs || [])
    .filter(r => r.matricule === matricule)
    .sort((a,b) => new Date(b.date) - new Date(a.date));

  const totalCost = repairs.reduce((s,r) => s + (r.montant || 0), 0);
  const today = new Date().toLocaleDateString('fr-FR');

  const html = `<!DOCTYPE html><html lang="fr"><head>
  <meta charset="UTF-8">
  <title>Rapport — ${vehicle.matricule}</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color:#1e293b; background:#fff; padding:40px; }
    .header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:32px; padding-bottom:20px; border-bottom:3px solid #ef4444; }
    .logo-block h1 { font-size:22px; font-weight:700; color:#1e293b; }
    .logo-block p { font-size:11px; color:#64748b; letter-spacing:1px; text-transform:uppercase; margin-top:2px; }
    .date-block { text-align:right; font-size:12px; color:#64748b; }
    .badge { display:inline-block; padding:4px 12px; border-radius:20px; font-size:11px; font-weight:600; }
    .badge-red { background:#fee2e2; color:#991b1b; }
    .section { margin-bottom:28px; }
    .section-title { font-size:13px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:12px; padding-bottom:6px; border-bottom:1px solid #e2e8f0; }
    .info-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; }
    .info-box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:14px; }
    .info-box label { font-size:11px; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; }
    .info-box span { display:block; font-size:16px; font-weight:700; color:#1e293b; margin-top:4px; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th { background:#f1f5f9; color:#475569; font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:0.5px; padding:10px 12px; text-align:left; border-bottom:2px solid #e2e8f0; }
    td { padding:10px 12px; border-bottom:1px solid #f1f5f9; color:#1e293b; }
    tr:nth-child(even) td { background:#fafafa; }
    .total-row td { font-weight:700; background:#fef2f2; color:#991b1b; border-top:2px solid #fecaca; }
    .footer { margin-top:40px; padding-top:20px; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; }
    .gradient-bar { height:4px; background:linear-gradient(90deg,#ef4444,#f97316,#eab308,#22c55e,#3b82f6,#a855f7); border-radius:2px; margin-bottom:32px; }
  </style></head><body>
  <div class="gradient-bar"></div>
  <div class="header">
    <div class="logo-block">
      <h1>🚗 Parc Auto DRT Sfax</h1>
      <p>Direction Régionale de Sfax — Tunisie Telecom</p>
    </div>
    <div class="date-block">
      <strong>RAPPORT D'ENTRETIEN</strong><br>
      Généré le ${today}<br>
      <span class="badge badge-red" style="margin-top:6px;">${vehicle.matricule}</span>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Informations du véhicule</div>
    <div class="info-grid">
      <div class="info-box"><label>Matricule</label><span>${vehicle.matricule}</span></div>
      <div class="info-box"><label>Modèle</label><span>${vehicle.modele}</span></div>
      <div class="info-box"><label>Chauffeur</label><span>${vehicle.chauffeur || '—'}</span></div>
      <div class="info-box"><label>Kilométrage</label><span>${vehicle.km.toLocaleString()} km</span></div>
      <div class="info-box"><label>Prochaine vidange</label><span>${vehicle.prochaineVidange ? vehicle.prochaineVidange.toLocaleString() + ' km' : '—'}</span></div>
      <div class="info-box"><label>Visite technique</label><span>${vehicle.prochaineVisite || '—'}</span></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Historique des interventions (${repairs.length})</div>
    ${repairs.length === 0 ? '<p style="color:#94a3b8;font-size:13px;">Aucune intervention enregistrée.</p>' : `
    <table>
      <thead><tr><th>Date</th><th>Type</th><th>Désignation</th><th>Km</th><th>Montant</th></tr></thead>
      <tbody>
        ${repairs.map(r => `<tr>
          <td>${r.date}</td>
          <td><strong>${r.type}</strong></td>
          <td>${r.designation}</td>
          <td>${r.km.toLocaleString()} km</td>
          <td>${r.montant ? r.montant.toFixed(2) + ' TND' : '—'}</td>
        </tr>`).join('')}
        <tr class="total-row">
          <td colspan="4" style="text-align:right;">TOTAL COÛTS</td>
          <td>${totalCost.toFixed(2)} TND</td>
        </tr>
      </tbody>
    </table>`}
  </div>

  <div class="footer">
    <span>Parc Auto DRT Sfax — Tunisie Telecom</span>
    <span>Créé par Hamdi Ben Aouicha — Chef de Parc DRT Sfax</span>
    <span>Document généré le ${today}</span>
  </div>
  </body></html>`;

  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  setTimeout(() => w.print(), 500);
}

// ============================================
// ALERTES WHATSAPP
// ============================================

function sendWhatsAppAlert(matricule) {
  if (!window.parcAuto) return;
  const v = parcAuto.data.vehicles.find(v => v.matricule === matricule);
  if (!v) return;

  const today = new Date();
  const alerts = [];

  // Check vidange
  if (v.prochaineVidange && v.km) {
    const remaining = v.prochaineVidange - v.km;
    if (remaining <= 2000) alerts.push(`🔧 Vidange : ${remaining > 0 ? remaining + ' km restants' : 'DÉPASSÉE de ' + Math.abs(remaining) + ' km'}`);
  }
  // Check chaîne
  if (v.prochaineChaine && v.km) {
    const remaining = v.prochaineChaine - v.km;
    if (remaining <= 2000) alerts.push(`⛓️ Kit chaîne : ${remaining > 0 ? remaining + ' km restants' : 'DÉPASSÉE de ' + Math.abs(remaining) + ' km'}`);
  }
  // Check visite technique
  if (v.prochaineVisite) {
    const visiteDate = new Date(v.prochaineVisite);
    const daysLeft = Math.ceil((visiteDate - today) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 30) alerts.push(`📋 Visite technique : ${daysLeft < 0 ? 'DÉPASSÉE de ' + Math.abs(daysLeft) + ' jours' : daysLeft + ' jours restants'}`);
  }
  // Check batterie (si > 2 ans)
  if (v.dateChangementBatterie) {
    const battDate = new Date(v.dateChangementBatterie);
    const monthsOld = (today - battDate) / (1000 * 60 * 60 * 24 * 30);
    if (monthsOld >= 24) alerts.push(`🔋 Batterie : ${Math.floor(monthsOld)} mois depuis le dernier remplacement`);
  }
  // Check pneus (si > 12 mois)
  if (v.dateChangementPneus) {
    const pneusDate = new Date(v.dateChangementPneus);
    const monthsOld = (today - pneusDate) / (1000 * 60 * 60 * 24 * 30);
    if (monthsOld >= 12) alerts.push(`🛞 Pneus : ${Math.floor(monthsOld)} mois depuis le dernier changement`);
  }

  const header = `🚗 *ALERTE PARC AUTO — DRT SFAX*\n\n📌 Véhicule : *${v.matricule}*\n🚙 Modèle : ${v.modele}\n👤 Chauffeur : ${v.chauffeur || 'N/A'}\n📍 KM actuel : ${(v.km || 0).toLocaleString()} km\n📅 Date : ${today.toLocaleDateString('fr-FR')}\n`;

  let body;
  if (alerts.length === 0) {
    body = header + `\n✅ *Aucune alerte en cours*\nTous les entretiens sont à jour.\n\n_Parc Auto DRT Sfax — Tunisie Telecom_`;
  } else {
    body = header + `\n⚠️ *ALERTES DÉTECTÉES (${alerts.length}) :*\n\n` + alerts.join('\n') + `\n\n_Merci de prendre les dispositions nécessaires._\n_Parc Auto DRT Sfax — Tunisie Telecom_`;
  }

  // Ouvrir boîte de dialogue pour choisir le numéro
  const phoneNum = prompt('📲 Numéro WhatsApp du destinataire :\n(format international, ex: 21698230530)', '216');
  if (!phoneNum || phoneNum.trim() === '216' || phoneNum.trim().length < 8) {
    alert('Numéro invalide. Opération annulée.');
    return;
  }

  const phone = phoneNum.replace(/\D/g, '');
  const encoded = encodeURIComponent(body);
  const waUrl = `https://wa.me/${phone}?text=${encoded}`;
  window.open(waUrl, '_blank');
}

// ============================================
// VÉRIFICATION GLOBALE DES ALERTES
// ============================================
function checkAllAlerts() {
  if (!window.parcAuto) return [];
  const today = new Date();
  const allAlerts = [];

  parcAuto.data.vehicles.forEach(v => {
    const vAlerts = [];

    if (v.prochaineVidange && v.km && (v.prochaineVidange - v.km) <= 2000)
      vAlerts.push({ type: 'Vidange', level: v.prochaineVidange - v.km <= 0 ? 'danger' : 'warning' });

    if (v.prochaineChaine && v.km && (v.prochaineChaine - v.km) <= 2000)
      vAlerts.push({ type: 'Chaîne', level: v.prochaineChaine - v.km <= 0 ? 'danger' : 'warning' });

    if (v.prochaineVisite) {
      const daysLeft = Math.ceil((new Date(v.prochaineVisite) - today) / 86400000);
      if (daysLeft <= 30) vAlerts.push({ type: 'Visite technique', level: daysLeft < 0 ? 'danger' : 'warning' });
    }

    if (v.dateChangementBatterie) {
      const months = (today - new Date(v.dateChangementBatterie)) / (1000 * 60 * 60 * 24 * 30);
      if (months >= 24) vAlerts.push({ type: 'Batterie', level: 'warning' });
    }

    if (v.dateChangementPneus) {
      const months = (today - new Date(v.dateChangementPneus)) / (1000 * 60 * 60 * 24 * 30);
      if (months >= 12) vAlerts.push({ type: 'Pneus', level: 'warning' });
    }

    if (vAlerts.length > 0) allAlerts.push({ vehicle: v, alerts: vAlerts });
  });

  return allAlerts;
}

// ============================================
// MODAL KILOMÉTRAGE (Interface Utilisateur)
// ============================================
function openUserKmModal(matricule, currentKm) {
  stopAllTTS();
  document.getElementById('user-km-modal')?.remove();

  const overlay = document.createElement('div');
  overlay.id = 'user-km-modal';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.75);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;';

  const box = document.createElement('div');
  box.style.cssText = 'background:#fff;border-radius:20px;padding:28px 24px;max-width:360px;width:100%;text-align:center;box-shadow:0 24px 64px rgba(0,0,0,0.25);';

  const styleEl = document.createElement('style');
  styleEl.textContent = '@keyframes modalFadeIn{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}';
  document.head.appendChild(styleEl);

  box.insertAdjacentHTML('beforeend', `
    <div style="font-size:44px;margin-bottom:12px;">🚗</div>
    <h2 style="font-size:18px;font-weight:700;color:#1e293b;margin-bottom:6px;">Modifier le kilométrage</h2>
    <p style="font-size:13px;color:#64748b;margin-bottom:20px;">Véhicule : <strong>${matricule}</strong></p>
    <input type="number" id="user-km-input" value="${currentKm || 0}" min="0" max="999999"
      style="width:100%;padding:12px 14px;border:2px solid #e2e8f0;border-radius:12px;font-size:18px;font-weight:700;color:#1e293b;outline:none;text-align:center;margin-bottom:8px;"
      onfocus="this.style.borderColor='#10b981'" onblur="this.style.borderColor='#e2e8f0'">
    <div id="km-modal-error" style="color:#ef4444;font-size:12px;min-height:18px;margin-bottom:12px;text-align:left;"></div>
  `);

  const btnSave = document.createElement('button');
  btnSave.type = 'button';
  btnSave.textContent = '💾 Enregistrer';
  btnSave.style.cssText = 'width:100%;padding:13px;border:none;border-radius:12px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 16px rgba(16,185,129,0.3);margin-bottom:10px;display:block;min-height:50px;';
  btnSave.addEventListener('click', function(e) { e.preventDefault(); saveUserKm(matricule); });
  btnSave.addEventListener('touchend', function(e) { e.preventDefault(); saveUserKm(matricule); });

  const btnCancel = document.createElement('button');
  btnCancel.type = 'button';
  btnCancel.textContent = '❌ Annuler';
  btnCancel.style.cssText = 'width:100%;padding:12px;border:1.5px solid #e2e8f0;border-radius:12px;background:#fff;color:#64748b;font-size:14px;font-weight:600;cursor:pointer;display:block;min-height:46px;';
  btnCancel.addEventListener('click', function(e) { e.preventDefault(); document.getElementById('user-km-modal')?.remove(); });
  btnCancel.addEventListener('touchend', function(e) { e.preventDefault(); document.getElementById('user-km-modal')?.remove(); });

  box.appendChild(btnSave);
  box.appendChild(btnCancel);
  overlay.appendChild(box);
  document.body.appendChild(overlay);

  setTimeout(() => {
    const input = document.getElementById('user-km-input');
    input?.focus();
    input?.select();
  }, 100);
}

async function saveUserKm(matricule) {
  // Guard contre double-clic / touchend+click sur iOS
  if (saveUserKm._running) return;
  saveUserKm._running = true;
  setTimeout(() => { saveUserKm._running = false; }, 1000);

  const input = document.getElementById('user-km-input');
  const errorEl = document.getElementById('km-modal-error');
  // Lire la valeur AVANT de fermer le modal
  const newKm = parseInt(input?.value) || 0;

  if (newKm < 0 || newKm > 999999) {
    if (errorEl) errorEl.textContent = 'Kilométrage invalide (0 - 999 999 km).';
    saveUserKm._running = false;
    return;
  }

  // Fermer le modal APRÈS avoir lu la valeur
  document.getElementById('user-km-modal')?.remove();

  if (!window.parcAuto) return;

  // 🔧 Récupérer les données fraîches depuis localStorage si nécessaire
  if (!parcAuto.data.vehicles || parcAuto.data.vehicles.length === 0) {
    try {
      const saved = localStorage.getItem('parcAutoData_v3');
      if (saved) {
        const fresh = JSON.parse(saved);
        const _uv = parcAuto.data.userVehicle;
        const _cu = parcAuto.data.currentUser;
        parcAuto.data = fresh;
        parcAuto.data.userVehicle = _uv || fresh.userVehicle;
        parcAuto.data.currentUser = _cu || fresh.currentUser;
      }
    } catch(e) {}
  }

  const vehicle = parcAuto.data.vehicles?.find(v => v.matricule === matricule);
  if (!vehicle) {
    parcAuto.showToast('❌ Véhicule introuvable, rechargez la page', 'error');
    return;
  }

  const oldKm = vehicle.km;
  if (newKm === oldKm) {
    parcAuto.showToast('ℹ️ Kilométrage inchangé', 'info');
    return;
  }

  vehicle.km = newKm;

  parcAuto.logActivity(matricule, 'modification_km', {
    chauffeur: parcAuto.data.currentUser?.name,
    oldValue: oldKm.toLocaleString() + ' km',
    newValue: newKm.toLocaleString() + ' km',
    note: `KM modifié: ${oldKm.toLocaleString()} → ${newKm.toLocaleString()}`
  });

  // 🔧 FIX: Passer l'id du véhicule pour le _lastModified (merge partiel)
  await parcAuto.saveData(vehicle.id);

  parcAuto.renderUserVehicleDetail();
  parcAuto.showToast('✅ Kilométrage mis à jour', 'success');
}

// ============================================
// MODAL DATE VISITE TECHNIQUE (Interface Utilisateur)
// ============================================
function openUserVisiteModal(matricule, currentDate) {
  stopAllTTS();
  document.getElementById('user-visite-modal')?.remove();

  const overlay = document.createElement('div');
  overlay.id = 'user-visite-modal';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.75);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;';

  const box = document.createElement('div');
  box.style.cssText = 'background:#fff;border-radius:20px;padding:28px 24px;max-width:360px;width:100%;text-align:center;box-shadow:0 24px 64px rgba(0,0,0,0.25);';

  box.insertAdjacentHTML('beforeend', `
    <div style="font-size:44px;margin-bottom:12px;">📋</div>
    <h2 style="font-size:18px;font-weight:700;color:#1e293b;margin-bottom:6px;">Modifier la date de visite</h2>
    <p style="font-size:13px;color:#64748b;margin-bottom:20px;">Véhicule : <strong>${matricule}</strong></p>
    <input type="date" id="user-visite-input" value="${currentDate || ''}"
      style="width:100%;padding:12px 14px;border:2px solid #e2e8f0;border-radius:12px;font-size:15px;color:#1e293b;outline:none;margin-bottom:8px;"
      onfocus="this.style.borderColor='#3b82f6'" onblur="this.style.borderColor='#e2e8f0'">
    <div id="visite-modal-error" style="color:#ef4444;font-size:12px;min-height:18px;margin-bottom:12px;text-align:left;"></div>
  `);

  const btnSave = document.createElement('button');
  btnSave.type = 'button';
  btnSave.textContent = '💾 Enregistrer';
  btnSave.style.cssText = 'width:100%;padding:13px;border:none;border-radius:12px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 16px rgba(16,185,129,0.3);margin-bottom:10px;display:block;min-height:50px;';
  btnSave.addEventListener('click', function(e) { e.preventDefault(); saveUserVisite(matricule); });
  btnSave.addEventListener('touchend', function(e) { e.preventDefault(); saveUserVisite(matricule); });

  const btnCancel = document.createElement('button');
  btnCancel.type = 'button';
  btnCancel.textContent = '❌ Annuler';
  btnCancel.style.cssText = 'width:100%;padding:12px;border:1.5px solid #e2e8f0;border-radius:12px;background:#fff;color:#64748b;font-size:14px;font-weight:600;cursor:pointer;display:block;min-height:46px;';
  btnCancel.addEventListener('click', function(e) { e.preventDefault(); document.getElementById('user-visite-modal')?.remove(); });
  btnCancel.addEventListener('touchend', function(e) { e.preventDefault(); document.getElementById('user-visite-modal')?.remove(); });

  box.appendChild(btnSave);
  box.appendChild(btnCancel);
  overlay.appendChild(box);

  document.body.appendChild(overlay);
  setTimeout(() => document.getElementById('user-visite-input')?.focus(), 100);
}

async function saveUserVisite(matricule) {
  // Guard contre double-clic / touchend+click sur iOS
  if (saveUserVisite._running) return;
  saveUserVisite._running = true;
  setTimeout(() => { saveUserVisite._running = false; }, 1000);

  const input = document.getElementById('user-visite-input');
  const errorEl = document.getElementById('visite-modal-error');
  // Lire la valeur AVANT de fermer le modal
  const newDate = input?.value?.trim() || '';

  if (!newDate) {
    if (errorEl) errorEl.textContent = 'Veuillez sélectionner une date.';
    saveUserVisite._running = false;
    return;
  }

  // Fermer le modal APRÈS avoir lu la valeur
  document.getElementById('user-visite-modal')?.remove();

  if (!window.parcAuto) return;

  // 🔧 Récupérer les données fraîches depuis localStorage si nécessaire
  if (!parcAuto.data.vehicles || parcAuto.data.vehicles.length === 0) {
    try {
      const saved = localStorage.getItem('parcAutoData_v3');
      if (saved) {
        const fresh = JSON.parse(saved);
        const _uv = parcAuto.data.userVehicle;
        const _cu = parcAuto.data.currentUser;
        parcAuto.data = fresh;
        parcAuto.data.userVehicle = _uv || fresh.userVehicle;
        parcAuto.data.currentUser = _cu || fresh.currentUser;
      }
    } catch(e) {}
  }

  const vehicle = parcAuto.data.vehicles?.find(v => v.matricule === matricule);
  if (!vehicle) {
    parcAuto.showToast('❌ Véhicule introuvable, rechargez la page', 'error');
    return;
  }

  const oldDate = vehicle.prochaineVisite || 'Non définie';
  vehicle.prochaineVisite = newDate;

  parcAuto.logActivity(matricule, 'modification_visite', {
    chauffeur: parcAuto.data.currentUser?.name,
    oldValue: oldDate,
    newValue: newDate,
    note: `Visite technique modifiée: ${oldDate} → ${newDate}`
  });

  // 🔧 FIX: Passer l'id du véhicule pour le _lastModified (merge partiel)
  await parcAuto.saveData(vehicle.id);

  parcAuto.renderUserVehicleDetail();
  parcAuto.showToast('✅ Date de visite technique mise à jour', 'success');
}

function filterLogs() {
  if (parcAuto) parcAuto.renderActivityLogsTable();
}

function resetLogFilters() {
  ['log-filter-matricule','log-filter-action','log-filter-chauffeur',
   'log-filter-date-from','log-filter-date-to'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const pageEl = document.getElementById('logs-current-page');
  if (pageEl) pageEl.dataset.page = '1';
  if (parcAuto) parcAuto.renderActivityLogsTable();
}

function changeLogsPage(direction) {
  const pageEl = document.getElementById('logs-current-page');
  let current = parseInt(pageEl?.dataset?.page || '1');
  current += direction;
  if (current < 1) current = 1;
  if (pageEl) pageEl.dataset.page = current.toString();
  if (parcAuto) parcAuto.renderActivityLogsTable();
}

// ============================================
// EFFACEMENT HISTORIQUE ACTIVITÉ
// ============================================
function confirmClearActivityLogs() {
  if (!window.parcAuto) return;
  const count = (parcAuto.data.activityLogs || []).length;
  if (count === 0) {
    parcAuto.showToast('ℹ️ L\'historique est déjà vide', 'info');
    return;
  }
  // Boîte de confirmation native avec le nombre d'entrées
  const confirmed = window.confirm(
    `⚠️ Effacer l'historique d'activité des chauffeurs ?\n\n` +
    `${count} entrée(s) seront supprimées définitivement.\n\n` +
    `Cette action est irréversible.`
  );
  if (confirmed) clearActivityLogs();
}

async function clearActivityLogs() {
  if (!window.parcAuto) return;
  try {
    parcAuto.data.activityLogs = [];
    await parcAuto.saveData();
    parcAuto.renderActivityLogsTable();
    parcAuto.showToast('🗑️ Historique effacé avec succès', 'success');
    // Mettre à jour le résumé d'activité
    if (typeof parcAuto.renderActivitySummary === 'function') {
      parcAuto.renderActivitySummary();
    }
  } catch(err) {
    console.error('Erreur effacement historique:', err);
    parcAuto.showToast('❌ Erreur lors de l\'effacement', 'error');
  }
}

// Export CSV de l'historique d'activité
function exportActivityLogs() {
  if (!window.parcAuto) return;
  const logs = parcAuto.data.activityLogs || [];
  if (logs.length === 0) {
    parcAuto.showToast('ℹ️ Aucune activité à exporter', 'info');
    return;
  }
  const headers = ['Date & Heure', 'Action', 'Matricule', 'Chauffeur', 'Division', 'Détails'];
  const rows = logs.map(l => [
    l.timestamp ? new Date(l.timestamp).toLocaleString('fr-FR') : '',
    l.action || '',
    l.matricule || '',
    l.chauffeur || '',
    l.division || '',
    l.details || ''
  ]);
  const csvContent = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `activite-chauffeurs-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  parcAuto.showToast(`📥 Export réussi — ${logs.length} entrée(s)`, 'success');
}

// ============================================
// EXPORT/IMPORT EXCEL CSV
// ============================================
function exportCSV() {
  if (!window.parcAuto) return;
  const vehicles = parcAuto.data.vehicles;
  const headers = ['Matricule','Modèle','Chauffeur','KM Actuel','Prochaine Vidange','Prochaine Chaîne','Prochaine Visite','Date Batterie','Indice Batterie','Date Pneus','Statut','Constructeur','Type Commercial','N° Série (Châssis)','1ère Mise en Circulation','Genre','Énergie','Ancienne Vidange (km)','Date Ancienne Vidange'];
  const rows = vehicles.map(v => [
    v.matricule, v.modele, v.chauffeur || '',
    v.km || 0, v.prochaineVidange || '', v.prochaineChaine || '',
    v.prochaineVisite || '', v.dateChangementBatterie || '',
    v.indiceBatterie || '', v.dateChangementPneus || '', v.statut || 'actif',
    v.constructeur || '', v.typeCommercial || '', v.numSerie || '',
    v.dateCirculation || '', v.genre || '', v.energie || '',
    v.ancienneVidangeIndex || '', v.ancienneVidangeDate || ''
  ]);
  const csvContent = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `parc-auto-drt-sfax-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  parcAuto.showToast('Export CSV réussi — Ouvrira dans Excel', 'success');
}

// ============================================
// OTP ADMIN — fonctions globales
// ============================================
function closeOtpModal() {
  if (parcAuto) parcAuto.closeOtpModal();
}

function verifyAdminOtp() {
  if (parcAuto) parcAuto.verifyAdminOtp();
}

function resendAdminOtp() {
  if (parcAuto) parcAuto.resendAdminOtp();
}
