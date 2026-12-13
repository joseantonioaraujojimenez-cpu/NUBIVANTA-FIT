/* Local planner. No external services or tracking. */
(function(root){
'use strict';
const normalize=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const round=(x,p=1)=>Math.round(x*p)/p;
const foods={
 pollo:['Pechuga de pollo cocinada',165,31,0,3.6,'carne','pollo|pechuga de pollo'],
 pavo:['Pechuga de pavo cocinada',135,29,0,1.8,'carne','pavo'],
 arroz:['Arroz cocido',130,2.7,28,0.3,'','arroz|arroz blanco'],
 arrozseco:['Arroz seco',365,7.1,80,0.7,'','arroz crudo|arroz seco'],
 pasta:['Pasta cocida',158,5.8,31,0.9,'gluten','pasta|macarrones|espaguetis'],
 pastaseca:['Pasta seca',371,13,75,1.5,'gluten','pasta cruda|pasta seca'],
 patata:['Patata cocida',87,1.9,20,0.1,'','patata|patatas'],
 avena:['Avena seca',379,13,68,6.5,'gluten','avena|copos de avena'],
 pan:['Pan integral',247,13,41,3.4,'gluten','pan|tostada|tostadas|pan integral'],
 huevos:['Huevo (sin cáscara)',143,12.6,0.7,9.5,'huevo','huevo|huevos'],
 yogur:['Yogur natural',61,3.5,4.7,3.3,'lacteos','yogur|yogurt'],
 skyr:['Skyr natural',63,11,4,0.4,'lacteos','skyr|yogur proteico'],
 leche:['Leche semidesnatada',46,3.4,4.8,1.6,'lacteos','leche'],
 bebida:['Bebida de soja sin azúcar',33,3.3,0.7,1.8,'soja','bebida de soja|leche de soja'],
 queso:['Queso fresco batido 0 %',48,8.5,4,0.2,'lacteos','queso fresco batido'],
 platano:['Plátano',89,1.1,23,0.3,'','platano|banana'],
 manzana:['Manzana',52,0.3,14,0.2,'','manzana|manzanas'],
 naranja:['Naranja',47,0.9,12,0.1,'','naranja|naranjas'],
 fresas:['Fresas',32,0.7,7.7,0.3,'','fresas|fresa'],
 nueces:['Nueces',654,15,14,65,'frutos secos','nueces|nuez'],
 almendras:['Almendras',579,21,22,50,'frutos secos','almendras'],
 semillas:['Semillas de girasol',584,21,20,51,'','pipas|semillas de girasol'],
 aceite:['Aceite de oliva',884,0,0,100,'','aceite|aceite de oliva|aove'],
 salmon:['Salmón cocinado',206,22,0,12,'pescado','salmon'],
 merluza:['Merluza cocinada',108,22,0,2,'pescado','merluza'],
 atun:['Atún al natural, escurrido',116,25,0,0.8,'pescado','atun|atun al natural'],
 tofu:['Tofu firme',144,17,2.8,8.7,'soja','tofu'],
 garbanzos:['Garbanzos cocidos',164,8.9,27,2.6,'','garbanzo|garbanzos'],
 lentejas:['Lentejas cocidas',116,9,20,0.4,'','lentejas'],
 alubias:['Alubias cocidas',127,8.7,23,0.5,'','alubias|judias blancas'],
 brocoli:['Brócoli cocido',35,2.4,7.2,0.4,'','brocoli'],
 zanahoria:['Zanahoria',41,0.9,10,0.2,'','zanahoria'],
 calabacin:['Calabacín cocido',17,1.2,3.1,0.3,'','calabacin'],
 tomate:['Tomate',18,0.9,3.9,0.2,'','tomate'],
 aguacate:['Aguacate',160,2,8.5,14.7,'','aguacate'],
 quinoa:['Quinoa cocida',120,4.4,21.3,1.9,'','quinoa'],
 maiz:['Tortilla de maíz',218,5.7,45,2.9,'','tortilla de maiz'],
 hummus:['Hummus (contiene sésamo)',166,7.9,14,9.6,'sesamo','hummus']
};
const aliases=Object.fromEntries(Object.entries(foods).flatMap(([k,r])=>[normalize(r[0]),...r[6].split('|')].map(a=>[a,k])));
const portions={huevos:50,platano:120,manzana:160,naranja:150,pan:35,yogur:125,skyr:150,maiz:26,atun:55};
function totals(rows){const out={kcal:0,protein:0,carbs:0,fats:0};for(const [id,g] of rows){const r=foods[id];if(!r||!Number.isFinite(g)||g<=0)continue;Object.keys(out).forEach((k,i)=>out[k]+=r[i+1]*g/100);}return Object.fromEntries(Object.entries(out).map(([k,v])=>[k,round(v,k==='kcal'?1:10)]));}
function parseFood(input){
 const rows=[],missing=[];
 for(const raw of String(input).split(/(?<!\d),|,(?!\d)|[;\n+]|\s+(?:y|con)\s+/i)){const s=normalize(raw);if(!s)continue;
 const m=s.match(/^(\d+(?:[.,]\d+)?)\s*(kg|gramos?|g|ml|uds?\.?|unidades?)?(?:\s+de\s+|\s*)(\D.*)$/);
 if(!m){missing.push(raw.trim());continue;}
 const alias=m[3].trim(),id=aliases[alias],unit=m[2],amount=Number(m[1].replace(',','.'));
 const multiplier=unit==='kg'?1000:unit&&/^(g|ml)/.test(unit)?1:portions[id];
 if(!id||!multiplier||amount<=0||amount*multiplier>5000||(unit==='ml'&&!['leche','bebida'].includes(id))){missing.push(raw.trim());continue;}
 rows.push([id,round(amount*multiplier,10)]);
 }
 return {rows,missing,totals:totals(rows)};
}
const mealNames=['Desayuno','Comida','Merienda','Cena'];
const menus=[
 [['avena',65,'skyr',220,'platano',125,'nueces',22],['pan',95,'huevos',130,'tomate',90,'aguacate',65],['avena',85,'bebida',260,'manzana',160,'almendras',25],['pan',105,'hummus',95,'naranja',180,'semillas',20],['arroz',230,'bebida',260,'platano',125,'semillas',25],['quinoa',180,'skyr',220,'fresas',150,'semillas',25],['maiz',100,'tofu',155,'tomate',90,'aguacate',65]],
 [['arroz',255,'pollo',155,'brocoli',160,'aceite',13],['pasta',265,'atun',155,'tomate',150,'aceite',15],['patata',330,'salmon',155,'zanahoria',130,'aceite',10],['quinoa',260,'tofu',185,'calabacin',160,'aceite',14],['arroz',220,'lentejas',260,'zanahoria',130,'aceite',14],['patata',300,'pavo',175,'brocoli',170,'aceite',15],['quinoa',240,'garbanzos',230,'tomate',155,'aceite',13],['maiz',105,'alubias',270,'tomate',150,'aceite',12]],
 [['skyr',240,'manzana',160,'nueces',22],['pan',60,'queso',150,'fresas',170],['bebida',260,'avena',40,'platano',100],['maiz',65,'hummus',90,'zanahoria',110],['naranja',190,'almendras',35,'garbanzos',115],['tofu',120,'fresas',150,'semillas',20],['quinoa',120,'manzana',130,'semillas',28]],
 [['patata',270,'merluza',170,'calabacin',165,'aceite',13],['arroz',205,'huevos',145,'brocoli',150,'aceite',9],['quinoa',205,'pollo',155,'zanahoria',130,'aceite',12],['maiz',90,'alubias',240,'tomate',150,'aguacate',55],['arroz',210,'tofu',155,'brocoli',145,'aceite',12],['pasta',225,'lentejas',200,'tomate',150,'aceite',10],['patata',250,'pavo',175,'calabacin',160,'aceite',13],['quinoa',180,'garbanzos',220,'zanahoria',145,'aguacate',55]]
].map(a=>a.map(r=>Array.from({length:r.length/2},(_,i)=>[r[i*2],r[i*2+1]])));
const splitList=s=>normalize(s).split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
function allowed(profile,id){
 const r=foods[id],tag=r[5],pref=profile.diet||'omni';
 if(pref!=='omni'&&['carne','pescado'].includes(tag))return false;
 if(pref==='vegano'&&['huevo','lacteos'].includes(tag))return false;
 const dislikes=splitList(profile.exclusions),keywords=normalize(r[0]+' '+tag+' '+r[6].replaceAll('|',' '));
 return !dislikes.some(x=>keywords.includes(x))&&!(profile.allergens||[]).includes(tag);
}
const medical=p=>p.nutritionMode==='medical'||/embaraz|lactancia|trastorno aliment|anorexia|bulimia|diabet|renal|celia|alerg/.test(normalize(p.restrictions));
function targets(p){
 const w=Number(p.weight),h=Number(p.height),a=Number(p.age);
 if(medical(p)||w<35||w>300||h<125||h>230||a<19||a>78||![w,h,a].every(Number.isFinite)||!['m','f'].includes(p.formulaSex))return null;
 const active={baja:1.25,ligera:1.4,moderada:1.55,alta:1.7}[p.activity]||1.4;
 const bmr=10*w+6.25*h-5*a+(p.formulaSex==='m'?5:-161);
 const offset={perder:-250,ganar:200,recomposicion:-100}[p.goal]||0;
 const kcal=Math.round(Math.max(bmr,bmr*active+offset)/25)*25;
 const protein=round((['perder','ganar','recomposicion'].includes(p.goal)?1.7:1.4)*w);
 const fats=round(kcal*0.28/9),carbs=round((kcal-4*protein-9*fats)/4);
 return {kcal,protein,carbs:Math.max(0,carbs),fats};
}
function options(p,slot,target,seed){
 const share=[.25,.34,.15,.26][slot],kcal=target.kcal*share;
 return menus[slot].map((r,index)=>({r,index})).filter(({r})=>r.every(([k])=>allowed(p,k))).map(({r,index})=>{
 const t=totals(r),size=Math.max(.4,Math.min(3,kcal/t.kcal)),rows=r.map(([k,g])=>[k,Math.max(5,Math.round(g*size/5)*5)]),value=totals(rows);
 const preferred=Number(p.recipePrefs?.[slot]?.[index])||0;
 const score=['protein','carbs','fats'].reduce((s,k)=>s+Math.abs(value[k]-target[k]*share)/Math.max(1,target[k]*share),0)+(((seed+index*13)%17+17)%17)*.055-Math.min(3,preferred)*.14;
 return {index,rows,totals:value,score};
 }).sort((a,b)=>a.score-b.score);
}
const location=p=>p.location||'casa';
const exercises={
 squat:['Sentadilla goblet','sentadilla','Sujeta la carga delante del pecho. Mantén todo el pie apoyado y baja solo hasta donde controles.','mancuernas'],
 chair:['Sentadilla a silla','sentadilla','Lleva la cadera hacia la silla, toca sin dejarte caer y ponte de pie con todo el pie apoyado.',''],
 press:['Prensa de piernas','prensa','Ajusta el respaldo. Baja sin despegar la pelvis y empuja de forma controlada, sin bloquear las rodillas.','gimnasio'],
 hinge:['Peso muerto rumano','bisagra','Empuja la cadera atrás con rodillas blandas. Mantén la carga cerca del cuerpo y sube sin arquear la espalda.','mancuernas'],
 bhinge:['Peso muerto rumano con barra','bisagra','Lleva la cadera atrás, desliza la barra cerca de los muslos y vuelve de pie sin hiperextender.','barra'],
 bridge:['Puente de glúteos','puente','Apoya ambos pies, eleva la pelvis apretando glúteos y baja despacio. Evita arquear la zona lumbar.',''],
 lunge:['Zancada atrás con apoyo','zancada','Con una mano apoyada si hace falta, da un paso atrás, baja en línea y empuja desde el pie delantero.',''],
 calf:['Elevación de gemelos','gemelos','Sujétate si lo necesitas. Sube sobre la punta de los pies, pausa y baja lentamente.',''],
 push:['Flexiones inclinadas','flexion','Manos en superficie estable; baja el pecho manteniendo el cuerpo alineado. Elige una altura que permita control.',''],
 benchbar:['Press de banca con barra','press','Ajusta los soportes del banco y utiliza topes de seguridad o un compañero para cargas exigentes. Apoya pies, glúteos y parte alta de la espalda; baja la barra al pecho con control y empuja sin rebotes.','barra'],
 bench:['Press con mancuernas','press','Apoya los pies. Baja las mancuernas con control, con los codos algo por debajo de la línea de los hombros.','mancuernas'],
 machine:['Press de pecho en máquina','press','Regula el asiento hasta alinear las empuñaduras con el pecho. Empuja sin elevar los hombros.','gimnasio'],
 dbrow:['Remo con mancuerna a una mano','remo','Apoya una mano, mantén el tronco estable y acerca el codo hacia la cadera sin girar.','mancuernas'],
 cable:['Remo sentado en polea','remo','Mantén el pecho alto y lleva los codos atrás sin balancear el tronco.','gimnasio'],
 band:['Remo con goma','remo','Ancla la goma de forma segura. Tira llevando los codos atrás y vuelve despacio.','gomas'],
 prone:['Elevación en W boca abajo','w','Tumbado boca abajo, forma una W con los brazos. Sepáralos ligeramente del suelo sin levantar la cabeza.',''],
 pullup:['Dominadas libres','dominada','Desde suspensión activa, eleva el cuerpo sin balancearte y desciende con control. Ajusta las repeticiones a las que puedas hacer con técnica.','dominadas'],
 weightedpullup:['Dominadas con lastre','dominada','Usa cinturón de lastre seguro y solo cuando domines dominadas estrictas. Registra como peso los kg añadidos, sin sumar tu peso corporal. Mantén un rango cómodo y sin balanceos.','dominadas'],
  pull:['Dominada asistida o controlada','dominada','Inicia llevando los hombros lejos de las orejas. Evita balancearte y baja despacio.','dominadas'],
 curl:['Curl femoral en máquina','curl','Alinea la rodilla con el eje de la máquina y flexiona con control, sin mover la pelvis.','gimnasio'],
 plank:['Plancha frontal','plancha','Mantén hombros sobre codos y pelvis neutra. Respira con normalidad; para si pierdes la posición.',''],
 dead:['Dead bug','deadbug','Desde boca arriba, extiende brazo y pierna contrarios sin despegar la zona lumbar. Alterna lados.',''],
 bird:['Bird dog','birddog','En cuadrupedia, extiende brazo y pierna contrarios. No gires la pelvis. Alterna lados.',''],
 balance:['Equilibrio a una pierna','equilibrio','Quédate cerca de un apoyo. Mantén pelvis estable y alterna piernas.',''],
 ankle:['Movilidad de tobillo a pared','tobillo','Con el talón apoyado, acerca la rodilla a la pared sin girar el pie. Alterna lados.',''],
 hip:['Rotación de cadera sentado','cadera','Con las rodillas flexionadas, gira ambas piernas suavemente a un lado y al otro. No fuerces el rango.',''],
 thorax:['Rotación torácica en cuadrupedia','torax','Con una mano detrás de la cabeza, rota el pecho sin mover la pelvis. Alterna lados.','']
};
function available(p,id){
 const req=exercises[id]?.[3],eq=normalize(p.equipment);
 if(!req)return true;
 if(req==='gimnasio')return location(p)==='gimnasio'&&!/sin maquinas/.test(eq);
 if(req==='mancuernas')return /mancuerna/.test(eq)||(location(p)==='gimnasio'&&!/sin mancuernas/.test(eq));
 if(req==='barra')return /barra|discos/.test(eq)||(location(p)==='gimnasio'&&!/sin barra/.test(eq));
 if(req==='dominadas')return /dominada|barra de traccion|pull.?up/.test(eq)||(location(p)==='gimnasio'&&!/sin dominadas|sin barra de traccion/.test(eq));
 if(req==='gomas')return /goma|banda/.test(eq);
 return new RegExp(req).test(eq)||(location(p)==='gimnasio'&&!eq);
}
const pattern={squat:'rodilla',chair:'rodilla',press:'rodilla',hinge:'bisagra',bhinge:'bisagra',bridge:'bisagra',lunge:'unilateral',calf:'pantorrilla',push:'empuje',bench:'empuje',benchbar:'empuje',machine:'empuje',dbrow:'tiron',cable:'tiron',band:'tiron',prone:'tiron',pull:'vertical',pullup:'vertical',weightedpullup:'vertical',curl:'femoral',plank:'core',dead:'core',bird:'core',balance:'equilibrio',ankle:'movilidad',hip:'movilidad',thorax:'movilidad'};
const restricted=p=>Boolean(String(p.restrictions||'').trim())&&!p.cleared;
function exercise(p,id,short=false){const e=exercises[id];const sec=['plank','balance'].includes(id);let sets=short||p.level==='principiante'?2:3;
 return {key:id,name:e[0],video:e[1],how:e[2],sets,reps:sec?25:pattern[id]==='movilidad'?8:pattern[id]==='rodilla'?8:10,rest:['rodilla','bisagra'].includes(pattern[id])?90:60,unit:sec?'s':'reps',actual:[]};
}
function alternatives(p,id){return Object.keys(exercises).filter(k=>k!==id&&pattern[k]===pattern[id]&&available(p,k));}
function upper(p){return ['benchbar','bench','machine','push'].find(x=>available(p,x));}
function row(p){return ['cable','dbrow','band','prone'].find(x=>available(p,x));}
function strength(p,type,min,i){
 const squat=(i%2?['squat','press','chair']:['press','squat','chair']).find(x=>available(p,x));
 const hinge=(i%2?['hinge','bhinge','bridge']:['bhinge','hinge','bridge']).find(x=>available(p,x));
 let list=type==='piernas'?[squat,hinge,available(p,'curl')?'curl':'bridge','lunge','calf','balance']:
 type==='torso'?[upper(p),row(p),(available(p,'pullup')?'pullup':available(p,'pull')?'pull':undefined),'dead','bird']:
 i%2?[hinge,upper(p),row(p),'lunge','dead','balance']:[squat,row(p),upper(p),hinge,'plank','balance'];
 if(min>=50&&type==='cuerpo')list.push('calf');
 const max=min<=20?2:min<=30?3:min<=40?4:min<=50?5:6;
 return [...new Set(list.filter(Boolean))].slice(0,max).map(k=>{const key=p.exercisePrefs?.[k];return exercise(p,key&&alternatives(p,k).includes(key)?key:k,min<=35);});
}
function workout(p,type,min,i=0){
 min=Math.min(240,Math.max(10,Number(min)||40));
 if(restricted(p))return {type:'revision',title:'Sesión pendiente de revisión',minutes:0,warm:'Perfil con limitaciones sin confirmar. No se asigna una sesión automática.',main:'Introduce solo la actividad y los límites autorizados por tu profesional. Puedes registrar una sesión hecha.',cool:'',exercises:[]};
 const prep=Math.min(10, Math.max(3, Math.round(min*.13))),end=Math.min(6,Math.max(2,Math.round(min*.08)));
 let v={type,title:'',minutes:min,warm:prep+' min de calentamiento gradual.',main:'',cool:end+' min de vuelta a la calma.',exercises:[]};
 if(['cuerpo','fuerza','piernas','torso','funcional'].includes(type)){
  v.title={piernas:'Fuerza · piernas',torso:'Fuerza · torso',funcional:'Fuerza funcional'}[type]||'Fuerza · cuerpo completo';
  v.warm=prep+' min de cardio suave y series de aproximación del primer ejercicio.';
  v.main='Deja '+(p.level==='avanzado'?'2–3':'3–4')+' repeticiones en reserva. Prioriza el control antes de subir cargas.';
  v.exercises=strength(p,type,min,i);
 }else if(type==='movilidad'||type==='recuperacion'){
  v.title=type==='movilidad'?'Movilidad y equilibrio':'Recuperación activa';
  v.main='Rango cómodo, sin rebotes ni dolor. Alterna lados.';
  v.exercises=(min<=20?['ankle','hip','balance']:['ankle','hip','thorax','balance','bird']).map(k=>exercise(p,k,true));
  if(min>30)v.main+=' Completa el tiempo con un paseo suave si te resulta cómodo.';
 }else{
  v.title={correr:'Carrera fácil',bici:'Bicicleta aeróbica',padel:'Pádel',remo:'Remo aeróbico',caminar:'Paseo activo'}[type]||'Cardio suave';
  v.main=(min-prep-end)+' min '+(type==='padel'?'de práctica, con pausas según sensaciones.':'a ritmo conversacional, sin forzar.');
  if(type==='padel')v.warm=prep+' min progresivos de desplazamientos y golpeos suaves.';
 }
 return v;
}
function weeklyTypes(p){
 const fixed=p.fixedDay!==undefined&&p.fixedDay!==null&&p.fixedDay!==''?Number(p.fixedDay):null;
 const days=[...new Set([...(p.days||[]),...((fixed!==null&&Number.isInteger(fixed)&&fixed>=0&&fixed<=6)?[fixed]:[])])].sort((a,b)=>(a+6)%7-(b+6)%7),n=days.length;
 const sport=['correr','bici','padel','remo','caminar'].includes(p.preferredSport)?p.preferredSport:location(p)==='gimnasio'?'bici':'caminar';
 const seq=p.goal==='resistencia'||p.goal==='competicion'?[sport,'cuerpo',sport,'movilidad',sport,'torso','recuperacion']:
 p.goal==='ganar'?(n<=3?['cuerpo','cuerpo','cuerpo']:['piernas','torso','recuperacion','cuerpo','torso','movilidad','recuperacion']):
 p.goal==='bienestar'?['cuerpo',sport,'movilidad','cuerpo',sport,'recuperacion','movilidad']:
 n<=3?['cuerpo',sport,'cuerpo']:['piernas','torso',sport,'cuerpo','movilidad',sport,'recuperacion'];
 return days.map((d,i)=>[d, fixed===d?p.fixedSport||sport:seq[i]]);
}
function intent(text){
 const s=normalize(text),out={};
 const min=s.match(/\b(\d{1,3})\s*(?:min(?:uto[s]?)?\.?)(?:\s|$|[,.;])/);
 if(min)out.minutes=Math.min(240,Math.max(10,Number(min[1])));
 if(/\b(casa|en casa)\b/.test(s))out.place='casa';else if(/\b(gym|gimnasio)\b/.test(s))out.place='gimnasio';else if(/\b(hotel|viaje)\b/.test(s))out.place='viaje';else if(/\b(exterior|aire libre)\b/.test(s))out.place='exterior';
 if(/\b(enfermo|enferma|lesion|molestia[s]?|dolor|duele|pinchazo)\b/.test(s))out.feel='molestias';else if(/\b(cansado|cansada|fatiga|dormi mal|poco sueno)\b/.test(s))out.feel='cansado';
 const choices=[['piernas',/\b(piernas|tren inferior)\b/],['torso',/\b(torso|tren superior)\b/],['bici',/\b(bici|bicicleta|spinning)\b/],['correr',/\b(correr|carrera|running)\b/],['padel',/\bpadel\b/],['remo',/\bremo\b/],['caminar',/\b(paseo|caminar|andar)\b/],['movilidad',/\bmovilidad\b/],['cuerpo',/\b(fuerza|cuerpo completo)\b/]];
 out.type=choices.find(([,r])=>r.test(s))?.[0];
 return Object.fromEntries(Object.entries(out).filter(([,v])=>v!==undefined));
}
const api={normalize,intent,foods,parseFood,totals,mealNames,allowed,medical,targets,options,exercise,alternatives,workout,weeklyTypes,restricted};
if(typeof module!=='undefined')module.exports=api;else root.Fit=api;
})(typeof window==='undefined'?globalThis:window);
