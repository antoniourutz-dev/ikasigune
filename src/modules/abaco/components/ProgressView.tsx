import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { buildProgressReportText } from '../math/adaptiveEngine';
import { AGE_TRACKS, TopicId, getTopicById, getTopicsForTrack } from '../math/curriculum';
import {
  StudentProgress,
  computeAchievements,
  getLevelInfo,
  getPracticeAccuracy,
  getTrackMasteryAverage,
  hasLegacyAbacoAccuracySessions,
} from '../math/progressStore';

interface ProgressViewProps {
  progress: StudentProgress;
  onUpdateName: (name: string) => void;
  onPracticeTopic: (topicId: TopicId) => void;
  onResetProgress: () => void;
  onReopenOnboarding?: () => void;
}

export function ProgressView({
  progress,
  onUpdateName,
  onPracticeTopic,
  onResetProgress,
  onReopenOnboarding,
}: ProgressViewProps) {
  const [editingName, setEditingName] = useState(progress.studentName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);

  const level = getLevelInfo(progress.xp);
  const accuracy = getPracticeAccuracy(progress);
  const achievements = computeAchievements(progress);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const handleSaveName = () => {
    const trimmed = editingName.trim();
    if (trimmed) {
      onUpdateName(trimmed.slice(0, 32));
    }
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(buildProgressReportText(progress));
      setReportCopied(true);
      window.setTimeout(() => setReportCopied(false), 2600);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Header & Student Profile */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            Panel de progreso local · Guardado en este dispositivo
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Mi progreso matemático
          </h1>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {reportCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                ¡Copiado!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copiar informe
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Imprimir
          </button>
          <label htmlFor="student-name-input" className="sr-only">
            Nombre del estudiante
          </label>
          <input
            id="student-name-input"
            type="text"
            value={editingName}
            maxLength={32}
            onChange={(e) => setEditingName(e.target.value)}
            onBlur={handleSaveName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveName();
            }}
            placeholder="Tu nombre"
            className="px-3.5 py-2 text-sm font-medium text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#2563EB] flex-1 min-w-[140px] sm:w-44 sm:flex-none"
          />
          <button
            type="button"
            onClick={handleSaveName}
            className="px-3.5 py-2 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            Guardar
          </button>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">Estudiante · {progress.studentName}</div>
            <div className="font-display text-2xl font-bold text-slate-900 mt-0.5">
              Nivel {level.level} — {level.title}
            </div>
          </div>
          <div className="text-sm font-mono tabular-nums text-slate-600">
            {level.currentLevelXp} / {level.nextLevelXp} XP para el Nivel {level.level + 1}
          </div>
        </div>

        <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            style={{ width: `${level.progressPercent}%` }}
            className="h-full bg-[#58527A] rounded-full transition-all"
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 pt-2 border-t border-slate-100">
          <div>
            <div className="text-xs text-slate-500">XP totales</div>
            <div className="font-mono text-2xl font-bold text-[#58527A] tabular-nums mt-0.5">
              {progress.xp}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Racha diaria</div>
            <div className="font-mono text-2xl font-bold text-[#EA580C] tabular-nums mt-0.5 inline-flex items-center gap-1">
              <Flame className="w-5 h-5 fill-orange-400 text-[#EA580C]" aria-hidden="true" />
              {progress.dailyStreak} {progress.dailyStreak === 1 ? 'día' : 'días'}
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">
              Récord: {progress.bestDailyStreak} · {progress.completedDailyDates.length} retos
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Retos y ejercicios</div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {progress.practiceEvidence?.correct ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">
              {progress.practiceEvidence?.attempted ?? 0} intentos registrados
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Precisión de práctica nueva</div>
            <div className="font-mono text-2xl font-bold text-[#059669] tabular-nums mt-0.5">
              {accuracy !== null ? `${accuracy}%` : '—'}
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">
              {progress.totalMistakes ?? Math.max(0, progress.totalAttempted - progress.totalSolved)} fallos · {progress.totalHintsUsed ?? 0} pistas
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Mejor racha seguida</div>
            <div className="font-mono text-2xl font-bold text-amber-700 tabular-nums mt-0.5">
              {progress.bestStreak} {progress.bestStreak === 1 ? 'seguido' : 'seguidos'}
            </div>
          </div>
        </div>
        {hasLegacyAbacoAccuracySessions(progress) && (
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2">
            Algunas sesiones guardadas anteriormente no registraban fallos intermedios; a partir de ahora cada intento queda medido por separado.
          </p>
        )}
      </div>

      {/* Ku Suggested Rematch / Review Queue */}
      {progress.reviewTopics.length > 0 && (
        <div className="rounded-2xl bg-[#FFFBEB] border border-amber-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-amber-800">
              Repaso sugerido por Ku ({progress.reviewTopics.length}{' '}
              {progress.reviewTopics.length === 1 ? 'tema' : 'temas'})
            </div>
            <p className="text-xs sm:text-sm text-amber-950/90">
              Aquí se guardan automáticamente los temas donde hubo fallos para practicar la revancha y afianzarlos.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {progress.reviewTopics.map((tid) => {
              const t = getTopicById(tid);
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => onPracticeTopic(tid)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-amber-950 bg-white border border-amber-300 hover:border-amber-500 rounded-xl transition-colors whitespace-nowrap"
                >
                  <span>{t.shortTitle}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mastery Map by Age Track */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Mapa de dominio (8 a 16 años)
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {AGE_TRACKS.map((track) => {
            const topics = getTopicsForTrack(track.id);
            const avg = getTrackMasteryAverage(progress, track.id);
            return (
              <div
                key={track.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="text-xs text-slate-500">{track.ageRange}</div>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {track.name}
                      </h3>
                    </div>
                    <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {avg}%
                    </span>
                  </div>

                  <div className="space-y-4">
                    {topics.map((topic) => {
                      const tp = progress.topics[topic.id];
                      const m = tp?.mastery ?? 0;
                      return (
                        <div key={topic.id} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-sm">
                            <button
                              type="button"
                              onClick={() => onPracticeTopic(topic.id)}
                              className="text-left font-medium text-slate-800 hover:text-[#2563EB] transition-colors inline-flex items-center gap-1 group"
                            >
                              <span>{topic.shortTitle}</span>
                              <ArrowRight
                                className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                aria-hidden="true"
                              />
                            </button>
                            <span className="font-mono text-xs text-slate-600 tabular-nums">
                              {m}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${m}%`, backgroundColor: m >= 80 ? '#059669' : track.accentHex }}
                              className="h-full rounded-full transition-all"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Récord Desafío Relámpago</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {progress.arcadeBestScore[track.id] ?? 0} pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements */}
      <div className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Insignias y logros
          </h2>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {unlockedCount} de {achievements.length} desbloqueados
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((badge) => (
            <div
              key={badge.id}
              className={`p-5 rounded-2xl border flex items-start gap-3.5 ${
                badge.unlocked
                  ? 'bg-white border-emerald-200'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  badge.unlocked
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-slate-200/70 text-slate-400'
                }`}
              >
                {badge.unlocked ? (
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Award className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{badge.title}</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{badge.description}</p>
                <div className="text-xs font-mono tabular-nums pt-0.5 text-slate-500">
                  {badge.unlocked ? 'Desbloqueado' : `Avance: ${badge.progressLabel}`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity + Reset */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-slate-900">Actividad reciente</h2>

          <div className="flex flex-wrap items-center gap-3">
            {onReopenOnboarding && (
              <button
                type="button"
                onClick={onReopenOnboarding}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Repetir bienvenida con Ku
              </button>
            )}
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reiniciar progreso
              </button>
            ) : null}
          </div>
          {confirmReset && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600">¿Borrar todo el avance?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setEditingName('Estudiante');
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Sí, reiniciar
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        {progress.recentSessions.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Aún no has completado una serie o desafío. Empieza practicando cualquier tema de tu ruta para registrar tu historial.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 font-medium">Actividad</th>
                  <th className="py-2.5 px-4 font-medium">Modo</th>
                  <th className="py-2.5 px-4 font-medium text-right">Retos y precisión</th>
                  <th className="py-2.5 pl-4 font-medium text-right">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {progress.recentSessions.map((ses) => {
                  const pct = ses.total > 0 ? Math.round((ses.correct / ses.total) * 100) : 0;
                  const detailText = ses.metricsLegacy
                    ? `${ses.correct}/${ses.total} retos · registro anterior`
                    : typeof ses.challengesCompleted === 'number' &&
                      typeof ses.totalChallenges === 'number'
                    ? `${ses.challengesCompleted}/${ses.totalChallenges} retos · ${pct}% (${ses.correct}/${ses.total})`
                    : `${ses.correct}/${ses.total} (${pct}%)`;
                  return (
                    <tr key={ses.id}>
                      <td className="py-3 pr-4 font-medium text-slate-900">
                        <div>{ses.topicTitle}</div>
                        {(typeof ses.mistakes === 'number' && ses.mistakes > 0) ||
                        (typeof ses.hintsUsed === 'number' && ses.hintsUsed > 0) ? (
                          <div className="text-[11px] text-slate-500">
                            {ses.mistakes ?? 0} {ses.mistakes === 1 ? 'fallo' : 'fallos'}
                            {typeof ses.hintsUsed === 'number' && ses.hintsUsed > 0
                              ? ` · ${ses.hintsUsed} ${ses.hintsUsed === 1 ? 'pista' : 'pistas'}`
                              : ''}
                          </div>
                        ) : null}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {ses.mode === 'practica'
                          ? 'Práctica guiada'
                          : ses.mode === 'reto-diario'
                          ? 'Reto del Día'
                          : 'Desafío y Aventuras'}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-right tabular-nums text-slate-700">
                        {detailText}
                      </td>
                      <td className="py-3 pl-4 font-mono text-right tabular-nums font-semibold text-[#58527A]">
                        +{ses.xpEarned} XP
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
