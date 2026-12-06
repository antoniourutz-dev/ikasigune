import { isPracticeTargetMet } from '../../../campus/learningMetrics';
import { AGE_TRACKS, Difficulty, getTopicsForTrack } from './curriculum';
import {
  StudentProgress,
  computeAchievements,
  getLevelInfo,
  getPracticeAccuracy,
  getTotalAdventureStars,
  getTrackMasteryAverage,
} from './progressStore';

export interface AdaptiveStepResult {
  next: Difficulty;
  shifted: 'up' | 'down' | 'none';
  notice: string | null;
}

/**
 * Pure adaptive difficulty step rule for guided practice sessions:
 * - 2 consecutive first-try correct answers step difficulty up (inicial -> intermedio -> desafio).
 * - 2 consecutive missed problems gently step difficulty down to rebuild confidence.
 */
export function computeNextAdaptiveDifficulty(
  current: Difficulty,
  consecutiveCleanHits: number,
  consecutiveMisses: number
): AdaptiveStepResult {
  if (consecutiveCleanHits >= 2) {
    if (current === 'inicial') {
      return {
        next: 'intermedio',
        shifted: 'up',
        notice: '¡Buen ritmo! Ku sube el siguiente reto a nivel Intermedio.',
      };
    }
    if (current === 'intermedio') {
      return {
        next: 'desafio',
        shifted: 'up',
        notice: '¡Imparable! Ku activa el nivel Desafío para el siguiente reto.',
      };
    }
  }

  if (consecutiveMisses >= 2) {
    if (current === 'desafio') {
      return {
        next: 'intermedio',
        shifted: 'down',
        notice: 'Ajustamos el siguiente reto a Intermedio para afianzar la estrategia.',
      };
    }
    if (current === 'intermedio') {
      return {
        next: 'inicial',
        shifted: 'down',
        notice: 'Volvemos un momento a Inicial para recuperar soltura paso a paso.',
      };
    }
  }

  return { next: current, shifted: 'none', notice: null };
}

/**
 * Generates a structured plain-text progress report for parents and teachers
 * (ideal for copying into notes/emails or printing locally without cloud accounts).
 */
export function buildProgressReportText(progress: StudentProgress): string {
  const level = getLevelInfo(progress.xp);
  const accuracy = getPracticeAccuracy(progress);
  const totalStars = getTotalAdventureStars(progress);
  const achievements = computeAchievements(progress);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const dateLabel = new Date().toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const trackLines = AGE_TRACKS.map((track) => {
    const avg = getTrackMasteryAverage(progress, track.id);
    const topics = getTopicsForTrack(track.id);
    const mastered = topics.filter((t) => isPracticeTargetMet(progress.topics[t.id])).length;
    return `- ${track.name} (${track.ageRange}): ${avg}% dominio medio · ${mastered}/${topics.length} temas dominados`;
  });

  const reviewSection =
    progress.reviewTopics.length > 0
      ? `Temas sugeridos para repaso: ${progress.reviewTopics.length}`
      : 'Sin temas pendientes de repaso inmediato.';

  return [
    `INFORME DE PROGRESO — ÁBACO VIVO (${dateLabel})`,
    `Estudiante: ${progress.studentName}`,
    `Nivel: ${level.level} (${level.title}) · ${progress.xp} XP`,
    `Racha diaria: ${progress.dailyStreak} días (récord: ${progress.bestDailyStreak} días · ${progress.completedDailyDates.length} Retos del Día)`,
    `Ejercicios resueltos: ${progress.practiceEvidence?.correct ?? 0} de ${progress.practiceEvidence?.attempted ?? 0} (${accuracy === null ? 'sin datos nuevos' : `${accuracy}%`} precisión de práctica nueva)`,
    `Aventuras 2D: ${totalStars} estrellas · Laboratorios explorados: ${progress.labsExplored.length}`,
    `Logros desbloqueados: ${unlockedCount} de ${achievements.length}`,
    '',
    'Dominio por etapa:',
    ...trackLines,
    '',
    reviewSection,
  ].join('\n');
}
