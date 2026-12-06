/** Pilot competence graph and deliberately small, inspectable diagnostic bank.
 * A matching wrong result is a hypothesis, never a diagnosis of a pupil. */
import { TOPICS, type TopicId } from './curriculum';

export type KuPattern='add-instead-of-multiply'|'compensation'|'place-value'|'fraction-part'|'fraction-product'|'conversion-direction'|'area-perimeter'|'omit-step'|'sign'|'precedence'|'percent-amount'|'inverse-operation'|'unit-rate'|'rounding'|'square-root';
export const KU_PATTERN_LABELS:Record<KuPattern,string>={
 'add-instead-of-multiply':'Confundir suma y multiplicación','compensation':'Compensación en cálculo mental','place-value':'Valor posicional',
 'fraction-part':'Numerador, denominador y parte del todo','fraction-product':'Operación con fracciones','conversion-direction':'Sentido del cambio de unidades',
 'area-perimeter':'Distinguir área y perímetro','omit-step':'Seleccionar todos los pasos del problema','sign':'Signos y recta numérica',
 'precedence':'Orden de las operaciones','percent-amount':'Distinguir porcentaje y cantidad final','inverse-operation':'Operaciones inversas',
 'unit-rate':'Proporcionalidad y precio unitario','rounding':'Redondeo','square-root':'Interpretar el cuadrado y la raíz',
};
export const KU_PREREQUISITES:Partial<Record<TopicId,readonly TopicId[]>>={
 'tablas-multiplicar':['aritmetica-visual'],
 'calculo-mental-estrategias':['aritmetica-visual','tablas-multiplicar'],
 'numeros-romanos-posicional':['aritmetica-visual'],
 'fracciones-porciones':['tablas-multiplicar','aritmetica-visual'],
 'decimales-dinero':['numeros-romanos-posicional'],
 'razones-recetas-tablas':['fracciones-porciones'],
 'multiplos-divisores':['tablas-multiplicar'],
 'geometria-poligonos':['tablas-multiplicar'],
 'arquitectura-perimetros-planos':['geometria-poligonos','medidas-unidades'],
 'problemas-cotidianos':['aritmetica-visual','calculo-mental-estrategias'],
 'modelizacion-cotidiana-viajes':['problemas-cotidianos','reloj-tiempo'],
 'enteros-recta':['aritmetica-visual'],
 'jerarquia-operaciones':['enteros-recta','tablas-multiplicar'],
 'fracciones-operaciones':['fracciones-porciones','multiplos-divisores'],
 'mcd-mcm-primos':['multiplos-divisores'],
 'potencias-raices':['tablas-multiplicar','jerarquia-operaciones'],
 'razones-porcentajes':['fracciones-operaciones','razones-recetas-tablas'],
 'estimacion-calculo-aproximado':['numeros-romanos-posicional','calculo-mental-estrategias'],
 'magnitudes-escalas':['medidas-unidades','razones-porcentajes'],
 'lenguaje-algebraico':['jerarquia-operaciones'],
 'ecuaciones-balanza':['lenguaje-algebraico','enteros-recta'],
 'problemas-algebra-proporcion':['ecuaciones-balanza','razones-porcentajes'],
 'matematicas-financieras':['razones-porcentajes','decimales-dinero'],
 'graficas-reales-crecimiento':['tablas-graficas-cambio'],
 'estadistica-graficos-eso':['graficos-datos-primaria'],
 'azar-combinatoria-constructores':['azar-sucesos-experimentos'],
 'calculo-mental-porcentajes-decimales':['razones-porcentajes','estimacion-calculo-aproximado'],
 'notacion-cientifica-magnitudes':['potencias-raices'],
 'polinomios-identidades':['lenguaje-algebraico','potencias-raices'],
 'sistemas-cuadraticas':['ecuaciones-balanza','polinomios-identidades'],
 'funciones-cartesiano':['graficas-reales-crecimiento','lenguaje-algebraico'],
 'pitagoras-trigonometria':['geometria-poligonos','potencias-raices'],
 'geometria-3d-tales':['magnitudes-escalas','pitagoras-trigonometria'],
 'probabilidad-estadistica':['azar-combinatoria-constructores','estadistica-graficos-eso'],
 'problemas-modelizacion':['problemas-algebra-proporcion','funciones-cartesiano'],
 'escalas-mapas-no-proporcional':['razones-porcentajes','magnitudes-escalas'],
 'interes-compuesto-decisiones':['matematicas-financieras','potencias-raices'],
};
export type KuQuestion={id:string;topicId:TopicId;prompt:string;answer:number;display:string;hint:string;explanation:string;patterns:{id:KuPattern;value:number}[]};
type Draft=Omit<KuQuestion,'id'|'topicId'>;
const q=(prompt:string,answer:number,hint:string,explanation:string,patterns:Draft['patterns']=[],display=String(Number(answer.toFixed(8)))):Draft=>({prompt,answer,hint,explanation,patterns,display});
const p=(id:KuPattern,value:number)=>({id,value});
type Generator=(i:number)=>Draft;
const BANK:Partial<Record<TopicId,Generator>>={
 'tablas-multiplicar':i=>{const a=3+i%7,b=2+Math.floor(i/7);return q('Calcula '+a+' × '+b+'.',a*b,'Piensa en '+b+' grupos de '+a+'.',a+' × '+b+' = '+a*b+'.',[p('add-instead-of-multiply',a+b)]);},
 'aritmetica-visual':i=>{const a=24+i*3,b=7+i%9;return q('Tienes '+a+' fichas y retiras '+b+'. ¿Cuántas quedan?',a-b,'Quitar es restar.',a+' − '+b+' = '+(a-b)+'.',[p('inverse-operation',a+b)]);},
 'calculo-mental-estrategias':i=>{const a=20+10*(i%7)-1,b=12+i;return q('Calcula mentalmente '+a+' + '+b+'.',a+b,'Redondea el primer número a la decena siguiente y compensa.',(a+1)+' + '+b+' − 1 = '+(a+b)+'.',[p('compensation',a+b+1),p('compensation',a+b+2)]);},
 'numeros-romanos-posicional':i=>{const n=100+10*i+1+i%9;const a=Math.round(n/10)*10;return q('Redondea '+n+' a la decena más cercana.',a,'Mira la cifra de unidades: 5 o más, sube.',n+' está más cerca de '+a+'.',[p('rounding',Math.floor(n/10)*10),p('rounding',Math.ceil(n/10)*10)]);},
 'fracciones-porciones':i=>{const d=3+i%6,n=2+(i%Math.max(1,d-2)),g=4+Math.floor(i/6),total=d*g;return q('¿Cuánto es '+n+'/'+d+' de '+total+'?',n*g,'Divide el total entre el denominador y multiplica por el numerador.',total+' ÷ '+d+' × '+n+' = '+n*g+'.',[p('fraction-part',g),p('fraction-part',total*n)]);},
 'decimales-dinero':i=>{const a=2+i%8,b=10+i;return q('Un objeto cuesta '+a+',50 € y otro '+Math.floor(b/10)+','+String(b%10).padStart(1,'0')+'0 €. ¿Cuánto cuestan en total? Escribe euros.',a+0.5+b/10,'Alinea euros y céntimos.',a+' € + 0,50 € + '+(b/10).toFixed(2)+' € = '+(a+0.5+b/10).toFixed(2)+' €.',[p('place-value',a+0.5+b)]);},
 'medidas-unidades':i=>{const cm=125+25*i;return q('Convierte '+cm+' centímetros a metros.',cm/100,'1 metro = 100 centímetros.',cm+' ÷ 100 = '+cm/100+' m.',[p('conversion-direction',cm*100),p('conversion-direction',cm/10)]);},
 'razones-recetas-tablas':i=>{const a=2+i%5,b=3+Math.floor(i/5),k=2+i%3;return q('Para '+a+' personas hacen falta '+a*b+' vasos de agua. ¿Cuántos vasos para '+a*k+' personas, manteniendo la receta?',a*b*k,'Primero calcula los vasos por persona.',a*b+' ÷ '+a+' × '+a*k+' = '+a*b*k+'.',[p('unit-rate',a*b+k),p('unit-rate',b*k)]);},
 'multiplos-divisores':i=>{const a=3+i%8,b=4+Math.floor(i/8);return q('Reparte '+a*b+' objetos en '+a+' grupos iguales. ¿Cuántos en cada grupo?',b,'Busca qué número multiplicado por '+a+' da '+a*b+'.',a*b+' ÷ '+a+' = '+b+'.',[p('inverse-operation',a*b*a)]);},
 'geometria-poligonos':i=>{const a=3+i%9,b=4+Math.floor(i/9);return q('Un rectángulo mide '+a+' cm por '+b+' cm. ¿Cuál es su área en cm²?',a*b,'El área cuenta cuadrados de una unidad: base × altura.',a+' × '+b+' = '+a*b+' cm².',[p('area-perimeter',2*(a+b))]);},
 'problemas-cotidianos':i=>{const a=3+i%6,b=4+Math.floor(i/6),c=2+i%5;return q('Hay '+a+' cajas con '+b+' lápices en cada una. Se regalan '+c+' lápices. ¿Cuántos quedan?',a*b-c,'Primero calcula todos los lápices y luego resta los regalados.',a+' × '+b+' − '+c+' = '+(a*b-c)+'.',[p('omit-step',a*b),p('add-instead-of-multiply',a+b-c)]);},
 'enteros-recta':i=>{const a=2+i%8,b=a+1+Math.floor(i/8);return q('Calcula '+a+' − '+b+'.',a-b,'Desde '+a+' desplázate '+b+' unidades a la izquierda.',a+' − '+b+' = '+(a-b)+'.',[p('sign',b-a),p('inverse-operation',a+b)]);},
 'jerarquia-operaciones':i=>{const a=2+i%8,b=3+Math.floor(i/8),c=2+i%4;return q('Calcula '+a+' + '+b+' × '+c+'.',a+b*c,'Multiplica antes de sumar.',a+' + ('+b+' × '+c+') = '+(a+b*c)+'.',[p('precedence',(a+b)*c)]);},
 'fracciones-operaciones':i=>{const a=2+i%4,b=a+3,c=2+Math.floor(i/4),d=c+4;return q('Calcula '+a+'/'+b+' × '+c+'/'+d+'. Puedes escribir una fracción equivalente.',a*c/(b*d),'Multiplica numeradores entre sí y denominadores entre sí.',a+'/'+b+' × '+c+'/'+d+' = '+(a*c)+'/'+(b*d)+'.',[p('fraction-product',(a+c)/(b+d)),p('fraction-product',a*c/(b+d))],(a*c)+'/'+(b*d));},
 'razones-porcentajes':i=>{const base=20+10*i,pc=[10,20,25,50][i%4],discount=base*pc/100;return q('Una compra cuesta '+base+' €. Tiene un descuento del '+pc+' %. ¿Cuál es el precio final en euros?',base-discount,'Calcula primero el descuento y réstalo al precio inicial.',base+' − '+discount+' = '+(base-discount)+' €.',[p('percent-amount',discount),p('inverse-operation',base+discount)]);},
 'estimacion-calculo-aproximado':i=>{const n=120+i*37,a=Math.round(n/100)*100;return q('Redondea '+n+' a la centena más cercana.',a,'Si las dos últimas cifras son 50 o más, sube a la siguiente centena.',n+' se redondea a '+a+'.',[p('rounding',Math.round(n/10)*10)]);},
 'ecuaciones-balanza':i=>{const a=2+i%7,x=3+Math.floor(i/7),b=4+i%5,c=a*x+b;return q('Resuelve '+a+'x + '+b+' = '+c+'. ¿Cuánto vale x?',x,'Resta '+b+' a ambos lados y después divide entre '+a+'.','('+c+' − '+b+') ÷ '+a+' = '+x+'.',[p('inverse-operation',c-b),p('inverse-operation',(c+b)/a)]);},
 'problemas-algebra-proporcion':i=>{const a=2+i%6,b=3+Math.floor(i/6),c=a+1+i%3;return q(a+' cuadernos cuestan '+a*b+' €. Al mismo precio por unidad, ¿cuánto cuestan '+c+' cuadernos?',b*c,'Divide para encontrar el precio unitario y multiplica por la nueva cantidad.',a*b+' ÷ '+a+' × '+c+' = '+b*c+' €.',[p('unit-rate',a*b*c),p('unit-rate',a*b+c-a)]);},
 'calculo-mental-porcentajes-decimales':i=>{const n=40+20*i,pc=[10,20,25,50][i%4];return q('Calcula mentalmente el '+pc+' % de '+n+'.',n*pc/100,'Usa una fracción equivalente o divide entre 100 antes de multiplicar.',n+' × '+pc+' ÷ 100 = '+n*pc/100+'.',[p('percent-amount',n-n*pc/100),p('place-value',n*pc/10)]);},
 'pitagoras-trigonometria':i=>{const triples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25]],t=triples[i%4],k=1+Math.floor(i/4),a=t[0]*k,b=t[1]*k,c=t[2]*k;return q('Un triángulo rectángulo tiene catetos de '+a+' y '+b+' cm. ¿Cuánto mide la hipotenusa?',c,'Aplica c² = a² + b² y toma la raíz cuadrada.','√('+a*a+' + '+b*b+') = '+c+' cm.',[p('square-root',a*a+b*b),p('square-root',a+b)]);},
 'problemas-modelizacion':i=>{const fixed=4+i%8,rate=2+Math.floor(i/8),n=3+i%7;return q('Un servicio cobra '+fixed+' € fijos más '+rate+' € por unidad. ¿Cuánto pagarás por '+n+' unidades?',fixed+rate*n,'Suma el coste fijo al coste variable.',fixed+' + '+rate+' × '+n+' = '+(fixed+rate*n)+' €.',[p('omit-step',rate*n),p('precedence',(fixed+rate)*n)]);},
};
export const KU_DIAGNOSTIC_TOPICS=Object.keys(BANK) as TopicId[];
export const KU_MAP=TOPICS.map(t=>({topic:t,prerequisites:KU_PREREQUISITES[t.id]??[],diagnostic:Boolean(BANK[t.id])}));
export function hasKuDiagnostic(topic:TopicId):boolean{return Object.hasOwn(BANK,topic);}
export function parseKuAnswer(raw:string):number|null{
  const s=raw.trim().replace(/\u2212/g,'-').replace(/,/g,'.');
  const match=s.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))(?:\s*\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)))?$/);
  if(!match)return null;
  const n=Number(match[1]),d=match[2]===undefined?1:Number(match[2]);return d!==0&&Number.isFinite(n/d)?n/d:null;
}
export function kuEqual(a:number,b:number){return Math.abs(a-b)<1e-8;}
function fingerprint(text:string){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return (h>>>0).toString(36);}
const questionCache=new Map<TopicId,KuQuestion[]>();
export function getKuQuestions(topicId:TopicId):KuQuestion[]{
  const cached=questionCache.get(topicId);if(cached)return cached;
  const gen=BANK[topicId];if(!gen)return [];
  const unique=new Map<string,KuQuestion>();
  for(let i=0;i<48;i++){
    const d=gen(i),id=topicId+':'+fingerprint(d.prompt+'|'+d.answer);
    if(!Number.isFinite(d.answer)||!kuEqual(parseKuAnswer(d.display)??Infinity,d.answer))continue;
    unique.set(id,{...d,id,topicId,patterns:d.patterns.filter(x=>Number.isFinite(x.value)&&!kuEqual(x.value,d.answer))});
  }
  const items=[...unique.values()];questionCache.set(topicId,items);return items;
}
export function checkKuQuestion(item:KuQuestion,raw:string):{correct:boolean;pattern:KuPattern|null}|null{
  const value=parseKuAnswer(raw);if(value===null)return null;
  if(kuEqual(value,item.answer))return {correct:true,pattern:null};
  const matches=[...new Set(item.patterns.filter(p=>kuEqual(value,p.value)).map(p=>p.id))];
  return {correct:false,pattern:matches.length===1?matches[0]:null};
}
