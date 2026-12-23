
/* Fotos identificadas por máquina; cada sesión conserva cuál se utilizó.
   Las fotos antiguas sin identificación siguen asociadas al ejercicio. */
function fitMachineKey(e){return fitExercisePhotoKey(e)}
function fitMachinesFor(e){return p().fitExerciseMachines?.[fitMachineKey(e)]||[]}
function fitSelectedMachine(e){
 const all=fitMachinesFor(e);
 return all.find(m=>m.id===e.fitMachineId)||all.find(m=>m.id===p().fitPreferredMachines?.[fitMachineKey(e)])||all[0]||null;
}
function fitMachineChoose(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid);
 if(!e)return;
 const list=fitMachinesFor(e),selected=fitSelectedMachine(e);
 modal('¿Qué máquina estás utilizando?',
  '<p><b>'+esc(e.name)+'</b></p><p class="muted small">Puedes elegir la misma máquina de tu último entrenamiento o añadir otra foto. El historial conservará qué máquina usaste en cada sesión nueva.</p>'+
  (list.length?list.map((m,i)=>
   '<div class="card"><div class="between"><div>'+
   '<img src="'+m.photo+'" alt="Máquina '+(i+1)+'" style="width:115px;height:85px;object-fit:contain;border-radius:9px">'+
   '<div class="small">'+esc(m.name||'Máquina '+(i+1))+(selected?.id===m.id?' · última seleccionada':'')+'</div></div>'+
   '<button class="btn secondary tiny" onclick="fitMachineUse(\''+wid+'\',\''+eid+'\',\''+m.id+'\')">Usar esta</button></div></div>'
  ).join(''):'<p class="muted small">Todavía no has guardado ninguna máquina distinta para este ejercicio.</p>')+
  '<button class="btn" onclick="openWorkout(\''+wid+'\');fitGuidedChangePhoto(\''+wid+'\',\''+eid+'\')">+ Añadir foto de otra máquina</button>'+
  '<button class="btn ghost" onclick="openWorkout(\''+wid+'\')">Volver</button>');
}
function fitMachineUse(wid,eid,id){
 const w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid);
 const m=e&&fitMachinesFor(e).find(x=>x.id===id);
 if(!e||!m||w.completed)return;
 const before=e.fitMachineId,oldPreferred=p().fitPreferredMachines||{};
 e.fitMachineId=id;
 p().fitPreferredMachines={...oldPreferred,[fitMachineKey(e)]:id};
 if(!save()){e.fitMachineId=before;p().fitPreferredMachines=oldPreferred;return}
 openWorkout(wid);
 if(typeof fitGuidedSwitch==='function')fitGuidedSwitch(wid,eid);
 toast('Máquina seleccionada; se vinculará a las series de esta sesión.');
}
const fitEarlierSaveExercisePhoto=fitSaveExercisePhoto;
fitSaveExercisePhoto=async function(event,wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),e=w?.exercises.find(x=>x.id===eid);
 if(!e||w.completed)return;
 const key=fitMachineKey(e),machines=fitMachinesFor(e);
 let same=false,selected=fitSelectedMachine(e);
 if(machines.length){
  same=confirm('¿Es la misma máquina que aparece en tu foto anterior?\n\nAceptar: actualizar la foto de esa máquina.\nCancelar: guardar una máquina diferente, conservando las anteriores.');
 }
 await fitEarlierSaveExercisePhoto(event,wid,eid);
 const photo=p().fitExercisePhotos?.[key];
 if(!photo||!photo.startsWith('data:image/'))return;
 const prev=p().fitExerciseMachines||{},oldList=prev[key]||[],backup=JSON.parse(JSON.stringify(oldList));
 let id;
 if(same&&selected){
  id=selected.id;
  p().fitExerciseMachines={...prev,[key]:oldList.map(m=>m.id===id?{...m,photo}:m)};
 }else{
  if(oldList.length>=12){toast('Máximo de 12 máquinas distintas por ejercicio.');return}
  id=uid();
  p().fitExerciseMachines={...prev,[key]:[...oldList,{id,photo,name:'Máquina '+(oldList.length+1)}]};
 }
 const oldId=e.fitMachineId,oldPreferred=p().fitPreferredMachines||{};
 e.fitMachineId=id;p().fitPreferredMachines={...oldPreferred,[key]:id};
 if(!save()){
  p().fitExerciseMachines={...prev,[key]:backup};e.fitMachineId=oldId;p().fitPreferredMachines=oldPreferred;return;
 }
 openWorkout(wid);
 if(typeof fitGuidedSwitch==='function')fitGuidedSwitch(wid,eid);
 toast(same?'Foto de esta máquina actualizada':'Nueva máquina guardada para el histórico.');
};
