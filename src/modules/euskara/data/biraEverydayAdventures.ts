import type { BiraMission, GrammarCard } from './biraCurriculum';
// BIRA-15: original fictional examples. Common lexical lemmas selected from four reviewed draft groups in Lexikoa (read-only inventory 2026-12-06). No private definitions or original exercises copied. Independent review pending.
export const EVERYDAY_GRAMMAR:GrammarCard[]=[
{"id":"maiztasuna-ordena","category":["Denbora","Tiempo","Time"],"title":["Maiztasuna eta ordena","Frecuencia y secuencia","Frequency and sequence"],"rule":["Ohiturak kokatzeko: egunero, beti, normalean, askotan, batzuetan eta gutxitan. Gertakariak ordenatzeko: lehenik, gero eta azkenean. Hitz horiek ez dute kokapen bakar eta nahitaezkorik esaldian.","Para expresar frecuencia usamos egunero (cada día), beti (siempre), normalean (normalmente), askotan (a menudo), batzuetan (a veces) y gutxitan (pocas veces). Para ordenar acciones: lehenik, gero, azkenean. No tienen una única posición obligatoria.","Use egunero (every day), beti (always), normalean (usually), askotan (often), batzuetan (sometimes) and gutxitan (rarely) for frequency. Order events with lehenik, gero and azkenean. Their sentence position is not fixed."],"examples":[{"eu":"Egunero gosaltzen dut.","translation":["Egunero gosaltzen dut.","Desayuno todos los días.","I have breakfast every day."]},{"eu":"Batzuetan etxean bazkaltzen dut.","translation":["Batzuetan etxean bazkaltzen dut.","A veces como en casa.","Sometimes I have lunch at home."]},{"eu":"Lehenik gosaltzen dut; gero, eskolara joaten naiz.","translation":["Lehenik gosaltzen dut; gero, eskolara joaten naiz.","Primero desayuno; después voy a la escuela.","First I have breakfast; then I go to school."]}],"contrast":["Egunero: egun guztietan. Batzuetan: ez beti.","Egunero: todos los días. Batzuetan: a veces, no siempre.","Egunero: every day. Batzuetan: sometimes, not always."]},
{"id":"orduak-noiz","category":["Denbora","Tiempo","Time"],"title":["Zer ordu da? Noiz?","La hora y el momento","Clock time and when"],"rule":["Ordu osoak landuko ditugu: zazpiak dira (07:00), zortziak dira (08:00), bederatziak dira (09:00). Ekintzaren ordua: zazpietan, zortzietan, bederatzietan. Noiz? Goizean, eguerdian, arratsaldean edo gauean.","Practicamos horas enteras: zazpiak dira (07:00), zortziak dira (08:00), bederatziak dira (09:00). Para decir a qué hora sucede algo: zazpietan, zortzietan, bederatzietan. También goizean, eguerdian, arratsaldean y gauean.","Practise whole hours: zazpiak dira (07:00), zortziak dira (08:00), bederatziak dira (09:00). For the time an action happens: zazpietan, zortzietan, bederatzietan. Also goizean, eguerdian, arratsaldean, gauean."],"examples":[{"eu":"Zortziak dira.","translation":["Zortziak dira.","Son las ocho.","It is eight o'clock."]},{"eu":"Zazpietan esnatzen naiz.","translation":["Zazpietan esnatzen naiz.","Me despierto a las siete.","I wake up at seven."]},{"eu":"Hamabietan bazkaltzen dut.","translation":["Hamabietan bazkaltzen dut.","Como a las doce.","I have lunch at twelve."]}],"contrast":["Zer ordu da? Zortziak dira. Noiz? Zortzietan.","¿Qué hora es? Son las ocho. ¿A qué hora? A las ocho.","What time is it? Eight o'clock. When? At eight."]},
{"id":"gustatu-eredua","category":["Aditzak","Verbos","Verbs"],"title":["Gustatzen zait / zaizkit","Expresar gustos","Express likes"],"rule":["Gustatu aditzarekin gustuko dugun gauza NOR da eta esperientzia duen pertsona NORI. Adibideetan: niri sagarra gustatzen zait; niri sagarrak gustatzen zaizkit; zuri sagarra gustatzen zaizu.","Con gustatu, lo que gusta va en NOR y la persona que experimenta el gusto en NORI. Modelo: niri sagarra gustatzen zait; niri sagarrak gustatzen zaizkit; zuri sagarra gustatzen zaizu.","With gustatu, the thing liked is NOR and the person who likes it is NORI. Patterns: niri sagarra gustatzen zait; niri sagarrak gustatzen zaizkit; zuri sagarra gustatzen zaizu."],"examples":[{"eu":"Niri gazta gustatzen zait.","translation":["Niri gazta gustatzen zait.","Me gusta el queso.","I like cheese."]},{"eu":"Niri sagarrak gustatzen zaizkit.","translation":["Niri sagarrak gustatzen zaizkit.","Me gustan las manzanas.","I like apples."]},{"eu":"Zuri zopa gustatzen zaizu.","translation":["Zuri zopa gustatzen zaizu.","Te gusta la sopa.","You like soup."]}],"contrast":["Gauza singularra: zait. Gauzak pluralean: zaizkit, niri buruz ari bagara.","Para hablar de mis gustos: zait con sujeto singular, zaizkit con sujeto plural.","For my likes: zait with a singular subject, zaizkit with a plural subject."]},
{"id":"nahi-izan-eskaerak","category":["Aditzak","Verbos","Verbs"],"title":["Nahi dut / nahi ditut","Deseos y peticiones","Wants and requests"],"rule":["Zerbait nahi dugula esateko: sagar bat nahi dut; bi sagar nahi ditut. Mesedez hitza erabil dezakegu eskaera adeitsu batean. Beste pertsonari: Zer nahi duzu?","Para expresar lo que queremos: sagar bat nahi dut (quiero una manzana); bi sagar nahi ditut (quiero dos). Mesedez permite formular una petición cortés. Para preguntar: Zer nahi duzu?","To express wants: sagar bat nahi dut (I want an apple); bi sagar nahi ditut (I want two). Use mesedez in a polite request. Ask: Zer nahi duzu?"],"examples":[{"eu":"Ur pixka bat nahi dut, mesedez.","translation":["Ur pixka bat nahi dut, mesedez.","Quiero un poco de agua, por favor.","I'd like some water, please."]},{"eu":"Bi sagar nahi ditut.","translation":["Bi sagar nahi ditut.","Quiero dos manzanas.","I want two apples."]},{"eu":"Zer nahi duzu? — Gazta nahi dut.","translation":["Zer nahi duzu? — Gazta nahi dut.","¿Qué quieres? — Quiero queso.","What would you like? — I'd like cheese."]}],"contrast":["Sagarra gustatzen zait: gustua. Sagar bat nahi dut: eskaera edo nahia.","Gustatzen zait expresa gusto; nahi dut expresa deseo o petición.","Gustatzen zait expresses a like; nahi dut expresses a want or request."]},
{"id":"zenbakiak-hamaika-hogei","category":["Izenak eta zenbakiak","Nombres y números","Nouns and numbers"],"title":["Hamaikatik hogeira","Cantidades: del once al veinte","Quantities: eleven to twenty"],"rule":["11 hamaika; 12 hamabi; 13 hamahiru; 14 hamalau; 15 hamabost; 16 hamasei; 17 hamazazpi; 18 hemezortzi; 19 hemeretzi; 20 hogei. Zenbaki zehatzik gabe: sagar batzuk, ur pixka bat.","11 hamaika; 12 hamabi; 13 hamahiru; 14 hamalau; 15 hamabost; 16 hamasei; 17 hamazazpi; 18 hemezortzi; 19 hemeretzi; 20 hogei. Para cantidades no exactas: sagar batzuk (algunas manzanas), ur pixka bat (un poco de agua).","11 hamaika; 12 hamabi; 13 hamahiru; 14 hamalau; 15 hamabost; 16 hamasei; 17 hamazazpi; 18 hemezortzi; 19 hemeretzi; 20 hogei. For non-exact amounts: sagar batzuk (some apples), ur pixka bat (some water)."],"examples":[{"eu":"Hamabi sagar daude.","translation":["Hamabi sagar daude.","Hay doce manzanas.","There are twelve apples."]},{"eu":"Hemezortzi arrautza daude.","translation":["Hemezortzi arrautza daude.","Hay dieciocho huevos.","There are eighteen eggs."]},{"eu":"Ur pixka bat nahi dut.","translation":["Ur pixka bat nahi dut.","Quiero un poco de agua.","I'd like some water."]}],"contrast":["Sagar bat / bi sagar / hamabi sagar / sagar batzuk.","Una, dos, doce o algunas manzanas.","One, two, twelve or some apples."]},
{"id":"garraiobidea-z","category":["Deklinabidea","Declinación","Declension"],"title":["Nola? — Garraiobidea","Medios de transporte","Means of transport"],"rule":["Nola joan? Garraiobidea adierazteko: autobusez, trenez, bizikletaz, autoz, oinez. Non egon? Autobusean edo trenean. -z formak beste erabilera batzuk ere baditu.","Para decir cómo vamos: autobusez (en autobús), trenez (en tren), bizikletaz (en bicicleta), autoz (en coche), oinez (a pie). Para decir dónde estamos: autobusean, trenean. -z también tiene otros usos.","To describe how we travel: autobusez (by bus), trenez (by train), bizikletaz (by bicycle), autoz (by car), oinez (on foot). Location: autobusean, trenean. -z has other uses too."],"examples":[{"eu":"Autobusez noa eskolara.","translation":["Autobusez noa eskolara.","Voy a la escuela en autobús.","I go to school by bus."]},{"eu":"Oinez goaz plazara.","translation":["Oinez goaz plazara.","Vamos a la plaza a pie.","We walk to the square."]},{"eu":"Trenean nago.","translation":["Trenean nago.","Estoy en el tren.","I am on the train."]}],"contrast":["Autobusez: nola? Autobusean: non?","Autobusez: ¿cómo? Autobusean: ¿dónde?","Autobusez: how? Autobusean: where?"]},
{"id":"norabideak","category":["Joskerak","Construcción de frases","Sentence building"],"title":["Zuzen, ezkerrera, eskuinera","Indicaciones de dirección","Giving directions"],"rule":["Bidea adierazteko argibide laburrak: jarraitu zuzen, biratu ezkerrera, biratu eskuinera, zeharkatu zubia. Norabideari eta ekintzari erreparatu.","Para indicar el camino: jarraitu zuzen (sigue recto), biratu ezkerrera (gira a la izquierda), biratu eskuinera (gira a la derecha), zeharkatu zubia (cruza el puente).","To give directions: jarraitu zuzen (go straight), biratu ezkerrera (turn left), biratu eskuinera (turn right), zeharkatu zubia (cross the bridge)."],"examples":[{"eu":"Jarraitu zuzen.","translation":["Jarraitu zuzen.","Sigue recto.","Go straight."]},{"eu":"Biratu ezkerrera.","translation":["Biratu ezkerrera.","Gira a la izquierda.","Turn left."]},{"eu":"Zeharkatu zubia eta biratu eskuinera.","translation":["Zeharkatu zubia eta biratu eskuinera.","Cruza el puente y gira a la derecha.","Cross the bridge and turn right."]}],"contrast":["Ezkerrean: kokapena. Ezkerrera: norabidea.","Ezkerrean indica ubicación; ezkerrera, dirección.","Ezkerrean indicates location; ezkerrera, direction."]},
{"id":"aste-egunak-noiz","category":["Denbora","Tiempo","Time"],"title":["Asteko egunak","Los días de la semana","Days of the week"],"rule":["Egunak: astelehen, astearte, asteazken, ostegun, ostiral, larunbat, igande. Egun jakin batean: astelehenean, asteartean, asteazkenean, ostegunean, ostiralean, larunbatean, igandean. Ohitura: astelehenetan, adibidez.","Días: astelehen, astearte, asteazken, ostegun, ostiral, larunbat, igande. Para un día concreto: astelehenean, asteartean, asteazkenean, ostegunean, ostiralean, larunbatean, igandean. Para hábitos: astelehenetan, por ejemplo.","Days: astelehen, astearte, asteazken, ostegun, ostiral, larunbat, igande. On a specific day: astelehenean, asteartean, asteazkenean, ostegunean, ostiralean, larunbatean, igandean. For repeated habits: astelehenetan, for example."],"examples":[{"eu":"Gaur astelehena da.","translation":["Gaur astelehena da.","Hoy es lunes.","Today is Monday."]},{"eu":"Ostiralean plazara joango gara.","translation":["Ostiralean plazara joango gara.","Iremos a la plaza el viernes.","We will go to the square on Friday."]},{"eu":"Astelehenetan eskolara joaten naiz.","translation":["Astelehenetan eskolara joaten naiz.","Los lunes voy a la escuela.","On Mondays I go to school."]}],"contrast":["Astelehenean: astelehen jakin batean. Astelehenetan: ohitura.","Astelehenean: un lunes concreto. Astelehenetan: los lunes.","Astelehenean: on a particular Monday. Astelehenetan: on Mondays."]},
{"id":"hilabeteak-data","category":["Denbora","Tiempo","Time"],"title":["Hilabeteak eta data","Meses y fechas","Months and dates"],"rule":["Datak idazteko ereduak: urtarrilaren 8an, martxoaren 12an, maiatzaren 20an, abenduaren 6an. Noiz? galderari erantzuten diote. Hilabeteak letra xehez idazten ditugu esaldiaren barruan.","Modelo de fecha: urtarrilaren 8an (el 8 de enero), martxoaren 12an, maiatzaren 20an, abenduaren 6an. Responde a noiz? Escribimos los meses en minúscula dentro de la frase.","Date patterns: urtarrilaren 8an (on 8 January), martxoaren 12an, maiatzaren 20an, abenduaren 6an. They answer noiz? Months are lowercase inside a sentence."],"examples":[{"eu":"Martxoaren 12an da txangoa.","translation":["Martxoaren 12an da txangoa.","La excursión es el 12 de marzo.","The excursion is on 12 March."]},{"eu":"Maiatzaren 20an da jaia.","translation":["Maiatzaren 20an da jaia.","La fiesta es el 20 de mayo.","The festival is on 20 May."]},{"eu":"Abenduaren 6an gaude.","translation":["Abenduaren 6an gaude.","Estamos a 6 de diciembre.","It is 6 December."]}],"contrast":["Hilabetea: martxoa. Data: martxoaren 12an.","Mes: marzo. Fecha: el 12 de marzo.","Month: March. Date: on 12 March."]},
{"id":"eguraldia-ereduak","category":["Joskerak","Construcción de frases","Sentence building"],"title":["Zer eguraldi egiten du?","Hablar del tiempo","Talk about the weather"],"rule":["Eguraldia deskribatzeko ereduak: euria egiten du, elurra egiten du, hotz egiten du, bero egiten du, haizea dabil, hodeiak daude, eguzkia dago. Egoera bakoitzak bere egitura du.","Modelos para describir el tiempo: euria egiten du (llueve), elurra egiten du (nieva), hotz egiten du (hace frío), bero egiten du (hace calor), haizea dabil (hace viento), hodeiak daude (hay nubes), eguzkia dago (hace sol).","Weather patterns: euria egiten du (it rains), elurra egiten du (it snows), hotz egiten du (it is cold), bero egiten du (it is hot), haizea dabil (it is windy), hodeiak daude (it is cloudy), eguzkia dago (it is sunny)."],"examples":[{"eu":"Gaur euria egiten du.","translation":["Gaur euria egiten du.","Hoy llueve.","It is raining today."]},{"eu":"Neguan hotz egiten du askotan.","translation":["Neguan hotz egiten du askotan.","En invierno hace frío a menudo.","It is often cold in winter."]},{"eu":"Gaur hodeiak daude, baina ez du euririk egiten.","translation":["Gaur hodeiak daude, baina ez du euririk egiten.","Hoy hay nubes, pero no llueve.","There are clouds today, but it is not raining."]}],"contrast":["Euria egiten du. Hodeiak daude. Ez dugu aditz bera erabiltzen egoera guztietan.","Cada situación tiene su modelo; no usamos el mismo verbo para todas.","Each situation has its own pattern; we do not use the same verb for every one."]}
];
export const EVERYDAY_ADVENTURES:BiraMission[]=[
{
  "id": "eguneroko-bizimodua",
  "version": 1,
  "level": "A1",
  "world": "kostaldea",
  "title": [
    "Eguneroko bizimodua",
    "Vida cotidiana",
    "Everyday life"
  ],
  "goal": [
    "Eguneko ohiturak kontatu, orduak adierazi eta jarduerak ordenatu.",
    "Contar rutinas, indicar horas y ordenar acciones.",
    "Describe routines, say when things happen and order activities."
  ],
  "prerequisites": [
    "eskola"
  ],
  "source": {
    "catalog": "BIRA-13; Lexikoa/Eguneroko bizimodua (approved draft common lemmas); original child-oriented examples",
    "state": "original-adaptation-pending-independent-review",
    "terms": [
      "esnatu",
      "jaiki",
      "jantzi",
      "gosaldu",
      "joan",
      "goiz",
      "ordu",
      "minutu",
      "eguerdi",
      "bazkaldu",
      "arratsalde",
      "afaldu",
      "atseden hartu",
      "lo egin",
      "egunero",
      "batzuetan",
      "gero",
      "normalean"
    ]
  },
  "steps": [
    {
      "id": "daily-morning",
      "title": [
        "Goizeko plana",
        "El plan de la mañana",
        "The morning plan"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Bira",
          "eu": "Gaur gure eguna antolatu behar dugu!",
          "translation": [
            "Gaur gure eguna antolatu behar dugu!",
            "¡Hoy tenemos que organizar nuestro día!",
            "Today we need to plan our day!"
          ]
        },
        {
          "speaker": "Ane",
          "eu": "Zazpietan esnatzen naiz eta zortzietan gosaltzen dut.",
          "translation": [
            "Zazpietan esnatzen naiz eta zortzietan gosaltzen dut.",
            "Me despierto a las siete y desayuno a las ocho.",
            "I wake up at seven and have breakfast at eight."
          ]
        },
        {
          "speaker": "Iker",
          "eu": "Bederatzietan eskolara joaten naiz.",
          "translation": [
            "Bederatzietan eskolara joaten naiz.",
            "Voy a la escuela a las nueve.",
            "I go to school at nine."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "esnatu",
          "gloss": [
            "Goizean esnatzen naiz.",
            "despertarse",
            "wake up"
          ]
        },
        {
          "eu": "jaiki",
          "gloss": [
            "Ohetik jaiki.",
            "levantarse",
            "get up"
          ]
        },
        {
          "eu": "jantzi",
          "gloss": [
            "Arropa jantzi.",
            "vestirse",
            "get dressed"
          ]
        },
        {
          "eu": "gosaldu",
          "gloss": [
            "Goizean gosaldu.",
            "desayunar",
            "have breakfast"
          ]
        },
        {
          "eu": "joan",
          "gloss": [
            "Eskolara joan.",
            "ir",
            "go"
          ]
        },
        {
          "eu": "goiz",
          "gloss": [
            "Goizean.",
            "mañana",
            "morning"
          ]
        },
        {
          "eu": "ordu",
          "gloss": [
            "Zer ordu da?",
            "hora",
            "hour"
          ]
        },
        {
          "eu": "minutu",
          "gloss": [
            "Hamar minutu.",
            "minuto",
            "minute"
          ]
        }
      ],
      "help": [
        "Irakurri elkarrizketa eta ikasi hitzak testuinguruan.",
        "Lee el diálogo y aprende el vocabulario en contexto.",
        "Read the dialogue and learn the words in context."
      ]
    },
    {
      "id": "daily-rest",
      "title": [
        "Arratsaldeko ohiturak",
        "Las rutinas de la tarde",
        "Afternoon routines"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Maddi",
          "eu": "Eguerdian bazkaltzen dut. Arratsaldean atseden hartzen dut.",
          "translation": [
            "Eguerdian bazkaltzen dut. Arratsaldean atseden hartzen dut.",
            "Como al mediodía. Descanso por la tarde.",
            "I have lunch at noon. I rest in the afternoon."
          ]
        },
        {
          "speaker": "Peru",
          "eu": "Batzuetan etxean bazkaltzen dut, baina gaur eskolan.",
          "translation": [
            "Batzuetan etxean bazkaltzen dut, baina gaur eskolan.",
            "A veces como en casa, pero hoy en la escuela.",
            "Sometimes I have lunch at home, but today at school."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "eguerdi",
          "gloss": [
            "Eguerdian.",
            "mediodía",
            "noon"
          ]
        },
        {
          "eu": "bazkaldu",
          "gloss": [
            "Eguerdian bazkaldu.",
            "comer al mediodía",
            "have lunch"
          ]
        },
        {
          "eu": "arratsalde",
          "gloss": [
            "Arratsaldean.",
            "tarde",
            "afternoon"
          ]
        },
        {
          "eu": "afaldu",
          "gloss": [
            "Gauean afaldu.",
            "cenar",
            "have dinner"
          ]
        },
        {
          "eu": "atseden hartu",
          "gloss": [
            "Arratsaldean atseden hartu.",
            "descansar",
            "rest"
          ]
        },
        {
          "eu": "lo egin",
          "gloss": [
            "Gauean lo egin.",
            "dormir",
            "sleep"
          ]
        },
        {
          "eu": "egunero",
          "gloss": [
            "Egun guztietan.",
            "cada día",
            "every day"
          ]
        },
        {
          "eu": "batzuetan",
          "gloss": [
            "Ez beti.",
            "a veces",
            "sometimes"
          ]
        },
        {
          "eu": "gero",
          "gloss": [
            "Lehenik hau, gero bestea.",
            "después",
            "then"
          ]
        },
        {
          "eu": "normalean",
          "gloss": [
            "Ohiko egoeran.",
            "normalmente",
            "usually"
          ]
        }
      ],
      "help": [
        "Irakurri elkarrizketa eta ikasi hitzak testuinguruan.",
        "Lee el diálogo y aprende el vocabulario en contexto.",
        "Read the dialogue and learn the words in context."
      ]
    },
    {
      "id": "daily-habit",
      "cardId": "orainaldia-ohiturak",
      "title": [
        "Egunero egiten dugu",
        "Lo que hacemos cada día",
        "What we do every day"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "daily-frequency",
      "cardId": "maiztasuna-ordena",
      "title": [
        "Beti edo batzuetan?",
        "¿Siempre o a veces?",
        "Always or sometimes?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "daily-clock",
      "cardId": "orduak-noiz",
      "title": [
        "Erlojuaren orduak",
        "Las horas del reloj",
        "Clock hours"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "daily-negation",
      "cardId": "ezezkoak",
      "title": [
        "Zer ez dugu egiten?",
        "Lo que no hacemos",
        "What we do not do"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "daily-read-1",
      "title": [
        "Ikerren ordutegia",
        "El horario de Iker",
        "Iker's schedule"
      ],
      "prompt": [
        "Noiz gosaltzen du Ikerrek?",
        "¿A qué hora desayuna Iker?",
        "When does Iker have breakfast?"
      ],
      "sentence": "",
      "options": [
        "Zazpietan",
        "Zortzietan",
        "Bederatzietan"
      ],
      "correct": "Zortzietan",
      "feedback": [
        "Zortzietan gosaltzen dut.",
        "Iker dice que desayuna a las ocho.",
        "Iker says he has breakfast at eight."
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
          "Iker: Zazpietan esnatzen naiz. Zortzietan gosaltzen dut eta bederatzietan eskolara joaten naiz.",
          "Eguerdian bazkaltzen dut. Arratsaldean liburu bat irakurtzen dut."
        ],
        "evidence": "Iker: Zazpietan esnatzen naiz. Zortzietan gosaltzen dut eta bederatzietan eskolara joaten naiz."
      }
    },
    {
      "id": "daily-verb-choice",
      "title": [
        "Jaikitzeko ohitura",
        "La rutina de levantarse",
        "Getting up regularly"
      ],
      "prompt": [
        "Eguneroko ohitura adierazten duen esaldia aukeratu.",
        "Elige la frase que expresa un hábito diario.",
        "Choose the sentence expressing a daily habit."
      ],
      "sentence": "",
      "options": [
        "Egunero zazpietan jaikitzen naiz.",
        "Atzo zazpietan jaiki nintzen.",
        "Orain gelan nago."
      ],
      "correct": "Egunero zazpietan jaikitzen naiz.",
      "feedback": [
        "Jaikitzen naiz: ohitura.",
        "Jaikitzen naiz expresa un hábito en este contexto.",
        "Jaikitzen naiz expresses a habit here."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "orainaldia-ohiturak"
    },
    {
      "id": "daily-clock-gap",
      "title": [
        "Bederatzietako jarduera",
        "La actividad de las nueve",
        "The nine o'clock activity"
      ],
      "prompt": [
        "Idatzi ordua ekintzaren unea adierazteko.",
        "Escribe la forma de la hora que indica cuándo sucede la acción.",
        "Write the clock-time form indicating when the action happens."
      ],
      "sentence": "09:00 → ___ eskolara noa.",
      "correct": "Bederatzietan",
      "feedback": [
        "Bederatzietan eskolara noa.",
        "Bederatzietan eskolara noa.",
        "Bederatzietan eskolara noa."
      ],
      "cardId": "orduak-noiz",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "daily-read-2",
      "title": [
        "Maddiren egunerokoa",
        "El diario de Maddi",
        "Maddi's diary"
      ],
      "prompt": [
        "Zer egiten du Maddik normalean?",
        "¿Qué hace Maddi normalmente?",
        "What does Maddi usually do?"
      ],
      "sentence": "",
      "options": [
        "Eskolan bazkaltzen du.",
        "Etxean afaltzen du.",
        "Goizean lo egiten du."
      ],
      "correct": "Eskolan bazkaltzen du.",
      "feedback": [
        "Normalean eskolan bazkaltzen dut.",
        "El texto describe dónde come habitualmente.",
        "The text explains where Maddi usually has lunch."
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
          "Maddi: Normalean eskolan bazkaltzen dut. Batzuetan etxean bazkaltzen dut.",
          "Gaur ez dut etxean bazkaldu. Arratsaldean lagunekin atseden hartu nahi dut."
        ],
        "evidence": "Maddi: Normalean eskolan bazkaltzen dut. Batzuetan etxean bazkaltzen dut."
      }
    },
    {
      "id": "daily-frequency-choice",
      "title": [
        "Ohituraren maiztasuna",
        "La frecuencia de una rutina",
        "Habit frequency"
      ],
      "prompt": [
        "Ekintza egun guztietan egiten du. Aukeratu hitza.",
        "Realiza la acción todos los días. Elige la palabra.",
        "The person does the action every day. Choose the word."
      ],
      "sentence": "___ gosaltzen du.",
      "options": [
        "Batzuetan",
        "Egunero",
        "Gutxitan"
      ],
      "correct": "Egunero",
      "feedback": [
        "Egunero: egun guztietan.",
        "Egunero significa cada día.",
        "Egunero means every day."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "maiztasuna-ordena"
    },
    {
      "id": "daily-negative-gap",
      "title": [
        "Gaur ez",
        "Hoy no",
        "Not today"
      ],
      "prompt": [
        "Osatu hutsunea landutako ereduarekin.",
        "Completa el hueco con la forma estudiada.",
        "Complete the gap using the practised form."
      ],
      "sentence": "Nik ez ___ gaur etxean bazkaldu.",
      "correct": "dut",
      "feedback": [
        "Nik ez dut gaur etxean bazkaldu.",
        "Nik ez dut gaur etxean bazkaldu.",
        "Nik ez dut gaur etxean bazkaldu."
      ],
      "cardId": "ezezkoak",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "daily-read-3",
      "title": [
        "Biharko zerrenda",
        "La lista para mañana",
        "Tomorrow's list"
      ],
      "prompt": [
        "Nora joango dira gosaria prestatu ondoren?",
        "¿Adónde irán después de preparar el desayuno?",
        "Where will they go after preparing breakfast?"
      ],
      "sentence": "",
      "options": [
        "Azokara",
        "Eskolara",
        "Liburutegira"
      ],
      "correct": "Azokara",
      "feedback": [
        "Gero, azokara joango gara.",
        "La siguiente parada es el mercado.",
        "The next stop is the market."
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
          "Bira: Lehenik, gosaria prestatu behar dugu. Gero, azokara joango gara.",
          "Ane: Azokan bazkarirako janaria erosiko dugu. Peru: Ongi da! Zer erosiko dugu?"
        ],
        "evidence": "Bira: Lehenik, gosaria prestatu behar dugu. Gero, azokara joango gara."
      }
    },
    {
      "id": "daily-order-choice",
      "title": [
        "Lehenik eta gero",
        "Primero y después",
        "First and then"
      ],
      "prompt": [
        "Lehen jarduera gosaria da eta bigarrena eskola. Aukeratu ordena.",
        "Primero se desayuna y después se va a la escuela. Elige el orden.",
        "Breakfast comes first and school second. Choose the order."
      ],
      "sentence": "",
      "options": [
        "Lehenik eskolara noa; gero, gosaltzen dut.",
        "Lehenik gosaltzen dut; gero, eskolara noa.",
        "Lehenik afaltzen dut; gero, gosaltzen dut."
      ],
      "correct": "Lehenik gosaltzen dut; gero, eskolara noa.",
      "feedback": [
        "Lehenik gosaria; gero eskola.",
        "Lehenik señala lo primero; gero, lo siguiente.",
        "Lehenik marks first; gero marks next."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "maiztasuna-ordena"
    },
    {
      "id": "daily-final-clock",
      "title": [
        "Bazkaltzeko ordua",
        "La hora de comer",
        "Lunch time"
      ],
      "prompt": [
        "Idatzi ordua ekintza noiz gertatzen den adierazteko.",
        "Completa con la forma de la hora indicada.",
        "Complete using the indicated clock time."
      ],
      "sentence": "12:00 → ___ bazkaltzen dut.",
      "correct": "Hamabietan",
      "feedback": [
        "Hamabietan bazkaltzen dut.",
        "Hamabietan bazkaltzen dut.",
        "Hamabietan bazkaltzen dut."
      ],
      "cardId": "orduak-noiz",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "daily-final-habit",
      "title": [
        "Arratsaldeko irakurketa",
        "La lectura de la tarde",
        "Afternoon reading"
      ],
      "prompt": [
        "Erabili irakurri aditzaren ohiturazko forma.",
        "Usa la forma habitual de irakurri.",
        "Use the habitual form of irakurri."
      ],
      "sentence": "Arratsaldean liburua ___ dut.",
      "correct": "irakurtzen",
      "feedback": [
        "Arratsaldean liburua irakurtzen dut.",
        "Arratsaldean liburua irakurtzen dut.",
        "Arratsaldean liburua irakurtzen dut."
      ],
      "cardId": "orainaldia-ohiturak",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    }
  ],
  "reviewItems": [
    {
      "id": "daily-review-habit",
      "prompt": [
        "Erabili gosaldu aditzaren ohiturazko forma.",
        "Usa la forma habitual de gosaldu.",
        "Use the habitual form of gosaldu."
      ],
      "sentence": "Egunero ___ dut.",
      "correct": "gosaltzen",
      "feedback": [
        "Egunero gosaltzen dut.",
        "Egunero gosaltzen dut.",
        "Egunero gosaltzen dut."
      ],
      "cardId": "orainaldia-ohiturak"
    },
    {
      "id": "daily-review-clock",
      "prompt": [
        "Idatzi ekintzaren ordua.",
        "Escribe la forma de la hora de la acción.",
        "Write the time of the action."
      ],
      "sentence": "08:00 → ___ irteten naiz.",
      "correct": "Zortzietan",
      "feedback": [
        "Zortzietan irteten naiz.",
        "Zortzietan irteten naiz.",
        "Zortzietan irteten naiz."
      ],
      "cardId": "orduak-noiz"
    },
    {
      "id": "daily-review-negative",
      "prompt": [
        "Osatu hutsunea landutako ereduarekin.",
        "Completa el hueco con la forma estudiada.",
        "Complete the gap using the practised form."
      ],
      "sentence": "Ane ez ___ etxera joan.",
      "correct": "da",
      "feedback": [
        "Ane ez da etxera joan.",
        "Ane ez da etxera joan.",
        "Ane ez da etxera joan."
      ],
      "cardId": "ezezkoak"
    }
  ]
},
{
  "id": "janaria-eta-edaria",
  "version": 1,
  "level": "A1",
  "world": "kostaldea",
  "title": [
    "Janaria eta edaria",
    "Comida y bebida",
    "Food and drink"
  ],
  "goal": [
    "Janaria aukeratu, kantitateak adierazi eta gustuak zein eskaerak formulatu.",
    "Elegir alimentos, expresar cantidades, gustos y peticiones.",
    "Choose foods, express quantities, likes and requests."
  ],
  "prerequisites": [
    "eguneroko-bizimodua"
  ],
  "source": {
    "catalog": "BIRA-13; Lexikoa/Janaria eta edaria (approved draft common lemmas); original child-oriented examples",
    "state": "original-adaptation-pending-independent-review",
    "terms": [
      "janari",
      "sagar",
      "madari",
      "ogi",
      "gazta",
      "arrautza",
      "fruta",
      "barazki",
      "ur",
      "esne",
      "zuku",
      "zopa",
      "entsalada",
      "jan",
      "edan",
      "eskatu",
      "erosi"
    ]
  },
  "steps": [
    {
      "id": "food-market",
      "title": [
        "Azokako erosketak",
        "La compra en el mercado",
        "Shopping at the market"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Bira",
          "eu": "Kaixo! Bazkarirako janaria behar dugu.",
          "translation": [
            "Kaixo! Bazkarirako janaria behar dugu.",
            "¡Hola! Necesitamos comida para el almuerzo.",
            "Hello! We need food for lunch."
          ]
        },
        {
          "speaker": "Maddi",
          "eu": "Bi sagar eta ogia nahi ditut.",
          "translation": [
            "Bi sagar eta ogia nahi ditut.",
            "Quiero dos manzanas y pan.",
            "I'd like two apples and bread."
          ]
        },
        {
          "speaker": "Saltzailea",
          "eu": "Hemen daude fruta eta barazkiak.",
          "translation": [
            "Hemen daude fruta eta barazkiak.",
            "Aquí están la fruta y las verduras.",
            "Here are the fruit and vegetables."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "janari",
          "gloss": [
            "Bazkarirako janaria.",
            "comida",
            "food"
          ]
        },
        {
          "eu": "sagar",
          "gloss": [
            "Bi sagar.",
            "manzana",
            "apple"
          ]
        },
        {
          "eu": "madari",
          "gloss": [
            "Madari bat.",
            "pera",
            "pear"
          ]
        },
        {
          "eu": "ogi",
          "gloss": [
            "Ogi pixka bat.",
            "pan",
            "bread"
          ]
        },
        {
          "eu": "gazta",
          "gloss": [
            "Gazta gustatzen zait.",
            "queso",
            "cheese"
          ]
        },
        {
          "eu": "arrautza",
          "gloss": [
            "Hiru arrautza.",
            "huevo",
            "egg"
          ]
        },
        {
          "eu": "fruta",
          "gloss": [
            "Sagarra fruta da.",
            "fruta",
            "fruit"
          ]
        },
        {
          "eu": "barazki",
          "gloss": [
            "Barazkiak jaten ditut.",
            "verdura",
            "vegetable"
          ]
        }
      ],
      "help": [
        "Irakurri elkarrizketa eta ikasi hitzak testuinguruan.",
        "Lee el diálogo y aprende el vocabulario en contexto.",
        "Read the dialogue and learn the words in context."
      ]
    },
    {
      "id": "food-menu",
      "title": [
        "Zer jan eta edan?",
        "¿Qué comer y beber?",
        "What to eat and drink?"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Peru",
          "eu": "Niri zopa gustatzen zait.",
          "translation": [
            "Niri zopa gustatzen zait.",
            "Me gusta la sopa.",
            "I like soup."
          ]
        },
        {
          "speaker": "Ane",
          "eu": "Niri sagarrak gustatzen zaizkit. Ur pixka bat ere nahi dut.",
          "translation": [
            "Niri sagarrak gustatzen zaizkit. Ur pixka bat ere nahi dut.",
            "Me gustan las manzanas. También quiero un poco de agua.",
            "I like apples. I'd also like some water."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "ur",
          "gloss": [
            "Ur pixka bat.",
            "agua",
            "water"
          ]
        },
        {
          "eu": "esne",
          "gloss": [
            "Esnea edan.",
            "leche",
            "milk"
          ]
        },
        {
          "eu": "zuku",
          "gloss": [
            "Laranja-zukua.",
            "zumo",
            "juice"
          ]
        },
        {
          "eu": "zopa",
          "gloss": [
            "Zopa beroa.",
            "sopa",
            "soup"
          ]
        },
        {
          "eu": "entsalada",
          "gloss": [
            "Entsalada bat.",
            "ensalada",
            "salad"
          ]
        },
        {
          "eu": "jan",
          "gloss": [
            "Sagarra jan.",
            "comer",
            "eat"
          ]
        },
        {
          "eu": "edan",
          "gloss": [
            "Ura edan.",
            "beber",
            "drink"
          ]
        },
        {
          "eu": "eskatu",
          "gloss": [
            "Ura eskatu.",
            "pedir",
            "ask for"
          ]
        },
        {
          "eu": "erosi",
          "gloss": [
            "Ogia erosi.",
            "comprar",
            "buy"
          ]
        }
      ],
      "help": [
        "Irakurri elkarrizketa eta ikasi hitzak testuinguruan.",
        "Lee el diálogo y aprende el vocabulario en contexto.",
        "Read the dialogue and learn the words in context."
      ]
    },
    {
      "id": "food-have",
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
      "id": "food-numbers",
      "cardId": "zenbakiak-hamaika-hogei",
      "title": [
        "Azokako kopuruak",
        "Cantidades del mercado",
        "Market quantities"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "food-likes",
      "cardId": "gustatu-eredua",
      "title": [
        "Zer gustatzen zaizu?",
        "¿Qué te gusta?",
        "What do you like?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "food-request",
      "cardId": "nahi-izan-eskaerak",
      "title": [
        "Eskaera adeitsuak",
        "Peticiones corteses",
        "Polite requests"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "food-read-1",
      "title": [
        "Saltzailearen zerrenda",
        "La lista del vendedor",
        "The seller's list"
      ],
      "prompt": [
        "Zenbat arrautza daude zerrendan?",
        "¿Cuántos huevos hay en la lista?",
        "How many eggs are on the list?"
      ],
      "sentence": "",
      "options": [
        "Hamasei",
        "Hemezortzi",
        "Hogei"
      ],
      "correct": "Hemezortzi",
      "feedback": [
        "Hemezortzi arrautza daude zerrendan.",
        "La lista indica dieciocho huevos.",
        "The list says eighteen eggs."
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
          "Azokako zerrenda: hamabi sagar, hamar madari, hemezortzi arrautza eta ogia.",
          "Maddik bi sagar nahi ditu. Birak ogi pixka bat nahi du."
        ],
        "evidence": "Azokako zerrenda: hamabi sagar, hamar madari, hemezortzi arrautza eta ogia."
      }
    },
    {
      "id": "food-numbers-choice",
      "title": [
        "Frutak zenbatzen",
        "Contar fruta",
        "Counting fruit"
      ],
      "prompt": [
        "Zein da 15 zenbakiari dagokion hitza?",
        "¿Qué palabra corresponde al número 15?",
        "Which word corresponds to 15?"
      ],
      "sentence": "15 sagar",
      "options": [
        "Hamalau",
        "Hamabost",
        "Hamasei"
      ],
      "correct": "Hamabost",
      "feedback": [
        "15 = hamabost",
        "15 = hamabost",
        "15 = hamabost"
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "zenbakiak-hamaika-hogei"
    },
    {
      "id": "food-like-gap",
      "title": [
        "Nire gustua",
        "Mi gusto",
        "My preference"
      ],
      "prompt": [
        "Osatu hutsunea landutako ereduarekin.",
        "Completa el hueco con la forma estudiada.",
        "Complete the gap using the practised form."
      ],
      "sentence": "Niri gazta gustatzen ___.",
      "correct": "zait",
      "feedback": [
        "Niri gazta gustatzen zait.",
        "Niri gazta gustatzen zait.",
        "Niri gazta gustatzen zait."
      ],
      "cardId": "gustatu-eredua",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "food-read-2",
      "title": [
        "Lau lagunen bazkaria",
        "El almuerzo de los amigos",
        "The friends' lunch"
      ],
      "prompt": [
        "Zer nahi du Anek?",
        "¿Qué quiere Ane?",
        "What does Ane want?"
      ],
      "sentence": "",
      "options": [
        "Zopa",
        "Entsalada",
        "Bi madari"
      ],
      "correct": "Entsalada",
      "feedback": [
        "Anek entsalada nahi du.",
        "Ane quiere ensalada.",
        "Ane wants salad."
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
          "Peruri zopa gustatzen zaio. Anek entsalada nahi du. Maddik bi madari ditu.",
          "Birak ura eskatu du. Lagunek elkarrekin bazkaltzen dute."
        ],
        "evidence": "Peruri zopa gustatzen zaio. Anek entsalada nahi du. Maddik bi madari ditu."
      }
    },
    {
      "id": "food-like-plural",
      "title": [
        "Fruta gustukoena",
        "La fruta favorita",
        "Favourite fruit"
      ],
      "prompt": [
        "Osatu hutsunea landutako ereduarekin.",
        "Completa el hueco con la forma estudiada.",
        "Complete the gap using the practised form."
      ],
      "sentence": "Niri sagarrak gustatzen ___.",
      "correct": "zaizkit",
      "feedback": [
        "Niri sagarrak gustatzen zaizkit.",
        "Niri sagarrak gustatzen zaizkit.",
        "Niri sagarrak gustatzen zaizkit."
      ],
      "cardId": "gustatu-eredua",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "food-order-request",
      "title": [
        "Ura eskatzea",
        "Pedir agua",
        "Asking for water"
      ],
      "prompt": [
        "Aukeratu ura eskatzeko esaldi adeitsua.",
        "Elige la frase cortés para pedir un poco de agua.",
        "Choose the polite sentence asking for some water."
      ],
      "sentence": "",
      "options": [
        "Ur pixka bat nahi dut, mesedez.",
        "Ura gustatzen zait.",
        "Ura mahaiaren gainean dago."
      ],
      "correct": "Ur pixka bat nahi dut, mesedez.",
      "feedback": [
        "Nahi dut eta mesedez erabiliz, eskaera egiten dugu.",
        "Nahi dut y mesedez expresan aquí una petición.",
        "Nahi dut and mesedez express a request here."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "nahi-izan-eskaerak"
    },
    {
      "id": "food-read-3",
      "title": [
        "Saskiaren barruko mezua",
        "El mensaje de la cesta",
        "The message in the basket"
      ],
      "prompt": [
        "Non dago mapa?",
        "¿Dónde está el mapa?",
        "Where is the map?"
      ],
      "sentence": "",
      "options": [
        "Geltokian",
        "Saskian",
        "Eskolan"
      ],
      "correct": "Geltokian",
      "feedback": [
        "Txartelak geltokian dagoela dio.",
        "La tarjeta indica que el mapa está en la estación.",
        "The card says the map is at the station."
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
          "Saltzaileak saski bat eman die lagunei. Barruan janaria eta txartel bat daude.",
          "Txartelean: «Herriko erakusketa. Zatozte kultur etxera. Geltokian mapa bat dago»."
        ],
        "evidence": "Txartelean: «Herriko erakusketa. Zatozte kultur etxera. Geltokian mapa bat dago»."
      }
    },
    {
      "id": "food-indefinite",
      "title": [
        "Kopuru zehaztugabea",
        "Una cantidad no exacta",
        "An unspecified quantity"
      ],
      "prompt": [
        "Ez dakigu zenbat sagar dauden. Aukeratu kopuru zehaztugabeko eredua.",
        "No sabemos cuántas manzanas hay. Elige la expresión de cantidad no exacta.",
        "We do not know how many apples there are. Choose the unspecified quantity."
      ],
      "sentence": "",
      "options": [
        "Hamabi sagar",
        "Sagar batzuk",
        "Sagar bat"
      ],
      "correct": "Sagar batzuk",
      "feedback": [
        "Sagar batzuk: kopuru zehaztugabea.",
        "Sagar batzuk significa algunas manzanas.",
        "Sagar batzuk means some apples."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "zenbakiak-hamaika-hogei"
    },
    {
      "id": "food-final-request",
      "title": [
        "Bi madari eskatu",
        "Pedir dos peras",
        "Request two pears"
      ],
      "prompt": [
        "Osatu hutsunea landutako ereduarekin.",
        "Completa el hueco con la forma estudiada.",
        "Complete the gap using the practised form."
      ],
      "sentence": "Nik bi madari nahi ___.",
      "correct": "ditut",
      "feedback": [
        "Nik bi madari nahi ditut.",
        "Nik bi madari nahi ditut.",
        "Nik bi madari nahi ditut."
      ],
      "cardId": "nahi-izan-eskaerak",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "food-final-like",
      "title": [
        "Zure gustua",
        "Tu gusto",
        "Your preference"
      ],
      "prompt": [
        "Osatu hutsunea landutako ereduarekin.",
        "Completa el hueco con la forma estudiada.",
        "Complete the gap using the practised form."
      ],
      "sentence": "Zuri zopa gustatzen ___.",
      "correct": "zaizu",
      "feedback": [
        "Zuri zopa gustatzen zaizu.",
        "Zuri zopa gustatzen zaizu.",
        "Zuri zopa gustatzen zaizu."
      ],
      "cardId": "gustatu-eredua",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    }
  ],
  "reviewItems": [
    {
      "id": "food-review-number",
      "prompt": [
        "Idatzi zenbakia letraz.",
        "Escribe el número con letras.",
        "Write the number in words."
      ],
      "sentence": "17 → ___",
      "correct": "hamazazpi",
      "feedback": [
        "17 = hamazazpi",
        "17 = hamazazpi",
        "17 = hamazazpi"
      ],
      "cardId": "zenbakiak-hamaika-hogei"
    },
    {
      "id": "food-review-like",
      "prompt": [
        "Osatu hutsunea landutako ereduarekin.",
        "Completa el hueco con la forma estudiada.",
        "Complete the gap using the practised form."
      ],
      "sentence": "Niri madariak gustatzen ___.",
      "correct": "zaizkit",
      "feedback": [
        "Niri madariak gustatzen zaizkit.",
        "Niri madariak gustatzen zaizkit.",
        "Niri madariak gustatzen zaizkit."
      ],
      "cardId": "gustatu-eredua"
    },
    {
      "id": "food-review-order",
      "prompt": [
        "Osatu hutsunea landutako ereduarekin.",
        "Completa el hueco con la forma estudiada.",
        "Complete the gap using the practised form."
      ],
      "sentence": "Nik hiru arrautza nahi ___.",
      "correct": "ditut",
      "feedback": [
        "Nik hiru arrautza nahi ditut.",
        "Nik hiru arrautza nahi ditut.",
        "Nik hiru arrautza nahi ditut."
      ],
      "cardId": "nahi-izan-eskaerak"
    }
  ]
},
{
  "id": "herria-eta-garraioa",
  "version": 1,
  "level": "A1",
  "world": "kostaldea",
  "title": [
    "Herria eta garraioa",
    "Pueblo y transporte",
    "Town and transport"
  ],
  "goal": [
    "Lekuak eta ibilbideak ulertu; jatorria, helmuga eta garraiobidea bereizi.",
    "Interpretar indicaciones y distinguir ubicación, procedencia, destino y medio de transporte.",
    "Understand directions and distinguish location, origin, destination and means of travel."
  ],
  "prerequisites": [
    "janaria-eta-edaria"
  ],
  "source": {
    "catalog": "BIRA-13; Lexikoa/Herria eta garraioa (approved draft common lemmas); original child-oriented examples",
    "state": "original-adaptation-pending-independent-review",
    "terms": [
      "geltoki",
      "autobus",
      "tren",
      "bizikleta",
      "auto",
      "oinez",
      "txartel",
      "mapa",
      "kale",
      "plaza",
      "parke",
      "zubi",
      "eskuin",
      "ezker",
      "zuzen",
      "denda",
      "semaforo"
    ]
  },
  "steps": [
    {
      "id": "town-station",
      "title": [
        "Herriko geltokia",
        "La estación del pueblo",
        "The town station"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Bira",
          "eu": "Non dago kultur etxea?",
          "translation": [
            "Non dago kultur etxea?",
            "¿Dónde está el centro cultural?",
            "Where is the cultural centre?"
          ]
        },
        {
          "speaker": "Iker",
          "eu": "Geltokian mapa bat dago. Guk autobusez joango gara.",
          "translation": [
            "Geltokian mapa bat dago. Guk autobusez joango gara.",
            "Hay un mapa en la estación. Iremos en autobús.",
            "There is a map at the station. We'll go by bus."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "geltoki",
          "gloss": [
            "Autobus-geltokia.",
            "estación/parada",
            "station/stop"
          ]
        },
        {
          "eu": "autobus",
          "gloss": [
            "Autobusez joan.",
            "autobús",
            "bus"
          ]
        },
        {
          "eu": "tren",
          "gloss": [
            "Trenez joan.",
            "tren",
            "train"
          ]
        },
        {
          "eu": "bizikleta",
          "gloss": [
            "Bizikletaz joan.",
            "bicicleta",
            "bicycle"
          ]
        },
        {
          "eu": "auto",
          "gloss": [
            "Autoz joan.",
            "coche",
            "car"
          ]
        },
        {
          "eu": "oinez",
          "gloss": [
            "Oinez ibili.",
            "a pie",
            "on foot"
          ]
        },
        {
          "eu": "txartel",
          "gloss": [
            "Autobus-txartela.",
            "billete/tarjeta",
            "ticket/card"
          ]
        },
        {
          "eu": "mapa",
          "gloss": [
            "Herriko mapa.",
            "mapa",
            "map"
          ]
        }
      ],
      "help": [
        "Irakurri elkarrizketa eta ikasi hitzak testuinguruan.",
        "Lee el diálogo y aprende el vocabulario en contexto.",
        "Read the dialogue and learn the words in context."
      ]
    },
    {
      "id": "town-map",
      "title": [
        "Kaleen mapa",
        "El mapa de las calles",
        "The street map"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Ane",
          "eu": "Begira, zubia hemen dago. Gero, ezkerrera biratu.",
          "translation": [
            "Begira, zubia hemen dago. Gero, ezkerrera biratu.",
            "Mira, el puente está aquí. Después, gira a la izquierda.",
            "Look, the bridge is here. Then turn left."
          ]
        },
        {
          "speaker": "Peru",
          "eu": "Kultur etxea parkearen ondoan dago.",
          "translation": [
            "Kultur etxea parkearen ondoan dago.",
            "El centro cultural está junto al parque.",
            "The cultural centre is beside the park."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "kale",
          "gloss": [
            "Herriko kalea.",
            "calle",
            "street"
          ]
        },
        {
          "eu": "plaza",
          "gloss": [
            "Herriko plaza.",
            "plaza",
            "square"
          ]
        },
        {
          "eu": "parke",
          "gloss": [
            "Parkean ibili.",
            "parque",
            "park"
          ]
        },
        {
          "eu": "zubi",
          "gloss": [
            "Zubia zeharkatu.",
            "puente",
            "bridge"
          ]
        },
        {
          "eu": "eskuin",
          "gloss": [
            "Eskuinera biratu.",
            "derecha",
            "right"
          ]
        },
        {
          "eu": "ezker",
          "gloss": [
            "Ezkerrera biratu.",
            "izquierda",
            "left"
          ]
        },
        {
          "eu": "zuzen",
          "gloss": [
            "Jarraitu zuzen.",
            "recto",
            "straight"
          ]
        },
        {
          "eu": "denda",
          "gloss": [
            "Dendan erosi.",
            "tienda",
            "shop"
          ]
        },
        {
          "eu": "semaforo",
          "gloss": [
            "Semaforoaren ondoan.",
            "semáforo",
            "traffic light"
          ]
        }
      ],
      "help": [
        "Irakurri elkarrizketa eta ikasi hitzak testuinguruan.",
        "Lee el diálogo y aprende el vocabulario en contexto.",
        "Read the dialogue and learn the words in context."
      ]
    },
    {
      "id": "town-location",
      "cardId": "non-egon",
      "title": [
        "Non dago?",
        "¿Dónde está?",
        "Where is it?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "town-destination",
      "cardId": "nora-helmuga",
      "title": [
        "Nora goaz?",
        "¿Adónde vamos?",
        "Where are we going?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "town-origin",
      "cardId": "nondik-jatorria",
      "title": [
        "Nondik gatoz?",
        "¿De dónde venimos?",
        "Where are we coming from?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "town-transport",
      "cardId": "garraiobidea-z",
      "title": [
        "Nola joan?",
        "¿Cómo ir?",
        "How to travel?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "town-directions",
      "cardId": "norabideak",
      "title": [
        "Bideko argibideak",
        "Indicaciones del camino",
        "Directions along the way"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "town-read-1",
      "title": [
        "Geltokiko informazioa",
        "La información de la estación",
        "Station information"
      ],
      "prompt": [
        "Nondik dator autobusa?",
        "¿De dónde viene el autobús?",
        "Where does the bus come from?"
      ],
      "sentence": "",
      "options": [
        "Parketik",
        "Plazatik",
        "Eskolatik"
      ],
      "correct": "Plazatik",
      "feedback": [
        "Autobusa plazatik dator.",
        "El autobús viene de la plaza.",
        "The bus comes from the square."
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
          "Geltokiko oharra: «Autobusa plazatik dator eta parkera doa».",
          "Bira eta Maddi geltokian daude. Kultur etxea parkearen ondoan dago."
        ],
        "evidence": "Geltokiko oharra: «Autobusa plazatik dator eta parkera doa»."
      }
    },
    {
      "id": "town-location-gap",
      "title": [
        "Parkeko kokapena",
        "La ubicación en el parque",
        "Location in the park"
      ],
      "prompt": [
        "Osatu NON galderaren erantzuna.",
        "Completa la respuesta a NON (ubicación).",
        "Complete the answer to NON (location)."
      ],
      "sentence": "Bira ___ dago. (parkea)",
      "correct": "parkean",
      "feedback": [
        "Bira parkean dago.",
        "Bira parkean dago.",
        "Bira parkean dago."
      ],
      "cardId": "non-egon",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "town-means",
      "title": [
        "Garraioa aukeratu",
        "Elegir transporte",
        "Choose a means of transport"
      ],
      "prompt": [
        "Aukeratu trena garraiobide gisa adierazteko forma.",
        "Elige la forma que indica que se viaja en tren.",
        "Choose the form meaning travel by train."
      ],
      "sentence": "___ joaten naiz.",
      "options": [
        "Trenean",
        "Trenera",
        "Trenez"
      ],
      "correct": "Trenez",
      "feedback": [
        "Trenez: garraiobidea.",
        "Trenez indica el medio de transporte.",
        "Trenez indicates the means of travel."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "garraiobidea-z"
    },
    {
      "id": "town-read-2",
      "title": [
        "Zubiaren ondoko seinalea",
        "La señal junto al puente",
        "The sign beside the bridge"
      ],
      "prompt": [
        "Nora biratu behar dute zubia zeharkatu ondoren?",
        "¿Hacia dónde deben girar después de cruzar el puente?",
        "Which way should they turn after crossing the bridge?"
      ],
      "sentence": "",
      "options": [
        "Eskuinera",
        "Ezkerrera",
        "Atzera"
      ],
      "correct": "Ezkerrera",
      "feedback": [
        "Gero, biratu ezkerrera.",
        "La señal indica girar a la izquierda.",
        "The sign says turn left."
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
          "Seinalean: «Kultur etxea: jarraitu zuzen. Zeharkatu zubia. Gero, biratu ezkerrera».",
          "Ane eta Peru zubiaren ondoan daude. Seinalea irakurri dute."
        ],
        "evidence": "Seinalean: «Kultur etxea: jarraitu zuzen. Zeharkatu zubia. Gero, biratu ezkerrera»."
      }
    },
    {
      "id": "town-direction-choice",
      "title": [
        "Eskuineko kalea",
        "La calle de la derecha",
        "The street to the right"
      ],
      "prompt": [
        "Aukeratu eskuineko kalera sartzeko argibidea.",
        "Elige la indicación para girar a la derecha.",
        "Choose the direction for turning right."
      ],
      "sentence": "",
      "options": [
        "Biratu ezkerrera.",
        "Jarraitu zuzen.",
        "Biratu eskuinera."
      ],
      "correct": "Biratu eskuinera.",
      "feedback": [
        "Biratu eskuinera.",
        "Biratu eskuinera.",
        "Biratu eskuinera."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "norabideak"
    },
    {
      "id": "town-destination-gap",
      "title": [
        "Plazara bidean",
        "Camino de la plaza",
        "Heading to the square"
      ],
      "prompt": [
        "Osatu NORA galderaren erantzuna.",
        "Completa la forma que expresa destino.",
        "Complete the destination form."
      ],
      "sentence": "Gu ___ goaz. (plaza)",
      "correct": "plazara",
      "feedback": [
        "Gu plazara goaz.",
        "Gu plazara goaz.",
        "Gu plazara goaz."
      ],
      "cardId": "nora-helmuga",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "town-read-3",
      "title": [
        "Kultur etxeko kartela",
        "El cartel del centro cultural",
        "The cultural centre poster"
      ],
      "prompt": [
        "Zeri buruzkoa da erakusketa?",
        "¿De qué trata la exposición?",
        "What is the exhibition about?"
      ],
      "sentence": "",
      "options": [
        "Janariari buruzkoa",
        "Eguraldiari buruzkoa",
        "Familiari buruzkoa"
      ],
      "correct": "Eguraldiari buruzkoa",
      "feedback": [
        "Kartelak eguraldiaren erakusketa aipatzen du.",
        "El cartel anuncia la exposición sobre el tiempo.",
        "The poster announces the weather exhibition."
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
          "Lagunak kultur etxera iritsi dira. Sarreran kartel bat dago: «Eguraldiaren erakusketa ostiralean».",
          "Kartelaren ondoan egutegi bat dago. Bira: Noiz da ostirala? Egunak eta eguraldia ikasiko ditugu!"
        ],
        "evidence": "Lagunak kultur etxera iritsi dira. Sarreran kartel bat dago: «Eguraldiaren erakusketa ostiralean»."
      }
    },
    {
      "id": "town-origin-gap",
      "title": [
        "Eskolatik etxera",
        "De la escuela a casa",
        "From school to home"
      ],
      "prompt": [
        "Osatu NONDIK galderaren erantzuna.",
        "Completa la forma de procedencia.",
        "Complete the origin form."
      ],
      "sentence": "Ni ___ nator. (eskola)",
      "correct": "eskolatik",
      "feedback": [
        "Ni eskolatik nator.",
        "Ni eskolatik nator.",
        "Ni eskolatik nator."
      ],
      "cardId": "nondik-jatorria",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "town-final-means",
      "title": [
        "Bizikleta bidez",
        "En bicicleta",
        "By bicycle"
      ],
      "prompt": [
        "Erabili bizikleta izenaren garraiobidea adierazteko forma.",
        "Escribe la forma que significa en bicicleta.",
        "Write the form meaning by bicycle."
      ],
      "sentence": "___ noa etxera.",
      "correct": "Bizikletaz",
      "feedback": [
        "Bizikletaz noa etxera.",
        "Bizikletaz noa etxera.",
        "Bizikletaz noa etxera."
      ],
      "cardId": "garraiobidea-z",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "town-final-place",
      "title": [
        "Bidaia berria",
        "Un nuevo trayecto",
        "A new journey"
      ],
      "prompt": [
        "Laguna dendara doa, ez dago oraindik han. Aukeratu helmuga duen esaldia.",
        "El amigo va hacia la tienda, todavía no está allí. Elige la frase que indica el destino.",
        "The friend is going to the shop, not there yet. Choose the sentence showing the destination."
      ],
      "sentence": "",
      "options": [
        "Dendan dago.",
        "Dendatik dator.",
        "Dendara doa."
      ],
      "correct": "Dendara doa.",
      "feedback": [
        "Dendara doa.",
        "Dendara doa.",
        "Dendara doa."
      ],
      "kind": "choice",
      "phase": "apply",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "nora-helmuga"
    }
  ],
  "reviewItems": [
    {
      "id": "town-review-origin",
      "prompt": [
        "Idatzi NONDIK forma.",
        "Escribe la forma de procedencia.",
        "Write the origin form."
      ],
      "sentence": "Ni ___ nator. (parkea)",
      "correct": "parketik",
      "feedback": [
        "Ni parketik nator.",
        "Ni parketik nator.",
        "Ni parketik nator."
      ],
      "cardId": "nondik-jatorria"
    },
    {
      "id": "town-review-destination",
      "prompt": [
        "Idatzi NORA forma.",
        "Escribe la forma de destino.",
        "Write the destination form."
      ],
      "sentence": "Ane ___ doa. (denda)",
      "correct": "dendara",
      "feedback": [
        "Ane dendara doa.",
        "Ane dendara doa.",
        "Ane dendara doa."
      ],
      "cardId": "nora-helmuga"
    },
    {
      "id": "town-review-means",
      "prompt": [
        "Adierazi trena garraiobidea dela.",
        "Escribe la forma que significa en tren.",
        "Write the form meaning by train."
      ],
      "sentence": "___ goaz.",
      "correct": "Trenez",
      "feedback": [
        "Trenez goaz.",
        "Trenez goaz.",
        "Trenez goaz."
      ],
      "cardId": "garraiobidea-z"
    }
  ]
},
{
  "id": "denbora-eta-eguraldia",
  "version": 1,
  "level": "A1",
  "world": "kostaldea",
  "title": [
    "Denbora eta eguraldia",
    "Tiempo y clima",
    "Time and weather"
  ],
  "goal": [
    "Egutegia eta ordutegia ulertu, datak eta eguraldia adierazi.",
    "Comprender calendarios y horarios, expresar fechas y describir el tiempo.",
    "Understand calendars and schedules, give dates and describe weather."
  ],
  "prerequisites": [
    "herria-eta-garraioa"
  ],
  "source": {
    "catalog": "BIRA-13; Lexikoa/Denbora eta eguraldia (approved draft common lemmas); original child-oriented examples; urri is an original supplementary lemma",
    "state": "original-adaptation-pending-independent-review",
    "terms": [
      "astelehen",
      "astearte",
      "asteazken",
      "ostegun",
      "ostiral",
      "larunbat",
      "igande",
      "egutegi",
      "urtarril",
      "otsail",
      "martxo",
      "apiril",
      "maiatz",
      "ekain",
      "uztail",
      "abuztu",
      "irail",
      "azaro",
      "abendu",
      "udaberri",
      "uda",
      "udazken",
      "negu",
      "eguraldi",
      "eguzki",
      "euri",
      "elur",
      "haize",
      "hodei",
      "hotz",
      "bero"
    ]
  },
  "steps": [
    {
      "id": "weather-week",
      "title": [
        "Asteko egutegia",
        "El calendario de la semana",
        "The weekly calendar"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Bira",
          "eu": "Erakusketa ostiralean da. Gaur astelehena da.",
          "translation": [
            "Erakusketa ostiralean da. Gaur astelehena da.",
            "La exposición es el viernes. Hoy es lunes.",
            "The exhibition is on Friday. Today is Monday."
          ]
        },
        {
          "speaker": "Maddi",
          "eu": "Astelehena, asteartea, asteazkena… Ikus dezagun egutegia.",
          "translation": [
            "Astelehena, asteartea, asteazkena… Ikus dezagun egutegia.",
            "Lunes, martes, miércoles… Miremos el calendario.",
            "Monday, Tuesday, Wednesday… Let's look at the calendar."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "astelehen",
          "gloss": [
            "Gaur astelehena da.",
            "lunes",
            "Monday"
          ]
        },
        {
          "eu": "astearte",
          "gloss": [
            "Asteartean.",
            "martes",
            "Tuesday"
          ]
        },
        {
          "eu": "asteazken",
          "gloss": [
            "Asteazkenean.",
            "miércoles",
            "Wednesday"
          ]
        },
        {
          "eu": "ostegun",
          "gloss": [
            "Ostegunean.",
            "jueves",
            "Thursday"
          ]
        },
        {
          "eu": "ostiral",
          "gloss": [
            "Ostiralean.",
            "viernes",
            "Friday"
          ]
        },
        {
          "eu": "larunbat",
          "gloss": [
            "Larunbatean.",
            "sábado",
            "Saturday"
          ]
        },
        {
          "eu": "igande",
          "gloss": [
            "Igandean.",
            "domingo",
            "Sunday"
          ]
        },
        {
          "eu": "egutegi",
          "gloss": [
            "Egutegia begiratu.",
            "calendario",
            "calendar"
          ]
        }
      ],
      "help": [
        "Irakurri elkarrizketa eta ikasi hitzak testuinguruan.",
        "Lee el diálogo y aprende el vocabulario en contexto.",
        "Read the dialogue and learn the words in context."
      ]
    },
    {
      "id": "weather-months",
      "title": [
        "Urteko hilabeteak",
        "Los meses del año",
        "Months of the year"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Ane",
          "eu": "Martxoan gaude. Urtarrila eta otsaila igaro dira.",
          "translation": [
            "Martxoan gaude. Urtarrila eta otsaila igaro dira.",
            "Estamos en marzo. Enero y febrero ya han pasado.",
            "It is March. January and February have passed."
          ]
        },
        {
          "speaker": "Peru",
          "eu": "Erakusketa martxoaren 12an da.",
          "translation": [
            "Erakusketa martxoaren 12an da.",
            "La exposición es el 12 de marzo.",
            "The exhibition is on 12 March."
          ]
        }
      ],
      "vocab": [
        {
          "eu": "urtarril",
          "gloss": [
            "Urtarrila.",
            "enero",
            "January"
          ]
        },
        {
          "eu": "otsail",
          "gloss": [
            "Otsaila.",
            "febrero",
            "February"
          ]
        },
        {
          "eu": "martxo",
          "gloss": [
            "Martxoa.",
            "marzo",
            "March"
          ]
        },
        {
          "eu": "apiril",
          "gloss": [
            "Apirila.",
            "abril",
            "April"
          ]
        },
        {
          "eu": "maiatz",
          "gloss": [
            "Maiatza.",
            "mayo",
            "May"
          ]
        },
        {
          "eu": "ekain",
          "gloss": [
            "Ekaina.",
            "junio",
            "June"
          ]
        },
        {
          "eu": "uztail",
          "gloss": [
            "Uztaila.",
            "julio",
            "July"
          ]
        },
        {
          "eu": "abuztu",
          "gloss": [
            "Abuztua.",
            "agosto",
            "August"
          ]
        },
        {
          "eu": "irail",
          "gloss": [
            "Iraila.",
            "septiembre",
            "September"
          ]
        },
        {
          "eu": "urri",
          "gloss": [
            "Urria.",
            "octubre",
            "October"
          ]
        },
        {
          "eu": "azaro",
          "gloss": [
            "Azaroa.",
            "noviembre",
            "November"
          ]
        },
        {
          "eu": "abendu",
          "gloss": [
            "Abendua.",
            "diciembre",
            "December"
          ]
        }
      ],
      "help": [
        "Irakurri elkarrizketa eta ikasi hitzak testuinguruan.",
        "Lee el diálogo y aprende el vocabulario en contexto.",
        "Read the dialogue and learn the words in context."
      ]
    },
    {
      "id": "weather-season",
      "title": [
        "Urtaroak eta eguraldia",
        "Estaciones y tiempo",
        "Seasons and weather"
      ],
      "kind": "learn",
      "phase": "discover",
      "story": [
        {
          "speaker": "Maddi",
          "eu": "Neguan hotz egiten du askotan. Udan bero egiten du.",
          "translation": [
            "Neguan hotz egiten du askotan. Udan bero egiten du.",
            "En invierno hace frío a menudo. En verano hace calor.",
            "It is often cold in winter. It is hot in summer."
          ]
        },
        {
          "speaker": "Bira",
          "eu": "Gaur hodeiak daude. Euria egiten du!",
          "translation": [
            "Gaur hodeiak daude. Euria egiten du!",
            "Hoy hay nubes. ¡Llueve!",
            "There are clouds today. It is raining!"
          ]
        }
      ],
      "vocab": [
        {
          "eu": "udaberri",
          "gloss": [
            "Udaberrian.",
            "primavera",
            "spring"
          ]
        },
        {
          "eu": "uda",
          "gloss": [
            "Udan.",
            "verano",
            "summer"
          ]
        },
        {
          "eu": "udazken",
          "gloss": [
            "Udazkenean.",
            "otoño",
            "autumn"
          ]
        },
        {
          "eu": "negu",
          "gloss": [
            "Neguan.",
            "invierno",
            "winter"
          ]
        },
        {
          "eu": "eguraldi",
          "gloss": [
            "Zer eguraldi egiten du?",
            "tiempo atmosférico",
            "weather"
          ]
        },
        {
          "eu": "eguzki",
          "gloss": [
            "Eguzkia dago.",
            "sol",
            "sun"
          ]
        },
        {
          "eu": "euri",
          "gloss": [
            "Euria egiten du.",
            "lluvia",
            "rain"
          ]
        },
        {
          "eu": "elur",
          "gloss": [
            "Elurra egiten du.",
            "nieve",
            "snow"
          ]
        },
        {
          "eu": "haize",
          "gloss": [
            "Haizea dabil.",
            "viento",
            "wind"
          ]
        },
        {
          "eu": "hodei",
          "gloss": [
            "Hodeiak daude.",
            "nube",
            "cloud"
          ]
        },
        {
          "eu": "hotz",
          "gloss": [
            "Hotz egiten du.",
            "frío",
            "cold"
          ]
        },
        {
          "eu": "bero",
          "gloss": [
            "Bero egiten du.",
            "calor",
            "heat"
          ]
        }
      ],
      "help": [
        "Irakurri elkarrizketa eta ikasi hitzak testuinguruan.",
        "Lee el diálogo y aprende el vocabulario en contexto.",
        "Read the dialogue and learn the words in context."
      ]
    },
    {
      "id": "weather-days",
      "cardId": "aste-egunak-noiz",
      "title": [
        "Noiz da erakusketa?",
        "¿Qué día es la exposición?",
        "When is the exhibition?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "weather-date",
      "cardId": "hilabeteak-data",
      "title": [
        "Data zehatza",
        "La fecha exacta",
        "The exact date"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "weather-time",
      "cardId": "orduak-noiz",
      "title": [
        "Egutegiko ordua",
        "La hora en la agenda",
        "Time in the schedule"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "weather-pattern",
      "cardId": "eguraldia-ereduak",
      "title": [
        "Zer eguraldi egiten du?",
        "¿Qué tiempo hace?",
        "What is the weather like?"
      ],
      "kind": "grammar",
      "phase": "discover"
    },
    {
      "id": "weather-read-1",
      "title": [
        "Erakusketaren agenda",
        "La agenda de la exposición",
        "The exhibition schedule"
      ],
      "prompt": [
        "Noiz hasten da erakusketa?",
        "¿A qué hora empieza la exposición?",
        "When does the exhibition start?"
      ],
      "sentence": "",
      "options": [
        "Zortzietan",
        "Bederatzietan",
        "Hamabietan"
      ],
      "correct": "Bederatzietan",
      "feedback": [
        "Bederatzietan hasten da.",
        "Empieza a las nueve.",
        "It starts at nine."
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
          "Egutegia: martxoaren 12an, ostiralean, erakusketa dago kultur etxean. Bederatzietan hasten da.",
          "Anek egutegia irakurri du. Bira eta lagunak ostiralean joango dira."
        ],
        "evidence": "Egutegia: martxoaren 12an, ostiralean, erakusketa dago kultur etxean. Bederatzietan hasten da."
      }
    },
    {
      "id": "weather-weekday",
      "title": [
        "Asteko hurrengo eguna",
        "El siguiente día de la semana",
        "The next weekday"
      ],
      "prompt": [
        "Asteazkenaren ondoren zein egun dator?",
        "¿Qué día viene después del miércoles?",
        "Which day comes after Wednesday?"
      ],
      "sentence": "",
      "options": [
        "Asteartea",
        "Osteguna",
        "Igandea"
      ],
      "correct": "Osteguna",
      "feedback": [
        "Asteazkena, osteguna, ostirala.",
        "Miércoles, jueves, viernes.",
        "Wednesday, Thursday, Friday."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "aste-egunak-noiz"
    },
    {
      "id": "weather-specific-day",
      "title": [
        "Ostiraleko hitzordua",
        "La cita del viernes",
        "Friday's appointment"
      ],
      "prompt": [
        "Idatzi egun jakinari dagokion forma.",
        "Escribe la forma que indica un día concreto.",
        "Write the form indicating a specific day."
      ],
      "sentence": "___ da erakusketa. (ostiral)",
      "correct": "Ostiralean",
      "feedback": [
        "Ostiralean da erakusketa.",
        "Ostiralean da erakusketa.",
        "Ostiralean da erakusketa."
      ],
      "cardId": "aste-egunak-noiz",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "weather-read-2",
      "title": [
        "Iragarpeneko kartela",
        "El cartel de la previsión",
        "The forecast poster"
      ],
      "prompt": [
        "Zer dio kartelak gaurko eguraldiaz?",
        "¿Qué dice el cartel sobre el tiempo de hoy?",
        "What does the poster say about today's weather?"
      ],
      "sentence": "",
      "options": [
        "Eguzkia dago eta bero egiten du.",
        "Hodeiak daude eta euria egiten du.",
        "Elurra egiten du eta hotz egiten du."
      ],
      "correct": "Hodeiak daude eta euria egiten du.",
      "feedback": [
        "Hodeiak daude eta euria egiten du.",
        "El cartel indica nubes y lluvia.",
        "The poster describes clouds and rain."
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
          "Erakusketako eguraldi-kartela: «Gaur hodeiak daude eta euria egiten du. Haizea ere badabil».",
          "Bira: Gaur ez gara plazan geratuko. Kultur etxearen barruan irakurriko dugu kartela."
        ],
        "evidence": "Erakusketako eguraldi-kartela: «Gaur hodeiak daude eta euria egiten du. Haizea ere badabil»."
      }
    },
    {
      "id": "weather-season-choice",
      "title": [
        "Urtaroko hitza",
        "La palabra de la estación",
        "The season word"
      ],
      "prompt": [
        "Zein urtaro da neguaren ondorengoa?",
        "¿Qué estación viene después del invierno?",
        "Which season follows winter?"
      ],
      "sentence": "",
      "options": [
        "Udazkena",
        "Udaberria",
        "Uda"
      ],
      "correct": "Udaberria",
      "feedback": [
        "Negua, udaberria, uda, udazkena.",
        "Invierno, primavera, verano, otoño.",
        "Winter, spring, summer, autumn."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "eguraldia-ereduak"
    },
    {
      "id": "weather-date-gap",
      "title": [
        "Maiatzeko data",
        "La fecha de mayo",
        "The May date"
      ],
      "prompt": [
        "Idatzi maiatz izenaren forma data honetan.",
        "Escribe la forma del mes mayo en esta fecha.",
        "Write the form of May in this date."
      ],
      "sentence": "20/05 → ___ 20an da jaia.",
      "correct": "Maiatzaren",
      "feedback": [
        "Maiatzaren 20an da jaia.",
        "Maiatzaren 20an da jaia.",
        "Maiatzaren 20an da jaia."
      ],
      "cardId": "hilabeteak-data",
      "kind": "write",
      "phase": "practice",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "weather-read-3",
      "title": [
        "Azken jarduera",
        "La última actividad",
        "The final activity"
      ],
      "prompt": [
        "Zer ikusi dute neguko marrazkian?",
        "¿Qué han visto en el dibujo de invierno?",
        "What did they see in the winter drawing?"
      ],
      "sentence": "",
      "options": [
        "Eguzkia",
        "Elurra",
        "Fruta"
      ],
      "correct": "Elurra",
      "feedback": [
        "Neguko marrazkian elurra ikusi dute.",
        "En el dibujo de invierno han visto nieve.",
        "They saw snow in the winter drawing."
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
          "Kultur etxean lau urtaroen marrazkiak daude. Lagunek neguko marrazkian elurra ikusi dute.",
          "Irakasleak beste ohar bat eman die: «Hurrengo jarduera: gorputza eta ongizatea». Bira: Zer egin dezakegu egunero ondo egoteko?"
        ],
        "evidence": "Kultur etxean lau urtaroen marrazkiak daude. Lagunek neguko marrazkian elurra ikusi dute."
      }
    },
    {
      "id": "weather-pattern-choice",
      "title": [
        "Hodeiak zeruan",
        "Nubes en el cielo",
        "Clouds in the sky"
      ],
      "prompt": [
        "Aukeratu hodeiak daudela adierazteko ikasitako eredua.",
        "Elige el modelo que significa que hay nubes.",
        "Choose the pattern meaning there are clouds."
      ],
      "sentence": "",
      "options": [
        "Hodeiak egiten du.",
        "Hodeiak daude.",
        "Hodeiak dago."
      ],
      "correct": "Hodeiak daude.",
      "feedback": [
        "Hodeiak daude.",
        "Hodeiak daude.",
        "Hodeiak daude."
      ],
      "kind": "choice",
      "phase": "practice",
      "hint": [
        "Erreparatu egoerari eta gogoratu eredua.",
        "Fíjate en la situación y recuerda el modelo.",
        "Look at the situation and recall the pattern."
      ],
      "cardId": "eguraldia-ereduak"
    },
    {
      "id": "weather-final-date",
      "title": [
        "Abenduko hitzordua",
        "Una cita de diciembre",
        "A December appointment"
      ],
      "prompt": [
        "Osatu data abendu izenaren formarekin.",
        "Completa la fecha con la forma de diciembre.",
        "Complete the date using the form of December."
      ],
      "sentence": "06/12 → ___ 6an da hitzordua.",
      "correct": "Abenduaren",
      "feedback": [
        "Abenduaren 6an da hitzordua.",
        "Abenduaren 6an da hitzordua.",
        "Abenduaren 6an da hitzordua."
      ],
      "cardId": "hilabeteak-data",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    },
    {
      "id": "weather-final-pattern",
      "title": [
        "Neguko eguraldia",
        "El tiempo de invierno",
        "Winter weather"
      ],
      "prompt": [
        "Osatu hotza adierazteko landutako eredua.",
        "Completa el modelo que indica que hace frío.",
        "Complete the pattern meaning it is cold."
      ],
      "sentence": "Neguan hotz egiten ___.",
      "correct": "du",
      "feedback": [
        "Neguan hotz egiten du.",
        "Neguan hotz egiten du.",
        "Neguan hotz egiten du."
      ],
      "cardId": "eguraldia-ereduak",
      "kind": "write",
      "phase": "apply",
      "hint": [
        "Gogoratu koadernoko eredua.",
        "Recuerda el modelo del cuaderno.",
        "Recall the notebook pattern."
      ]
    }
  ],
  "reviewItems": [
    {
      "id": "weather-review-day",
      "prompt": [
        "Erabili astearte izenaren egun jakineko forma.",
        "Usa la forma de astearte para un día concreto.",
        "Use the specific-day form of astearte."
      ],
      "sentence": "___ da bilera.",
      "correct": "Asteartean",
      "feedback": [
        "Asteartean da bilera.",
        "Asteartean da bilera.",
        "Asteartean da bilera."
      ],
      "cardId": "aste-egunak-noiz"
    },
    {
      "id": "weather-review-date",
      "prompt": [
        "Idatzi martxo izenaren forma data honetan.",
        "Escribe la forma de marzo en esta fecha.",
        "Write the form of March in this date."
      ],
      "sentence": "12/03 → ___ 12an da txangoa.",
      "correct": "Martxoaren",
      "feedback": [
        "Martxoaren 12an da txangoa.",
        "Martxoaren 12an da txangoa.",
        "Martxoaren 12an da txangoa."
      ],
      "cardId": "hilabeteak-data"
    },
    {
      "id": "weather-review-rain",
      "prompt": [
        "Osatu hutsunea landutako ereduarekin.",
        "Completa el hueco con la forma estudiada.",
        "Complete the gap using the practised form."
      ],
      "sentence": "Gaur euria egiten ___.",
      "correct": "du",
      "feedback": [
        "Gaur euria egiten du.",
        "Gaur euria egiten du.",
        "Gaur euria egiten du."
      ],
      "cardId": "eguraldia-ereduak"
    }
  ]
}
];
