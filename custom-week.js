
/* Plan semanal decidido por el usuario, sin servicios externos. */
const FIT_CUSTOM_TYPES={
 descanso:'Descanso',piernas:'Fuerza · piernas',torso:'Fuerza · torso',cuerpo:'Fuerza · cuerpo completo',
 funcional:'Funcional',correr:'Correr',bici:'Bicicleta',padel:'Pádel',remo:'Remo',caminar:'Caminar',
 movilidad:'Movilidad',recuperacion:'Recuperación'
};
const FIT_CUSTOM_DAYS=[['Lunes',1],['Martes',2],['Miércoles',3],['Jueves',4],['Viernes',5],['Sábado',6],['Domingo',0]];
const fitPreviousTraining=training;
const fitPreviousGenerateWeek=generateWeek;
training=function(){
 const original=fitPreviousTraining();
 const entry='<div class="card"><div class="between"><div><b>Diseña tu propia semana</b><div class="muted small">Tú eliges qué entrenar cada día; la app prepara las sesiones.</div></div></div><div class="actions"><button class="btn" onclick="fitOpenCustomWeek()">✍️ Mi semana a medida</button><button class="btn secondary" onclick="fitGenerateCustomWeek(false)">Aplicar mi semana</button>'+(p().customTrainingWeekEnabled?'<button class="btn ghost" onclick="fitStopCustomWeek()">Dejar de repetir esta distribución</button>':'')+'</div><div class="muted small">'+(p().customTrainingWeek?'Distribución personalizada guardada en este perfil.':'Todavía no has definido tu distribución.')+'</div></div>';
 return original.replace('<div class="card">',entry+'<div class="card">');
};
function fitCustomWeekDefaults(){
 const x=p(),existing=x.customTrainingWeek||{};
 return FIT_CUSTOM_DAYS.map(([name,day])=>{
   const saved=existing[day],date=fitKeyDates().find(d=>new Date(d+'T12:00:00').getDay()===day),planned=date&&plDay(date);
   return {name,day,type:saved?saved.type:(planned?planned.type:((x.days||[]).includes(day)?(x.preferredSport||'cuerpo'):'descanso')),
     minutes:saved?saved.minutes:(planned?planned.minutes:(x.minutes||45)),
     place:saved?saved.place:(planned?planned.place:(x.location||'gimnasio')),
     focus:saved?saved.focus:'',exercises:saved?saved.exercises:'',muscles:saved&&Array.isArray(saved.muscles)?saved.muscles:[]};
 });
}
function fitOpenCustomWeek(){
 if(typeof fitSetupPrompt==='function'&&fitSetupPrompt())return;
 const rows=fitCustomWeekDefaults();
 const items=rows.map(({name,day,type,minutes,place,focus,exercises,muscles})=>{
 const options=Object.entries(FIT_CUSTOM_TYPES).map(([v,label])=>'<option value="'+v+'" '+(type===v?'selected':'')+'>'+label+'</option>').join('');
 const places=Object.entries({casa:'Casa',gimnasio:'Gimnasio',exterior:'Exterior',viaje:'Viaje'}).map(([v,label])=>'<option value="'+v+'" '+(place===v?'selected':'')+'>'+label+'</option>').join('');
 return '<div class="card" style="padding:12px;margin:9px 0"><div class="between"><b>'+name+'</b><span class="muted small">Personalizable</span></div>'+
 '<label>¿Qué quieres entrenar?</label><select name="type_'+day+'" onchange="fitToggleMusclePicker('+day+')">'+options+'</select>'+fitMusclePickerHtml(day,type,muscles)+
 '<div class="formgrid"><div><label>Minutos</label><input name="minutes_'+day+'" type="number" min="10" max="240" value="'+Number(minutes||45)+'"></div><div><label>Lugar</label><select name="place_'+day+'">'+places+'</select></div></div>'+
 '<label>Objetivo de la sesión (opcional)</label><input name="focus_'+day+'" maxlength="220" value="'+esc(focus)+'" placeholder="Ej.: cuádriceps y estabilidad, suave...">'+
 '<label>Ejercicios que quieres (opcional)</label><textarea name="exercises_'+day+'" rows="2" placeholder="Uno por línea. Ej.: Prensa 3x12">'+esc(exercises)+'</textarea></div>';
 }).join('');
 modal('Mis entrenamientos de la semana','<p class="muted">Marca qué quieres entrenar cada día. Si escribes ejercicios concretos, los respetaremos. Puedes repetir esta distribución todas las semanas o modificarla cuando quieras.</p><form onsubmit="fitSaveCustomWeek(event)">'+items+'<div class="notice">No se borrarán entrenamientos realizados ni series registradas. Ante molestias o limitaciones, la app evitará generar sesiones automáticas que puedan ser inapropiadas.</div><button class="btn" type="submit">Guardar y preparar esta semana</button></form>');
}
function fitParseCustomExercises(text){
 const lines=String(text||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,14);
 return lines.map(line=>{
  const match=line.match(/^(.*?)\s+(\d{1,2})\s*[x×]\s*(\d{1,3})(?:\s*(?:reps?|rep|repeticiones))?$/i);
  const name=(match?match[1]:line).slice(0,100);
  return {id:uid(),name,sets:match?Math.min(10,Number(match[2])):3,reps:match?Number(match[3]):10,rest:75,actual:[]};
 });
}
function fitSaveCustomWeek(event){
 event.preventDefault();
 const f=new FormData(event.target),x=p(),saved={};
 for(const [name,day] of FIT_CUSTOM_DAYS){
  const type=f.get('type_'+day),minutes=Number(f.get('minutes_'+day)),place=f.get('place_'+day);
  saved[day]={type:Object.hasOwn(FIT_CUSTOM_TYPES,type)?type:'descanso',minutes:Math.max(10,Math.min(240,minutes||45)),
    place:['casa','gimnasio','exterior','viaje'].includes(place)?place:'casa',
    focus:String(f.get('focus_'+day)||'').trim().slice(0,220),
    exercises:String(f.get('exercises_'+day)||'').trim().slice(0,1400),
    muscles:f.getAll('muscle_'+day).filter(v=>(FIT_MUSCLES[type]||[]).some(a=>a[0]===v))};
 }
 for(const [d,pref] of Object.entries(saved)){if(['torso','piernas'].includes(pref.type)&&!pref.muscles.length){toast('Selecciona al menos un grupo muscular');return}}
 x.customTrainingWeek=saved;x.customTrainingWeekEnabled=true;
 x.days=Object.entries(saved).filter(([d,v])=>v.type!=='descanso').map(([d])=>Number(d));
 if(!save())return;
 closeModal();fitGenerateCustomWeek(true);
}
function fitGenerateCustomWeek(replace=false){
 const x=p(),custom=x.customTrainingWeek;
 if(!custom){fitOpenCustomWeek();return}
 if(typeof fitSetupPrompt==='function'&&fitSetupPrompt())return;
 if(Fit.restricted(x)){toast('Antes de crear sesiones hay restricciones físicas pendientes de revisar.');return}
 const dates=fitKeyDates(),current=dates.map(d=>({date:d,pref:custom[new Date(d+'T12:00:00').getDay()]}));
 const protectedDays=current.filter(({date})=>{const w=plDay(date);return w&&!unusedPlan(w)});
 const changes=current.filter(({date,pref})=>pref&&(pref.type==='descanso'||pref.type)).filter(({date})=>!protectedDays.some(v=>v.date===date));
 const existing=changes.filter(({date})=>plDay(date));
 if(existing.length&&!replace&&!confirm('Hay '+existing.length+' sesiones planificadas. ¿Quieres sustituir solo las que no han empezado por tu nueva distribución?'))return;
 const backup=state.plans.slice();
 try{
  for(const {date,pref} of changes){
   const old=plDay(date);
   if(old)state.plans=state.plans.filter(w=>w.id!==old.id);
   if(pref.type==='descanso'||workDay(date).length)continue;
   const exerciseList=fitParseCustomExercises(pref.exercises);
   const workout=planSession(date,pref.type,pref.minutes,pref.place);
   workout.customWeek=true;workout.automatic=false;
   workout.userFocus=pref.focus;
   if(pref.focus)workout.notes=(workout.notes?workout.notes+'\n':'')+'Preferencia personal: '+pref.focus;
   if(['torso','piernas'].includes(pref.type)&&Array.isArray(pref.muscles)&&pref.muscles.length){workout.muscleGroups=pref.muscles.slice();if(!exerciseList.length)workout.exercises=fitBuildMuscleExercises(pref,date)}
   if(exerciseList.length)workout.exercises=exerciseList.map(e=>({...e,muscleGroup:fitMuscleGroupForExercise(e)}));
   if(pref.focus)workout.title+=' · '+pref.focus.slice(0,45);
   state.plans.push(workout);
  }
  if(!save()){state.plans=backup;return}
  render();toast('Tu semana personalizada está preparada');
 }catch(e){state.plans=backup;toast('No se pudo preparar la semana');}
}
generateWeek=function(){
 if(p().customTrainingWeekEnabled&&p().customTrainingWeek)return fitGenerateCustomWeek(false);
 return fitPreviousGenerateWeek();
};
function fitStopCustomWeek(){
 if(!p().customTrainingWeek)return;
 p().customTrainingWeekEnabled=false;
 if(save()){render();toast('Plan personalizado pausado. Se conservan tus sesiones.')}
}
