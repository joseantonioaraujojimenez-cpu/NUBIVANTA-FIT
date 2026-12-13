
/* Edición real de sesiones desde Entrenos: más ejercicios, grupos y sustituciones. */
const FIT_MUSCLE_EXT={
 cuadriceps:[['quadext','Extensión de cuádriceps en máquina','gimnasio'],['hack','Sentadilla hack en máquina','gimnasio'],['smithsquat','Sentadilla en multipower','gimnasio'],['split','Sentadilla dividida con apoyo','']],
 isquios:[['seatedcurl','Curl femoral sentado','gimnasio'],['lyingcurl','Curl femoral tumbado','gimnasio'],['singlecurl','Curl femoral unilateral','gimnasio']],
 gluteos:[['hipmachine','Hip thrust en máquina','gimnasio'],['kickback','Patada de glúteo en polea','gimnasio'],['pullthrough','Pull-through en polea','gimnasio']],
 gemelos:[['calfseated','Gemelos sentado en máquina','gimnasio'],['calfstanding','Gemelos de pie en máquina','gimnasio']],
 aductores:[['adductcable','Aducción de cadera en polea','gimnasio']],
 abductores:[['abductcable','Abducción de cadera en polea','gimnasio']],
 pecho:[['inclinemachine','Press de pecho inclinado en máquina','gimnasio'],['fly','Aperturas en pec-deck','gimnasio'],['inclinedb','Press inclinado con mancuernas','mancuernas']],
 espalda:[['pulldown','Jalón al pecho en polea','gimnasio'],['chestrow','Remo con pecho apoyado','gimnasio'],['singlecable','Remo unilateral en polea','gimnasio']],
 hombros:[['reardelt','Pájaros en máquina','gimnasio'],['facepull','Face pull en polea','gimnasio'],['dbshoulder','Press militar con mancuernas','mancuernas']],
 biceps:[['hammercurl','Curl martillo','mancuernas'],['preacher','Curl predicador en máquina','gimnasio']],
 triceps:[['rope','Extensión de tríceps con cuerda','gimnasio'],['overhead','Extensión de tríceps sobre cabeza en polea','gimnasio']],
 core:[['crunchmachine','Crunch en máquina','gimnasio'],['cablecrunch','Crunch en polea','gimnasio'],['pallof','Pallof press en polea','gimnasio']]
};
for(const [group,items] of Object.entries(FIT_MUSCLE_EXT))FIT_MUSCLE_CATALOG[group].push(...items);
function fitDetailedOptions(group,place){
 return (FIT_MUSCLE_CATALOG[group]||[]).filter(a=>fitMuscleCatalogAllowed(a[2],place));
}
function fitExerciseCatalogItem(group,key,place,sets=3,reps=10){
 const item=fitDetailedOptions(group,place).find(a=>a[0]===key);if(!item)return null;
 const template=(()=>{try{return Fit.exercise({...p(),location:place},key)}catch(e){return null}})();
 const valid=template&&template.name===item[1];
 return {...(valid?template:{}),id:uid(),key,name:item[1],how:(valid&&template.how)||'Ajusta la máquina o carga a tu anatomía. Haz cada repetición de forma controlada, sin dolor y sin rebotes.',
 sets:Math.max(1,Math.min(8,Number(sets)||3)),reps:Math.max(1,Math.min(100,Number(reps)||10)),rest:75,unit:'reps',muscleGroup:group,actual:[]};
}
function fitMoreExercises(w){
 const target=w.minutes>=60?8:w.minutes>=40?7:w.minutes>=30?5:3;
 if(!['piernas','torso','cuerpo','fuerza','funcional'].includes(w.type)||w.exercises.length>=target)return;
 const groups=w.type==='piernas'?['cuadriceps','isquios','gluteos','gemelos','abductores','aductores']:
 w.type==='torso'?['pecho','espalda','hombros','biceps','triceps','core']:
 ['cuadriceps','pecho','espalda','isquios','hombros','core','gluteos','triceps'];
 let i=0;
 while(w.exercises.length<target&&i<groups.length*3){
  const group=groups[i%groups.length],opts=fitDetailedOptions(group,w.place);
  const match=opts.find(item=>!w.exercises.some(e=>e.key===item[0]||e.name===item[1]));
  if(match){const ex=fitExerciseCatalogItem(group,match[0],w.place,2,12);if(ex)w.exercises.push(ex)}
  i++;
 }
}
const fitEarlierSessionCreator=planSession;
planSession=function(date,type,minutes,place){
 const session=fitEarlierSessionCreator(date,type,minutes,place);
 if(session&&session.exercises&&['piernas','torso','cuerpo','fuerza','funcional'].includes(type))fitMoreExercises(session);
 return session;
};
function fitEditExerciseList(wid){
 const w=own(state.plans).find(x=>x.id===wid);if(!w||w.completed){toast('Esta sesión está finalizada');return}
 const groupOptions=Object.entries(FIT_MUSCLES).flatMap(([,a])=>a).map(([v,n])=>'<option value="'+v+'">'+esc(n)+'</option>').join('');
 const rows=(w.exercises||[]).map((e,i)=>'<div class="between" style="padding:8px 0;border-bottom:1px solid #e5eeee"><div><b>'+esc(e.name)+'</b><div class="muted small">'+e.sets+' series × '+e.reps+' · '+((e.actual||[]).length?'Con series registradas':'Sin empezar')+'</div></div><div class="actions"><button type="button" class="btn ghost tiny" onclick="fitChangeSets(\''+wid+'\',\''+e.id+'\',-1)" '+(e.sets<=1?'disabled':'')+'>− Serie</button><button type="button" class="btn secondary tiny" onclick="fitChangeSets(\''+wid+'\',\''+e.id+'\',1)" '+(e.sets>=5?'disabled':'')+'>+ Serie</button><button type="button" class="btn ghost tiny" aria-label="Subir ejercicio" onclick="fitMoveExercise(\''+wid+'\',\''+e.id+'\',-1)" '+(i===0?'disabled':'')+'>↑ Subir</button><button type="button" class="btn ghost tiny" aria-label="Bajar ejercicio" onclick="fitMoveExercise(\''+wid+'\',\''+e.id+'\',1)" '+(i===w.exercises.length-1?'disabled':'')+'>↓ Bajar</button><button type="button" class="btn secondary tiny" onclick="fitReplaceExerciseMenu(\''+wid+'\',\''+e.id+'\')">Alternativas</button><button type="button" class="btn ghost tiny" onclick="fitRemoveExercise(\''+wid+'\',\''+e.id+'\')">Quitar</button></div></div>').join('');
 modal('Ejercicios · '+esc(w.title),'<p class="muted small">Puedes añadir o cambiar ejercicios, moverlos y ajustar las series. Si quitas uno sin empezar, se reparten sus series entre los restantes (máximo 5 por ejercicio), sin modificar series ya registradas.</p><div class="actions"><button type="button" class="btn secondary" onclick="fitSortExercises(\''+wid+'\')">Orden recomendado</button><button type="button" class="btn ghost" onclick="fitCleanDuplicateExercises(\''+wid+'\')">Quitar repetidos</button></div><div class="card">'+rows+'</div><label>Grupo muscular del nuevo ejercicio</label><select id="fitAddGroup" onchange="fitShowExerciseChoices(\''+wid+'\')">'+groupOptions+'</select><label>Ejercicio disponible</label><select id="fitAddChoice"></select><div class="formgrid"><div><label>Series</label><input id="fitAddSets" type="number" min="1" max="8" value="3"></div><div><label>Repeticiones</label><input id="fitAddReps" type="number" min="1" max="100" value="10"></div></div><div class="actions"><button type="button" class="btn" onclick="fitAddExercise(\''+wid+'\')">+ Añadir ejercicio</button><button type="button" class="btn secondary" onclick="openWorkout(\''+wid+'\')">Volver a entrenar</button></div>');
 fitShowExerciseChoices(wid);
}
function fitShowExerciseChoices(wid){
 const w=own(state.plans).find(x=>x.id===wid),group=document.querySelector('#fitAddGroup')?.value,select=document.querySelector('#fitAddChoice');if(!w||!select)return;
 const options=fitDetailedOptions(group,w.place);
 select.innerHTML=options.map(([id,name])=>'<option value="'+id+'">'+esc(name)+'</option>').join('');
 if(!options.length)select.innerHTML='<option value="">Sin ejercicios disponibles con este material</option>';
}
function fitAddExercise(wid){
 const w=own(state.plans).find(x=>x.id===wid);if(!w||w.completed)return;
 if(w.exercises.length>=16){toast('Máximo de 16 ejercicios por sesión');return}
 const group=document.querySelector('#fitAddGroup')?.value,key=document.querySelector('#fitAddChoice')?.value;
 if(!key){toast('Selecciona un ejercicio disponible');return}
 const sets=Number(document.querySelector('#fitAddSets')?.value),reps=Number(document.querySelector('#fitAddReps')?.value);
 const ex=fitExerciseCatalogItem(group,key,w.place,sets,reps);
 if(!ex){toast('No se pudo crear el ejercicio');return}
 if(w.exercises.some(e=>fitExercisePattern(e)===fitExercisePattern(ex))){toast('Ya hay un ejercicio del mismo movimiento. Usa Alternativas para sustituirlo.');return}
 w.exercises.push(ex);
 if(save()){fitEditExerciseList(wid);toast('Ejercicio añadido')}
 else w.exercises.pop();
}
function fitRemoveExercise(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),index=w?.exercises.findIndex(e=>e.id===eid);
 if(index<0||w.completed)return;
 if((w.exercises[index].actual||[]).length){toast('No puedes borrar un ejercicio con series registradas');return}
 const previous=w.exercises.map(e=>({...e})),[old]=w.exercises.splice(index,1);
 const added=fitRedistributeRemovedSets(w,old);
 if(save()){fitEditExerciseList(wid);toast(added?'Ejercicio quitado: '+added+' series repartidas entre los restantes':'Ejercicio quitado; sin aumentar series registradas')}
 else w.exercises=previous;
}
function fitReplaceExerciseMenu(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid);
 if(!e||w.completed)return;
 if((e.actual||[]).length){toast('Ese ejercicio tiene series guardadas y no se puede sustituir');return}
 const group=fitMuscleGroupForExercise(e);
 if(!group){toast('No se puede identificar el grupo. Usa Añadir ejercicio para escoger uno.');fitEditExerciseList(wid);return}
 const options=fitDetailedOptions(group,w.place).filter(row=>row[0]!==e.key&&!w.exercises.some(z=>z.key===row[0])&&!w.exercises.some(z=>z.id!==eid&&fitExercisePattern(z)===fitExercisePattern({key:row[0],name:row[1]})));
 modal('Ejercicios equivalentes','<p>Original: <b>'+esc(e.name)+'</b></p><p class="muted small">Alternativas del mismo grupo muscular compatibles con el lugar y material seleccionado.</p>'+
 (options.length?options.map(([id,name])=>'<button class="pill" style="display:block;text-align:left;width:100%;margin:7px 0" onclick="fitSwapEquivalent(\''+wid+'\',\''+eid+'\',\''+id+'\')">'+esc(name)+'</button>').join(''):'<p class="muted">No hay otras opciones disponibles con este material.</p>')+
 '<button class="btn secondary" onclick="fitEditExerciseList(\''+wid+'\')">Volver</button>');
}
function fitSwapEquivalent(wid,eid,key){
 const w=own(state.plans).find(x=>x.id===wid),index=w?.exercises.findIndex(z=>z.id===eid);if(index<0||w.completed)return;
 const before=w.exercises[index],group=fitMuscleGroupForExercise(before);
 if((before.actual||[]).length)return;
 const ex=fitExerciseCatalogItem(group,key,w.place,before.sets,before.reps);if(!ex)return;
 if(w.exercises.some(z=>z.id!==eid&&fitExercisePattern(z)===fitExercisePattern(ex))){toast('Ya tienes ese movimiento en la sesión');return}
 w.exercises[index]=ex;
 if(!save()){w.exercises[index]=before;return}
 fitEditExerciseList(wid);toast('Ejercicio sustituido');
}
const fitEarlierWorkoutDisplay=openWorkout;
openWorkout=function(id){
 fitEarlierWorkoutDisplay(id);
 const w=own(state.plans).find(x=>x.id===id);
 if(!w||w.type==='revision')return;
 const blocks=document.getElementById('exerciseBlocks');
 if(!blocks)return;
 const actions=document.createElement('div');actions.className='actions';
 actions.innerHTML='<button class="btn secondary" onclick="fitEditExerciseList(\''+id+'\')">+ Añadir o cambiar ejercicios</button>'+
 (['torso','piernas'].includes(w.type)?'<button class="btn ghost" onclick="fitEditMusclesForDay(\''+id+'\')">Elegir músculos</button>':'');
 if(w.completed)actions.querySelectorAll('button').forEach(b=>b.disabled=true);
 blocks.after(actions);
};
const fitEarlierTrainingList=training;
training=function(){
 const original=fitEarlierTrainingList(),marker='Mi semana a medida';
 return original.replace(marker,marker).replace('✍️ Mi semana a medida','✍️ Elegir músculos y entrenos');
};
function fitEditMusclesForDay(wid){
 const w=own(state.plans).find(x=>x.id===wid);if(!w||w.completed)return;
 if(!['torso','piernas'].includes(w.type)){toast('Selecciona un entrenamiento de torso o piernas');return}
 const saved=(w.muscleGroups||[]),groups=FIT_MUSCLES[w.type]||[];
 const checkboxes=groups.map(([id,name])=>'<label class="inlinecheck" style="margin:8px 0"><input type="checkbox" name="fitEditMuscle" value="'+id+'" '+(saved.includes(id)?'checked':'')+'> '+esc(name)+'</label>').join('');
 modal('Músculos de '+esc(w.title),'<p class="muted small">Selecciona los grupos para esta sesión. Puedes modificar los ejercicios después.</p><form onsubmit="fitSaveMusclesForDay(event,\''+wid+'\')"><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px">'+checkboxes+'</div><button class="btn" type="submit">Actualizar ejercicios</button></form>');
}
function fitSaveMusclesForDay(ev,wid){
 ev.preventDefault();const w=own(state.plans).find(z=>z.id===wid);if(!w||w.completed)return;
 const groups=new FormData(ev.target).getAll('fitEditMuscle').filter(g=>(FIT_MUSCLES[w.type]||[]).some(z=>z[0]===g));
 if(!groups.length){toast('Selecciona un grupo muscular');return}
 if(w.exercises.some(e=>e.actual?.length)){toast('Ya hay series registradas. Añade o sustituye ejercicios individualmente.');return}
 const previous=w.exercises,muscles=w.muscleGroups;
 const chosen=fitBuildMuscleExercises({type:w.type,minutes:w.minutes,place:w.place,muscles:groups},w.date);
 w.exercises=chosen;w.muscleGroups=groups;
 if(!save()){w.exercises=previous;w.muscleGroups=muscles;return}
 closeModal();openWorkout(wid);toast('Grupos musculares aplicados');
}


