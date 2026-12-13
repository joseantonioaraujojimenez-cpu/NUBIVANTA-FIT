
/* Grupos musculares, seguimiento semanal y referencias de cargas. Todo local por perfil. */
const FIT_MUSCLES={
 torso:[['pecho','Pecho'],['espalda','Espalda'],['hombros','Hombros'],['biceps','Bíceps'],['triceps','Tríceps'],['core','Abdominales / core']],
 piernas:[['cuadriceps','Cuádriceps'],['isquios','Isquiotibiales'],['gluteos','Glúteos'],['gemelos','Gemelos'],['aductores','Aductores'],['abductores','Abductores']]
};
const FIT_MUSCLE_CATALOG={
 pecho:[['benchbar','Press de banca con barra','barra'],['machine','Press de pecho en máquina','gimnasio'],['bench','Press con mancuernas','mancuernas'],['push','Flexiones inclinadas','']],
 espalda:[['pullup','Dominadas libres','dominadas'],['weightedpullup','Dominadas con lastre','dominadas'],['cable','Remo sentado en polea','gimnasio'],['dbrow','Remo con mancuerna a una mano','mancuernas'],['band','Remo con goma','gomas']],
 hombros:[['shpress','Press de hombros en máquina','gimnasio'],['lateral','Elevaciones laterales con mancuernas','mancuernas'],['raise','Elevaciones laterales sin carga','']],
 biceps:[['bcurl','Curl de bíceps en polea','gimnasio'],['dcurl','Curl de bíceps con mancuernas','mancuernas'],['isocurl','Curl isométrico de bíceps','']],
 triceps:[['tpush','Extensión de tríceps en polea','gimnasio'],['tdumb','Extensión de tríceps con mancuerna','mancuernas'],['wall','Flexión estrecha en pared','']],
 core:[['dead','Dead bug',''],['plank','Plancha frontal','']],
 cuadriceps:[['press','Prensa de piernas','gimnasio'],['squat','Sentadilla goblet','mancuernas'],['chair','Sentadilla a silla','']],
 isquios:[['curl','Curl femoral en máquina','gimnasio'],['bhinge','Peso muerto rumano con barra','barra'],['hinge','Peso muerto rumano','mancuernas'],['bridge','Puente de glúteos','']],
 gluteos:[['gthrust','Hip thrust en máquina','gimnasio'],['bridge','Puente de glúteos',''],['hinge','Peso muerto rumano','mancuernas']],
 gemelos:[['calf','Elevación de gemelos','']],
 aductores:[['adductor','Aductores en máquina','gimnasio'],['adduct','Aducción isométrica con cojín','']],
 abductores:[['abductor','Abductores en máquina','gimnasio'],['abduct','Abducción de cadera de lado','']]
};
const FIT_EXTRA_DETAILS={
 shpress:'Ajusta el asiento y empuja en un arco cómodo, sin forzar cuello ni columna.',
 lateral:'Eleva las mancuernas hasta una altura cómoda, sin balancear el cuerpo.',
 raise:'Eleva los brazos lateralmente con control, sin impulso.',
 bcurl:'Mantén codos estables y evita balancear el tronco.',
 dcurl:'Flexiona los codos sin adelantar los hombros y controla la bajada.',
 isocurl:'Contrae bíceps contra una resistencia suave sin mover el codo.',
 tpush:'Mantén codos cerca del cuerpo y extiende sin bloquear agresivamente.',
 tdumb:'Extiende el codo con carga ligera y movimiento controlado.',
 wall:'Flexión estrecha con manos apoyadas en pared, sin dolor.',
 gthrust:'Empuja con los pies y eleva cadera sin hiperextender la espalda.',
 adductor:'Regula amplitud y aproxima las piernas sin impulso.',
 adduct:'Aprieta un cojín entre las rodillas de forma progresiva.',
 abductor:'Abre piernas con control y mantén la pelvis estable.',
 abduct:'Levanta la pierna lateralmente sin rotar la pelvis.'
};
function fitMuscleGroupForExercise(e){
 if(!e)return null;
 if(e.muscleGroup)return e.muscleGroup;
 if(e.key==='bridge')return 'gluteos';
 if(['hinge','bhinge','curl'].includes(e.key))return 'isquios';
 const n=String(e.name||'').toLocaleLowerCase('es'),key=e.key;
 for(const [group,choices] of Object.entries(FIT_MUSCLE_CATALOG)){
  if(choices.some(item=>item[0]===key||item[1].toLowerCase()===n))return group;
 }
 if(/prensa|sentadilla|extensi[oó]n de cu[aá]driceps/.test(n))return 'cuadriceps';
 if(/femoral|isquio/.test(n))return 'isquios';
 if(/gl[uú]teo|hip thrust|puente/.test(n))return 'gluteos';
 if(/gemelo|pantorrilla/.test(n))return 'gemelos';
 if(/aductor/.test(n))return 'aductores';
 if(/abductor/.test(n))return 'abductores';
 if(/b[ií]cep|curl de brazo/.test(n))return 'biceps';
 if(/tr[ií]cep/.test(n))return 'triceps';
 if(/hombro|lateral/.test(n))return 'hombros';
 if(/pecho|press de banca|flexi[oó]n/.test(n))return 'pecho';
 if(/remo|dominada|espalda|jal[oó]n/.test(n))return 'espalda';
 if(/plancha|dead bug|abdominal/.test(n))return 'core';
 return null;
}
function fitMuscleCatalogAllowed(requirement,place){
 const eq=String(p().equipment||'').toLowerCase();
 if(!requirement)return true;
 if(requirement==='gimnasio')return place==='gimnasio';
 if(place==='gimnasio')return true;
 if(requirement==='mancuernas')return /mancuerna|pesa|kettlebell/.test(eq);
 if(requirement==='barra')return /barra|discos/.test(eq);
 if(requirement==='dominadas')return place==='gimnasio'||/dominada|barra de tracci[oó]n|pull.?up/.test(eq);
 if(requirement==='gomas')return /goma|banda/.test(eq);
 return false;
}
function fitMuscleExerciseFor(group,place,variant=0,compact=false){
 const choices=(FIT_MUSCLE_CATALOG[group]||[]).filter(r=>fitMuscleCatalogAllowed(r[2],place));
 if(!choices.length)return null;
 const [key,name]=choices[variant%choices.length];let e;
 try{e=Fit.exercise({...p(),location:place},key)}catch(_){}
 if(!e)e={key,name,how:FIT_EXTRA_DETAILS[key]||'Realiza cada repetición de forma controlada, sin dolor.',unit:'reps',sets:3,reps:10,rest:75,actual:[]};
 e={...e,id:uid(),key,name:e.name||name,muscleGroup:group,actual:[],sets:compact?2:3};
 if(FIT_EXTRA_DETAILS[key])e.how=FIT_EXTRA_DETAILS[key];
 return e;
}
function fitBuildMuscleExercises(pref,date){
 const selected=(pref.muscles||[]).filter(g=>(FIT_MUSCLES[pref.type]||[]).some(a=>a[0]===g));
 if(!selected.length)return [];
 const budget=Number(pref.minutes)||45,max=Math.max(selected.length,Math.min(9,budget>=60?8:budget>=40?7:budget>=30?5:3));
 let exercises=selected.map((g,i)=>fitMuscleExerciseFor(g,pref.place,Math.abs((new Date(date+'T12:00:00').getDate()+i)%3),budget<40));
 let i=0;
 while(exercises.filter(Boolean).length<max&&i<selected.length){
  const g=selected[i++],extra=fitMuscleExerciseFor(g,pref.place,Math.floor(i/selected.length)+1,budget<40);
  if(extra&&!exercises.some(e=>e&&e.key===extra.key))exercises.push(extra);
 }
 return exercises.filter(Boolean).slice(0,9);
}
function fitWeeklyMuscleStatus(){
 const dates=fitKeyDates(),start=dates[0],end=dates[6],done=new Set(),inProgress=new Set(),planned=new Set();
 own(state.workouts).filter(w=>w.completed&&w.date>=start&&w.date<=end).forEach(w=>(w.exercises||[]).forEach(e=>{
  if((e.actual||[]).length){let g=fitMuscleGroupForExercise(e);if(g)done.add(g)}
 }));
 own(state.plans).filter(w=>w.date>=start&&w.date<=end).forEach(w=>(w.exercises||[]).forEach(e=>{
  let g=fitMuscleGroupForExercise(e);if(!g)return;
  if((e.actual||[]).length)inProgress.add(g);else planned.add(g);
 }));
 return {done,inProgress,planned};
}
function fitMuscleDashboard(){
 const status=fitWeeklyMuscleStatus(),section=Object.entries(FIT_MUSCLES).map(([type,groups])=>
 '<div class="card"><b>'+(type==='torso'?'Torso':'Piernas')+'</b><div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:8px">'+groups.map(([id,label])=>{
 const flag=status.done.has(id)?'✓ Hecho':status.inProgress.has(id)?'En curso':status.planned.has(id)?'Previsto':'Pendiente';
 const bg=status.done.has(id)?'#d5f4e3':status.inProgress.has(id)?'#e0f0fb':'#eef2f4';
 return '<span class="tag" style="background:'+bg+'">'+esc(label)+' · '+flag+'</span>';
 }).join('')+'</div></div>').join('');
 return '<div class="sectionTitle">Grupos musculares de la semana</div><div class="muted small">Se marcan como hechos cuando hay series registradas y el entrenamiento se ha finalizado.</div>'+section;
}
function fitHistoryForExercise(ex,atDate){
 const key=String(ex.key||''),name=String(ex.name||'').toLowerCase();
 const found=own(state.workouts).filter(w=>w.date<=atDate&&w.completed).sort((a,b)=>b.date.localeCompare(a.date));
 for(const workout of found){
  const match=(workout.exercises||[]).find(e=>(key&&e.key===key)||String(e.name||'').toLowerCase()===name);
  if(match&&(match.actual||[]).length)return {date:workout.date,exercise:match,workout};
 }
 return null;
}
function fitWeightSuggestion(ex,history){
 if(!history)return null;
 const sets=(history.exercise.actual||[]).filter(z=>Number.isFinite(Number(z.kg))&&Number(z.kg)>0&&Number(z.reps)>0);
 if(!sets.length)return null;
 const last=sets[sets.length-1],weights=sets.map(s=>Number(s.kg)),kg=weights[weights.length-1],rpe=Number(last.rpe)||0;
 const diff=Math.max(0,Math.round((new Date().getTime()-new Date(history.date+'T12:00:00').getTime())/86400000));
 let target=kg,reason='Repetir la última carga para comprobar técnica y sensaciones.';
 const knee=/operad|menisc|lca|rodilla|edema/i.test(String(p().restrictions||''))&&['cuadriceps','isquios','gluteos'].includes(fitMuscleGroupForExercise(ex));
 const symptoms=/dolor|hinchaz[oó]n|inestabilidad|bloqueo/i.test(String(p().currentSymptoms||''));
 if(diff>21){target=kg*.9;reason='Han pasado más de tres semanas: empieza algo más suave.'}
 else if(rpe>=9){target=kg*.95;reason='La última sesión fue muy exigente: reduce un poco la carga.'}
 else if(rpe&&rpe<=7&&!knee&&!symptoms&&Number(last.reps)>=Number(ex.reps)){target=kg*1.025;reason='La última serie fue controlada: puedes probar una subida pequeña si mantienes la técnica.'}
 else if(knee||symptoms)reason='Por los antecedentes o molestias, no se propone aumentar la carga sin revisar cómo responde la articulación.';
 const rounded=Math.round(target*2)/2;
 return {kg:rounded,reason,date:history.date,reference:kg};
}
function fitPriorExerciseBlock(w,e){
 const history=fitHistoryForExercise(e,w.date),suggest=fitWeightSuggestion(e,history),group=fitMuscleGroupForExercise(e);
 if(!history)return '<div class="muted small">Sin series anteriores de este ejercicio.</div>';
 const sets=history.exercise.actual.slice(-6).map((z,i)=>'#'+(i+1)+' '+z.kg+' kg × '+z.reps+(z.rpe?' · RPE '+z.rpe:'')).join(' · ');
 return '<div class="info" style="margin-top:7px"><b>'+(group?esc(group)+' · ':'')+'Última sesión '+esc(history.date)+'</b><div class="small">'+esc(sets)+'</div>'+
 (suggest?'<div class="small"><b>Peso orientativo: '+suggest.kg+' kg</b> (antes '+suggest.reference+' kg). '+esc(suggest.reason)+'</div><button class="btn secondary tiny" onclick="fitUseSuggestedWeight(\''+e.id+'\','+suggest.kg+')">Usar '+suggest.kg+' kg</button>':'')+'</div>';
}
function fitUseSuggestedWeight(eid,kg){
 const input=document.getElementById('kg_'+eid);
 if(input){input.value=kg;input.focus();}
}
const fitMuscleOldWorkout=openWorkout;
openWorkout=function(id){
 fitMuscleOldWorkout(id);
 const w=own(state.plans).find(z=>z.id===id);
 if(!w||w.type==='revision')return;
 const blocks=document.querySelectorAll('#modal .workoutExercise');
 blocks.forEach((block,i)=>{
  const e=w.exercises[i],reference=document.createElement('div');
  if(!e)return;reference.innerHTML=fitPriorExerciseBlock(w,e);block.appendChild(reference);
 });
};
const fitMuscleOldTraining=training;
training=function(){return fitMuscleDashboard()+fitMuscleOldTraining()};

