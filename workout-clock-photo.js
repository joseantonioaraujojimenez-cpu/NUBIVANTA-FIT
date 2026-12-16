
/* Cronómetros persistentes y fotografías de máquinas, locales y separados por perfil.
 * En iOS una PWA suspendida no puede reproducir un pitido fiable al vencer el
 * descanso con el dispositivo bloqueado. La alarma se recupera al volver. */
const FIT_CLOCK_UPDATE_MS=1000;
let fitClockTicker=null,fitAudioContext=null,fitClockAlarmPlayed='';
function fitClockFormat(total){
 const sec=Math.max(0,Math.floor(total)||0);
 return Math.floor(sec/3600).toString().padStart(2,'0')+':'+Math.floor(sec%3600/60).toString().padStart(2,'0')+':'+(sec%60).toString().padStart(2,'0');
}
function fitAudioReady(){
 try{
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)return false;
  fitAudioContext=fitAudioContext||new C();
  if(fitAudioContext.state==='suspended')fitAudioContext.resume().catch(()=>{});
  return true;
 }catch(e){return false}
}
function fitRestBeep(){
 if(document.hidden)return;
 try{
  if(!fitAudioReady())return;
  const ctx=fitAudioContext;
  [0,.24,.48].forEach(t=>{
   const oscillator=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime+t;
   oscillator.type='sine';oscillator.frequency.value=880;
   gain.gain.setValueAtTime(.0001,now);
   gain.gain.exponentialRampToValueAtTime(.16,now+.025);
   gain.gain.exponentialRampToValueAtTime(.0001,now+.16);
   oscillator.connect(gain);gain.connect(ctx.destination);
   oscillator.start(now);oscillator.stop(now+.18);
  });
  if(navigator.vibrate)navigator.vibrate([120,85,120]);
 }catch(e){}
}
function fitRestInfo(){return p().fitRestClock||null}
function fitRestRemaining(){
 const rest=fitRestInfo();
 return rest?Math.max(0,Math.ceil((Number(rest.endsAt)-Date.now())/1000)):0;
}
function fitClockSync(){
 const now=Date.now();
 document.querySelectorAll('[data-fit-elapsed]').forEach(x=>{
  const w=own(state.plans).find(z=>z.id===x.dataset.wid);
  const elapsed=w?.startedAt?Math.round((now-new Date(w.startedAt).getTime())/1000):0;
  x.textContent=fitClockFormat(w?.completed?(Number(w.elapsedMinutes)||Number(w.minutes)||0)*60:elapsed);
 });
 const rest=fitRestInfo(),display=document.getElementById('timerDisplay');
 if(display&&rest)display.textContent=fitClockFormat(fitRestRemaining());
 if(rest&&rest.endsAt<=now&&!rest.notified&&!document.hidden){
  rest.notified=true;
  fitClockAlarmPlayed=rest.id;
  save();
  fitRestBeep();toast('Descanso terminado · empieza la siguiente serie');
 }
 const status=document.getElementById('fitRestStatus');
 if(status)status.textContent=rest?(rest.notified?'Descanso terminado':('Descanso: '+fitClockFormat(fitRestRemaining()))):'Sin descanso activo';
}
function fitStartSession(wid){
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w||w.completed)return;
 if(!w.startedAt){w.startedAt=new Date().toISOString();w.timeStartedByUser=true;}
 p().fitActiveWorkoutId=wid;
 if(save()){fitAudioReady();openWorkout(wid);}
}
function fitClearRest(){
 const x=p();const before=x.fitRestClock;
 x.fitRestClock=null;
 if(!save())x.fitRestClock=before;
 fitClockSync();
}
const fitEarlierStartTimer=startTimer;
startTimer=function(seconds){
 // Cancel legacy intervals; the clock uses an absolute deadline and survives navigation.
 if(timerId){clearInterval(timerId);timerId=null}
 const s=Math.max(1,Math.min(3600,Number(seconds)||120));
 const x=p(),previous=x.fitRestClock;
 x.fitRestClock={id:uid(),endsAt:Date.now()+s*1000,seconds:s,notified:false};
 if(!save()){x.fitRestClock=previous;return}
 fitAudioReady();fitClockSync();
};
const fitEarlierStopTimer=stopTimer;
stopTimer=function(){
 if(timerId){clearInterval(timerId);timerId=null}
 const x=p();x.fitRestClock=null;
 save();fitClockSync();
};
const fitClockOriginalWorkout=openWorkout;
openWorkout=function(wid){
 fitClockOriginalWorkout(wid);
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w||w.type==='revision')return;
 const blocks=document.getElementById('exerciseBlocks');
 if(!blocks)return;
 // Explicitly starting avoids starting the clock when merely inspecting a plan.
 const top=document.createElement('div');top.className='card';
 top.innerHTML='<div class="between"><div><b>Tiempo de entrenamiento</b>'+
  '<div style="font-size:27px;font-weight:750;font-variant-numeric:tabular-nums" data-fit-elapsed data-wid="'+wid+'">'+
  fitClockFormat(w.startedAt?(Date.now()-new Date(w.startedAt).getTime())/1000:0)+'</div></div>'+
  (w.startedAt?'<span class="tag">Iniciado</span>':('<button class="btn" type="button" onclick="fitStartSession(\''+wid+'\')">▶ Iniciar entreno</button>'))+'</div>'+
  '<div class="muted small">El tiempo sigue contando por fecha y hora aunque salgas de la aplicación. Al finalizar se guarda el tiempo real.</div>';
 blocks.before(top);
 const timer=document.getElementById('timerDisplay');
 if(timer){
  const help=document.createElement('p');help.className='muted small';
  help.textContent='Aviso sonoro mientras la app esté activa. Con el iPhone bloqueado o la PWA suspendida, iOS no permite garantizar un pitido: al regresar se mostrará el descanso vencido.';
  timer.after(help);
  const restStatus=document.createElement('div');restStatus.id='fitRestStatus';restStatus.className='muted small';
  timer.after(restStatus);
  const testAudio=document.createElement('button');testAudio.type='button';testAudio.className='btn ghost tiny';
  testAudio.textContent='Probar pitido';testAudio.onclick=fitRestBeep;
  restStatus.after(testAudio);
  const oldNotice=document.querySelector('#modal .notice');
  if(oldNotice&&oldNotice.textContent.includes('Los avisos en segundo plano'))oldNotice.remove();
 }
 const imgs=p().fitExercisePhotos||{};
 document.querySelectorAll('#modal .workoutExercise').forEach((el,i)=>{
  const e=w.exercises[i];if(!e)return;
  const key=fitExercisePhotoKey(e),photo=imgs[key];
  const wrapper=document.createElement('div');wrapper.className='card';
  wrapper.style.padding='9px';wrapper.style.marginTop='9px';
  const picture=photo?'<img alt="Tu máquina: '+esc(e.name)+'" src="'+photo+'" style="max-width:180px;width:100%;height:auto;border-radius:9px;display:block;margin-bottom:8px">':'<div class="muted small">Sin foto de esta máquina todavía.</div>';
  wrapper.innerHTML='<b>Mi foto del ejercicio</b>'+picture+
   (!w.completed?'<label class="small">Añadir o cambiar foto de la máquina<input type="file" accept="image/*" onchange="fitSaveExercisePhoto(event,\''+wid+'\',\''+e.id+'\')"></label>':'')+
   (photo?'<button class="btn ghost tiny" onclick="fitShowExercisePhoto(\''+wid+'\',\''+e.id+'\')">Ver foto ampliada</button>':'');
  el.appendChild(wrapper);
 });
 fitClockSync();
 if(!fitClockTicker)fitClockTicker=setInterval(fitClockSync,FIT_CLOCK_UPDATE_MS);
};
function fitExercisePhotoKey(e){
 return e.key?'key:'+String(e.key):'name:'+String(e.name||'').trim().toLowerCase();
}
async function fitSaveExercisePhoto(event,wid,eid){
 const file=event.target.files?.[0],w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid);
 if(!file||!e)return;
 if(!file.type.startsWith('image/'))return toast('Selecciona una fotografía válida.');
 if(file.size>15*1024*1024)return toast('Foto demasiado grande. Máximo 15 MB antes de comprimir.');
 const el=event.target;el.disabled=true;
 try{
  const photo=await compress(file,560);
  if(photo.length>260000){toast('La imagen comprimida sigue siendo demasiado grande. Prueba otra foto.');return}
  const x=p(),previous=x.fitExercisePhotos||{},key=fitExercisePhotoKey(e);
  x.fitExercisePhotos={...previous,[key]:photo};
  if(!save()){x.fitExercisePhotos=previous;return}
  toast('Foto guardada en este perfil y vinculada al ejercicio.');
  openWorkout(wid);
 }catch(e){toast('No se pudo procesar la foto.')}
 finally{el.disabled=false}
}
function fitShowExercisePhoto(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid),photo=p().fitExercisePhotos?.[fitExercisePhotoKey(e||{})];
 if(!photo)return;
 modal('Mi máquina · '+esc(e.name),'<img src="'+photo+'" alt="Foto personal de '+esc(e.name)+'" style="width:100%;max-height:70vh;object-fit:contain;border-radius:12px"><button class="btn secondary" onclick="openWorkout(\''+wid+'\')">Volver a entrenar</button>');
}
const fitOldFinishWorkout=finishWorkout;
finishWorkout=function(ev,wid){
 const w=own(state.plans).find(x=>x.id===wid);
 if(w&&!w.completed&&w.startedAt){
  const duration=Math.max(1,Math.ceil((Date.now()-new Date(w.startedAt).getTime())/60000));
  const field=ev.target.querySelector('input[name="minutes"]');
  if(field)field.value=duration;
  w.elapsedMinutes=duration;
 }
 fitOldFinishWorkout(ev,wid);
 if(w?.completed){
  p().fitActiveWorkoutId=null;p().fitRestClock=null;save();fitClockSync();
 }
};
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'){
  fitClockSync();
  const rest=fitRestInfo();
  if(rest?.notified&&rest.id!==fitClockAlarmPlayed){fitClockAlarmPlayed=rest.id;fitRestBeep();toast('El descanso terminó mientras estabas fuera');}
 }
});
window.addEventListener('pageshow',fitClockSync);


