/* Portada ItoVital. Vista nueva sin tocar el motor de entrenos ni datos locales. */
const itoVitalOriginalHome=home;
home=function(){
 const original=itoVitalOriginalHome();
 const todayPlans=own(state.plans).filter(w=>w.date===selectedDate&&!w.completed);
 const sessions=own(state.workouts).filter(w=>w.date===selectedDate&&w.completed);
 const n=sessions.length,minutes=sessions.reduce((sum,w)=>sum+(Number(w.minutes)||0),0);
 const next=todayPlans[0];
 const hero='<section class="ito-hero" aria-label="ItoVital, entrenamiento y bienestar">'+
 '<div class="ito-hero-glow" aria-hidden="true"></div>'+
 '<div class="ito-hero-top"><span class="ito-eyebrow">TU ESPACIO DE BIENESTAR</span>'+
 '<button class="ito-date" type="button" onclick="showDatePicker()" aria-label="Elegir fecha">'+dateFmt(selectedDate)+'</button></div>'+
 '<div class="ito-hero-content"><div><h1>Tu ritmo.<br><em>Tu mejor versión.</em></h1>'+
 '<p>Entrenamiento, nutrición y progreso, a tu manera.</p>'+
 '<div class="ito-hero-actions"><button class="btn ito-action-primary" type="button" onclick="go(\'entrenos\')">Ver mis entrenos</button>'+
 '<button class="btn ito-action-ghost" type="button" onclick="quickWorkout(\''+selectedDate+'\')">Registrar actividad</button></div></div>'+
 '<img class="ito-runner" src="itovital-runner.svg" alt="Logo de ItoVital con silueta de corredor"></div>'+
 '<div class="ito-glass-row"><div class="ito-glass"><span>Sesiones hoy</span><strong>'+n+'</strong></div>'+
 '<div class="ito-glass"><span>Minutos realizados</span><strong>'+minutes+'</strong></div>'+
 '<div class="ito-glass"><span>Próximo paso</span><strong class="ito-glass-small">'+(next?esc(next.title):'A tu ritmo')+'</strong></div></div>'+
 '</section>';
 return hero+original;
};
