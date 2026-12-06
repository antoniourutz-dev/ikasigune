import type { CampusLanguage } from '../i18n';
import type { ArenaGameId } from './arenaEngine';
type Localized=Record<CampusLanguage,string>;
export type ArenaCatalogEntry={
 id:ArenaGameId|'challenge'|'escape';subject:'math'|'mixed';kind:'arcade'|'legacy';
 title:Localized;description:Localized;options:Localized;
};
export const ARENA_CATALOG:readonly ArenaCatalogEntry[]=[
 {id:'ku-contrarreloj',subject:'math',kind:'arcade',title:{es:'Contrarreloj',eu:'Erlojupekoa',en:'Time attack'},description:{es:'Encadena operaciones y multiplica tu puntuación. Cada jugador tiene 60 segundos.',eu:'Kateatu eragiketak eta biderkatu puntuazioa. Jokalari bakoitzak 60 segundo ditu.',en:'Chain correct answers and multiply your score. Each player has 60 seconds.'},options:{es:'Duelo · Equipos · 60 s',eu:'Duelua · Taldeak · 60 s',en:'Duel · Teams · 60 s'}},
 {id:'ku-tablas',subject:'math',kind:'arcade',title:{es:'Rayo de Tablas',eu:'Biderketa-tximista',en:'Times tables rush'},description:{es:'Multiplicaciones y factores ocultos en una manga de 60 segundos.',eu:'Biderketak eta faktore ezkutuak, 60 segundoko txandan.',en:'Multiplication and missing factors in a 60-second heat.'},options:{es:'Duelo · Equipos · 60 s',eu:'Duelua · Taldeak · 60 s',en:'Duel · Teams · 60 s'}},
 {id:'escape',subject:'mixed',kind:'legacy',title:{es:'Escape Room de los Guardianes',eu:'Zaindarien ihes-gela',en:'Guardians’ escape room'},description:{es:'Tres salas, tres sellos y una puerta. Resolved los retos juntos.',eu:'Hiru gela, hiru zigilu eta ate bat. Ebatzi erronkak elkarrekin.',en:'Three rooms, three seals and one door. Solve the challenges together.'},options:{es:'Cooperativo · 2–4 jugadores',eu:'Kooperatiboa · 2–4 jokalari',en:'Cooperative · 2–4 players'}},
 {id:'challenge',subject:'mixed',kind:'legacy',title:{es:'Reto de los guardianes',eu:'Zaindarien erronka',en:'Guardians’ challenge'},description:{es:'Concurso de preguntas de los tres mundos, por turnos.',eu:'Hiru munduetako galdera-lehiaketa, txandaka.',en:'Turn-based quiz across the three worlds.'},options:{es:'Cooperativo · Duelo por equipos',eu:'Kooperatiboa · Taldeen arteko lehia',en:'Cooperative · Team duel'}}
];
