import type { SessionRecord } from './progressStore';

export interface PracticeSessionMetrics {
  correct: number;
  attempts: number;
  firstTryCorrect: number;
  hintsUsed: number;
  xpEarned: number;
}

export function emptyPracticeSession(): PracticeSessionMetrics {
  return { correct: 0, attempts: 0, firstTryCorrect: 0, hintsUsed: 0, xpEarned: 0 };
}

/** Counts each submitted answer, including a miss before a second chance.
 * First-try success here means a correct answer without a hint or retry. */
export function addPracticeResponse(
  session: PracticeSessionMetrics,
  correct: boolean,
  assisted: boolean,
  xpDelta: number,
): PracticeSessionMetrics {
  return {
    correct: session.correct + Number(correct),
    attempts: session.attempts + 1,
    firstTryCorrect: session.firstTryCorrect + Number(correct && !assisted),
    hintsUsed: session.hintsUsed + Number(assisted),
    xpEarned: session.xpEarned + xpDelta,
  };
}

export function buildPracticeSessionRecord(
  topicTitle: string,
  session: PracticeSessionMetrics,
  totalChallenges: number,
): Omit<SessionRecord, 'id' | 'dateIso'> {
  return {
    mode: 'practica',
    topicTitle,
    correct: session.correct,
    total: session.attempts,
    xpEarned: session.xpEarned,
    challengesCompleted: session.correct,
    totalChallenges,
    mistakes: session.attempts - session.correct,
    hintsUsed: session.hintsUsed,
    firstTryCorrect: session.firstTryCorrect,
  };
}
