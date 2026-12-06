import { HITZBIRA_NOUN_SYNTHETIC as nominal } from '../data/hitzbiraDeclTrinko.generated';
import { AUX_01 } from '../data/hitzbiraAux01.generated';
import { AUX_23 } from '../data/hitzbiraAux23.generated';
import { AUX_45 } from '../data/hitzbiraAux45.generated';
import { AUX_67 } from '../data/hitzbiraAux67.generated';
import { AUX_89 } from '../data/hitzbiraAux89.generated';
import { AUX_10 } from '../data/hitzbiraAux10.generated';
import type { AuxiliaryForm, CatalogPracticeItem, DeclensionModel, Determination, SyntheticForm, VerbMode, VerbSystem } from './hitzbiraCatalogTypes';
import type { EuskaraWorldId } from '../types';

export const CATALOG_PROVENANCE = nominal.meta;
export const DECLENSION_CASES = nominal.cases;
export const DECLENSION_MODELS: readonly DeclensionModel[] = nominal.declension;
export const DECLENSION_SOURCES = nominal.declensionSources;
export const SYNTHETIC_FORMS: readonly SyntheticForm[] = nominal.synthetic;
export const AUXILIARY_FORMS: readonly AuxiliaryForm[] = [...AUX_01, ...AUX_23, ...AUX_45, ...AUX_67, ...AUX_89, ...AUX_10];
export const VERB_SYSTEMS = ['NOR', 'NOR-NORI', 'NOR-NORK', 'NOR-NORI-NORK'] as const;
export const ROLE_LABELS = [['NOR'], ['NOR','NORI'], ['NOR','NORK'], ['NOR','NORI','NORK']] as const;
export const VERB_MODES = [
  'Indikatiboa · Oraina', 'Indikatiboa · Iragana', 'Baldintza', 'Ondorioa · Oraina',
  'Ondorioa · Iragana', 'Ahalera · Oraina', 'Ahalera · Iragana', 'Ahalera · Alegiazkoa',
  'Subjuntiboa · Oraina', 'Subjuntiboa · Iragana', 'Agintera',
] as const;
export const DETERMINATIONS = ['sg','pl','ind'] as const;
const verbById = new Map(AUXILIARY_FORMS.map(row => [row.id, row]));
const modelByLemma = new Map(DECLENSION_MODELS.map(row => [row.lemma, row]));
const sourceCommit = CATALOG_PROVENANCE.sourceCommit;
const editorialState = 'pilot_unreviewed' as const;

export function isHika(row: AuxiliaryForm): boolean {
  return row.roles.some(role => /^(hi|hiri|hik)(?:$|\s)/.test(role));
}

export function selectAuxiliary(system: VerbSystem, mode: VerbMode, includeHika = false): AuxiliaryForm[] {
  return AUXILIARY_FORMS.filter(row => row.s === system && row.m === mode && (includeHika || !isHika(row)));
}

export function findAuxiliary(id: string): AuxiliaryForm | undefined {
  return verbById.get(id);
}

export function getDeclension(lemma: string, caseId: string, determination: Determination): CatalogPracticeItem | undefined {
  const model = modelByLemma.get(lemma);
  if (!model || model.fixed !== (determination === 'fixed')) return undefined;
  const index = determination === 'fixed' ? 0 : DETERMINATIONS.indexOf(determination);
  const answer = model.forms[caseId]?.[index];
  if (!answer) return undefined;
  return {
    id: 'decl:' + encodeURIComponent(lemma) + ':' + caseId + ':' + determination,
    kind: 'declension', label: lemma, promptParts: [caseId, determination],
    answer, variants: model.variants[caseId + ':' + determination] ?? [],
    sourceIds: model.refs, editorialState, sourceCommit,
  };
}

export function auxiliaryPractice(row: AuxiliaryForm): CatalogPracticeItem {
  return { id: 'aux:' + row.id, kind: 'aux', label: VERB_SYSTEMS[row.s],
    promptParts: [VERB_MODES[row.m], ...row.roles.map((role, i) => ROLE_LABELS[row.s][i] + ': ' + role)],
    answer: row.form, variants: row.variants, sourceIds: [row.id], editorialState, sourceCommit };
}

export function syntheticPractice(row: SyntheticForm): CatalogPracticeItem {
  return { id: 'synthetic:' + row.id, kind: 'synthetic', label: row.lemma,
    promptParts: [VERB_MODES[row.mode], row.person, ...(row.obj ? ['NOR: ' + (row.obj === 'sg' ? 'hura' : 'haiek')] : [])],
    answer: row.form, variants: [], sourceIds: [row.id], editorialState, sourceCommit };
}

export function normalizeAnswer(text: string): string {
  return text.normalize('NFC').trim().toLocaleLowerCase('eu').replace(/\s+/g,' ');
}

export function checkCatalogAnswer(item: CatalogPracticeItem, answer: string): boolean {
  const input = normalizeAnswer(answer);
  return Boolean(input) && [item.answer, ...item.variants].some(value => normalizeAnswer(value) === input);
}

/** Provisional pedagogical filters. Never infer official CEFR from source-mode codes. */
export const WORLD_CATALOG_SCOPE: Record<EuskaraWorldId, { systems: readonly VerbSystem[]; modes: readonly VerbMode[]; cases: readonly string[]; determinations: readonly Determination[]; groups: readonly string[] }> = {
  kostaldea: { systems: [0,2], modes: [0], cases: ['NOR','NORK','NORI','NON','NORA','NONDIK'], determinations: ['sg'], groups: ['Bokala','Kontsonantea'] },
  basoa: { systems: [0,1,2,3], modes: [0,1], cases: ['NOR','NORK','NORI','NOREN','NOREKIN','NON','NORA','NONDIK','NONGO'], determinations: ['sg','pl'], groups: ['Bokala','Kontsonantea','-a itsatsia','Biziduna'] },
  plaza: { systems: [0,1,2,3], modes: [0,1,2,3,5,10], cases: DECLENSION_CASES, determinations: ['sg','pl','ind','fixed'], groups: [...new Set(DECLENSION_MODELS.map(m=>m.group))] },
  gailurra: { systems: [0,1,2,3], modes: [0,1,2,3,4,5,6,7,8,9,10], cases: DECLENSION_CASES, determinations: ['sg','pl','ind','fixed'], groups: [...new Set(DECLENSION_MODELS.map(m=>m.group))] },
};

/** Preview only: callers must explicitly opt in to unreviewed content; no production game wiring yet. */
export function getWorldPracticePool(world: EuskaraWorldId, kind: CatalogPracticeItem['kind'], options: { allowPilot?: boolean } = {}): CatalogPracticeItem[] {
  if (!options.allowPilot) return [];
  const scope = WORLD_CATALOG_SCOPE[world];
  if (kind === 'aux') return AUXILIARY_FORMS.filter(r => scope.systems.includes(r.s) && scope.modes.includes(r.m) && !isHika(r)
    && (world !== 'kostaldea' || r.s === 0 || ['hura','haiek'].includes(r.roles[0]))).map(auxiliaryPractice);
  if (kind === 'synthetic') return SYNTHETIC_FORMS.filter(r => scope.modes.includes(r.mode)
    && (world !== 'kostaldea' || ['joan','etorri','egon','ibili'].includes(r.lemma))).map(syntheticPractice);
  return DECLENSION_MODELS.filter(m=>scope.groups.includes(m.group)).flatMap(m =>
    scope.cases.flatMap(caseId => scope.determinations.flatMap(d => {
      const item = getDeclension(m.lemma, caseId, d);
      return item ? [item] : [];
    })));
}
