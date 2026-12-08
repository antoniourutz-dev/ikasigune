import { CAMPUS_UI_CLASSES } from '../designTokens';
import type { CampusCopy, CampusLanguage } from '../i18n';
import { LanguageSwitcher } from '../ui/Primitives';

export function CampusFooter({
  language,
  onChangeLanguage,
  copy,
}: {
  language: CampusLanguage;
  onChangeLanguage: (lang: CampusLanguage) => void;
  copy: CampusCopy;
}) {
  const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
  return (
    <footer className="no-print border-t border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div
        className={`${CAMPUS_UI_CLASSES.container} flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center`}
      >
        <div className="space-y-1">
          <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
            {copy.footer.tagline}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {copy.footer.localStorageNote}
            {' · '}
            <a
              href={language === 'eu' ? '/privacidad.html#eu' : '/privacidad.html'}
              className="underline underline-offset-2 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {copy.footer.privacyLink}
            </a>
          </p>
          <details className="max-w-xl text-xs leading-relaxed text-slate-700 dark:text-slate-300"><summary className={'min-h-8 cursor-pointer font-semibold '+CAMPUS_UI_CLASSES.focusRing}>{t('Tus datos y este dispositivo','Zure datuak eta gailu hau','Your data and this device')}</summary><p className="mt-2">{t('Puedes aprender sin cuenta. Los perfiles y el historial de estudio se conservan en este navegador; no son espacios privados protegidos por contraseña. Usa un alias, no nombres completos ni datos de contacto. Si compartes el dispositivo, otras personas pueden consultar estos perfiles. La cuenta opcional identifica al usuario, pero no sincroniza el progreso. Algunos recursos musicales y el catálogo de Euskara se cargan desde servicios externos.','Konturik gabe ikas dezakezu. Profilak eta ikaskuntza-historia nabigatzaile honetan gordetzen dira; ez dira pasahitzez babestutako espazio pribatuak. Erabili izengoitia, ez izen-abizenak edo harremanetarako datuak. Gailua partekatuz gero, besteek profilak ikus ditzakete. Aukerako kontuak erabiltzailea identifikatzen du, baina ez du aurrerapena sinkronizatzen. Musika-baliabide eta euskarazko katalogo batzuk kanpoko zerbitzuetatik kargatzen dira.','You can learn without an account. Profiles and study history stay in this browser; they are not password-protected private spaces. Use a nickname, not full names or contact details. Other people sharing the device can view these profiles. An optional account identifies the user but does not sync progress. Some music resources and the Basque catalogue load from external services.')}</p><p className="mt-2">{t('Guarda las copias JSON en un lugar privado; contienen tu historial. Las personas adultas deben supervisar el uso de menores.','Gorde JSON kopiak leku pribatuan; zure historia dute. Helduek adingabeen erabilera gainbegiratu behar dute.','Keep JSON backups somewhere private; they contain your history. Adults should supervise children’s use.')}</p></details>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {copy.footer.languageLabel}
          </span>
          <LanguageSwitcher
            language={language}
            onChange={onChangeLanguage}
            ariaLabel={copy.footer.languageLabel}
          />
        </div>
      </div>
    </footer>
  );
}
