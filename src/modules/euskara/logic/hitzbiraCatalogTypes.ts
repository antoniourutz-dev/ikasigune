/** HitzBira's versioned pilot contract. Source forms are never synthesized here. */
export type VerbSystem = 0 | 1 | 2 | 3;
export type VerbMode = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type Determination = 'sg' | 'pl' | 'ind' | 'fixed';

export interface AuxiliaryForm {
  id: string;
  s: VerbSystem;
  m: VerbMode;
  roles: string[];
  form: string;
  variants: string[];
  source: string | null;
  sourceUrl: string | null;
  sourcePage: string | number | null;
  reviewStatus: string | null;
  imageChecked: boolean;
}

export interface DeclensionModel {
  lemma: string;
  group: string;
  type: string;
  fixed: boolean;
  forms: Record<string, (string | null)[]>;
  refs: string[];
  status: string;
  variants: Record<string, string[]>;
}

export interface SyntheticForm {
  id: string;
  lemma: string;
  trans: boolean;
  mode: 0 | 1;
  person: string;
  obj: 'sg' | 'pl' | null;
  form: string;
  source: string | null;
  sourceUrl: string | null;
  reviewStatus: string | null;
}

export interface DeclensionSnapshot {
  meta: {
    sourceRepository: string;
    sourceCommit: string;
    editorialState: string;
    sourcePaths: string[];
    counts: { synthetic: number; declension: number; cases: number };
  };
  cases: string[];
  declension: DeclensionModel[];
  declensionSources: Record<string, [string, string]>;
  synthetic: SyntheticForm[];
}

export interface CatalogPracticeItem {
  id: string;
  kind: 'aux' | 'synthetic' | 'declension';
  label: string;
  promptParts: string[];
  answer: string;
  variants: readonly string[];
  sourceIds: readonly string[];
  editorialState: 'pilot_unreviewed';
  sourceCommit: string;
}
