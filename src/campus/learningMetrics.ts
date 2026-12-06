/** Shared reporting policy. Practice indicators are not validated competence estimates. */
export const PRACTICE_TARGET = 80;
export const MIN_PRACTICE_ATTEMPTS = 3;
export function isPracticeTargetMet(topic: { mastery?: number; attempted?: number } | undefined): boolean {
  return !!topic && Number.isFinite(topic.mastery) && Number.isFinite(topic.attempted)
    && topic.mastery! >= PRACTICE_TARGET && topic.mastery! <= 100
    && Number.isSafeInteger(topic.attempted) && topic.attempted! >= MIN_PRACTICE_ATTEMPTS;
}
export function accuracy(correct: number, attempted: number): number | null {
  return Number.isFinite(correct) && Number.isFinite(attempted) && attempted > 0
    && correct >= 0 && correct <= attempted ? Math.round(correct / attempted * 100) : null;
}
export function formatSubjectAccuracy(evidence: {
  mathAccuracyPercent: number | null; musicAccuracyPercent: number | null; euskaraAccuracyPercent: number | null;
}, language: 'es' | 'eu' | 'en'): string {
  const labels = language === 'eu' ? ['Matematika (eguneratu ondoko praktika)', 'Musika (azken 80 saioak)', 'Euskara (metatua)']
    : language === 'en' ? ['Math (practice since update)', 'Music (last 80 sessions)', 'Basque (cumulative)']
    : ['Matemáticas (práctica desde actualización)', 'Música (últimas 80 sesiones)', 'Euskera (acumulada)'];
  return [evidence.mathAccuracyPercent, evidence.musicAccuracyPercent, evidence.euskaraAccuracyPercent]
    .map((value, i) => `${labels[i]}: ${value === null ? '—' : `${value}%`}`).join(' · ');
}