/* Acceso directo al selector: sin desplazarse por el formulario semanal de siete días. */
const fitBaseTrainingMenu=training;
training=function(){
 const original=fitBaseTrainingMenu();
 const quick='<div class="card" style="border:2px solid #68bcb5"><b>¿Qué músculos quieres entrenar?</b><p class="muted small">Elige torso o piernas, marca tus grupos musculares y prepara una sesión con 6–8 ejercicios, según duración.</p><div class="actions"><button class="btn" onclick="fitQuickMusclePicker(\'piernas\')">Piernas · elegir músculos</button><button class="btn secondary" onclick="fitQuickMusclePicker(\'torso\')">Torso · elegir músculos</button><button class="btn ghost" onclick="fitOpenCustomWeek()">Editar toda la semana</button></div></div>';
 return quick+original;
};
function fitQuickMusclePicker(type){
 const date=selectedDate,w=plDay(date),day=new Date(date+'T12:00:00').getDay();
 const selected=w&&w.type===type?(w.muscleGroups||[]):[];
 const groups=FIT_MUSCLES[type],options=groups.map(([id,label])=>'<option value="'+id+'">'+esc(label)+'</option>').join('');
 const checks=groups.map(([id,label],i)=>'<label class="inlinecheck" style="font-weight:500;margin:5px"><input name="quickMuscle" type="checkbox" value="'+id+'" '+(selected.includes(id)||(!selected.length&&i===0)?'checked':'')+'> '+esc(label)+'</label>').join('');
 modal('Preparar '+(type==='piernas'?'piernas':'torso'),'\
 <form onsubmit="fitSaveQuickMuscles(event,\''+type+'\')">\
 <label>Fecha</label><input name="date" type="date" value="'+date+'" required>\
 <label>Músculo principal</label><select name="primary" onchange="fitQuickPrimaryChange(this.form)">'+options+'</select>\
 <label>Otros grupos que quieras trabajar</label><div class="taggrid">'+checks+'</div>\
 <div class="formgrid"><div><label>Duración (min)</label><input name="minutes" type="number" min="20" max="180" value="'+(w&&w.type===type?w.minutes:(p().minutes||45))+'"></div><div><label>Lugar</label><select name="place"><option value="gimnasio">Gimnasio</option><option value="casa">Casa</option></select></div></div>\
 <div class="info" id="fitQuickAdvice"></div>\
 <button class="btn secondary" type="button" onclick="fitQuickSuggest(this.form)">Recomendar combinación</button>\
 <button class="btn" type="submit">Crear entrenamiento</button>\
 </form>');
 const form=document.querySelector('#modal form');if(!form)return;
 const chosen=selected[0];if(chosen)form.elements.primary.value=chosen;
 const place=form.elements.place;place.value=w&&w.type===type?w.place:(p().location||'gimnasio');
 fitQuickSuggest(form,false);
}
function fitQuickPrimaryChange(form){
 const primary=form.elements.primary.value,match=[...form.querySelectorAll('input[name="quickMuscle"]')].find(x=>x.value===primary);
 if(match)match.checked=true;
 fitQuickSuggest(form,false);
}
function fitQuickSuggest(form,apply=true){
 const primary=form.elements.primary.value,type=FIT_MUSCLES.torso.some(e=>e[0]===primary)?'torso':'piernas';
 const day=new Date(form.elements.date.value+'T12:00:00').getDay(),minutes=Number(form.elements.minutes.value)||45;
 const proposal=fitMuscleRecommendations(primary,type,minutes,day);if(!proposal)return;
 const area=form.querySelector('#fitQuickAdvice');
 area.innerHTML='<b>Combinación sugerida: '+proposal.groups.map(fitMuscleLabel).join(' + ')+'</b><p class="small">'+esc(proposal.reason)+'</p>'+proposal.notes.map(x=>'<p class="small">'+esc(x)+'</p>').join('');
 if(apply)form.querySelectorAll('input[name="quickMuscle"]').forEach(x=>{x.checked=proposal.groups.includes(x.value)});
}
function fitSaveQuickMuscles(ev,type){
 ev.preventDefault();const f=ev.target,data=new FormData(f),date=data.get('date'),minutes=Math.max(20,Math.min(180,Number(data.get('minutes'))||45)),place=data.get('place');
 const allowed=(FIT_MUSCLES[type]||[]).map(a=>a[0]),groups=data.getAll('quickMuscle').filter(g=>allowed.includes(g));
 const primary=data.get('primary');
 if(!groups.includes(primary))groups.unshift(primary);
 if(!groups.length){toast('Selecciona al menos un músculo');return}
 if(Fit.restricted(p())){toast('Primero confirma las restricciones y molestias indicadas en tu perfil.');return}
 const existing=plDay(date);
 if(existing&&!unusedPlan(existing)){toast('Esta sesión ya tiene series registradas o está finalizada. No se sustituirá.');return}
 if(existing&&!confirm('¿Sustituir la sesión sin comenzar de '+date+'?'))return;
 const prev=state.plans.slice();
 if(existing)state.plans=state.plans.filter(w=>w.id!==existing.id);
 const w=planSession(date,type,minutes,place);
 w.muscleGroups=groups;w.customWeek=true;w.userFocus='Músculos: '+groups.map(fitMuscleLabel).join(', ');
 w.exercises=fitBuildMuscleExercises({type,minutes,place,muscles:groups},date);
 state.plans.push(w);selectedDate=date;
 if(!save()){state.plans=prev;return}
 closeModal();render();openWorkout(w.id);toast('Entreno personalizado creado');
}
function fitExpandWorkout(wid){
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w||w.completed)return;
 const before=w.exercises.slice(),size=before.length;fitMoreExercises(w);
 if(w.exercises.length===size){toast('Puedes añadir más ejercicios desde la lista');fitEditExerciseList(wid);return}
 if(!save()){w.exercises=before;return}
 openWorkout(wid);toast('Sesión ampliada a '+w.exercises.length+' ejercicios');
}
const fitEarlierRichWorkout=openWorkout;
openWorkout=function(wid){
 fitEarlierRichWorkout(wid);
 const w=own(state.plans).find(z=>z.id===wid);
 if(!w||w.completed||!['torso','piernas','cuerpo','fuerza','funcional'].includes(w.type))return;
 const menu=document.querySelector('#modal .sheet');
 if(!menu)return;
 const actions=menu.querySelector('#exerciseBlocks + .actions');
 if(actions&&w.exercises.length<7&&w.minutes>=40){
  const button=document.createElement('button');button.className='btn secondary';button.textContent='Completar a 7 ejercicios';
  button.onclick=()=>fitExpandWorkout(wid);actions.append(button);
 }
};
alternative=function(wid,eid){fitReplaceExerciseMenu(wid,eid)};

