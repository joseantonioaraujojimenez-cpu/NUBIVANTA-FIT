
/* Histórico siempre accesible, sin modificar ni inicializar datos. */
function fitRecoveryCounts(){
 const all=Array.isArray(state.workouts)?state.workouts:[];
 const profiles=state.profiles||[];
 return profiles.map(profile=>({
  profile,workouts:all.filter(w=>w.pid===profile.id&&w.completed).length,
  total:all.filter(w=>w.pid===profile.id).length
 }));
}
function fitRecoveryOpenAll(){
 const list=own(state.workouts).slice().sort((a,b)=>
   (b.date||'').localeCompare(a.date||''));
 const rows=list.map(w=>'<div class="card" style="padding:12px"><div class="between"><div><b>'+
   esc(w.title||w.type||'Actividad')+'</b><div class="muted small">'+
   (w.date?dateFmt(w.date):'Sin fecha')+
   ' · '+Number(w.minutes||0)+' min'+
   (w.exercises?.length?' · '+w.exercises.length+' ejercicios':'')+
   '</div></div><button class="btn secondary tiny" onclick="fitEditRecordedActivity(\''+
   w.id+'\')">Editar fecha</button></div>'+
   (w.exercises?.length?'<div class="muted small" style="margin-top:7px">'+
    w.exercises.map(e=>esc(e.name)+(e.actual?.length?' ('+e.actual.length+' series)':'')).join(' · ')+'</div>':'')+
   '</div>').join('');
 modal('Histórico completo · '+list.length+' actividades',
  '<p class="muted small">Sesiones guardadas para el perfil actual, ordenadas por la fecha real.</p>'+
  (list.length?rows:'<p class="muted">No hay actividades en este perfil en este navegador. Comprueba el selector de perfil y la instalación desde la que registraste tus entrenos.</p>')+
  '<button class="btn secondary" onclick="closeModal()">Cerrar</button>');
}
function fitRecoverySwitchProfile(id){
 if(!state.profiles.some(x=>x.id===id))return;
 state.active=id;
 selectedDate=today();
 if(save())render();
}
function fitRecoveryPanel(){
 const count=fitRecoveryCounts();
 const current=count.find(x=>x.profile.id===p().id);
 const other=count.filter(x=>x.profile.id!==p().id&&x.total>0);
 return '<div class="card" id="fitRecoveredHistory">'+
 '<div class="between"><div><b>Mi histórico de entrenamientos</b>'+
 '<div class="muted small">'+(current?.total||0)+' actividades guardadas en este perfil</div></div>'+
 '<button class="btn secondary tiny" onclick="fitRecoveryOpenAll()">Ver todas</button></div>'+
 (other.length?'<p class="muted small">Hay registros en otro perfil: '+
  other.map(x=>'<button type="button" class="btn ghost tiny" onclick="fitRecoverySwitchProfile(\''+x.profile.id+'\')">'+
   esc(x.profile.name)+' ('+x.total+')</button>').join(' ')+'</p>':'')+
 (!current?.total?'<p class="notice">Aquí no aparecen actividades guardadas. Si las registraste desde otra instalación o navegador, los datos pueden estar allí: no desinstales ninguna versión ni borres datos de Safari.</p>':'')+
 '</div>';
}
const fitRecoveryEarlierTraining=training;
training=function(){return fitRecoveryPanel()+fitRecoveryEarlierTraining()};
