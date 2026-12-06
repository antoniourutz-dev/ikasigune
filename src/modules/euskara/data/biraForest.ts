import type { GrammarCard, Copy } from './biraCurriculum';
import type { BankExercise } from './biraBank';
export type ForestTopic='izan-plurala'|'non'|'nora';
export const FOREST_GRAMMAR:GrammarCard[]=[
  {
    "id": "izan-plural",
    "category": [
      "Aditzak",
      "Verbos",
      "Verbs"
    ],
    "title": [
      "Izan: gu, zuek, haiek",
      "Izan en plural",
      "Plural forms of izan"
    ],
    "rule": [
      "Gu gara, zuek zarete, haiek dira. Pertsona bat baino gehiago aurkezteko erabil ditzakegu.",
      "Para presentar a varias personas: gu gara, zuek zarete, haiek dira.",
      "To introduce more than one person: gu gara, zuek zarete, haiek dira."
    ],
    "examples": [
      {
        "eu": "Gu lagunak gara.",
        "translation": [
          "Gu lagunak gara.",
          "Somos amigos.",
          "We are friends."
        ]
      },
      {
        "eu": "Zuek Lide eta Peru zarete.",
        "translation": [
          "Zuek Lide eta Peru zarete.",
          "Vosotros sois Lide y Peru.",
          "You are Lide and Peru."
        ]
      },
      {
        "eu": "Haiek lagunak dira.",
        "translation": [
          "Haiek lagunak dira.",
          "Ellos son amigos.",
          "They are friends."
        ]
      }
    ],
    "contrast": [
      "Ni naiz, baina gu gara; bera da, baina haiek dira.",
      "Ni naiz, pero gu gara; bera da, pero haiek dira.",
      "Ni naiz, but gu gara; bera da, but haiek dira."
    ]
  },
  {
    "id": "non-egon",
    "category": [
      "Deklinabidea",
      "Declinación",
      "Declension"
    ],
    "title": [
      "Non? — Lekua",
      "Non? — ¿Dónde?",
      "Non? — Where?"
    ],
    "rule": [
      "Non galderak lekua adierazten du. Izen arrunt mugatu singularretan, adibidez: etxean, basoan, portuan. Egon aditzarekin: ni nago, zu zaude, bera dago.",
      "Non pregunta por el lugar. Con estos nombres comunes en singular determinado usamos etxean, basoan, portuan. Con egon: ni nago, zu zaude, bera dago.",
      "Non asks about location. With these definite singular common nouns: etxean, basoan, portuan. With egon: ni nago, zu zaude, bera dago."
    ],
    "examples": [
      {
        "eu": "Ni portuan nago.",
        "translation": [
          "Ni portuan nago.",
          "Estoy en el puerto.",
          "I am at the harbour."
        ]
      },
      {
        "eu": "Zu basoan zaude.",
        "translation": [
          "Zu basoan zaude.",
          "Estás en el bosque.",
          "You are in the forest."
        ]
      },
      {
        "eu": "Maddi etxean dago.",
        "translation": [
          "Maddi etxean dago.",
          "Maddi está en casa.",
          "Maddi is at home."
        ]
      }
    ],
    "contrast": [
      "Ane liburutegian dago. Non dago Ane? Liburutegian.",
      "Ane está en la biblioteca: liburutegian. Non pregunta por su ubicación.",
      "Ane is at the library: liburutegian. Non asks about her location."
    ]
  },
  {
    "id": "nora-helmuga",
    "category": [
      "Deklinabidea",
      "Declinación",
      "Declension"
    ],
    "title": [
      "Nora? — Helmuga",
      "Nora? — ¿Adónde?",
      "Nora? — Where to?"
    ],
    "rule": [
      "Nora galderak helmuga adierazten du. Izen arrunt mugatu singularren adibideak: etxera, basora, portura. Joan aditzarekin: ni noa, zu zoaz, bera doa, gu goaz.",
      "Nora pregunta por el destino. Ejemplos con nombres comunes en singular determinado: etxera, basora, portura. Con joan: ni noa, zu zoaz, bera doa, gu goaz.",
      "Nora asks about the destination. Examples with definite singular common nouns: etxera, basora, portura. With joan: ni noa, zu zoaz, bera doa, gu goaz."
    ],
    "examples": [
      {
        "eu": "Ni etxera noa.",
        "translation": [
          "Ni etxera noa.",
          "Voy a casa.",
          "I am going home."
        ]
      },
      {
        "eu": "Maddi basora doa.",
        "translation": [
          "Maddi basora doa.",
          "Maddi va al bosque.",
          "Maddi is going to the forest."
        ]
      },
      {
        "eu": "Gu plazara goaz.",
        "translation": [
          "Gu plazara goaz.",
          "Vamos a la plaza.",
          "We are going to the square."
        ]
      }
    ],
    "contrast": [
      "Basoan nago: non? Basora noa: nora? Mugimendua egoteak ez du beti helmuga adierazten: basoan ibili naiz.",
      "Basoan nago: estoy en el bosque. Basora noa: voy al bosque. El movimiento dentro de un lugar no implica destino: basoan ibili naiz.",
      "Basoan nago: I am in the forest. Basora noa: I am going to the forest. Movement inside a place is not necessarily a destination: basoan ibili naiz."
    ]
  }
];
export const FOREST_TOPICS:{id:ForestTopic;title:Copy;cardId:string}[]=[
  {
    "id": "izan-plurala",
    "title": [
      "Izan: gu, zuek, haiek",
      "Izan en plural",
      "Plural forms of izan"
    ],
    "cardId": "izan-plural"
  },
  {
    "id": "non",
    "title": [
      "Non? — Lekua",
      "Non? — ¿Dónde?",
      "Non? — Where?"
    ],
    "cardId": "non-egon"
  },
  {
    "id": "nora",
    "title": [
      "Nora? — Helmuga",
      "Nora? — ¿Adónde?",
      "Nora? — Where to?"
    ],
    "cardId": "nora-helmuga"
  }
];
export const FOREST_SOURCE="hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5";
export const FOREST_SOURCE_NOTE="Reviewed Hitzbira patterns for plural NOR, location and destination; original child-oriented examples and exercises.";
export const FOREST_BANK:BankExercise[]=[
  {
    "id": "forest-plural-discover",
    "version": 1,
    "topic": "izan-plurala",
    "cardId": "izan-plural",
    "mechanic": "dialogue",
    "title": [
      "Lagunak batera",
      "Amigos juntos",
      "Friends together"
    ],
    "prompt": [
      "Aukeratu taldearen aurkezpena.",
      "Elige cómo se presenta el grupo.",
      "Choose how the group introduces itself."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Gu lagunak gara.",
      "Gu lagunak gara.",
      "Gu lagunak gara."
    ],
    "options": [
      {
        "id": "o0",
        "label": [
          "Gu lagunak gara.",
          "Gu lagunak gara.",
          "Gu lagunak gara."
        ]
      },
      {
        "id": "o1",
        "label": [
          "Gu lagunak da.",
          "Gu lagunak da.",
          "Gu lagunak da."
        ]
      },
      {
        "id": "o2",
        "label": [
          "Gu lagunak naiz.",
          "Gu lagunak naiz.",
          "Gu lagunak naiz."
        ]
      }
    ],
    "correct": "o0",
    "model": "Gu gara · Zuek zarete · Haiek dira",
    "format": "choice",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "discover",
      "difficulty": 1,
      "competency": "gramatika",
      "concept": "izan-plurala",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-plural-match",
    "version": 1,
    "topic": "izan-plurala",
    "cardId": "izan-plural",
    "mechanic": "match",
    "title": [
      "Pertsona eta adizkia",
      "Personas en plural",
      "Plural persons"
    ],
    "prompt": [
      "Lotu bikote egokiak.",
      "Relaciona cada elemento con su pareja correcta.",
      "Match each element with its correct partner."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Gu gara; zuek zarete; haiek dira.",
      "Gu gara; zuek zarete; haiek dira.",
      "Gu gara; zuek zarete; haiek dira."
    ],
    "unique": true,
    "rows": [
      {
        "id": "r0",
        "label": "Gu",
        "expected": "o0"
      },
      {
        "id": "r1",
        "label": "Zuek",
        "expected": "o1"
      },
      {
        "id": "r2",
        "label": "Haiek",
        "expected": "o2"
      }
    ],
    "options": [
      {
        "id": "o2",
        "label": [
          "dira",
          "dira",
          "dira"
        ]
      },
      {
        "id": "o1",
        "label": [
          "zarete",
          "zarete",
          "zarete"
        ]
      },
      {
        "id": "o0",
        "label": [
          "gara",
          "gara",
          "gara"
        ]
      }
    ],
    "format": "select",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "practice",
      "difficulty": 1,
      "competency": "gramatika",
      "concept": "izan-plurala",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-plural-fill",
    "version": 1,
    "topic": "izan-plurala",
    "cardId": "izan-plural",
    "mechanic": "cloze",
    "title": [
      "Hiru talde",
      "Tres grupos",
      "Three groups"
    ],
    "prompt": [
      "Osatu adizkiak.",
      "Completa las formas de izan.",
      "Complete the forms of izan."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Gu gara. Zuek zarete. Haiek dira.",
      "Gu gara. Zuek zarete. Haiek dira.",
      "Gu gara. Zuek zarete. Haiek dira."
    ],
    "fields": [
      {
        "id": "a",
        "label": "Gu lagunak ___.",
        "accepted": [
          "gara"
        ]
      },
      {
        "id": "b",
        "label": "Zuek ikasleak ___.",
        "accepted": [
          "zarete"
        ]
      },
      {
        "id": "c",
        "label": "Haiek lagunak ___.",
        "accepted": [
          "dira"
        ]
      }
    ],
    "format": "fill",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "reinforce",
      "difficulty": 2,
      "competency": "gramatika",
      "concept": "izan-plurala",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-plural-fix",
    "version": 1,
    "topic": "izan-plurala",
    "cardId": "izan-plural",
    "mechanic": "correct",
    "title": [
      "Taldearen esaldia",
      "La frase del grupo",
      "The group's sentence"
    ],
    "prompt": [
      "Zuzendu adizkia bakarrik.",
      "Corrige únicamente el verbo y escribe la frase completa.",
      "Correct only the verb and write the full sentence."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Gu lagunak gara.",
      "Gu lagunak gara.",
      "Gu lagunak gara."
    ],
    "model": "Gu lagunak dira.",
    "accepted": [
      "Gu lagunak gara."
    ],
    "format": "write",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "reinforce",
      "difficulty": 3,
      "competency": "idazmena",
      "concept": "izan-plurala",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-plural-check-person",
    "version": 1,
    "topic": "izan-plurala",
    "cardId": "izan-plural",
    "mechanic": "dialogue",
    "title": [
      "Beste bi pertsona",
      "Otras dos personas",
      "Two other people"
    ],
    "prompt": [
      "Bi laguni buruz ari zara. Aukeratu esaldia.",
      "Hablas sobre otros dos amigos. Elige la frase.",
      "You are talking about two other friends. Choose the sentence."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Haiek lagunak dira.",
      "Haiek lagunak dira.",
      "Haiek lagunak dira."
    ],
    "options": [
      {
        "id": "o0",
        "label": [
          "Haiek lagunak gara.",
          "Haiek lagunak gara.",
          "Haiek lagunak gara."
        ]
      },
      {
        "id": "o1",
        "label": [
          "Haiek lagunak dira.",
          "Haiek lagunak dira.",
          "Haiek lagunak dira."
        ]
      },
      {
        "id": "o2",
        "label": [
          "Haiek lagunak zarete.",
          "Haiek lagunak zarete.",
          "Haiek lagunak zarete."
        ]
      }
    ],
    "correct": "o1",
    "format": "choice",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "check",
      "difficulty": 2,
      "competency": "gramatika",
      "concept": "izan-plurala",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-plural-check-group",
    "version": 1,
    "topic": "izan-plurala",
    "cardId": "izan-plural",
    "mechanic": "cloze",
    "title": [
      "Taldearen aurkezpena",
      "Presentación del grupo",
      "Introducing the group"
    ],
    "prompt": [
      "Osatu bi adizkiak.",
      "Completa las dos formas verbales.",
      "Complete both verb forms."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Gu gara; zuek zarete.",
      "Gu gara; zuek zarete.",
      "Gu gara; zuek zarete."
    ],
    "fields": [
      {
        "id": "a",
        "label": "Gu Lide eta Peru ___.",
        "accepted": [
          "gara"
        ]
      },
      {
        "id": "b",
        "label": "Zuek Ane eta Iker ___.",
        "accepted": [
          "zarete"
        ]
      }
    ],
    "format": "fill",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "check",
      "difficulty": 2,
      "competency": "gramatika",
      "concept": "izan-plurala",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-non-discover",
    "version": 1,
    "topic": "non",
    "cardId": "non-egon",
    "mechanic": "dialogue",
    "title": [
      "Non dago Bira?",
      "¿Dónde está Bira?",
      "Where is Bira?"
    ],
    "prompt": [
      "Aukeratu basoan dagoen Biraren esaldia.",
      "Elige cómo decir que Bira está en el bosque.",
      "Choose how to say Bira is in the forest."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Bira basoan dago.",
      "Bira basoan dago.",
      "Bira basoan dago."
    ],
    "options": [
      {
        "id": "o0",
        "label": [
          "Bira basora doa.",
          "Bira basora doa.",
          "Bira basora doa."
        ]
      },
      {
        "id": "o1",
        "label": [
          "Bira basoan dago.",
          "Bira basoan dago.",
          "Bira basoan dago."
        ]
      },
      {
        "id": "o2",
        "label": [
          "Bira etxean dago.",
          "Bira etxean dago.",
          "Bira etxean dago."
        ]
      }
    ],
    "correct": "o1",
    "model": "Non? etxean · basoan · portuan",
    "format": "choice",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "discover",
      "difficulty": 1,
      "competency": "gramatika",
      "concept": "non",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-non-match",
    "version": 1,
    "topic": "non",
    "cardId": "non-egon",
    "mechanic": "match",
    "title": [
      "Lekuak eta formak",
      "Lugares y formas",
      "Places and forms"
    ],
    "prompt": [
      "Lotu bikote egokiak.",
      "Relaciona cada elemento con su pareja correcta.",
      "Match each element with its correct partner."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Etxean, basoan, portuan.",
      "Etxean, basoan, portuan.",
      "Etxean, basoan, portuan."
    ],
    "unique": true,
    "rows": [
      {
        "id": "r0",
        "label": "etxea",
        "expected": "o0"
      },
      {
        "id": "r1",
        "label": "basoa",
        "expected": "o1"
      },
      {
        "id": "r2",
        "label": "portua",
        "expected": "o2"
      }
    ],
    "options": [
      {
        "id": "o2",
        "label": [
          "portuan",
          "portuan",
          "portuan"
        ]
      },
      {
        "id": "o1",
        "label": [
          "basoan",
          "basoan",
          "basoan"
        ]
      },
      {
        "id": "o0",
        "label": [
          "etxean",
          "etxean",
          "etxean"
        ]
      }
    ],
    "format": "select",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "practice",
      "difficulty": 1,
      "competency": "gramatika",
      "concept": "non",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-non-egon",
    "version": 1,
    "topic": "non",
    "cardId": "non-egon",
    "mechanic": "cloze",
    "title": [
      "Non daude pertsonaiak?",
      "¿Dónde están los personajes?",
      "Where are the characters?"
    ],
    "prompt": [
      "Osatu egon aditzaren formak.",
      "Completa las formas de egon.",
      "Complete the forms of egon."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Ni nago; zu zaude; Maddi dago.",
      "Ni nago; zu zaude; Maddi dago.",
      "Ni nago; zu zaude; Maddi dago."
    ],
    "fields": [
      {
        "id": "a",
        "label": "Ni etxean ___.",
        "accepted": [
          "nago"
        ]
      },
      {
        "id": "b",
        "label": "Zu basoan ___.",
        "accepted": [
          "zaude"
        ]
      },
      {
        "id": "c",
        "label": "Maddi portuan ___.",
        "accepted": [
          "dago"
        ]
      }
    ],
    "format": "fill",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "reinforce",
      "difficulty": 2,
      "competency": "gramatika",
      "concept": "non",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-non-fix",
    "version": 1,
    "topic": "non",
    "cardId": "non-egon",
    "mechanic": "correct",
    "title": [
      "Kokapena zuzendu",
      "Corrige la ubicación",
      "Correct the location"
    ],
    "prompt": [
      "Esan Maddi etxean dagoela, non galderari erantzunez. Aldatu lekuaren forma bakarrik.",
      "Corrige solo la forma del lugar para indicar que Maddi está en casa.",
      "Correct only the place form to say Maddi is at home."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Maddi etxean dago.",
      "Maddi etxean dago.",
      "Maddi etxean dago."
    ],
    "model": "Maddi etxera dago.",
    "accepted": [
      "Maddi etxean dago."
    ],
    "format": "write",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "reinforce",
      "difficulty": 3,
      "competency": "idazmena",
      "concept": "non",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-non-check-library",
    "version": 1,
    "topic": "non",
    "cardId": "non-egon",
    "mechanic": "dialogue",
    "title": [
      "Liburutegiko laguna",
      "En la biblioteca",
      "At the library"
    ],
    "prompt": [
      "Liburutegia da Aneren kokalekua. Aukeratu esaldi zuzena.",
      "Ane está en la biblioteca. Elige la frase correcta.",
      "Ane is at the library. Choose the correct sentence."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Ane liburutegian dago.",
      "Ane liburutegian dago.",
      "Ane liburutegian dago."
    ],
    "options": [
      {
        "id": "o0",
        "label": [
          "Ane liburutegira doa.",
          "Ane liburutegira doa.",
          "Ane liburutegira doa."
        ]
      },
      {
        "id": "o1",
        "label": [
          "Ane basoan dago.",
          "Ane basoan dago.",
          "Ane basoan dago."
        ]
      },
      {
        "id": "o2",
        "label": [
          "Ane liburutegian dago.",
          "Ane liburutegian dago.",
          "Ane liburutegian dago."
        ]
      }
    ],
    "correct": "o2",
    "format": "choice",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "check",
      "difficulty": 2,
      "competency": "gramatika",
      "concept": "non",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-non-check-egon",
    "version": 1,
    "topic": "non",
    "cardId": "non-egon",
    "mechanic": "cloze",
    "title": [
      "Bi kokapen",
      "Dos ubicaciones",
      "Two locations"
    ],
    "prompt": [
      "Osatu egon aditzaren formak.",
      "Completa las formas de egon.",
      "Complete the forms of egon."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Ni nago; Bira dago.",
      "Ni nago; Bira dago.",
      "Ni nago; Bira dago."
    ],
    "fields": [
      {
        "id": "a",
        "label": "Ni basoan ___.",
        "accepted": [
          "nago"
        ]
      },
      {
        "id": "b",
        "label": "Bira etxean ___.",
        "accepted": [
          "dago"
        ]
      }
    ],
    "format": "fill",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "check",
      "difficulty": 2,
      "competency": "gramatika",
      "concept": "non",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-nora-discover",
    "version": 1,
    "topic": "nora",
    "cardId": "nora-helmuga",
    "mechanic": "dialogue",
    "title": [
      "Bidaia hasi",
      "Comienza el viaje",
      "Start the journey"
    ],
    "prompt": [
      "Aukeratu basora doan pertsonaren esaldia.",
      "Elige la frase de quien va al bosque.",
      "Choose the sentence of someone going to the forest."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Basora noa.",
      "Basora noa.",
      "Basora noa."
    ],
    "options": [
      {
        "id": "o0",
        "label": [
          "Basoan nago.",
          "Basoan nago.",
          "Basoan nago."
        ]
      },
      {
        "id": "o1",
        "label": [
          "Basora noa.",
          "Basora noa.",
          "Basora noa."
        ]
      },
      {
        "id": "o2",
        "label": [
          "Portuan nago.",
          "Portuan nago.",
          "Portuan nago."
        ]
      }
    ],
    "correct": "o1",
    "model": "Non? basoan · Nora? basora",
    "format": "choice",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "discover",
      "difficulty": 1,
      "competency": "gramatika",
      "concept": "nora",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-nora-match",
    "version": 1,
    "topic": "nora",
    "cardId": "nora-helmuga",
    "mechanic": "match",
    "title": [
      "Helmugak",
      "Destinos",
      "Destinations"
    ],
    "prompt": [
      "Lotu bikote egokiak.",
      "Relaciona cada elemento con su pareja correcta.",
      "Match each element with its correct partner."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Etxera, basora, portura.",
      "Etxera, basora, portura.",
      "Etxera, basora, portura."
    ],
    "unique": true,
    "rows": [
      {
        "id": "r0",
        "label": "etxea",
        "expected": "o0"
      },
      {
        "id": "r1",
        "label": "basoa",
        "expected": "o1"
      },
      {
        "id": "r2",
        "label": "portua",
        "expected": "o2"
      }
    ],
    "options": [
      {
        "id": "o2",
        "label": [
          "portura",
          "portura",
          "portura"
        ]
      },
      {
        "id": "o1",
        "label": [
          "basora",
          "basora",
          "basora"
        ]
      },
      {
        "id": "o0",
        "label": [
          "etxera",
          "etxera",
          "etxera"
        ]
      }
    ],
    "format": "select",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "practice",
      "difficulty": 1,
      "competency": "gramatika",
      "concept": "nora",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-nora-joan",
    "version": 1,
    "topic": "nora",
    "cardId": "nora-helmuga",
    "mechanic": "cloze",
    "title": [
      "Bidea aukeratu",
      "Elige el camino",
      "Choose the way"
    ],
    "prompt": [
      "Osatu joan aditzaren formak.",
      "Completa las formas de joan.",
      "Complete the forms of joan."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Ni noa; zu zoaz; gu goaz.",
      "Ni noa; zu zoaz; gu goaz.",
      "Ni noa; zu zoaz; gu goaz."
    ],
    "fields": [
      {
        "id": "a",
        "label": "Ni etxera ___.",
        "accepted": [
          "noa"
        ]
      },
      {
        "id": "b",
        "label": "Zu basora ___.",
        "accepted": [
          "zoaz"
        ]
      },
      {
        "id": "c",
        "label": "Gu plazara ___.",
        "accepted": [
          "goaz"
        ]
      }
    ],
    "format": "fill",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "reinforce",
      "difficulty": 2,
      "competency": "gramatika",
      "concept": "nora",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-nora-fix",
    "version": 1,
    "topic": "nora",
    "cardId": "nora-helmuga",
    "mechanic": "correct",
    "title": [
      "Helmuga zuzendu",
      "Corrige el destino",
      "Correct the destination"
    ],
    "prompt": [
      "Portua da helmuga. Aldatu lekuaren forma bakarrik.",
      "El puerto es el destino. Corrige únicamente la forma del lugar.",
      "The harbour is the destination. Correct only the place form."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Maddi portura doa.",
      "Maddi portura doa.",
      "Maddi portura doa."
    ],
    "model": "Maddi portuan doa.",
    "accepted": [
      "Maddi portura doa."
    ],
    "format": "write",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "reinforce",
      "difficulty": 3,
      "competency": "idazmena",
      "concept": "nora",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-nora-check-place",
    "version": 1,
    "topic": "nora",
    "cardId": "nora-helmuga",
    "mechanic": "dialogue",
    "title": [
      "Plazarako bidea",
      "Camino a la plaza",
      "The way to the square"
    ],
    "prompt": [
      "Plaza da gure helmuga. Aukeratu esaldi egokia.",
      "Vamos hacia la plaza. Elige la frase que expresa ese destino.",
      "We are going to the square. Choose the sentence expressing that destination."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Gu plazara goaz.",
      "Gu plazara goaz.",
      "Gu plazara goaz."
    ],
    "options": [
      {
        "id": "o0",
        "label": [
          "Gu plazan gaude.",
          "Gu plazan gaude.",
          "Gu plazan gaude."
        ]
      },
      {
        "id": "o1",
        "label": [
          "Gu plazara goaz.",
          "Gu plazara goaz.",
          "Gu plazara goaz."
        ]
      },
      {
        "id": "o2",
        "label": [
          "Gu portura goaz.",
          "Gu portura goaz.",
          "Gu portura goaz."
        ]
      }
    ],
    "correct": "o1",
    "format": "choice",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "check",
      "difficulty": 2,
      "competency": "gramatika",
      "concept": "nora",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  },
  {
    "id": "forest-nora-check-contrast",
    "version": 1,
    "topic": "nora",
    "cardId": "nora-helmuga",
    "mechanic": "cloze",
    "title": [
      "Lekua ala helmuga?",
      "¿Lugar o destino?",
      "Location or destination?"
    ],
    "prompt": [
      "Osatu etxea eta basoa hitzen formak, esaldiaren esanahiaren arabera.",
      "Completa las formas de etxea y basoa según el significado de cada frase.",
      "Complete the forms of etxea and basoa according to the meaning of each sentence."
    ],
    "hint": [
      "Begiratu landutako ereduari.",
      "Recuerda el modelo trabajado.",
      "Recall the model you practised."
    ],
    "feedback": [
      "Maddi etxean dago. Maddi basora doa.",
      "Maddi etxean dago. Maddi basora doa.",
      "Maddi etxean dago. Maddi basora doa."
    ],
    "fields": [
      {
        "id": "a",
        "label": "Non? Maddi ___ dago. (etxea)",
        "accepted": [
          "etxean"
        ]
      },
      {
        "id": "b",
        "label": "Nora? Maddi ___ doa. (basoa)",
        "accepted": [
          "basora"
        ]
      }
    ],
    "format": "fill",
    "bank": {
      "level": "A1",
      "missionId": "kaixo-bira",
      "role": "check",
      "difficulty": 2,
      "competency": "gramatika",
      "concept": "nora",
      "source": [
        "hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#a1a2-k2-i2,A1-3-8,A1-5-5"
      ]
    }
  }
];