/* Ajusta volumen del constructor por músculos: no limita una sesión de 45 minutos a 4 ejercicios. */
fitBuildMuscleExercises=function(pref,date){
 const selected=[...new Set((pref.muscles||[]).filter(g=>(FIT_MUSCLES[pref.type]||[]).some(a=>a[0]===g)))];
 if(!selected.length)return [];
 const minutes=Number(pref.minutes)||45,max=Math.max(selected.length,Math.min(10,minutes>=75?10:minutes>=60?8:minutes>=40?7:minutes>=30?5:3));
 const options=Object.fromEntries(selected.map(g=>[g,fitDetailedOptions(g,pref.place)]));
 const out=[],used=new Set();
 for(let round=0;round<12&&out.length<max;round++){
  let added=false;
  for(let i=0;i<selected.length&&out.length<max;i++){
   const group=selected[i],opts=options[group]||[];
   const preferred=opts.length?opts[(round+i+new Date(date+'T12:00:00').getDate())%opts.length]:null;
   const candidate=(preferred&&!used.has(preferred[0])?preferred:null)||opts.find(opt=>!used.has(opt[0]));
   if(!candidate)continue;
   const exercise=fitExerciseCatalogItem(group,candidate[0],pref.place,minutes<=35?2:3,10);
   if(exercise){out.push(exercise);used.add(candidate[0]);added=true}
  }
  if(!added)break;
 }
 return out;
};


