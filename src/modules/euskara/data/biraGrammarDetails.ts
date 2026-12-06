import type { Copy } from './biraCurriculum';
export type GrammarDetail={
 id:string;version:number;
 model:{form:string;meaning:Copy}[];
 contrastPairs:{avoid:string;use:string;reason:Copy}[];
 practice:{prompt:Copy;options:string[];correct:number;feedback:Copy};
};
// Original starter models; identical to the first ten grammar_detail records in
// Lexikoa candidate 4a60769732968f084389a44d39bfe45f245d1e5b. The historical runtime baseline remains unchanged.
// Remote mode installs only the approved release's detail records.
export const BIRA_GRAMMAR_DETAILS:GrammarDetail[]=[
  {
    "id": "izan-singular",
    "model": [
      {
        "form": "Ni → naiz",
        "meaning": [
          "Ni naiz",
          "Yo soy",
          "I am"
        ]
      },
      {
        "form": "Zu → zara",
        "meaning": [
          "Zu zara",
          "Tú eres",
          "You are"
        ]
      },
      {
        "form": "Bera → da",
        "meaning": [
          "Bera da",
          "Él / ella es",
          "He / she is"
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Osatu: Zu Iker ___.",
        "Completa: Zu Iker ___.",
        "Complete: Zu Iker ___."
      ],
      "correct": 1,
      "options": [
        "naiz",
        "zara",
        "da"
      ],
      "feedback": [
        "Zu Iker zara.",
        "Zu Iker zara: tú eres Iker.",
        "Zu Iker zara: you are Iker."
      ]
    },
    "contrastPairs": [
      {
        "use": "Ni Ane naiz.",
        "avoid": "Ni Ane da.",
        "reason": [
          "Ni izenordainarekin naiz.",
          "Con ni usamos naiz en este modelo.",
          "With ni use naiz in this pattern."
        ]
      }
    ]
  },
  {
    "id": "nor-nork-ekintzak",
    "model": [
      {
        "form": "Ane etorri da.",
        "meaning": [
          "NOR: Ane",
          "NOR: Ane llega",
          "NOR: Ane arrives"
        ]
      },
      {
        "form": "Anek liburua ekarri du.",
        "meaning": [
          "NORK: Anek / NOR: liburua",
          "NORK: Anek / NOR: el libro",
          "NORK: Anek / NOR: the book"
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Nork ekarri du liburua?",
        "¿Quién ha traído el libro?",
        "Who has brought the book?"
      ],
      "correct": 0,
      "options": [
        "Anek ekarri du.",
        "Ane ekarri da.",
        "Ane ekarri du."
      ],
      "feedback": [
        "Anek ekarri du.",
        "Anek lleva -k en este contexto.",
        "Anek takes -k in this context."
      ]
    },
    "contrastPairs": [
      {
        "use": "Anek liburua ekarri du.",
        "avoid": "Ane liburua ekarri du.",
        "reason": [
          "Eredu honetan ekintza egiten duenak -k du.",
          "En esta construcción, Ane lleva -k como agente.",
          "In this construction, Ane takes -k as the agent."
        ]
      }
    ]
  },
  {
    "id": "non-egon",
    "model": [
      {
        "form": "Non? → etxean",
        "meaning": [
          "Lekua",
          "Lugar",
          "Location"
        ]
      },
      {
        "form": "Nora? → etxera",
        "meaning": [
          "Helmuga",
          "Destino",
          "Destination"
        ]
      },
      {
        "form": "Nondik? → etxetik",
        "meaning": [
          "Abiapuntua",
          "Procedencia",
          "Origin"
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Non dago Bira?",
        "¿Dónde está Bira?",
        "Where is Bira?"
      ],
      "correct": 2,
      "options": [
        "Etxetik.",
        "Etxera.",
        "Etxean."
      ],
      "feedback": [
        "Etxean dago.",
        "Etxean indica lugar.",
        "Etxean indicates location."
      ]
    },
    "contrastPairs": [
      {
        "use": "Etxean dago.",
        "avoid": "Etxera dago.",
        "reason": [
          "Dago aditzarekin, kokapena adierazten dugu hemen.",
          "Con dago expresamos aquí la ubicación.",
          "Here dago expresses location."
        ]
      }
    ]
  },
  {
    "id": "nora-helmuga",
    "model": [
      {
        "form": "Non? → parkean",
        "meaning": [
          "Kokapena",
          "Ubicación",
          "Location"
        ]
      },
      {
        "form": "Nora? → parkera",
        "meaning": [
          "Helmuga",
          "Destino",
          "Destination"
        ]
      },
      {
        "form": "Nondik? → parketik",
        "meaning": [
          "Abiapuntua",
          "Procedencia",
          "Origin"
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Nora doa Ane?",
        "¿Adónde va Ane?",
        "Where is Ane going?"
      ],
      "correct": 0,
      "options": [
        "Eskolara.",
        "Eskolan.",
        "Eskolatik."
      ],
      "feedback": [
        "Eskolara doa.",
        "Eskolara es el destino.",
        "Eskolara is the destination."
      ]
    },
    "contrastPairs": [
      {
        "use": "Parkera noa.",
        "avoid": "Parkean noa. (helmuga)",
        "reason": [
          "Parkera helmuga da; parkean kokapena.",
          "Parkera expresa destino; parkean ubicación.",
          "Parkera expresses destination; parkean location."
        ]
      }
    ]
  },
  {
    "id": "ukan-edutea",
    "model": [
      {
        "form": "Nik → dut",
        "meaning": [
          "Liburu bat dut.",
          "Tengo un libro.",
          "I have a book."
        ]
      },
      {
        "form": "Zuk → duzu",
        "meaning": [
          "Liburu bat duzu.",
          "Tienes un libro.",
          "You have a book."
        ]
      },
      {
        "form": "Hark → du",
        "meaning": [
          "Liburu bat du.",
          "Tiene un libro.",
          "He / she has a book."
        ]
      },
      {
        "form": "Nik → ditut",
        "meaning": [
          "Bi liburu ditut.",
          "Tengo dos libros.",
          "I have two books."
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Nik hiru arkatz ___.",
        "Completa: Nik hiru arkatz ___.",
        "Complete: Nik hiru arkatz ___."
      ],
      "correct": 2,
      "options": [
        "duzu",
        "dut",
        "ditut"
      ],
      "feedback": [
        "Nik hiru arkatz ditut.",
        "Ditut concuerda aquí con tres lápices.",
        "Ditut agrees with three pencils here."
      ]
    },
    "contrastPairs": [
      {
        "use": "Bi liburu ditut.",
        "avoid": "Bi liburu dut.",
        "reason": [
          "Bi liburu: NOR plurala, eredu honetan ditut.",
          "Dos libros: NOR plural, aquí ditut.",
          "Two books: plural NOR, here ditut."
        ]
      }
    ]
  },
  {
    "id": "artikulua-nor",
    "model": [
      {
        "form": "liburu + a → liburua",
        "meaning": [
          "Bakarra, zehaztua",
          "Singular determinado",
          "Definite singular"
        ]
      },
      {
        "form": "liburu + ak → liburuak",
        "meaning": [
          "Anitz, zehaztua NOR kasuan",
          "Plural determinado en NOR",
          "Definite plural in NOR"
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Zein da NOR plural zehaztua?",
        "¿Cuál es el plural determinado NOR?",
        "Which is the definite NOR plural?"
      ],
      "correct": 0,
      "options": [
        "liburuak",
        "liburua",
        "liburu bat"
      ],
      "feedback": [
        "Liburuak, NOR pluralean.",
        "Liburuak es la forma plural determinada en NOR.",
        "Liburuak is the definite plural NOR form."
      ]
    },
    "contrastPairs": [
      {
        "use": "Bi liburu erosi ditut.",
        "avoid": "Bi liburuak erosi ditut. (bi zehaztugabe adierazteko)",
        "reason": [
          "Bi liburu: zehaztu gabeko kopurua; bi liburuak: biak, jakinak.",
          "Bi liburu: dos libros no determinados; bi liburuak: los dos libros determinados.",
          "Bi liburu: two unspecified books; bi liburuak: the two particular books."
        ]
      }
    ]
  },
  {
    "id": "gustatu-eredua",
    "model": [
      {
        "form": "Sagarra gustatzen zait.",
        "meaning": [
          "Gauza bat",
          "Una cosa",
          "One thing"
        ]
      },
      {
        "form": "Sagarrak gustatzen zaizkit.",
        "meaning": [
          "Gauza batzuk",
          "Varias cosas",
          "Several things"
        ]
      },
      {
        "form": "Zuri sagarra gustatzen zaizu.",
        "meaning": [
          "Zuri",
          "A ti",
          "To you"
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Niri komikiak gustatzen ___.",
        "Completa: Niri komikiak gustatzen ___.",
        "Complete: Niri komikiak gustatzen ___."
      ],
      "correct": 2,
      "options": [
        "zaizu",
        "zait",
        "zaizkit"
      ],
      "feedback": [
        "Niri komikiak gustatzen zaizkit.",
        "Komikiak es plural.",
        "Komikiak is plural."
      ]
    },
    "contrastPairs": [
      {
        "use": "Niri sagarrak gustatzen zaizkit.",
        "avoid": "Niri sagarrak gustatzen zait.",
        "reason": [
          "Sagarrak pluralak dira; zaizkit erabiltzen dugu hemen.",
          "Sagarrak es plural; aquí usamos zaizkit.",
          "Sagarrak is plural; here use zaizkit."
        ]
      }
    ]
  },
  {
    "id": "ezezkoak",
    "model": [
      {
        "form": "Bai → Liburua dut.",
        "meaning": [
          "Baiezkoa",
          "Afirmativa",
          "Affirmative"
        ]
      },
      {
        "form": "Ez → Ez dut liburua.",
        "meaning": [
          "Ezezkoa",
          "Negativa",
          "Negative"
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Eredu neutroa: ez duzu koadernoa?",
        "Modelo neutro: ¿no tienes el cuaderno?",
        "Neutral pattern: don't you have the notebook?"
      ],
      "correct": 0,
      "options": [
        "Ez dut koadernoa.",
        "Dut ez koadernoa.",
        "Ez da koadernoa."
      ],
      "feedback": [
        "Ez dut koadernoa.",
        "Ez dut: negación de posesión.",
        "Ez dut: negative possession."
      ]
    },
    "contrastPairs": [
      {
        "use": "Ez dut liburua.",
        "avoid": "Dut ez liburua.",
        "reason": [
          "Eredu neutro honetan ez laguntzailearen aurrean doa.",
          "En este modelo neutro, ez precede al auxiliar.",
          "In this neutral pattern, ez precedes the auxiliary."
        ]
      }
    ]
  },
  {
    "id": "behar-izan",
    "model": [
      {
        "form": "Ura nahi dut.",
        "meaning": [
          "Nahia",
          "Deseo",
          "Want"
        ]
      },
      {
        "form": "Ura behar dut.",
        "meaning": [
          "Beharra",
          "Necesidad",
          "Need"
        ]
      },
      {
        "form": "Atseden hartu behar dut.",
        "meaning": [
          "Egin beharreko ekintza",
          "Acción necesaria",
          "Necessary action"
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Osatu beharra adierazteko: Atseden hartu ___ dut.",
        "Completa la necesidad: Atseden hartu ___ dut.",
        "Complete the need: Atseden hartu ___ dut."
      ],
      "correct": 1,
      "options": [
        "nahi",
        "behar",
        "gustatu"
      ],
      "feedback": [
        "Atseden hartu behar dut.",
        "Tengo que descansar.",
        "I need to rest."
      ]
    },
    "contrastPairs": [
      {
        "use": "Laguntza behar dut.",
        "avoid": "Laguntza behar naiz.",
        "reason": [
          "Eredu honetan laguntza behar dut erabiltzen dugu.",
          "En este modelo usamos laguntza behar dut.",
          "In this pattern use laguntza behar dut."
        ]
      }
    ]
  },
  {
    "id": "eta-baina-edo",
    "model": [
      {
        "form": "eta",
        "meaning": [
          "Gehitu",
          "Añadir",
          "Add"
        ]
      },
      {
        "form": "baina",
        "meaning": [
          "Kontrastatu",
          "Contrastar",
          "Contrast"
        ]
      },
      {
        "form": "edo",
        "meaning": [
          "Aukera adierazi",
          "Ofrecer una opción",
          "Offer an option"
        ]
      }
    ],
    "version": 1,
    "practice": {
      "prompt": [
        "Euria ari du, ___ kanpora joango gara. Kontrastea adierazi.",
        "Llueve, ___ saldremos. Expresa contraste.",
        "It is raining, ___ we will go out. Express contrast."
      ],
      "correct": 2,
      "options": [
        "edo",
        "eta",
        "baina"
      ],
      "feedback": [
        "Euria ari du, baina kanpora joango gara.",
        "Baina expresa contraste.",
        "Baina expresses contrast."
      ]
    },
    "contrastPairs": [
      {
        "use": "Euria ari du, baina kanpora joan gara.",
        "avoid": "Euria ari du eta kanpora joan gara. (kontrastea adierazteko)",
        "reason": [
          "Baina erabil dezakegu espero zenaren kontrakoa adierazteko.",
          "Baina hace explícito el contraste; eta no es necesariamente incorrecto sin ese objetivo.",
          "Baina makes the contrast explicit; eta is not necessarily wrong without that aim."
        ]
      }
    ]
  }
];
export const getGrammarDetail=(id:string)=>BIRA_GRAMMAR_DETAILS.find(d=>d.id===id);
