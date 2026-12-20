
/* Entrenos numerados, propuestas semanales y ejercicios personales.
   La numeración es un orden, NO un día fijo: la fecha real se guarda al entrenar. */
const FIT_SEQUENCE_TYPES={torso:'Torso',piernas:'Piernas',cuerpo:'Cuerpo completo',funcional:'Funcional',
 padel:'Pádel',bici:'Bicicleta',caminar:'Caminar',remo:'Remo',movilidad:'Movilidad',
 recuperacion:'Recuperación',correr:'Correr'};
const FIT_STRENGTH_TYPES=new Set(['torso','piernas','cuerpo','fuerza','funcional']);
function fitSequenceWeekStart(date=selectedDate){return startWeek(date)}
function fitSequenceWeekPlans(first=fitSequenceWeekStart()){
 return own(state.plans).filter(w=>w.date>=first&&w.date<=isoAdd(first,6)).sort((a,b)=>
  (Number(a.sequenceNumber)||9)-(Number(b.sequenceNumber)||9)||a.date.localeCompare(b.date));
}
function fitNumberedPlans(first=fitSequenceWeekStart()){
 const plans=fitSequenceWeekPlans(first);
 const numbered=plans.filter(w=>Number(w.sequenceNumber)>=1&&Number(w.sequenceNumber)<=7);
 return numbered.length?numbered.sort((a,b)=>a.sequenceNumber-b.sequenceNumber):plans.slice(0,7).map((w,i)=>({...w,sequenceNumber:i+1}));
}
function fitSequenceSessionType(w){
 if(FIT_SEQUENCE_TYPES[w.type])return w.type;
 return w.type==='fuerza'?'cuerpo':'movilidad';
}
function fitSequenceMuscles(w){
 const groups=new Set();
 (w.exercises||[]).forEach(e=>{
  const g=fitMuscleGroupForExercise(e);
  if(g)groups.add(g);
 });
 if(!groups.size){
  if(w.type==='torso')return ['pecho','espalda','hombros','biceps','triceps'];
  if(w.type==='piernas')return ['cuadriceps','isquios','gluteos','gemelos'];
  if(w.type==='cuerpo'||w.type==='fuerza'||w.type==='funcional')return ['pecho','espalda','cuadriceps','isquios'];
 }
 return [...groups];
}
function fitCompletedBefore(first){
 return own(state.workouts).filter(w=>w.completed&&w.date<first)
  .sort((a,b)=>b.date.localeCompare(a.date));
}
function fitRecoveryFor(type,history,first){
 const needed=type==='piernas'?['cuadriceps','isquios','gluteos']:
 type==='torso'?['pecho','espalda','hombros']:type==='cuerpo'||type==='funcional'?['cuadriceps','isquios','pecho','espalda']:[];
 if(!needed.length)return {hours:null,alert:false};
 const last=history.find(w=>fitSequenceMuscles(w).some(g=>needed.includes(g)));
 if(!last)return {hours:null,alert:false};
 const d=Math.round((new Date(first+'T12:00:00')-new Date(last.date+'T12:00:00'))/3600000);
 return {hours:d,alert:d>=0&&d<48};
}
function fitRecentSequence(first=fitSequenceWeekStart()){
 const history=fitCompletedBefore(first);
 const prevStart=isoAdd(first,-7);
 const lastWeek=history.filter(w=>w.date>=prevStart);
 const source=lastWeek.length?lastWeek.slice().sort((a,b)=>a.date.localeCompare(b.date)):history.slice(0,14).reverse();
 let types=source.map(w=>fitSequenceSessionType(w));
 if(!types.length){
  types=Array.isArray(p().sequenceTypes)?p().sequenceTypes.slice():
   (p().preferredSport==='padel'?['torso','piernas','padel','torso','piernas','movilidad','descanso']:
    ['torso','piernas','movilidad','torso','piernas','funcional','descanso']);
 }
 types=types.filter(t=>Object.hasOwn(FIT_SEQUENCE_TYPES,t)||t==='descanso').slice(0,7);
 // Maintain familiar training types and frequency, avoid an unsupported automatic load increase.
 while(types.length<7)types.push('descanso');
 // Keep the weekly training load, but spread repeated muscle groups apart when possible.
 const queue=types.slice(),arranged=[],slotsByGroup=new Map();
 const typeGroups=t=>t==='torso'?['pecho','espalda','hombros']:
  t==='piernas'?['cuadriceps','isquios','gluteos']:
  t==='cuerpo'||t==='funcional'?['pecho','espalda','cuadriceps','isquios']:[];
 for(let i=0;i<7;i++){
  const refDate=isoAdd(first,i);
  const score=t=>{
   const groups=typeGroups(t);
   if(!groups.length)return 0;
   const recent=fitRecoveryFor(t,history,refDate).alert?15:0;
   return recent+groups.reduce((penalty,g)=>{
    const earlier=slotsByGroup.get(g);
    return penalty+(earlier!==undefined&&i-earlier<2?20:0);
   },0);
  };
  let best=0,bestScore=Number.POSITIVE_INFINITY;
  queue.forEach((t,index)=>{
   const penalty=score(t)+index*.1;
   if(penalty<bestScore){bestScore=penalty;best=index;}
  });
  const selected=queue.splice(best,1)[0];
  arranged.push(selected);
  typeGroups(selected).forEach(g=>slotsByGroup.set(g,i));
 }
 types=arranged;
 const suggestions=[];
 const lastWorkoutByMuscle=new Map();
 for(let i=0;i<7;i++){
  const type=types[i],previous=source.find(w=>fitSequenceSessionType(w)===type);
  const reference=isoAdd(first,i),rest=fitRecoveryFor(type,history,reference);
  const muscles=type==='piernas'?['cuadriceps','isquios','gluteos']:
   type==='torso'?['pecho','espalda','hombros']:type==='cuerpo'||type==='funcional'?['pecho','espalda','cuadriceps','isquios']:[];
  let gap=null;
  for(const muscle of muscles){
   if(lastWorkoutByMuscle.has(muscle)){
    const since=i-lastWorkoutByMuscle.get(muscle);
    gap=gap===null?since*24:Math.min(gap,since*24);
   }
  }
  const alert=FIT_STRENGTH_TYPES.has(type)&&(rest.alert||gap!==null&&gap<48);
  const note=alert?'Recuperación corta para músculos repetidos: deja al menos unas 48 h entre sesiones intensas o cambia el orden.':
   previous?'Basado en tus actividades anteriores.':'Sin histórico suficiente: propuesta inicial editable.';
  if(type!=='descanso')muscles.forEach(g=>lastWorkoutByMuscle.set(g,i));
  suggestions.push({number:i+1,type,minutes:Math.max(10,Math.min(180,Number(previous?.minutes||p().minutes||45))),
   place:previous?.place||p().location||'gimnasio',restWarning:alert,note,example:previous||null});
 }
 return {source,history,lastWeek,suggestions};
}
function fitNumberedPlanner(){
 const first=fitSequenceWeekStart(),end=isoAdd(first,6);
 const {suggestions,lastWeek}=fitRecentSequence(first),plans=fitNumberedPlans(first);
 const byNumber=new Map(plans.map(w=>[Number(w.sequenceNumber),w]));
 const rows=suggestions.map(s=>{
  const w=byNumber.get(s.number),type=w?.type||s.type;
  return '<div class="between" style="border-top:1px solid #e4eeee;gap:10px;padding:12px 0;align-items:flex-start">'+
   '<div style="width:28px;height:28px;display:grid;place-items:center;background:#edf5f5;border-radius:50%;font-weight:750;flex-shrink:0">'+s.number+'</div>'+
   '<div style="flex:1;min-width:0"><b>Entreno '+s.number+' · '+esc(FIT_SEQUENCE_TYPES[type]||(type==='descanso'?'Descanso':type))+'</b>'+
   '<div class="muted small">'+(w?num(w.minutes)+' min · '+esc(w.place||'')+(w.completed?' · Completado':' · Planificado')+
      (w.startedAt?' · Iniciado':''):
      (type==='descanso'?'Descanso / sin sesión':s.minutes+' min sugeridos · '+esc(s.place)))+'</div>'+
   (s.restWarning?'<div class="small" style="color:#a46b1a">Aviso: recuperación corta respecto a sesiones similares.</div>':'')+
   (w?'<div class="muted small">Planificación orientativa: puedes realizarlo otro día.</div>':'')+'</div>'+
   (w?'<button class="btn secondary tiny" onclick="openWorkout(\''+w.id+'\')">Abrir</button>':
    '<button class="btn secondary tiny" onclick="fitSequenceEditSlot('+s.number+')">Elegir</button>')+
   '</div>';
 }).join('');
 const ready=plans.length;
 return '<div class="card"><div class="between"><div><b>Mis entrenos 1–7</b>'+
  '<div class="muted small">Orden libre · Semana de referencia '+dateFmt(first)+' a '+dateFmt(end)+'</div></div></div>'+
  '<p class="muted small">Los números indican el orden de las sesiones, no días obligatorios. Al terminar, se registra la fecha real. Las recomendaciones utilizan tus entrenos anteriores y señalan descansos cortos.</p>'+
  '<div class="actions"><button class="btn" onclick="fitSequencePreview()">Sugerir mi siguiente semana</button>'+
  '<button class="btn secondary" onclick="fitSequenceEditSlot(1)">Editar entrenos 1–7</button></div>'+
  (lastWeek.length?'<p class="muted small">Referencia: '+lastWeek.length+' actividades registradas la semana anterior.</p>':
   '<p class="muted small">Sin registros de la semana anterior: se usa tu histórico disponible o una distribución inicial.</p>')+
  rows+'<div class="muted small">'+ready+' sesiones disponibles. El calendario antiguo queda debajo como referencia.</div></div>';
}
const fitSequenceOldTraining=training;
training=function(){
 const old=fitSequenceOldTraining();
 return fitNumberedPlanner()+'<details style="margin-top:8px"><summary class="muted small" style="cursor:pointer;padding:9px">Calendario y herramientas anteriores</summary>'+old+'</details>';
};
function fitSequencePreview(){
 const first=isoAdd(fitSequenceWeekStart(),7),{suggestions,lastWeek}=fitRecentSequence(first);
 const rows=suggestions.map(s=>'<div class="between" style="padding:10px 0;border-top:1px solid #e5eeee"><div><b>Entreno '+s.number+'</b>'+
  '<div class="muted small">'+esc(FIT_SEQUENCE_TYPES[s.type]||'Descanso')+' · '+(s.type==='descanso'?'Sin sesión':s.minutes+' min')+'</div>'+
  (s.restWarning?'<div class="small" style="color:#a46b1a">Revisa la recuperación y el orden.</div>':'')+
  '</div><button class="btn secondary tiny" onclick="fitSequenceEditSlot('+s.number+',\''+first+'\')">Editar</button></div>').join('');
 modal('Propuesta para la siguiente semana',
  '<p class="muted small">Entrenos 1 a 7 · desde '+dateFmt(first)+'. Basado en '+lastWeek.length+
  ' actividades de la semana anterior. Se reutilizan ejercicios, series, repeticiones y descansos anteriores cuando existen. No se repiten días fijos ni se incrementa automáticamente la carga.</p>'+
  rows+'<div class="actions"><button class="btn" onclick="fitSequenceApply(\''+first+'\')">Crear sesiones que faltan</button>'+
  '<button class="btn secondary" onclick="closeModal()">Cancelar</button></div>'+
  '<p class="muted small">Respeta los registros y planes ya iniciados. Las molestias y restricciones del perfil tienen prioridad.</p>');
}

