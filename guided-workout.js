
/* Vista guiada, preservando los campos de registro originales y superseries. */
let fitGuidedWid='',fitGuidedEid='';
function fitGuidedPlan(wid){return own(state.plans).find(w=>w.id===wid)}
function fitGuidedPrevious(ex){
 return own(state.workouts).filter(w=>w.completed).sort((a,b)=>b.date.localeCompare(a.date))
 .flatMap(w=>(w.exercises||[]).filter(e=>e.key&&ex.key?e.key===ex.key:e.name===ex.name)
 .filter(e=>e.actual?.length).map(e=>({date:w.date,sets:e.actual,machineId:e.fitMachineId||null,exercise:e}))).slice(0,3);
}

function fitGuidedHistoryPhoto(ex,record){
 // Only show a historical machine photo when the session identifies its machine.
 const list=p().fitExerciseMachines?.[typeof fitExercisePhotoKey==='function'?fitExercisePhotoKey(ex):'key:'+ex.key]||[];
 const machine=record.machineId?list.find(x=>x.id===record.machineId):null;
 if(!machine?.photo)return '';
 return '<img src="'+machine.photo+'" alt="Máquina utilizada en esta sesión" style="width:76px;height:60px;object-fit:contain;float:right;border-radius:8px;margin-left:8px">';
}
function fitGuidedPicture(e){
 const info=fitExercisePhotoInfo(e);
 const search=fitReferenceImageSearch(e);
 const source=info?'<'+'div class="fg-muted" style="margin-top:5px">'+esc(info.label)+'</div>':'';
 const picture=info?
  '<img class="fg-photo" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="'+esc(e.name)+' · '+esc(info.label)+'" src="'+info.image+'" '+
  'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'">'+
  '<div class="fg-empty" style="display:none">Imagen no disponible. Puedes abrir la búsqueda de fotos.</div>':
  '<div class="fg-empty">🏋️<div>No hay una foto verificada para este ejercicio. Puedes buscar una de referencia o añadir la tuya.</div></div>';
 return picture+source+
  '<div class="fg-buttons" style="margin-top:7px">'+
  '<a href="'+search+'" target="_blank" rel="noopener noreferrer" class="btn secondary tiny" style="text-decoration:none">Buscar foto del ejercicio</a>'+
  (info?.page?'<a href="'+info.page+'" target="_blank" rel="noopener noreferrer" class="btn ghost tiny" style="text-decoration:none">Fuente de la foto</a>':'')+
  '</div>';
}
function fitGuidedSwitch(wid,eid){fitGuidedWid=wid;fitGuidedEid=eid;fitGuidedDraw()}
function fitGuidedDraw(){
 const w=fitGuidedPlan(fitGuidedWid),box=document.getElementById('fitGuidedRoot');
 if(!w||!box)return;
 let index=w.exercises.findIndex(e=>e.id===fitGuidedEid);
 if(index<0)index=0;
 const e=w.exercises[index];if(!e)return;fitGuidedEid=e.id;
 const done=e.actual?.length||0,total=Math.max(1,Number(e.sets)||3),finished=e.fitFinished||done>=total;
 const history=fitGuidedPrevious(e),latest=history[0]?.sets||[],reference=latest[Math.min(done,latest.length-1)]||e.actual?.at(-1)||{};
 const group=typeof fitSuperFor==='function'?fitSuperFor(w,e.id):null;
 const strip=Array.from({length:total},(_,i)=>'<span class="fg-bar'+(i<done?' on':'')+'"></span>').join('');
 const previous=history.map(h=>'<div class="fg-hist-row">'+fitGuidedHistoryPhoto(e,h)+'<b>'+dateFmt(h.date)+'</b><span>'+
   h.sets.map(x=>num(x.kg)+' kg × '+num(x.reps)).join(' · ')+'</span></div>').join('')||
   '<div class="muted small">Aún no tienes registros anteriores.</div>';
 const sets=(e.actual||[]).map((x,i)=>'<div class="fg-set"><span>Serie '+(i+1)+' · '+num(x.kg)+' kg × '+num(x.reps)+
  (x.rpe?' · RPE '+num(x.rpe):'')+'</span><button class="btn ghost tiny" onclick="fitGuidedEdit(\''+w.id+'\',\''+e.id+'\','+i+')">Editar</button></div>').join('');
 const completed='<div class="fg-done"><b>✓ Ejercicio finalizado</b><div>Has registrado '+done+' series. Puedes añadir otra o pasar al siguiente.</div></div>';
 const fields='<div class="fg-fields">'+
  '<label>Peso (kg)<input id="fgKg" type="number" step=".5" min="0" max="2000" value="'+num(reference.kg||0)+'"></label>'+
  '<label>Repeticiones<input id="fgReps" type="number" min="1" max="1000" value="'+num(reference.reps||e.reps||10)+'"></label>'+
  '<label>RPE<input id="fgRpe" type="number" min="1" max="10" step=".5" placeholder="Opcional"></label></div>'+
  '<button class="btn fg-primary" onclick="fitGuidedRegister(\''+w.id+'\',\''+e.id+'\')">Guardar serie '+(done+1)+'</button>';
 box.innerHTML='<div class="fg-layout"><div><div class="fg-hero">'+
  '<div class="between"><span>Ejercicio '+(index+1)+' de '+w.exercises.length+'</span>'+
  (w.startedAt?'<span>Entreno <b data-fit-elapsed data-wid="'+w.id+'">'+fitClockFormat((Date.now()-new Date(w.startedAt))/1000)+'</b></span>':'<span>Sin iniciar</span>')+'</div>'+
  '<h2>'+esc(e.name)+'</h2><div class="fg-muted">'+esc(e.muscleGroup||'')+
  (group?' · Superserie · '+group.exerciseIds.length+' ejercicios':'')+'</div>'+
  fitGuidedPicture(e)+'<div class="fg-buttons">'+
  '<button class="btn secondary tiny" onclick="fitGuidedChangePhoto(\''+w.id+'\',\''+e.id+'\')">📷 Foto propia (opcional)</button>'+
  '<button class="btn secondary tiny" onclick="fitExerciseHistory(\''+w.id+'\',\''+e.id+'\')">Historial completo</button>'+ 
  '<button class="btn secondary tiny" onclick="fitMachineChoose(\''+w.id+'\',\''+e.id+'\')">¿Misma máquina u otra?</button>'+ 
  '<a class="btn secondary tiny" style="background:#e8c7c7;color:#9c1c1c;text-decoration:none" href="'+fitExerciseDemoLink(e)+'" target="_blank" rel="noopener noreferrer">▶ Ver demostración</a></div></div></div>'+
  '<div><div class="fg-panel"><div class="between"><b>'+(finished?'Ejercicio finalizado':'Serie '+(done+1)+' de '+total)+'</b>'+
  '<span class="tag">'+done+' / '+total+'</span></div><div class="fg-bars">'+strip+'</div>'+
  (finished?completed:fields)+
  '<div class="fg-buttons"><button class="btn secondary tiny" onclick="fitGuidedAdd(\''+w.id+'\',\''+e.id+'\')">+ Añadir serie</button>'+
  '<button class="btn ghost tiny" onclick="fitGuidedReduce(\''+w.id+'\',\''+e.id+'\')">− Quitar serie</button>'+
  (done?'<button class="btn ghost tiny" onclick="fitGuidedUndo(\''+w.id+'\',\''+e.id+'\')">Deshacer última serie</button>':'')+
  '<button class="btn ghost tiny" onclick="fitGuidedFinish(\''+w.id+'\',\''+e.id+'\')">'+(e.fitFinished?'Reabrir ejercicio':'Finalizar ejercicio')+'</button></div>'+
  '<div class="muted small">Descanso: '+(group?fitSuperRest(group):e.rest||75)+' s'+(group?' al terminar toda la ronda.':'.')+'</div>'+
  (sets?'<h3>Series realizadas</h3>'+sets:'')+'</div>'+
  '<div class="fg-history"><b>Histórico anterior</b>'+previous+'</div></div></div>'+
  '<div class="fg-nav"><button class="btn secondary" '+(index===0?'disabled':'')+
  ' onclick="fitGuidedSwitch(\''+w.id+'\',\''+(w.exercises[index-1]?.id||e.id)+'\')">← Anterior</button>'+
  '<button class="btn" '+(index===w.exercises.length-1?'disabled':'')+
  ' onclick="fitGuidedSwitch(\''+w.id+'\',\''+(w.exercises[index+1]?.id||e.id)+'\')">Siguiente →</button></div>'+
  '<div class="fg-buttons"><button class="btn ghost tiny" onclick="fitGuidedToggleAll()">Ver todos los ejercicios</button>'+
  '<button class="btn secondary tiny" onclick="fitEditExerciseList(\''+w.id+'\')">Editar lista / superseries</button></div>';
}
function fitGuidedToggleAll(){
 const blocks=document.getElementById('exerciseBlocks');if(!blocks)return;
 blocks.style.display=blocks.style.display==='none'?'block':'none';
}
function fitGuidedChangePhoto(wid,eid){
 const w=fitGuidedPlan(wid),index=w?.exercises.findIndex(e=>e.id===eid);
 const input=document.querySelectorAll('#modal .workoutExercise')[index]?.querySelector('input[type="file"]');
 if(!input)return toast('No se puede cambiar la foto de esta sesión.');
 input.click();
}
function fitGuidedRegister(wid,eid){
 const w=fitGuidedPlan(wid),e=w?.exercises.find(x=>x.id===eid);if(!e||w.completed)return;
 if(!w.startedAt)return toast('Pulsa primero «Iniciar entreno» para empezar el cronómetro.');
 const kg=Number(document.getElementById('fgKg')?.value),rep=Number(document.getElementById('fgReps')?.value),val=document.getElementById('fgRpe')?.value,
 rpe=val===''?0:Number(val);
 if(!Number.isFinite(kg)||kg<0||kg>2000||!Number.isInteger(rep)||rep<1||rep>1000||
    (val!==''&&(!Number.isFinite(rpe)||rpe<1||rpe>10)))return toast('Revisa el peso, las repeticiones y el RPE.');
 const originalKg=document.getElementById('kg_'+eid),originalRep=document.getElementById('rep_'+eid),originalRpe=document.getElementById('rpe_'+eid);
 if(!originalKg||!originalRep||!originalRpe)return toast('Campos de registro no encontrados.');
 originalKg.value=kg;originalRep.value=rep;originalRpe.value=rpe||'';
 const chosen=typeof fitSelectedMachine==='function'?fitSelectedMachine(e):null;
 if(chosen&&!e.fitMachineId)e.fitMachineId=chosen.id;
 const before=e.actual.length;logSet(wid,eid);
 if(e.actual.length!==before+1)return;
 delete e.fitFinished;save();
 const group=typeof fitSuperFor==='function'?fitSuperFor(w,eid):null;
 if(group){
  const minimum=Math.min(...group.exerciseIds.map(id=>w.exercises.find(z=>z.id===id)?.actual?.length||0));
  const next=group.exerciseIds.find(id=>id!==eid&&w.exercises.find(z=>z.id===id)?.actual?.length===minimum&&
    minimum<(w.exercises.find(z=>z.id===id)?.sets||3));
  if(next){fitGuidedSwitch(wid,next);return}
 }
 fitGuidedDraw();
}
function fitGuidedAdd(wid,eid){
 const w=fitGuidedPlan(wid),e=w?.exercises.find(e=>e.id===eid);if(!e||w.completed||e.sets>=20)return toast('Máximo de 20 series.');
 const old=e.sets;e.sets++;delete e.fitFinished;if(!save()){e.sets=old;return}fitGuidedDraw();
}
function fitGuidedReduce(wid,eid){
 const w=fitGuidedPlan(wid),e=w?.exercises.find(e=>e.id===eid);if(!e||w.completed)return;
 if(e.sets<=Math.max(1,e.actual.length))return toast('No puedes reducir por debajo de las series ya registradas.');
 const old=e.sets;e.sets--;if(!save()){e.sets=old;return}fitGuidedDraw();
}
function fitGuidedUndo(wid,eid){
 const w=fitGuidedPlan(wid),e=w?.exercises.find(e=>e.id===eid);if(!e||w.completed||!e.actual?.length||!confirm('¿Eliminar la última serie registrada?'))return;
 const last=e.actual.pop(),finished=e.fitFinished;delete e.fitFinished;
 if(!save()){e.actual.push(last);e.fitFinished=finished;return}fitGuidedDraw();
}
function fitGuidedFinish(wid,eid){
 const w=fitGuidedPlan(wid),e=w?.exercises.find(e=>e.id===eid);if(!e||w.completed)return;
 if(!e.fitFinished&&!e.actual.length&&!confirm('¿Finalizar el ejercicio sin series registradas?'))return;
 const old=e.fitFinished;e.fitFinished=!old;if(!save()){e.fitFinished=old;return}fitGuidedDraw();
}
function fitGuidedEdit(wid,eid,i){
 const e=fitGuidedPlan(wid)?.exercises.find(x=>x.id===eid),z=e?.actual[i];if(!z)return;
 modal('Editar serie '+(i+1)+' · '+esc(e.name),
 '<form onsubmit="fitGuidedSaveEdit(event,\''+wid+'\',\''+eid+'\','+i+')">'+
 '<label>Peso (kg)<input name="kg" type="number" step=".5" min="0" max="2000" value="'+z.kg+'" required></label>'+
 '<label>Repeticiones<input name="reps" type="number" min="1" max="1000" value="'+z.reps+'" required></label>'+
 '<label>RPE<input name="rpe" type="number" min="1" max="10" step=".5" value="'+(z.rpe||'')+'"></label>'+
 '<div class="actions"><button class="btn">Guardar cambios</button><button type="button" class="btn secondary" onclick="openWorkout(\''+wid+'\')">Cancelar</button></div></form>');
}
function fitGuidedSaveEdit(ev,wid,eid,i){
 ev.preventDefault();const e=fitGuidedPlan(wid)?.exercises.find(x=>x.id===eid),z=e?.actual[i];
 if(!z)return;const f=new FormData(ev.target),kg=Number(f.get('kg')),reps=Number(f.get('reps')),rpe=f.get('rpe')===''?0:Number(f.get('rpe'));
 if(!Number.isFinite(kg)||kg<0||kg>2000||!Number.isInteger(reps)||reps<1||reps>1000||
 (val!==''&&(!Number.isFinite(rpe)||rpe<1||rpe>10)))return toast('Revisa los valores.');
 const before={...z};Object.assign(z,{kg,reps,rpe});
 if(!save()){Object.assign(z,before);return}
 openWorkout(wid);fitGuidedSwitch(wid,eid);toast('Serie corregida');
}
const fitGuidedOldOpen=openWorkout;
openWorkout=function(wid){
 fitGuidedOldOpen(wid);
 const w=fitGuidedPlan(wid),blocks=document.getElementById('exerciseBlocks');
 if(!w||!blocks||!w.exercises.length)return;
 const root=document.createElement('div');root.id='fitGuidedRoot';root.className='fit-guided';
 blocks.before(root);blocks.style.display='none';
 fitGuidedSwitch(wid,fitGuidedWid===wid&&w.exercises.some(e=>e.id===fitGuidedEid)?fitGuidedEid:w.exercises[0].id);
};


