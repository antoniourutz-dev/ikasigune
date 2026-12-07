import { useEffect, useMemo, useState } from 'react';
import { profileStorageKey } from '../localProfiles';
import type { CampusLanguage } from '../i18n';
import type { AggregatedStudentSummary } from '../studentAggregator';
import { buildHoyConKimuFromStorage } from '../hoyConKimuEngine';
import { BIRA_TUTOR_EVENT, BIRA_TUTOR_KEY } from '../kimuDirectorKeys';
import { getTodayDateKey } from '../dateUtils';
import { HoyConKimuSection } from './HoyConKimuSection';

interface HoyConKimuWidgetProps {
  summary: AggregatedStudentSummary;
  language: CampusLanguage;
}

/**
 * Lazy-loaded wrapper for the Hoy con Kimu study director so its multi-subject
 * tutor catalogs (HitzBira / Ku / Doinu) stay out of the critical Campus Shell bundle.
 */
export default function HoyConKimuWidget({ summary, language }: HoyConKimuWidgetProps) {
  const [tutorRevision, setTutorRevision] = useState(0);
  const [todayKey, setTodayKey] = useState(getTodayDateKey);

  useEffect(() => {
    const refresh = () => {
      setTutorRevision((n) => n + 1);
      setTodayKey(getTodayDateKey());
    };
    const storage = (event: StorageEvent) => {
      if (event.key === profileStorageKey(BIRA_TUTOR_KEY) || event.key === null) refresh();
    };
    window.addEventListener(BIRA_TUTOR_EVENT, refresh);
    window.addEventListener('storage', storage);
    window.addEventListener('focus', refresh);
    const timer = window.setInterval(() => setTodayKey(getTodayDateKey()), 60000);
    return () => {
      window.removeEventListener(BIRA_TUTOR_EVENT, refresh);
      window.removeEventListener('storage', storage);
      window.removeEventListener('focus', refresh);
      window.clearInterval(timer);
    };
  }, []);

  const hoyPlan = useMemo(
    () => buildHoyConKimuFromStorage(summary, language, todayKey),
    [summary, language, todayKey, tutorRevision]
  );

  return <HoyConKimuSection key={hoyPlan.todayKey} plan={hoyPlan} language={language} />;
}
