/* Portada ItoVital · fotografía personal completa, datos reales y accesos directos. */
const itoVitalOriginalHome=home;
home=function(){
 const original=itoVitalOriginalHome();
 const todayPlans=own(state.plans).filter(w=>w.date===selectedDate&&!w.completed);
 const sessions=own(state.workouts).filter(w=>w.date===selectedDate&&w.completed);
 const n=sessions.length,minutes=sessions.reduce((sum,w)=>sum+(Number(w.minutes)||0),0);
 const next=todayPlans[0];
 const hero='<section class="ito-photo-hero" aria-label="ItoVital, entrenamiento y bienestar">'+
 '<div class="ito-photo-layout">'+
 '<div class="ito-photo-stage">'+
 '<img src="itovital-foto-corriendo.svg" class="ito-photo-img" alt="Mi fotografía corriendo al aire libre, imagen personal de ItoVital" loading="eager" decoding="async" fetchpriority="high">'+
 '<div class="ito-photo-glass-title"><span>ITO VITAL · EN MOVIMIENTO</span><strong>Tu ritmo.<br>Tu mejor versión.</strong></div>'+
 '</div>'+
 '<div class="ito-photo-content">'+
 '<div class="ito-photo-top"><span class="ito-eyebrow">BIENESTAR EN MOVIMIENTO</span>'+
 '<button class="ito-date" type="button" onclick="showDatePicker()" aria-label="Elegir fecha">'+dateFmt(selectedDate)+'</button></div>'+
 '<h2>Un paso más,<br><em>cada día.</em></h2>'+
 '<p>Tu entrenamiento, alimentación y progreso en un solo lugar.</p>'+
 '<div class="ito-hero-actions"><button class="btn ito-action-primary" type="button" onclick="go(\'entrenos\')">Ver mis entrenos</button>'+
 '<button class="btn ito-action-ghost" type="button" onclick="quickWorkout(\''+selectedDate+'\')">Registrar actividad</button></div>'+
 '<div class="ito-glass-row"><div class="ito-glass"><span>Sesiones hoy</span><strong>'+n+'</strong></div>'+
 '<div class="ito-glass"><span>Minutos realizados</span><strong>'+minutes+'</strong></div>'+
 '<div class="ito-glass"><span>Próximo paso</span><strong class="ito-glass-small">'+(next?esc(next.title):'A tu ritmo')+'</strong></div></div>'+
 '</div></div></section>';
 return hero+original;
};
