/** Explicit objectives and criteria, not another mastery engine. Keep
 * descriptions tied to the questions and assessment scopes actually available. */
import { getTopicById, type TopicId } from '../modules/abaco/math/curriculum';
import { type DoinuSkill, DOINU_TOLERANCE, DOINU_BLOCK_QUESTIONS, DOINU_SUCCESS_RATE } from '../modules/musika/logic/doinuCompetencies';
import type { CatalogPracticeItem } from '../modules/euskara/logic/hitzbiraCatalogTypes';
import { catalogPrompt } from '../modules/euskara/logic/catalogGameAdapter';
import type { CampusLanguage } from './i18n';
export type LearningGoal={objective:string;criterion:string;scope:string};
const t=(l:CampusLanguage,es:string,eu:string,en:string)=>l==='eu'?eu:l==='en'?en:es;
/** The diagnostic bank checks a subset of the full curriculum topic. */
export const KU_GOALS:Partial<Record<TopicId,string>>={
 'tablas-multiplicar':'Resolver multiplicaciones de números naturales.',
 'aritmetica-visual':'Resolver situaciones de quitar elementos mediante una resta.',
 'calculo-mental-estrategias':'Calcular sumas mentalmente con números próximos a decenas.',
 'numeros-romanos-posicional':'Redondear números naturales a la decena más cercana.',
 'fracciones-porciones':'Calcular una fracción de una cantidad.',
 'decimales-dinero':'Sumar precios expresados en euros y céntimos.',
 'medidas-unidades':'Convertir centímetros en metros.',
 'razones-recetas-tablas':'Ajustar cantidades de una receta manteniendo la proporción.',
 'multiplos-divisores':'Resolver repartos en grupos iguales.',
 'geometria-poligonos':'Calcular el área de un rectángulo.',
 'problemas-cotidianos':'Resolver un problema de agrupación y retirada en dos pasos.',
 'enteros-recta':'Resolver restas con resultado entero negativo.',
 'jerarquia-operaciones':'Resolver expresiones que combinan suma y multiplicación.',
 'fracciones-operaciones':'Multiplicar dos fracciones y expresar un resultado equivalente.',
 'razones-porcentajes':'Calcular un precio final después de un descuento porcentual.',
 'estimacion-calculo-aproximado':'Redondear números naturales a la centena más cercana.',
 'ecuaciones-balanza':'Resolver una ecuación lineal de una incógnita.',
 'problemas-algebra-proporcion':'Calcular costes manteniendo un precio unitario constante.',
 'calculo-mental-porcentajes-decimales':'Calcular porcentajes de cantidades.',
 'pitagoras-trigonometria':'Calcular la hipotenusa de un triángulo rectángulo.',
 'problemas-modelizacion':'Calcular un coste total con parte fija y variable.',
};
export function mathLearningGoal(id:TopicId,tutor=false):LearningGoal{
 const topic=getTopicById(id);
 return tutor?{objective:KU_GOALS[id]??('Practicar '+topic.shortTitle+'.'),criterion:'Dos ejercicios distintos correctos, por escrito y sin pistas, en la fecha de repaso.',scope:'Comprobación de una habilidad concreta; no abarca todo el tema ni certifica dominio.'}
 :{objective:'Resolver ejercicios de '+topic.shortTitle.toLocaleLowerCase('es')+'.',criterion:'Intenta resolver cada ejercicio a la primera sin ayuda; si necesitas una pista, úsala y comprueba después qué recuerdas.',scope:'Serie de práctica adaptativa; no equivale por sí sola a retención.'};
}
export function musicLearningGoal(skill:DoinuSkill,lang:CampusLanguage):LearningGoal{
 const n=DOINU_BLOCK_QUESTIONS[skill.config.gameId];
 const threshold=Math.round(DOINU_SUCCESS_RATE*100);
 const performance=skill.domain==='performance',audible=skill.domain==='ear'||skill.domain==='rhythm';
 const criterion=performance?t(lang,
   'Al menos '+threshold+'% de pulsaciones a tiempo y ninguna extra, a 80 BPM (±'+DOINU_TOLERANCE[skill.config.level??1]+' ms).',
   'Gutxienez %'+threshold+' garaiz eta soberako pultsaziorik ez, 80 BPM-tan (±'+DOINU_TOLERANCE[skill.config.level??1]+' ms).',
   'At least '+threshold+'% on-time taps and no extra taps, at 80 BPM (±'+DOINU_TOLERANCE[skill.config.level??1]+' ms).')
   :t(lang,'Al menos '+Math.ceil((n??0)*DOINU_SUCCESS_RATE)+' de '+n+' respuestas correctas en el bloque completo.',
       'Gutxienez '+Math.ceil((n??0)*DOINU_SUCCESS_RATE)+' erantzun zuzen, '+n+'ko bloke osoan.',
       'At least '+Math.ceil((n??0)*DOINU_SUCCESS_RATE)+' correct out of '+n+' in the complete block.')
      +(audible?' '+t(lang,'Reproducción registrada en todas las preguntas.','Galdera guztietan erreprodukzioa erregistratuta.','Playback recorded for every question.'):'');
 return {objective:skill.title[lang],criterion,scope:t(lang,'El criterio cuenta para el repaso solo en la fecha correspondiente; no acredita el nivel musical.','Irizpideak dagokion errepaso-egunean bakarrik balio du; ez du musika-maila egiaztatzen.','The criterion counts toward review only when due; it does not certify musical level.')};
}
export function biraLearningGoal(item:CatalogPracticeItem,mode:'write'|'context'|'transform'|'build',lang:CampusLanguage):LearningGoal{
 const build=mode==='build';
 return {objective:t(lang,build?'Reconstruir el orden de la frase modelo: ':'Recuperar la forma indicada: ',build?'Eredu-esaldiaren ordena berreraiki: ':'Adierazitako forma gogoratu: ',build?'Reconstruct the model sentence order: ':'Recall the specified form: ')+catalogPrompt(item,lang),
 criterion:build?t(lang,'Reconstruir el modelo; otros órdenes pueden ser correctos.','Eredua berreraiki; beste ordena batzuk zuzenak izan daitezke.','Rebuild the model; other orders may be correct.'):t(lang,'Escribir una forma admitida sin consultar pistas, en la fecha prevista para avanzar el repaso.','Onartutako forma idatzi pistarik gabe, aurreikusitako egunean errepasoan aurrera egiteko.','Write an accepted form without consulting hints, on the scheduled review day to advance.'),
 scope:build?t(lang,'Actividad de reconstrucción, no recuperación independiente.','Berreraikuntza-jarduera, ez berreskuratze independentea.','Reconstruction activity, not independent recall.'):t(lang,'Una pista es práctica guiada; consultar una solución no cuenta como acierto.','Pista erabiltzea praktika gidatua da; soluzioa ikustea ez da asmatzea.','A hint is guided practice; revealing an answer is not a correct response.')};
}
/** A first clue directs attention; the second supplies a more explicit
 * strategy but never exposes the item's answer or accepted variants. */
export function biraHintSteps(item:CatalogPracticeItem,lang:CampusLanguage):[string,string]{
 return item.kind==='declension'?[
  t(lang,'Localiza el nombre, el caso y la determinación solicitados.','Bilatu eskatutako izena, kasua eta mugaketa.','Locate the noun, case and determination requested.'),
  t(lang,'Piensa si se refiere a uno, varios o una cantidad indeterminada; después recupera la terminación de ese caso.','Pentsatu bat, bat baino gehiago edo kopuru zehaztugabea den; gero gogoratu kasu horren amaiera.','Decide whether it refers to one, several or an indefinite quantity; then recall that case ending.')
 ]:[
  t(lang,'Identifica el verbo y las personas indicadas.','Identifikatu aditza eta adierazitako pertsonak.','Identify the verb and the indicated persons.'),
  t(lang,'Comprueba el tiempo o modo solicitado y qué participantes intervienen antes de recuperar la forma.','Egiaztatu eskatutako aldia edo modua eta parte-hartzaileak forma gogoratu aurretik.','Check the requested tense or mood and the participants before recalling the form.')
 ];
}
