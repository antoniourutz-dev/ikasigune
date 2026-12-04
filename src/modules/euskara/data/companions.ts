import type {
  EuskaraAccessoryId,
  EuskaraCompanionId,
  EuskaraLevelId,
  EuskaraProgress,
  EuskaraWorldDef,
  SupportLanguage,
} from '../types';
import { getTotalEuskaraChapterStars } from '../logic/progressStore';

export interface EuskaraCompanionDef {
  id: EuskaraCompanionId;
  name: string;
  speciesEu: string;
  speciesEs: string;
  speciesEn: string;
  roleEu: string;
  roleEs: string;
  roleEn: string;
  bioEu: string;
  bioEs: string;
  bioEn: string;
  affinityLabel: string;
  accentHex: string;
  happyImg: string;
  celebrateImg: string;
  greetingEu: string;
  greetingEs: string;
  greetingEn: string;
  cheerEu: string;
  cheerEs: string;
  cheerEn: string;
}

export const EUSKARA_COMPANIONS: EuskaraCompanionDef[] = [
  {
    id: 'lur',
    name: 'Lur',
    speciesEu: 'Euskal Hontza',
    speciesEs: 'Búho del Bosque',
    speciesEn: 'Basque Forest Owl',
    roleEu: 'Hitz-bildumagilea eta kontalaria',
    roleEs: 'Coleccionista de palabras y relatos',
    roleEn: 'Word collector & storyteller',
    bioEu: 'Patxadatsua eta jakintsua: eguneroko hitzak, irakurmenak eta esaera zaharrak maite ditu.',
    bioEs: 'Sereno y curioso: adora guiarte por el vocabulario, las lecturas y los refranes vascos.',
    bioEn: 'Calm and wise: loves guiding you through vocabulary, stories, and Basque proverbs.',
    affinityLabel: 'A1 – B1',
    accentHex: '#059669',
    happyImg: '/src/assets/images/euskara_lur_happy_1796387879056.jpg',
    celebrateImg: '/src/assets/images/euskara_lur_celebrate_1796387878931.jpg',
    greetingEu: 'Kaixo! Prest al zaude gaur hitz berri batzuk deskubritzeko?',
    greetingEs: '¡Kaixo! ¿Listo para descubrir nuevas palabras y mundos conmigo?',
    greetingEn: 'Kaixo! Ready to discover new Basque words and stories together?',
    cheerEu: 'Aupa! Bikain ari zara!',
    cheerEs: '¡Aupa! ¡Lo estás haciendo genial!',
    cheerEn: 'Aupa! You are doing wonderfully!',
  },
  {
    id: 'axeri',
    name: 'Axeri',
    speciesEu: 'Euskal Azeria',
    speciesEs: 'Zorro Vasco',
    speciesEn: 'Basque Red Fox',
    roleEu: 'Abiadura, errima eta atzizki-ehiztaria',
    roleEs: 'Velocidad, bertso y reflejos de sufijos',
    roleEn: 'Speed, bertso rhymes & suffix agility',
    bioEu: 'Azkarra eta jostaria: Tximista 60s arcadean, hitz-zopetan eta bertso-errimetan jaun eta jabe.',
    bioEs: 'Ágil y travieso: invencible en el arcade Tximista 60s, sopas de letras y rimas de bertso.',
    bioEn: 'Quick and playful: unbeatable in 60s Tximista sprint, word searches, and bertso rhymes.',
    affinityLabel: 'A2 – B2',
    accentHex: '#DC2626',
    happyImg: '/src/assets/images/euskara_axeri_happy_1796387880786.jpg',
    celebrateImg: '/src/assets/images/euskara_axeri_celebrate_1796387881605.jpg',
    greetingEu: 'Epa! Goazen abiadura bizian euskara jolastera!',
    greetingEs: '¡Epa! ¡Vamos a entrenar reflejos, sufijos y rimas a toda velocidad!',
    greetingEn: 'Epa! Let us jump into suffixes, rhymes, and fast Basque games!',
    cheerEu: 'Tximista bezain azkar! Segi horrela!',
    cheerEs: '¡Rápido como un rayo! ¡Sigue así!',
    cheerEn: 'Fast as lightning! Keep that streak alive!',
  },
  {
    id: 'mendi',
    name: 'Mendi',
    speciesEu: 'Pirinioetako Hartza',
    speciesEs: 'Osezno del Pirineo',
    speciesEn: 'Pyrenean Bear Cub',
    roleEu: 'B2–C1 / EGA gailur-gidaria',
    roleEs: 'Guía de cumbre B2–C1 y estilo EGA',
    roleEn: 'B2–C1 & EGA summit strategist',
    bioEu: 'Sendoa eta zorrotza: lokailu aurreratuak, berridazketak, esapideak eta subjuntiboa menperatzen ditu.',
    bioEs: 'Firme y brillante: te acompaña en conectores, Berridazketak EGA, modismos y verbos C1.',
    bioEn: 'Steady and sharp: guides you through connectors, EGA rewrites, idioms, and C1 verbs.',
    affinityLabel: 'B2 – C1 · EGA',
    accentHex: '#0F766E',
    happyImg: '/src/assets/images/euskara_mendi_happy_1796387882966.jpg',
    celebrateImg: '/src/assets/images/euskara_mendi_celebrate_1796387883799.jpg',
    greetingEu: 'Aupa! Gailurreraino igoko gara urratsez urrats!',
    greetingEs: '¡Aupa! Paso firme hasta la cumbre del B2 y el C1 / EGA.',
    greetingEn: 'Aupa! Steady steps all the way to B2 and C1 / EGA mastery.',
    cheerEu: 'Maila gorena! Gailurra gero eta hurbilago dago!',
    cheerEs: '¡Nivelazo! ¡La cumbre está cada vez más cerca!',
    cheerEn: 'Top form! The summit is getting closer!',
  },
];

