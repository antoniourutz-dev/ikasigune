import { missionStatus, missionSummary, notebookCards } from '../logic/biraLearning';
import { BIRA_MISSIONS } from '../data/biraCurriculum';
import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Flame,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { READING_PASSAGES } from '../data/grammarAndReadings';
import { CURRICULUM_UNITS, VOCABULARY_BANK } from '../data/vocabulary';
import {
  computeEuskaraAchievements,
  getEuskaraLevelInfo,
  getTotalEuskaraChapterStars,
  TOTAL_EUSKARA_CHAPTER_STARS,
} from '../logic/progressStore';
import type {
  EuskaraAccessoryId,
  EuskaraCompanionId,
  EuskaraProgress,
} from '../types';
import { EuskaraCompanionAvatar } from './EuskaraCompanionAvatar';
import { EuskaraCompanionPanel } from './EuskaraCompanionPanel';

interface EuskaraProgressViewProps {
  progress: EuskaraProgress;
  onUpdateName: (name: string) => void;
  onSelectCompanion: (id: EuskaraCompanionId) => void;
  onEquipAccessory: (id: EuskaraAccessoryId) => void;
  onCompanionHighFive: () => void;
  onResetProgress: () => void;
}

export const EuskaraProgressView: React.FC<EuskaraProgressViewProps> = ({
  progress,
  onUpdateName,
  onSelectCompanion,
  onEquipAccessory,
  onCompanionHighFive,
  onResetProgress,
}) => {
  const [nameInput, setNameInput] = useState(progress.studentName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const lang = progress.supportLanguage;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const levelInfo = getEuskaraLevelInfo(progress.xp);
  const biraTotals = BIRA_MISSIONS.reduce(
    (acc, m) => {
      const status = missionStatus(progress.biraLearning, m.id);
      const summary = missionSummary(progress.biraLearning, m.id);
      return {
        missionsComplete: acc.missionsComplete + (status.complete ? 1 : 0),
        stepsDone: acc.stepsDone + status.index,
        stepsTotal: acc.stepsTotal + m.steps.length,
        firstCorrect: acc.firstCorrect + summary.firstCorrect,
        questions: acc.questions + summary.questions,
      };
    },
    { missionsComplete: 0, stepsDone: 0, stepsTotal: 0, firstCorrect: 0, questions: 0 }
  );
  const achievements = computeEuskaraAchievements(progress);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const worldStars = getTotalEuskaraChapterStars(progress);
  const accuracy =
    progress.totalAttempted > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempted) * 100)
      : 0;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onUpdateName(trimmed);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 sm:px-6 md:pb-12">
      {/* Header + Name editor */}
      <section className="rounded-2xl border border-emerald-200/80 bg-white p-6">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <EuskaraCompanionAvatar
              companionId={progress.selectedCompanion}
              mood="happy"
              accessory={progress.equippedAccessory}
              size="md"
            />
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase">
                {t('Zure bilakaera', 'Tu progreso en Euskara Gunea', 'Your Euskara Gunea progress')}
              </p>
              <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
                {progress.studentName} · {t(levelInfo.titleEu, levelInfo.titleEs, levelInfo.titleEn)}
              </h1>
              <p className="text-sm text-zinc-600 tabular-nums">
                {t('Maila', 'Nivel', 'Level')} {levelInfo.level} · {progress.xp} XP ·{' '}
                {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP{' '}
                {t('hurrengo mailarako', 'para el siguiente nivel', 'to next level')}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveName} className="flex items-center gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={28}
              aria-label={t('Ikaslearen izena', 'Nombre del estudiante', 'Student name')}
              className="w-44 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              {savedNotice ? <Check className="h-4 w-4" /> : null}
              <span>{savedNotice ? t('Gordeta', 'Guardado', 'Saved') : t('Gorde', 'Guardar', 'Save')}</span>
            </button>
          </form>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full bg-emerald-700 transition-all"
            style={{ width: `${levelInfo.progressPercent}%` }}
          />
        </div>
      </section>

      {/* Companion Wardrobe & Switcher */}
      <EuskaraCompanionPanel
        progress={progress}
        onSelectCompanion={onSelectCompanion}
        onEquipAccessory={onEquipAccessory}
        onCompanionHighFive={onCompanionHighFive}
        onSolveExpressChallenge={onCompanionHighFive}
        compact
      />

      <section className="rounded-2xl border border-[#CCE6E7] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold">{t('Birarekin ikasitakoa','Aprendizaje con Bira','Learning with Bira')}</h2>
          <span className="rounded-full bg-[#E8F4F1] px-3 py-1 text-xs font-semibold text-[#0B636A] tabular-nums">
            {biraTotals.missionsComplete}/{BIRA_MISSIONS.length} {t('misio osatuta', 'misiones completadas', 'missions completed')}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#E8F4F1] p-3"><strong className="tabular-nums">{biraTotals.stepsDone}/{biraTotals.stepsTotal}</strong><p className="text-sm">{t('Urrats eginda','Pasos realizados','Steps completed')}</p></div>
          <div className="rounded-xl bg-[#E8F4F1] p-3"><strong className="tabular-nums">{biraTotals.firstCorrect}/{biraTotals.questions}</strong><p className="text-sm">{t('Lehen saiakeran zuzen','Aciertos al primer intento','First-attempt correct')}</p></div>
          <div className="rounded-xl bg-[#E8F4F1] p-3"><strong className="tabular-nums">{notebookCards(progress.biraLearning).filter(c=>c.studied).length}</strong><p className="text-sm">{t('Gramatika-gako landuta','Reglas trabajadas','Grammar rules studied')}</p></div>
        </div>
      </section>
      {/* Metrics Grid */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>{t('Bolada', 'Racha', 'Streak')}</span>
            <Flame className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-zinc-900 tabular-nums">
            {progress.dailyStreak}
          </div>
          <div className="text-xs text-zinc-500 tabular-nums">
            {t('Onena:', 'Mejor:', 'Best:')} {progress.bestDailyStreak}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>{t('Jolasetan landutako hitzak', 'Palabras practicadas en juegos', 'Words practised in games')}</span>
            <Sparkles className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-zinc-900 tabular-nums">
            {progress.masteredVocabIds.length}
            <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">/{VOCABULARY_BANK.length}</span>
          </div>
          <div className="text-xs text-zinc-500 tabular-nums">
            {progress.sentencesBuilt} {t('esaldi eraikita', 'frases creadas', 'sentences built')}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>{t('Zehaztasuna', 'Precisión', 'Accuracy')}</span>
            <Target className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-zinc-900 tabular-nums">
            {accuracy}%
          </div>
          <div className="text-xs text-zinc-500 tabular-nums">
            {progress.totalCorrect}/{progress.totalAttempted}{' '}
            {t('zuzen', 'aciertos', 'correct')}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>{t('Aurreko jarduerak eta irakurmenak', 'Actividades anteriores y lecturas', 'Earlier activities and readings')}</span>
            <BookOpen className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-zinc-900 tabular-nums">
            {progress.completedUnitIds.length}/{CURRICULUM_UNITS.length}
          </div>
          <div className="text-xs text-zinc-500 tabular-nums">
            {progress.completedReadingIds.length}/{READING_PASSAGES.length}{' '}
            {t('irakurmen', 'lecturas', 'readings')}
          </div>
        </div>
      </section>

      {/* Adventures, Arcade & C1 Highlights */}
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200/80 bg-emerald-50/40 px-4 py-3.5">
          <div>
            <div className="text-xs font-semibold text-emerald-800">
              {t('Munduetako izarrak', 'Estrellas de Mundos', 'World Adventure Stars')}
            </div>
            <div className="mt-0.5 font-display text-xl font-bold text-zinc-900 tabular-nums">
              {worldStars}
              <span className="text-sm font-medium text-zinc-500">/{TOTAL_EUSKARA_CHAPTER_STARS}</span>
            </div>
          </div>
          <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-amber-200/80 bg-amber-50/40 px-4 py-3.5">
          <div>
            <div className="text-xs font-semibold text-amber-800">
              {t('Tximista 60s errekorra', 'Récord Tximista 60s', 'Tximista 60s Record')}
            </div>
            <div className="mt-0.5 font-display text-xl font-bold text-zinc-900 tabular-nums">
              {progress.tximistaBestScore} <span className="text-xs font-medium text-zinc-500">pts</span>
            </div>
          </div>
          <Zap className="h-5 w-5 text-amber-700" />
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-3.5">
          <div>
            <div className="text-xs font-semibold text-zinc-600">
              {t('erronkak gaindituta', 'Retos superados', 'challenges solved')}
            </div>
            <div className="mt-0.5 font-display text-xl font-bold text-zinc-900 tabular-nums">
              {progress.c1ChallengesSolved}
            </div>
          </div>
          <Trophy className="h-5 w-5 text-emerald-600" />
        </div>
      </section>

      {/* Achievements (12 real badges) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            {t('Lorpenak', 'Logros de Euskara Gunea', 'Euskara Gunea Achievements')}
          </h2>
          <span className="text-xs font-semibold text-emerald-700 tabular-nums">
            {unlockedCount} / {achievements.length}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`flex items-start gap-3 rounded-2xl border p-4 ${
                ach.unlocked
                  ? 'border-emerald-200 bg-emerald-50/50'
                  : 'border-zinc-200 bg-white'
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  ach.unlocked
                    ? 'bg-emerald-700 text-white'
                    : 'bg-zinc-100 text-zinc-400'
                }`}
              >
                <Award className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-zinc-900">
                    {t(ach.titleEu, ach.titleEs, ach.titleEn)}
                  </h3>
                  <span className="font-mono text-[11px] font-semibold text-zinc-500 tabular-nums">
                    {ach.progressLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-600">
                  {t(ach.descEu, ach.descEs, ach.descEn)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-zinc-900">
          {t('Azken saioak', 'Actividad reciente', 'Recent sessions')}
        </h2>
        {progress.recentSessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-6 text-center text-sm text-zinc-500">
            {t(
              'Oraindik ez duzu saiorik osatu. Hasi Hitz-Ehiza edo Eguneko Erronkarekin!',
              'Todavía no hay sesiones registradas. ¡Empieza con Hitz-Ehiza o el Reto Diario!',
              'No sessions recorded yet. Start with Hitz-Ehiza or the Daily Challenge!'
            )}
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white">
            {progress.recentSessions.slice(0, 8).map((sess) => (
              <div
                key={sess.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-semibold text-zinc-900">{sess.title}</div>
                  <div className="text-xs text-zinc-500 tabular-nums">
                    {sess.correct}/{sess.total} {t('zuzen', 'aciertos', 'correct')} ·{' '}
                    {new Date(sess.dateIso).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${n <= sess.stars ? 'fill-amber-400 text-amber-500' : 'text-zinc-200'}`}
                      />
                    ))}
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                    +{sess.xpEarned} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Safe local reset */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 px-5 py-4">
        <div className="text-xs text-zinc-600">
          {t(
            'Aurrerapen guztia gailu honetan gordetzen da lokalki.',
            'Todo el progreso de Euskara Gunea se guarda localmente en este dispositivo.',
            'All Euskara Gunea progress is stored locally on this device.'
          )}
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-red-300 hover:text-red-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('Berrabiarazi Euskara datuak', 'Reiniciar progreso de Euskera', 'Reset Euskara progress')}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              {t('Bai, ezabatu', 'Confirmar reinicio', 'Confirm reset')}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700"
            >
              {t('Utzi', 'Cancelar', 'Cancel')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
