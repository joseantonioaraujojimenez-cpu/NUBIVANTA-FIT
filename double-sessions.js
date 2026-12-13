
/* Sesiones múltiples y balance de energía diario por perfil. Sin servicios externos. */
const FIT_MULTI_TYPES={
 piernas:'Fuerza · piernas',torso:'Fuerza · torso',cuerpo:'Fuerza · cuerpo completo',
 funcional:'Fuerza funcional',padel:'Pádel',correr:'Carrera',bici:'Bicicleta',
 remo:'Remo',caminar:'Caminar',movilidad:'Movilidad',recuperacion:'Recuperación'
};
function fitAllPlansOn(date){return own(state.plans).filter(w=>w.date===date)}
function fitActivityValue(w){
 const direct=w.kcal!==null&&w.kcal!==undefined&&w.kcal!==''&&Number.isFinite(Number(w.kcal));
 const cals=direct?Math.max(0,Number(w.kcal)):fitEstimateSession(w.type,w.minutes,w.intensity);
 return {kcal:Math.round(cals),measured:direct};
}
function fitEstimateSession(type,minutes,intensity){
 const met={piernas:4,torso:4,cuerpo:4.5,fuerza:4,funcional:5,
 padel:5.5,correr:8,bici:6.5,remo:6,caminar:3.5,movilidad:2.5,recuperacion:2}[type]||4;
 const modifier={suave:.8,moderada:1,alta:1.2}[intensity]||1;
 const duration=Math.max(0,Math.min(600,Number(minutes)||0));
 const weight=Math.max(35,Math.min(250,Number(p().weight)||70));
 return Math.round(Math.max(0,met*modifier-1)*3.5*weight*duration/200);
}
function fitDailyEnergy(date){
 const list=workDay(date);
 return {sessions:list.map(w=>({w,...fitActivityValue(w)})),kcal:list.reduce((sum,w)=>sum+fitActivityValue(w).kcal,0)};
}
const fitOldEnergy=energy;
energy=function(date){return fitDailyEnergy(date).kcal};
function fitEnergyInfo(date){
 const x=p(),b=Number(x.weight),h=Number(x.height),a=Number(x.age),sex=x.formulaSex;
 const activity=fitDailyEnergy(date),baseGoal=targetFor()?.kcal||0;
 const valid=Number.isFinite(b)&&b>=35&&b<=300&&Number.isFinite(h)&&h>=125&&h<=230&&Number.isFinite(a)&&a>=19&&a<=78&&['m','f'].includes(sex);
 // The baseline activity multiplier already includes habitual exercise.
 const multiplier={baja:1.25,ligera:1.4,moderada:1.55,alta:1.7}[x.activity]||1.4;
 const bmr=valid?(10*b+6.25*h-5*a+(sex==='m'?5:-161)):null;
 const everydaySpend=bmr===null?null:Math.round(bmr*multiplier);
 const exerciseAllowance={baja:75,ligera:125,moderada:200,alta:300}[x.activity]||125;
 const extra=activity.kcal>exerciseAllowance?activity.kcal-exerciseAllowance:0;
 // Conservative adjustment; avoids adding all training kcal to an already active TDEE.
 const foodAdjustment=baseGoal&&activity.sessions.length?Math.round(extra*.65/25)*25:0;
 const adjustedGoal=baseGoal?baseGoal+foodAdjustment:0;
 const spend=everydaySpend===null?null:everydaySpend+foodAdjustment;
 const meals=foodDay(date),intake=money(meals);
 return {activity,baseGoal,foodAdjustment,adjustedGoal,spend:meals.length?spend:null,intake,mealCount:meals.length,
  targetDifference:adjustedGoal&&meals.length?intake-adjustedGoal:null,
  estimatedEnergyBalance:spend===null||!meals.length?null:intake-spend};
}
const fitOldTargets=targets;
targets=function(date){return fitEnergyInfo(date||selectedDate).adjustedGoal};
function fitActivityRows(date){
 const summary=fitDailyEnergy(date);
 if(!summary.sessions.length)return '<p class="muted small">Aún no has registrado entrenamientos en este día.</p>';
 return '<div style="display:grid;gap:7px">'+summary.sessions.map(({w,kcal,measured},i)=>
  '<div class="between" style="border-top:1px solid #e4eeee;padding:7px 0"><div><b>'+(i+1)+'. '+esc(w.title||FIT_MULTI_TYPES[w.type]||w.type)+'</b><div class="muted small">'+num(w.minutes)+' min · '+esc(w.intensity||'moderada')+'</div></div><div style="text-align:right"><b>'+fmt(kcal)+' kcal</b><div class="muted small">'+(measured?'Medidas/introducidas':'Estimadas')+'</div></div></div>'
 ).join('')+'</div>';
}
function fitBalanceCard(date,full=false){
 const x=fitEnergyInfo(date),n=x.activity.sessions.length,remaining=x.targetDifference===null?null:-x.targetDifference;
 const extraMacros=x.foodAdjustment>0?Math.round(x.foodAdjustment*.7/4):0;
 return '<div class="card"><div class="between"><div><b>Balance del día · '+dateFmt(date)+'</b><div class="muted small">'+n+' entrenamiento'+(n===1?'':'s')+' realizado'+(n===1?'':'s')+'</div></div><button class="btn ghost tiny" onclick="fitAddSession(\''+date+'\')">+ Otra sesión</button></div>'+
 '<div class="grid3" style="margin-top:12px"><div class="stat"><strong>'+fmt(x.intake)+'</strong><span class="small">kcal ingeridas</span></div><div class="stat"><strong>'+fmt(x.activity.kcal)+'</strong><span class="small">kcal activas</span></div><div class="stat"><strong>'+fmt(x.adjustedGoal)+'</strong><span class="small">objetivo de ingesta</span></div></div>'+
 (x.baseGoal?'<p class="small">Objetivo habitual: <b>'+fmt(x.baseGoal)+'</b> kcal · Ajuste por ejercicio adicional: <b>+'+fmt(x.foodAdjustment)+'</b> kcal.</p>':'<p class="small">Configura tus datos y objetivos nutricionales para calcular una ingesta orientativa.</p>')+
 (remaining!==null?'<div class="info"><b>'+(remaining>=0?'Te faltan ':'Superas el objetivo por ')+fmt(Math.abs(remaining))+' kcal</b> frente al objetivo de ingesta ajustado.</div>':'')+
 (!x.mealCount?'<p class="muted small">Registra tus comidas para calcular un balance; con 0 comidas no se muestra un déficit ficticio.</p>':'')+
 (x.spend!==null?'<p class="small">Gasto total diario orientativo: <b>'+fmt(x.spend)+' kcal</b>. Balance energético estimado: <b>'+(x.estimatedEnergyBalance>=0?'+':'')+fmt(x.estimatedEnergyBalance)+' kcal</b> (ingesta registrada − gasto estimado; incompleto si faltan comidas).</p>':'')+
 (extraMacros&&remaining>0?'<p class="small"><b>Alimentación adaptada:</b> ese esfuerzo adicional permite aproximadamente '+fmt(x.foodAdjustment)+' kcal más respecto a tu objetivo habitual. Puedes añadir, según el caso, una fruta con yogur alto en proteína, avena con leche o una ración extra de arroz, pasta o patata. Prioriza carbohidratos para reponer energía y mantén tu objetivo habitual de proteína. El aumento es orientativo, no tienes que comer forzosamente esas calorías.</p>':'')+
 (full?'<b>Entrenos realizados</b>'+fitActivityRows(date):'')+
 '<p class="muted small">Estimaciones aproximadas. El objetivo base ya incluye actividad habitual; el ajuste adicional es conservador. El balance no equivale a pérdida o ganancia real de grasa. Si faltan comidas registradas, el balance será incompleto.</p></div>';
}
function fitAddSession(date=selectedDate){
 const types=Object.entries(FIT_MULTI_TYPES).map(([v,n])=>'<option value="'+v+'">'+esc(n)+'</option>').join('');
 const place=p().location||'gimnasio';
 modal('Otra sesión · '+dateFmt(date),
 '<p class="muted small">Puedes crear una segunda o tercera sesión sin borrar las anteriores, o registrar una actividad que ya has realizado.</p>'+
 '<form onsubmit="fitSaveAdditionalSession(event)"><label>Fecha</label><input type="date" name="date" value="'+date+'" required>'+
 '<label>¿Qué quieres hacer?</label><select name="mode" onchange="fitToggleSessionMode(this.form)" required><option value="plan">Planificar un entrenamiento</option><option value="done">Registrar uno realizado</option></select>'+
 '<label>Actividad</label><select name="type">'+types+'</select><div class="formgrid"><div><label>Duración (min)</label><input type="number" name="minutes" min="5" max="300" value="45" required></div>'+
 '<div><label>Lugar</label><select name="place">'+['gimnasio','casa','exterior','viaje'].map(v=>'<option value="'+v+'"'+(v===place?' selected':'')+'>'+v+'</option>').join('')+'</select></div></div>'+
 '<div id="fitDoneInputs" style="display:none"><label>Intensidad</label><select name="intensity"><option value="suave">Suave</option><option value="moderada" selected>Moderada</option><option value="alta">Alta</option></select>'+
 '<label>Calorías activas medidas (opcional)</label><input type="number" name="kcal" min="0" max="5000" placeholder="Vacío = estimación según actividad"><label>Notas</label><textarea name="notes" placeholder="Sensaciones, molestias, material..."></textarea></div>'+
 '<p class="muted small">Las sesiones planificadas no cuentan como calorías gastadas hasta registrarlas como realizadas.</p>'+
 '<button class="btn" type="submit">Guardar otra sesión</button></form>');
}
function fitToggleSessionMode(f){
 const done=f.elements.mode.value==='done';
 const section=f.querySelector('#fitDoneInputs');if(section)section.style.display=done?'block':'none';
}
function fitSaveAdditionalSession(ev){
 ev.preventDefault();const f=new FormData(ev.target),date=f.get('date'),type=f.get('type'),
 minutes=Number(f.get('minutes')),place=f.get('place'),done=f.get('mode')==='done';
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Object.hasOwn(FIT_MULTI_TYPES,type)||!(minutes>=5&&minutes<=300))return toast('Revisa la fecha, actividad y duración');
 if(own(state.plans).filter(w=>w.date===date).length>=8&&!done)return toast('Máximo de ocho sesiones previstas por día');
 if(done){
  const value=f.get('kcal'),measured=value!==''?Number(value):null;
  if(measured!==null&&(!Number.isFinite(measured)||measured<0||measured>5000))return toast('Las calorías medidas no son válidas');
  state.workouts.push({id:uid(),pid:p().id,date,type,title:FIT_MULTI_TYPES[type],minutes,
   place,intensity:f.get('intensity'),kcal:measured,notes:f.get('notes')||'',exercises:[],completed:true,manualActivity:true});
 }else{
  if(Fit.restricted(p()))return toast('Revisa las limitaciones sin confirmar de tu perfil antes de generar la sesión');
  const w=planSession(date,type,minutes,place);
  if(w.type==='revision')return toast('Esta sesión requiere revisión por restricciones de salud');
  w.extraSession=true;state.plans.push(w);
 }
 selectedDate=date;
 if(!save()){if(done)state.workouts.pop();else state.plans.pop();return}
 closeModal();render();toast(done?'Actividad adicional registrada':'Nueva sesión añadida sin sustituir las anteriores');
}
const fitPrevTrainingSessions=training;
training=function(){
 const date=selectedDate,plans=fitAllPlansOn(date),done=workDay(date);
 const controls='<div class="card"><div class="between"><div><b>Mis sesiones del día</b><div class="muted small">'+dateFmt(date)+' · '+plans.length+' previstas · '+done.length+' realizadas</div></div></div>'+
 '<div class="actions"><button class="btn" onclick="fitAddSession(\''+date+'\')">+ Segunda sesión / otro entreno</button>'+
 '<button class="btn secondary" onclick="quickWorkout(\''+date+'\')">Registrar actividad rápida</button></div>'+
 (plans.length?plans.map((w,i)=>'<div class="between" style="padding:9px 0;border-top:1px solid #e6eeee"><div><b>'+(i+1)+'. '+esc(w.title)+'</b><div class="muted small">'+w.minutes+' min · '+(w.completed?'Realizada':'Pendiente')+'</div></div>'+
 '<button class="btn secondary tiny" onclick="openWorkout(\''+w.id+'\')">'+(w.completed?'Ver':'Abrir')+'</button></div>').join(''):'<p class="muted small">No hay sesiones planificadas.</p>')+
 (done.length?'<b>Realizadas</b>'+fitActivityRows(date):'')+'</div>';
 return controls+fitPrevTrainingSessions()+fitBalanceCard(date);
};
const fitPrevHomeSessions=home;
home=function(){
 const date=selectedDate,plans=fitAllPlansOn(date),base=fitPrevHomeSessions();
 const list=plans.length>1?'<div class="card"><b>Todas las sesiones de hoy</b>'+plans.map((w,i)=>'<div class="between" style="padding:7px 0"><span>'+(i+1)+'. '+esc(w.title)+' · '+w.minutes+' min</span><button class="btn tiny secondary" onclick="openWorkout(\''+w.id+'\')">Abrir</button></div>').join('')+'</div>':'';
 return fitBalanceCard(date)+list+base;
};
const fitPrevNutritionSessions=nutrition;
nutrition=function(){return fitBalanceCard(selectedDate,true)+fitPrevNutritionSessions()};