export function getEuskaraCompanionById(id?: EuskaraCompanionId): EuskaraCompanionDef {
  return EUSKARA_COMPANIONS.find((c) => c.id === id) ?? EUSKARA_COMPANIONS[0];
}

export interface EuskaraAccessoryDef {
  id: EuskaraAccessoryId;
  nameEu: string;
  nameEs: string;
  nameEn: string;
  unlockHintEu: string;
  unlockHintEs: string;
  unlockHintEn: string;
  isUnlocked: (progress: EuskaraProgress) => boolean;
}

export const EUSKARA_ACCESSORIES: EuskaraAccessoryDef[] = [
  {
    id: 'ninguno',
    nameEu: 'Berezkoa',
    nameEs: 'Estilo natural',
    nameEn: 'Natural look',
    unlockHintEu: 'Hasieratik eskuragarri',
    unlockHintEs: 'Disponible desde el inicio',
    unlockHintEn: 'Unlocked from the start',
    isUnlocked: () => true,
  },
  {
    id: 'txapela-gorria',
    nameEu: 'Txapela Gorria',
    nameEs: 'Txapela Roja',
    nameEn: 'Basque Red Beret',
    unlockHintEu: 'Agurtu zure laguna edo lortu 30 XP',
    unlockHintEs: 'Choca los cinco con tu compañero o logra 30 XP',
    unlockHintEn: 'High-five your companion or earn 30 XP',
    isUnlocked: (p) => p.companionInteractions >= 1 || p.xp >= 30,
  },
  {
    id: 'zapi-berdea',
    nameEu: 'Euskal Pin Berdea',
    nameEs: 'Insignia Verde',
    nameEn: 'Emerald Crest',
    unlockHintEu: 'Menperatu 6 hitz edo bildu 3 izar',
    unlockHintEs: 'Domina 6 palabras o consigue 3 estrellas',
    unlockHintEn: 'Master 6 words or collect 3 stars',
    isUnlocked: (p) => p.masteredVocabIds.length >= 6 || getTotalEuskaraChapterStars(p) >= 3,
  },
  {
    id: 'betaurrekoak',
    nameEu: 'Irakurle Betaurrekoak',
    nameEs: 'Gafas de Lector',
    nameEn: 'Scholar Glasses',
    unlockHintEu: 'Osatu 2 ikasgai, irakurmen 1 edo 6 izar',
    unlockHintEs: 'Completa 2 unidades, 1 lectura o 6 estrellas',
    unlockHintEn: 'Finish 2 units, 1 reading, or 6 stars',
    isUnlocked: (p) =>
      p.completedUnitIds.length >= 2 ||
      p.completedReadingIds.length >= 1 ||
      getTotalEuskaraChapterStars(p) >= 6,
  },
  {
    id: 'lauburu-domina',
    nameEu: 'Urrezko Lauburua',
    nameEs: 'Medalla Lauburu',
    nameEn: 'Golden Lauburu',
    unlockHintEu: 'Bildu 12 izar munduetan edo lortu 240 XP',
    unlockHintEs: 'Consigue 12 estrellas en mundos o 240 XP',
    unlockHintEn: 'Collect 12 world stars or earn 240 XP',
    isUnlocked: (p) => getTotalEuskaraChapterStars(p) >= 12 || p.xp >= 240,
  },
  {
    id: 'koroa-c1',
    nameEu: 'C1 Urrezko Koroa',
    nameEs: 'Corona C1 · EGA',
    nameEn: 'C1 Laurel Crown',
    unlockHintEu: 'Ebatzi 5 erronka B2–C1 edo bildu 20 izar',
    unlockHintEs: 'Resuelve 5 retos B2–C1 o reúne 20 estrellas',
    unlockHintEn: 'Solve 5 B2–C1 challenges or earn 20 stars',
    isUnlocked: (p) => p.c1ChallengesSolved >= 5 || getTotalEuskaraChapterStars(p) >= 20,
  },
];

