'use strict';
const fitKeys=['meals','workouts','weights','photos','shopping','plans','events','menus','checkins','foodPlans'];
const validId=s=>typeof s==='string'&&/^[\w-]{1,80}$/.test(s);
const fitTypes={cuerpo:'Fuerza · cuerpo completo',piernas:'Fuerza · piernas',torso:'Fuerza · torso',funcional:'Fuerza funcional',correr:'Carrera fácil',bici:'Bicicleta',padel:'Pádel',remo:'Remo',caminar:'Paseo',movilidad:'Movilidad y equilibrio',recuperacion:'Recuperación'};
const places={casa:'Casa',gimnasio:'Gimnasio',exterior:'Exterior',viaje:'Viaje'};
const goalLabels={recomposicion:'Recomposición',perder:'Perder grasa',ganar:'Ganar músculo',resistencia:'Resistencia',bienestar:'Bienestar',competicion:'Competición'};
const allergenLabels={gluten:'Gluten',huevo:'Huevo',lacteos:'Lácteos',pescado:'Pescado',soja:'Soja','frutos secos':'Frutos secos',sesamo:'Sésamo'};
function opt(map,sel){return Object.entries(map).map(([v,n])=>`<option value="${v}" ${String(v)===String(sel)?'selected':''}>${n}</option>`).join('')}
function initFit(d){
 for(const k of fitKeys)if(!Array.isArray(d[k]))d[k]=[];
 for(const x of d.profiles){
  if(x.fitMigration===2)continue;
  if(!x.formulaSex)x.formulaSex={hombre:'m',mujer:'f'}[x.sex]||'';
  if(x.setupComplete){x.fitSetup=true;x.targetMode=x.targetMode||'manual';}
  if(!x.exclusions&&typeof x.foodLimits==='string')x.exclusions=x.foodLimits;
  if(!['omni','vegetariano','vegano'].includes(x.diet)){
   const d=Fit.normalize(x.diet);x.legacyDiet=x.diet;x.diet=/vegan/.test(d)?'vegano':/vegetarian/.test(d)?'vegetariano':'omni';
  }
  if(['embarazo','posparto'].includes(x.special)||/alergia|intolerancia|celia/.test(Fit.normalize(x.foodLimits)))x.nutritionMode='medical';
  if(x.special&&!x.restrictions)x.restrictions={embarazo:'Embarazo',posparto:'Posparto',rehabilitacion:'Rehabilitación'}[x.special]||'Situación especial';
  x.fitMigration=2;
 }
}
initFit(state);
const oldTraining=training, oldHome=home, oldShopping=shopping, oldWorkout=openWorkout, oldFinish=finishWorkout;
const targetFor=(x=p())=>Fit.medical(x)?null:x.targetMode==='manual'?(num(x.kcal)>0?{kcal:num(x.kcal),protein:num(x.protein),carbs:num(x.carbs),fats:num(x.fats)}:null):Fit.targets(x);
targets=()=>targetFor()?.kcal||0;
function macroLine(t){return `${t.kcal} kcal · P ${t.protein} g · C ${t.carbs} g · G ${t.fats} g`}
function fitKeyDates(d=selectedDate){const first=startWeek(d);return Array.from({length:7},(_,i)=>isoAdd(first,i))}
function formValues(f){return new FormData(f)}
function targetInputs(f){
 const d=formValues(f);
 return Object.fromEntries([...['goal','level','activity','formulaSex','restrictions','nutritionMode','weight','height','age','targetMode','kcal','protein','carbs','fats','diet','exclusions','name','location','equipment','preferredSport','minutes','fixedDay','fixedSport'].map(k=>[k,d.get(k)]),['allergens',d.getAll('allergens')],['days',d.getAll('days').map(Number)],['cleared',d.has('cleared')]]);
}
openProfile=function(){
 const x=p(),t=targetFor(x),val=k=>esc(x[k]??'');
 modal(x.fitSetup?'Perfil y objetivos':'Configura tu perfil',`<form onsubmit="fitSaveProfile(event)" id="fitProfile">
 <label>Nombre del perfil <input name="name" value="${val('name')}" required maxlength="70"></label>
 <div class="formgrid"><label>Objetivo<select name="goal">${opt(goalLabels,x.goal)}</select></label><label>Nivel<select name="level">${opt({principiante:'Principiante',intermedio:'Intermedio',avanzado:'Avanzado'},x.level)}</select></label>
 <label>Edad<input type="number" name="age" min="0" max="120" value="${val('age')}"></label><label>Altura (cm)<input type="number" name="height" min="1" max="260" value="${val('height')}"></label><label>Peso (kg)<input type="number" step=".1" name="weight" min="1" max="400" value="${val('weight')}"></label>
 <label>Sexo para la fórmula<select name="formulaSex">${opt({'':'No indicado',m:'Masculino',f:'Femenino'},x.formulaSex||'')}</select></label><label>Actividad habitual<select name="activity">${opt({baja:'Baja',ligera:'Ligera',moderada:'Moderada',alta:'Alta'},x.activity)}</select></label>
 <label>Lugar habitual<select name="location">${opt(places,x.location)}</select></label></div>
 <label>Material disponible<textarea name="equipment" placeholder="Barra, mancuernas, gomas…">${val('equipment')}</textarea></label>
 <label>Lesiones, operaciones u otras limitaciones<textarea name="restrictions">${val('restrictions')}</textarea></label>
 <div class="notice">Con limitaciones sin confirmar, el generador no asigna entrenamiento. No sustituye una valoración profesional.</div>
 <label class="inlinecheck"><input type="checkbox" name="cleared" ${x.cleared?'checked':''}> Mis indicaciones profesionales permiten el plan genérico sin adaptaciones específicas. Si no es así, lo registraré por separado.</label>
 <label>Días disponibles</label><div class="weekbar">${[1,2,3,4,5,6,0].map(d=>`<label class="pill inlinecheck"><input type="checkbox" name="days" value="${d}" ${x.days?.includes(d)?'checked':''}>${dayNames[d].slice(0,2)}</label>`).join('')}</div>
 <div class="formgrid"><label>Minutos por sesión<input name="minutes" type="number" min="10" max="240" value="${x.minutes||40}"></label>
 <label>Actividad aeróbica preferida<select name="preferredSport">${opt({caminar:'Caminar',correr:'Correr',bici:'Bicicleta',padel:'Pádel',remo:'Remo'},x.preferredSport==='fuerza'?(x.location==='gimnasio'?'bici':'caminar'):x.preferredSport)}</select></label>
 <label>Día con deporte fijo<select name="fixedDay">${opt({'':'Sin deporte fijo',...Object.fromEntries(dayNames.map((t,i)=>[i,t]))},x.fixedDay??'')}</select></label>
 <label>Deporte fijo<select name="fixedSport">${opt({padel:'Pádel',correr:'Carrera',bici:'Bicicleta',remo:'Remo',caminar:'Paseo'},x.fixedSport||'padel')}</select></label></div>
 <h3>Alimentación</h3>
 <div class="formgrid"><label>Preferencia<select name="diet">${opt({omni:'Variada',vegetariano:'Vegetariana',vegano:'Vegana'},x.diet||'omni')}</select></label>
 <label>Objetivos nutricionales<select name="nutritionMode">${opt({standard:'Estimación de adulto sano',medical:'Con indicaciones especiales (sin sugerencias automáticas)'},x.nutritionMode||'standard')}</select></label></div>
 <label>Alimentos a excluir (separados por comas)<input name="exclusions" value="${val('exclusions')}"></label>
 <label>Excluir por categoría</label><div class="taggrid">${Object.entries(allergenLabels).map(([k,n])=>`<label class="inlinecheck"><input type="checkbox" name="allergens" value="${k}" ${x.allergens?.includes(k)?'checked':''}> ${n}</label>`).join('')}</div>
 <div class="notice">Comprueba etiquetas y contaminación cruzada. El catálogo no garantiza seguridad para alergias.</div>
 <label>Calorías y macros<select name="targetMode">${opt({auto:'Calcular según mi objetivo',manual:'Introducir mis objetivos'},x.targetMode||'auto')}</select></label>
 <div class="formgrid">${[['kcal','kcal'],['protein','Proteína (g)'],['carbs','Carbohidratos (g)'],['fats','Grasa (g)']].map(([k,n])=>`<label>${n}<input name="${k}" type="number" min="0" max="${k==='kcal'?8000:1000}" value="${val(k)}"></label>`).join('')}</div>
 <div class="info" id="fitGoalPreview">${t?macroLine(t):'Completa tu perfil para calcular el objetivo. Si hay indicaciones especiales, no se genera.'}</div>
 <div class="actions"><button type="button" class="btn secondary" onclick="previewGoal()">Ver estimación</button><button class="btn">Guardar perfil</button></div></form>
 <div class="actions"><button class="btn ghost" onclick="newProfile()">+ Crear otro perfil</button></div>`);
};
weekSettings=openProfile;
function previewGoal(){const x=targetInputs(document.querySelector('#fitProfile')),t=targetFor(x);document.querySelector('#fitGoalPreview').textContent=t?macroLine(t)+' al día (estimación inicial).':'No se puede calcular. Revisa edad, peso, estatura, sexo e indicaciones especiales.'}
function fitSaveProfile(e){e.preventDefault();const x=targetInputs(e.target);if(x.nutritionMode==='medical')x.targetMode='auto';if(x.targetMode==='manual'&&num(x.kcal)<=0){toast('Introduce un objetivo de calorías mayor que cero');return;}x.fitSetup=true;x.minutes=num(x.minutes)||40;Object.assign(p(),x);save();closeModal();render();toast('Perfil guardado')}
function fitSetupPrompt(){if(!p().fitSetup){openProfile();return true;}return false}
function fitNav(){return `<div class="actions"><button class="btn ghost tiny" onclick="selectedDate=isoAdd(selectedDate,-7);render()">‹ Semana anterior</button><button class="btn ghost tiny" onclick="selectedDate=isoAdd(selectedDate,7);render()">Semana siguiente ›</button><button class="btn ghost tiny" onclick="selectedDate=today();render()">Hoy</button></div>`;}
home=function(){
 const t=targetFor();
 return `<div class="card"><div class="between"><div><b>Tu planificación</b><div class="muted small">${t?macroLine(t)+' de objetivo al día':'Completa el perfil para obtener tus objetivos.'}</div></div><button class="btn secondary tiny" onclick="openProfile()">Perfil</button></div>
 <div class="actions"><button class="btn" onclick="generateBoth()">Mi semana</button><button class="btn secondary" onclick="coach()">Asistente local</button><button class="btn ghost" onclick="weeklyReview()">Revisión semanal</button></div></div>`+oldHome();
};
training=function(){return oldTraining().replace('Generar días disponibles','Generar semana').replace('⚙️ Configurar</button></div>','⚙️ Configurar</button></div>'+fitNav()).replace('>+ Planificar sesión</button>','>+ Planificar sesión</button><button class="btn ghost" onclick="coach()">Adaptar mi día</button>')};
planSession=function(date,type,minutes,place){
 const c=Fit.workout({...p(),location:place||p().location},type,minutes,new Date(date+'T12:00:00').getDate());
 return {...c,id:uid(),pid:p().id,date,place:place||p().location,exercises:c.exercises.map(x=>({...x,id:uid()})),completed:false,notes:'',intensity:'moderada',kcal:null};
};
function unusedPlan(w){return !w.completed&&!w.exercises?.some(e=>e.actual?.length)&&!workDay(w.date).length;}
function makeWeek(replace=false){
 const dates=fitKeyDates(),types=Fit.weeklyTypes(p()),m=new Map(types);
 if(replace)state.plans=state.plans.filter(w=>w.pid!==p().id||!dates.includes(w.date)||!unusedPlan(w));
 let n=0;
 for(const d of dates){const type=m.get(new Date(d+'T12:00:00').getDay());if(!type||plDay(d)||workDay(d).length)continue;state.plans.push({...planSession(d,type,p().minutes,p().location),automatic:true});n++;}
 return n;
}
generateWeek=function(){
 if(fitSetupPrompt())return;
 if(Fit.restricted(p())){toast('El perfil tiene limitaciones sin confirmar. No se asignará un plan automático.');return;}
 const n=makeWeek();save();render();
 if(n){toast(n+' sesiones creadas');return;}
 if(!p().days.length){toast('Selecciona días disponibles en tu perfil');return;}
 modal('Semana ya planificada',`<p>La app ha conservado las sesiones que tenías. Si quieres, puedes rehacer solo las que no hayas empezado, sin tocar el registro.</p><button class="btn" onclick="const n=makeWeek(true);save();closeModal();render();toast(n+' sesiones actualizadas')">Rehacer sesiones no iniciadas</button>`);
};
function generateBoth(){
 if(fitSetupPrompt())return;const notes=[];
 if(!Fit.restricted(p()))notes.push(makeWeek()+' nuevas sesiones de entrenamiento');else notes.push('Entrenamiento sin generar: hay limitaciones pendientes de revisar.');
 if(targetFor())notes.push(makeMenu()+' comidas nuevas');else notes.push('Menú sin generar: falta un objetivo nutricional válido.');
 save();render();modal('Tu semana',`<p>${notes.join('<br>')}</p><div class="actions"><button class="btn" onclick="closeModal();go('entrenos')">Ver entrenos</button><button class="btn secondary" onclick="closeModal();go('nutricion')">Ver menú</button></div>`);
}
createPlan=function(date){
 if(fitSetupPrompt())return;
 modal('Planificar sesión',`<form onsubmit="fitSavePlan(event)"><label>Fecha<input type="date" name="date" value="${date}" required></label>
 <label>Tipo<select name="type">${opt(fitTypes,'cuerpo')}</select></label><div class="formgrid"><label>Minutos<input name="minutes" type="number" min="10" max="240" value="${p().minutes}"></label><label>Lugar<select name="place">${opt(places,p().location)}</select></label></div><div class="actions"><button class="btn">Crear sesión</button></div></form>`);
};
function fitSavePlan(e){e.preventDefault();const d=formValues(e.target);applySession(d.get('date'),d.get('type'),num(d.get('minutes')),d.get('place'));}
function applySession(d,type,minutes,place,options={}){
 const x=plDay(d);
 if(x&&!unusedPlan(x)){toast('Se conserva la sesión ya iniciada o realizada.');return false;}
 if(x&&!options.replace&&!confirm('¿Sustituir la sesión no iniciada de este día?'))return false;
 if(x)state.plans=state.plans.filter(w=>w.id!==x.id);
 const w=planSession(d,type,minutes,place);if(options.review){w.type='revision';w.title='Descanso · revisar molestias';w.minutes=0;w.warm='No fuerces la zona dolorida.';w.main='Consulta si hay dolor persistente, inestabilidad o lesión reciente.';w.cool='';w.exercises=[];}
 state.plans.push(w);selectedDate=d;save();closeModal();render();if(w.type!=='revision')openWorkout(w.id);else toast('Sesión marcada para revisión');return true;
}
swapPlan=function(id){const w=own(state.plans).find(x=>x.id===id);if(!w)return;if(!unusedPlan(w)){toast('No se puede sustituir una sesión ya iniciada o realizada.');return;}coach(w);};
function coach(w){
 if(fitSetupPrompt())return;
 const initial=w||plDay(selectedDate),date=initial?.date||selectedDate;
 const check=own(state.checkins).find(x=>x.date===date);
 modal('Asistente local',`<p class="muted">Adapta la sesión con reglas locales. No es un chat de IA y no envía datos.</p>
 <form id="coachForm" onsubmit="coachPreview(event,'${date}')"><label>Cuéntame qué ha cambiado (opcional)<input name="request" maxlength="160" placeholder="25 minutos, en casa y estoy cansado"></label><button class="btn secondary tiny" type="button" onclick="coachRead()">Rellenar desde el texto</button><label>¿Cómo estás hoy?<select name="feel">${opt({bien:'Bien',cansado:'Cansado / dormí mal',molestias:'Tengo molestias o dolor'},check?.feel||'bien')}</select></label>
 <label>Horas de sueño (opcional)<input name="sleep" type="number" step=".5" min="0" max="24" value="${check?.sleep??''}"></label><label>¿Qué quieres entrenar?<select name="type">${opt(fitTypes,initial?.type==='fuerza'?'cuerpo':initial?.type||'cuerpo')}</select></label>
 <div class="formgrid"><label>Minutos<input name="minutes" type="number" min="10" max="240" value="${initial?.minutes||p().minutes}"></label><label>Lugar<select name="place">${opt(places,initial?.place||p().location)}</select></label></div>
 <div class="actions"><button class="btn">Proponer ajuste</button></div></form>`);
}
let pendingCoach;
function coachRead(){
 const f=document.querySelector('#coachForm'),guess=Fit.intent(f.elements.request.value);
 if(!Object.keys(guess).length){toast('No he reconocido tiempo, lugar, actividad ni sensaciones. Puedes elegirlos debajo.');return;}
 for(const [key,val] of Object.entries(guess))f.elements[key].value=val;
 toast('Revisa los campos y pulsa Proponer ajuste');
}
function coachPreview(e,date){
 e.preventDefault();const f=formValues(e.target),feel=f.get('feel'),place=f.get('place'),sleep=f.get('sleep')===''?null:Number(f.get('sleep'));
 const tired=feel==='cansado'||(sleep!==null&&sleep<6);
 let type=tired?'recuperacion':f.get('type'),min=tired?Math.min(25,num(f.get('minutes'))):num(f.get('minutes'));
 const review=feel==='molestias',w=Fit.workout({...p(),location:place},type,min);
 pendingCoach={date,feel,place,sleep,type,min,review};
 modal(review?'Hoy no fuerces':esc(w.title),`<p>${review?'No se propone ejercicio para la molestia. Puedes marcar la sesión para revisar.':esc(w.warm+' '+w.main+' '+w.cool)}</p>
 ${review?'':`<p>${w.exercises.map(x=>esc(x.name)).join(' · ')}</p>`}
 <div class="actions"><button class="btn" onclick="commitCoach()">Aplicar y guardar sensaciones</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);
}
function commitCoach(){const x=pendingCoach;if(!x)return;if(applySession(x.date,x.type,x.min,x.place,{replace:true,review:x.review})){state.checkins=state.checkins.filter(r=>r.pid!==p().id||r.date!==x.date);state.checkins.push({id:uid(),pid:p().id,date:x.date,feel:x.feel,sleep:x.sleep});save();pendingCoach=null;}}
openWorkout=function(id){
 const w=own(state.plans).find(x=>x.id===id);if(!w)return;
 if(w.type==='revision'){modal(esc(w.title),`<p>${esc(w.warm||w.title)}</p><p>${esc(w.main||'')}</p>`);return;}
 oldWorkout(id);
 const body=document.querySelector('#modal .sheet');
 if(w.warm){const top=document.createElement('div');top.className='card';top.innerHTML=`<b>Calentamiento</b><p>${esc(w.warm)}</p><b>Bloque principal</b><p>${esc(w.main)}</p><b>Vuelta a la calma</b><p>${esc(w.cool)}</p>`;body.children[1]?.after(top);}
 body.querySelectorAll('.workoutExercise').forEach((el,i)=>{
 const e=w.exercises[i];if(!e.how)return;const help=document.createElement('div');
 const rest=el.children[1];rest.textContent=`${e.sets} × ${e.reps}${e.unit==='s'?' s':' reps'} · Descanso ${e.rest} s`;
 help.innerHTML=`<p class="small">${esc(e.how)}</p>${e.video&&/^[a-z]+$/.test(e.video)?`<details class="guide"><summary>Ver vídeo ilustrado</summary><video controls playsinline preload="none" src="videos/${e.video}.mp4" aria-label="Demostración ilustrada: ${esc(e.name)}"></video><small>Demostración esquemática; consulta las indicaciones del ejercicio.</small></details>`:''}`;
 rest.after(help);
 });
 if(w.completed){const form=body.querySelector('form');if(form)form.remove();body.querySelectorAll('button').forEach(b=>{if(/Cambiar|Registrar serie/.test(b.textContent))b.disabled=true;});}
};
finishWorkout=function(e,id){if(own(state.plans).some(w=>w.id===id&&!w.completed))oldFinish(e,id);else e.preventDefault();};
let altW,altE;
alternative=function(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid);if(!e)return;
 if(e.actual?.length||w.completed){toast('El registro de este ejercicio se conserva.');return;}
 altW=wid;altE=eid;
 const opts=e.key?Fit.alternatives({...p(),location:w.place},e.key):[];
 modal('Cambiar ejercicio',`<p>Original: ${esc(e.name)}</p><p class="muted small">Alternativas del mismo tipo compatibles con el material configurado.</p>
 ${opts.map(k=>`<button class="pill" style="display:block;margin:6px 0" onclick="commitAlternative('${k}')">${esc(Fit.exercise(p(),k).name)}</button>`).join('')||'<p class="muted small">No hay una equivalente en el catálogo local.</p>'}
 <label>Alternativa manual<input id="customExercise" maxlength="120"></label><button class="btn" onclick="commitAlternative()">Guardar alternativa manual</button>`);
};
function commitAlternative(k){const w=own(state.plans).find(x=>x.id===altW),e=w?.exercises.find(x=>x.id===altE);if(!e||e.actual?.length)return;
 if(k){const prev=e.key,a=Fit.exercise(p(),k,w.minutes<=35);if(prev){p().exercisePrefs={...(p().exercisePrefs||{}),[prev]:k};}Object.assign(e,a);}
 else{const name=document.querySelector('#customExercise').value.trim();if(!name)return;Object.assign(e,{name,key:null,how:'',video:''});}
 save();openWorkout(w.id);
}
function weeklyReview(){
 const ds=fitKeyDates(),ws=own(state.workouts).filter(x=>ds.includes(x.date)),meals=own(state.meals).filter(x=>ds.includes(x.date)),chk=own(state.checkins).filter(x=>ds.includes(x.date)),weights=weightDay().filter(x=>ds.includes(x.date)),logged=new Set(meals.map(x=>x.date)).size;
 const avg=logged?Math.round(money(meals)/logged):null, next=chk.filter(x=>x.feel!=='bien').length>1?'Has registrado varios días con cansancio o molestias. Revisa la carga antes de progresar.':ws.length?'Si te has recuperado bien, mantén la constancia antes de añadir carga.':'Empieza con el tiempo que realmente tienes disponible.';
 modal('Revisión semanal',`<p>${dateFmt(ds[0])} a ${dateFmt(ds[6])}</p><div class="card"><b>${ws.length} sesiones · ${ws.reduce((a,x)=>a+num(x.minutes),0)} min</b><p>${logged} días con registros de comida${avg===null?'':` · media registrada ${avg} kcal (puede estar incompleta)`}</p><p>${weights.length>1?`Cambio entre mediciones: ${(num(weights.at(-1).weight)-num(weights[0].weight)).toFixed(2)} kg`:'No hay dos mediciones de peso esta semana.'}</p><p>${next}</p></div>`);
}
function chooseMenu(d,slot,omit=[],available=[]){
 const t=targetFor();if(!t)return null;
 const n=Number(d.replaceAll('-',''))*3+slot*7;
 const options=Fit.options(p(),slot,t,n).filter(x=>!omit.includes(x.index));
 if(available.length)options.sort((a,b)=>a.rows.filter(([k])=>!available.includes(k)).length-b.rows.filter(([k])=>!available.includes(k)).length||a.score-b.score);
 return options[0]||null;
}
const legacyMeals=(d)=>own(state.foodPlans).filter(x=>x.date===d&&validId(x.id));
function legacyRegister(id){
 const m=legacyMeals(selectedDate).find(x=>x.id===id);if(!m)return;
 if(own(state.meals).some(x=>x.plannedId===id||x.menuId===id)){toast('Este plato ya se registró.');return;}
 const slot=Math.max(0,Fit.mealNames.indexOf(m.meal));
 mealForm(null,{id:m.id,date:m.date,slot,rows:[],legacyName:String(m.name),totals:Object.fromEntries(['kcal','protein','carbs','fats'].map(k=>[k,num(m[k])]))});
}
function legacyCards(d){return legacyMeals(d).map(m=>`<div class="card"><span class="tag">Menú anterior · ${esc(m.meal)}</span><h3>${esc(m.name)}</h3><div class="muted small">${macroLine(Object.fromEntries(['kcal','protein','carbs','fats'].map(k=>[k,num(m[k])])))}</div><p class="small">${esc(Array.isArray(m.ingredients)?m.ingredients.join(', '):m.ingredients)}</p><button class="btn tiny" onclick="legacyRegister('${m.id}')">Registrar plato anterior</button></div>`).join('');}
function makeMenu(){
 if(!targetFor())return 0;
 const dates=fitKeyDates(),last=[-1,-1,-1,-1];let n=0;
 for(const d of dates)for(let slot=0;slot<4;slot++){
  const existing=own(state.menus).find(r=>r.date===d&&r.slot===slot);
  if(legacyMeals(d).some(x=>x.meal===Fit.mealNames[slot]))continue;
  if(existing){last[slot]=existing.index;continue;}
  const m=chooseMenu(d,slot,[last[slot]])||chooseMenu(d,slot);
  if(m){state.menus.push({...m,id:uid(),pid:p().id,date:d,slot});last[slot]=m.index;n++;}
 }
 return n;
}
function generateMenu(){
 if(fitSetupPrompt())return;
 if(!targetFor()){toast('No hay objetivo nutricional válido para generar un menú. Revisa tu perfil.');return;}
 const n=makeMenu();save();render();
 toast(n?n+' comidas añadidas al menú':own(state.menus).some(x=>fitKeyDates().includes(x.date))?'Se conserva tu menú de esta semana':'No hay recetas compatibles con estos filtros.');
}
const ingredientsHTML=rows=>rows.map(([k,g])=>`<li>${esc(Fit.foods[k]?.[0]||k)} · ${g} g</li>`).join('');
const mealTitle=m=>m.rows.slice(0,2).map(([k])=>Fit.foods[k]?.[0]||k).join(' + ');
function guardPhoto(s){return typeof s==='string'&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)?s:'';}
nutrition=function(){
 const food=foodDay(selectedDate),t=targetFor(),menu=own(state.menus).filter(x=>x.date===selectedDate).sort((a,b)=>a.slot-b.slot);
 const sum={kcal:money(food),protein:mac(food,'protein'),carbs:mac(food,'carbs'),fats:mac(food,'fats')};
 const menuTotals={kcal:money(menu.map(x=>x.totals)),protein:mac(menu.map(x=>x.totals),'protein'),carbs:mac(menu.map(x=>x.totals),'carbs'),fats:mac(menu.map(x=>x.totals),'fats')};
 return `${heading('Nutrición','Plan, registro y objetivos por perfil')}<div class="card"><div class="between"><b>${dateFmt(selectedDate)}</b><button class="btn secondary tiny" onclick="showDatePicker()">Cambiar fecha</button></div>
 <div class="weekbar">${fitKeyDates().map(d=>`<button class="pill ${d===selectedDate?'on':''}" onclick="selectedDate='${d}';render()">${formatDay(d).slice(0,2)}<br>${d.slice(-2)}</button>`).join('')}</div>
 ${fitNav()}<div class="grid3 macrogrid">${[['kcal','kcal'],['protein','Proteína'],['carbs','Carbohidratos'],['fats','Grasa']].map(([k,n])=>`<div class="stat"><strong>${fmt(sum[k])}${t?' / '+fmt(t[k]):''}</strong><span class="small">${n}${k==='kcal'?'':' (g)'}</span></div>`).join('')}</div>
 <div class="info">${t?'Objetivo fijo orientativo: el nivel de actividad habitual ya está incluido.':'Sin objetivo automático. Completa el perfil o introduce tus objetivos si procede.'}</div>
 <div class="actions"><button class="btn" onclick="mealForm()">+ Registrar comida</button><button class="btn secondary" onclick="generateMenu()">Generar menú semanal</button><button class="btn ghost" onclick="openProfile()">Editar objetivos</button></div></div>
 ${heading('Menú propuesto',menu.length?macroLine(menuTotals)+' · los macros pueden variar respecto al objetivo.':'Se guarda separado del diario.')}
 ${menu.map(m=>`<div class="card"><span class="tag">${Fit.mealNames[m.slot]}</span><h3>${esc(mealTitle(m))}</h3>
 <div class="muted small">${macroLine(m.totals)}</div>
 <details><summary>Ver ingredientes y cantidades</summary><ul>${ingredientsHTML(m.rows)}</ul><p class="small">Pesa los ingredientes en el estado indicado. Para adaptar la preparación, añade aceite, salsas u otros extras al registro.</p></details>
 <div class="actions"><button class="btn tiny" onclick="registerMenu('${m.id}')">Registrar en diario</button><button class="btn secondary tiny" onclick="mealAlternatives('${m.id}')">Cambiar plato</button></div></div>`).join('')||'<div class="empty">Todavía no hay menú para este día.</div>'}
 ${legacyCards(selectedDate)}
 ${menu.length&&menu.length<4&&!legacyMeals(selectedDate).length?'<p class="notice">Faltan platos compatibles con tus exclusiones. Las opciones no se completan inventando ingredientes.</p>':''}
 <div class="actions"><button class="btn ghost" onclick="menuShopping()">Ver compra de la semana</button></div>
 ${heading('Diario de comidas')}
 ${food.map(m=>`<div class="card"><div class="between"><div><span class="tag">${esc(m.meal)}</span><b style="display:block;margin-top:5px">${esc(m.name)}</b><div class="muted small">${macroLine(m)}${m.estimated?' · estimación':''}</div></div>${guardPhoto(m.photo)?`<img src="${m.photo}" alt="Comida registrada" style="width:80px;height:80px;border-radius:12px;object-fit:cover">`:''}</div><div class="actions"><button class="btn secondary tiny" onclick="mealForm('${m.id}')">Editar</button><button class="btn ghost tiny" onclick="deleteItem('meals','${m.id}')">Eliminar</button></div></div>`).join('')||'<div class="empty">Todavía no hay comidas registradas en este día.</div>'}`;
};
function registerMenu(id){
 const m=own(state.menus).find(x=>x.id===id);if(!m)return;
 if(own(state.meals).some(r=>r.menuId===id)){toast('Este plato ya está registrado en el diario.');return;}
 mealForm(null,m);
}
let currentMeal=null,currentMenu=null,mealEstimate=false;
mealForm=function(id=null,menu=null){
 currentMeal=own(state.meals).find(x=>x.id===id)||null;currentMenu=menu;mealEstimate=!!(menu||currentMeal?.estimated);
 const m=currentMeal||menu?.totals||{},text=currentMeal?.description||currentMeal?.ingredients?.map?.(r=>r?.grams&&r?.name?r.grams+' g '+r.name:'').filter(Boolean).join('; ')||menu?.rows?.map(([k,g])=>g+' g '+Fit.foods[k][0]).join('; ')||'';
 modal(currentMeal?'Editar comida':'Registrar comida',`<form onsubmit="fitSaveMeal(event)" id="fitMeal"><label>Fecha<input name="date" type="date" value="${currentMeal?.date||menu?.date||selectedDate}" required></label>
 <label>Momento<select name="meal">${opt(Object.fromEntries([...Fit.mealNames,'Snack'].map(k=>[k,k])),currentMeal?.meal||Fit.mealNames[menu?.slot??1])}</select></label>
 <label>Nombre del plato<input name="name" maxlength="160" placeholder="Pollo con arroz" value="${esc(currentMeal?.name||(menu?(menu.legacyName||mealTitle(menu)):''))}"></label>
 <label>Ingredientes con cantidades<textarea name="description" rows="3" maxlength="1800" placeholder="150 g pollo, 200 g arroz cocido, 10 g aceite">${esc(text)}</textarea></label>
 <div class="actions"><button type="button" class="btn secondary" onclick="estimateMeal()">Estimar kcal y macros</button></div>
 <div id="estimationNote" class="info">Usa gramos, kg o unidades de alimentos comunes. Indica si arroz y pasta van en seco o cocidos. Si falta un dato, la app te pedirá confirmarlo.</div>
 <div class="formgrid">${[['kcal','Calorías (kcal)'],['protein','Proteína (g)'],['carbs','Carbohidratos (g)'],['fats','Grasa (g)']].map(([k,n])=>`<label>${n}<input name="${k}" type="number" step=".1" min="0" max="${k==='kcal'?15000:2000}" value="${m[k]??''}" required></label>`).join('')}</div>
 <label>Foto opcional<input name="photo" type="file" accept="image/*"></label>
 <p class="muted small">La foto se guarda en tu navegador. No se identifica el plato con la foto; introduce nombre y cantidades para calcularlo.</p>
 ${guardPhoto(currentMeal?.photo)?'<label class="inlinecheck"><input type="checkbox" name="removePhoto"> Quitar foto guardada</label>':''}
 <button class="btn">Guardar comida</button></form>`);
}
function estimateMeal(){
 const f=document.querySelector('#fitMeal'),r=Fit.parseFood(f.elements.description.value||f.elements.name.value),el=document.querySelector('#estimationNote');
 if(r.missing.length||!r.rows.length){el.textContent=r.missing.length?'Completa o corrige: '+r.missing.join(' · ')+'. Si no está en el catálogo, puedes introducir los macros manualmente.':'Indica al menos un ingrediente con cantidad.';
  if(!currentMeal&&!currentMenu){for(const k of ['kcal','protein','carbs','fats'])f.elements[k].value='';}
  return;}
 for(const [k,v] of Object.entries(r.totals))f.elements[k].value=v;
 if(!f.elements.name.value.trim())f.elements.name.value=r.rows.map(([k])=>Fit.foods[k][0]).join(' + ').slice(0,160);
 el.textContent='Estimación para '+r.rows.map(([k,g])=>g+' g de '+Fit.foods[k][0]).join(', ')+'. Ajusta según etiqueta o preparación.';
 mealEstimate=true;
}
async function fitSaveMeal(e){
 e.preventDefault();const f=formValues(e.target),id=p().id,previous=currentMeal,menu=currentMenu,est=mealEstimate,photo=f.get('photo');
 const button=e.target.querySelector('button:not([type="button"])');if(button?.disabled)return;if(button)button.disabled=true;
 try{
  let image=f.has('removePhoto')?'':guardPhoto(previous?.photo);
  if(photo?.size) image=guardPhoto(await compress(photo));
  if(photo?.size&&!image)throw Error('No se pudo leer la foto.');
  if(p().id!==id)return;
  const obj={...(previous||{}),id:previous?.id||uid(),pid:id,date:f.get('date'),meal:f.get('meal'),name:String(f.get('name')||f.get('description')).trim().slice(0,160),description:f.get('description'),kcal:num(f.get('kcal')),protein:num(f.get('protein')),carbs:num(f.get('carbs')),fats:num(f.get('fats')),photo:image,estimated:est,menuId:menu?.id||previous?.menuId||null};
  if(!obj.name){toast('Escribe el nombre o los ingredientes.');return;}
  const before=state.meals;state.meals=[...before.filter(x=>x.id!==obj.id),obj];if(!save()){state.meals=before;return;}
  selectedDate=obj.date;closeModal();render();toast('Comida guardada');
 }catch(err){toast(err.message||'No se pudo guardar la comida');}finally{if(button)button.disabled=false;}
}
let changeMealId;
mealAlternatives=function(id){
 changeMealId=id;
 const m=own(state.menus).find(x=>x.id===id);
 if(!m){go('nutricion');toast('Genera el menú y pulsa Cambiar plato en la comida que quieras sustituir.');return;}
 modal('Cambiar plato',`<p>${esc(mealTitle(m))}</p><label>¿Qué tienes en casa? (opcional)<input id="pantry" placeholder="pollo, arroz, tomate"></label><div class="actions"><button class="btn" onclick="showAlternativeMeal()">Buscar alternativa compatible</button></div><div id="newDish"></div>`);
};
let alternativeDish;
function showAlternativeMeal(){
 const m=own(state.menus).find(x=>x.id===changeMealId),area=document.querySelector('#newDish');if(!m)return;
 const k=Fit.normalize(document.querySelector('#pantry').value).split(',').map(s=>s.trim()).filter(Boolean);
 const available=Object.keys(Fit.foods).filter(x=>k.some(a=>Fit.normalize(Fit.foods[x][0]).includes(a)||Fit.foods[x][6].split('|').includes(a)));
 const choice=chooseMenu(m.date,m.slot,[m.index],available);
 alternativeDish=choice;
 area.innerHTML=choice?`<div class="card"><b>${esc(mealTitle(choice))}</b><ul>${ingredientsHTML(choice.rows)}</ul><p>${macroLine(choice.totals)}</p>${k.length?'<p class="muted small">Se priorizan los ingredientes reconocidos; revisa qué necesitas comprar.</p>':''}<button class="btn" onclick="commitAlternativeMeal()">Usar este plato</button></div>`:'<div class="notice">No hay una segunda opción compatible con los filtros y objetivos actuales.</div>';
}
function commitAlternativeMeal(){const m=own(state.menus).find(x=>x.id===changeMealId);if(!m||!alternativeDish)return;p().recipePrefs=p().recipePrefs||{};const prefs=p().recipePrefs[m.slot]||{};prefs[alternativeDish.index]=Math.min(3,(prefs[alternativeDish.index]||0)+1);p().recipePrefs[m.slot]=prefs;Object.assign(m,alternativeDish);alternativeDish=null;save();closeModal();render();toast('Menú actualizado; el diario no cambia');}
function menuShopping(all=false){
 const dates=fitKeyDates(),items=new Map();
 for(const x of state.menus.filter(r=>dates.includes(r.date)&&(all||r.pid===p().id)))for(const [k,g] of x.rows)items.set(k,(items.get(k)||0)+g);
 modal('Compra del menú',`<p class="muted">${dateFmt(dates[0])} · ${all?'Todos los perfiles':'Perfil actual'} · pesos en el estado indicado, no paquetes de compra.</p>
 ${items.size?`<ul>${ingredientsHTML([...items].sort((a,b)=>Fit.foods[a[0]][0].localeCompare(Fit.foods[b[0]][0])))}</ul>`:'<p>No hay menú para esta semana.</p>'}
 <div class="actions"><button class="btn secondary" onclick="menuShopping(${!all})">${all?'Solo este perfil':'Combinar perfiles'}</button>
 ${items.size?`<button class="btn" onclick="addMenuShopping(${all})">Añadir a mi lista local</button>`:''}</div>`);
}
function addMenuShopping(all){
 const dates=fitKeyDates(),v={};
 for(const x of state.menus.filter(r=>dates.includes(r.date)&&(all||r.pid===p().id)))for(const [k,g] of x.rows)v[k]=(v[k]||0)+g;
 const batch=dates[0]+':'+(all?'all':'own'),old=own(state.shopping).filter(x=>x.batch===batch);
 state.shopping=state.shopping.filter(x=>x.pid!==p().id||x.batch!==batch);
 for(const [k,g] of Object.entries(v))state.shopping.push({id:uid(),pid:p().id,name:Fit.foods[k][0]+' · '+g+' g',done:old.some(x=>x.foodKey===k&&x.grams===g&&x.done),batch,foodKey:k,grams:g});
 save();closeModal();go('compra');
}
shopping=function(){return oldShopping().replace('Compartible con cualquier persona','Tus productos y los ingredientes del menú').replace('<button class="btn secondary tiny" onclick="copyShopping()">Compartir</button>','<button class="btn secondary tiny" onclick="menuShopping()">Compra del menú</button>').replace('En esta primera versión la lista se comparte como texto mediante el menú del iPhone. Los dos perfiles tienen listas separadas y los cambios no se sincronizan entre móviles.','La lista se guarda en el dispositivo y no se envía a otros servicios.');};
function validBackup(d){
 if(!d||!Array.isArray(d.profiles)||!d.profiles.length||d.profiles.length>30||!Array.isArray(d.meals)||!Array.isArray(d.workouts))return false;
 const ids=new Set();
 for(const p of d.profiles){
  if(!p||!validId(p.id)||ids.has(p.id)||typeof p.name!=='string')return false;
  ids.add(p.id);if(!Array.isArray(p.days))p.days=[1,3,5];p.days=p.days.filter(x=>Number.isInteger(x)&&x>=0&&x<=6);
  p.minutes=Math.max(10,Math.min(240,num(p.minutes)||40));
 }
 if(!ids.has(d.active))d.active=d.profiles[0].id;
 initFit(d);
 const keys=['meals','workouts','weights','photos','shopping','plans','menus','checkins','foodPlans'];
 for(const key of keys)for(const x of d[key]){
  if(!x||!validId(x.id)||!ids.has(x.pid))return false;
  if(key!=='shopping'&&!(typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(Date.parse(x.date))))return false;
  if(key==='plans'||key==='workouts'){
   if(!Array.isArray(x.exercises))x.exercises=[];
   for(const e of x.exercises){if(!e||!validId(e.id))return false;for(const k of ['sets','reps','rest'])e[k]=num(e[k]);if(!Array.isArray(e.actual))e.actual=[];e.actual=e.actual.filter(a=>a&&typeof a==='object').map(a=>({kg:num(a.kg),reps:num(a.reps),rpe:num(a.rpe)}));}
   x.minutes=num(x.minutes);if(x.kcal!=null)x.kcal=num(x.kcal);
  }
  if(key==='meals'||key==='photos'){for(const k of ['photo','image'])if(k in x)x[k]=guardPhoto(x[k]);}
  if(key==='meals')for(const k of ['kcal','protein','carbs','fats'])x[k]=num(x[k]);
  if(key==='menus'){
   if(!Number.isInteger(x.slot)||x.slot<0||x.slot>3||!Array.isArray(x.rows)||x.rows.some(r=>!Array.isArray(r)||!Object.hasOwn(Fit.foods,r[0])||typeof r[1]!=='number'||r[1]<=0||r[1]>5000))return false;
   x.totals=Fit.totals(x.rows);
  }
 }
 return true;
}
restoreData=async function(){
 const file=document.querySelector('#jsonfile').files[0];if(!file)return;
 try{const d=JSON.parse(await file.text());if(!validBackup(d))throw Error();if(!confirm('¿Confirmas restaurar la copia y reemplazar los registros de esta instalación?'))return;
 const prev=state;state=d;if(!save()){state=prev;return;}closeModal();render();toast('Copia restaurada');
 }catch{toast('El archivo no es una copia válida de Nubivanta Fit');}
};
const firstSetupSeen=new Set();
function maybeOnboardFit(){
 if(!p().fitSetup&&!firstSetupSeen.has(p().id)){
  firstSetupSeen.add(p().id);
  if(!own(state.meals).length&&!own(state.workouts).length&&!own(state.plans).length)openProfile();
 }
}
document.querySelector('#profileSwitch').addEventListener('change',()=>maybeOnboardFit());
initFit(state);selectProfiles();render();maybeOnboardFit();
if('serviceWorker' in navigator&&['https:','http:'].includes(location.protocol)){navigator.serviceWorker.register('./sw.js').catch(()=>{});}
