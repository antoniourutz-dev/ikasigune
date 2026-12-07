import { AGE_TRACKS, Difficulty, getTopicsForTrack } from './curriculum';
import {
  StudentProgress,
  computeAchievements,
  getLevelInfo,
  getOverallAccuracy,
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
 * - 2 consecutive problems requiring help or not solved step difficulty down.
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
        notice: 'Has resuelto dos ejercicios seguidos a la primera sin ayuda registrada. Probamos Intermedio.',
      };
    }
    if (current === 'intermedio') {
      return {
        next: 'desafio',
        shifted: 'up',
        notice: 'Dos aciertos seguidos a la primera sin ayuda registrada. Probamos Desafío.',
      };
    }
  }

  if (consecutiveMisses >= 2) {
    if (current === 'desafio') {
      return {
        next: 'intermedio',
        shifted: 'down',
        notice: 'Dos ejercicios seguidos necesitaron ayuda o quedaron sin resolver. Probamos Intermedio.',
      };
    }
    if (current === 'intermedio') {
      return {
        next: 'inicial',
        shifted: 'down',
        notice: 'Dos ejercicios seguidos necesitaron ayuda o quedaron sin resolver. Volvemos a Inicial.',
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
  const accuracy = getOverallAccuracy(progress);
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
    const mastered = topics.filter((t) => (progress.topics[t.id]?.mastery ?? 0) >= 80).length;
    return `- ${track.name} (${track.ageRange}): ${avg}% indicador medio de práctica · ${mastered}/${topics.length} temas con indicador ≥80%`;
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
    `Ejercicios resueltos: ${progress.totalSolved} de ${progress.totalAttempted} (${accuracy}% precisión)`,
    `Aventuras 2D: ${totalStars} estrellas · Laboratorios explorados: ${progress.labsExplored.length}`,
    `Logros desbloqueados: ${unlockedCount} de ${achievements.length}`,
    '',
    'Indicadores históricos de práctica por etapa (no retención comprobada):',
    ...trackLines,
    '',
    reviewSection,
  ].join('\n');
}

/** Adaptation within a series is about the support needed, not mastery.
 * Resolve once per exercise; a correct second attempt is not a clean hit. */
export function nextAdaptiveStreak(clean:number,support:number,correct:boolean,assisted:boolean){
 return correct&&!assisted?{clean:clean+1,support:0}:{clean:0,support:support+1};
}
