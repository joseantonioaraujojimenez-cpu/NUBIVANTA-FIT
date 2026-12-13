
/* Inventario de gimnasio por perfil, sin fotos compartidas, APIs ni servicios externos.
   Estado: sí, no, sin confirmar. Los no se excluyen y los sí se priorizan. */
const FIT_GYM_CATEGORIES=[
 ['Cuádriceps y prensas',[
  ['legpressplate','Prensa inclinada de discos','cuadriceps'],['press','Prensa de piernas estándar','cuadriceps'],
  ['legpresshorizontal','Prensa horizontal','cuadriceps'],['legpressvertical','Prensa vertical','cuadriceps'],
  ['singlepress','Prensa unilateral','cuadriceps'],['hack','Sentadilla hack','cuadriceps'],
  ['pendulum','Sentadilla péndulo','cuadriceps'],['beltsquat','Sentadilla con cinturón / belt squat','cuadriceps'],
  ['smithsquat','Multipower / Smith','cuadriceps'],['quadext','Extensión de cuádriceps','cuadriceps'],
  ['sissy','Máquina de sentadilla sissy','cuadriceps']
 ]],
 ['Isquiotibiales y glúteos',[
  ['seatedcurl','Curl femoral sentado','isquios'],['lyingcurl','Curl femoral tumbado','isquios'],
  ['singlecurl','Curl femoral unilateral','isquios'],['nordic','Máquina Nordic curl','isquios'],
  ['hipmachine','Hip thrust en máquina','gluteos'],['gthrust','Glute drive','gluteos'],
  ['kickback','Patada de glúteo en máquina/polea','gluteos'],
  ['gluteextension','Extensión de glúteo en máquina','gluteos'],
  ['reversehyper','Reverse hyper','gluteos'],['backextension','Banco de hiperextensiones 45°','gluteos'],
  ['ghd','GHD / glute ham developer','isquios']
 ]],
 ['Cadera y pantorrilla',[
  ['adductor','Aductores en máquina','aductores'],['abductor','Abductores en máquina','abductores'],
  ['adductcable','Aducción en polea','aductores'],['abductcable','Abducción en polea','abductores'],
  ['calfseated','Gemelos sentado','gemelos'],['calfstanding','Gemelos de pie','gemelos'],
  ['donkeycalf','Gemelos tipo donkey','gemelos'],['tibialis','Máquina de tibial anterior','gemelos']
 ]],
 ['Pecho, hombros y tríceps',[
  ['machine','Press de pecho horizontal','pecho'],['inclinemachine','Press de pecho inclinado','pecho'],
  ['declinechest','Press de pecho declinado','pecho'],['chestunilateral','Press de pecho unilateral','pecho'],
  ['fly','Pec deck / aperturas de pecho','pecho'],['shpress','Press de hombros','hombros'],
  ['lateralmachine','Elevaciones laterales en máquina','hombros'],['reardelt','Pájaros / deltoide posterior','hombros'],
  ['tricepsmachine','Extensión de tríceps en máquina','triceps'],
  ['dipmachine','Fondos asistidos','triceps'],['tpush','Tríceps en polea','triceps']
 ]],
 ['Espalda y bíceps',[
  ['pulldown','Jalón al pecho','espalda'],['narrowpulldown','Jalón agarre neutro','espalda'],
  ['cable','Remo bajo sentado','espalda'],['chestrow','Remo con apoyo de pecho','espalda'],
  ['highrow','Remo alto en máquina','espalda'],['singlecable','Remo unilateral en polea','espalda'],
  ['pull','Dominadas asistidas','espalda'],['pullovermachine','Pullover en máquina','espalda'],
  ['preacher','Curl predicador en máquina','biceps'],['bcurl','Curl de bíceps en polea','biceps']
 ]],
 ['Abdominales y material general',[
  ['crunchmachine','Abdominales en máquina','core'],['cablecrunch','Crunch en polea','core'],
  ['rotarytorso','Rotación de torso en máquina','core'],['cablestation','Estación de poleas regulables',''],
  ['powerrack','Rack / jaula de potencia',''],['platform','Plataforma de peso muerto',''],
  ['benchadjustable','Banco regulable',''],['dumbbells','Mancuernas',''],
  ['barbells','Barras y discos','']
 ]],
 ['Cardio',[
  ['treadmill','Cinta de correr',''],['bikeupright','Bicicleta estática vertical',''],
  ['bikespin','Bicicleta de spinning',''],['bikerecumbent','Bicicleta reclinada',''],
  ['elliptical','Elíptica',''],['stairmaster','Escaladora / StairMaster',''],
  ['rowerg','Máquina de remo',''],['skierg','SkiErg',''],
  ['airbike','Air bike / Assault Bike','']
 ]]
];
const FIT_GYM_ALL=FIT_GYM_CATEGORIES.flatMap(c=>c[1]);
const FIT_GYM_VIDEO_PAGES={
 legpressplate:'https://musclewiki.com/es-es/exercise/machine-leg-press',
 press:'https://musclewiki.com/es-es/exercise/machine-leg-press',
 legpresshorizontal:'https://musclewiki.com/es-es/exercise/machine-horizontal-leg-press',
 singlepress:'https://musclewiki.com/es-es/exercise/machine-single-leg-leg-press',
 quadext:'https://musclewiki.com/es-es/exercise/machine-leg-extension',
 seatedcurl:'https://musclewiki.com/exercise/machine-seated-leg-curl',
 hack:'https://musclewiki.com/exercise/machine-hack-squat?model=f',
 abductor:'https://musclewiki.com/exercise/machine-hip-abduction',
 adductor:'https://musclewiki.com/fr-fr/exercise/machine-hip-adduction?model=f',
 machine:'https://musclewiki.com/exercise/machine-chest-press?model=f'
};
function fitGymCurrentStatus(){
 const x=p(),v=x.gymMachineStatus||{},old=new Set(x.gymMachines||[]);
 const out={...v};
 for(const entry of FIT_GYM_ALL){
  const k=entry[0];if(!Object.hasOwn(out,k)&&old.has(k))out[k]='si';
 }
 // La prensa del vídeo fue confirmada; el resto no.
 if(!Object.hasOwn(out,'legpressplate'))out.legpressplate='si';
 return out;
}
function fitMyGymInventory(){
 const status=fitGymCurrentStatus();
 const count=Object.values(status).filter(v=>v==='si').length;
 const sections=FIT_GYM_CATEGORIES.map(([title,items],i)=>{
  const rows=items.map(([id,name])=>{
   const selected=status[id]||'pendiente';
   return '<div class="between" style="border-top:1px solid #e2eceb;padding:9px 0;align-items:center">'+
    '<label style="flex:1;margin:0 10px 0 0;font-weight:500">'+esc(name)+'</label>'+
    '<select aria-label="Disponibilidad de '+esc(name)+'" name="machine_'+id+'" style="max-width:145px;min-width:120px;padding:8px" onchange="fitGymUpdateCount(this.form)">'+
    '<option value="pendiente"'+(selected==='pendiente'?' selected':'')+'>Por confirmar</option>'+
    '<option value="si"'+(selected==='si'?' selected':'')+'>Sí, la tenemos</option>'+
    '<option value="no"'+(selected==='no'?' selected':'')+'>No la tenemos</option></select></div>';
  }).join('');
  return '<details '+(i===0?'open':'')+' style="margin:6px 0"><summary style="padding:11px 0;font-weight:700">'+esc(title)+' ('+items.length+')</summary>'+rows+'</details>';
 }).join('');
 modal('Mi gimnasio · Inventario completo','<p class="muted small">Marca «Sí» o «No» para cada máquina que conozcas. Deja «Por confirmar» si tienes dudas. Las preferencias son privadas de este perfil.</p>'+
 '<form onsubmit="fitSaveGymInventory(event)"><div class="info" id="fitGymCounter">'+count+' máquinas confirmadas · '+FIT_GYM_ALL.length+' opciones para revisar</div>'+
 sections+'<div class="actions"><button type="submit" class="btn">Guardar inventario</button></div></form>');
}
function fitGymUpdateCount(form){
 const values=[...new FormData(form).entries()].filter(([k])=>k.startsWith('machine_'));
 const yes=values.filter(([,v])=>v==='si').length,no=values.filter(([,v])=>v==='no').length;
 const element=document.getElementById('fitGymCounter');
 if(element)element.textContent=yes+' disponibles · '+no+' descartadas · '+(FIT_GYM_ALL.length-yes-no)+' por confirmar';
}
function fitSaveGymInventory(event){
 event.preventDefault();
 const f=new FormData(event.target),x=p(),previousStatus=x.gymMachineStatus,previousMachines=x.gymMachines;
 const statuses={};
 for(const [id] of FIT_GYM_ALL){statuses[id]=['si','no','pendiente'].includes(f.get('machine_'+id))?f.get('machine_'+id):'pendiente'}
 x.gymMachineStatus=statuses;
 x.gymMachines=Object.entries(statuses).filter(([,v])=>v==='si').map(([k])=>k);
 if(!save()){x.gymMachineStatus=previousStatus;x.gymMachines=previousMachines;return}
 closeModal();render();
 toast('Guardadas '+x.gymMachines.length+' máquinas disponibles');
}
function fitGymAvailableOptions(group,place){
 const options=fitOriginalDetailedOptions(group,place),status=fitGymCurrentStatus();
 return [...new Map(options.filter(([key])=>status[key]!=='no').map(option=>[option[0],option])).values()].sort((a,b)=>Number(status[b[0]]==='si')-Number(status[a[0]]==='si'));
}
fitDetailedOptions=function(group,place){
 return fitGymAvailableOptions(group,place);
};
// Amplía las alternativas si una máquina nueva de tu inventario está disponible.
for(const [id,name,group] of FIT_GYM_ALL){
 if(!group||!FIT_MUSCLE_CATALOG[group]||FIT_MUSCLE_CATALOG[group].some(item=>item[0]===id))continue;
 FIT_MUSCLE_CATALOG[group].push([id,name,'gimnasio']);
}
const fitEarlierWorkoutWithVideo=openWorkout;
openWorkout=function(wid){
 fitEarlierWorkoutWithVideo(wid);
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w||w.type==='revision')return;
 document.querySelectorAll('#modal .workoutExercise').forEach((el,i)=>{
  const e=w.exercises[i];if(!e)return;
  // Elimina la animación esquemática; no se reproducen vídeos ajenos como activos locales.
  el.querySelectorAll('.guide').forEach(details=>details.remove());
  el.querySelectorAll('[data-real-demo]').forEach(x=>x.remove());
  const exact=FIT_GYM_VIDEO_PAGES[e.key],url=exact||'https://www.youtube.com/results?search_query='+encodeURIComponent(e.name+' demostración técnica gimnasio persona real');
  const label=exact?'Ver demostración real del ejercicio':'Buscar vídeo real de este ejercicio';
  const link=document.createElement('a');
  link.href=url;link.target='_blank';link.rel='noopener noreferrer';
  link.dataset.realDemo='1';link.className='btn secondary tiny';
  link.style.display='inline-block';link.style.margin='9px 0';link.style.textDecoration='none';
  link.textContent=label;
  el.appendChild(link);
 });
};
