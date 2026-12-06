import type { BiraMission, GrammarCard } from './biraCurriculum';
// Original fictional materials. Family terms selected from BIRA-13; independent review pending.
export const EARLY_GRAMMAR:GrammarCard[]=[
{"id":"familia-izenak","category":["Lexikoa","Vocabulario","Vocabulary"],"title":["Senideak","Hermanos y hermanas","Siblings"],"rule":["Eredu tradizionaletan: anaia (mutil baten anaia), arreba (mutil baten ahizpa), ahizpa (neska baten ahizpa), neba (neska baten anaia). Erabileran aldaerak daude.","En los modelos tradicionales: anaia (hermano de un chico), arreba (hermana de un chico), ahizpa (hermana de una chica), neba (hermano de una chica). Hay variación de uso.","In traditional patterns: anaia (a boy's brother), arreba (a boy's sister), ahizpa (a girl's sister), neba (a girl's brother). Usage varies."],"examples":[{"eu":"Peru: Lide nire arreba da.","translation":["Peru: Lide nire arreba da.","Peru: Lide es mi hermana.","Peru: Lide is my sister."]},{"eu":"Lide: Peru nire neba da.","translation":["Lide: Peru nire neba da.","Lide: Peru es mi hermano.","Lide: Peru is my brother."]}],"contrast":["Anai-arrebak: senide horien taldea.","Anai-arrebak permite hablar de los hermanos en conjunto.","Anai-arrebak refers to siblings together."]},
{"id":"gure-zuen-haien","category":["Deklinabidea","Declinación","Declension"],"title":["Gure, zuen, haien","Nuestro, vuestro, su","Our, your, their"],"rule":["Gure, zuen eta haien izenaren aurrean erabil ditzakegu, talde batekiko lotura adierazteko.","Usamos gure, zuen y haien delante del nombre para indicar pertenencia a un grupo.","Use gure, zuen and haien before the noun to indicate a group's possession."],"examples":[{"eu":"Gure albuma da.","translation":["Gure albuma da.","Es nuestro álbum.","It is our album."]},{"eu":"Zuen liburua da.","translation":["Zuen liburua da.","Es vuestro libro.","It is your book."]},{"eu":"Haien argazkia da.","translation":["Haien argazkia da.","Es la foto de ellos.","It is their photograph."]}],"contrast":["Nire liburua / gure liburua.","Mi libro / nuestro libro.","My book / our book."]},
{"id":"noren-izen-bereziak","category":["Deklinabidea","Declinación","Declension"],"title":["Noren? — Izen bereziak","Noren? — Nombres propios","Noren? — Personal names"],"rule":["Noren? galderari erantzuteko, adibidez: Aneren, Maddiren, Ikerren. Izenaren amaieraren arabera aldatzen da forma.","Para responder a noren, usamos formas como Aneren, Maddiren, Ikerren. La forma depende del final del nombre.","To answer noren, use forms such as Aneren, Maddiren, Ikerren. The form depends on the end of the name."],"examples":[{"eu":"Aneren albuma da.","translation":["Aneren albuma da.","Es el álbum de Ane.","It is Ane's album."]},{"eu":"Ikerren poltsa da.","translation":["Ikerren poltsa da.","Es la bolsa de Iker.","It is Iker's bag."]}],"contrast":["Nor? Ane. Noren? Aneren.","¿Quién? Ane. ¿De quién? Aneren.","Who? Ane. Whose? Aneren."]},
{"id":"kokapen-posposizioak","category":["Deklinabidea","Declinación","Declension"],"title":["Ondoan, gainean, azpian","Al lado, encima y debajo","Next to, on, under"],"rule":["Gauzak kokatzeko: mahaiaren gainean, mahaiaren azpian, aulkiaren ondoan. Eredu hauetan -aren forma erabiltzen dugu.","Para localizar objetos: mahaiaren gainean (sobre la mesa), mahaiaren azpian (debajo), aulkiaren ondoan (junto a la silla). Observa -aren.","Locate things with mahaiaren gainean, mahaiaren azpian and aulkiaren ondoan. Notice -aren."],"examples":[{"eu":"Mapa mahaiaren gainean dago.","translation":["Mapa mahaiaren gainean dago.","El mapa está sobre la mesa.","The map is on the table."]},{"eu":"Poltsa aulkiaren azpian dago.","translation":["Poltsa aulkiaren azpian dago.","La bolsa está debajo de la silla.","The bag is under the chair."]}],"contrast":["Mahaiaren gainean ≠ mahaiaren azpian.","Mahaiaren gainean ≠ mahaiaren azpian.","Mahaiaren gainean ≠ mahaiaren azpian."]},
{"id":"egon-dago-daude","category":["Aditzak","Verbos","Verbs"],"title":["Dago / daude","Dago y daude","Dago and daude"],"rule":["Gauza bat dago; gauza batzuk daude. Gu gaude, zuek zaudete, haiek daude.","Para situar cosas: dago con un objeto singular y daude con varios. Gu gaude, zuek zaudete, haiek daude.","For location: dago for a singular thing, daude for several. Gu gaude, zuek zaudete, haiek daude."],"examples":[{"eu":"Liburua gelan dago.","translation":["Liburua gelan dago.","El libro está en la habitación.","The book is in the room."]},{"eu":"Liburuak gelan daude.","translation":["Liburuak gelan daude.","Los libros están en la habitación.","The books are in the room."]}],"contrast":["Giltza bat dago; bi giltza daude.","Giltza bat dago; bi giltza daude.","Giltza bat dago; bi giltza daude."]},
{"id":"eskolako-aginduak","category":["Aditzak","Verbos","Verbs"],"title":["Irakurri, idatzi, ireki","Instrucciones de clase","Classroom instructions"],"rule":["Argibide laburretan partizipioa bakarrik ager daiteke: irakurri, idatzi, ireki, itxi. Aginterako beste formak geroago landuko ditugu.","En instrucciones breves puede aparecer el participio sin auxiliar: irakurri (lee), idatzi (escribe), ireki (abre), itxi (cierra). Estudiaremos otras formas del imperativo más adelante.","Short instructions may use a participle without an auxiliary: irakurri, idatzi, ireki, itxi. Other imperative forms will be studied later."],"examples":[{"eu":"Irakurri mezua.","translation":["Irakurri mezua.","Lee el mensaje.","Read the message."]},{"eu":"Idatzi hitza.","translation":["Idatzi hitza.","Escribe la palabra.","Write the word."]},{"eu":"Ireki koadernoa.","translation":["Ireki koadernoa.","Abre el cuaderno.","Open the notebook."]}],"contrast":["Irakurri mezua! / Mezua irakurri dut.","Una instrucción frente a una acción realizada.","An instruction versus a completed action."]}
];
export const EARLY_ADVENTURES:BiraMission[]=[
{
  "id": "familia-eta-lagunak",
  "version": 1,
  "level": "A1",
  "world": "kostaldea",
  "title": [
    "Familia eta lagunak",
    "Familia y amigos",
    "Family and friends"
  ],
  "goal": [
    "Pertsonaien familia eta lagunak aurkeztu, eta norenak diren gauzak esan.",
    "Presentar a familiares y amigos ficticios e identificar de quién son los objetos.",
    "Introduce fictional relatives and friends and say who things belong to."
  ],
  "prerequisites": [
    "kaixo-bira"
  ],
  "source": {
    "catalog": "BIRA-13-001; Lexikoa Familia eta lagunak: selected common terms; original content",
    "state": "original-adaptation-pending-independent-review",
    "terms": [
      "familia",
      "aita",
      "ama",
      "aitona",
      "amona",
      "guraso",
      "lagun",
      "ikaskide",
      "anaia",
      "arreba",
      "ahizpa",
      "elkarrekin",
      "neba"
    ]
  },
  "steps": [
    {
      "id": "family-start",
      "title": [
        "Album berria",
        "Un álbum nuevo",
        "A new album"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Bira",
          "eu": "Begira! Album bat dago portuan.",
          "translation": [
            "Begira! Album bat dago portuan.",
            "¡Mira! Hay un álbum en el puerto.",
            "Look! There is an album at the harbour."
          ]
        },
        {
          "speaker": "Lide",
          "eu": "Gure albuma da. Peru nire neba da.",
          "translation": [
            "Gure albuma da. Peru nire neba da.",
            "Es nuestro álbum. Peru es mi hermano.",
            "It is our album. Peru is my brother."
          ]
        },
        {
          "speaker": "Peru",
          "eu": "Eta Lide nire arreba da.",
          "translation": [
            "Eta Lide nire arreba da.",
            "Y Lide es mi hermana.",
            "And Lide is my sister."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "familia",
          "gloss": [
            "Senideen taldea",
            "familia",
            "family"
          ]
        },
        {
          "eu": "aita",
          "gloss": [
            "Gurasoa",
            "padre",
            "father"
          ]
        },
        {
          "eu": "ama",
          "gloss": [
            "Gurasoa",
            "madre",
            "mother"
          ]
        },
        {
          "eu": "aitona",
          "gloss": [
            "Guraso baten aita",
            "abuelo",
            "grandfather"
          ]
        },
        {
          "eu": "amona",
          "gloss": [
            "Guraso baten ama",
            "abuela",
            "grandmother"
          ]
        },
        {
          "eu": "guraso",
          "gloss": [
            "Aita edo ama, adibidez",
            "progenitor/a",
            "parent"
          ]
        },
        {
          "eu": "lagun",
          "gloss": [
            "Adiskidea",
            "amigo/a",
            "friend"
          ]
        },
        {
          "eu": "ikaskide",
          "gloss": [
            "Elkarrekin ikasten duen pertsona",
            "compañero/a de clase",
            "classmate"
          ]
        },
        {
          "eu": "anaia",
          "gloss": [
            "Mutil baten anaia",
            "hermano de un chico",
            "a boy's brother"
          ]
        },
        {
          "eu": "arreba",
          "gloss": [
            "Mutil baten arreba",
            "hermana de un chico",
            "a boy's sister"
          ]
        },
        {
          "eu": "ahizpa",
          "gloss": [
            "Neska baten ahizpa",
            "hermana de una chica",
            "a girl's sister"
          ]
        },
        {
          "eu": "neba",
          "gloss": [
            "Neska baten neba",
            "hermano de una chica",
            "a girl's brother"
          ]
        },
        {
          "eu": "elkarrekin",
          "gloss": [
            "Batera",
            "juntos",
            "together"
          ]
        }
      ],
      "help": [
        "Irakurri eta ikasi hitzak.",
        "Lee el diálogo y descubre las palabras.",
        "Read the dialogue and discover the words."
      ]
    },
    {
      "id": "family-siblings",
      "cardId": "familia-izenak",
      "title": [
        "Nor da nor?",
        "Relaciones entre personajes",
        "Character relationships"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "family-plural",
      "cardId": "izan-plural",
      "title": [
        "Taldeko pertsonak",
        "Presentar un grupo",
        "Introduce a group"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "family-possessive",
      "cardId": "gure-zuen-haien",
      "title": [
        "Gure gauzak",
        "Las cosas del grupo",
        "Group belongings"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "family-owner",
      "cardId": "noren-izen-bereziak",
      "title": [
        "Noren albuma?",
        "¿De quién es el álbum?",
        "Whose album?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "family-read-1",
      "title": [
        "Lehen argazkia",
        "La primera fotografía",
        "The first photograph"
      ],
      "prompt": [
        "Nor dago argazkian Peru eta Liderekin?",
        "¿Quién aparece en la foto junto a Peru y Lide?",
        "Who is in the photograph with Peru and Lide?"
      ],
      "sentence": "",
      "options": [
        "Haien aitona",
        "Haien amona",
        "Haien ikaskidea"
      ],
      "correct": "Haien amona",
      "feedback": [
        "Testuko informazioa da.",
        "La respuesta se justifica en el fragmento señalado.",
        "The answer is supported by the highlighted passage."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Bilatu informazioa testuan.",
        "Busca la información en el texto.",
        "Find the information in the text."
      ],
      "reading": {
        "paragraphs": [
          "Lidek albuma ireki du. Lehen argazkian Peru, Lide eta haien amona daude.",
          "Peru: Lide nire arreba da. Lide: Bai, eta Peru nire neba da."
        ],
        "evidence": "Lidek albuma ireki du. Lehen argazkian Peru, Lide eta haien amona daude."
      }
    },
    {
      "id": "family-pick",
      "title": [
        "Peruren arreba",
        "La hermana de Peru",
        "Peru’s sister"
      ],
      "prompt": [
        "Peru mutila da eta Lide haren senidea da, neska. Aukeratu Peruren esaldia.",
        "Peru es un chico y Lide es su hermana. Elige la frase de Peru.",
        "Peru is a boy; Lide is his sister. Choose Peru's sentence."
      ],
      "sentence": "Peru: …",
      "options": [
        "Lide nire neba da.",
        "Lide nire arreba da.",
        "Lide nire anaia da."
      ],
      "correct": "Lide nire arreba da.",
      "feedback": [
        "Lide nire arreba da.",
        "Lide nire arreba da.",
        "Lide nire arreba da."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Gogoratu landutako eredua.",
        "Recuerda el modelo trabajado.",
        "Recall the model you practised."
      ],
      "cardId": "familia-izenak"
    },
    {
      "id": "family-group",
      "title": [
        "Bi lagun",
        "Dos amigos",
        "Two friends"
      ],
      "prompt": [
        "Osatu hutsunea.",
        "Completa el hueco.",
        "Fill in the blank."
      ],
      "sentence": "Gu lagunak ___.",
      "correct": "gara",
      "feedback": [
        "Gu lagunak gara.",
        "Gu lagunak gara.",
        "Gu lagunak gara."
      ],
      "cardId": "izan-plural",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "family-read-2",
      "title": [
        "Argazki galdua",
        "La foto perdida",
        "The missing photo"
      ],
      "prompt": [
        "Zer falta da?",
        "¿Qué falta?",
        "What is missing?"
      ],
      "sentence": "",
      "options": [
        "Argazki bat",
        "Giltza bat",
        "Koaderno bat"
      ],
      "correct": "Argazki bat",
      "feedback": [
        "Testuko informazioa da.",
        "La respuesta se justifica en el fragmento señalado.",
        "The answer is supported by the highlighted passage."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Bilatu informazioa testuan.",
        "Busca la información en el texto.",
        "Find the information in the text."
      ],
      "reading": {
        "paragraphs": [
          "Ane eta Iker portura etorri dira. Ane: Hau gure argazkia da. Baina argazki bat falta da.",
          "Ikerrek gutun bat du. Gutunean hau dago idatzita: «Aneren argazkia Maddiren etxean dago»."
        ],
        "evidence": "Ane eta Iker portura etorri dira. Ane: Hau gure argazkia da. Baina argazki bat falta da."
      }
    },
    {
      "id": "family-gure",
      "title": [
        "Taldearen albuma",
        "El álbum del grupo",
        "The group's album"
      ],
      "prompt": [
        "Erabili gu izenordainari dagokion forma.",
        "Usa el posesivo de gu.",
        "Use the possessive of gu."
      ],
      "sentence": "___ albuma (gu).",
      "correct": "gure",
      "feedback": [
        "Gure albuma.",
        "Gure albuma.",
        "Gure albuma."
      ],
      "cardId": "gure-zuen-haien",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "family-noren",
      "title": [
        "Aneren gauzak",
        "Las cosas de Ane",
        "Ane’s belongings"
      ],
      "prompt": [
        "Idatzi Ane izenaren NOREN forma.",
        "Escribe la forma NOREN de Ane.",
        "Write the NOREN form of Ane."
      ],
      "sentence": "___ albuma (Ane).",
      "correct": "Aneren",
      "feedback": [
        "Aneren albuma.",
        "Aneren albuma.",
        "Aneren albuma."
      ],
      "cardId": "noren-izen-bereziak",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "family-read-3",
      "title": [
        "Bileraren mezua",
        "El mensaje de la reunión",
        "The meeting note"
      ],
      "prompt": [
        "Nora joango dira arratsaldean?",
        "¿Adónde irán por la tarde?",
        "Where will they go in the afternoon?"
      ],
      "sentence": "",
      "options": [
        "Eskolara",
        "Maddiren etxera",
        "Portura"
      ],
      "correct": "Maddiren etxera",
      "feedback": [
        "Testuko informazioa da.",
        "La respuesta se justifica en el fragmento señalado.",
        "The answer is supported by the highlighted passage."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Bilatu informazioa testuan.",
        "Busca la información en el texto.",
        "Find the information in the text."
      ],
      "reading": {
        "paragraphs": [
          "Lidek oharra irakurri du: «Arratsaldean Maddiren etxera joango gara. Han dago falta den argazkia».",
          "Bira: Maddirekin joango gara. Peru: Ongi da! Elkarrekin joango gara."
        ],
        "evidence": "Lidek oharra irakurri du: «Arratsaldean Maddiren etxera joango gara. Han dago falta den argazkia»."
      }
    },
    {
      "id": "family-apply-haien",
      "title": [
        "Beste taldearen argazkia",
        "La foto de otro grupo",
        "The other group’s photo"
      ],
      "prompt": [
        "Erabili haiek izenordainari dagokion forma.",
        "Usa el posesivo de haiek.",
        "Use the possessive of haiek."
      ],
      "sentence": "___ argazkia (haiek).",
      "correct": "haien",
      "feedback": [
        "Haien argazkia.",
        "Haien argazkia.",
        "Haien argazkia."
      ],
      "cardId": "gure-zuen-haien",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "family-apply-owner",
      "title": [
        "Ikerren argazkia",
        "Identifica al dueño",
        "Identify the owner"
      ],
      "prompt": [
        "Argazkia Ikerrena da. Aukeratu izen-sintagma.",
        "La foto pertenece a Iker. Elige el grupo nominal.",
        "The photo belongs to Iker. Choose the noun phrase."
      ],
      "sentence": "…",
      "options": [
        "Ikerren argazkia",
        "Ikerrekin argazkia",
        "Ikerri argazkia"
      ],
      "correct": "Ikerren argazkia",
      "feedback": [
        "Ikerren argazkia.",
        "Ikerren argazkia.",
        "Ikerren argazkia."
      ],
      "kind": "choice",
      "phase": "apply",
      "hint": [
        "Gogoratu landutako eredua.",
        "Recuerda el modelo trabajado.",
        "Recall the model you practised."
      ],
      "cardId": "noren-izen-bereziak"
    }
  ],
  "reviewItems": [
    {
      "id": "family-review-group",
      "prompt": [
        "Osatu hutsunea.",
        "Completa el hueco.",
        "Fill in the blank."
      ],
      "sentence": "Zuek lagunak ___.",
      "correct": "zarete",
      "feedback": [
        "Zuek lagunak zarete.",
        "Zuek lagunak zarete.",
        "Zuek lagunak zarete."
      ],
      "cardId": "izan-plural"
    },
    {
      "id": "family-review-poss",
      "prompt": [
        "Erabili gu izenordainari dagokion forma.",
        "Usa el posesivo de gu.",
        "Use the possessive of gu."
      ],
      "sentence": "___ liburua (gu).",
      "correct": "gure",
      "feedback": [
        "Gure liburua.",
        "Gure liburua.",
        "Gure liburua."
      ],
      "cardId": "gure-zuen-haien"
    },
    {
      "id": "family-review-owner",
      "prompt": [
        "Idatzi Maddi izenaren NOREN forma.",
        "Escribe la forma NOREN de Maddi.",
        "Write the NOREN form of Maddi."
      ],
      "sentence": "___ poltsa (Maddi).",
      "correct": "Maddiren",
      "feedback": [
        "Maddiren poltsa.",
        "Maddiren poltsa.",
        "Maddiren poltsa."
      ],
      "cardId": "noren-izen-bereziak"
    }
  ]
},
{
  "id": "etxea",
  "version": 1,
  "level": "A1",
  "world": "kostaldea",
  "title": [
    "Etxea",
    "La casa",
    "Home"
  ],
  "goal": [
    "Gela bat deskribatu eta gauzak non dauden adierazi.",
    "Describir una habitación y localizar objetos.",
    "Describe a room and locate objects."
  ],
  "prerequisites": [
    "familia-eta-lagunak"
  ],
  "source": {
    "catalog": "BIRA-13 a1-03; existing Bira grammar; original household examples",
    "state": "original-adaptation-pending-independent-review",
    "terms": [
      "etxea",
      "gela",
      "sukaldea",
      "mahaia",
      "aulkia",
      "atea",
      "leihoa",
      "argazkia",
      "kutxa"
    ]
  },
  "steps": [
    {
      "id": "home-start",
      "title": [
        "Maddiren etxea",
        "La casa de Maddi",
        "Maddi’s house"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Maddi",
          "eu": "Ongi etorri! Hau gure etxea da.",
          "translation": [
            "Ongi etorri! Hau gure etxea da.",
            "¡Bienvenidos! Esta es nuestra casa.",
            "Welcome! This is our home."
          ]
        },
        {
          "speaker": "Bira",
          "eu": "Non dago argazkia?",
          "translation": [
            "Non dago argazkia?",
            "¿Dónde está la foto?",
            "Where is the photograph?"
          ]
        },
        {
          "speaker": "Maddi",
          "eu": "Gelan dago. Begiratu mahaiaren ondoan.",
          "translation": [
            "Gelan dago. Begiratu mahaiaren ondoan.",
            "Está en la habitación. Mira junto a la mesa.",
            "It is in the room. Look beside the table."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "etxea",
          "gloss": [
            "Bizitzeko lekua",
            "casa",
            "house"
          ]
        },
        {
          "eu": "gela",
          "gloss": [
            "Etxeko espazio bat",
            "habitación",
            "room"
          ]
        },
        {
          "eu": "sukaldea",
          "gloss": [
            "Janaria prestatzeko lekua",
            "cocina",
            "kitchen"
          ]
        },
        {
          "eu": "mahaia",
          "gloss": [
            "Altzari bat",
            "mesa",
            "table"
          ]
        },
        {
          "eu": "aulkia",
          "gloss": [
            "Esertzeko altzaria",
            "silla",
            "chair"
          ]
        },
        {
          "eu": "atea",
          "gloss": [
            "Sartzeko eta irteteko",
            "puerta",
            "door"
          ]
        },
        {
          "eu": "leihoa",
          "gloss": [
            "Argia sartzeko",
            "ventana",
            "window"
          ]
        },
        {
          "eu": "argazkia",
          "gloss": [
            "Irudia",
            "fotografía",
            "photograph"
          ]
        },
        {
          "eu": "kutxa",
          "gloss": [
            "Gauzak gordetzeko ontzia",
            "caja",
            "box"
          ]
        }
      ],
      "help": [
        "Irakurri eta ikasi hitzak.",
        "Lee el diálogo y descubre las palabras.",
        "Read the dialogue and discover the words."
      ]
    },
    {
      "id": "home-article",
      "cardId": "artikulua-nor",
      "title": [
        "Gauza bat edo gehiago",
        "Uno o varios objetos",
        "One or several objects"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "home-position",
      "cardId": "kokapen-posposizioak",
      "title": [
        "Non dago?",
        "¿Dónde está?",
        "Where is it?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "home-egon",
      "cardId": "egon-dago-daude",
      "title": [
        "Dago edo daude",
        "Una cosa o varias",
        "One thing or several"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "home-adj",
      "cardId": "izenondoak-deskribatu",
      "title": [
        "Nolakoa da gela?",
        "Describe la habitación",
        "Describe the room"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "home-read-1",
      "title": [
        "Gela urdina",
        "La habitación azul",
        "The blue room"
      ],
      "prompt": [
        "Non dago poltsa?",
        "¿Dónde está la bolsa?",
        "Where is the bag?"
      ],
      "sentence": "",
      "options": [
        "Mahaiaren gainean",
        "Aulkiaren azpian",
        "Sukaldean"
      ],
      "correct": "Aulkiaren azpian",
      "feedback": [
        "Testuko informazioa da.",
        "La respuesta se justifica en el fragmento señalado.",
        "The answer is supported by the highlighted passage."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Bilatu informazioa testuan.",
        "Busca la información en el texto.",
        "Find the information in the text."
      ],
      "reading": {
        "paragraphs": [
          "Bira gelan dago. Gelan mahai bat eta bi aulki daude. Leihoa handia da.",
          "Mahaiaren gainean liburu bat dago. Aulkiaren azpian poltsa bat dago. Argazkia ez dago han."
        ],
        "evidence": "Mahaiaren gainean liburu bat dago. Aulkiaren azpian poltsa bat dago. Argazkia ez dago han."
      }
    },
    {
      "id": "home-plural",
      "title": [
        "Bi aulki",
        "Dos sillas",
        "Two chairs"
      ],
      "prompt": [
        "Osatu hutsunea.",
        "Completa el hueco.",
        "Fill in the blank."
      ],
      "sentence": "Bi aulki ___.",
      "correct": "daude",
      "feedback": [
        "Bi aulki daude.",
        "Bi aulki daude.",
        "Bi aulki daude."
      ],
      "cardId": "egon-dago-daude",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "home-color",
      "title": [
        "Leihoaren deskribapena",
        "Descripción de una ventana",
        "Describe a window"
      ],
      "prompt": [
        "Aukeratu leiho handi jakin bat izendatzeko eredua.",
        "Elige el modelo para «la ventana grande».",
        "Choose the pattern for “the big window”."
      ],
      "sentence": "…",
      "options": [
        "Leiho handia",
        "Leihoa handi bat",
        "Handi leihoa"
      ],
      "correct": "Leiho handia",
      "feedback": [
        "Leiho handia.",
        "Leiho handia.",
        "Leiho handia."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Gogoratu landutako eredua.",
        "Recuerda el modelo trabajado.",
        "Recall the model you practised."
      ],
      "cardId": "izenondoak-deskribatu"
    },
    {
      "id": "home-read-2",
      "title": [
        "Sukaldeko kutxa",
        "La caja de la cocina",
        "The kitchen box"
      ],
      "prompt": [
        "Zenbat argazki daude kutxan?",
        "¿Cuántas fotografías hay en la caja?",
        "How many photographs are in the box?"
      ],
      "sentence": "",
      "options": [
        "Bat",
        "Bi",
        "Hiru"
      ],
      "correct": "Bi",
      "feedback": [
        "Testuko informazioa da.",
        "La respuesta se justifica en el fragmento señalado.",
        "The answer is supported by the highlighted passage."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Bilatu informazioa testuan.",
        "Busca la información en el texto.",
        "Find the information in the text."
      ],
      "reading": {
        "paragraphs": [
          "Maddi sukaldera doa. Mahaiaren ondoan kutxa berde bat dago. Kutxa irekita dago.",
          "Kutxan bi argazki daude. Batek eskola erakusten du. Bestean Ane eta Iker ageri dira."
        ],
        "evidence": "Kutxan bi argazki daude. Batek eskola erakusten du. Bestean Ane eta Iker ageri dira."
      }
    },
    {
      "id": "home-under",
      "title": [
        "Kutxaren kokapena",
        "La ubicación de la caja",
        "The location of the box"
      ],
      "prompt": [
        "Kutxa mahaiaren beheko aldean dagoela adierazi.",
        "Indica que la caja está debajo de la mesa.",
        "Say the box is under the table."
      ],
      "sentence": "Kutxa mahaiaren ___ dago.",
      "correct": "azpian",
      "feedback": [
        "Kutxa mahaiaren azpian dago.",
        "Kutxa mahaiaren azpian dago.",
        "Kutxa mahaiaren azpian dago."
      ],
      "cardId": "kokapen-posposizioak",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "home-article-use",
      "title": [
        "Gelako liburuak",
        "Los libros de la habitación",
        "The books in the room"
      ],
      "prompt": [
        "Idatzi liburu izenaren NOR plural mugatua.",
        "Escribe el plural determinado NOR de liburu.",
        "Write the definite NOR plural of liburu."
      ],
      "sentence": "___ gelan daude. (liburu)",
      "correct": "Liburuak",
      "feedback": [
        "Liburuak gelan daude.",
        "Liburuak gelan daude.",
        "Liburuak gelan daude."
      ],
      "cardId": "artikulua-nor",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "home-read-3",
      "title": [
        "Argazkiaren atzean",
        "Detrás de la fotografía",
        "Behind the photograph"
      ],
      "prompt": [
        "Non dago hurrengo pista?",
        "¿Dónde está la siguiente pista?",
        "Where is the next clue?"
      ],
      "sentence": "",
      "options": [
        "Liburutegian",
        "Sukaldean",
        "Portuan"
      ],
      "correct": "Liburutegian",
      "feedback": [
        "Testuko informazioa da.",
        "La respuesta se justifica en el fragmento señalado.",
        "The answer is supported by the highlighted passage."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Bilatu informazioa testuan.",
        "Busca la información en el texto.",
        "Find the information in the text."
      ],
      "reading": {
        "paragraphs": [
          "Birak eskolako argazkia hartu du. Atzean mezu txiki bat dago: «Bihar eskolara etorri. Liburutegian beste pista bat dago».",
          "Maddi: Gaur etxean gaude, baina bihar eskolara joango gara. Bira pozik dago."
        ],
        "evidence": "Birak eskolako argazkia hartu du. Atzean mezu txiki bat dago: «Bihar eskolara etorri. Liburutegian beste pista bat dago»."
      }
    },
    {
      "id": "home-apply-location",
      "title": [
        "Beste gela bat",
        "Una habitación nueva",
        "A new room"
      ],
      "prompt": [
        "Liburua mahaiaren goiko aldean dago. Osatu esaldia.",
        "Completa para decir que el libro está encima de la mesa.",
        "Complete to say the book is on the table."
      ],
      "sentence": "Liburua mahaiaren ___ dago.",
      "correct": "gainean",
      "feedback": [
        "Liburua mahaiaren gainean dago.",
        "Liburua mahaiaren gainean dago.",
        "Liburua mahaiaren gainean dago."
      ],
      "cardId": "kokapen-posposizioak",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "home-apply-verb",
      "title": [
        "Gela berriko objektuak",
        "Objetos de una nueva habitación",
        "Objects in a new room"
      ],
      "prompt": [
        "Osatu hutsunea.",
        "Completa el hueco.",
        "Fill in the blank."
      ],
      "sentence": "Giltzak gelan ___.",
      "correct": "daude",
      "feedback": [
        "Giltzak gelan daude.",
        "Giltzak gelan daude.",
        "Giltzak gelan daude."
      ],
      "cardId": "egon-dago-daude",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    }
  ],
  "reviewItems": [
    {
      "id": "home-review-position",
      "prompt": [
        "Adierazi giltza aulkiaren ondoan dagoela.",
        "Indica que la llave está junto a la silla.",
        "Say the key is next to the chair."
      ],
      "sentence": "Giltza aulkiaren ___ dago.",
      "correct": "ondoan",
      "feedback": [
        "Giltza aulkiaren ondoan dago.",
        "Giltza aulkiaren ondoan dago.",
        "Giltza aulkiaren ondoan dago."
      ],
      "cardId": "kokapen-posposizioak"
    },
    {
      "id": "home-review-singular",
      "prompt": [
        "Osatu hutsunea.",
        "Completa el hueco.",
        "Fill in the blank."
      ],
      "sentence": "Poltsa gelan ___.",
      "correct": "dago",
      "feedback": [
        "Poltsa gelan dago.",
        "Poltsa gelan dago.",
        "Poltsa gelan dago."
      ],
      "cardId": "egon-dago-daude"
    },
    {
      "id": "home-review-plural",
      "prompt": [
        "Idatzi liburu izenaren NOR plural mugatua.",
        "Escribe el plural determinado NOR de liburu.",
        "Write the definite NOR plural of liburu."
      ],
      "sentence": "___ mahaiaren gainean daude.",
      "correct": "Liburuak",
      "feedback": [
        "Liburuak mahaiaren gainean daude.",
        "Liburuak mahaiaren gainean daude.",
        "Liburuak mahaiaren gainean daude."
      ],
      "cardId": "artikulua-nor"
    }
  ]
},
{
  "id": "eskola",
  "version": 1,
  "level": "A1",
  "world": "kostaldea",
  "title": [
    "Eskola",
    "La escuela",
    "School"
  ],
  "goal": [
    "Eskolako argibideak ulertu eta ekintzen egileak adierazi.",
    "Comprender instrucciones de clase y expresar quién realiza una acción.",
    "Understand classroom instructions and express who performs an action."
  ],
  "prerequisites": [
    "etxea"
  ],
  "source": {
    "catalog": "BIRA-13 a1-04; existing Bira NOR-NORK and questions; original classroom examples",
    "state": "original-adaptation-pending-independent-review",
    "terms": [
      "eskola",
      "ikaslea",
      "irakaslea",
      "ikasgela",
      "liburua",
      "koadernoa",
      "arkatza",
      "motxila",
      "liburutegia"
    ]
  },
  "steps": [
    {
      "id": "school-start",
      "title": [
        "Eskolara iritsi gara",
        "Llegamos a la escuela",
        "We arrive at school"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Ane",
          "eu": "Ongi etorri eskolara!",
          "translation": [
            "Ongi etorri eskolara!",
            "¡Bienvenidos a la escuela!",
            "Welcome to school!"
          ]
        },
        {
          "speaker": "Iker",
          "eu": "Nire ikaskideak gelan daude.",
          "translation": [
            "Nire ikaskideak gelan daude.",
            "Mis compañeros están en el aula.",
            "My classmates are in the classroom."
          ]
        },
        {
          "speaker": "Bira",
          "eu": "Irakurri mezua, mesedez.",
          "translation": [
            "Irakurri mezua, mesedez.",
            "Lee el mensaje, por favor.",
            "Read the message, please."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "eskola",
          "gloss": [
            "Ikasteko lekua",
            "escuela",
            "school"
          ]
        },
        {
          "eu": "ikaslea",
          "gloss": [
            "Ikasten duen pertsona",
            "alumno/a",
            "student"
          ]
        },
        {
          "eu": "irakaslea",
          "gloss": [
            "Irakasten duen pertsona",
            "profesor/a",
            "teacher"
          ]
        },
        {
          "eu": "ikasgela",
          "gloss": [
            "Ikasteko gela",
            "aula",
            "classroom"
          ]
        },
        {
          "eu": "liburua",
          "gloss": [
            "Irakurtzeko",
            "libro",
            "book"
          ]
        },
        {
          "eu": "koadernoa",
          "gloss": [
            "Idazteko",
            "cuaderno",
            "notebook"
          ]
        },
        {
          "eu": "arkatza",
          "gloss": [
            "Idazteko tresna",
            "lápiz",
            "pencil"
          ]
        },
        {
          "eu": "motxila",
          "gloss": [
            "Bizkarrean eramateko poltsa",
            "mochila",
            "backpack"
          ]
        },
        {
          "eu": "liburutegia",
          "gloss": [
            "Liburuen lekua",
            "biblioteca",
            "library"
          ]
        }
      ],
      "help": [
        "Irakurri eta ikasi hitzak.",
        "Lee el diálogo y descubre las palabras.",
        "Read the dialogue and discover the words."
      ]
    },
    {
      "id": "school-actions",
      "cardId": "nor-nork-ekintzak",
      "title": [
        "Nork egiten du?",
        "¿Quién realiza la acción?",
        "Who does the action?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "school-commands",
      "cardId": "eskolako-aginduak",
      "title": [
        "Irakaslearen argibideak",
        "Instrucciones del profesor",
        "Teacher’s instructions"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "school-questions",
      "cardId": "zer-nork-galderak",
      "title": [
        "Zer? Nork?",
        "Preguntar por la acción",
        "Ask about an action"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "school-have",
      "cardId": "ukan-edutea",
      "title": [
        "Zer dugu?",
        "Lo que tenemos",
        "What we have"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "school-read-1",
      "title": [
        "Arbelaren mezua",
        "El mensaje de la pizarra",
        "The board message"
      ],
      "prompt": [
        "Zein hitz idatzi behar dute?",
        "¿Qué palabra tienen que escribir?",
        "Which word must they write?"
      ],
      "sentence": "",
      "options": [
        "eskola",
        "laguna",
        "liburua"
      ],
      "correct": "laguna",
      "feedback": [
        "Testuko informazioa da.",
        "La respuesta se justifica en el fragmento señalado.",
        "The answer is supported by the highlighted passage."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Bilatu informazioa testuan.",
        "Busca la información en el texto.",
        "Find the information in the text."
      ],
      "reading": {
        "paragraphs": [
          "Arbelean ohar bat dago: «Ireki koadernoa. Idatzi hitza: laguna».",
          "Anek koadernoa ireki du. Ikerrek laguna hitza idatzi du. Birak oharra irakurri du."
        ],
        "evidence": "Arbelean ohar bat dago: «Ireki koadernoa. Idatzi hitza: laguna»."
      }
    },
    {
      "id": "school-command",
      "title": [
        "Zabaldu koadernoa",
        "La instrucción correcta",
        "The correct instruction"
      ],
      "prompt": [
        "Aukeratu koadernoa irekitzeko argibidea.",
        "Elige la instrucción que significa «abre el cuaderno».",
        "Choose the instruction meaning “open the notebook”."
      ],
      "sentence": "…",
      "options": [
        "Itxi koadernoa.",
        "Ireki koadernoa.",
        "Irakurri mezua."
      ],
      "correct": "Ireki koadernoa.",
      "feedback": [
        "Ireki koadernoa.",
        "Ireki koadernoa.",
        "Ireki koadernoa."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Gogoratu landutako eredua.",
        "Recuerda el modelo trabajado.",
        "Recall the model you practised."
      ],
      "cardId": "eskolako-aginduak"
    },
    {
      "id": "school-agent",
      "title": [
        "Irakurlearen izena",
        "El nombre de quien lee",
        "The reader’s name"
      ],
      "prompt": [
        "Idatzi Iker izenaren NORK forma.",
        "Escribe la forma NORK de Iker.",
        "Write the NORK form of Iker."
      ],
      "sentence": "___ mezua irakurri du. (Iker)",
      "correct": "Ikerrek",
      "feedback": [
        "Ikerrek mezua irakurri du.",
        "Ikerrek mezua irakurri du.",
        "Ikerrek mezua irakurri du."
      ],
      "cardId": "nor-nork-ekintzak",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "school-read-2",
      "title": [
        "Liburutegiko mahaia",
        "La mesa de la biblioteca",
        "The library table"
      ],
      "prompt": [
        "Zer hartu du Anek?",
        "¿Qué ha cogido Ane?",
        "What has Ane taken?"
      ],
      "sentence": "",
      "options": [
        "Liburu bat",
        "Bi koaderno",
        "Arkatz bat"
      ],
      "correct": "Liburu bat",
      "feedback": [
        "Testuko informazioa da.",
        "La respuesta se justifica en el fragmento señalado.",
        "The answer is supported by the highlighted passage."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Bilatu informazioa testuan.",
        "Busca la información en el texto.",
        "Find the information in the text."
      ],
      "reading": {
        "paragraphs": [
          "Liburutegian hiru liburu daude. Anek liburu bat hartu du. Ikerrek bi koaderno ditu.",
          "Liburuaren barruan ohar bat dago. Oharrean hau dago: «Bilatu liburu urdina»."
        ],
        "evidence": "Liburutegian hiru liburu daude. Anek liburu bat hartu du. Ikerrek bi koaderno ditu."
      }
    },
    {
      "id": "school-have-two",
      "title": [
        "Eskolako koadernoak",
        "Los cuadernos de clase",
        "Classroom notebooks"
      ],
      "prompt": [
        "Osatu hutsunea.",
        "Completa el hueco.",
        "Fill in the blank."
      ],
      "sentence": "Nik bi koaderno ___.",
      "correct": "ditut",
      "feedback": [
        "Nik bi koaderno ditut.",
        "Nik bi koaderno ditut.",
        "Nik bi koaderno ditut."
      ],
      "cardId": "ukan-edutea",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "school-ask",
      "title": [
        "Galdera berria",
        "Una pregunta nueva",
        "A new question"
      ],
      "prompt": [
        "Anek liburua hartu du. Egilea galdetu nahi dugu.",
        "Ane ha cogido el libro. Queremos preguntar quién lo ha hecho.",
        "Ane took the book. Ask who did it."
      ],
      "sentence": "…",
      "options": [
        "Zer hartu du Anek?",
        "Nork hartu du liburua?",
        "Non dago liburua?"
      ],
      "correct": "Nork hartu du liburua?",
      "feedback": [
        "Nork hartu du liburua? — Anek.",
        "Nork hartu du liburua? — Anek.",
        "Nork hartu du liburua? — Anek."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Gogoratu landutako eredua.",
        "Recuerda el modelo trabajado.",
        "Recall the model you practised."
      ],
      "cardId": "zer-nork-galderak"
    },
    {
      "id": "school-read-3",
      "title": [
        "Liburu urdina",
        "El libro azul",
        "The blue book"
      ],
      "prompt": [
        "Zer dago liburu urdinaren barruan?",
        "¿Qué hay dentro del libro azul?",
        "What is inside the blue book?"
      ],
      "sentence": "",
      "options": [
        "Marrazki bat",
        "Giltza bat",
        "Argazki bat"
      ],
      "correct": "Marrazki bat",
      "feedback": [
        "Testuko informazioa da.",
        "La respuesta se justifica en el fragmento señalado.",
        "The answer is supported by the highlighted passage."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Bilatu informazioa testuan.",
        "Busca la información en el texto.",
        "Find the information in the text."
      ],
      "reading": {
        "paragraphs": [
          "Birak liburu urdina ireki du. Barruan marrazki bat dago: erloju bat, eguzkia eta eguneko jarduerak.",
          "Anek oharra irakurri du: «Bihar gure eguna antolatuko dugu». Bira: Zer egiten dugu goizean?"
        ],
        "evidence": "Birak liburu urdina ireki du. Barruan marrazki bat dago: erloju bat, eguzkia eta eguneko jarduerak."
      }
    },
    {
      "id": "school-apply-agent",
      "title": [
        "Mezu berria",
        "Un mensaje nuevo",
        "A new message"
      ],
      "prompt": [
        "Idatzi Maddi izenaren NORK forma.",
        "Escribe la forma NORK de Maddi.",
        "Write the NORK form of Maddi."
      ],
      "sentence": "___ mezua idatzi du. (Maddi)",
      "correct": "Maddik",
      "feedback": [
        "Maddik mezua idatzi du.",
        "Maddik mezua idatzi du.",
        "Maddik mezua idatzi du."
      ],
      "cardId": "nor-nork-ekintzak",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    },
    {
      "id": "school-apply-objects",
      "title": [
        "Arkatzak",
        "Los lápices",
        "Pencils"
      ],
      "prompt": [
        "Osatu hutsunea.",
        "Completa el hueco.",
        "Fill in the blank."
      ],
      "sentence": "Zuk bi arkatz ___.",
      "correct": "dituzu",
      "feedback": [
        "Zuk bi arkatz dituzu.",
        "Zuk bi arkatz dituzu.",
        "Zuk bi arkatz dituzu."
      ],
      "cardId": "ukan-edutea",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Begiratu landutako ereduei.",
        "Recuerda los modelos.",
        "Recall the patterns."
      ]
    }
  ],
  "reviewItems": [
    {
      "id": "school-review-instruction",
      "prompt": [
        "Osatu liburua irakurtzeko argibidea.",
        "Completa la instrucción «lee el libro».",
        "Complete the instruction “read the book”."
      ],
      "sentence": "___ liburua.",
      "correct": "Irakurri",
      "feedback": [
        "Irakurri liburua.",
        "Irakurri liburua.",
        "Irakurri liburua."
      ],
      "cardId": "eskolako-aginduak"
    },
    {
      "id": "school-review-agent",
      "prompt": [
        "Idatzi Ane izenaren NORK forma.",
        "Escribe la forma NORK de Ane.",
        "Write the NORK form of Ane."
      ],
      "sentence": "___ atea ireki du. (Ane)",
      "correct": "Anek",
      "feedback": [
        "Anek atea ireki du.",
        "Anek atea ireki du.",
        "Anek atea ireki du."
      ],
      "cardId": "nor-nork-ekintzak"
    },
    {
      "id": "school-review-aux",
      "prompt": [
        "Osatu hutsunea.",
        "Completa el hueco.",
        "Fill in the blank."
      ],
      "sentence": "Hark bi liburu ___.",
      "correct": "ditu",
      "feedback": [
        "Hark bi liburu ditu.",
        "Hark bi liburu ditu.",
        "Hark bi liburu ditu."
      ],
      "cardId": "ukan-edutea"
    }
  ]
}
];