/* Historial completo con la foto que quedó asociada a cada sesión. */
fitExerciseHistory=function(wid,eid){
 const w=fitGuidedPlan(wid),ex=w?.exercises.find(e=>e.id===eid);if(!ex)return;
 const rows=own(state.workouts).filter(x=>x.completed)
 .sort((a,b)=>b.date.localeCompare(a.date))
 .flatMap(session=>(session.exercises||[]).filter(e=>fitExerciseHistoryMatches(ex,e)&&e.actual?.length)
  .map(e=>({date:session.date,session:session.title||session.type,exercise:e,machineId:e.fitMachineId})));
 const content=rows.length?rows.slice(0,50).map(row=>
  '<div class="card" style="padding:12px"><div class="between"><b>'+dateFmt(row.date)+'</b>'+
  '<span class="muted small">'+esc(row.session||'')+'</span></div>'+
  fitGuidedHistoryPhoto(ex,row)+
  '<div class="small">'+row.exercise.actual.map((z,i)=>'Serie '+(i+1)+': '+num(z.kg)+' kg × '+num(z.reps)+
   (z.rpe?' · RPE '+num(z.rpe):'')).join(' · ')+'</div>'+
  (!row.machineId?'<div class="muted small">Máquina sin identificar en este registro antiguo.</div>':'')+
  '</div>').join(''):'<p class="muted">Todavía no tienes sesiones registradas de este ejercicio.</p>';
 modal('Historial · '+esc(ex.name),'<p class="muted small">'+rows.length+
 ' sesiones registradas. La fotografía es la de la máquina seleccionada en aquella sesión, cuando está identificada.</p>'+
 content+'<button class="btn secondary" onclick="openWorkout(\''+wid+'\')">Volver a entrenar</button>');
};