/* Confirmación de inicio y salida segura de una sesión activa.
   Al cerrar Safari no se pueden mostrar botones propios de manera fiable;
   el estado queda guardado y se ofrece recuperar la sesión al volver. */
let fitExitDialogOpen=false,fitExitAction=null,fitExitBypass=false,fitResumeDialogSeen=false,fitSessionWentBackground=false;
function fitCurrentActiveWorkout(){
 const id=p().fitActiveWorkoutId;
 return own(state.plans).find(w=>w.id===id&&!w.completed&&w.startedAt)||null;
}
const fitEarlierStartSession=fitStartSession;
fitStartSession=function(wid){
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w||w.completed)return;
 if(w.startedAt){openWorkout(wid);return}
 const other=fitCurrentActiveWorkout();
 if(other&&other.id!==wid){
  fitShowLeaveSession({kind:'start',wid});return;
 }
 if(!confirm('¿Iniciar entreno «'+w.title+'»? El cronómetro empezará ahora.'))return;
 // Guardar el estado inicial de las series por si se descarta después.
 w.fitInitialActual=Object.fromEntries((w.exercises||[]).map(e=>[e.id,(e.actual||[]).length]));
 const result=fitEarlierStartSession(wid);
 if(!w.startedAt)delete w.fitInitialActual;
 return result;
};
function fitExitSessionClose(){
 const w=fitCurrentActiveWorkout();
 const modalWorkout=document.getElementById('exerciseBlocks');
 if(w&&modalWorkout&&!fitExitBypass){fitShowLeaveSession({kind:'close'});return true;}
 return false;
}
const fitOldCloseModal=closeModal;
closeModal=function(){
 if(fitExitSessionClose())return;
 fitOldCloseModal();
};
const fitOldGo=go;
go=function(next){
 const w=fitCurrentActiveWorkout();
 if(w&&!fitExitBypass&&next!==view){
  fitShowLeaveSession({kind:'navigation',next});return;
 }
 fitOldGo(next);
};
function fitShowLeaveSession(action={kind:'close'}){
 const w=fitCurrentActiveWorkout();
 if(!w){fitExitDialogOpen=false;return}
 fitExitAction=action;
 fitExitDialogOpen=true;
 const mins=Math.max(1,Math.ceil((Date.now()-new Date(w.startedAt).getTime())/60000));
 modal('Entrenamiento en curso',
  '<p>Has iniciado <b>'+esc(w.title)+'</b> y llevas <b>'+fitClockFormat((Date.now()-new Date(w.startedAt).getTime())/1000)+'</b>.</p>'+
  '<p>¿Qué quieres hacer con el entrenamiento?</p>'+
  '<div class="actions" style="display:grid;grid-template-columns:1fr;gap:8px">'+
  '<button class="btn" type="button" onclick="fitExitSaveForm()">Finalizar entreno y guardar</button>'+
  '<button class="btn secondary" type="button" onclick="fitExitResume()">Seguir entrenando</button>'+
  '<button class="btn ghost" type="button" onclick="fitExitDiscardConfirm()">Descartar entrenamiento</button></div>'+
  '<p class="muted small">Si cierras el navegador o bloqueas el iPhone, la sesión seguirá guardada como activa hasta que decidas finalizarla o descartarla.</p>');
}
function fitExitSaveForm(){
 const w=fitCurrentActiveWorkout();
 if(!w)return;
 const minutes=Math.max(1,Math.ceil((Date.now()-new Date(w.startedAt).getTime())/60000));
 modal('Finalizar y guardar · '+esc(w.title),
  '<form onsubmit="fitExitSave(event,\''+w.id+'\')">'+
  '<label>Tiempo real (min)<input type="number" name="minutes" min="1" max="1440" value="'+minutes+'" required></label>'+
  '<label>Intensidad<select name="intensity"><option value="suave">Suave</option><option value="moderada" selected>Moderada</option><option value="alta">Alta</option></select></label>'+
  '<label>Calorías activas medidas (opcional)<input type="number" name="kcal" min="0" max="5000" placeholder="Vacío = estimación"></label>'+
  '<label>Notas<textarea name="notes" placeholder="Sensaciones, molestias, cambios…"></textarea></label>'+
  '<div class="actions"><button class="btn" type="submit">Guardar y finalizar</button><button class="btn secondary" type="button" onclick="fitShowLeaveSession(fitExitAction)">Volver</button></div></form>');
}
function fitExitSave(ev,wid){
 ev.preventDefault();
 const w=fitCurrentActiveWorkout();
 if(!w||w.id!==wid)return;
 const previous=fitExitAction;
 fitExitBypass=true;
 try{
  finishWorkout(ev,wid);
  if(w.completed){fitExitDialogOpen=false;fitExitAction=null;fitResumeDialogSeen=false;
   if(previous?.kind==='navigation')fitOldGo(previous.next);
   else if(previous?.kind==='start')fitStartSession(previous.wid);
  }
 }finally{fitExitBypass=false}
}
function fitExitResume(){
 const w=fitCurrentActiveWorkout(),previous=fitExitAction;
 fitExitDialogOpen=false;fitExitAction=null;fitResumeDialogSeen=true;
 if(w)openWorkout(w.id);
}
function fitExitDiscardConfirm(){
 const w=fitCurrentActiveWorkout();
 if(!w)return;
 modal('Descartar entreno',
  '<p>¿Seguro que quieres descartar <b>'+esc(w.title)+'</b>?</p>'+
  '<p class="muted small">Se eliminarán las series anotadas durante esta sesión y el tiempo registrado. Se conserva la planificación y las fotografías de los ejercicios.</p>'+
  '<div class="actions"><button type="button" class="btn ghost" onclick="fitExitDiscard()">Sí, descartar</button>'+
  '<button type="button" class="btn secondary" onclick="fitShowLeaveSession(fitExitAction)">No, conservar</button></div>');
}
function fitExitDiscard(){
 const w=fitCurrentActiveWorkout();
 if(!w)return;
 const previous=fitExitAction;
 const snapshot={
  startedAt:w.startedAt,timeStartedByUser:w.timeStartedByUser,fitInitialActual:w.fitInitialActual,
  completed:w.completed,active:p().fitActiveWorkoutId,rest:p().fitRestClock,
  actual:(w.exercises||[]).map(e=>(e.actual||[]).slice())
 };
 for(const e of w.exercises||[]){
  const keep=Number(w.fitInitialActual?.[e.id])||0;
  e.actual=(e.actual||[]).slice(0,keep);
 }
 delete w.startedAt;delete w.timeStartedByUser;delete w.fitInitialActual;
 delete w.elapsedMinutes;
 p().fitActiveWorkoutId=null;p().fitRestClock=null;
 if(!save()){
  w.startedAt=snapshot.startedAt;w.timeStartedByUser=snapshot.timeStartedByUser;
  w.fitInitialActual=snapshot.fitInitialActual;w.completed=snapshot.completed;
  p().fitActiveWorkoutId=snapshot.active;p().fitRestClock=snapshot.rest;
  (w.exercises||[]).forEach((e,i)=>e.actual=snapshot.actual[i]);
  return;
 }
 fitExitDialogOpen=false;fitExitAction=null;fitResumeDialogSeen=false;
 fitExitBypass=true;
 try{
  fitOldCloseModal();
  render();toast('Sesión descartada. La planificación se conserva.');
  if(previous?.kind==='navigation')fitOldGo(previous.next);
  else if(previous?.kind==='start')fitStartSession(previous.wid);
 }finally{fitExitBypass=false}
}
function fitCheckInterruptedSession(force=false){
 if(fitExitDialogOpen||document.hidden)return;
 const w=fitCurrentActiveWorkout();
 if(!w)return;
 // No interrumpir una sesión que sigue abierta en el modal.
 if(!force&&document.getElementById('exerciseBlocks'))return;
 if(force||!fitResumeDialogSeen){
  fitResumeDialogSeen=true;
  fitShowLeaveSession({kind:'recovered'});
 }
}
window.addEventListener('pageshow',()=>setTimeout(fitCheckInterruptedSession,100));
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='hidden')fitSessionWentBackground=Boolean(fitCurrentActiveWorkout());
 else if(document.visibilityState==='visible'&&fitSessionWentBackground){
  fitSessionWentBackground=false;
  setTimeout(()=>fitCheckInterruptedSession(true),350);
 }
});
window.addEventListener('beforeunload',event=>{
 if(!fitCurrentActiveWorkout())return;
 event.preventDefault();
 event.returnValue='';
});