function fitMusclePickerHtml(day,type,selected){
 const visible=['torso','piernas'].includes(type),chosen=Array.isArray(selected)?selected:[];
 const parts=Object.entries(FIT_MUSCLES).flatMap(([kind,groups])=>groups.map(([id,label])=>{
  const checked=chosen.includes(id)?'checked':'';
  return '<label class="inlinecheck" data-fit-muscle-kind="'+kind+'" style="font-weight:500;'+(kind===type?'':'display:none;')+'"><input type="checkbox" name="muscle_'+day+'" value="'+id+'" '+checked+'> '+esc(label)+'</label>';
 })).join('');
 return '<div id="fitMuscle_'+day+'" class="fit-muscle-picker" style="margin-top:8px;'+(visible?'':'display:none;')+'"><label>Músculo principal</label><select name="primary_'+day+'" onchange="fitSelectPrimaryMuscle('+day+')">'+Object.entries(FIT_MUSCLES).flatMap(([kind,groups])=>groups.map(([id,label])=>'<option data-kind="'+kind+'" value="'+id+'" '+(chosen[0]===id?'selected':'')+'>'+esc(label)+'</option>')).join('')+'</select><label>Grupos musculares que quieres trabajar</label><div class="taggrid" onchange="fitRefreshMuscleAdvice('+day+')">'+parts+'</div><div class="fit-muscle-advice" id="fitMuscleAdvice_'+day+'"><div class="muted small">Elige un grupo para ver combinaciones recomendadas.</div></div></div>';
}
function fitToggleMusclePicker(day){
 const type=document.querySelector('[name="type_'+day+'"]').value,panel=document.getElementById('fitMuscle_'+day);
 if(!panel)return;
 const active=type==='torso'||type==='piernas';panel.style.display=active?'':'none';
 panel.querySelectorAll('[data-fit-muscle-kind]').forEach(label=>{
  label.style.display=label.dataset.fitMuscleKind===type?'inline-flex':'none';
 });
 const prime=document.querySelector('[name="primary_'+day+'"]');
 if(prime){[...prime.options].forEach(o=>{o.hidden=o.dataset.kind!==type});const first=[...prime.options].find(o=>o.dataset.kind===type);if(first&&prime.selectedOptions[0]?.dataset.kind!==type)prime.value=first.value}
 fitRefreshMuscleAdvice(day);
}

