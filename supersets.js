
/* Superseries: agrupaciones voluntarias de 2 o más ejercicios.
   Cada ejercicio mantiene sus pesos, repeticiones, series, foto e historial.
   Las series se alternan y el descanso empieza tras el último ejercicio del bloque. */
function fitSuperGroups(w){
 const groups=Array.isArray(w.supersets)?w.supersets:[];
 return groups.filter(g=>Array.isArray(g.exerciseIds)&&g.exerciseIds.filter(id=>w.exercises.some(e=>e.id===id)).length>=2);
}
function fitSuperFor(w,eid){
 return fitSuperGroups(w).find(g=>g.exerciseIds.includes(eid))||null;
}
function fitSuperRest(g){return Math.max(15,Math.min(600,Number(g.rest)||90))}
function fitSuperName(index){return 'Superserie '+String.fromCharCode(65+index%26)}
function fitSuperEditor(wid){
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w||w.completed)return;
 const root=document.querySelector('#modal .sheet');
 if(!root)return;
 const groups=fitSuperGroups(w);
 const section=document.createElement('div');
 section.className='card';section.id='fitSuperEditor';
 section.innerHTML='<b>Superseries</b><p class="muted small">Marca 2 o más ejercicios. Se harán seguidos, descansando al completar la ronda. Puedes crear varias superseries en la misma sesión.</p>'+
 (groups.length?groups.map((g,i)=>'<div class="between" style="border-top:1px solid #e6eeee;padding:9px 0;gap:12px"><div><b>'+fitSuperName(i)+'</b><div class="muted small">'+
  g.exerciseIds.map(id=>w.exercises.find(e=>e.id===id)?.name).filter(Boolean).map(esc).join(' → ')+
  ' · '+fitSuperRest(g)+' s descanso</div></div><button class="btn ghost tiny" type="button" onclick="fitRemoveSuperset(\''+wid+'\',\''+g.id+'\')">Desagrupar</button></div>').join(''):'')+
 '<div style="display:grid;gap:7px;margin:12px 0">'+w.exercises.map((e,i)=>
  '<label class="inlinecheck" style="margin:0;font-size:13px"><input type="checkbox" class="fitSuperPick" value="'+esc(e.id)+'" style="width:18px;min-height:18px"> '+(i+1)+'. '+esc(e.name)+
  (fitSuperFor(w,e.id)?' <span class="muted small">(ya agrupado)</span>':'')+'</label>').join('')+'</div>'+
 '<label>Descanso tras cada ronda (segundos)<input id="fitSuperRest" type="number" min="15" max="600" step="5" value="90"></label>'+
 '<div class="actions"><button type="button" class="btn" onclick="fitCreateSuperset(\''+wid+'\')">+ Crear superserie</button></div>';
 root.appendChild(section);
}
const fitSuperEarlierEditor=fitEditExerciseList;
fitEditExerciseList=function(wid){
 fitSuperEarlierEditor(wid);
 fitSuperEditor(wid);
};
function fitCreateSuperset(wid){
 const w=own(state.plans).find(x=>x.id===wid);if(!w||w.completed)return;
 const chosen=[...document.querySelectorAll('.fitSuperPick:checked')].map(e=>e.value);
 const ids=[...new Set(chosen)].filter(id=>w.exercises.some(e=>e.id===id));
 if(ids.length<2)return toast('Selecciona al menos dos ejercicios para la superserie');
 if(ids.length>8)return toast('Máximo de ocho ejercicios por superserie');
 const rest=Number(document.getElementById('fitSuperRest')?.value);
 if(!Number.isFinite(rest)||rest<15||rest>600)return toast('El descanso debe ser entre 15 y 600 segundos');
 // Transfer selections from previous groups, keeping existing groups of 2+.
 const beforeGroups=JSON.parse(JSON.stringify(w.supersets||[])),beforeOrder=w.exercises.slice();
 const overlap=new Set(ids);
 w.supersets=(w.supersets||[]).map(g=>({...g,exerciseIds:g.exerciseIds.filter(id=>!overlap.has(id))}))
  .filter(g=>g.exerciseIds.length>=2);
 const ordered=beforeOrder.filter(e=>overlap.has(e.id));
 const first=beforeOrder.findIndex(e=>overlap.has(e.id));
 w.exercises=[...beforeOrder.slice(0,first).filter(e=>!overlap.has(e.id)),...ordered,
              ...beforeOrder.slice(first).filter(e=>!overlap.has(e.id))];
 // Ensure existing groups remain adjacent, without altering recorded sets.
 const group={id:uid(),exerciseIds:ordered.map(e=>e.id),rest};
 w.supersets.push(group);
 if(!save()){w.supersets=beforeGroups;w.exercises=beforeOrder;return}
 fitEditExerciseList(wid);toast('Superserie creada con '+ids.length+' ejercicios');
}
function fitRemoveSuperset(wid,gid){
 const w=own(state.plans).find(x=>x.id===wid);if(!w||w.completed)return;
 const old=w.supersets||[];
 w.supersets=old.filter(g=>g.id!==gid);
 if(!save()){w.supersets=old;return}
 fitEditExerciseList(wid);toast('Superserie desagrupada; ejercicios conservados');
}
function fitSuperWorkoutUI(wid){
 const w=own(state.plans).find(x=>x.id===wid);
 if(!w)return;
 const groups=fitSuperGroups(w),blocks=[...document.querySelectorAll('#modal .workoutExercise')];
 if(!blocks.length)return;
 groups.forEach((g,i)=>{
  const members=g.exerciseIds.map(id=>w.exercises.find(e=>e.id===id)).filter(Boolean);
  if(members.length<2)return;
  const first=blocks[w.exercises.indexOf(members[0])];
  if(!first)return;
  const info=document.createElement('div');info.className='card';
  info.style.cssText='border-left:4px solid #26858c;padding:12px;margin:12px 0 6px';
  info.innerHTML='<b>'+fitSuperName(i)+' · '+members.length+' ejercicios</b>'+
   '<div class="muted small">'+members.map((e,index)=>(index+1)+'. '+esc(e.name)).join(' → ')+'</div>'+
   '<div class="small" style="margin-top:5px">Haz una serie de cada ejercicio seguida, sin descanso programado entre ellos. Después descansa '+fitSuperRest(g)+' s y repite la ronda.</div>'+
   '<div class="muted small" id="fitSuperStatus_'+g.id+'"></div>';
  first.before(info);
  members.forEach((e,j)=>{
   const block=blocks[w.exercises.indexOf(e)];if(!block)return;
   block.style.borderLeft='3px solid #26858c';
   block.style.paddingLeft='10px';
   const label=document.createElement('div');label.className='tag';
   label.textContent=fitSuperName(i)+' · ejercicio '+(j+1)+'/'+members.length;
   block.prepend(label);
  });
  fitSuperUpdateStatus(w,g);
 });
}
function fitSuperUpdateStatus(w,g){
 const el=document.getElementById('fitSuperStatus_'+g.id);
 if(!el)return;
 const members=g.exerciseIds.map(id=>w.exercises.find(e=>e.id===id)).filter(Boolean);
 const finished=Math.min(...members.map(e=>(e.actual||[]).length));
 const target=Math.max(...members.map(e=>Number(e.sets)||0));
 el.textContent='Rondas completas: '+finished+' de '+target+'. Cada ejercicio guarda sus series individualmente.';
}
const fitSuperEarlierWorkout=openWorkout;
openWorkout=function(wid){
 fitSuperEarlierWorkout(wid);
 fitSuperWorkoutUI(wid);
};
const fitSuperEarlierLogSet=logSet;
logSet=function(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),group=w&&fitSuperFor(w,eid);
 if(!group)return fitSuperEarlierLogSet(wid,eid);
 const el=document.getElementById('timerEnabled'),enabled=Boolean(el?.checked);
 const before=group.exerciseIds.map(id=>w.exercises.find(e=>e.id===id)?.actual?.length||0);
 if(el)el.checked=false;
 try{fitSuperEarlierLogSet(wid,eid)}finally{if(el)el.checked=enabled}
 const after=group.exerciseIds.map(id=>w.exercises.find(e=>e.id===id)?.actual?.length||0);
 if(after.every((count,i)=>count>=Math.min(...before)+1)&&Math.min(...after)>Math.min(...before)){
  if(enabled)startTimer(fitSuperRest(group));
  toast('Ronda de superserie completada'+(enabled?' · descanso iniciado':''));
 }else{
  const next=group.exerciseIds.find(id=>{
   const exercise=w.exercises.find(e=>e.id===id);
   return exercise&&(exercise.actual||[]).length===Math.min(...after);
  });
  if(next)toast('Superserie: continúa con '+(w.exercises.find(e=>e.id===next)?.name||'el siguiente ejercicio'));
 }
 fitSuperUpdateStatus(w,group);
};
// Keep membership in sync after removal or exercise replacement; never discard series.
function fitSuperClean(w){
 const old=w.supersets||[];
 w.supersets=old.map(g=>({...g,exerciseIds:g.exerciseIds.filter(id=>w.exercises.some(e=>e.id===id))}))
  .filter(g=>g.exerciseIds.length>=2);
}
const fitSuperEarlierRemoveExercise=fitRemoveExercise;
fitRemoveExercise=function(wid,eid){
 const w=own(state.plans).find(x=>x.id===wid),old=w?.exercises.length||0;
 fitSuperEarlierRemoveExercise(wid,eid);
 if(w&&w.exercises.length<old){fitSuperClean(w);save();fitEditExerciseList(wid)}
};
const fitSuperEarlierSwap=fitSwapEquivalent;
fitSwapEquivalent=function(wid,eid,key){
 const w=own(state.plans).find(x=>x.id===wid),index=w?.exercises.findIndex(e=>e.id===eid);
 const old=w?.exercises[index]?.id;
 fitSuperEarlierSwap(wid,eid,key);
 if(index>=0&&old&&w.exercises[index]?.id!==old){
  for(const g of w.supersets||[])g.exerciseIds=g.exerciseIds.map(id=>id===old?w.exercises[index].id:id);
  save();
 }
};
