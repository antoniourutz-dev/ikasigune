/**
 * Euskara Gunea Quick CEFR Placement Diagnostic Engine (A1 → C1 / EGA)
 *
 * 8 carefully calibrated Euskara Batua items spanning A1 to C1/EGA.
 * Pure, deterministic scoring recommending the student's optimal `EuskaraLevelId`.
 */

import type { EuskaraLevelId } from '../types';

export interface PlacementQuestion {
  id: string;
  targetLevel: EuskaraLevelId;
  cefrCode: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  weight: number;
  promptEu: string;
  hintEs: string;
  hintEn: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationEu: string;
  explanationEs: string;
  explanationEn: string;
}

export interface PlacementBandSummary {
  level: EuskaraLevelId;
  cefrCode: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  correct: number;
  total: number;
}

export interface PlacementDiagnosticResult {
  recommendedLevel: EuskaraLevelId;
  cefrCode: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  correctCount: number;
  totalCount: number;
  weightedScore: number;
  maxWeightedScore: number;
  bandBreakdown: PlacementBandSummary[];
}

export const EUSKARA_PLACEMENT_QUESTIONS: readonly PlacementQuestion[] = [
  {
    id: 'pl-a1-1',
    targetLevel: 'hasiberriak',
    cefrCode: 'A1',
    weight: 1,
    promptEu: 'Ni ikaslea ___ eta Bilbon bizi naiz.',
    hintEs: 'Verbo IZAN (NOR) en 1.ª persona singular',
    hintEn: 'Verb IZAN (NOR), 1st person singular',
    options: ['naiz', 'zara', 'da', 'gara'],
    correctIndex: 0,
    explanationEu: '«Ni» izenordainarekin IZAN aditzak «naiz» forma hartzen du.',
    explanationEs: 'Con «ni» (yo), el verbo IZAN adopta la forma «naiz».',
    explanationEn: 'With "ni" (I), the verb IZAN takes the form "naiz".',
  },
  {
    id: 'pl-a1-2',
    targetLevel: 'hasiberriak',
    cefrCode: 'A1',
    weight: 1,
    promptEu: 'Hau nire ___ da.',
    hintEs: 'Artículo definido singular («esta es mi casa»)',
    hintEn: 'Definite singular article ("this is my house")',
    options: ['etxeak', 'etxea', 'etxean', 'etxetik'],
    correctIndex: 1,
    explanationEu: 'Singularreko artikulua «-a» da (etxe + -a → etxea): «Hau nire etxea da».',
    explanationEs: 'El artículo definido singular es «-a» (etxe + -a → etxea): «Hau nire etxea da».',
    explanationEn: 'The singular definite article is "-a" (etxe + -a → etxea): "Hau nire etxea da".',
  },
  {
    id: 'pl-a2-1',
    targetLevel: 'esploratzaileak',
    cefrCode: 'A2',
    weight: 2,
    promptEu: 'Bihar trena hartu eta ___ joango gara.',
    hintEs: 'Caso NORA (destino: «a San Sebastián»)',
    hintEn: 'NORA case (destination: "to Donostia")',
    options: ['Donostian', 'Donostiatik', 'Donostiara', 'Donostiako'],
    correctIndex: 2,
    explanationEu: 'Mugimenduzko helburua adierazteko NORA kasua (-ra) erabiltzen da: Donostiara.',
    explanationEs: 'El destino con verbos de movimiento usa el caso NORA (-ra): Donostiara.',
    explanationEn: 'Movement destination uses the NORA case (-ra): Donostiara.',
  },
  {
    id: 'pl-a2-2',
    targetLevel: 'esploratzaileak',
    cefrCode: 'A2',
    weight: 2,
    promptEu: '___ sagarrak ekarri ditu merkatutik.',
    hintEs: 'Caso ergativo NORK (sujeto transitivo: «Ane»)',
    hintEn: 'Ergative case NORK (transitive subject: "Ane")',
    options: ['Ane', 'Aneri', 'Anerekin', 'Anek'],
    correctIndex: 3,
    explanationEu: 'Aditz iragankorraren (ekarri ditu) subjektuak NORK (-k) marka darama: Anek.',
    explanationEs: 'El sujeto de un verbo transitivo (ekarri ditu) lleva ergativo NORK (-k): Anek.',
    explanationEn: 'The subject of a transitive verb (ekarri ditu) takes ergative NORK (-k): Anek.',
  },
  {
    id: 'pl-b1-1',
    targetLevel: 'bidelariak',
    cefrCode: 'B1',
    weight: 3,
    promptEu: 'Lagunak niri liburu interesgarri bat oparitu ___.',
    hintEs: 'Auxiliar NOR-NORI-NORK (él/ella a mí, singular)',
    hintEn: 'NOR-NORI-NORK auxiliary (he/she to me, singular object)',
    options: ['dit', 'du', 'dio', 'dizkit'],
    correctIndex: 0,
    explanationEu: 'Hark niri objektu singular bat (liburu bat) → «dit» (pluralean «dizkit» litzateke).',
    explanationEs: 'Hark niri + objeto singular (liburu bat) = «dit» (en plural sería «dizkit»).',
    explanationEn: '3rd person to me + singular object (liburu bat) = "dit" (plural would be "dizkit").',
  },
  {
    id: 'pl-b1-2',
    targetLevel: 'bidelariak',
    cefrCode: 'B1',
    weight: 3,
    promptEu: 'Euria gogor ari ___, txangoa bertan behera utzi genuen.',
    hintEs: 'Subordinada causal en pasado («porque llovía fuerte»)',
    hintEn: 'Past causal clause ("because it was raining heavily")',
    options: ['zuela', 'zuelako', 'zuen', 'zuelarik'],
    correctIndex: 1,
    explanationEu: 'Kausa adierazteko «-(e)lako» atzizkia gehitzen zaio aditz laguntzaileari: zuelako.',
    explanationEs: 'Las subordinadas causales añaden «-(e)lako» al auxiliar: zuelako.',
    explanationEn: 'Causal clauses attach "-(e)lako" to the auxiliary verb: zuelako.',
  },
  {
    id: 'pl-b2-1',
    targetLevel: 'adituak',
    cefrCode: 'B2',
    weight: 4,
    promptEu: 'Proiektua oso zaila zen; ___, taldeak bikain amaitu zuen.',
    hintEs: 'Conector concesivo/adversativo («sin embargo»)',
    hintEn: 'Concessive/adversative connector ("however / nevertheless")',
    options: ['beraz', 'izan ere', 'hala ere', 'horregatik'],
    correctIndex: 2,
    explanationEu: '«Hala ere» aurkaritza-lokailuak kontrastea adierazten du («beraz» eta «horregatik» ondoriozkoak dira).',
    explanationEs: '«Hala ere» introduce contraste/concesión («sin embargo»); «beraz» y «horregatik» expresan consecuencia.',
    explanationEn: '"Hala ere" marks contrast ("however"); "beraz" and "horregatik" express consequence.',
  },
  {
    id: 'pl-c1-1',
    targetLevel: 'maisuak',
    cefrCode: 'C1',
    weight: 5,
    promptEu: '«Garaiz heltzen ez bazara, trena galduko duzu.» Aukeratu EGA berridazketa zuzena:',
    hintEs: 'Berridazketa C1/EGA con «ezean» (condicional negativa)',
    hintEn: 'C1/EGA rewrite using "ezean" (negative conditional)',
    options: [
      'Garaiz heltzen ezean, trena galduko duzu.',
      'Garaiz heldu arren, trena galduko duzu.',
      'Garaiz helduko ezean, trena galduko duzu.',
      'Garaiz heldu ezean, trena galduko duzu.',
    ],
    correctIndex: 3,
    explanationEu: '«Ezean» egiturak aditz-partizipioa eskatzen du: heldu + ezean = «garaiz heldu ezean».',
    explanationEs: 'La estructura «ezean» exige siempre el participio verbal: «heldu ezean».',
    explanationEn: 'The "ezean" conditional requires the verb participle: "heldu ezean".',
  },
];

