import type { CampusLanguage } from '../campus/i18n';
import type { GuardianId } from './guardianCatalog';

interface GuardianCopy {
  family: string;
  roles: Record<GuardianId, string>;
  introduction: string;
  welcome: string;
  welcomeBody: string;
  returnBody: string;
  choose: string;
  panelTitle: string;
  panelBody: string;
  discover: string;
  gestures: Record<'ku' | 'doinu' | 'bira', string>;
}

export const GUARDIAN_COPY: Record<CampusLanguage, GuardianCopy> = {
  es: {
    family: 'Los guardianes de IkasiGune',
    roles: { kimu: 'Guía del campus', ku: 'Guardián de las matemáticas', doinu: 'Guardián de la música', bira: 'Guardiana del euskera' },
    introduction: 'Kaixo, soy Kimu.',
    welcome: 'Cada descubrimiento empieza con curiosidad.',
    welcomeBody: 'Elige una asignatura. Ku, Doinu y Bira te acompañarán con pistas y actividades para aprender a tu ritmo.',
    returnBody: 'Puedes volver a tu última asignatura o descubrir otra. Tus avances te esperan en tu panel.',
    choose: 'Conoce a tus guardianes',
    panelTitle: 'Tu aprendizaje, paso a paso',
    panelBody: 'Aquí puedes ver lo que has practicado y elegir tu siguiente actividad. Cada asignatura tiene su propio recorrido.',
    discover: 'Explorar las asignaturas',
    gestures: { ku: 'Observa · Prueba · Resuelve', doinu: 'Escucha · Siente · Crea', bira: 'Escucha · Habla · Conecta' },
  },
  eu: {
    family: 'IkasiGuneko zaindariak',
    roles: { kimu: 'Campuseko gidaria', ku: 'Matematikaren zaindaria', doinu: 'Musikaren zaindaria', bira: 'Euskararen zaindaria' },
    introduction: 'Kaixo, Kimu naiz.',
    welcome: 'Jakin-minak aurkikuntza berrietara eramaten gaitu.',
    welcomeBody: 'Aukeratu ikasgai bat. Ku, Doinu eta Bira zurekin izango dira, zure erritmoan ikasteko pista eta jarduerekin.',
    returnBody: 'Azken ikasgaira itzul zaitezke edo beste bat aurkitu. Zure aurrerapenak panelean dituzu.',
    choose: 'Ezagutu zure zaindariak',
    panelTitle: 'Zure ikaskuntza, pausoz pauso',
    panelBody: 'Hemen landutakoa ikusi eta hurrengo jarduera aukeratu dezakezu. Ikasgai bakoitzak bere ibilbidea du.',
    discover: 'Ikasgaiak arakatu',
    gestures: { ku: 'Behatu · Probatu · Ebatzi', doinu: 'Entzun · Sentitu · Sortu', bira: 'Entzun · Hitz egin · Konektatu' },
  },
  en: {
    family: 'The guardians of IkasiGune',
    roles: { kimu: 'Your campus guide', ku: 'Guardian of maths', doinu: 'Guardian of music', bira: 'Guardian of Basque' },
    introduction: 'Kaixo, I’m Kimu.',
    welcome: 'Every discovery starts with curiosity.',
    welcomeBody: 'Choose a subject. Ku, Doinu and Bira will accompany you with hints and activities to learn at your own pace.',
    returnBody: 'Return to your last subject or discover another one. You can find your progress in your dashboard.',
    choose: 'Meet your guardians',
    panelTitle: 'Your learning, step by step',
    panelBody: 'See what you have practised and choose your next activity. Each subject has its own learning path.',
    discover: 'Explore the subjects',
    gestures: { ku: 'Observe · Try · Solve', doinu: 'Listen · Feel · Create', bira: 'Listen · Speak · Connect' },
  },
};