/* Diversidad de movimientos y orden editable en sesiones de fuerza. */
function fitExercisePattern(ex){
 const k=String(ex.key||'').toLowerCase(),n=String(ex.name||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(/b[ií]cep|curl de b[ií]cep|curl martillo|curl predicador/.test(n)||['bcurl','dcurl','isocurl','hammercurl','preacher'].includes(k))return 'bicep-curl';
 if(/tr[ií]cep|extensi[oó]n de tr[ií]cep/.test(n)||['tpush','tdumb','rope','overhead','wall'].includes(k))return 'tricep-extension';
 if(/press de banca|press de pecho|press inclinado|press con mancuernas|flexi[oó]n/.test(n)||['benchbar','bench','machine','push','inclinemachine','inclinedb'].includes(k))return 'horizontal-press';
 if(/press de hombros|press militar/.test(n)||['shpress','dbshoulder'].includes(k))return 'shoulder-press';
 if(['pullup','weightedpullup','pull'].includes(k)||/dominadas?/.test(n))return 'vertical-pull';
 const groups=[
 ['unilateral-knee','split|lunge|zancada|sentadilla dividida'],
 ['squat','squat|chair|press|hack|smithsquat|sentadilla|prensa'],
 ['knee-extension','quadext|extension de cuadriceps'],
 ['hip-hinge','hinge|bhinge|pullthrough|peso muerto|pull-through'],
 ['knee-flexion','curl|seatedcurl|lyingcurl|singlecurl|femoral'],
 ['hip-thrust','bridge|gthrust|hipmachine|puente de gluteos|hip thrust'],
 ['hip-extension','kickback|patada de gluteo'],
 ['calf','calf|gemelos|pantorrilla'],
 ['hip-adduction','adductor|adduct|aduccion|aductores'],
 ['hip-abduction','abductor|abduct|abduccion|abductores'],
 ['horizontal-press','bench|machine|push|inclinemachine|inclinedb|flexiones|press de pecho|press inclinado'],
 ['chest-fly','fly|aperturas|pec-deck'],
 ['horizontal-row','dbrow|cable|band|chestrow|singlecable|remo'],
 ['vertical-pull','pull|pulldown|dominada|jalon'],
 ['shoulder-press','shpress|dbshoulder|press militar|press de hombros'],
 ['lateral-raise','lateral|raise|elevaciones laterales'],
 ['rear-delt','reardelt|facepull|pajaros|face pull'],
 ['bicep-curl','bcurl|dcurl|isocurl|hammercurl|preacher|biceps|curl martillo|curl predicador'],
 ['tricep-extension','tpush|tdumb|rope|overhead|triceps|extension de triceps'],
 ['core-stability','plank|dead|bird|plancha|dead bug|bird dog'],
 ['core-flexion','crunch|abdominal'],
 ['core-rotation','pallof']
 ];
 for(const [family,candidates] of groups){
  if(candidates.split('|').some(word=>k===word||n.includes(word)))return family;
 }
 return k||n;
}
function fitExerciseOrderScore(ex){
 const family=fitExercisePattern(ex);
 const priority={
 squat:10,'horizontal-press':10,'vertical-pull':13,'horizontal-row':14,'shoulder-press':15,
 'hip-hinge':18,'unilateral-knee':22,'hip-thrust':25,'knee-flexion':38,'knee-extension':42,
 'chest-fly':45,'lateral-raise':48,'rear-delt':50,'hip-extension':52,
 'bicep-curl':56,'tricep-extension':57,calf:62,'hip-adduction':64,'hip-abduction':65,
 'core-stability':75,'core-flexion':77,'core-rotation':80
 };
 return priority[family]??65;
}
function fitUniqueMovements(exercises,keepRecorded=true){
 const byPattern=new Map();
 for(const ex of exercises){
  const pattern=fitExercisePattern(ex),old=byPattern.get(pattern);
  if(!old){byPattern.set(pattern,ex);continue}
  const logged=!!(ex.actual||[]).length,previousLogged=!!(old.actual||[]).length;
  if(keepRecorded&&logged&&previousLogged){byPattern.set(pattern+'#'+ex.id,ex);continue}
  if(logged&&!previousLogged)byPattern.set(pattern,ex);
 }
 return [...byPattern.values()];
}
function fitRecommendedOrder(exercises){
 return exercises.map((e,i)=>({e,i})).sort((a,b)=>fitExerciseOrderScore(a.e)-fitExerciseOrderScore(b.e)||a.i-b.i).map(x=>x.e);
}
function fitFillDistinctExercises(w,target,allowedGroups){
 const used=new Set((w.exercises||[]).map(fitExercisePattern)),groups=allowedGroups||[];
 let rounds=0;
 while(w.exercises.length<target&&rounds++<12){
  let added=false;
  for(const group of groups){
   if(w.exercises.length>=target)break;
   const opts=fitDetailedOptions(group,w.place);
   const item=opts.find(o=>!used.has(fitExercisePattern({key:o[0],name:o[1]})));
   if(!item)continue;
   const ex=fitExerciseCatalogItem(group,item[0],w.place,2,12);
   if(ex){w.exercises.push(ex);used.add(fitExercisePattern(ex));added=true}
  }
  if(!added)break;
 }
 return w;
}
function fitTargetExerciseCount(min){return min>=75?10:min>=60?8:min>=40?7:min>=30?5:3}
fitMoreExercises=function(w){
 if(!['piernas','torso','cuerpo','fuerza','funcional'].includes(w.type))return;
 w.exercises=fitUniqueMovements(w.exercises);
 const selected=w.muscleGroups?.length?w.muscleGroups:
 w.type==='piernas'?['cuadriceps','isquios','gluteos','gemelos','abductores','aductores']:
 w.type==='torso'?['pecho','espalda','hombros','biceps','triceps','core']:
 ['cuadriceps','pecho','espalda','isquios','hombros','core','gluteos','triceps'];
 fitFillDistinctExercises(w,fitTargetExerciseCount(w.minutes),selected);
 w.exercises=fitRecommendedOrder(w.exercises);
};
fitBuildMuscleExercises=function(pref,date){
 const selected=[...new Set((pref.muscles||[]).filter(g=>(FIT_MUSCLES[pref.type]||[]).some(a=>a[0]===g)))];
 if(!selected.length)return [];
 const w={type:pref.type,minutes:pref.minutes||45,place:pref.place||p().location,muscleGroups:selected,exercises:[]};
 const rotated=[...selected]; // The muscle marked first remains the first group considered.
 fitFillDistinctExercises(w,fitTargetExerciseCount(w.minutes),rotated);
 return fitRecommendedOrder(w.exercises);
};
function fitMoveExercise(wid,eid,delta){
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w||w.completed)return;
 const from=w.exercises.findIndex(e=>e.id===eid),to=from+delta;
 if(from<0||to<0||to>=w.exercises.length)return;
 [w.exercises[from],w.exercises[to]]=[w.exercises[to],w.exercises[from]];
 if(!save()){[w.exercises[from],w.exercises[to]]=[w.exercises[to],w.exercises[from]];return}
 fitEditExerciseList(wid);
}
function fitSortExercises(wid){
 const w=own(state.plans).find(x=>x.id===wid);if(!w||w.completed)return;
 const old=w.exercises.slice();
 w.exercises=fitRecommendedOrder(w.exercises);
 if(!save()){w.exercises=old;return}
 fitEditExerciseList(wid);toast('Ejercicios ordenados de compuestos a accesorios');
}
function fitCleanDuplicateExercises(wid){
 const w=own(state.plans).find(x=>x.id===wid);if(!w||w.completed)return;
 const old=w.exercises.slice(),clean=fitUniqueMovements(old,true),count=old.length-clean.length;
 if(!count){toast('No hay movimientos repetidos');return}
 if(!confirm('¿Quitar '+count+' ejercicios repetidos sin series guardadas? Se conservarán los ejercicios que ya tengan series.'))return;
 w.exercises=fitRecommendedOrder(clean);
 if(!save()){w.exercises=old;return}
 fitEditExerciseList(wid);toast(count+' ejercicios repetidos eliminados');
}