export function getUnlockedEuskaraAccessories(progress: EuskaraProgress): EuskaraAccessoryId[] {
  return EUSKARA_ACCESSORIES.filter((acc) => acc.isUnlocked(progress)).map((acc) => acc.id);
}

export function getNextEuskaraAccessoryMilestone(
  progress: EuskaraProgress
): EuskaraAccessoryDef | null {
  return EUSKARA_ACCESSORIES.find((acc) => !acc.isUnlocked(progress)) ?? null;
}

export function getCompanionWorldGreeting(
  companionId: EuskaraCompanionId,
  world: EuskaraWorldDef,
  lang: SupportLanguage
): string {
  if (companionId === 'lur') {
    return lang === 'eu'
      ? world.lurGreetingEu
      : lang === 'en'
        ? world.lurGreetingEn
        : world.lurGreetingEs;
  }

  const byCompanion: Record<
    Exclude<EuskaraCompanionId, 'lur'>,
    Record<EuskaraWorldDef['id'], { eu: string; es: string; en: string }>
  > = {
    axeri: {
      kostaldea: {
        eu: 'Itsasertzean korrika! Ebatzi portuko hitzak eta gurutzatu zubia abiaduran!',
        es: '¡Carrera por el muelle! Caza las palabras del puerto y cruza el puente sin mojarte.',
        en: 'Harbor sprint! Catch the port words and dash across the bridge without splashing.',
      },
      basoa: {
        eu: 'Basoan ezkutatutako hitzak aurkituko ditugu! Hitz-zopa eta erreka zain ditugu.',
        es: '¡A rastrear palabras escondidas en la sopa del bosque y saltar las piedras del río!',
        en: 'Let us track hidden words in the forest word search and leap the river stones!',
      },
      plaza: {
        eu: 'Oholtzara igo eta piztu Tximista 60s! Ea zenbat puntu kateatzen ditugun jarraian!',
        es: '¡Sube al escenario de bertso y enciende Tximista 60s! ¿Cuántos combos encadenamos?',
        en: 'Hit the bertso stage and ignite 60s Tximista! How high can we push our combo?',
      },
      gailurra: {
        eu: 'Gailurrean ere arintasuna behar da: esapideak eta C1 aditzak berehala asmatuko ditugu!',
        es: 'Incluso en la cumbre C1 gana la chispa: ¡a por las Berridazketak y modismos!',
        en: 'Even on the C1 summit agility wins — let us crack those rewrites and idioms!',
      },
    },
    mendi: {
      kostaldea: {
        eu: 'Oinarri sendoa hemen hasten da: NOR, NON eta eguneroko hiztegia patxadaz menperatu.',
        es: 'Una gran base empieza aquí: domina NOR, NON y el vocabulario esencial con calma.',
        en: 'Strong foundations start here: master NOR, NON, and essential everyday words.',
      },
      basoa: {
        eu: 'Haranean esaldiak eta aditzak eraikiko ditugu; ordena egokiak dena errazten du.',
        es: 'En el bosque armamos frases SOV y verbos NOR-NORI-NORK con paso firme.',
        en: 'In the forest we craft clean SOV sentences and steady NOR-NORI-NORK verbs.',
      },
      plaza: {
        eu: 'Plazan diskurtsoa aberasten da: lokailu egokiek zure euskara B2 mailara eramaten dute.',
        es: 'En la plaza el discurso brilla: los conectores y rimas llevan tu euskera al B2.',
        en: 'In the plaza your speech deepens: connectors and rhymes elevate you to B2.',
      },
      gailurra: {
        eu: 'Hau da nire txokorik gogokoena! EGA berridazketak, esapide jasoak eta C1 aditzak!',
        es: '¡Mi terreno favorito! Berridazketak EGA, modismos cultos y subjuntivo C1 paso a paso.',
        en: 'My favorite summit! Official-style EGA rewrites, rich idioms, and C1 verbs!',
      },
    },
  };

  const entry = byCompanion[companionId][world.id];
  return lang === 'eu' ? entry.eu : lang === 'en' ? entry.en : entry.es;
}

