import React, { useMemo, useState } from 'react';
import { BiraCatalogLab } from './BiraCatalogLab';
import { BiraPracticeStudio } from './BiraPracticeStudio';
import { Award, BookMarked, CheckCircle2, Search, Sliders, Table2, Volume2 } from 'lucide-react';
import { C1_MOODS_REFERENCE_TABLE, NOR_NORI_NORK_TABLE } from '../data/c1AndWorldsContent';
import { VERB_REFERENCE_TABLE } from '../data/grammarAndReadings';
import {
  EUSKARA_ASSETS,
  VOCAB_CATEGORIES,
  VOCABULARY_BANK,
} from '../data/vocabulary';
import {
  inflectBasqueNoun,
  WORKSHOP_NOUN_STEMS,
} from '../logic/euskaraEngine';
import { euskaraSfx, speakBasqueText } from '../logic/soundFx';
import type { BasqueCaseId, EuskaraProgress, VocabCategoryId } from '../types';
import { srcSetFor } from '../../../assets/images';

interface GrammarWorkshopViewProps {
  progress: EuskaraProgress;
  startWithReview?:boolean;
  exploreForm?:string;
  onExploreWorkshop: (workshopId: string) => void;
}

const CASES: { id: BasqueCaseId; label: string; question: string }[] = [
  { id: 'nor', label: 'NOR', question: 'Nor / Zer?' },
  { id: 'nork', label: 'NORK', question: 'Nork?' },
  { id: 'non', label: 'NON', question: 'Non?' },
  { id: 'nora', label: 'NORA', question: 'Nora?' },
  { id: 'nondik', label: 'NONDIK', question: 'Nondik?' },
  { id: 'norekin', label: 'NOREKIN', question: 'Norekin?' },
];

type WorkshopTab = 'deklinabidea' | 'aditzak' | 'c1-taulak' | 'hiztegia' | 'hitzbira-pilot' | 'hitzbira-practice';