/* Redistribución acotada del volumen al eliminar un ejercicio. */
function fitRedistributeRemovedSets(w,removed){
 if(!removed||!['piernas','torso','cuerpo','fuerza','funcional'].includes(w.type))return 0;
 // No aumentar series con registros existentes; respetar siempre ejercicios finalizados.
 const eligible=w.exercises.filter(e=>!(e.actual||[]).length&&Number(e.sets)>0&&Number(e.sets)<5);
 if(!eligible.length)return 0;
 const budget=Math.min(3,Math.max(1,Number(removed.sets)||2));
 const countByGroup={};
 for(const e of w.exercises){const group=fitMuscleGroupForExercise(e)||'otros';countByGroup[group]=(countByGroup[group]||0)+Number(e.sets||0)}
 let added=0;
 for(let i=0;i<budget;i++){
  const candidates=eligible.filter(e=>e.sets<5);
  if(!candidates.length)break;
  // Se reparte entre músculos con menos series y se evita cargar siempre el primer ejercicio.
  candidates.sort((a,b)=>{
   const ga=fitMuscleGroupForExercise(a)||'otros',gb=fitMuscleGroupForExercise(b)||'otros';
   return (countByGroup[ga]||0)-(countByGroup[gb]||0)||a.sets-b.sets||w.exercises.indexOf(a)-w.exercises.indexOf(b);
  });
  const chosen=candidates[0],group=fitMuscleGroupForExercise(chosen)||'otros';
  chosen.sets++;countByGroup[group]=(countByGroup[group]||0)+1;added++;
 }
 return added;
}
function fitChangeSets(wid,eid,delta){
 const w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid);
 if(!w||!e||w.completed)return;
 const next=Math.max((e.actual||[]).length||1,Math.min(5,Number(e.sets||3)+delta));
 if(next===e.sets)return;
 const previous=e.sets;e.sets=next;
 if(!save()){e.sets=previous;return}
 fitEditExerciseList(wid);
}