export interface ExpressMicroChallenge {
  id: string;
  levelBadge: string;
  promptEu: string;
  promptEs: string;
  promptEn: string;
  options: [string, string, string, string];
  correct: string;
  tipEu: string;
  tipEs: string;
  tipEn: string;
  speakEu: string;
}

const EXPRESS_BANK: Record<'basic' | 'mid' | 'advanced', ExpressMicroChallenge[]> = {
  basic: [
    {
      id: 'exp-a1-1',
      levelBadge: 'A1 · Agurrak',
      promptEu: 'Nola esaten da «Buenos días» euskaraz?',
      promptEs: '¿Cómo se dice «Buenos días» en euskera?',
      promptEn: 'How do you say "Good morning" in Basque?',
      options: ['Egun on', 'Gabon', 'Eskerrik asko', 'Agur'],
      correct: 'Egun on',
      tipEu: '«Egun on» goizean erabiltzen da; «Gabon» gauean.',
      tipEs: '«Egun on» se usa por la mañana; «Gabon» por la noche.',
      tipEn: '"Egun on" is used in the morning; "Gabon" at night.',
      speakEu: 'Egun on!',
    },
    {
      id: 'exp-a1-2',
      levelBadge: 'A1 · NON',
      promptEu: 'Osatu: «Liburua mahai___ dago» (en la mesa)',
      promptEs: 'Completa: «Liburua mahai___ dago» (en la mesa)',
      promptEn: 'Complete: "Liburua mahai___ dago" (on the table)',
      options: ['mahaiak', 'mahaian', 'mahaira', 'mahaitik'],
      correct: 'mahaian',
      tipEu: 'NON kasuak (-an / -ean) lekua adierazten du.',
      tipEs: 'El caso NON (-an / -ean) indica lugar («en»).',
      tipEn: 'The NON case (-an / -ean) indicates location ("in/on").',
      speakEu: 'Liburua mahaian dago.',
    },
    {
      id: 'exp-a1-3',
      levelBadge: 'A1 · Hitzak',
      promptEu: 'Zer esan nahi du «Itsasoa» hitzak?',
      promptEs: '¿Qué significa la palabra «Itsasoa»?',
      promptEn: 'What does "Itsasoa" mean?',
      options: ['El mar', 'La montaña', 'El bosque', 'El puente'],
      correct: 'El mar',
      tipEu: 'Itsasoa = el mar; mendia = la montaña; basoa = el bosque.',
      tipEs: 'Itsasoa = el mar · mendia = la montaña · basoa = el bosque.',
      tipEn: 'Itsasoa = the sea · mendia = mountain · basoa = forest.',
      speakEu: 'Itsasoa urdina da.',
    },
    {
      id: 'exp-a2-4',
      levelBadge: 'A2 · NORK',
      promptEu: 'Osatu: «___ sagarra jaten dut» (Yo como la manzana)',
      promptEs: 'Completa: «___ sagarra jaten dut» (Yo como la manzana)',
      promptEn: 'Complete: "___ sagarra jaten dut" (I eat the apple)',
      options: ['Ni', 'Nik', 'Niri', 'Nire'],
      correct: 'Nik',
      tipEu: 'UKAN aditzarekin subjektuak NORK (-k) behar du: «Nik dut».',
      tipEs: 'Con verbos transitivos (dut) el sujeto lleva ergativo NORK: «Nik».',
      tipEn: 'Transitive verbs (dut) require the ergative NORK subject: "Nik".',
      speakEu: 'Nik sagarra jaten dut.',
    },
  ],
  mid: [
    {
      id: 'exp-b1-1',
      levelBadge: 'B1 · NOR-NORI-NORK',
      promptEu: 'Osatu: «Nik zuri mezua bidali ___» (Te he enviado el mensaje)',
      promptEs: 'Completa: «Nik zuri mezua bidali ___» (Te he enviado el mensaje)',
      promptEn: 'Complete: "Nik zuri mezua bidali ___" (I sent you the message)',
      options: ['dizut', 'didazu', 'diot', 'duzu'],
      correct: 'dizut',
      tipEu: 'Nik (t) → zuri (zu) + hura (di-) = dizut.',
      tipEs: 'Nik (-t) → zuri (-zu-) + objeto singular (di-) = dizut.',
      tipEn: 'Nik (-t) → zuri (-zu-) + singular object (di-) = dizut.',
      speakEu: 'Nik zuri mezua bidali dizut.',
    },
    {
      id: 'exp-b1-2',
      levelBadge: 'B1 · Lokailuak',
      promptEu: 'Osatu: «Euria ari du; ___, paseo bat emango dugu» (sin embargo)',
      promptEs: 'Completa: «Euria ari du; ___, paseo bat emango dugu» (sin embargo)',
      promptEn: 'Complete: "Euria ari du; ___, paseo bat emango dugu" (however)',
      options: ['hala ere', 'beraz', 'gainera', 'ordea'],
      correct: 'hala ere',
      tipEu: '«Hala ere» kontzesiozko lokailu naturala da perpaus hasieran.',
      tipEs: '«Hala ere» («sin embargo / aun así») encaja al inicio de la segunda frase.',
      tipEn: '"Hala ere" ("however / even so") naturally opens the contrasting clause.',
      speakEu: 'Euria ari du; hala ere, paseo bat emango dugu.',
    },
    {
      id: 'exp-b2-3',
      levelBadge: 'B2 · Kausazkoa',
      promptEu: 'Zein da forma zuzena? «Berandu zenez, taxi bat hartu genuen»',
      promptEs: 'Equivalente con bait-: «Berandu zenez, taxi bat hartu genuen»',
      promptEn: 'Equivalent using bait-: "Since it was late, we took a taxi"',
      options: [
        'Taxi bat hartu genuen, berandu baitzen',
        'Taxi bat hartu genuen, baitzen berandu',
        'Berandu baitzen, taxi bat hartu genuen',
        'Taxi bat hartu genuen, berandu zeren',
      ],
      correct: 'Taxi bat hartu genuen, berandu baitzen',
      tipEu: '«bait-» aditz laguntzaileari lotzen zaio eta bigarren zatian doa: «baitzen».',
      tipEs: '«bait-» se prefija al verbo auxiliar en la segunda cláusula: «baitzen».',
      tipEn: '"bait-" attaches directly to the auxiliary in the second clause: "baitzen".',
      speakEu: 'Taxi bat hartu genuen, berandu baitzen.',
    },
  ],
  advanced: [
    {
      id: 'exp-c1-1',
      levelBadge: 'C1 · Esapidea',
      promptEu: 'Zer esan nahi du «Aho bete hortz geratu» esapideak?',
      promptEs: '¿Qué significa el modismo C1 «Aho bete hortz geratu»?',
      promptEn: 'What does the C1 idiom "Aho bete hortz geratu" mean?',
      options: [
        'Erabat harrituta geratu',
        'Gose handia sentitu',
        'Haserre bizian jarri',
        'Isil-isilik alde egin',
      ],
      correct: 'Erabat harrituta geratu',
      tipEu: 'Hitzez hitz: «boca llena de dientes» → «quedarse boquiabierto / atónito».',
      tipEs: 'Equivale a «quedarse boquiabierto / atónito» ante una gran sorpresa.',
      tipEn: 'Means "to be left speechless / utterly amazed".',
      speakEu: 'Albistea entzutean aho bete hortz geratu zen.',
    },
    {
      id: 'exp-c1-2',
      levelBadge: 'C1 · EGA Berridazketa',
      promptEu: 'Berridatzi «ezean» erabiliz: «Laster abiatzen ez bagara, trena galduko dugu»',
      promptEs: 'Reescribe con «ezean»: «Si no salimos pronto, perderemos el tren»',
      promptEn: 'Rewrite using "ezean": "Unless we leave soon, we will miss the train"',
      options: [
        'Laster abiatu ezean, trena galduko dugu',
        'Laster abiatzen ezean, trena galduko dugu',
        'Ez abiatu ezean, trena galduko dugu',
        'Laster abiatuko ezean, trena galduko dugu',
      ],
      correct: 'Laster abiatu ezean, trena galduko dugu',
      tipEu: '«Partizipioa + ezean» egiturak ezezko baldintza laburbiltzen du: «abiatu ezean».',
      tipEs: 'La estructura C1 es «participio + ezean» sin repetir «ez»: «abiatu ezean».',
      tipEn: 'The C1 structure is "participle + ezean" (without extra "ez"): "abiatu ezean".',
      speakEu: 'Laster abiatu ezean, trena galduko dugu.',
    },
    {
      id: 'exp-c1-3',
      levelBadge: 'C1 · Subjuntiboa',
      promptEu: 'Osatu: «Ondo prestatu gara azterketa aise gaindi ___»',
      promptEs: 'Completa (Subjuntivo): «Nos hemos preparado para que aprobemos fácilmente»',
      promptEn: 'Complete (Subjunctive): "We prepared well so that we may pass easily"',
      options: ['dezagun', 'dugun', 'gaitzagun', 'diezaiegun'],
      correct: 'dezagun',
      tipEu: 'NOR-NORK (guk → hura) subjuntiboan: «dezagun» (aditz oina: gaindi).',
      tipEs: 'Subjuntivo NOR-NORK (guk → singular): raíz «gaindi» + «dezagun».',
      tipEn: 'NOR-NORK subjunctive (we → it): verb root "gaindi" + "dezagun".',
      speakEu: 'Ondo prestatu gara azterketa aise gaindi dezagun.',
    },
  ],
};

export function getExpressMicroChallenge(
  seed: number,
  level: EuskaraLevelId
): ExpressMicroChallenge {
  const bucket =
    level === 'hasiberriak' || level === 'esploratzaileak'
      ? EXPRESS_BANK.basic
      : level === 'bidelariak'
        ? EXPRESS_BANK.mid
        : EXPRESS_BANK.advanced;
  const safeIdx = Math.abs(Math.floor(seed)) % bucket.length;
  return bucket[safeIdx];
}