const BAND_ORDER: readonly { level: EuskaraLevelId; cefrCode: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' }[] = [
  { level: 'hasiberriak', cefrCode: 'A1' },
  { level: 'esploratzaileak', cefrCode: 'A2' },
  { level: 'bidelariak', cefrCode: 'B1' },
  { level: 'adituak', cefrCode: 'B2' },
  { level: 'maisuak', cefrCode: 'C1' },
];

/**
 * Evaluates a map of questionId -> selectedOptionIndex and recommends the student's CEFR level.
 */
export function evaluatePlacementDiagnostic(
  answers: Record<string, number>
): PlacementDiagnosticResult {
  let correctCount = 0;
  let weightedScore = 0;
  const maxWeightedScore = EUSKARA_PLACEMENT_QUESTIONS.reduce((sum, q) => sum + q.weight, 0);

  const bandStats = new Map<EuskaraLevelId, { correct: number; total: number }>();
  for (const band of BAND_ORDER) {
    bandStats.set(band.level, { correct: 0, total: 0 });
  }

  for (const q of EUSKARA_PLACEMENT_QUESTIONS) {
    const bucket = bandStats.get(q.targetLevel)!;
    bucket.total += 1;
    if (answers[q.id] === q.correctIndex) {
      correctCount += 1;
      weightedScore += q.weight;
      bucket.correct += 1;
    }
  }

  const bandBreakdown: PlacementBandSummary[] = BAND_ORDER.map((band) => {
    const stat = bandStats.get(band.level)!;
    return {
      level: band.level,
      cefrCode: band.cefrCode,
      correct: stat.correct,
      total: stat.total,
    };
  });

  const c1Correct = (bandStats.get('maisuak')?.correct ?? 0) >= 1;
  const b2Correct = (bandStats.get('adituak')?.correct ?? 0) >= 1;

  let recommendedLevel: EuskaraLevelId = 'hasiberriak';
  let cefrCode: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' = 'A1';

  if (weightedScore >= 18 && c1Correct && b2Correct) {
    recommendedLevel = 'maisuak';
    cefrCode = 'C1';
  } else if (weightedScore >= 13 && (b2Correct || c1Correct)) {
    recommendedLevel = 'adituak';
    cefrCode = 'B2';
  } else if (weightedScore >= 8) {
    recommendedLevel = 'bidelariak';
    cefrCode = 'B1';
  } else if (weightedScore >= 4) {
    recommendedLevel = 'esploratzaileak';
    cefrCode = 'A2';
  }

  return {
    recommendedLevel,
    cefrCode,
    correctCount,
    totalCount: EUSKARA_PLACEMENT_QUESTIONS.length,
    weightedScore,
    maxWeightedScore,
    bandBreakdown,
  };
}