/* Equipamiento identificado en vídeo del usuario, diciembre de 2026.
   Solo se ha identificado de forma fiable la prensa de discos.
   Las demás máquinas del recorrido necesitan una imagen cercana. */
FIT_MUSCLE_CATALOG.cuadriceps.unshift(['legpressplate','Prensa de piernas inclinada de discos','gimnasio']);
FIT_MUSCLE_EXT.cuadriceps.unshift(['legpressplate','Prensa de piernas inclinada de discos','gimnasio']);
function fitMyGymInventory(){
 const known=[['legpressplate','Prensa de piernas inclinada de discos','Confirmada visualmente en tu vídeo']];
 const saved=new Set(p().gymMachines||[]);
 const html=known.map(([id,label,note])=>'<label class="inlinecheck" style="display:flex;align-items:center;margin:10px 0"><input type="checkbox" name="gymMachine" value="'+id+'" '+(saved.has(id)?'checked':'')+'><span><b>'+esc(label)+'</b><span class="muted small" style="display:block">'+esc(note)+'</span></span></label>').join('');
 modal('Mi gimnasio · Piernas','<p>Inventario reconocido a partir de tus fotos y vídeos. Marca las máquinas que quieres priorizar en tu perfil. Las demás máquinas del vídeo están pendientes de identificar con imágenes más cercanas.</p><form onsubmit="fitSaveGymInventory(event)">'+html+'<button class="btn">Guardar máquinas</button></form>');
}
function fitSaveGymInventory(ev){
 ev.preventDefault();const f=new FormData(ev.target);
 p().gymMachines=f.getAll('gymMachine').filter(k=>k==='legpressplate');
 if(save()){closeModal();render();toast('Máquinas de tu gimnasio guardadas en el perfil')}
}
const fitPreviouslyRenderedTraining=training;
training=function(){
 const original=fitPreviouslyRenderedTraining();
 return '<div class="card"><div class="between"><div><b>Mi gimnasio</b><div class="muted small">Máquinas identificadas en tus vídeos y equipamiento disponible</div></div><button class="btn secondary tiny" onclick="fitMyGymInventory()">Ver máquinas</button></div></div>'+original;
};