/* Orientación local de combinaciones. No se asigna carga automáticamente. */
const FIT_MUSCLE_COMBOS={
 cuadriceps:[['gluteos','isquios'],'Combina el trabajo de extensión de rodilla con cadena posterior para una sesión de pierna equilibrada.'],
 isquios:[['gluteos','gemelos'],'Complementa la flexión de rodilla con el trabajo de extensión de cadera.'],
 gluteos:[['isquios','abductores'],'Combina extensión de cadera y estabilidad lateral.'],
 gemelos:[['cuadriceps','isquios'],'Si tienes tiempo, añade músculos grandes de pierna antes del trabajo de gemelos.'],
 aductores:[['gluteos','abductores'],'Combina trabajo de cadera interno y lateral con glúteos.'],
 abductores:[['gluteos','aductores'],'Prioriza glúteos y control lateral de cadera; añade aductores si queda tiempo.'],
 pecho:[['triceps','hombros'],'Los ejercicios de empuje ya implican tríceps y deltoides anterior: encajan bien en la misma sesión.'],
 espalda:[['biceps','core'],'Los tirones también implican bíceps; añade control del tronco como complemento.'],
 hombros:[['pecho','triceps'],'Una sesión de empuje combina hombros, pecho y tríceps.'],
 biceps:[['espalda','core'],'Empareja bíceps con espalda: comparten trabajo en los movimientos de tracción.'],
 triceps:[['pecho','hombros'],'Empareja tríceps con pecho u hombros: comparten trabajo en los movimientos de empuje.'],
 core:[['espalda','pecho'],'El trabajo del tronco puede complementar una sesión de torso sin ocupar todo el entrenamiento.']
};
function fitMuscleLabel(key){
 for(const groups of Object.values(FIT_MUSCLES)){const pair=groups.find(g=>g[0]===key);if(pair)return pair[1]}
 return key;
}
function fitMuscleRecommendations(primary,type,minutes,day){
 const entry=FIT_MUSCLE_COMBOS[primary];if(!entry)return null;
 const allowed=(FIT_MUSCLES[type]||[]).map(x=>x[0]);
 const completed=fitWeeklyMuscleStatus().done,advice=[];
 const maxExtra=Math.max(0,Math.min(2,Math.floor((Number(minutes)||45)/15)-1));
 const otherDays=(p().customTrainingWeek||{});
 const otherMuscles=new Set(Object.entries(otherDays).filter(([d])=>Number(d)!==Number(day)).flatMap(([,v])=>v.muscles||[]));
 const sorted=entry[0].filter(g=>allowed.includes(g)).sort((a,b)=>{
   const penalty=g=>(completed.has(g)?3:0)+(otherMuscles.has(g)?1:0);
   return penalty(a)-penalty(b);
 });
 const pick=sorted.slice(0,maxExtra);
 if(completed.has(primary))advice.push(fitMuscleLabel(primary)+' ya figura como trabajado esta semana.');
 if(pick.some(g=>completed.has(g)))advice.push('Alguno de los grupos complementarios ya se ha trabajado esta semana; puedes reducir volumen.');
 const restrictions=String(p().restrictions||'').toLowerCase();
 if(type==='piernas'&&/rodilla|menisc|lca|edema|dolor|lesi[oó]n/.test(restrictions))advice.push('Por las limitaciones anotadas en tu perfil, comprueba molestias y tolerancia antes de cargar pierna; evita progresar ante dolor o inflamación.');
 if(maxExtra===0)advice.push('Con esta duración, prioriza el músculo principal.');
 return {primary,groups:[primary,...pick],reason:entry[1],notes:advice};
}
function fitCurrentPrimary(day){
 const type=document.querySelector('[name="type_'+day+'"]')?.value;
 const panel=document.getElementById('fitMuscle_'+day);
 const selected=[...(panel?.querySelectorAll('input[type="checkbox"]:checked')||[])].filter(x=>(FIT_MUSCLES[type]||[]).some(a=>a[0]===x.value)).map(x=>x.value);
 const primaryInput=document.querySelector('[name="primary_'+day+'"]');
 const chosen=primaryInput?.value;
 const primary=selected.includes(chosen)?chosen:selected[0];
 return {type,selected:primary?[primary,...selected.filter(x=>x!==primary)]:[]};
}
function fitRefreshMuscleAdvice(day){
 const {type,selected}=fitCurrentPrimary(day),panel=document.getElementById('fitMuscleAdvice_'+day);
 if(!panel||!['torso','piernas'].includes(type))return;
 if(!selected.length){panel.innerHTML='<div class="muted small">Marca primero el músculo principal para obtener una combinación.</div>';return}
 const primary=selected[0],minutes=Number(document.querySelector('[name="minutes_'+day+'"]')?.value)||45;
 const recommendation=fitMuscleRecommendations(primary,type,minutes,day);
 if(!recommendation)return;
 const newGroups=recommendation.groups.map(fitMuscleLabel).join(' + ');
 panel.innerHTML='<div class="info" style="margin-top:9px"><b>Propuesta: '+esc(newGroups)+'</b>'+
 '<p class="small">'+esc(recommendation.reason)+'</p>'+
 recommendation.notes.map(x=>'<p class="small">'+esc(x)+'</p>').join('')+
 '<button type="button" class="btn secondary tiny" onclick="fitApplyMuscleSuggestion('+day+')">Usar esta combinación</button></div>';
}
function fitApplyMuscleSuggestion(day){
 const {type,selected}=fitCurrentPrimary(day);if(!selected.length)return;
 const minutes=Number(document.querySelector('[name="minutes_'+day+'"]')?.value)||45;
 const proposal=fitMuscleRecommendations(selected[0],type,minutes,day);if(!proposal)return;
 const panel=document.getElementById('fitMuscle_'+day);
 panel.querySelectorAll('input[type="checkbox"]').forEach(input=>{
   input.checked=proposal.groups.includes(input.value);
 });
 fitRefreshMuscleAdvice(day);
}
const fitEarlierMuscleEditor=fitOpenCustomWeek;
fitOpenCustomWeek=function(){
 fitEarlierMuscleEditor();
 FIT_CUSTOM_DAYS.forEach(([,day])=>{
  const type=document.querySelector('[name="type_'+day+'"]')?.value,sel=document.querySelector('[name="primary_'+day+'"]');
  if(sel){[...sel.options].forEach(o=>{o.hidden=o.dataset.kind!==type});const first=[...sel.options].find(o=>o.dataset.kind===type);if(first&&sel.selectedOptions[0]?.dataset.kind!==type)sel.value=first.value}
  fitRefreshMuscleAdvice(day);
 });
};

function fitSelectPrimaryMuscle(day){
 const panel=document.getElementById('fitMuscle_'+day),sel=panel?.querySelector('[name="primary_'+day+'"]');
 if(!sel)return;
 const box=[...panel.querySelectorAll('input[type="checkbox"]')].find(x=>x.value===sel.value);
 if(box)box.checked=true;
 fitRefreshMuscleAdvice(day);
}
