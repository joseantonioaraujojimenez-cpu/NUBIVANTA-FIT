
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
 const rows=(w.exercises||[]).map((e,i)=>'<div class="between" style="padding:8px 0;border-bottom:1px solid #e5eeee"><div><b>'+esc(e.name)+'</b><div class="muted small">'+e.sets+' series × '+e.reps+' · '+((e.actual||[]).length?'Con series registradas':'Sin empezar')+'</div></div><div class="actions"><button type="button" class="btn secondary tiny" onclick="fitReplaceExerciseMenu(\''+wid+'\',\''+e.id+'\')">Alternativas</button><button type="button" class="btn ghost tiny" onclick="fitRemoveExercise(\''+wid+'\',\''+e.id+'\')">Quitar</button></div></div>').join('');
 modal('Ejercicios · '+esc(w.title),'<p class="muted small">Puedes elegir más ejercicios, cambiar uno por otro del mismo grupo o eliminar los que no hayas empezado. Se conservan las series registradas.</p><div class="card">'+rows+'</div><label>Grupo muscular del nuevo ejercicio</label><select id="fitAddGroup" onchange="fitShowExerciseChoices(\''+wid+'\')">'+groupOptions+'</select><label>Ejercicio disponible</label><select id="fitAddChoice"></select><div class="formgrid"><div><label>Series</label><input id="fitAddSets" type="number" min="1" max="8" value="3"></div><div><label>Repeticiones</label><input id="fitAddReps" type="number" min="1" max="100" value="10"></div></div><div class="actions"><button type="button" class="btn" onclick="fitAddExercise(\''+wid+'\')">+ Añadir ejercicio</button><button type="button" class="btn secondary" onclick="openWorkout(\''+wid+'\')">Volver a entrenar</button></div>');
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
 if(w.exercises.some(e=>e.key===key)){toast('Ese ejercicio ya está en la sesión');return}
 w.exercises.push(ex);
 if(save()){fitEditExerciseList(wid);toast('Ejercicio añadido')}
 else w.exercises.pop();
}
function fitRemoveExercise(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),index=w?.exercises.findIndex(e=>e.id===eid);
 if(index<0||w.completed)return;
 if((w.exercises[index].actual||[]).length){toast('No puedes borrar un ejercicio con series registradas');return}
 const [old]=w.exercises.splice(index,1);
 if(save()){fitEditExerciseList(wid);toast('Ejercicio quitado')}
 else w.exercises.splice(index,0,old);
}
function fitReplaceExerciseMenu(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid);
 if(!e||w.completed)return;
 if((e.actual||[]).length){toast('Ese ejercicio tiene series guardadas y no se puede sustituir');return}
 const group=fitMuscleGroupForExercise(e);
 if(!group){toast('No se puede identificar el grupo. Usa Añadir ejercicio para escoger uno.');fitEditExerciseList(wid);return}
 const options=fitDetailedOptions(group,w.place).filter(row=>row[0]!==e.key&&!w.exercises.some(z=>z.key===row[0]));
 modal('Ejercicios equivalentes','<p>Original: <b>'+esc(e.name)+'</b></p><p class="muted small">Alternativas del mismo grupo muscular compatibles con el lugar y material seleccionado.</p>'+
 (options.length?options.map(([id,name])=>'<button class="pill" style="display:block;text-align:left;width:100%;margin:7px 0" onclick="fitSwapEquivalent(\''+wid+'\',\''+eid+'\',\''+id+'\')">'+esc(name)+'</button>').join(''):'<p class="muted">No hay otras opciones disponibles con este material.</p>')+
 '<button class="btn secondary" onclick="fitEditExerciseList(\''+wid+'\')">Volver</button>');
}
function fitSwapEquivalent(wid,eid,key){
 const w=own(state.plans).find(x=>x.id===wid),index=w?.exercises.findIndex(z=>z.id===eid);if(index<0||w.completed)return;
 const before=w.exercises[index],group=fitMuscleGroupForExercise(before);
 if((before.actual||[]).length)return;
 const ex=fitExerciseCatalogItem(group,key,w.place,before.sets,before.reps);if(!ex)return;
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