export const GrammarWorkshopView: React.FC<GrammarWorkshopViewProps> = ({
  progress,
  startWithReview=false,
  exploreForm,
  onExploreWorkshop,
}) => {
  const [activeTab, setActiveTab] = useState<WorkshopTab>(startWithReview?'hitzbira-practice':'deklinabidea');
  const [selectedStemIdx, setSelectedStemIdx] = useState(0);
  const [selectedCase, setSelectedCase] = useState<BasqueCaseId>('non');
  const [activeVerbRowIdx, setActiveVerbRowIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [vocabCat, setVocabCat] = useState<VocabCategoryId | 'all'>('all');

  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const selectedNoun = WORKSHOP_NOUN_STEMS[selectedStemIdx];
  const inflected = useMemo(
    () => inflectBasqueNoun(selectedNoun, selectedCase),
    [selectedNoun, selectedCase]
  );

  const filteredVocab = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VOCABULARY_BANK.filter((entry) => {
      if (vocabCat !== 'all' && entry.category !== vocabCat) return false;
      if (!q) return true;
      return (
        entry.eu.toLowerCase().includes(q) ||
        entry.es.toLowerCase().includes(q) ||
        entry.en.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, vocabCat]);

  const handleSelectStem = (idx: number) => {
    setSelectedStemIdx(idx);
    euskaraSfx.tap(soundOn);
    onExploreWorkshop('deklinabide-makina');
  };

  const handleSelectCase = (caseId: BasqueCaseId) => {
    setSelectedCase(caseId);
    euskaraSfx.tap(soundOn);
    onExploreWorkshop('deklinabide-makina');
  };

  const handleTabChange = (tab: WorkshopTab) => {
    setActiveTab(tab);
    if (tab === 'aditzak') onExploreWorkshop('aditz-taula');
    if (tab === 'c1-taulak') onExploreWorkshop('c1-taulak');
    if (tab === 'hiztegia') onExploreWorkshop('hiztegi-bisuala');
    if (tab === 'hitzbira-pilot') onExploreWorkshop('aditz-taula');
  };

  const activeVerbRow = VERB_REFERENCE_TABLE[activeVerbRowIdx];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 sm:px-6 md:pb-12">
      {/* Header Banner */}
      <section className="overflow-hidden rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] shadow-2xs">
        <div className="grid items-stretch md:grid-cols-12">
          <div className="flex flex-col justify-between p-6 md:col-span-8">
            <div className="space-y-1.5">
              <p className="text-xs font-bold tracking-wider text-[#0B666D] uppercase">
                {t('Hizkuntza-laborategia · A1 → C1', 'Laboratorio lingüístico interactivo · A1 → C1', 'Interactive Basque lab · A1 → C1')}
              </p>
              <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                {t('Deklinabide-Tailerra eta Hiztegia', 'Taller de Declinación, Verbos C1 y Diccionario', 'Declension, C1 Verbs & Visual Dictionary')}
              </h1>
              <p className="text-sm text-slate-600">
                {t(
                  `Ikusi nola elkartzen diren oinak eta atzizkiak, arakatu aditz-taulak (C1/EGA barne) eta bilatu ${VOCABULARY_BANK.length} hitz adibideekin.`,
                  `Experimenta en directo cómo se unen raíces y sufijos en Euskara Batua, consulta tablas hasta C1/EGA y busca entre ${VOCABULARY_BANK.length} palabras.`,
                  `See Basque morphophonology live, inspect A1–C1 verb tables, and explore ${VOCABULARY_BANK.length} words with spoken examples.`
                )}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {(
                [
                  {
                    id: 'deklinabidea',
                    label: t('Deklinabide-Makina', 'Máquina de Sufijos', 'Suffix Builder'),
                    icon: Sliders,
                  },
                  {
                    id: 'aditzak',
                    label: t('Aditz-Taula (A1–B1)', 'Tabla Verbos (A1–B1)', 'Verbs (A1–B1)'),
                    icon: Table2,
                  },
                  {
                    id: 'c1-taulak',
                    label: t('B2–C1 Taulak (EGA)', 'Tablas B2–C1 (EGA)', 'B2–C1 Tables (EGA)'),
                    icon: Award,
                  },
                  {
                    id: 'hitzbira-practice',
                    label: t('Tutorea · Proba','Tutor · Piloto','Tutor · Pilot'),
                    icon: CheckCircle2,
                  },
                  {
                    id: 'hitzbira-pilot',
                    label: t('HitzBira · Proba', 'HitzBira · Piloto', 'HitzBira · Pilot'),
                    icon: Table2,
                  },
                  {
                    id: 'hiztegia',
                    label: t(`Hiztegia (${VOCABULARY_BANK.length})`, `Diccionario (${VOCABULARY_BANK.length})`, `Dictionary (${VOCABULARY_BANK.length})`),
                    icon: BookMarked,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F7E86] text-white shadow-xs'
                        : 'border border-[#CFE7E6] bg-[#F2F9F8] text-slate-700 hover:border-[#0F7E86] hover:text-[#0B666D]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative hidden min-h-[180px] bg-[#0B3B40] md:col-span-4 md:block">
            <img
              src={EUSKARA_ASSETS.workshop}
              srcSet={srcSetFor(EUSKARA_ASSETS.workshop)}
              sizes="(min-width: 1024px) 33vw, 100vw"
              alt="Deklinabide-Tailerra"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        </div>
      </section>

      {activeTab === 'hitzbira-practice' && <BiraPracticeStudio progress={progress} exploreForm={exploreForm}/>}
      {activeTab === 'hitzbira-pilot' && <BiraCatalogLab lang={lang} soundOn={soundOn} />}

      {/* TAB 1: Interactive Declension Machine */}
      {activeTab === 'deklinabidea' && (
        <section className="space-y-5">
          {/* Live Result Equation Card */}
          <div className="rounded-2xl border border-[#CFE7E6] bg-[#E9F5F4]/80 p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#0B666D]">
                <span className="tracking-wider uppercase">{inflected.caseId}</span> ·{' '}
                <span>{inflected.questionEu}</span>
              </span>
              <button
                type="button"
                onClick={() => speakBasqueText(inflected.form, soundOn)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7E6] bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#0B666D] hover:bg-[#0F7E86] hover:text-white transition-colors cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{t('Entzun forma', 'Escuchar', 'Listen')}</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 font-display text-2xl font-bold sm:text-4xl">
              <span className="rounded-xl border border-[#DFD7C8] bg-[#FFFDF9] px-3.5 py-2 text-slate-800">
                {inflected.stem}
              </span>
              <span className="text-slate-400">+</span>
              <span className="rounded-xl border border-[#7CCFD1] bg-[#D6EFEF] px-3.5 py-2 text-[#0A4F54]">
                {inflected.suffix}
              </span>
              <span className="text-slate-400">=</span>
              <span className="rounded-xl bg-[#0F7E86] px-4 py-2 text-white shadow-xs">
                {inflected.form}
              </span>
            </div>

            <div className="mt-4 space-y-1 border-t border-[#CFE7E6] pt-3.5 text-sm">
              <p className="font-semibold text-slate-900">
                {lang === 'en' ? inflected.meaningEn : inflected.meaningEs}
              </p>
              <p className="text-slate-600">
                {lang === 'en' ? inflected.ruleEn : inflected.ruleEs}
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Noun Stem Selector */}
            <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 shadow-2xs">
              <h2 className="text-xs font-bold tracking-wider text-[#0B666D] uppercase">
                1. {t('Aukeratu izen-oina (bokalez edo kontsonantez)', 'Elige una raíz (vocal o consonante)', 'Pick a noun stem (vowel or consonant)')}
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {WORKSHOP_NOUN_STEMS.map((item, idx) => {
                  const selected = idx === selectedStemIdx;
                  return (
                    <button
                      key={item.stem}
                      type="button"
                      onClick={() => handleSelectStem(idx)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#0F7E86] bg-[#E9F5F4] text-[#0A4F54]'
                          : 'border-[#DCEAE9] bg-[#FFFDF9] text-slate-800 hover:border-[#0F7E86]'
                      }`}
                    >
                      <div className="font-display text-base font-bold">{item.stem}</div>
                      <div className="text-xs text-slate-500">
                        {lang === 'en' ? item.en : item.es} ·{' '}
                        {item.endsInOrganicA
                          ? '-a'
                          : item.endsInVowel
                            ? t('bokala', 'vocal', 'vowel')
                            : t('konts.', 'cons.', 'cons.')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Case Selector */}
            <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 shadow-2xs">
              <h2 className="text-xs font-bold tracking-wider text-[#0B666D] uppercase">
                2. {t('Aukeratu deklinabide-kasua', 'Elige el caso de declinación', 'Pick the grammatical case')}
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {CASES.map((c) => {
                  const selected = selectedCase === c.id;
                  const preview = inflectBasqueNoun(selectedNoun, c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCase(c.id)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#0B666D] bg-[#0F7E86] text-white'
                          : 'border-[#DCEAE9] bg-[#FFFDF9] text-slate-800 hover:border-[#0F7E86]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold">{c.label}</span>
                        <span
                          className={`font-mono text-xs ${
                            selected ? 'text-[#CFE7E6]' : 'text-[#0B666D]'
                          }`}
                        >
                          {preview.suffix}
                        </span>
                      </div>
                      <div
                        className={`mt-0.5 text-xs ${
                          selected ? 'text-[#E9F5F4]' : 'text-slate-500'
                        }`}
                      >
                        {c.question}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: Interactive Verb Matrix */}
      {activeTab === 'aditzak' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-[#CFE7E6] bg-[#E9F5F4]/80 p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#0B666D]">
                  {t('Hautatutako pertsona', 'Persona seleccionada', 'Selected pronoun')}
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  NOR: {activeVerbRow.pronounNor} · NORK: {activeVerbRow.pronounNork}
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakBasqueText(
                    `${activeVerbRow.pronounNor} ${activeVerbRow.izan}. ${activeVerbRow.pronounNor} ${activeVerbRow.egon}. ${activeVerbRow.pronounNork} ${activeVerbRow.ukanSg}.`,
                    soundOn
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7E6] bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#0B666D] hover:bg-[#0F7E86] hover:text-white transition-colors cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{t('Entzun lerroa', 'Escuchar fila', 'Listen to row')}</span>
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
              <div className="rounded-xl bg-[#FFFDF9] p-2.5 border border-[#CFE7E6]">
                <div className="text-slate-500">IZAN (ser)</div>
                <div className="mt-0.5 font-display text-base font-bold text-slate-900">
                  {activeVerbRow.pronounNor} {activeVerbRow.izan}
                </div>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] p-2.5 border border-[#CFE7E6]">
                <div className="text-slate-500">EGON (estar)</div>
                <div className="mt-0.5 font-display text-base font-bold text-slate-900">
                  {activeVerbRow.pronounNor} {activeVerbRow.egon}
                </div>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] p-2.5 border border-[#CFE7E6]">
                <div className="text-slate-500">JOAN (ir)</div>
                <div className="mt-0.5 font-display text-base font-bold text-slate-900">
                  {activeVerbRow.pronounNor} {activeVerbRow.joan}
                </div>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] p-2.5 border border-[#CFE7E6]">
                <div className="text-slate-500">UKAN (sg)</div>
                <div className="mt-0.5 font-display text-base font-bold text-[#0B666D]">
                  {activeVerbRow.pronounNork} {activeVerbRow.ukanSg}
                </div>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] p-2.5 border border-[#CFE7E6]">
                <div className="text-slate-500">UKAN (pl)</div>
                <div className="mt-0.5 font-display text-base font-bold text-[#0B666D]">
                  {activeVerbRow.pronounNork} {activeVerbRow.ukanPl}
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] shadow-2xs">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#CFE7E6] bg-[#FAF6EE] text-xs font-bold text-slate-500 uppercase">
                  <th className="px-4 py-3">NOR</th>
                  <th className="px-4 py-3">IZAN</th>
                  <th className="px-4 py-3">EGON</th>
                  <th className="px-4 py-3">JOAN</th>
                  <th className="px-4 py-3">NORK</th>
                  <th className="px-4 py-3">UKAN (sg)</th>
                  <th className="px-4 py-3">UKAN (pl)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F1F0]">
                {VERB_REFERENCE_TABLE.map((row, idx) => {
                  const selected = idx === activeVerbRowIdx;
                  return (
                    <tr
                      key={row.pronounNor}
                      onClick={() => {
                        setActiveVerbRowIdx(idx);
                        euskaraSfx.tap(soundOn);
                      }}
                      className={`cursor-pointer transition-colors ${
                        selected ? 'bg-[#E9F5F4] font-semibold' : 'hover:bg-[#F7FBFA]'
                      }`}
                    >
                      <td className="px-4 py-3 font-bold text-slate-900">{row.pronounNor}</td>
                      <td className="px-4 py-3 text-slate-800">{row.izan}</td>
                      <td className="px-4 py-3 text-slate-800">{row.egon}</td>
                      <td className="px-4 py-3 text-slate-800">{row.joan}</td>
                      <td className="px-4 py-3 font-bold text-[#0A4F54]">{row.pronounNork}</td>
                      <td className="px-4 py-3 text-[#0B666D]">{row.ukanSg}</td>
                      <td className="px-4 py-3 text-[#0B666D]">{row.ukanPl}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: B2–C1 Reference Tables (NOR-NORI-NORK + Baldintza/Ahalera/Subjuntiboa) */}
      {activeTab === 'c1-taulak' && (
        <section className="space-y-6">
          {/* Table A: NOR-NORI & NOR-NORI-NORK */}
          <div className="space-y-3">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#0B666D] uppercase">
                {t('B1–B2 Aditz-sistema', 'Sistema verbal B1–B2', 'B1–B2 Dative Auxiliary System')}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900">
                NOR-NORI &amp; NOR-NORI-NORK
              </h2>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] shadow-2xs">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#CFE7E6] bg-[#FAF6EE] text-xs font-bold text-slate-500 uppercase">
                    <th className="px-4 py-3">NORI</th>
                    <th className="px-4 py-3">NOR-NORI (sg)</th>
                    <th className="px-4 py-3">NOR-NORI (pl)</th>
                    <th className="px-4 py-3">{t('NOR-NORI-NORK adibideak', 'Ejemplos NOR-NORI-NORK', 'NOR-NORI-NORK examples')}</th>
                    <th className="px-4 py-3 text-right">{t('Audioa', 'Audio', 'Audio')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6F1F0]">
                  {NOR_NORI_NORK_TABLE.map((row) => {
                    const extras = Object.entries(row)
                      .filter(([k]) => !['nori', 'norNoriSg', 'norNoriPl'].includes(k))
                      .map(([, v]) => v);
                    return (
                      <tr key={row.nori} className="hover:bg-[#E9F5F4]/50">
                        <td className="px-4 py-3 font-bold text-slate-900">{row.nori}</td>
                        <td className="px-4 py-3 font-semibold text-[#0A4F54]">{row.norNoriSg}</td>
                        <td className="px-4 py-3 font-semibold text-[#0B666D]">{row.norNoriPl}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700">
                          {extras.join(' · ')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              speakBasqueText(
                                `${row.norNoriSg}, ${row.norNoriPl}, ${extras.join(', ')}`,
                                soundOn
                              )
                            }
                            aria-label={`Entzun ${row.nori}`}
                            className="inline-flex rounded-lg border border-[#CFE7E6] bg-[#FFFDF9] p-1.5 text-[#0B666D] hover:border-[#0F7E86] hover:bg-[#E9F5F4] cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table B: C1 Baldintza, Ahalera & Subjuntiboa */}
          <div className="space-y-3">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#0B666D] uppercase">
                {t('C1 / EGA Aditz-moduak', 'Modos verbales C1 / EGA', 'C1 / EGA Moods Matrix')}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Baldintza Hipotetikoa · Ahalera · Subjuntiboa
              </h2>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] shadow-2xs">
              <table className="w-full min-w-[660px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#CFE7E6] bg-[#FAF6EE] text-xs font-bold text-slate-500 uppercase">
                    <th className="px-4 py-3">{t('Pertsona', 'Persona', 'Person')}</th>
                    <th className="px-4 py-3">Bald. NOR</th>
                    <th className="px-4 py-3">Ondorio NOR</th>
                    <th className="px-4 py-3">Bald. NORK</th>
                    <th className="px-4 py-3">Ondorio NORK</th>
                    <th className="px-4 py-3">Ahalera</th>
                    <th className="px-4 py-3">Subjuntiboa</th>
                    <th className="px-4 py-3 text-right">{t('Audioa', 'Audio', 'Audio')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6F1F0]">
                  {C1_MOODS_REFERENCE_TABLE.map((row) => (
                    <tr key={row.person} className="hover:bg-[#E9F5F4]/50">
                      <td className="px-4 py-3 font-bold text-slate-900">{row.person}</td>
                      <td className="px-4 py-3 text-slate-800">{row.baldintzaNor}</td>
                      <td className="px-4 py-3 text-slate-800">{row.ondorioNor}</td>
                      <td className="px-4 py-3 font-semibold text-[#0A4F54]">{row.baldintzaNork}</td>
                      <td className="px-4 py-3 font-semibold text-[#0A4F54]">{row.ondorioNork}</td>
                      <td className="px-4 py-3 font-semibold text-[#0F7E86]">{row.ahaleraNork}</td>
                      <td className="px-4 py-3 font-semibold text-[#9A4E2F]">{row.subjuntiboNork}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            speakBasqueText(
                              `${row.baldintzaNor}, ${row.ondorioNor}, ${row.baldintzaNork}, ${row.ondorioNork}, ${row.ahaleraNork}, ${row.subjuntiboNork}`,
                              soundOn
                            )
                          }
                          aria-label={`Entzun ${row.person}`}
                          className="inline-flex rounded-lg border border-[#CFE7E6] bg-[#FFFDF9] p-1.5 text-[#0B666D] hover:border-[#0F7E86] hover:bg-[#E9F5F4] cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: Searchable 100-word Visual Dictionary */}
      {activeTab === 'hiztegia' && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(
                  'Bilatu euskaraz, gaztelaniaz edo ingelesez...',
                  'Buscar en euskera, español o inglés...',
                  'Search in Basque, Spanish, or English...'
                )}
                className="w-full rounded-xl border border-[#CFE7E6] bg-[#F7FBFA] py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-[#0F7E86] focus:bg-[#FFFDF9] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setVocabCat('all')}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  vocabCat === 'all'
                    ? 'bg-[#0F7E86] text-white'
                    : 'bg-[#F2F9F8] text-slate-700 hover:bg-[#E9F5F4] hover:text-[#0B666D]'
                }`}
              >
                {t('Guztiak', 'Todas', 'All')}
              </button>
              {VOCAB_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setVocabCat(cat.id)}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    vocabCat === cat.id
                      ? 'bg-[#0F7E86] text-white'
                      : 'bg-[#F2F9F8] text-slate-700 hover:bg-[#E9F5F4] hover:text-[#0B666D]'
                  }`}
                >
                  {t(cat.labelEu, cat.labelEs, cat.labelEn)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVocab.map((entry) => {
              const mastered = progress.masteredVocabIds.includes(entry.id);
              return (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-4 shadow-2xs transition-colors hover:border-[#0F7E86]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-display text-lg font-bold text-slate-900">
                            {entry.eu}
                          </h3>
                          {mastered && (
                            <CheckCircle2 className="h-4 w-4 text-[#0F7E86]" />
                          )}
                        </div>
                        <p className="text-xs font-bold text-[#0B666D]">
                          {lang === 'en' ? entry.en : entry.es}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakBasqueText(entry.eu, soundOn)}
                        aria-label={`Entzun ${entry.eu}`}
                        className="rounded-lg border border-[#CFE7E6] bg-[#F7FBFA] p-1.5 text-[#0B666D] hover:border-[#0F7E86] hover:bg-[#E9F5F4] cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                      “{entry.exampleEu}”
                    </p>
                    {lang !== 'eu' && (
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {lang === 'en' ? entry.exampleEn : entry.exampleEs}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
