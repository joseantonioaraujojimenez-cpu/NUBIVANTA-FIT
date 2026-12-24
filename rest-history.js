
/* Descansos reales: cronómetro en el ejercicio visible, historial por serie y por ejercicio.
   Los datos se guardan por perfil dentro de la sesión, con tiempo absoluto para
   sobrevivir a suspensión / bloqueo de pantalla. El pitido en iOS queda limitado
   a cuando la app está activa, como en el temporizador existente. */
function fitRestWorkout(wid){return own(state.plans).find(w=>w.id===wid)}
function fitRestOpenPeriod(w){
 return (w?.fitRestPeriods||[]).findLast(x=>!x.endedAt)||null;
}
function fitRestFormat(sec){
 const n=Math.max(0,Math.floor(Number(sec)||0));
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
function fitRestLastSet(w){
 let current=null;
 for(const e of w.exercises||[]){
  for(const z of e.actual||[]){
   const time=Date.parse(z.at||'');
   if(Number.isFinite(time)&&(!current||time>current.time))
    current={eid:e.id,time};
  }
 }
 return current;
}
function fitRestBegin(w,eid,seconds,at=Date.now()){
 if(!w||!w.startedAt||w.completed)return;
 if(fitRestOpenPeriod(w))fitRestEnd(w,null,at,'nuevo descanso');
 const prev=fitRestLastSet(w);
 const entry={id:uid(),fromExerciseId:eid||prev?.eid||null,
  afterSetIndex:(w.exercises||[]).find(e=>e.id===eid)?.actual?.length||null,
  startedAt:new Date(at).toISOString(),
  targetSeconds:Math.max(1,Math.round(Number(seconds)||90)),
  kind:'entre series',endedAt:null,actualSeconds:null};
 w.fitRestPeriods=w.fitRestPeriods||[];
 w.fitRestPeriods.push(entry);
 save();
}
function fitRestEnd(w,nextEid,at=Date.now(),reason='continuar'){
 const pending=fitRestOpenPeriod(w);
 if(!pending)return null;
 const begin=Date.parse(pending.startedAt);
 const seconds=Math.max(0,Math.round((at-begin)/1000));
 pending.endedAt=new Date(at).toISOString();
 pending.actualSeconds=seconds;
 pending.toExerciseId=nextEid||null;
 pending.kind=nextEid&&pending.fromExerciseId&&nextEid!==pending.fromExerciseId?'entre ejercicios':'entre series';
 pending.endReason=reason;
 const last=(w.exercises||[]).find(e=>e.id===pending.fromExerciseId)?.actual;
 const idx=Number(pending.afterSetIndex)-1;
 if(last&&idx>=0&&last[idx]){
  last[idx].restAfterSec=seconds;
  last[idx].restKind=pending.kind;
 }
 save();
 return pending;
}
const fitRestOriginalStart=startTimer;
startTimer=function(seconds){
 // The original implementation stores an absolute deadline in the active profile.
 fitRestOriginalStart(seconds);
 const w=fitRestWorkout(p().fitActiveWorkoutId);
 if(!w||!p().fitRestClock)return;
 fitRestBegin(w,fitRestRecordingEid||fitGuidedEid,seconds);
};
let fitRestRecordingEid=null;
const fitRestOriginalLog=logSet;
logSet=function(wid,eid){
 const w=fitRestWorkout(wid),ex=w?.exercises.find(e=>e.id===eid);
 if(!w||!ex)return fitRestOriginalLog(wid,eid);
 const count=ex.actual?.length||0;
 const closed=fitRestEnd(w,eid,Date.now(),'siguiente serie');
 fitRestRecordingEid=eid;
 try{fitRestOriginalLog(wid,eid)}finally{fitRestRecordingEid=null}
 if((ex.actual?.length||0)<=count)return;
 const recorded=ex.actual.at(-1);
 if(closed)recorded.restBeforeSec=closed.actualSeconds;
 // Keep the currently running rest for this same workout if the old logSet started it.
 fitRestUpdateDisplay();
};
const fitRestOriginalStop=stopTimer;
stopTimer=function(){
 const w=fitRestWorkout(p().fitActiveWorkoutId);
 if(w)fitRestEnd(w,null,Date.now(),'parar descanso');
 fitRestOriginalStop();
 fitRestUpdateDisplay();
};
function fitRestFinishNow(){
 const w=fitRestWorkout(p().fitActiveWorkoutId);
 if(!w)return;
 fitRestEnd(w,fitGuidedEid||null,Date.now(),'reanudar ejercicio');
 // Do not call stopTimer here: it would end this period a second time.
 fitRestOriginalStop();
 fitRestUpdateDisplay();
 if(document.getElementById('fitGuidedRoot'))fitGuidedDraw();
}
const fitRestOriginalFinish=finishWorkout;
finishWorkout=function(ev,wid){
 const w=fitRestWorkout(wid);
 if(w)fitRestEnd(w,null,Date.now(),'fin del entrenamiento');
 return fitRestOriginalFinish(ev,wid);
};
function fitRestStatusHTML(){
 const w=fitRestWorkout(fitGuidedWid),pnd=fitRestOpenPeriod(w);
 if(!pnd)return '<div class="fg-rest" id="fgRestLive"><div class="fg-rest-heading">Descanso</div>'+
  '<div class="fg-rest-time">Sin descanso activo</div><div class="small">El descanso se iniciará después de registrar una serie.</div></div>';
 return '<div class="fg-rest fg-rest-active" id="fgRestLive">'+
  '<div class="fg-rest-heading">Descanso en curso · objetivo '+fitRestFormat(pnd.targetSeconds)+'</div>'+
  '<div class="fg-rest-time" id="fgRestElapsed">0:00</div>'+
  '<div class="fg-rest-remaining" id="fgRestRemaining">Restante: '+fitRestFormat(pnd.targetSeconds)+'</div>'+
  '<button class="btn secondary tiny" type="button" onclick="fitRestFinishNow()">Terminar descanso / empezar serie</button>'+
  '<div class="small">El tiempo real se guardará cuando termines el descanso o registres la siguiente serie.</div></div>';
}
function fitRestUpdateDisplay(){
 const w=fitRestWorkout(fitGuidedWid),entry=fitRestOpenPeriod(w);
 const elapsed=document.getElementById('fgRestElapsed');
 if(!elapsed||!entry)return;
 const actual=Math.max(0,Math.floor((Date.now()-Date.parse(entry.startedAt))/1000));
 elapsed.textContent=fitRestFormat(actual);
 const remaining=document.getElementById('fgRestRemaining');
 if(remaining)remaining.textContent=actual>=entry.targetSeconds
  ?'Objetivo cumplido · +'+fitRestFormat(actual-entry.targetSeconds)
  :'Restante: '+fitRestFormat(entry.targetSeconds-actual);
}
function fitRestHistoricalInfo(z){
 if(z.restAfterSec===undefined&&z.restBeforeSec===undefined)return '';
 return (z.restAfterSec!==undefined?' · Descanso posterior: '+fitRestFormat(z.restAfterSec):'')+
  (z.restAfterSec===undefined&&z.restBeforeSec!==undefined?' · Descanso previo: '+fitRestFormat(z.restBeforeSec):'');
}
function fitRestSessionSummary(w){
 const events=w.fitRestPeriods||[];
 if(!events.length)return '';
 const completed=events.filter(x=>x.endedAt&&Number.isFinite(Number(x.actualSeconds)));
 const sum=completed.reduce((a,x)=>a+Number(x.actualSeconds),0);
 const sets=completed.filter(x=>x.kind==='entre series');
 const exercise=completed.filter(x=>x.kind==='entre ejercicios');
 return '<div class="card"><b>Descansos registrados</b>'+
  '<div class="small">Total: '+fitRestFormat(sum)+' · '+sets.length+' entre series · '+exercise.length+' entre ejercicios</div>'+
  (completed.length?'<div class="small">'+completed.map(x=>esc(x.kind)+': '+fitRestFormat(x.actualSeconds)).join(' · ')+'</div>':'')+
  '</div>';
}
const fitRestOriginalDraw=fitGuidedDraw;
fitGuidedDraw=function(){
 fitRestOriginalDraw();
 const root=document.getElementById('fitGuidedRoot');
 if(!root)return;
 const panel=root.querySelector('.fg-panel');
 if(!panel)return;
 const slot=document.createElement('div');
 slot.innerHTML=fitRestStatusHTML();
 panel.prepend(slot.firstElementChild);
 fitRestUpdateDisplay();
 const w=fitRestWorkout(fitGuidedWid),ex=w?.exercises.find(e=>e.id===fitGuidedEid);
 if(!ex)return;
 const preview=root.querySelector('.fg-history');
 if(preview){
  const previous=typeof fitGuidedPrevious==='function'?fitGuidedPrevious(ex):[];
  const previousRest=previous.slice(0,2).map(h=>{
   const recorded=h.sets.filter(z=>z.restAfterSec!==undefined);
   return recorded.length?'<div class="small" style="border-top:1px solid #d5e6e2;padding:6px 0">'+
    'Descansos '+dateFmt(h.date)+': '+recorded.map(z=>fitRestFormat(z.restAfterSec)).join(' · ')+'</div>':'';
  }).join('');
  if(previousRest){
   const extra=document.createElement('div');extra.innerHTML=previousRest;
   preview.appendChild(extra);
  }
 }
 const sets=panel.querySelectorAll('.fg-set');
 (ex.actual||[]).forEach((z,i)=>{
  if(!sets[i])return;
  const note=fitRestHistoricalInfo(z);
  if(!note)return;
  const text=document.createElement('div');
  text.className='muted small';
  text.textContent=note.replace(/^ · /,'');
  sets[i].after(text);
 });
};
const fitRestOriginalClockSync=fitClockSync;
fitClockSync=function(){
 fitRestOriginalClockSync();
 fitRestUpdateDisplay();
};
const fitRestOriginalHistory=fitExerciseHistory;
fitExerciseHistory=function(wid,eid){
 fitRestOriginalHistory(wid,eid);
 const w=fitRestWorkout(wid),ex=w?.exercises.find(e=>e.id===eid);
 if(!ex)return;
 const list=own(state.workouts).filter(x=>x.completed)
  .sort((a,b)=>b.date.localeCompare(a.date))
  .flatMap(session=>(session.exercises||[]).filter(e=>fitExerciseHistoryMatches(ex,e))
    .map(e=>({session,e}))).filter(x=>x.e.actual?.length);
 const sheet=document.querySelector('#modal .sheet');
 if(!sheet)return;
 const summary=document.createElement('div');
 summary.className='card';
 summary.innerHTML='<b>Histórico de descansos</b>'+
  (list.length?list.slice(0,25).map(({session,e})=>
   '<div class="small" style="border-top:1px solid #e5eeee;padding:7px 0">'+dateFmt(session.date)+
   (e.actual||[]).map((z,i)=>'<div>Serie '+(i+1)+': '+num(z.kg)+' kg × '+num(z.reps)+
    (z.restAfterSec!==undefined?' · Descanso '+(z.restKind==='entre ejercicios'?'entre ejercicios':'entre series')+': '+fitRestFormat(z.restAfterSec):'')+
    (z.restBeforeSec!==undefined&&z.restAfterSec===undefined?' · Descanso anterior '+fitRestFormat(z.restBeforeSec):'')+
    '</div>').join('')+
   '</div>').join(''):'<p class="muted small">Aún no tienes descansos registrados en el histórico.</p>')+
  '<p class="muted small">Los registros de antes de esta actualización no incluyen tiempo de descanso.</p>';
 sheet.appendChild(summary);
};
