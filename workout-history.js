
/* Fecha efectiva de entreno, corrección retrospectiva y resumen semanal por perfil.
 * Nunca se reescriben los días programados: date del histórico es el día real. */
function fitLocalDate(date){
 const d=date instanceof Date?date:new Date(date);
 if(!Number.isFinite(d.getTime()))return '';
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function fitValidISODate(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const d=new Date(value+'T12:00:00');
 return Number.isFinite(d.getTime())&&fitLocalDate(d)===value;
}
function fitIsFuture(date){return date>fitLocalDate(new Date())}
function fitWorkoutRealDate(w){
 return w.startedAt&&Number.isFinite(new Date(w.startedAt).getTime())
  ?fitLocalDate(new Date(w.startedAt)):fitLocalDate(new Date());
}
/* Finalizar solo después de comprobar el resultado del guardado anterior. */
const fitPriorFinishRealDate=finishWorkout;
finishWorkout=function(ev,wid){
 const plan=own(state.plans).find(w=>w.id===wid);
 const count=state.workouts.length;
 const plannedDate=plan?.date||null;
 const actualDate=plan?fitWorkoutRealDate(plan):fitLocalDate(new Date());
 fitPriorFinishRealDate(ev,wid);
 if(!plan||state.workouts.length<=count||!plan.completed)return;
 const recorded=state.workouts[state.workouts.length-1];
 if(recorded.pid!==p().id)return;
 recorded.plannedDate=plannedDate;
 recorded.date=actualDate;
 recorded.finishedAt=new Date().toISOString();
 recorded.sourcePlanId=wid;
 if(!save()){recorded.date=plannedDate;recorded.plannedDate=plannedDate;save();}
 render();
 toast(actualDate===plannedDate?'Entrenamiento guardado en su día real':'Entrenamiento guardado el '+dateFmt(actualDate)+' (programado '+dateFmt(plannedDate)+')');
};
const fitBeforeQuickActivity=saveQuickWorkout;
saveQuickWorkout=function(ev){
 const count=state.workouts.length;
 fitBeforeQuickActivity(ev);
 const record=state.workouts.length>count?state.workouts[state.workouts.length-1]:null;
 if(record&&record.pid===p().id){
  record.recordedAt=new Date().toISOString();
  save();
 }
};
const fitBeforeExtraActivity=fitSaveAdditionalSession;
fitSaveAdditionalSession=function(ev){
 const count=state.workouts.length;
 fitBeforeExtraActivity(ev);
 const record=state.workouts.length>count?state.workouts[state.workouts.length-1]:null;
 if(record&&record.pid===p().id){
  record.recordedAt=new Date().toISOString();
  save();
 }
};
function fitEditRecordedActivity(id){
 const w=own(state.workouts).find(x=>x.id===id);
 if(!w)return;
 const planned=w.plannedDate&&w.plannedDate!==w.date?
  '<p class="muted small">Planificación original: '+dateFmt(w.plannedDate)+'. Esta fecha se conserva.</p>':'';
 modal('Corregir día del entrenamiento',
  '<p><b>'+esc(w.title||FIT_MULTI_TYPES[w.type]||w.type||'Actividad')+'</b></p>'+
  '<form onsubmit="fitSaveRecordedActivityDate(event,\''+id+'\')">'+
  '<label>Día real de la actividad<input type="date" name="date" value="'+w.date+'" required></label>'+
  planned+
  '<p class="muted small">La sesión, las series, el peso, las repeticiones y las calorías se conservan. Se actualizarán el histórico, el resumen semanal y el balance nutricional del día correspondiente.</p>'+
  '<div class="actions"><button type="submit" class="btn">Guardar fecha</button>'+
  '<button type="button" class="btn secondary" onclick="closeModal()">Cancelar</button></div></form>');
}
function fitSaveRecordedActivityDate(ev,id){
 ev.preventDefault();
 const record=own(state.workouts).find(x=>x.id===id);
 if(!record)return;
 const f=new FormData(ev.target),date=String(f.get('date')||'');
 if(!fitValidISODate(date)||fitIsFuture(date))return toast('Selecciona una fecha válida que no sea futura.');
 const before=record.date;
 record.date=date;
 record.dateCorrectedAt=new Date().toISOString();
 if(!save()){
  record.date=before;delete record.dateCorrectedAt;return;
 }
 selectedDate=date;
 closeModal();render();
 toast('Fecha corregida: '+dateFmt(date)+'. El registro original se conserva.');
}
function fitActivityHistoryCard(w){
 const kcal=fitActivityValue(w),moved=w.plannedDate&&w.plannedDate!==w.date;
 return '<div class="between" style="border-top:1px solid #e7eeee;padding:10px 0;gap:12px;align-items:center">'+
  '<div style="min-width:0;flex:1"><b>'+esc(w.title||FIT_MULTI_TYPES[w.type]||w.type||'Actividad')+'</b>'+
  '<div class="muted small">Realizada: '+dateFmt(w.date)+' · '+num(w.minutes)+' min · '+fmt(kcal.kcal)+' kcal '+(kcal.measured?'registradas':'estimadas')+'</div>'+
  (moved?'<div class="muted small">Programada: '+dateFmt(w.plannedDate)+'</div>':'')+'</div>'+
  '<button type="button" class="btn secondary tiny" onclick="fitEditRecordedActivity(\''+w.id+'\')">Cambiar día</button></div>';
}
function fitWeekActuals(first=startWeek(selectedDate)){
 const last=isoAdd(first,6),list=own(state.workouts).filter(w=>w.date>=first&&w.date<=last);
 const totals={sessions:list.length,minutes:0,kcal:0,measured:0,activeDays:0,byDay:[]};
 for(let i=0;i<7;i++){
  const date=isoAdd(first,i),workouts=list.filter(w=>w.date===date);
  const day={date,workouts,minutes:workouts.reduce((a,w)=>a+(Number(w.minutes)||0),0),
   kcal:workouts.reduce((a,w)=>a+fitActivityValue(w).kcal,0)};
  totals.byDay.push(day);
  totals.minutes+=day.minutes;totals.kcal+=day.kcal;
  if(workouts.length)totals.activeDays++;
 }
 totals.measured=list.filter(w=>fitActivityValue(w).measured).length;
 return totals;
}
function fitWeeklySummaryCard(first=startWeek(selectedDate)){
 const t=fitWeekActuals(first),last=isoAdd(first,6);
 const rows=t.byDay.map(day=>'<div style="border-top:1px solid #e7eeee;padding:9px 0">'+
  '<div class="between"><b>'+dateFmt(day.date)+'</b><span class="muted small">'+
  (day.workouts.length?day.workouts.length+' sesión'+(day.workouts.length===1?'':'es')+' · '+day.minutes+' min · '+fmt(day.kcal)+' kcal':'Sin actividad registrada')+
  '</span></div>'+
  (day.workouts.length?day.workouts.map(w=>'<div class="between" style="padding:6px 0 0 8px;gap:10px"><span class="small">'+
    esc(w.title||FIT_MULTI_TYPES[w.type]||w.type||'Actividad')+
    (w.plannedDate&&w.plannedDate!==w.date?' <span class="muted">(previsto '+dateFmt(w.plannedDate)+')</span>':'')+
    '</span><button class="btn ghost tiny" onclick="fitEditRecordedActivity(\''+w.id+'\')">Cambiar día</button></div>').join(''):'')+
  '</div>').join('');
 return '<div class="card"><div class="between"><div><b>Resumen de la semana</b>'+
   '<div class="muted small">'+dateFmt(first)+' a '+dateFmt(last)+' · fecha real de cada actividad</div></div>'+
   '<button class="btn secondary tiny" onclick="quickWorkout(\''+selectedDate+'\')">+ Actividad olvidada</button></div>'+
   '<div class="grid3" style="margin-top:12px"><div class="stat"><strong>'+t.sessions+'</strong><span class="small">Sesiones</span></div>'+
   '<div class="stat"><strong>'+fmt(t.minutes)+'</strong><span class="small">Minutos</span></div>'+
   '<div class="stat"><strong>'+fmt(t.kcal)+'</strong><span class="small">kcal activas</span></div></div>'+
   '<p class="muted small">'+t.activeDays+' días con actividad · '+t.measured+' sesiones con kcal introducidas, el resto estimadas.</p>'+
   '<details><summary style="font-weight:600;cursor:pointer;padding:9px 0">Ver los siete días y corregir fechas</summary>'+rows+'</details></div>';
}
const fitEarlierTrainingHistory=training;
training=function(){
 const history=own(state.workouts).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);
 return fitWeeklySummaryCard()+fitEarlierTrainingHistory()+
  (history.length?'<div class="card"><b>Últimas actividades · fechas reales</b>'+
    history.map(fitActivityHistoryCard).join('')+'</div>':'');
};
const fitEarlierHomeHistory=home;
home=function(){
 const t=fitWeekActuals();
 const recent=own(state.workouts).filter(w=>w.date===selectedDate);
 return '<div class="card"><div class="between"><div><b>Esta semana llevas</b>'+
  '<div class="muted small">'+t.sessions+' sesiones · '+t.minutes+' min · '+fmt(t.kcal)+' kcal activas estimadas/registradas</div></div>'+
  '<button class="btn secondary tiny" onclick="go(\'entrenos\')">Ver resumen</button></div>'+
  (recent.length?recent.map(w=>'<div class="small" style="padding-top:6px">'+esc(w.title||w.type)+' · '+dateFmt(w.date)+'</div>').join(''):'')+
  '</div>'+fitEarlierHomeHistory();
};