/* El inventario personal, si está activado, precede a opciones genéricas. */
const fitOriginalDetailedOptions=fitDetailedOptions;
fitDetailedOptions=function(group,place){
 const options=fitOriginalDetailedOptions(group,place),available=new Set(p().gymMachines||[]);
 if(!available.size)return options;
 return options.slice().sort((a,b)=>Number(available.has(b[0]))-Number(available.has(a[0])));
};


/* El peso de las dominadas lastradas es únicamente el lastre adicional. */
const fitBeforePullupWorkout=openWorkout;
openWorkout=function(wid){
 fitBeforePullupWorkout(wid);
 const session=own(state.plans).find(x=>x.id===wid);
 if(!session)return;
 const blocks=document.querySelectorAll('#modal .workoutExercise');
 blocks.forEach((block,i)=>{
  const e=session.exercises?.[i];if(!e||!['pullup','weightedpullup'].includes(e.key))return;
  const weight=document.getElementById('kg_'+e.id);
  if(!weight)return;
  const label=weight.closest('div')?.querySelector('label');
  if(label)label.textContent=e.key==='weightedpullup'?'Lastre añadido (kg)':'Lastre (kg; 0 = peso corporal)';
  if(e.key==='pullup')weight.value='0';
  if(e.key==='weightedpullup'){
   weight.placeholder='Solo los kg añadidos';
   const hint=document.createElement('p');hint.className='muted small';
   hint.textContent='Anota solo los kilos de lastre, no tu peso corporal.';
   weight.parentElement.append(hint);
  }
 });
};