function fitReusePreviousExercises(previous,type,place){
 if(!previous||!FIT_STRENGTH_TYPES.has(type))return null;
 const old=(previous.exercises||[]).filter(e=>e&&e.name).slice(0,12);
 if(!old.length)return null;
 return old.map(e=>({
  ...e,id:uid(),actual:[],
  sets:Math.max(1,Math.min(8,Number(e.sets)||3)),
  reps:Math.max(1,Math.min(100,Number(e.reps)||10)),
  rest:Math.max(15,Math.min(360,Number(e.rest)||75))
 }));
}
function fitSequenceApply(first=fitSequenceWeekStart()){
 if(!fitValidISODate(first))return;
 if(Fit.restricted(p()))return toast('No se generará una sesión automática mientras haya restricciones físicas sin revisar.');
 const suggestions=fitRecentSequence(first).suggestions;
 const old=state.plans.slice(),existing=fitSequenceWeekPlans(first);
 const reserved=new Set(existing.map((w,i)=>Number(w.sequenceNumber)||i+1).filter(x=>x>=1&&x<=7));
 let count=0;
 for(const s of suggestions){
  if(s.type==='descanso'||reserved.has(s.number))continue;
  const date=isoAdd(first,s.number-1); // Internal reference, not a required workout date.
  const w=planSession(date,s.type,s.minutes,s.place);
  if(!w||w.type==='revision')continue;
  const repeated=fitReusePreviousExercises(s.example,s.type,s.place);
  if(repeated)w.exercises=repeated;
  w.sequenceNumber=s.number;w.sequenceWeek=first;w.sequenceSuggested=true;
  w.sequenceNote=s.note;w.automatic=true;
  if(s.restWarning)w.sequenceRecoveryWarning=true;
  state.plans.push(w);count++;
 }
 if(!save()){state.plans=old;return}
 selectedDate=first;closeModal();render();toast(count+' entrenos numerados creados. Se conservan las sesiones anteriores.');
}
function fitSequenceEditSlot(slot,first=fitSequenceWeekStart()){
 if(!(slot>=1&&slot<=7)||!fitValidISODate(first))return;
 const s=fitRecentSequence(first).suggestions[slot-1],items=Object.entries(FIT_SEQUENCE_TYPES)
  .map(([k,v])=>'<option value="'+k+'"'+(s.type===k?' selected':'')+'>'+esc(v)+'</option>').join('');
 modal('Entreno '+slot+' · orden libre',
 '<p class="muted small">El número no obliga a entrenar en una fecha. Se propone una fecha de referencia que podrás corregir después si lo realizas otro día.</p>'+
 '<form onsubmit="fitSequenceSaveSlot(event,'+slot+',\''+first+'\')">'+
 '<label>Actividad<select name="type"><option value="descanso"'+(s.type==='descanso'?' selected':'')+'>Descanso</option>'+items+'</select></label>'+
 '<label>Duración prevista (min)<input type="number" name="minutes" min="10" max="240" value="'+s.minutes+'"></label>'+
 '<label>Instalaciones<select name="place">'+['gimnasio','casa','exterior','viaje'].map(v=>
 '<option value="'+v+'"'+(s.place===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
 '<label>Ejercicios que quieres incluir (opcional, uno por línea)<textarea name="exercises" rows="3" placeholder="Press de banca 3x10&#10;Dominadas 3x8"></textarea></label>'+
 '<button class="btn" type="submit">Guardar Entreno '+slot+'</button></form>');
}
function fitSequenceSaveSlot(ev,slot,first){
 ev.preventDefault();const f=new FormData(ev.target),type=f.get('type'),
 minutes=Number(f.get('minutes')),place=f.get('place');
 if(!fitValidISODate(first)||!Number.isInteger(slot)||slot<1||slot>7||!((type==='descanso')||Object.hasOwn(FIT_SEQUENCE_TYPES,type))||!(minutes>=10&&minutes<=240))return toast('Revisa los datos.');
 const plans=fitSequenceWeekPlans(first);let existing=plans.find(w=>w.sequenceNumber===slot);
 if(!existing&&plans.length&&plans.every(w=>!w.sequenceNumber))existing=plans[slot-1];
 if(existing&&(existing.completed||existing.startedAt||(existing.exercises||[]).some(e=>(e.actual||[]).length)))
  return toast('Esta sesión está iniciada o tiene registros: se conservará. Usa otra sesión.');
 const old=state.plans.slice();
 if(existing)state.plans=state.plans.filter(w=>w.id!==existing.id);
 if(type!=='descanso'){
  const date=isoAdd(first,slot-1),w=planSession(date,type,minutes,place);
  if(Fit.restricted(p())){state.plans=old;return toast('Revisa las restricciones del perfil antes de crear sesiones.')}
  const repeated=fitReusePreviousExercises(fitRecentSequence(first).suggestions[slot-1].example,type,place);
  if(repeated)w.exercises=repeated;
  w.sequenceNumber=slot;w.sequenceWeek=first;w.automatic=false;
  const desired=fitParseCustomExercises(f.get('exercises')||'');
  if(desired.length)w.exercises=desired.map(e=>({...e,muscleGroup:fitMuscleGroupForExercise(e)}));
  state.plans.push(w);
 }
 if(!save()){state.plans=old;return}
 selectedDate=first;closeModal();render();toast('Entreno '+slot+' actualizado sin cambiar los registros existentes.');
}
/* Ejercicios aportados por el usuario: disponibles desde el selector y en el historial. */
const fitPersonalOldOptions=fitDetailedOptions;
fitDetailedOptions=function(group,place){
 const normal=fitPersonalOldOptions(group,place),custom=(p().fitPersonalExercises||[])
 .filter(e=>e.group===group&&fitMuscleCatalogAllowed(e.requirement||'',place))
 .map(e=>[e.id,e.name,e.requirement||'']);
 return [...new Map([...custom,...normal].map(row=>[row[0],row])).values()];
};
function fitPersonalExerciseForm(wid){
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w||w.completed)return;
 const groups=Object.entries(FIT_MUSCLES).flatMap(([,a])=>a)
  .map(([id,name])=>'<option value="'+id+'">'+esc(name)+'</option>').join('');
 modal('Proponer un ejercicio nuevo',
 '<p class="muted small">No hace falta que esté en nuestro catálogo. Lo guardaré en tu perfil para que puedas seleccionarlo en entrenamientos futuros y registrar sus pesos y repeticiones.</p>'+
 '<form onsubmit="fitSavePersonalExercise(event,\''+wid+'\')">'+
 '<label>Nombre del ejercicio<input name="name" maxlength="90" placeholder="Ej.: remo en máquina de palancas" required></label>'+
 '<label>Músculo principal<select name="group">'+groups+'</select></label>'+
 '<label>Material<select name="requirement"><option value="">Cualquier lugar</option><option value="gimnasio">Gimnasio</option>'+
 '<option value="mancuernas">Mancuernas</option><option value="barra">Barra</option><option value="gomas">Gomas</option></select></label>'+
 '<label>Series<input type="number" name="sets" min="1" max="8" value="3"></label>'+
 '<label>Repeticiones<input type="number" name="reps" min="1" max="100" value="10"></label>'+
 '<button class="btn" type="submit">Guardar y añadir a este entreno</button>'+
 '<button class="btn secondary" type="button" onclick="fitEditExerciseList(\''+wid+'\')">Volver</button></form>');
}
function fitSavePersonalExercise(ev,wid){
 ev.preventDefault();const w=own(state.plans).find(x=>x.id===wid);if(!w||w.completed)return;
 const f=new FormData(ev.target),name=String(f.get('name')||'').trim().slice(0,90),
 group=String(f.get('group')||''),requirement=String(f.get('requirement')||'');
 if(name.length<3||!/^[\p{L}\d().,/ +\-ºªáéíóúüñ]+$/iu.test(name))return toast('Escribe un nombre válido para el ejercicio.');
 if(!Object.values(FIT_MUSCLES).flat().some(row=>row[0]===group))return toast('Selecciona el músculo.');
 if(w.exercises.length>=16)return toast('Máximo de 16 ejercicios por sesión.');
 if((p().fitPersonalExercises||[]).length>=150)return toast('Máximo de 150 ejercicios personalizados.');
 const id='custom_'+uid(),personal={id,name,group,requirement},
 ex={id:uid(),key:id,name,sets:Math.max(1,Math.min(8,Number(f.get('sets'))||3)),
 reps:Math.max(1,Math.min(100,Number(f.get('reps'))||10)),rest:75,
 muscleGroup:group,actual:[],how:'Ajusta la carga a tu experiencia y técnica.'};
 const previous=p().fitPersonalExercises||[];
 p().fitPersonalExercises=[...previous,personal];w.exercises.push(ex);
 if(!save()){p().fitPersonalExercises=previous;w.exercises.pop();return}
 fitEditExerciseList(wid);toast('Ejercicio personalizado añadido y disponible en tu perfil.');
}
/* Historial detallado por ejercicio: todas las sesiones registradas del perfil. */
function fitExerciseHistoryMatches(e,h){
 const a=String(e.key||''),b=String(h.key||'');
 return a&&b?a===b:String(e.name||'').trim().toLowerCase()===String(h.name||'').trim().toLowerCase();
}
function fitExerciseHistory(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid);
 if(!e)return;
 const rows=own(state.workouts).filter(t=>t.completed)
  .flatMap(t=>(t.exercises||[]).filter(h=>fitExerciseHistoryMatches(e,h))
   .map(h=>({date:t.date,session:t.title||t.type,sets:h.actual||[],minutes:t.minutes})))
  .filter(x=>x.sets.length).sort((a,b)=>b.date.localeCompare(a.date));
 const data=rows.length?rows.slice(0,40).map(x=>
  '<div style="padding:10px 0;border-top:1px solid #e5eeee"><b>'+dateFmt(x.date)+'</b>'+
  '<div class="muted small">'+esc(x.session)+'</div>'+
  '<div class="small">'+x.sets.map((set,i)=>'Serie '+(i+1)+': '+num(set.kg)+' kg × '+num(set.reps)+' rep'+
   (set.rpe?' · RPE '+num(set.rpe):'')).join(' · ')+'</div></div>').join(''):
  '<p class="muted small">Todavía no hay series guardadas de este ejercicio.</p>';
 modal('Historial · '+esc(e.name),
 '<p class="muted small">'+rows.length+' sesiones registradas con series. Ordenadas por fecha real de realización.</p>'+
 data+'<button class="btn secondary" onclick="openWorkout(\''+wid+'\')">Volver al entrenamiento</button>');
}
const fitSequenceOldEdit=fitEditExerciseList;
fitEditExerciseList=function(wid){
 fitSequenceOldEdit(wid);
 const w=own(state.plans).find(x=>x.id===wid),sheet=document.querySelector('#modal .sheet');
 if(!w||!sheet)return;
 const panel=document.createElement('div');panel.className='card';
 panel.innerHTML='<b>Mis ejercicios</b><p class="muted small">Puedes proponer ejercicios que no aparecen en la lista.</p>'+
 '<button type="button" class="btn secondary" onclick="fitPersonalExerciseForm(\''+wid+'\')">+ Proponer ejercicio nuevo</button>';
 sheet.appendChild(panel);
};
const fitSequenceOldOpen=openWorkout;
openWorkout=function(wid){
 fitSequenceOldOpen(wid);
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w)return;
 document.querySelectorAll('#modal .workoutExercise').forEach((el,i)=>{
  const e=w.exercises[i];if(!e)return;
  const button=document.createElement('button');button.type='button';button.className='btn secondary tiny';
  button.textContent='Ver historial de pesos y repeticiones';
  button.onclick=()=>fitExerciseHistory(wid,e.id);
  const actions=el.querySelector('.actions');
  (actions||el).appendChild(button);
 });
};
